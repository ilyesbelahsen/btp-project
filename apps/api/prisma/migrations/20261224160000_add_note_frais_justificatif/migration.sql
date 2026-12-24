ALTER TABLE "NoteFrais"
ADD COLUMN "justificatifObjectKey" TEXT,
ADD COLUMN "justificatifMimeType" TEXT,
ADD COLUMN "justificatifOriginalName" TEXT,
ADD COLUMN "justificatifSizeBytes" INTEGER,
ADD COLUMN "justificatifUploadedAt" TIMESTAMP(3);
