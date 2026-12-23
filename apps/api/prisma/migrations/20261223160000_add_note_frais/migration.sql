CREATE TYPE "NoteFraisCategorie" AS ENUM (
    'TRANSPORT',
    'REPAS',
    'HEBERGEMENT',
    'MATERIEL',
    'AUTRE'
);

CREATE TYPE "NoteFraisStatut" AS ENUM (
    'EN_ATTENTE',
    'ACCEPTEE',
    'REJETEE',
    'REMBOURSEE'
);

CREATE TABLE "NoteFrais" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "chantierId" TEXT NOT NULL,
    "declarantId" TEXT NOT NULL,
    "categorie" "NoteFraisCategorie" NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "statut" "NoteFraisStatut" NOT NULL DEFAULT 'EN_ATTENTE',
    "motifRejet" TEXT,
    "traiteeParId" TEXT,
    "traiteeAt" TIMESTAMP(3),
    "dateRemboursement" DATE,
    "rembourseeParId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NoteFrais_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "NoteFraisHistorique" (
    "id" TEXT NOT NULL,
    "noteFraisId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "statut" "NoteFraisStatut" NOT NULL,
    "motif" TEXT,
    "auteurId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteFraisHistorique_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "NoteFrais_companyId_statut_date_idx"
    ON "NoteFrais"("companyId", "statut", "date");
CREATE INDEX "NoteFrais_companyId_chantierId_date_idx"
    ON "NoteFrais"("companyId", "chantierId", "date");
CREATE INDEX "NoteFrais_companyId_declarantId_date_idx"
    ON "NoteFrais"("companyId", "declarantId", "date");
CREATE INDEX "NoteFraisHistorique_noteFraisId_createdAt_idx"
    ON "NoteFraisHistorique"("noteFraisId", "createdAt");
CREATE INDEX "NoteFraisHistorique_companyId_createdAt_idx"
    ON "NoteFraisHistorique"("companyId", "createdAt");

ALTER TABLE "NoteFrais"
    ADD CONSTRAINT "NoteFrais_companyId_fkey"
    FOREIGN KEY ("companyId") REFERENCES "Company"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NoteFrais"
    ADD CONSTRAINT "NoteFrais_chantierId_fkey"
    FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NoteFrais"
    ADD CONSTRAINT "NoteFrais_declarantId_fkey"
    FOREIGN KEY ("declarantId") REFERENCES "User"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NoteFrais"
    ADD CONSTRAINT "NoteFrais_traiteeParId_fkey"
    FOREIGN KEY ("traiteeParId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "NoteFrais"
    ADD CONSTRAINT "NoteFrais_rembourseeParId_fkey"
    FOREIGN KEY ("rembourseeParId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "NoteFraisHistorique"
    ADD CONSTRAINT "NoteFraisHistorique_noteFraisId_fkey"
    FOREIGN KEY ("noteFraisId") REFERENCES "NoteFrais"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NoteFraisHistorique"
    ADD CONSTRAINT "NoteFraisHistorique_companyId_fkey"
    FOREIGN KEY ("companyId") REFERENCES "Company"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NoteFraisHistorique"
    ADD CONSTRAINT "NoteFraisHistorique_auteurId_fkey"
    FOREIGN KEY ("auteurId") REFERENCES "User"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
