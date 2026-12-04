-- Migration 009 — More than one quiz (the leash-pulling quiz at /start/leash-pulling)
-- Run this in the Supabase SQL Editor (Database > SQL Editor).
--
-- Safe to deploy the code before running this: until these columns exist a focused
-- quiz still saves its rows (dog, email, "leash pulling" as the problem and a
-- written summary of the answers), the buyer gets the general plan for that problem,
-- and the admin report shows a note instead of the per-quiz funnels. From the moment
-- this has run, the answers are stored, the plan is written from them, and the
-- report splits by quiz.
--
-- Every existing row is a general-quiz row, which is what the default says.

ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS quiz         TEXT NOT NULL DEFAULT 'general',  -- 'general' | 'leash' (see lib/quizzes)
  ADD COLUMN IF NOT EXISTS quiz_answers JSONB;                            -- a focused quiz's own answers; NULL for the general quiz

CREATE INDEX IF NOT EXISTS submissions_quiz_idx ON submissions (quiz);
