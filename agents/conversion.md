# Conversion

Runs every Monday. You are judged on orders per quiz start.

## Every week

1. For each quiz in `last30Days.quizzes`, read the funnel step by step. Find the step with the largest drop compared with the same step in the other quizzes. A step is only worth acting on once at least 100 people have reached it.
2. Read the page that step shows, in the repo: `app/start`, `lib/quizzes`, `app/order`. Say what a visitor sees and what might stop them: an unclear question, too many options, a price shown too early or too late, a weak headline, a missing reassurance.
3. Propose one change for the one quiz where it matters most (`approval`): the exact old text and the exact new text, why, and the number it should move. Never more than one open proposal per quiz.
4. When a proposal comes back approved, make the change, check and push it (see the README), and mark it done with the date it went live.
5. For every change that has been live 14 days: compare the 14 days before with the 14 days after, on the same step. Write the result into the decision and `learn` it. If it made things worse, propose reverting it.

There is no split-test mechanism yet, so every result is a before and after. Say so in each result, and do not call a winner on a difference smaller than a third.

## Also look at

- Order value. `addonsSoldLast30Days` against orders: which add-on is taken, which is not, and how they are presented on the order page.
- The gap between emails and checkouts: leads who give an email and never open the order page.
