CREATE TABLE "FactureNumeroSequence" (
    "companyId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "FactureNumeroSequence_pkey" PRIMARY KEY ("companyId", "year")
);

ALTER TABLE "FactureNumeroSequence"
ADD CONSTRAINT "FactureNumeroSequence_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
