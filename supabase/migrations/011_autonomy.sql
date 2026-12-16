-- Migration 011 — The shared tables of the autonomous system
-- Run this in the Supabase SQL Editor (Database > SQL Editor).
--
-- Safe to deploy the code before running this: until these tables exist the ad
-- sync endpoint answers "not set up" (and never asks for a pause), and the admin
-- report shows a note instead of the Google Ads card.
--
-- What each table is for:
--   ad_spend_daily  what the ads cost, per day and campaign (written hourly by the
--                   Google Ads script through /api/ads/sync)
--   limits          the caps the system works inside, and whether it has paused the ads
--   decisions       every action the system takes or proposes, and what came of it
--   experiments     split tests: what is being tried, on whom, and which side won
--   learnings       short dated lessons the agents read before acting
--   agent_runs      one row per agent run: what it did and what it cost

-- ── Ad spend ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS ad_spend_daily (
  day             DATE    NOT NULL,                 -- in the ad account's own time zone
  platform        TEXT    NOT NULL DEFAULT 'google',
  campaign_id     TEXT    NOT NULL,
  campaign_name   TEXT,
  campaign_status TEXT,                             -- 'ENABLED' | 'PAUSED' | 'REMOVED' at the last sync
  cost_cents      INTEGER NOT NULL DEFAULT 0,       -- in the ad account's currency (see `currency`)
  clicks          INTEGER NOT NULL DEFAULT 0,
  impressions     INTEGER NOT NULL DEFAULT 0,
  conversions     NUMERIC NOT NULL DEFAULT 0,       -- as the ad platform counts them
  conversions_value_cents INTEGER NOT NULL DEFAULT 0,
  currency        TEXT    NOT NULL DEFAULT 'usd',
  synced_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (day, platform, campaign_id)
);

-- ── Limits (one row) ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS limits (
  id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),   -- a single row, always TRUE

  -- Yours to change. All in US cents.
  daily_ad_budget_cents   INTEGER NOT NULL DEFAULT 2000,   -- $20 a day
  max_cost_per_sale_cents INTEGER NOT NULL DEFAULT 3000,   -- $30
  stop_loss_cents         INTEGER NOT NULL DEFAULT 10000,  -- pause after $100 spent with no order

  -- 1 unit of the ad account's currency in US dollars. 1 when the account bills
  -- in dollars; about 1.05 to 1.20 when it bills in euros.
  ads_fx_rate NUMERIC NOT NULL DEFAULT 1,

  -- Written by the system
  ads_paused          BOOLEAN NOT NULL DEFAULT FALSE,  -- TRUE = the script keeps every campaign paused
  ads_paused_reason   TEXT,
  ads_paused_at       TIMESTAMPTZ,
  stop_loss_reset_at  TIMESTAMPTZ,                     -- set when you resume: the stop-loss counts from the next day
  ads_last_sync_at    TIMESTAMPTZ,
  ads_currency        TEXT,                            -- the ad account's currency, as the script reports it
  ads_budget_total_cents INTEGER,                      -- daily budgets of the enabled campaigns, added up

  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO limits (id) VALUES (TRUE) ON CONFLICT (id) DO NOTHING;

DROP TRIGGER IF EXISTS limits_updated_at ON limits;
CREATE TRIGGER limits_updated_at
  BEFORE UPDATE ON limits
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Decisions ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS decisions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent      TEXT NOT NULL,                      -- 'sensor' | 'paid' | 'organic' | 'conversion' | 'email' | 'support' | 'chief' | 'owner'
  level      TEXT NOT NULL DEFAULT 'auto',       -- 'auto' (acted alone) | 'report' (acted, then told you) | 'approval' (waits for you)
  status     TEXT NOT NULL DEFAULT 'executed',   -- 'proposed' | 'approved' | 'rejected' | 'executed' | 'undone'
  title      TEXT NOT NULL,                      -- one line: what was done or is proposed
  detail     TEXT,                               -- why, in plain words
  evidence   JSONB,                              -- the numbers behind it
  outcome    TEXT,                               -- what happened next, filled in later
  decided_by TEXT,                               -- who approved or rejected a proposal
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS decisions_created_idx ON decisions (created_at DESC);
CREATE INDEX IF NOT EXISTS decisions_open_idx    ON decisions (status) WHERE status = 'proposed';

-- ── Experiments ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS experiments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         TEXT NOT NULL UNIQUE,               -- e.g. 'leash-headline-2026-12'
  hypothesis  TEXT NOT NULL,
  surface     TEXT NOT NULL,                      -- where it runs, e.g. 'quiz:leash' | 'order-page' | 'email:recovery-2'
  variants    JSONB NOT NULL,                     -- [{ "id": "a", "label": "Control" }, { "id": "b", "label": "..." }]
  metric      TEXT NOT NULL,                      -- what decides it, e.g. 'paid / starts'
  stop_rule   TEXT,                               -- when to call it
  status      TEXT NOT NULL DEFAULT 'draft',      -- 'draft' | 'running' | 'won' | 'lost' | 'inconclusive' | 'stopped'
  winner      TEXT,
  result      JSONB,
  started_at  TIMESTAMPTZ,
  ended_at    TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Learnings ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS learnings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area       TEXT NOT NULL,                       -- 'paid' | 'organic' | 'conversion' | 'email' | 'support' | 'product'
  lesson     TEXT NOT NULL,                       -- one or two sentences an agent can act on
  evidence   JSONB,
  source     TEXT,                                -- the decision or experiment it came from
  retired_at TIMESTAMPTZ,                         -- set when it stops being true
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS learnings_area_idx ON learnings (area) WHERE retired_at IS NULL;

-- ── Agent runs ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS agent_runs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent       TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'ok',         -- 'ok' | 'failed' | 'skipped'
  summary     TEXT,                               -- what it did, in a few lines
  cost_cents  INTEGER,                            -- what the run cost, when known
  started_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS agent_runs_agent_idx ON agent_runs (agent, started_at DESC);

-- Same model as submissions: only the server (service role) reads and writes.
ALTER TABLE ad_spend_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE limits         ENABLE ROW LEVEL SECURITY;
ALTER TABLE decisions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE learnings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_runs     ENABLE ROW LEVEL SECURITY;
