# The agents

The agents that run PawCraft day to day, and what they know. Their dashboard is https://system.pawcraftplan.com (code in `app/system`).

```
Julian (owner)
└── Chief of Staff        co-CEO, chairs the meetings, daily report
    ├── CMO               revenue and growth
    │   └── SEO / GEO     one post a day, organic growth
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

Each agent is a scheduled task of the Claude desktop app on the owner's computer. A task's prompt only points to the files above, so the instructions live here, in the repository. Times are the computer's local time. Nothing runs while the computer sleeps or the app is closed.

| Task | When | Who |
|---|---|---|
| `pawcraft-reunion-matin` | Every day, 8:30 | Chief of Staff chairs; CMO and CTO take part |
| `pawcraft-daily-blog-post` | Every day, 10:00 | SEO / GEO |
| `pawcraft-recherche-hebdo` | Monday, 14:00 | Researcher |
| `pawcraft-reunion-soir` | Every day, 18:30 | Chief of Staff chairs; CMO and CTO take part; daily report |

After each meeting the Chief of Staff emails the minutes to the owner (`SYSTEM_OWNER_EMAIL` in `.env.local`).

## The tools

`scripts/system/sys.ts` is the agents' only way to read the business and write to the dashboard (table `system_items`, migration `supabase/migrations/011_system.sql`). See "Your tools" in `company/OPERATING-SYSTEM.md`.

## Adding an agent

1. Add it to `lib/system/agents.ts` (slug, boss, mission, schedule, task name).
2. Write `agents/<slug>/SKILL.md`: who it is, what it answers for, how it thinks, its run step by step, what it posts and to whom, its memory, what it never does.
3. Add it to the table in `company/OPERATING-SYSTEM.md`, and to its boss's skill ("Managing …").
4. Create its scheduled task, with a prompt like the others: read the three files, follow the skill.

Changing a skill or a schedule is the owner's decision.
