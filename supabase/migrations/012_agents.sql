-- Migration 012 — What the agents work with
-- Run this in the Supabase SQL Editor (Database > SQL Editor), after 011.
--
-- Safe to deploy the code before running this: until these tables exist the ad
-- sync stores spend as before and sends no commands, and /admin/today shows a note.
--
--   decisions.action  what approving a proposal sets in motion (an ad command to queue)
--   ad_commands       changes for the Google Ads script to apply on its next hourly run
--   ad_search_terms   what people typed before clicking an ad, last 30 days (replaced on every sync)
--   ad_keywords       every keyword and what it did over the last 30 days (replaced on every sync)
--   briefs            the chief of staff's morning brief, one per day

ALTER TABLE decisions
  ADD COLUMN IF NOT EXISTS action JSONB;   -- e.g. { "type": "ad_command", "kind": "set_campaign_budget", "params": { ... } }

CREATE TABLE IF NOT EXISTS ad_commands (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind        TEXT NOT NULL,                      -- see lib/ad-commands.ts
  params      JSONB NOT NULL,
  status      TEXT NOT NULL DEFAULT 'queued',     -- 'queued' | 'sent' | 'done' | 'failed'
  result      TEXT,                               -- what the script said after applying it
  decision_id UUID REFERENCES decisions(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at     TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ad_commands_open_idx ON ad_commands (created_at) WHERE status IN ('queued', 'sent');

CREATE TABLE IF NOT EXISTS ad_search_terms (
  term          TEXT NOT NULL,
  campaign_id   TEXT NOT NULL,
  ad_group_id   TEXT NOT NULL,
  campaign_name TEXT,
  ad_group_name TEXT,
  cost_cents    INTEGER NOT NULL DEFAULT 0,       -- ad account currency, last 30 days
  clicks        INTEGER NOT NULL DEFAULT 0,
  impressions   INTEGER NOT NULL DEFAULT 0,
  conversions   NUMERIC NOT NULL DEFAULT 0,
  synced_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (term, campaign_id, ad_group_id)
);

CREATE TABLE IF NOT EXISTS ad_keywords (
  keyword_id    TEXT NOT NULL,
  ad_group_id   TEXT NOT NULL,
  campaign_id   TEXT NOT NULL,
  campaign_name TEXT,
  ad_group_name TEXT,
  text          TEXT,
  match_type    TEXT,                             -- 'EXACT' | 'PHRASE' | 'BROAD'
  status        TEXT,                             -- 'ENABLED' | 'PAUSED'
  cost_cents    INTEGER NOT NULL DEFAULT 0,       -- ad account currency, last 30 days
  clicks        INTEGER NOT NULL DEFAULT 0,
  impressions   INTEGER NOT NULL DEFAULT 0,
  conversions   NUMERIC NOT NULL DEFAULT 0,
  synced_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (keyword_id, ad_group_id)
);

CREATE TABLE IF NOT EXISTS briefs (
  day        DATE PRIMARY KEY,
  body       TEXT NOT NULL,                       -- markdown
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE ad_commands     ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_search_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_keywords     ENABLE ROW LEVEL SECURITY;
ALTER TABLE briefs          ENABLE ROW LEVEL SECURITY;
