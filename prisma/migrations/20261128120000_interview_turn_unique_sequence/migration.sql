-- Prevents two turns with the same position in one interview (e.g. from a
-- double-submitted answer). Fails if duplicates already exist — see README.
-- CreateIndex
CREATE UNIQUE INDEX "InterviewTurn_interviewId_sequence_key" ON "InterviewTurn"("interviewId", "sequence");
