CREATE TYPE "DepenseStatutPaiement" AS ENUM ('PAYEE', 'NON_PAYEE');

ALTER TABLE "Depense"
    ADD COLUMN "statutPaiement" "DepenseStatutPaiement" NOT NULL DEFAULT 'NON_PAYEE',
    ADD COLUMN "datePaiement" TIMESTAMP(3);
