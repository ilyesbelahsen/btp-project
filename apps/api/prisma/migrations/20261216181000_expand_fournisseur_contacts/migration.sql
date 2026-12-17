CREATE TYPE "FournisseurDocumentType" AS ENUM ('URSSAF', 'ASSURANCE_CIVILE');

ALTER TABLE "Fournisseur"
    ADD COLUMN "companyName" TEXT,
    ADD COLUMN "commercialFirstName" TEXT,
    ADD COLUMN "commercialLastName" TEXT,
    ADD COLUMN "commercialPhone" TEXT,
    ADD COLUMN "commercialEmail" TEXT,
    ADD COLUMN "firstName" TEXT,
    ADD COLUMN "lastName" TEXT,
    ADD COLUMN "phone" TEXT,
    ADD COLUMN "email" TEXT;

CREATE TABLE "FournisseurDocument" (
    "id" TEXT NOT NULL,
    "fournisseurId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "type" "FournisseurDocumentType" NOT NULL,
    "fileName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FournisseurDocument_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FournisseurDocument_objectKey_key"
    ON "FournisseurDocument"("objectKey");
CREATE INDEX "FournisseurDocument_companyId_fournisseurId_type_uploadedAt_idx"
    ON "FournisseurDocument"("companyId", "fournisseurId", "type", "uploadedAt");

ALTER TABLE "FournisseurDocument"
    ADD CONSTRAINT "FournisseurDocument_fournisseurId_companyId_fkey"
    FOREIGN KEY ("fournisseurId", "companyId")
    REFERENCES "Fournisseur"("id", "companyId")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FournisseurDocument"
    ADD CONSTRAINT "FournisseurDocument_companyId_fkey"
    FOREIGN KEY ("companyId") REFERENCES "Company"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
