CREATE TYPE "DocumentAiUsageStatus" AS ENUM (
    'NON_DEMARRE',
    'RESERVE',
    'FACTURE_ESTIMEE',
    'INCERTAIN',
    'NON_FACTURE'
);

ALTER TABLE "Company"
ADD COLUMN "aiMonthlyBudgetMicros" BIGINT NOT NULL DEFAULT 5000000;

CREATE TABLE "CompanyAiUsagePeriod" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "periodStart" DATE NOT NULL,
    "budgetMicros" BIGINT NOT NULL,
    "spentMicros" BIGINT NOT NULL DEFAULT 0,
    "reservedMicros" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyAiUsagePeriod_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CompanyAiUsagePeriod_companyId_periodStart_key"
ON "CompanyAiUsagePeriod"("companyId", "periodStart");

CREATE INDEX "CompanyAiUsagePeriod_companyId_periodStart_idx"
ON "CompanyAiUsagePeriod"("companyId", "periodStart");

ALTER TABLE "CompanyAiUsagePeriod"
ADD CONSTRAINT "CompanyAiUsagePeriod_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DocumentImport"
ADD COLUMN "aiUsagePeriodId" TEXT,
ADD COLUMN "aiUsageStatus" "DocumentAiUsageStatus" NOT NULL DEFAULT 'NON_DEMARRE',
ADD COLUMN "aiModel" TEXT,
ADD COLUMN "aiInputTokens" INTEGER,
ADD COLUMN "aiOutputTokens" INTEGER,
ADD COLUMN "aiCachedInputTokens" INTEGER,
ADD COLUMN "aiCostMicros" BIGINT,
ADD COLUMN "aiReservedMicros" BIGINT,
ADD COLUMN "aiPricingVersion" TEXT;

CREATE INDEX "DocumentImport_aiUsagePeriodId_aiUsageStatus_idx"
ON "DocumentImport"("aiUsagePeriodId", "aiUsageStatus");

ALTER TABLE "DocumentImport"
ADD CONSTRAINT "DocumentImport_aiUsagePeriodId_fkey"
FOREIGN KEY ("aiUsagePeriodId") REFERENCES "CompanyAiUsagePeriod"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
