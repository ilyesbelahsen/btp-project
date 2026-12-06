CREATE TYPE "FactureType" AS ENUM ('SITUATION', 'RETOUR_GARANTIE');

ALTER TABLE "Chantier"
ADD COLUMN "retenueGarantieActive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "tauxRetenueGarantie" DOUBLE PRECISION NOT NULL DEFAULT 0;

ALTER TABLE "Facture"
ALTER COLUMN "situationId" DROP NOT NULL,
ADD COLUMN "chantierId" TEXT,
ADD COLUMN "createdById" TEXT,
ADD COLUMN "type" "FactureType" NOT NULL DEFAULT 'SITUATION';

CREATE UNIQUE INDEX "Facture_chantierId_key" ON "Facture"("chantierId");
CREATE INDEX "Facture_companyId_type_chantierId_idx" ON "Facture"("companyId", "type", "chantierId");

ALTER TABLE "Facture"
ADD CONSTRAINT "Facture_chantierId_fkey"
FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id")
ON DELETE RESTRICT ON UPDATE CASCADE,
ADD CONSTRAINT "Facture_createdById_fkey"
FOREIGN KEY ("createdById") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
