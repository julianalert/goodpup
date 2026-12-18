-- Migration 013 — The Link Builder's desk (agents/links, lib/system/links.ts)
-- Run this in the Supabase SQL Editor (Database > SQL Editor).
--
-- link_prospects     one row per site the agent wants a link or a mention from
-- link_messages      every email of the outreach mailbox that belongs to a prospect:
--                    what the agent wrote (waiting for review, queued, sent) and what came back
-- link_wins          the links and mentions actually earned, each one checked on its page
-- link_suppressions  addresses and domains that must never be written to again
--
-- Safe to deploy the code before running this: until the tables exist the Links page
-- says so and the agent's commands answer that this migration is missing.

CREATE TABLE IF NOT EXISTS link_prospects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain          TEXT NOT NULL UNIQUE,           -- the site's host, lowercase, without www
  site_name       TEXT,
  lane            TEXT NOT NULL,                  -- directory | resource | broken | listicle | journalist | skyscraper | guest | data | mention
  page_url        TEXT,                           -- the page of theirs the link would sit on (or the form to fill)
  target_url      TEXT,                           -- the page of ours that is offered
  contact_name    TEXT,
  contact_email   TEXT,
  contact_source  TEXT,                           -- the public page where that address is written
  why             TEXT,                           -- one or two lines: why this site, and what is in it for them
  authority       INT,                            -- DataForSEO rank of the domain, 0 to 100 (lib/system/backlinks.ts)
  status          TEXT NOT NULL DEFAULT 'new',    -- new | contacted | replied | won | lost | owner
  owner_task      TEXT,                           -- status 'owner': what only the owner can do (a CAPTCHA, an account, a call)
  notes           TEXT,
  last_contact_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS link_prospects_status_idx ON link_prospects (status, updated_at DESC);
CREATE INDEX IF NOT EXISTS link_prospects_lane_idx   ON link_prospects (lane, status);

DROP TRIGGER IF EXISTS link_prospects_updated_at ON link_prospects;
CREATE TRIGGER link_prospects_updated_at
  BEFORE UPDATE ON link_prospects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS link_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id  UUID NOT NULL REFERENCES link_prospects(id) ON DELETE CASCADE,
  direction    TEXT NOT NULL,                     -- out | in
  kind         TEXT NOT NULL,                     -- out: first | followup | reply | quote      in: inbound | bounce
  from_email   TEXT,
  to_email     TEXT,
  subject      TEXT,
  body         TEXT,                              -- plain text; for an outgoing email, without the signature the site adds
  status       TEXT NOT NULL,                     -- out: review | queued | sent | failed | cancelled      in: received | handled
  message_id   TEXT UNIQUE,                       -- the email's own Message-ID header
  in_reply_to  TEXT,
  approved_at  TIMESTAMPTZ,                       -- when the owner approved it in the dashboard
  owner_note   TEXT,                              -- what the owner wrote when he declined it
  sent_at      TIMESTAMPTZ,
  error        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS link_messages_prospect_idx ON link_messages (prospect_id, created_at);
CREATE INDEX IF NOT EXISTS link_messages_status_idx   ON link_messages (direction, status, created_at);

CREATE TABLE IF NOT EXISTS link_wins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id   UUID REFERENCES link_prospects(id) ON DELETE SET NULL,
  source_url    TEXT NOT NULL UNIQUE,             -- the page that links to us or names us
  source_domain TEXT NOT NULL,
  target_url    TEXT,                             -- where the link points; NULL for a mention without a link
  anchor        TEXT,
  rel           TEXT NOT NULL,                    -- follow | nofollow | sponsored | ugc | mention
  lane          TEXT,
  live          BOOLEAN NOT NULL DEFAULT TRUE,    -- still there at the last check
  status_code   INT,
  authority     INT,
  note          TEXT,
  first_seen    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_checked  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS link_wins_domain_idx ON link_wins (source_domain);

CREATE TABLE IF NOT EXISTS link_suppressions (
  value       TEXT PRIMARY KEY,                   -- an address or a domain, lowercase
  reason      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Same model as submissions and system_items: only the server (service role) reads and writes.
ALTER TABLE link_prospects    ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_messages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_wins         ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_suppressions ENABLE ROW LEVEL SECURITY;
