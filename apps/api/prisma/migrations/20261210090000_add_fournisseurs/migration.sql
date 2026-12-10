CREATE TYPE "FournisseurType" AS ENUM ('MATERIAUX', 'SOUS_TRAITANCE');

CREATE TABLE "Fournisseur" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "FournisseurType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fournisseur_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Fournisseur_id_companyId_key"
    ON "Fournisseur"("id", "companyId");
CREATE INDEX "Fournisseur_companyId_type_name_idx"
    ON "Fournisseur"("companyId", "type", "name");

ALTER TABLE "Fournisseur"
    ADD CONSTRAINT "Fournisseur_companyId_fkey"
    FOREIGN KEY ("companyId") REFERENCES "Company"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Depense"
    ADD COLUMN "fournisseurId" TEXT;

ALTER TABLE "Depense"
    ADD CONSTRAINT "Depense_fournisseurId_companyId_fkey"
    FOREIGN KEY ("fournisseurId", "companyId")
    REFERENCES "Fournisseur"("id", "companyId")
    ON DELETE RESTRICT ON UPDATE CASCADE;
