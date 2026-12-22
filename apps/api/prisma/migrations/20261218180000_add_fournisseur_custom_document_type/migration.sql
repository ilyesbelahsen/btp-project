ALTER TYPE "FournisseurDocumentType" ADD VALUE 'AUTRE';

ALTER TABLE "FournisseurDocument"
ADD COLUMN "customType" TEXT;
