# Search Console export, read on 2026-12-16

Property `sc-domain:pawcraftplan.com`, search type Web, range "3 months". Read by hand from the Search Console screens on 2026-12-16 (data last updated 4 hours before). It is a snapshot: nothing here updates itself. Agents still have no API access to Search Console.

Search Console only holds data from **2026-10-21 to 2026-12-14** (55 days), so "90 days" is in fact 55.

## Files

| File | What | Rows |
|---|---|---|
| `queries.csv` | Every query Search Console shows, with clicks, impressions, CTR, average position | 235 |
| `pages.csv` | Every page with at least one impression | 458 |
| `days.csv` | One row per day, oldest first | 55 |

Countries, devices, indexing, sitemaps and crawl stats are small and sit below in this file.

Checks made after writing the files: row counts equal the counts Search Console displays (235, 458, 55); `days.csv` sums to the property totals (18 clicks, 1,846 impressions); `pages.csv` sums to 18 clicks.

## Performance totals

| Clicks | Impressions | CTR | Average position |
|---|---|---|---|
| 18 | 1,846 | 1% | 19.5 |

**Almost all of it happened in four days.** From `days.csv`:

| Period | Days | Clicks | Impressions |
|---|---|---|---|
| 21 to 24 Oct | 4 | 14 | 1,768 |
| 25 Oct to 14 Dec | 51 | 4 | 78 |

Impressions went from 377 on 24 Oct to 15 on 25 Oct and have stayed between 0 and 6 a day since. 96% of the period's impressions are in the first four days.

Queries: the 235 visible queries add up to 487 impressions and 1 click. The other 17 clicks and about 1,360 impressions are on queries Google does not show (it hides rare queries). Do not read `queries.csv` as the full demand.

Pages: all 458 pages with an impression are under `/dogs`. **No impression at all for the homepage, any blog post, any tool or the quiz.** Summed by page, impressions are 2,243, more than the property total of 1,846, because one search can show two of our pages.

The URLs in `pages.csv` are mostly in the old form `/dogs/<breed>/<problem>`. Since commit `31bf305` those pages are folded into `/dogs/<breed>` and the old URLs answer with a 308 redirect (`proxy.ts`).

### Countries (top 10 of 81)

| Country | Clicks | Impressions | Position |
|---|---|---|---|
| United States | 6 | 792 | 14.5 |
| United Kingdom | 3 | 429 | 33.4 |
| Canada | 2 | 109 | 14.9 |
| Portugal | 2 | 22 | 3.0 |
| South Africa | 1 | 18 | 11.7 |
| Netherlands | 1 | 12 | 11.7 |
| Singapore | 1 | 11 | 14.1 |
| Switzerland | 1 | 8 | 5.2 |
| Paraguay | 1 | 1 | 20.0 |
| Australia | 0 | 108 | 20.9 |

### Devices

| Device | Clicks | Impressions | Position |
|---|---|---|---|
| Mobile | 9 | 1,232 | 15.7 |
| Desktop | 9 | 593 | 28.1 |
| Tablet | 0 | 21 | 6.1 |

## Indexing ("Page indexing" report)

| Status | Pages |
|---|---|
| Indexed | 253 |
| Not indexed | 494 |

Google knows 747 URLs in all.

### Why pages are not indexed

| Reason | Pages |
|---|---|
| Crawled, currently not indexed | 379 |
| Discovered, currently not indexed | 111 |
| Page with redirect | 3 |
| Duplicate, Google chose different canonical than user | 1 |

- Duplicate, Google chose a different canonical: the homepage, `https://www.pawcraftplan.com/`, last crawled 22 Oct 2026. **This row is out of date.** A live URL inspection on 2026-12-16 says the homepage is indexed ("URL is on Google"), last crawled 16 Dec 2026 at 22:24 by Googlebot smartphone, and Google's canonical is the homepage itself. The report lags behind the inspection.
- Page with redirect: `http://pawcraftplan.com/`, `https://pawcraftplan.com/`, `http://www.pawcraftplan.com/`. Normal.

### Indexed: 253 pages, all under `/dogs`

Every one was last crawled between 12 and 16 Oct 2026 (12 Oct: 138, 13 Oct: 47, 14 Oct: 61, 15 Oct: 5, 16 Oct: 2). None has been crawled again since.

| Kind of URL | Indexed |
|---|---|
| `/dogs` | 1 |
| `/dogs/<breed>` | 16 |
| `/dogs/problems/<problem>` | 6 |
| `/dogs/<breed>/<problem or section>` (old form, now redirects) | 230 |

