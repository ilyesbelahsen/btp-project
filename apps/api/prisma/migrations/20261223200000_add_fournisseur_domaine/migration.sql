ALTER TABLE "Fournisseur"
ADD COLUMN "domaine" TEXT;

UPDATE "Fournisseur"
SET "domaine" = "fonction",
    "fonction" = NULL
WHERE "type" = 'MATERIAUX'
  AND "fonction" IS NOT NULL;
