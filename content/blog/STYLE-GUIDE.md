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
- No invented statistics, studies or quotes. Every figure or rule that is not plain
  training practice comes from a source you opened and read (see "Sources"); when you
  cannot find one, state the advice without a figure.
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
9. **Sources** in the front matter: 3 to 6 official or expert pages (see "Sources"). The
   page lists them under the article; the body links to them where the facts appear.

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

## Internal links

The site's own pages are the blog's biggest asset: 100 breed guides (`/dogs/<breed>`),
34 free tools (`/tools/...`) and the quizzes. A post links into them wherever they help
the reader, the way a travel guide links each place it names to that place's page.

**Every post links to 6 to 12 different pages of the site** (the check warns under 6 and
over 15), in the body, inside sentences:

1. **Breeds: link each breed the first time it is named** to `/dogs/<breed-slug>`, when
   that page exists (the check verifies it). "A [Beagle](/dogs/beagle) may howl where
   another puppy whimpers." Name breeds where it is genuinely useful (a breed that is
   known for the problem, the dog in an example), not to collect links.
2. **Tools: at least 1**, where the tool answers a question the text raises. The list is
   `lib/tools.ts`; the usual fits:

   | Topic | Tools |
   |---|---|
   | Crate, sleep, first weeks | `/tools/dog-crate-size-calculator`, `/tools/dog-sleep-calculator`, `/tools/new-puppy-checklist` |
   | Puppy health, outings | `/tools/puppy-vaccination-schedule`, `/tools/dog-parasite-prevention-planner` |
   | Food, treats, water | `/dog-food-calculator`, `/tools/dog-treat-calculator`, `/tools/dog-water-intake-calculator` |
   | Growth, size, age | `/dog-size-calculator`, `/tools/dog-age-calculator`, `/dog-bmi-calculator` |
   | Leash, gear, travel | `/tools/dog-harness-size-calculator`, `/tools/airline-dog-crate-size-calculator` |
   | Chewing, eating things | `/tools/toxic-foods-for-dogs` and the toxicity calculators |
   | Health worries | `/tools/dog-symptom-checker`, `/tools/dog-temperature-checker` |

3. **Posts: at least 2 other posts** on related problems (`/blog/<slug>`, only posts
   that are live). Link the next step of the reader's problem, not only the same topic.
4. **The quiz that fits**, once in the text (`/start/leash-pulling`,
   `/start/puppy-training` or `/start`).

Anchor text says what the reader gets: "[how often a 10-week-old puppy needs to go
out](/blog/puppy-potty-training-schedule)", "[crate size calculator](/tools/dog-crate-size-calculator)".
Never "click here", never the bare URL, and do not link the same page twice in a post.

**Links back:** when a post goes live, link to it from 1 or 2 older posts, inside a
sentence where it helps (the older post keeps its date). Older posts may link to newer
ones; the check only refuses a link to a post that is not live yet.

## Sources

Google and readers trust a page that shows where its facts come from. Every post lists
**3 to 6 sources** in the front matter and cites them in the body.

- **Who counts:** veterinary bodies and hospitals (AVMA, AVSAB, AAHA, VCA Animal
  Hospitals, Merck Veterinary Manual, veterinary schools), animal welfare organizations
  (ASPCA, Humane World for Animals, RSPCA, Blue Cross, PDSA, Dogs Trust), kennel clubs (AKC, The
  Kennel Club), professional bodies (IAABC, CCPDT, Fear Free), governments (.gov) and
  universities (.edu). `scripts/blog/check.ts` has the list and warns on anything else.
  Never another blog, a shop, a brand or a forum, and never our own site.
- **Open and read every source.** It must load and say what you use it for. Use the
  page's own title, its publisher, and a short note of what the post takes from it.
- **Cite in the body, where the fact is**: 2 to 4 inline links, on the claim itself.
  "The [ASPCA recommends](https://...) giving a puppy...", "according to [VCA Animal
  Hospitals](https://...)". The training method itself does not need a citation; figures,
  health rules, age limits and position statements do.
- Prefer the page that states the fact (a specific article), not a home page.

```yaml
sources:
  - title: "Crate Training"                    # the page's own title
    publisher: "ASPCA"
    url: "https://www.aspca.org/..."
    note: "How long puppies can stay in a crate by age"   # optional
```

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

## Post templates

### How-to guide (the default)

1. Opening: the answer in 1 or 2 sentences with the keyword, then what the reader gets.
2. "Why it happens" or "first, work out which kind": a short explainer, often a table.
3. The method: numbered steps with `###` headings.
4. A plan the reader can follow: table by day, week or age.
5. Variations: by age, breed type, home (apartment, kids, working owner).
6. What not to do (with the force-free reason).
7. When to get help (vet, behavior professional).
8. The quiz line, then FAQ and Sources from the front matter.

### Ranked list (breeds or places)

For "best / easiest / most ..." searches. Use the breed scores in the breeds table so the
ranking is our own, and say in one section how the scores work, honestly.

1. Opening: the answer (the top 3) and why this list is different.
2. "How we ranked them": the scores used, in plain words.
3. One `##` per entry, numbered ("1. Border Collie"), each with the same mini-structure:
   2 or 3 short paragraphs, then a bullet box (**Best for**, **Training tip**, **Watch
   out for**), and a link to the breed page on the first mention.
4. A comparison table of all entries.
5. Practical sections for the reader's next question (how to train these breeds, what
   to check before choosing).
6. FAQ and Sources.

