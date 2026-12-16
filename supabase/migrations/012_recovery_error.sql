-- ============================================================
-- Migration 012: why an abandoned-cart email did not go out
-- Run in Supabase SQL Editor (Database > SQL Editor)
-- ============================================================

-- The last failure of the abandoned-cart cron for this row: when, and what the
-- mail service answered. Empty when nothing failed. The agents read it with
-- `sys.mjs emails` and `sys.mjs opens`.
-- Safe to run before or after the code is deployed: the code works without it,
-- it only cannot record the reason.
ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS recovery_error TEXT;
