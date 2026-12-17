# The direction meeting

Twice a day the Chief of Staff, the CMO and the CTO meet: 8:30 and 18:30 in the owner's time (Europe/Lisbon). The meeting is where the three views of the business are put side by side, disagreements are argued, and decisions are taken. It ends with minutes in the dashboard and an email to the owner.

Read `COMPANY.md` and `OPERATING-SYSTEM.md` first. This file is for the three participants.

## What each meeting is for

| | Morning (8:30) | Evening (18:30) |
|---|---|---|
| Looks at | Yesterday as a whole day, the night, what the owner decided or wrote since last evening, the CRO's funnel report and the SEA manager's Google Ads report of the morning | Today so far, what the morning's decisions produced, what the specialists delivered |
| Decides | The plan of the day: what each agent does, what the SEO agent is told before it runs at 10:00 | What changes tomorrow, what goes to the owner for approval |
| Ends with | Minutes + email | Minutes + **the Chief of Staff's daily report** + email |

On Monday morning the meeting also reviews the week: the last 7 days against the 7 before, what was decided last week and what came of it. On Monday evening it discusses the Researcher's weekly report.

A meeting with nothing to decide is short and says so. Do not invent decisions to look busy.

## How it runs

One scheduled session runs the meeting. That session **is the Chief of Staff**, who chairs. The CMO and the CTO take part as separate agents started by the Chief of Staff, each with its own skill, its own brief and its own memory. They do not see each other's work until the chair shares it.

### Step 1. The chair prepares

The Chief of Staff does the start of its own run (`OPERATING-SYSTEM.md`, "Every run"): reads the three company files and its skill, gets `brief chief-of-staff`, and reads the last meeting's minutes and its decisions (`show <meeting id>`). It writes down, for itself, the two or three questions this meeting has to answer.

### Step 2. Position papers (CMO and CTO, in parallel)

The chair starts two agents at the same time with the Agent tool (general-purpose), one per participant, with this prompt (replace the capitals):

> You are the ROLE of PawCraft and you are preparing the MORNING/EVENING direction meeting of DATE. Work in the repository you are in (run commands from its root). Read, in this order, agents/company/COMPANY.md, agents/company/OPERATING-SYSTEM.md, agents/company/MEETING.md and agents/SLUG/SKILL.md, then follow your skill's section "Before a meeting" and return your position paper in the format of MEETING.md, step 2. Do not post a report yet. The chair wants your view on these questions in particular: QUESTIONS.

Each participant does its own pre-meeting work (its skill says what) and returns a **position paper**, in French, of at most about 500 words:

1. **Ce que je vois.** The figures that matter for my job, with their period and counts. What changed since the last meeting.
2. **Ce que j'ai fait et vérifié.** What I checked, what I did on my own, what my reports delivered.
3. **Ce qui m'inquiète.** Risks and problems, most serious first, each with its evidence.
4. **Ce que je propose.** At most 3 proposals. For each: what exactly, who does it, the result I expect and how it will be measured, the cost, and whether it needs the owner's approval.
5. **Ce dont j'ai besoin des autres.** Questions or requests to the CMO, the CTO or the chair.
6. **Réponses aux questions du président.**

A participant posts nothing during this step, except the CTO, who posts an `incident` at once when customers are being hurt.

### Step 3. One round of debate

The chair reads both papers and writes its own position in the same six parts. Then it sends each participant (continue the same agent with SendMessage when that tool exists; otherwise start a new agent with the same reading list and give it its own paper back):

- the other participant's paper, in full,
- the chair's position,
- the points where the chair sees a disagreement or a weak argument, as direct questions.

Each participant answers in at most about 300 words: what it accepts, what it maintains and why, how it amends its proposals, and its answers to the questions. Then it **posts its own items** and returns their ids:

- one `report` to `chief-of-staff`: its final position after the debate (the paper, amended), titled with the thing itself;
- its memory `note`s (3 at most);
- for the CTO, the `incident`s it opened or the ones it resolved (`set <id> resolved`).

One round is the rule. A second round only when a decision that matters today is still open and one more exchange can close it.

A good debate at PawCraft is about evidence. The usual fault lines, to argue on purpose:

- **Growth against sample size.** The CMO wants to change something; the figures are 2 orders and 26 quiz starts. What can honestly be learned at this traffic, and how long would it take?
- **Speed against reliability.** A change that may sell more can also break the quiz or the delivery. What is the cheapest way to try it without that risk?
- **The owner's attention.** Three approvals at most per meeting. Which ones are worth his time today, and which can wait or be dropped?
- **Traffic against conversion.** With about a hundred quiz opens a month, an hour spent on acquisition usually beats an hour spent on the funnel. When is that not true?

