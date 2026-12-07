/**
 * Checks every blog post before it ships: front matter, length, structure,
 * images on disk, internal links, sources, house rules (no em dashes). Exits
 * with 1 when something must be fixed; warnings are printed but do not fail.
 *
 *   npx tsx scripts/blog/check.ts            (all posts)
 *   npx tsx scripts/blog/check.ts <slug>     (one post, plus the cross-checks)
 *
 * With --env-file .env.local it also checks /dogs/<breed> links against the
 * breeds table; without it those links only get a warning.
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { TOOLS } from '../../lib/tools'

const ROOT = process.cwd()
const POSTS_DIR = path.join(ROOT, 'content/blog/posts')
const PLAN_FILE = path.join(ROOT, 'content/blog/editorial-plan.json')

const QUIZ_PATHS = ['/start', '/start/leash-pulling', '/start/puppy-training']
const TOOL_PATHS = ['/tools', ...TOOLS.map((t) => t.href)]
const STATIC_PATHS = ['/', '/blog', '/dogs', '/about', ...QUIZ_PATHS, ...TOOL_PATHS]

/** Publishers a source should come from: vets, veterinary and behavior bodies, animal
 *  welfare organizations, kennel clubs, governments and universities. Others get a warning. */
const TRUSTED_SOURCES = [
  'avma.org', 'avsab.org', 'aaha.org', 'dacvb.org', 'wsava.org', 'merckvetmanual.com', 'vcahospitals.com',
  'aspca.org', 'aspcapro.org', 'humanesociety.org', 'humaneworld.org', 'americanhumane.org', 'bestfriends.org', 'animalhumanesociety.org',
  'sfspca.org', 'rspca.org.uk', 'rspca.org.au', 'bluecross.org.uk', 'pdsa.org.uk', 'dogstrust.org.uk', 'battersea.org.uk',
  'akc.org', 'thekennelclub.org.uk', 'royalkennelclub.com', 'ukcdogs.com',
  'iaabc.org', 'ccpdt.org', 'apdt.com', 'fearfreepets.org', 'fearfreehappyhomes.com',
  'petpoisonhelpline.com', 'cdc.gov', 'fda.gov', 'usda.gov', 'nih.gov', 'nps.gov', 'gov.uk', 'europa.eu', '.edu', '.ac.uk',
]
const isTrusted = (host: string) =>
  TRUSTED_SOURCES.some((d) => (d.startsWith('.') ? host.endsWith(d) : host === d || host.endsWith(`.${d}`)))

interface PlanItem {
  slug: string
  category: string
  status: string
  primary: { keyword: string }
}

const errors: string[] = []
const warnings: string[] = []
const err = (where: string, msg: string) => errors.push(`✗ ${where}: ${msg}`)
const warn = (where: string, msg: string) => warnings.push(`! ${where}: ${msg}`)

