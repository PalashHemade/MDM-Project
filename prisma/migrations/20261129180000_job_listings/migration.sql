-- AlterTable
ALTER TABLE "CandidateProfile" ADD COLUMN     "jobFields" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "JobPosting" ADD COLUMN     "externalId" TEXT,
ADD COLUMN     "field" TEXT,
ADD COLUMN     "lastSeenAt" TIMESTAMP(3),
ADD COLUMN     "postedAt" TIMESTAMP(3),
ADD COLUMN     "remote" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "salaryMax" INTEGER,
ADD COLUMN     "salaryMin" INTEGER,
ADD COLUMN     "source" TEXT,
ADD COLUMN     "url" TEXT,
ADD COLUMN     "visaSponsorship" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "JobMatch" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "jobPostingId" TEXT NOT NULL,
    "instantScore" INTEGER NOT NULL,
    "aiScore" INTEGER,
    "aiReport" JSONB,
    "ratedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobMatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "JobMatch_profileId_aiScore_idx" ON "JobMatch"("profileId", "aiScore");

-- CreateIndex
CREATE UNIQUE INDEX "JobMatch_profileId_jobPostingId_key" ON "JobMatch"("profileId", "jobPostingId");

-- CreateIndex
CREATE INDEX "JobPosting_field_postedAt_idx" ON "JobPosting"("field", "postedAt");

-- CreateIndex
CREATE UNIQUE INDEX "JobPosting_source_externalId_key" ON "JobPosting"("source", "externalId");

-- AddForeignKey
ALTER TABLE "JobMatch" ADD CONSTRAINT "JobMatch_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "CandidateProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobMatch" ADD CONSTRAINT "JobMatch_jobPostingId_fkey" FOREIGN KEY ("jobPostingId") REFERENCES "JobPosting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