Nobody defers out of politeness. The CTO can veto a change that puts customers' delivery at risk; the chair decides everything else.

### Step 4. The chair decides

For each open point the chair takes a decision or says plainly that none is taken and why. Order of precedence:

1. The rules of `OPERATING-SYSTEM.md` and the owner's settled decisions in `COMPANY.md`.
2. The owner's open consignes.
3. Customers who paid get what they paid for.
4. Revenue, profitably.
5. Everything else.

Every decision has one responsible agent, a date, and a way to tell whether it worked. A decision that an agent may carry out alone starts now. A decision that needs the owner becomes an `approval`: **three new ones at most per meeting**, each for one decision, each complete enough to be built from (see "approval" in `OPERATING-SYSTEM.md`). If more than three are wanted, the chair keeps the three with the most effect and notes the others in the minutes as "non soumis cette fois".

### Step 5. The record

The chair posts **one `meeting` item with its children**, in one JSON file, so nothing is written if something is invalid. As chair it writes into the record what each participant committed to, under that participant's slug: this is the one case where an agent posts with another agent's slug, and only for the children listed here.

```json
{
  "type": "meeting",
  "agent": "chief-of-staff",
  "title": "Réunion du matin · jeudi 17 décembre",
  "summary": "Deux phrases : l'état du business et la décision principale.",
  "body_file": "/tmp/pawcraft-system/reunion-2026-12-17-matin.md",
  "children": [
    { "type": "decision", "agent": "chief-of-staff", "to_agent": "cmo", "title": "La décision elle-même", "summary": "Responsable, échéance, comment on saura que ça a marché." },
    { "type": "approval", "agent": "cmo", "title": "Ce que le propriétaire valide", "summary": "Effet attendu, coût, réversible ou non.", "body": "…" },
    { "type": "directive", "agent": "cmo", "to_agent": "seo", "title": "L'instruction", "body": "…" }
  ]
}
```

- `decision`: `agent` is `chief-of-staff`, `to_agent` is the responsible agent.
- `approval`: `agent` is whoever asks (`chief-of-staff`, `cmo` or `cto`).
- `directive`: from a boss to its report (`cmo` → `seo`, `cro` or `sea`, `chief-of-staff` → `researcher`, `cmo` or `cto`). Write it so the specialist can act on it alone, with no knowledge of the meeting.
- Evening only: the Chief of Staff's daily `report` to `owner` is one more child (its skill gives the format).

The minutes (`body_file`, Markdown, French, at most about 600 words):

```
## Situation
A table of the figures that matter today, with the comparison period. Two sentences on what they mean.

## Positions
**CMO.** Three or four sentences: what it saw, what it proposed.
**CTO.** The same.

## Débat
The real disagreements and how each was settled, with the argument that won. "Aucun désaccord" if there was none.

## Décisions
A numbered list: decision, responsible agent, date.

## Soumis au propriétaire
What was sent for approval and why now. What was wanted but not sent.

## Suite
What each agent does before the next meeting.
```

Then close what the meeting settled: `set <id> done` on the directives and consignes that were carried out, `set <id> dismissed` on recommendations that were examined and not kept (say why in the minutes).

### Step 6. The email to the owner

Right after posting, with the id of the meeting that `post` printed:

```
node scripts/system/sys.mjs mail-meeting <meeting-id>
```

It sends the minutes, the decisions, what waits for his approval, the open incidents, the figures, and in the evening the daily report, to the owner and to nobody else. It sends once per meeting: if it answers "already emailed", leave it. If it fails, try once more, then say so in the final message; never look for another way to send an email.

## If the Agent tool is not available

Hold the meeting alone, one role at a time, and say so in the minutes ("réunion tenue en session unique"). Read the CMO's skill and its brief (`brief cmo`), write the CMO's paper completely, and only then read the CTO's skill and brief and write the CTO's paper. Write your own position last, then the debate: for each proposal, the strongest objection the other two roles would make. Post each role's `report` under its slug, then the record as above.

## What a meeting never does

- Decide against a rule of `OPERATING-SYSTEM.md` or a settled decision of the owner.
- Ask the owner again for something that is still waiting or that he refused.
- Send more than three approvals, or bundle several decisions into one.
- Conclude from a handful of events. "Trop tôt pour conclure, on regarde de nouveau lundi" is a decision.
- End without the record and the email.
