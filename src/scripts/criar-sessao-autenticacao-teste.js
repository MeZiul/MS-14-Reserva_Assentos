import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PAPEIS_USUARIO } from "../constants/roles.js";
import { prisma } from "../lib/prisma.js";

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Este script não deve ser executado em produção.");
    }

    const email = process.env.TESTE_COMPRADOR_EMAIL;

    if (!email) {
        throw new Error("Defina TESTE_COMPRADOR_EMAIL no arquivo .env.");
    }

    const comprador = await prisma.usuario.findUnique({
        where: { email },
        select: {
            id: true,
            email: true,
            papel: true
        }
    });

    if (!comprador) {
        throw new Error(`Comprador não encontrado: ${email}`);
    }

    if (comprador.papel !== PAPEIS_USUARIO.COMPRADOR) {
        throw new Error(`O usuário ${email} não possui o papel COMPRADOR.`);
    }

    const token = randomBytes(32).toString("hex");

    const expiraEm = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.sessao_Autenticacao.create({
        data: {
            usuarioId: comprador.id,
            token,
            expiraEm
        }
    });

    console.log("\n=== SESSÃO DE AUTENTICAÇÃO CRIADA ===");
    console.log(`Comprador: ${comprador.email}`);
    console.log(`Token: ${token}`);
    console.log(`Expira em: ${expiraEm.toISOString()}`);
}

main()
    .catch((error) => {
        console.error("\nERRO:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
