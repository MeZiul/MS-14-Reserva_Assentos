-- CreateEnum
CREATE TYPE "EventoTipo" AS ENUM ('BLOQUEIO_EXPIRADO', 'RESERVA_CONFIRMADA', 'RESERVA_CANCELADA', 'SESSAO_ESGOTADA', 'SESSAO_DISPONIVEL_NOVAMENTE', 'SESSAO_CANCELADA');

-- CreateEnum
CREATE TYPE "SituacaoEntregaWebhook" AS ENUM ('PENDENTE', 'SUCESSO', 'FALHA');

-- CreateTable
CREATE TABLE "webhooks" (
    "id" UUID NOT NULL,
    "donoId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "segredo" TEXT NOT NULL,
    "eventos" "EventoTipo"[],
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revogadoEm" TIMESTAMP(3),

    CONSTRAINT "webhooks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entregas_webhook" (
    "id" UUID NOT NULL,
    "webhookId" UUID NOT NULL,
    "eventoId" UUID NOT NULL,
    "evento" "EventoTipo" NOT NULL,
    "payload" JSONB NOT NULL,
    "tentativa" INTEGER NOT NULL DEFAULT 1,
    "situacao" "SituacaoEntregaWebhook" NOT NULL DEFAULT 'PENDENTE',
    "codigoResposta" INTEGER,
    "corpoResposta" TEXT,
    "duracaoMs" INTEGER,
    "erro" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tentadoEm" TIMESTAMP(3),
    "entregueEm" TIMESTAMP(3),

    CONSTRAINT "entregas_webhook_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "webhooks_donoId_ativo_idx" ON "webhooks"("donoId", "ativo");

-- CreateIndex
CREATE INDEX "entregas_webhook_webhookId_criadoEm_idx" ON "entregas_webhook"("webhookId", "criadoEm");

-- CreateIndex
CREATE INDEX "entregas_webhook_situacao_criadoEm_idx" ON "entregas_webhook"("situacao", "criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "entregas_webhook_webhookId_eventoId_tentativa_key" ON "entregas_webhook"("webhookId", "eventoId", "tentativa");

-- AddForeignKey
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_donoId_fkey" FOREIGN KEY ("donoId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas_webhook" ADD CONSTRAINT "entregas_webhook_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "webhooks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
