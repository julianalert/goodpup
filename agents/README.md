# The agents

The agents that run PawCraft day to day, and what they know. Their dashboard is https://system.pawcraftplan.com (code in `app/system`).

```
Julian (owner)
└── Chief of Staff        co-CEO, chairs the meetings, daily report
    ├── CMO               revenue and growth
    │   ├── SEO / GEO     one post a day, organic growth
    │   ├── CRO           the conversion funnel every morning, recommendations
    │   └── SEA Manager   the Google Ads campaign: daily check, Monday audit
    ├── CTO               the platform works, customers get what they paid for
    └── Researcher        one deep research a week
```

## Files

| File | What it is | Read by |
|---|---|---|
| `company/COMPANY.md` | What the company is, what it sells, what the owner has decided | Every agent, every run |
| `company/OPERATING-SYSTEM.md` | How any agent works: the run, the tools, what it may do, how it writes to the dashboard | Every agent, every run |
| `company/MEETING.md` | The two daily direction meetings, the record, the email to the owner | Chief of Staff, CMO, CTO |
| `<slug>/SKILL.md` | One agent's own job and expertise | That agent. Shown on its page in the dashboard |
| `sea/PLAYBOOK.md` | The research behind the SEA manager's rules: low-budget Google Ads, with sources (December 2026) | The SEA manager, on Mondays |

An agent keeps its own memory as `note` items in the dashboard, given back to it at the start of each run.

## How they run

Each agent is a **cloud scheduled task** (claude.ai/code/routines, environment "PawCraft"): it runs in Anthropic's cloud on a fresh clone of this repository, whether or not the owner's computer is on. A task's prompt only points to the files above, so the instructions live here, in the repository: what is on `main` is what the agents follow at their next run. Times are Europe/Lisbon.

| Task | When | Who |
|---|---|---|
| PawCraft · Audit Google Ads du lundi (SEA) | Monday, 6:00 | SEA Manager |
| PawCraft · Contrôle Google Ads du jour (SEA) | Tuesday to Sunday, 6:00 | SEA Manager |
| PawCraft · Analyse de l'entonnoir (CRO) | Every day, 7:30 | CRO |
| PawCraft · Réunion de direction du matin | Every day, 8:30 | Chief of Staff chairs; CMO and CTO take part |
| PawCraft daily blog post | Every day, 10:00 | SEO / GEO |
| PawCraft · Recherche de la semaine | Monday, 14:00 | Researcher |
| PawCraft · Réunion de direction du soir | Every day, 18:30 | Chief of Staff chairs; CMO and CTO take part; daily report |

After each meeting the Chief of Staff emails the minutes to the owner. The address is not in the repository: it is the `SYSTEM_OWNER_EMAIL` variable of the site, or the `owner_email` setting stored with the dashboard's data.

## The tools

`scripts/system/sys.mjs` is the agents' only way to read the business and write to the dashboard. It is a thin client with no dependency: the commands are carried out by the site (`/api/system/agent`, code in `lib/system/commands.ts`), which holds the keys to the database, Stripe and Resend. The agents' sandbox only needs `SUPABASE_SERVICE_ROLE_KEY`, from which the command line derives its token (`lib/system/agent-token.ts`). Data: table `system_items`, migration `supabase/migrations/011_system.sql`. See "Your tools" in `company/OPERATING-SYSTEM.md`.

## The Google Ads bridge

The agents have no login and no API access to Google Ads. A Google Ads script, `scripts/system/google-ads-bridge.js`, lives inside the account (Tools > Bulk actions > Scripts) and runs there every hour, on Google's servers. Each run it asks the site what to read and which changes the SEA manager queued (`GET /api/system/ads-bridge`), applies them, and posts back what it read (`POST`). The site keeps the last report and the queue with the dashboard's data (`lib/system/ads.ts`); the agents read them with `sys.mjs ads` and the SEA manager queues changes with `sys.mjs ads-do`.

Three guard rails, in three places: the site refuses an operation that is not on its list or is out of bounds; the script touches one campaign only (`BOFU`) and holds the ceiling of the daily budget, which no agent can edit; the SEA manager's skill says what stays the owner's (raising the budget needs his approval; he switches a campaign he paused back on himself).

To install or update it, on the owner's computer: `node scripts/system/ads-bridge-install.mjs` writes `scripts/system/google-ads-bridge.local.js`, the script with its token filled in (ignored by git: it holds a secret). Paste it into a new script in Google Ads, authorize it, run Preview once (it reads and reports, and changes nothing), then set its frequency to Hourly. To stop the agents from changing anything, set `APPLY_CHANGES: false` in the script, or disable it in Google Ads.

## Adding an agent

1. Add it to `lib/system/agents.ts` (slug, boss, mission, schedule, task name).
2. Write `agents/<slug>/SKILL.md`: who it is, what it answers for, how it thinks, its run step by step, what it posts and to whom, its memory, what it never does.
3. Add it to the table in `company/OPERATING-SYSTEM.md`, and to its boss's skill ("Managing …").
4. Create its cloud scheduled task in the "PawCraft" environment, with a prompt like the others: read the files, follow the skill.

Changing a skill or a schedule is the owner's decision.