The 16 breed pages: whippet, labradoodle, finnish-spitz, brussels-griffon, chihuahua, boston-terrier, chesapeake-bay-retriever, cavalier-king-charles, rottweiler, pomsky, american-staffordshire-terrier, catahoula-leopard-dog, australian-cattle-dog, plott-hound, english-springer-spaniel, peruvian-inca-orchid.

So 230 of the 253 indexed URLs are old addresses that now redirect.

### Crawled, currently not indexed: 379 pages

Google fetched them and chose not to index. 373 were crawled between 12 and 15 Oct; only 6 since (31 Oct: 2, 7 Nov: 1, 21 Nov: 3).

| Kind of URL | Pages |
|---|---|
| `/dogs/<breed>` | 30 |
| `/dogs/problems/<problem>` | 3 |
| `/dogs/<breed>/<problem or section>` | 346 |

The 30 breed pages: blue-heeler, goldendoodle, english-bulldog, papillon, portuguese-water-dog, belgian-malinois, irish-water-spaniel, boerboel, vizsla, bloodhound, golden-retriever-mini, miniature-australian-shepherd, cocker-spaniel, golden-retriever, treeing-walker-coonhound, pug, nova-scotia-duck-tolling-retriever, miniature-schnauzer, border-collie, siberian-husky, miniature-bull-terrier, beagle, australian-shepherd, basenji, dalmatian, jack-russell-terrier, alaskan-malamute, cavapoo, cairn-terrier, bichon-frise.

### Discovered, currently not indexed: 111 pages

Google knows the address and **has never fetched it** (no crawl date on any of them).

- **Every blog URL it knows**: `/blog`, 9 posts (8-week-old-puppy-schedule, best-dogs-for-first-time-owners, calmest-dog-breeds, how-to-stop-dog-pulling-on-leash, how-to-stop-puppy-biting, laziest-dog-breeds, puppy-crying-in-crate-at-night, puppy-potty-training-schedule, when-do-puppies-stop-biting) and 6 category pages.
- **Every tool**: `/tools`, 32 pages under `/tools/`, and `/dog-bmi-calculator`, `/dog-food-calculator`, `/dog-size-calculator`.
- `/about`, `/privacy`, `/terms`.
- 54 breed pages `/dogs/<breed>`, among them german-shepherd, labrador-retriever, french-bulldog, dachshund, boxer, maltese, shih-tzu, yorkshire-terrier, pomeranian, great-dane.

The blog sitemap lists 24 URLs; only these 16 blog URLs appear anywhere in the report. Google has not listed the others at all.

## Sitemaps

| Sitemap | Submitted | Last read | Status | Pages |
|---|---|---|---|---|
| `https://www.pawcraftplan.com/sitemap.xml` | 7 Dec 2026 | 7 Dec 2026 | Success | 143 |
| `https://www.pawcraftplan.com/blog/sitemap.xml` | 7 Dec 2026 | 16 Dec 2026 | Success | 24 |

## Crawl stats (Settings, last 90 days)

3,360 crawl requests, 61.9 MB, average response 466 ms. Hosts: `www.pawcraftplan.com` 3,343, `pawcraftplan.com` 14, no problem reported.

- By response: 200 at 98%, 301 at 1%, 404 under 1%.
- By purpose: refresh 100%, discovery under 1%.
- By file type: other 65%, JavaScript 22%, CSS 6%, **HTML 3%**, image 3%.
- By Googlebot type: other agent 91%, page resource load 5%, AdsBot 2%, image 1%, smartphone under 1%.

## Manual actions

None ("No issues detected").

## What this settles, and what it does not

Settled by the figures above:

- The low traffic is an indexing and crawling problem before it is a demand problem. Pages that Google showed earned 380 to 480 impressions a day; it stopped showing them on 25 Oct.
- No blog post is indexed. None has even been fetched.
- The homepage is indexed as of 16 Dec (live inspection), although the report still lists it as a duplicate and it had no impression in the period.
- It is not a manual penalty.

Not settled (these are readings, not measurements):

- Why impressions stopped on 25 Oct. The export shows the date, not the cause.
- Why Google has almost stopped fetching HTML. About 3% of 3,360 requests is roughly 100 page fetches in 90 days.
- Whether the consolidation of 7 Dec (one page per breed) changes anything: Google has not recrawled since, so this export cannot show its effect yet.
