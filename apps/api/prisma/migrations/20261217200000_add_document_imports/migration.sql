CREATE TYPE "DocumentImportContext" AS ENUM ('CREATION_CHANTIER', 'TACHES', 'DEPENSE');
CREATE TYPE "DocumentImportStatus" AS ENUM ('EN_ATTENTE', 'EN_COURS', 'A_VERIFIER', 'CONFIRME', 'ECHEC', 'EXPIRE');

CREATE TABLE "DocumentImport" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "chantierId" TEXT,
    "context" "DocumentImportContext" NOT NULL,
    "fileName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "objectKey" TEXT,
    "status" "DocumentImportStatus" NOT NULL DEFAULT 'EN_ATTENTE',
    "draft" JSONB,
    "errorCode" TEXT,
    "confirmedEntityId" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentImport_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DocumentImport_objectKey_key" ON "DocumentImport"("objectKey");
CREATE INDEX "DocumentImport_companyId_status_expiresAt_idx" ON "DocumentImport"("companyId", "status", "expiresAt");
CREATE INDEX "DocumentImport_companyId_chantierId_createdAt_idx" ON "DocumentImport"("companyId", "chantierId", "createdAt");

ALTER TABLE "DocumentImport" ADD CONSTRAINT "DocumentImport_companyId_fkey"
    FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DocumentImport" ADD CONSTRAINT "DocumentImport_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DocumentImport" ADD CONSTRAINT "DocumentImport_chantierId_fkey"
    FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id") ON DELETE SET NULL ON UPDATE CASCADE;
