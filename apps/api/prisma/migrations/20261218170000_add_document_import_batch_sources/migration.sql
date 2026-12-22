ALTER TABLE "DocumentImport"
ADD COLUMN "batchParentId" TEXT;

CREATE INDEX "DocumentImport_batchParentId_idx"
ON "DocumentImport"("batchParentId");

ALTER TABLE "DocumentImport"
ADD CONSTRAINT "DocumentImport_batchParentId_fkey"
FOREIGN KEY ("batchParentId") REFERENCES "DocumentImport"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
