# The agents

The agents that run PawCraft day to day, and what they know. Their dashboard is https://system.pawcraftplan.com (code in `app/system`).

```
Julian (owner)
└── Chief of Staff        co-CEO, chairs the meetings, daily report
    ├── CMO               revenue and growth
    │   ├── SEO / GEO     one post a day, organic growth
    │   ├── CRO           the conversion funnel every morning, recommendations
    │   ├── SEA Manager   the Google Ads campaign: daily check, Monday audit
    │   ├── Short Form    one clip a day for TikTok and Instagram Reels
    │   └── Link Builder  links and mentions from other sites, every day
    ├── CTO               the platform works, customers get what they paid for
    └── Researcher        one deep research a week
```

## Files

| File | What it is | Read by |
|---|---|---|
| `company/COMPANY.md` | What the company is, what it sells, what the owner has decided | Every agent, every run |
| `company/OPERATING-SYSTEM.md` | How any agent works: the run, the tools, what it may do, how it writes to the dashboard | Every agent, every run |
| `company/MEETING.md` | The two daily leadership meetings, the record, the email to the owner | Chief of Staff, CMO, CTO |
| `<slug>/SKILL.md` | One agent's own job and expertise | That agent. Shown on its page in the dashboard |
| `sea/PLAYBOOK.md` | The research behind the SEA manager's rules: low-budget Google Ads, with sources (December 2026) | The SEA manager, on Mondays |
| `shorts/PLAYBOOK.md` | The research behind the Short Form Producer's rules: what travelled in the dog niche, hooks, pacing, each platform's rules, with sources (December 2026) | The Short Form Producer, on Mondays |
| `links/PLAYBOOK.md` | The research behind the Link Builder's rules: what Google allows, what AI answers cite, what each tactic yields, the legal floor for outreach email, with sources (December 2026) | The Link Builder, on Mondays |
| `links/LISTING-KIT.md` | The only words that go into a directory listing or a profile | The Link Builder |
| `../social/README.md` | The manual of the clip pipeline (`social/`) | The Short Form Producer |

An agent keeps its own memory as `note` items in the dashboard, given back to it at the start of each run.

## How they run

Each agent is a **cloud scheduled task** (claude.ai/code/routines, environment "PawCraft"): it runs in Anthropic's cloud on a fresh clone of this repository, whether or not the owner's computer is on. A task's prompt only points to the files above, so the instructions live here, in the repository: what is on `main` is what the agents follow at their next run. Times are Europe/Lisbon.

| Task | When | Who |
|---|---|---|
| PawCraft · Monday trend study (Shorts) | Monday, 3:30 | Short Form Producer |
| PawCraft · Daily short-form clip (Shorts) | Every day, 5:00 | Short Form Producer |
| PawCraft · Monday Google Ads audit (SEA) | Monday, 6:00 | SEA Manager |
| PawCraft · Daily Google Ads check (SEA) | Tuesday to Sunday, 6:00 | SEA Manager |
| PawCraft · Funnel analysis (CRO) | Every day, 7:30 | CRO |
| PawCraft · Morning leadership meeting | Every day, 8:30 | Chief of Staff chairs; CMO and CTO take part |
| PawCraft daily blog post | Every day, 10:00 | SEO / GEO |
| PawCraft · Daily link building (Links) | Every day, 11:30 | Link Builder |
| PawCraft · Weekly research | Monday, 14:00 | Researcher |
| PawCraft · Sunday short-form review (Shorts) | Sunday, 17:00 | Short Form Producer |
| PawCraft · Evening leadership meeting | Every day, 18:30 | Chief of Staff chairs; CMO and CTO take part; daily report |

After each meeting the Chief of Staff emails the minutes to the owner. The address is not in the repository: it is the `SYSTEM_OWNER_EMAIL` variable of the site, or the `owner_email` setting stored with the dashboard's data.

## The tools

`scripts/system/sys.mjs` is the agents' only way to read the business and write to the dashboard. It is a thin client with no dependency: the commands are carried out by the site (`/api/system/agent`, code in `lib/system/commands.ts`), which holds the keys to the database, Stripe and Resend. The agents' sandbox only needs `SUPABASE_SERVICE_ROLE_KEY`, from which the command line derives its token (`lib/system/agent-token.ts`). Data: table `system_items`, migration `supabase/migrations/011_system.sql`. See "Your tools" in `company/OPERATING-SYSTEM.md`.

## The Google Ads bridge

The agents have no login and no API access to Google Ads. A Google Ads script, `scripts/system/google-ads-bridge.js`, lives inside the account (Tools > Bulk actions > Scripts) and runs there every hour, on Google's servers. Each run it asks the site what to read and which changes the SEA manager queued (`GET /api/system/ads-bridge`), applies them, and posts back what it read (`POST`). The site keeps the last report and the queue with the dashboard's data (`lib/system/ads.ts`); the agents read them with `sys.mjs ads` and the SEA manager queues changes with `sys.mjs ads-do`.

Three guard rails, in three places: the site refuses an operation that is not on its list or is out of bounds; the script touches one campaign only (`BOFU`) and holds the ceiling of the daily budget, which no agent can edit; the SEA manager's skill says what stays the owner's (raising the budget needs his approval; he switches a campaign he paused back on himself).

