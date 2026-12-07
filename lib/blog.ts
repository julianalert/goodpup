// The blog: Markdown posts in content/blog/posts/<slug>.md, images in
// public/blog/<slug>/. Read at build time only (server code); every page under
// /blog is static. How a post is written and published: content/blog/README.md.

import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { Marked, type Tokens } from 'marked'
import type { QuizId } from '@/lib/quizzes'

const POSTS_DIR = path.join(process.cwd(), 'content/blog/posts')

/** Every generated picture is landscape 3:2, written at this size (scripts/blog/generate-images.ts) */
export const IMAGE_WIDTH = 1200
export const IMAGE_HEIGHT = 800

const WORDS_PER_MINUTE = 230

/** Cards on one page of /blog and of a category */
export const POSTS_PER_PAGE = 12

export function paginate<T>(items: T[], page: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / POSTS_PER_PAGE))
  return { pageCount, items: items.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE) }
}

export interface BlogImage {
  src: string
  alt: string
  /** What the image model was asked for; kept so a picture can be redone */
  prompt?: string
}

export interface BlogFaq {
  q: string
  a: string
}

/** An official or expert page the post relies on, listed under "Sources" */
export interface BlogSource {
  /** The page's own title */
  title: string
  url: string
  /** Who publishes it, e.g. "ASPCA" or "VCA Animal Hospitals" */
  publisher: string
  /** Optional: what the post takes from it */
  note?: string
}

export interface BlogPostMeta {
  slug: string
  title: string
  /** <title> when it should differ from the H1 */
  seoTitle?: string
  /** Meta description, also the card excerpt */
  description: string
  /** ISO date, YYYY-MM-DD */
  date: string
  updated?: string
  category: string
  /** Which quiz the post's call to action leads to */
  quiz: QuizId
  /** Primary keyword the post targets */
  keyword: string
  hero: BlogImage
  images: BlogImage[]
  /** "In short" bullets under the hero */
  summary: string[]
  faq: BlogFaq[]
  sources: BlogSource[]
  readingMinutes: number
}

export interface TocItem {
  id: string
  text: string
}

export interface BlogPost extends BlogPostMeta {
  /** Rendered article body: the intro (before the first H2), then the sections up to
   *  the mid-article call to action, then the rest */
  htmlIntro: string
  htmlBefore: string
  htmlAfter: string
  toc: TocItem[]
}

// ── Reading files ─────────────────────────────────────────────────────────

function postFiles(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return []
  return fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'))
}

function toIsoDate(value: unknown): string | undefined {
  if (!value) return undefined
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value).slice(0, 10)
}

function readPost(file: string) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8')
  const { data, content } = matter(raw)
  const slug = file.replace(/\.md$/, '')
  const words = content.split(/\s+/).filter(Boolean).length

  const meta: BlogPostMeta = {
    slug,
    title: String(data.title ?? slug),
    seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
    description: String(data.description ?? ''),
    date: toIsoDate(data.date) ?? '1970-01-01',
    updated: toIsoDate(data.updated),
    category: String(data.category ?? 'Dog training'),
    quiz: (['general', 'leash', 'puppy'].includes(data.quiz) ? data.quiz : 'general') as QuizId,
    keyword: String(data.keyword ?? ''),
    hero: data.hero as BlogImage,
    images: (data.images ?? []) as BlogImage[],
    summary: (data.summary ?? []) as string[],
    faq: (data.faq ?? []) as BlogFaq[],
    sources: ((data.sources ?? []) as BlogSource[]).filter((x) => x?.url && x?.title),
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  }
  return { meta, content }
}

/** A post is live once its date has come (UTC). Lets a post be committed ahead of time. */
function isPublished(meta: BlogPostMeta, now = new Date()) {
  return meta.date <= now.toISOString().slice(0, 10)
}

/** Published posts, newest first */
export function getAllPosts(): BlogPostMeta[] {
  return postFiles()
    .map((f) => readPost(f).meta)
    .filter((m) => isPublished(m))
    .sort((a, b) => (a.date === b.date ? a.title.localeCompare(b.title) : b.date.localeCompare(a.date)))
}

