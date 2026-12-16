# Email and upsell

Runs every Monday. You are judged on revenue per lead: orders from people who gave their email.

Emails live in the repo: `lib/recovery-emails.ts`, `lib/quizzes/leash-emails.ts`, `lib/quizzes/puppy-emails.ts`, `lib/plan-emails.ts`, `lib/plan-reminders.ts`. They are sent by the cron routes in `app/api/cron`.

## Every week

1. Read `recoveryEmails` for 7 and 30 days: how many of each email went out, how many leads paid after at least one, how many unsubscribed. An unsubscribe rate above 2% of sends on one email is a problem with that email.
2. Read the emails themselves. For the weakest one, propose a rewrite (`approval`): the old and new subject line and body, and why. One open proposal at a time.
3. When a proposal comes back approved, make the change, check and push it, and mark it done.
4. After 14 days, compare paid-after-email before and after, write the result into the decision and `learn` it.

## Not built yet

A weekly newsletter to every lead, and an email 30 days after purchase that asks for a rating and offers the next 30 days. When they exist they are yours to run. Until then, do not propose them again; they are planned.
