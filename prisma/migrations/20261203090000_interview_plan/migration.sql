-- Interview plan (agenda of topics with their purpose), the practised role,
-- and per-question topic + "why this question" rationale.

-- AlterEnum
ALTER TYPE "QuestionSource" ADD VALUE 'GENERATED_PLAN';

-- AlterTable
ALTER TABLE "Interview" ADD COLUMN     "plan" JSONB,
ADD COLUMN     "targetRole" TEXT;

-- AlterTable
ALTER TABLE "InterviewTurn" ADD COLUMN     "rationale" JSONB,
ADD COLUMN     "topicId" TEXT;
