# The blog

Posts are Markdown files, published by pushing them to `main` (Vercel builds every page
under /blog as a static page).

| What | Where |
|------|-------|
| Posts | `content/blog/posts/<slug>.md` (the file name is the URL: `/blog/<slug>`) |
| Pictures | `public/blog/<slug>/*.webp` (1200×800) |
| Topic queue | `content/blog/editorial-plan.json` (overview: `EDITORIAL-PLAN.md`) |
| How to write | `content/blog/STYLE-GUIDE.md` |
| Pages | `app/blog/` (list, post, topic pages, `/blog/sitemap.xml`, `/blog/rss.xml`) |
| Loading and Markdown | `lib/blog.ts` |

## A post file

```markdown
---
title: "How to Stop a Dog From Pulling on the Leash"
seoTitle: "How to Stop a Dog From Pulling on the Leash: 2-Week Plan"   # optional
description: "140 to 160 characters for Google and the post cards."
date: 2026-12-07            # the post is live from this day (UTC); a later date hides it
updated: 2026-12-20         # optional, when the content changed
category: Leash & walking   # one of the categories in editorial-plan.json
quiz: leash                 # general | leash | puppy: where the call-to-action boxes lead
keyword: how to stop dog from pulling on leash
hero:
  src: /blog/<slug>/hero.webp
  alt: "What the photo shows"
  prompt: "What the image model should draw"
images:
  - src: /blog/<slug>/stop-and-wait.webp
    alt: "What the illustration shows"
    prompt: "What the image model should draw"
summary:                    # "In short" box under the hero, 2 to 5 bullets
  - "…"
faq:                        # 3 to 6, shown at the end and marked up for Google
  - q: "…?"
    a: "…"
sources:                    # 3 to 6 official or expert pages, listed under the article
  - title: "The page's own title"
    publisher: "ASPCA"
    url: "https://www.aspca.org/…"
    note: "What the post takes from it"   # optional
---

Body in Markdown. `##` sections, `###` steps, tables, `> ` callouts,
images with `![alt](/blog/<slug>/stop-and-wait.webp "Caption")`.
```

The page adds the table of contents (from the `##` headings; a column on the left on
wide screens, a list under the summary on phones), a call-to-action box before the third
`##` and another at the end, the FAQ, the sources and related posts. How to link and cite:
STYLE-GUIDE.md, "Internal links" and "Sources".

## Commands

```bash
npx tsx --env-file .env.local scripts/blog/generate-images.ts <slug>   # draw the missing pictures (needs OPENAI_API_KEY)
npx tsx --env-file .env.local scripts/blog/check.ts                    # check every post before pushing
npx tsx --env-file .env.local scripts/blog/breed-scores.ts laziest     # breed data for a ranked-list post
```

`generate-images.ts` options: `--only hero.webp` to redo one picture with `--force`,
`--dry-run` to read the prompts, `--quality medium` for a cheaper draft.

`breed-scores.ts` rankings: `laziest`, `calmest`, `first-time-owners`,
`easiest-to-train`, `most-stubborn`, or `--by <column>` (add `--asc` for lowest first).
Filters: `--limit 10`, `--min-weight 50`, `--max-weight 40`; `--json` for raw data. The
formulas are at the top of the script.

## The daily post

A Claude scheduled task ("PawCraft daily blog post", in the Claude desktop app) runs
every morning. It takes the first topic of `editorial-plan.json` whose status is
`planned`, writes the post by the style guide, generates its pictures, runs the check,
marks the topic `published` (with `publishedOn`), and pushes to `main`. It works in a
temporary git worktree, so it never touches uncommitted work in this folder.

To change what comes next, reorder or edit `editorial-plan.json`. To skip a topic, set
its status to `skipped`. To take a post down, delete its file and its pictures (and set
the topic back to `planned` or `skipped`).
