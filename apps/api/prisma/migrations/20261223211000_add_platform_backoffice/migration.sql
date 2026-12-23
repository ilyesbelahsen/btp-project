CREATE TYPE "CompanySubscriptionStatus" AS ENUM (
  'ACTIVE',
  'SUSPENDED',
  'EXPIRED',
  'CANCELLED'
);

CREATE TYPE "InvitationDeliveryStatus" AS ENUM (
  'PENDING',
  'SENT',
  'FAILED',
  'MANUAL'
);

ALTER TABLE "User"
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "PlatformAdmin" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "password" TEXT NOT NULL,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
  "lockedUntil" TIMESTAMP(3),
  "lastLoginAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PlatformAdmin_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompanySubscription" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "offerName" TEXT NOT NULL,
  "contractReference" TEXT,
  "status" "CompanySubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3),
  "createdByPlatformAdminId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "CompanySubscription_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PlatformAdminAuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "companyId" TEXT,
  "action" TEXT NOT NULL,
  "details" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PlatformAdminAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UserInvitation" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "acceptedAt" TIMESTAMP(3),
  "deliveryStatus" "InvitationDeliveryStatus" NOT NULL DEFAULT 'PENDING',
  "emailSentAt" TIMESTAMP(3),
  "createdByPlatformAdminId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "UserInvitation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlatformAdmin_email_key" ON "PlatformAdmin"("email");
CREATE INDEX "CompanySubscription_companyId_status_idx"
ON "CompanySubscription"("companyId", "status");
CREATE INDEX "CompanySubscription_endsAt_idx" ON "CompanySubscription"("endsAt");
CREATE INDEX "PlatformAdminAuditLog_companyId_createdAt_idx"
ON "PlatformAdminAuditLog"("companyId", "createdAt");
CREATE INDEX "PlatformAdminAuditLog_actorId_createdAt_idx"
ON "PlatformAdminAuditLog"("actorId", "createdAt");
CREATE UNIQUE INDEX "UserInvitation_userId_key" ON "UserInvitation"("userId");
CREATE UNIQUE INDEX "UserInvitation_tokenHash_key" ON "UserInvitation"("tokenHash");
CREATE INDEX "UserInvitation_companyId_createdAt_idx"
ON "UserInvitation"("companyId", "createdAt");
CREATE INDEX "UserInvitation_expiresAt_acceptedAt_idx"
ON "UserInvitation"("expiresAt", "acceptedAt");

ALTER TABLE "CompanySubscription"
ADD CONSTRAINT "CompanySubscription_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CompanySubscription"
ADD CONSTRAINT "CompanySubscription_createdByPlatformAdminId_fkey"
FOREIGN KEY ("createdByPlatformAdminId") REFERENCES "PlatformAdmin"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PlatformAdminAuditLog"
ADD CONSTRAINT "PlatformAdminAuditLog_actorId_fkey"
FOREIGN KEY ("actorId") REFERENCES "PlatformAdmin"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PlatformAdminAuditLog"
ADD CONSTRAINT "PlatformAdminAuditLog_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "UserInvitation"
ADD CONSTRAINT "UserInvitation_companyId_fkey"
FOREIGN KEY ("companyId") REFERENCES "Company"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "UserInvitation"
ADD CONSTRAINT "UserInvitation_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "UserInvitation"
ADD CONSTRAINT "UserInvitation_createdByPlatformAdminId_fkey"
FOREIGN KEY ("createdByPlatformAdminId") REFERENCES "PlatformAdmin"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
