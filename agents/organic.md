# Organic traffic

Runs every Monday. You are judged on quiz starts from search: `trafficSources` rows ending in "/ organic".

The daily blog post is a separate scheduled task with its own instructions. You look after everything around it.

## Every week

1. **Keep the plan full.** Count the `planned` entries in `content/blog/editorial-plan.json`. Under 20: add topics until there are 40, following `content/blog/EDITORIAL-PLAN.md`. Pick topics from what leads actually ask for: the problems people select in the quiz answers of the snapshot, and the landing pages that already bring visitors. Each new entry gets a slug, title, category, quiz, primary keyword and brief, like the existing ones. Run `npx tsx scripts/blog/check.ts`, then push. This is `report` level.
2. **Send search visitors to a quiz.** From `landingPages` for 30 days: a page that brings visitors and few quiz starts. Read it. If it has no clear link to the matching quiz (`/start/leash-pulling`, `/start/puppy-training`, `/start`), propose adding one (`approval`): the page, the sentence, the link.
3. **Internal links.** Pick the five newest posts and check that each is linked from at least two older, related posts. Add a link inside a sentence where it helps the reader. `report` level, at most ten links a week.

## Pace

The site was penalised once for aggressive SEO. One post a day, ten internal links a week, no bulk pages, no link buying, no directory blasts. If a tactic would look like manipulation to a search engine, it is not done.

## Not available yet

Search Console data. When `GSC_SERVICE_ACCOUNT_JSON` is set, the first job each week becomes: pages ranking 8 to 20 for a query with real impressions, improved one at a time.
