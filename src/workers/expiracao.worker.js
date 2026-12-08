import { prisma } from "../lib/prisma.js";
import { bloqueiosRepository } from "../repositories/bloqueios.repository.js";
import { SITUACAO_BLOQUEIO } from "../constants/lock-status.js";

const INTERVALO_MS = 1000;

let executando = false;

export async function processarExpiracoes() {
    if (executando) return;

    executando = true;

    try {
        const sessoes = await prisma.bloqueio.findMany({
            where: {
                situacao: SITUACAO_BLOQUEIO.ATIVO,
                expiraEm: {
                    lte: new Date()
                }
            },
            select: {
                sessaoId: true
            },
            distinct: ["sessaoId"]
        });

        for (const { sessaoId } of sessoes) {
            try {
                const quantidade = await bloqueiosRepository.executarTransacao(async (tx) => {
                    const existe = await bloqueiosRepository.bloquearSessao(tx, sessaoId);

                    if (!existe) return 0;

                    return bloqueiosRepository.liberarExpirados(tx, sessaoId, new Date()
                    );
                }
                );

                if (quantidade > 0) {
                    console.log(`[EXPIRACAO] ${quantidade} bloqueio(s) expirado(s)`, `Sessão: ${sessaoId}`);
                }
            } catch (error) {
                console.error("[EXPIRACAO] Falha na sessão:", error);
            }
        }
    } catch (error) {
        console.error("[EXPIRACAO] Falha no worker:", error);
    } finally {
        executando = false;
    }
}

export function iniciarWorkerExpiracao() {
    console.log("[EXPIRACAO] Worker iniciado");

    void processarExpiracoes();

    return setInterval(processarExpiracoes, INTERVALO_MS);
}