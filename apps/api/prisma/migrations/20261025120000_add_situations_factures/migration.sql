CREATE TYPE "SituationStatut" AS ENUM ('BROUILLON', 'SOUMISE', 'VALIDEE', 'A_CORRIGER', 'REFUSEE');
CREATE TYPE "FactureStatut" AS ENUM ('BROUILLON', 'ETABLIE', 'ENVOYEE', 'PARTIELLEMENT_ENCAISSEE', 'ENCAISSEE', 'EN_RETARD', 'ANNULEE');

CREATE TABLE "Situation" (
    "id" TEXT NOT NULL,
    "chantierId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "periode" TIMESTAMP(3) NOT NULL,
    "statut" "SituationStatut" NOT NULL DEFAULT 'BROUILLON',
    "commentaire" TEXT,
    "motifCorrection" TEXT,
    "createdById" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "validatedById" TEXT,
    "validatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Situation_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SituationLigne" (
    "id" TEXT NOT NULL,
    "situationId" TEXT NOT NULL,
    "tacheId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "avancementMois" DOUBLE PRECISION NOT NULL,
    "avancementCumule" DOUBLE PRECISION NOT NULL,
    "montantVenduHT" DOUBLE PRECISION NOT NULL,
    "montantCumuleRealiseHT" DOUBLE PRECISION NOT NULL,
    "montantDejaFactureHT" DOUBLE PRECISION NOT NULL,
    "montantFacturableHT" DOUBLE PRECISION NOT NULL,
    "commentaire" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SituationLigne_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Facture" (
    "id" TEXT NOT NULL,
    "situationId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "numero" TEXT,
    "statut" "FactureStatut" NOT NULL DEFAULT 'BROUILLON',
    "dateEmission" TIMESTAMP(3),
    "dateEcheance" TIMESTAMP(3),
    "dateEnvoi" TIMESTAMP(3),
    "montantHT" DOUBLE PRECISION NOT NULL,
    "tauxTva" DOUBLE PRECISION NOT NULL DEFAULT 20,
    "montantTva" DOUBLE PRECISION NOT NULL,
    "montantTTC" DOUBLE PRECISION NOT NULL,
    "retenueGarantie" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "montantNetAPayer" DOUBLE PRECISION NOT NULL,
    "montantEncaisse" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dateDernierEncaissement" TIMESTAMP(3),
    "motif" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Facture_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Encaissement" (
    "id" TEXT NOT NULL,
    "factureId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "reference" TEXT,
    "commentaire" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Encaissement_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Situation_chantierId_periode_key" ON "Situation"("chantierId", "periode");
CREATE INDEX "Situation_companyId_chantierId_periode_idx" ON "Situation"("companyId", "chantierId", "periode");
CREATE UNIQUE INDEX "SituationLigne_situationId_tacheId_key" ON "SituationLigne"("situationId", "tacheId");
CREATE INDEX "SituationLigne_companyId_tacheId_idx" ON "SituationLigne"("companyId", "tacheId");
CREATE UNIQUE INDEX "Facture_situationId_key" ON "Facture"("situationId");
CREATE UNIQUE INDEX "Facture_companyId_numero_key" ON "Facture"("companyId", "numero");
CREATE INDEX "Facture_companyId_statut_dateEcheance_idx" ON "Facture"("companyId", "statut", "dateEcheance");
CREATE INDEX "Encaissement_companyId_factureId_date_idx" ON "Encaissement"("companyId", "factureId", "date");

ALTER TABLE "Situation" ADD CONSTRAINT "Situation_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Situation" ADD CONSTRAINT "Situation_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Situation" ADD CONSTRAINT "Situation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Situation" ADD CONSTRAINT "Situation_validatedById_fkey" FOREIGN KEY ("validatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SituationLigne" ADD CONSTRAINT "SituationLigne_situationId_fkey" FOREIGN KEY ("situationId") REFERENCES "Situation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SituationLigne" ADD CONSTRAINT "SituationLigne_tacheId_fkey" FOREIGN KEY ("tacheId") REFERENCES "TacheChantier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SituationLigne" ADD CONSTRAINT "SituationLigne_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Facture" ADD CONSTRAINT "Facture_situationId_fkey" FOREIGN KEY ("situationId") REFERENCES "Situation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Facture" ADD CONSTRAINT "Facture_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Encaissement" ADD CONSTRAINT "Encaissement_factureId_fkey" FOREIGN KEY ("factureId") REFERENCES "Facture"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Encaissement" ADD CONSTRAINT "Encaissement_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;