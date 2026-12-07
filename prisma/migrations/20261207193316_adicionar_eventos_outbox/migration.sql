-- CreateEnum
CREATE TYPE "SituacaoEventoOutbox" AS ENUM ('PENDENTE', 'PROCESSANDO', 'PROCESSADO', 'FALHA');

-- CreateTable
CREATE TABLE "eventos_outbox" (
    "id" UUID NOT NULL,
    "tipo" "EventoTipo" NOT NULL,
    "sessaoId" UUID NOT NULL,
    "localId" UUID NOT NULL,
    "payload" JSONB NOT NULL,
    "chaveDedupe" TEXT NOT NULL,
    "situacao" "SituacaoEventoOutbox" NOT NULL DEFAULT 'PENDENTE',
    "tentativas" INTEGER NOT NULL DEFAULT 0,
    "proximaTentativaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "travadoAte" TIMESTAMP(3),
    "ultimoErro" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processadoEm" TIMESTAMP(3),

    CONSTRAINT "eventos_outbox_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "eventos_outbox_chaveDedupe_key" ON "eventos_outbox"("chaveDedupe");

-- CreateIndex
CREATE INDEX "eventos_outbox_situacao_proximaTentativaEm_idx" ON "eventos_outbox"("situacao", "proximaTentativaEm");

-- CreateIndex
CREATE INDEX "eventos_outbox_situacao_travadoAte_idx" ON "eventos_outbox"("situacao", "travadoAte");

-- CreateIndex
CREATE INDEX "eventos_outbox_localId_criadoEm_idx" ON "eventos_outbox"("localId", "criadoEm");
