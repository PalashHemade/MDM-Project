-- Candidates can cancel an interview (kept in history as "Abgebrochen", without a rating).
ALTER TYPE "InterviewStatus" ADD VALUE 'CANCELLED';
