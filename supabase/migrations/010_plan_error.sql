-- Migration 010 — Why a plan generation attempt failed
-- Run this in the Supabase SQL Editor (Database > SQL Editor).
--
-- Safe to deploy the code before running this: until the column exists, failures
-- are only written to the server logs, as before. From the moment this has run,
-- every failed attempt adds a line here (when, which run, what went wrong), kept
-- even after a later attempt succeeds, and the admin report shows it on the order.

ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS plan_error TEXT;  -- log of failed generation attempts, one per line, newest last
