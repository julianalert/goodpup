-- Migration 011 — The agent system (system.pawcraftplan.com)
-- Run this in the Supabase SQL Editor (Database > SQL Editor).
--
-- system_items: everything the agents produce and everything the owner answers.
-- One row per item, whatever its type:
--   report          an agent's report (the Chief of Staff's daily report, the SEO agent's post report…)
--   meeting         the minutes of a morning or evening meeting
--   decision        a decision taken in a meeting (parent_id = the meeting)
--   action          something an agent did on its own
--   recommendation  something an agent advises, with no approval needed to read it
--   approval        something that waits for the owner's yes or no
--   incident        something broken or at risk (delivery, checkout, site)
--   directive       an instruction from a boss to a report, or from the owner to the agents
--   note            an agent's own memory: what it learned and wants to remember
--
-- Safe to deploy the code before running this: until the table exists the dashboard
-- says so and shows the live business figures only.

CREATE TABLE IF NOT EXISTS system_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        TEXT NOT NULL,
  agent       TEXT NOT NULL,                    -- who wrote it: an agent slug (lib/system/agents.ts) or 'owner'
  to_agent    TEXT,                             -- who it is for: an agent slug, 'owner', or NULL for everyone
  title       TEXT NOT NULL,
  summary     TEXT,                             -- one or two sentences, shown in lists
  body        TEXT,                             -- Markdown
  data        JSONB,                            -- anything structured (figures, links, attendees)
  status      TEXT NOT NULL DEFAULT 'logged',
  -- status by type: approval 'pending' | 'approved' | 'rejected' | 'done'
  --                 incident 'open' | 'resolved'        recommendation 'open' | 'done' | 'dismissed'
  --                 directive 'open' | 'done'           note 'active' | 'archived'
  --                 report, meeting, decision, action 'logged'
  priority    TEXT NOT NULL DEFAULT 'normal',   -- 'low' | 'normal' | 'high' | 'urgent'
  parent_id   UUID REFERENCES system_items(id) ON DELETE SET NULL,
  owner_note  TEXT,                             -- what the owner wrote when deciding
  decided_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS system_items_created_idx ON system_items (created_at DESC);
CREATE INDEX IF NOT EXISTS system_items_type_idx    ON system_items (type, status, created_at DESC);
CREATE INDEX IF NOT EXISTS system_items_agent_idx   ON system_items (agent, created_at DESC);
CREATE INDEX IF NOT EXISTS system_items_parent_idx  ON system_items (parent_id) WHERE parent_id IS NOT NULL;

DROP TRIGGER IF EXISTS system_items_updated_at ON system_items;
CREATE TRIGGER system_items_updated_at
  BEFORE UPDATE ON system_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Same model as submissions: only the server (service role) reads and writes.
ALTER TABLE system_items ENABLE ROW LEVEL SECURITY;