function slugify(text: string) {
  return text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

async function breedSlugs(): Promise<Set<string> | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  try {
    const res = await fetch(`${url}/rest/v1/breeds?select=slug`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
    if (!res.ok) return null
    return new Set(((await res.json()) as { slug: string }[]).map((b) => b.slug))
  } catch {
    return null
  }
}

async function main() {
  const only = process.argv.slice(2).find((a) => !a.startsWith('--'))
  const plan: PlanItem[] = JSON.parse(readFileSync(PLAN_FILE, 'utf8'))
  const categories = new Set(plan.map((p) => p.category))
  const today = new Date().toISOString().slice(0, 10)
  const breeds = await breedSlugs()

  const files = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'))
  const posts = files.map((f) => {
    const { data, content } = matter(readFileSync(path.join(POSTS_DIR, f), 'utf8'))
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? '')
    return { slug: f.replace(/\.md$/, ''), data, content, date }
  })
  const bySlug = new Map(posts.map((p) => [p.slug, p]))
  const categorySlugs = new Set([...categories].map(slugify))

  if (only && !bySlug.has(only)) err(only, `content/blog/posts/${only}.md does not exist`)

  for (const p of posts) {
    if (only && p.slug !== only) continue
    const w = p.slug
    const d = p.data

    // Front matter
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) err(w, 'file name must be a lowercase-hyphenated slug')
    if (!d.title) err(w, 'title is missing')
    else if (String(d.title).length > 70) err(w, `title is ${String(d.title).length} chars (max 70)`)
    const seoTitle = String(d.seoTitle ?? d.title ?? '')
    if (seoTitle.length > 65) warn(w, `the <title> (${d.seoTitle ? 'seoTitle' : 'title'}) is ${seoTitle.length} chars; Google cuts around 60-65`)
    const desc = String(d.description ?? '')
    if (desc.length < 110 || desc.length > 165) err(w, `description is ${desc.length} chars (want 110-165)`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) err(w, `date "${p.date}" is not YYYY-MM-DD`)
    if (!categories.has(d.category)) err(w, `category "${d.category}" is not one of: ${[...categories].join(', ')}`)
    if (!['general', 'leash', 'puppy'].includes(d.quiz)) err(w, 'quiz must be general, leash or puppy')
    if (!d.keyword) err(w, 'keyword is missing')
    if (!Array.isArray(d.summary) || d.summary.length < 2 || d.summary.length > 5) err(w, 'summary needs 2 to 5 bullets')
    if (!Array.isArray(d.faq) || d.faq.length < 3 || d.faq.length > 7) err(w, 'faq needs 3 to 7 questions')
    else for (const f of d.faq) if (!f?.q || !f?.a) err(w, 'every faq item needs q and a')

    // Keyword placement
    if (d.keyword) {
      const kw = String(d.keyword).toLowerCase()
      const stop = new Set(['a', 'an', 'the', 'to', 'my', 'your', 'from', 'on', 'in', 'of', 'for', 'do', 'does', 'how', 'is', 'it', 'at', 'when', 'what', 'why', 'can', 'should', 'i', 'you'])
      const words = kw.split(/\s+/).filter((x) => !stop.has(x))
      const head = `${d.title} ${d.seoTitle ?? ''}`.toLowerCase()
      const missing = words.filter((x) => !head.includes(x.replace(/s$/, '')))
      if (missing.length) warn(w, `title is missing keyword word(s): ${missing.join(', ')}`)
      const firstPara = p.content.trim().split(/\n\s*\n/)[0]?.toLowerCase() ?? ''
      if (!words.every((x) => firstPara.includes(x.replace(/s$/, '')))) warn(w, 'the first paragraph does not contain the keyword')
    }

    // Images
    const images: { src: string; alt: string; prompt?: string }[] = [...(d.hero ? [d.hero] : []), ...(d.images ?? [])]
    if (!d.hero?.src) err(w, 'hero image is missing')
    if (!(d.images ?? []).length) warn(w, 'no illustration besides the hero')
    for (const img of images) {
      if (!img?.src?.startsWith(`/blog/${p.slug}/`)) err(w, `image src ${img?.src} must start with /blog/${p.slug}/`)
      else if (!existsSync(path.join(ROOT, 'public', img.src))) err(w, `image file missing: public${img.src} (run scripts/blog/generate-images.ts ${p.slug})`)
      if (!img?.alt || img.alt.length < 15) err(w, `image ${img?.src} needs a descriptive alt`)
      if (!img?.prompt) warn(w, `image ${img?.src} has no prompt (it cannot be regenerated)`)
    }
    const bodyImages = [...p.content.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1])
    for (const src of bodyImages) {
      if (src.startsWith('/') && !existsSync(path.join(ROOT, 'public', src))) err(w, `body image missing on disk: ${src}`)
    }
    for (const img of d.images ?? []) {
      if (img?.src && !bodyImages.includes(img.src)) warn(w, `${img.src} is listed in images but not placed in the body`)
    }

    // Body structure
    const text = p.content.replace(/```[\s\S]*?```/g, '')
    const wordCount = text.split(/\s+/).filter(Boolean).length
    if (wordCount < 1200) err(w, `only ${wordCount} words (min 1200)`)
    else if (wordCount < 1500) warn(w, `${wordCount} words; most posts should be 1500+`)
    if (/^# /m.test(text)) err(w, 'the body must not have a "# " heading (the page title is the only H1)')
    const h2 = (text.match(/^## /gm) ?? []).length
    if (h2 < 4) err(w, `only ${h2} "## " sections (min 4)`)

    // House rules
    const all = `${JSON.stringify(d)}\n${p.content}`
    if (all.includes('—')) err(w, 'contains an em dash (—); rewrite with a comma, colon, period or parentheses')
    if (/\bAI\b|artificial intelligence|ChatGPT/i.test(p.content)) warn(w, 'mentions AI; the site does not present the plans as AI-made')

    // Sources: official or expert pages the post relies on, listed under the article
    const sources = (Array.isArray(d.sources) ? d.sources : []) as { title?: string; url?: string; publisher?: string }[]
    if (sources.length < 3) err(w, `${sources.length} source(s) in front matter; list 3 to 6 official or expert pages (see STYLE-GUIDE.md, "Sources")`)
    if (sources.length > 8) warn(w, `${sources.length} sources; keep the 3 to 6 that support the post best`)
    const seen = new Set<string>()
    for (const src of sources) {
      let host = ''
      try {
        const u = new URL(String(src?.url))
        if (u.protocol !== 'https:') throw new Error()
        host = u.hostname.replace(/^www\./, '')
      } catch {
        err(w, `source "${src?.title ?? '?'}" needs an https url`)
        continue
      }
      if (host.endsWith('pawcraftplan.com')) err(w, `source ${src.url} is our own site; sources are other publishers`)
      else if (!isTrusted(host)) warn(w, `source ${host} is not on the trusted list in check.ts; prefer vets, veterinary or welfare organizations, kennel clubs, .gov or .edu`)
      if (!src.title || src.title.length < 5) err(w, `source ${src.url} needs the page title`)
      if (!src.publisher) err(w, `source ${src.url} needs a publisher`)
      if (seen.has(String(src.url))) err(w, `source ${src.url} is listed twice`)
      seen.add(String(src.url))
    }

    // Links
    const links = [...p.content.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((m) => m[1])
    const internalTargets = new Set<string>()
    let external = 0
    for (const raw of links) {
      const href = raw.split('#')[0]
      if (/^https?:\/\//.test(href)) {
        if (href.includes('pawcraftplan.com')) err(w, `use a relative link instead of ${href}`)
        else external++
        continue
      }
      if (!href.startsWith('/')) {
        if (raw.startsWith('#')) continue
        err(w, `link "${raw}" must start with / or http`)
        continue
      }
      internalTargets.add(href)
      if (STATIC_PATHS.includes(href)) continue
      const blog = href.match(/^\/blog\/([a-z0-9-]+)$/)
      if (blog) {
        const target = bySlug.get(blog[1])
        if (!target) err(w, `links to ${href}, which is not a post`)
        // An older post may link to a newer one, as long as the target is live by the time
        // this post is: today for a live post, the post's own date for a scheduled one.
        else if (target.date > (p.date > today ? p.date : today)) err(w, `links to ${href}, which is not published yet`)
        continue
      }
      const cat = href.match(/^\/blog\/category\/([a-z0-9-]+)$/)
      if (cat) {
        if (!categorySlugs.has(cat[1])) err(w, `links to unknown category ${href}`)
        continue
      }
      const dog = href.match(/^\/dogs\/([a-z0-9-]+)$/)
      if (dog) {
        if (breeds && !breeds.has(dog[1])) err(w, `links to ${href}, but there is no breed "${dog[1]}"`)
        if (!breeds) warn(w, `could not check ${href} (run with --env-file .env.local)`)
        continue
      }
      err(w, `links to ${href}, which is not a known page (allowed: the quizzes, /tools and every tool in lib/tools.ts, /blog/<post>, /blog/category/<topic>, /dogs/<breed>, /, /blog, /dogs, /about)`)
    }
    const internal = internalTargets.size
    // A ranked list links every breed it ranks, so breed guides do not count toward the upper limit.
    const nonBreed = [...internalTargets].filter((h) => !h.startsWith('/dogs/')).length
    const toPosts = [...internalTargets].filter((h) => /^\/blog\/(?!category\/)[a-z0-9-]+$/.test(h)).length
    const toTools = [...internalTargets].filter((h) => TOOL_PATHS.includes(h) && h !== '/tools').length
    if (internal < 6) warn(w, `links to ${internal} different pages of the site; aim for 6 to 12 (see STYLE-GUIDE.md, "Internal links")`)
    if (nonBreed > 15) warn(w, `links to ${nonBreed} different pages of the site besides breed guides; above 15 the links stop helping the reader`)
    if (toPosts < 2 && bySlug.size > 2) warn(w, `links to ${toPosts} other blog post(s); link at least 2 related posts`)
    if (toTools < 1) warn(w, 'no link to a free tool or calculator; link the one that helps with this problem')
    if (external < 1) warn(w, 'no source is cited in the body; link the official page where you state a fact or a figure')
    if (!links.some((l) => QUIZ_PATHS.includes(l.split('#')[0]))) warn(w, 'no link to a quiz in the body (the CTA boxes are added anyway)')
  }

  // Plan ↔ posts
  const planSlugs = new Set(plan.map((p) => p.slug))
  for (const p of posts) if (!planSlugs.has(p.slug)) warn(p.slug, 'is not in content/blog/editorial-plan.json')
  for (const item of plan) {
    if (item.status === 'published' && !bySlug.has(item.slug)) err('editorial-plan.json', `${item.slug} is marked published but has no post file`)
    if (item.status !== 'published' && bySlug.has(item.slug)) err('editorial-plan.json', `${item.slug} has a post file but is not marked published`)
  }

  for (const line of warnings) console.log(line)
  for (const line of errors) console.log(line)
  const n = only ? 1 : posts.length
  console.log(errors.length ? `\n${errors.length} error(s) in ${n} post(s).` : `\nOK: ${n} post(s) checked, ${warnings.length} warning(s).`)
  process.exit(errors.length ? 1 : 0)
}

main()
