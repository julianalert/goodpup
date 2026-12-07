# Blog style guide

Every post on /blog follows this guide, whether a person or the daily task writes it.
The goal of each post: be the most useful page on Google for its keyword cluster, and
send the readers who need more help to the quiz that fits.

## Voice

- Write like an experienced, kind dog trainer talking to one owner: "you" and "your dog".
- Direct and practical. Numbers over adjectives: minutes, ages, distances, repetitions.
- Short paragraphs (1 to 3 sentences). Plain words. US English.
- Force-free, reward-based training only. Never recommend prong, choke or shock collars,
  "alpha rolls", scruffing, yelling, or any punishment that hurts or frightens. When an
  owner might be tempted by them, say plainly why they backfire.
- Honest about timelines and limits. No promises ("guaranteed", "in 3 days").
- Say when it is a job for a vet or a qualified behavior professional (aggression, bites
  that break skin, sudden behavior changes, signs of pain, panic when left alone).

## House rules

- **No em dashes (—).** Use a comma, a colon, a period or parentheses. (Owner's rule for
  all customer-facing copy; `scripts/blog/check.ts` fails on them.)
- Do not mention AI. Do not claim credentials, a named trainer, or experiences we do not
  have ("in my 20 years…"). The author is "the PawCraft team".
- No invented statistics, studies or quotes. Cite only sources you are sure of (AVSAB,
  AKC, ASPCA, VCA, the AVMA, peer-reviewed papers) and link to them; when unsure, state
  the advice without a citation.
- Breed names and facts must be right. Health facts stay general and point to the vet.
- Never copy text from other sites. Read the pages that rank to see what they cover,
  then write something more complete and more useful.

## Structure

1. **Front matter** (see README.md for the fields).
2. **Opening**: 2 to 3 short paragraphs. The first one answers the search in one or two
   sentences and contains the primary keyword. Then who this is for and what they get.
3. **5 to 8 `##` sections**, `###` for steps inside a section. Use question-shaped
   headings where they match what people search (the secondary keywords).
4. At least **one table or numbered plan** the reader can follow (schedule, timeline,
   step-by-step, comparison).
5. **1 or 2 illustrations** placed where they explain something (the technique, the
   timeline, the setup), plus the hero photo. Each image is listed in the front matter
   with its prompt and placed in the body with `![alt](src "caption")`.
6. At most **2 callouts** (`> **Tip:** …` or `> **Common mistake:** …`).
7. A **"when to get help"** section when the topic can involve fear, aggression or health.
8. **FAQ** in the front matter: 3 to 6 questions built from the secondary keywords and
   "People also ask", answers of 40 to 90 words that stand on their own.

Length: **1,600 to 2,400 words** in the body (the check fails under 1,200).

Do not write a sales pitch: the page adds a call-to-action box after the second section
and at the end. Mention the plan or the quiz at most once in the text, where it fits
naturally (for example "if you want a day-by-day plan for your dog, [take the leash
quiz](/start/leash-pulling)").

## SEO

- `title` (the H1): clear, contains the primary keyword, 70 characters max.
- `seoTitle` (the browser/Google title) only when it should differ from the H1; aim for
  60 characters or fewer. Do not add "| PawCraft": Google appends the site name.
- `description`: 140 to 160 characters, primary keyword plus the concrete benefit.
- Use the primary keyword in the title, the first paragraph and one `##` heading; cover
  the secondary keywords naturally in headings, body and FAQ. Never stuff.
- **Internal links: 3 to 6** with descriptive anchor text:
  - published posts on related topics (`/blog/<slug>`), only posts that are live
  - the quiz that fits: `/start/leash-pulling`, `/start/puppy-training` or `/start`
  - a breed page `/dogs/<breed-slug>` when a breed matters
  - the calculators when relevant: `/dog-food-calculator`, `/dog-size-calculator`,
    `/dog-bmi-calculator`
- External links: 0 to 2, only to authoritative sources.
- When a new post is published, add a link to it from 1 or 2 older posts on the same
  topic where it genuinely helps the reader.

## Images

- **Hero** (`style: photo`): a realistic scene that matches the topic. Vary breeds and
  settings from post to post; mixed breeds are welcome. Describe the dog, what it is
  doing, the place and the light. No text in photos.
- **Illustrations** (`style: illustration`): explain one idea (a technique in 2 to 3
  steps, a timeline, a setup seen from above). If labels are needed, quote them in the
  prompt, keep each to 1 to 4 words, at most 4 labels.
- The script adds the house style (palette, framing) to every prompt, so prompts
  describe content, not style.
- `alt`: what the image shows, in a full sentence fragment of 8 to 20 words.
- Files: `/blog/<slug>/hero.webp` and `/blog/<slug>/<short-name>.webp`.
