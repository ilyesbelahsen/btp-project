ALTER TYPE "DocumentAiUsageStatus" ADD VALUE 'CONSOMMEE';

ALTER TABLE "Company"
ADD COLUMN "aiMonthlyAnalysisLimit" INTEGER NOT NULL DEFAULT 30;

ALTER TABLE "CompanyAiUsagePeriod"
ADD COLUMN "analysesCount" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "budgetMicros" SET DEFAULT 0;

UPDATE "CompanyAiUsagePeriod" AS period
SET "analysesCount" = (
    SELECT COUNT(*)::INTEGER
    FROM "DocumentImport" AS document_import
    WHERE document_import."aiUsagePeriodId" = period."id"
      AND document_import."aiUsageStatus" IN (
          'RESERVE',
          'APPEL_EN_COURS',
          'FACTURE_ESTIMEE',
          'INCERTAIN'
      )
);
