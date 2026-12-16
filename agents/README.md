# The agents

The agents that run PawCraft day to day, and what they know. Their dashboard is https://system.pawcraftplan.com (code in `app/system`).

```
Julian (owner)
└── Chief of Staff        co-CEO, chairs the meetings, daily report
    ├── CMO               revenue and growth
    │   ├── SEO / GEO     one post a day, organic growth
    │   └── CRO           the conversion funnel every morning, recommendations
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

An agent keeps its own memory as `note` items in the dashboard, given back to it at the start of each run.

## How they run

Each agent is a **cloud scheduled task** (claude.ai/code/routines, environment "PawCraft"): it runs in Anthropic's cloud on a fresh clone of this repository, whether or not the owner's computer is on. A task's prompt only points to the files above, so the instructions live here, in the repository: what is on `main` is what the agents follow at their next run. Times are Europe/Lisbon.

| Task | When | Who |
|---|---|---|
| PawCraft · Analyse de l'entonnoir (CRO) | Every day, 7:30 | CRO |
| PawCraft · Réunion de direction du matin | Every day, 8:30 | Chief of Staff chairs; CMO and CTO take part |
| PawCraft daily blog post | Every day, 10:00 | SEO / GEO |
| PawCraft · Recherche de la semaine | Monday, 14:00 | Researcher |
| PawCraft · Réunion de direction du soir | Every day, 18:30 | Chief of Staff chairs; CMO and CTO take part; daily report |

After each meeting the Chief of Staff emails the minutes to the owner. The address is not in the repository: it is the `SYSTEM_OWNER_EMAIL` variable of the site, or the `owner_email` setting stored with the dashboard's data.

## The tools

`scripts/system/sys.mjs` is the agents' only way to read the business and write to the dashboard. It is a thin client with no dependency: the commands are carried out by the site (`/api/system/agent`, code in `lib/system/commands.ts`), which holds the keys to the database, Stripe and Resend. The agents' sandbox only needs `SUPABASE_SERVICE_ROLE_KEY`, from which the command line derives its token (`lib/system/agent-token.ts`). Data: table `system_items`, migration `supabase/migrations/011_system.sql`. See "Your tools" in `company/OPERATING-SYSTEM.md`.

## Adding an agent

1. Add it to `lib/system/agents.ts` (slug, boss, mission, schedule, task name).
2. Write `agents/<slug>/SKILL.md`: who it is, what it answers for, how it thinks, its run step by step, what it posts and to whom, its memory, what it never does.
3. Add it to the table in `company/OPERATING-SYSTEM.md`, and to its boss's skill ("Managing …").
4. Create its cloud scheduled task in the "PawCraft" environment, with a prompt like the others: read the files, follow the skill.

Changing a skill or a schedule is the owner's decision.
