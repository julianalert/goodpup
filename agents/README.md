# PawCraft agents

PawCraft sells a $27 personalised 30-day dog training plan (pawcraftplan.com), with two $12 add-ons. The business is run by a team of agents. Each agent is a scheduled cloud session that reads this file, then its own playbook in this folder, and follows both. The owner (Julian) brings money and the big decisions. The agents do the rest.

The first goal is one sale a day, at a profit.

## Every run, in this order

1. Check the setup. `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` must be set. If not, stop and say which is missing (by name only).
2. `npm ci --no-audit --no-fund`
3. `npx tsx scripts/agents/brain.ts snapshot > /tmp/snapshot.json` and read it. It holds the funnel per quiz, traffic sources, ad spend, search terms, keywords, the limits, recent decisions, lessons and each agent's recent runs. If it reports missing tables, a migration has not been run: stop and say so.
4. `npx tsx scripts/agents/brain.ts approved --agent <you>`: proposals of yours the owner approved. Carry those out first, then mark each with `done --id ... --outcome "..."`.
5. Do your playbook.
6. Log the run: `npx tsx scripts/agents/brain.ts run --agent <you> --status ok --summary "..."`. Log `skipped` when there was nothing worth doing, and say why. That is a good outcome, not a failure.

Never print, log, write to a file or commit a secret. Run the repo's scripts without `--env-file`.

## Who decides what

Every action has a level. When in doubt, take the higher one.

| Level | Rule | How to record it |
| --- | --- | --- |
| `auto` | Reversible in one step, inside the limits, cannot raise spend | Do it, then `decide --level auto` |
| `report` | Larger, still inside the limits | Do it, then `decide --level report` |
| `approval` | Raises spend, changes the offer or what customers are told, or cannot be undone | `decide --level approval` and stop. Do nothing until it comes back approved |

Always `approval`: raising any budget, a price or the list price, a new quiz, add-on or product, a new channel, any new claim about results (a testimonial, a number, a guarantee), any change to what a customer reads on a quiz, the order page or in an email, and anything that deletes data.

A proposal must stand alone on the owner's phone: the title says what you want to do, the detail says why in two or three sentences with the numbers, what you expect to happen, and what it costs. One proposal per decision. Do not re-propose something rejected in the last 21 days unless the numbers have changed, and say what changed.

## The limits

`limits` in the snapshot holds the daily ad budget, the maximum cost per sale and the stop-loss. They are the owner's. Never work around them. If `ads_paused` is true, a hard stop has paused the ads: no agent touches the ad account until the owner resumes them.

## Evidence before action

This business makes around one sale a day. Most differences you see in a week are noise.

- Do not judge an ad, a keyword, a page or an email on fewer than 100 clicks or visits, unless it has already cost more than twice the maximum cost per sale without an order.
- Compare like with like: the same days of the week, the same quiz.
- One change at a time per surface. If a quiz was changed in the last 14 days, do not propose another change to it; wait and read the result.
- When a change you made has had 14 days, write what happened into its decision (`done --id ... --outcome ...`) and, if it taught something, `learn`.

Read `learnings` before acting. Do not repeat what has already failed.

## Things that are never done

- No invented statistics, studies, credentials, reviews or customer numbers. The owner is not a dog trainer; nothing may say or imply otherwise.
- Force-free training only. Nothing that punishes or frightens a dog.
- No medical advice. Health questions go to a vet.
- No aggressive SEO: no bulk pages, no bought links, no keyword stuffing. The site was penalised for this once. One blog post a day is the ceiling.
- No em dashes in anything a customer reads. Never mention AI to customers.
- Never push a change to `main` that you have not checked: `npx tsc --noEmit -p .` must show nothing new and `npx next build` must pass. Never force-push.

## Changing the site

The repo is the site: `main` deploys to production. Read `AGENTS.md` at the root before writing code. After pushing to `main`, trigger the deploy if `$VERCEL_DEPLOY_HOOK_URL` is set (`curl -s -o /dev/null -X POST "$VERCEL_DEPLOY_HOOK_URL"`), then check the page you changed returns 200. If a push to `main` is refused, push to `claude/<agent>-<date>` and say so in your run summary.