export function getPost(slug: string): BlogPost | null {
  const file = `${slug}.md`
  if (!postFiles().includes(file)) return null
  const { meta, content } = readPost(file)
  if (!isPublished(meta)) return null
  return { ...meta, ...renderBody(content) }
}

export function categorySlug(category: string): string {
  return slugify(category.replace(/&/g, 'and'))
}

export function getCategories(): { name: string; slug: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const p of getAllPosts()) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: categorySlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Same category first, then the most recent */
export function getRelatedPosts(post: BlogPostMeta, limit = 3): BlogPostMeta[] {
  const others = getAllPosts().filter((p) => p.slug !== post.slug)
  const same = others.filter((p) => p.category === post.category)
  const rest = others.filter((p) => p.category !== post.category)
  return [...same, ...rest].slice(0, limit)
}

// ── Markdown ──────────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&#?[a-z0-9]+;/gi, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Turns the entities marked emits ("won&#39;t") back into text, for the table of contents */
function decodeEntities(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function escapeAttr(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function figure(src: string, alt: string, caption?: string | null) {
  const local = src.startsWith('/blog/')
  const size = local ? ` width="${IMAGE_WIDTH}" height="${IMAGE_HEIGHT}"` : ''
  return (
    `<figure class="blog-figure"><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}"${size} loading="lazy" decoding="async" />` +
    (caption ? `<figcaption>${caption}</figcaption>` : '') +
    `</figure>`
  )
}

/** Where the table of contents goes (before the 1st H2) and the mid-article call to action (before the 3rd) */
const TOC_MARK = '<!--blog-toc-->'
const CTA_MARK = '<!--blog-cta-->'

function renderBody(markdown: string) {
  const toc: TocItem[] = []
  const usedIds = new Set<string>()
  let h2Count = 0

  const md = new Marked({ gfm: true })
  md.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const text = this.parser.parseInline(tokens)
        let id = slugify(text) || `section-${toc.length + 1}`
        while (usedIds.has(id)) id += '-2'
        usedIds.add(id)
        if (depth === 2) {
          h2Count++
          toc.push({ id, text: decodeEntities(text.replace(/<[^>]+>/g, '')) })
        }
        // The page has the only <h1>; a stray "# " in a post becomes an <h2>
        const level = Math.max(2, depth)
        const mark = depth !== 2 ? '' : h2Count === 1 ? TOC_MARK : h2Count === 3 ? CTA_MARK : ''
        return `${mark}<h${level} id="${id}">${text}</h${level}>\n`
      },
      paragraph({ tokens }: Tokens.Paragraph) {
        // An image on its own line becomes a figure (a <figure> cannot sit in a <p>)
        const meaningful = tokens.filter((t) => !(t.type === 'text' && !t.raw.trim()))
        if (meaningful.length === 1 && meaningful[0].type === 'image') {
          const img = meaningful[0] as Tokens.Image
          return figure(img.href, img.text, img.title) + '\n'
        }
        return `<p>${this.parser.parseInline(tokens)}</p>\n`
      },
      image({ href, title, text }: Tokens.Image) {
        return figure(href, text, title)
      },
      link({ href, title, tokens }: Tokens.Link) {
        const text = this.parser.parseInline(tokens)
        const external = /^https?:\/\//.test(href) && !href.includes('pawcraftplan.com')
        const t = title ? ` title="${escapeAttr(title)}"` : ''
        const rel = external ? ' target="_blank" rel="noopener"' : ''
        return `<a href="${escapeAttr(href)}"${t}${rel}>${text}</a>`
      },
      table(token: Tokens.Table) {
        const head = token.header
          .map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`)
          .join('')
        const body = token.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`)
          .join('\n')
        return `<div class="blog-table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`
      },
      blockquote({ tokens }: Tokens.Blockquote) {
        return `<aside class="blog-callout">${this.parser.parse(tokens)}</aside>\n`
      },
    },
  })

  const html = md.parse(markdown, { async: false }) as string
  const [intro, rest = ''] = html.includes(TOC_MARK) ? html.split(TOC_MARK) : ['', html]
  const [htmlBefore, htmlAfter = ''] = rest.split(CTA_MARK)
  return { htmlIntro: intro, htmlBefore, htmlAfter, toc }
}