To install or update it, on the owner's computer: `node scripts/system/ads-bridge-install.mjs` writes `scripts/system/google-ads-bridge.local.js`, the script with its token filled in (ignored by git: it holds a secret). Paste it into a new script in Google Ads, authorize it, run Preview once (it reads and reports, and changes nothing), then set its frequency to Hourly. To stop the agents from changing anything, set `APPLY_CHANGES: false` in the script, or disable it in Google Ads.

## The short-form pipeline

The Short Form Producer makes its clips with the project in `social/` (its own `package.json`, kept out of the site's build; manual in `social/README.md`): an ElevenLabs voice with the time of every word, pictures from OpenAI (no stock footage), up to two generated clips a day through the Higgsfield connector attached to its daily task, sounds, then a Remotion render driven by one recipe file per clip. `social/scripts/check.mjs` refuses a clip whose hook is not complete at the first frame or where nothing changes on screen for 3 seconds.

A finished clip is not committed: its files go to the public `shorts` storage bucket and its record (captions, script, sources, recipe) to the dashboard's own table, through `sys.mjs shorts-upload` and `shorts-clip` (`lib/system/shorts.ts`). The owner reviews it at `/system/shorts`, approves or sends it back, then posts it by hand. No agent holds a login to a social account.

Every morning the agent reads the two accounts with `sys.mjs shorts-read` (the accounts come from `getShortsAccounts`, `lib/system/shorts.ts`: Instagram's is written there, TikTok's handle is the stored setting `shorts_tiktok_handle`, kept out of this repository because it is the owner's own account). The pages are fetched from the agent's sandbox, like `health`, and only what a visitor who is not signed in can open: each profile as the platform offers it for embedding (followers, latest posts), then each post's own page (views, likes, comments; on TikTok also shares and saves). A post is tied to its clip by its caption, so the owner does not have to paste its address. One reading a day is kept per post and per account. What the platforms do not show in public (watch time, Instagram's sends and saves) the owner can type in the dashboard; a figure of his is never lowered. If a platform changes its page, `shorts-read` says which page it could not read and goes on: the parsing is in `scripts/system/sys.mjs`, under "shorts-read".

The task's sandbox needs one variable more than the other agents, in the "PawCraft" environment: `ELEVENLABS_API_KEY`. `OPENAI_API_KEY` is already there. The voice and its model are not secrets: they are in `social/rules.json`.

## The outreach mailbox

The Link Builder writes to other sites' editors, and no agent holds a mailbox. It queues an email with `sys.mjs links-send`; the site checks it and sends it (`lib/system/links.ts`, `lib/system/outreach-mail.ts`). Outreach never goes through Resend, whose rules forbid cold email: it goes through a real mailbox, by SMTP, and the answers are read by IMAP. The inbox is opened read-only and only the messages that belong to a site on the agent's list are read: the rest of the mailbox is the owner's.

The limits are in the code, not in the skill: one row per site, a ceiling on first emails per day (5, rising by 5 a week to 20), two follow-ups, a suppression list fed by bounces and by "no thanks", a lint on every email, the owner's review of the first 10 emails on `/system/links`, and a pause switch there. A link counts as earned only when the site has fetched the page and found it; every Monday it fetches them all again.

To check the mailbox, `node scripts/system/sys.mjs links-test` sends one sample email, with the real signature, to the owner's own test addresses (the `links_test_to` row of the settings table, comma-separated) and to nobody else, six a day at most; it also checks that the inbox opens.

Two scheduled jobs of the site (`vercel.json`): `/api/cron/links-mail` every 15 minutes (reads the answers, sends two queued emails during United States office hours) and `/api/cron/links-verify` on Monday (re-checks the links). Tables: `supabase/migrations/013_links.sql`.

Variables of the site, in Vercel (none is needed in the agents' sandbox):

| Variable | What |
|---|---|
| `OUTREACH_MAIL_USER`, `OUTREACH_MAIL_PASSWORD` | The outreach mailbox. Without them emails wait in the queue and nothing is sent |
| `OUTREACH_SMTP_HOST`, `OUTREACH_IMAP_HOST` | Only if the mailbox is not at OVH (default `ssl0.ovh.net`) |
| `OUTREACH_FROM_NAME` | Default "Julian from PawCraft" |
| `OUTREACH_POSTAL` | The postal line under the signature. Default "Miami, Florida" |
| `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` | Backlink data, paid per request |
| `LINKS_BACKLINKS_DAILY_USD` | The ceiling on that spending per day. Default 0.50 |

## Adding an agent

1. Add it to `lib/system/agents.ts` (slug, boss, mission, schedule, task name).
2. Write `agents/<slug>/SKILL.md`: who it is, what it answers for, how it thinks, its run step by step, what it posts and to whom, its memory, what it never does.
3. Add it to the table in `company/OPERATING-SYSTEM.md`, and to its boss's skill ("Managing …").
4. Create its cloud scheduled task in the "PawCraft" environment, with a prompt like the others: read the files, follow the skill.

Changing a skill or a schedule is the owner's decision.
