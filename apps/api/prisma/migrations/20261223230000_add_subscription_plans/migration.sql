CREATE TABLE "SubscriptionPlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "monthlyPriceCents" INTEGER,
    "maxWorkers" INTEGER,
    "maxActiveChantiers" INTEGER,
    "maxPatrons" INTEGER,
    "maxComptables" INTEGER,
    "maxConducteurs" INTEGER,
    "monthlyAiAnalysisLimit" INTEGER,
    "isSellable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY ("id")
);

INSERT INTO "SubscriptionPlan" (
    "id", "name", "monthlyPriceCents", "maxWorkers", "maxActiveChantiers",
    "maxPatrons", "maxComptables", "maxConducteurs", "monthlyAiAnalysisLimit",
    "isSellable", "updatedAt"
) VALUES
    ('ESSENTIEL', 'Essentiel', 5900, 10, 3, 1, 1, 1, 3, true, CURRENT_TIMESTAMP),
    ('EQUIPE', 'Équipe', 12900, 25, 10, 2, 1, 3, 10, true, CURRENT_TIMESTAMP),
    ('PILOTAGE', 'Pilotage', 24900, 60, 30, 3, 3, 8, 30, true, CURRENT_TIMESTAMP),
    ('ENTREPRISE', 'Entreprise', 49900, 120, 50, 5, 5, 15, 50, true, CURRENT_TIMESTAMP),
    ('HISTORIQUE', 'Historique — à reclasser', NULL, NULL, NULL, NULL, NULL, NULL, NULL, false, CURRENT_TIMESTAMP);

ALTER TABLE "Company"
ADD COLUMN "planId" TEXT;

UPDATE "Company"
SET "planId" = 'HISTORIQUE'
WHERE "planId" IS NULL;

ALTER TABLE "Company"
ALTER COLUMN "planId" SET DEFAULT 'HISTORIQUE',
ALTER COLUMN "planId" SET NOT NULL;

ALTER TABLE "CompanySubscription"
ADD COLUMN "planId" TEXT;

CREATE INDEX "Company_planId_idx" ON "Company"("planId");
CREATE INDEX "CompanySubscription_planId_idx" ON "CompanySubscription"("planId");

ALTER TABLE "Company"
ADD CONSTRAINT "Company_planId_fkey"
FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CompanySubscription"
ADD CONSTRAINT "CompanySubscription_planId_fkey"
FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
