// Server-only: the Short Form Producer's review queue.
//
// The agent (agents/shorts) makes one vertical clip a day in its cloud sandbox. It
// uploads the file to Supabase Storage (a public bucket: the bytes never pass through
// this site, Vercel caps a request at 4.5 MB), then records the clip here with its
// captions. The owner watches it in the dashboard (app/system/shorts), approves it,
// sends it back with a note or declines it, and posts it by hand: no posting service
// is connected. The first SHORTS_GATE clips need his approval; the count is shown
// to him and to the agent.
//
// One row of system_items per clip, of type 'setting' so that it stays out of the
// journal: title = 'shorts_clip:<id>', data = the clip, status = the clip's status,
// body = the reel's recipe (JSON, kept out of the lists).
import { createServerClient } from '../supabase'

export const SHORTS_AGENT = 'shorts'
export const SHORTS_BUCKET = 'shorts'
/** How many clips the owner approves before the agent may be trusted to go on alone */
export const SHORTS_GATE = 7
/** Supabase refuses a bigger file on the free plan; a 40-second clip is far below */
export const SHORTS_MAX_BYTES = 50 * 1024 * 1024

export const SHORTS_PLATFORMS = ['tiktok', 'instagram', 'x'] as const
export type ShortsPlatform = (typeof SHORTS_PLATFORMS)[number]
export const PLATFORM_LABELS: Record<ShortsPlatform, string> = {
  tiktok: 'TikTok',
  instagram: 'Instagram',
  x: 'X',
}

export const CLIP_STATUSES = ['review', 'changes', 'approved', 'declined', 'posted'] as const
export type ClipStatus = (typeof CLIP_STATUSES)[number]
export const CLIP_STATUS_LABELS: Record<ClipStatus, string> = {
  review: 'To review',
  changes: 'Changes asked',
  approved: 'Approved',
  declined: 'Declined',
  posted: 'Posted',
}

export const NUMBER_FIELDS = ['views', 'likes', 'comments', 'shares', 'saves'] as const
export type NumberField = (typeof NUMBER_FIELDS)[number]

/** A mistake in what was asked: shown as is to the agent, never a server fault */
export class ShortsError extends Error {}

export interface ClipPost {
  url?: string
  postedAt?: string
  views?: number
  likes?: number
  comments?: number
  shares?: number
  saves?: number
  /** When the numbers were read, and by whom */
  readAt?: string
  readBy?: 'owner' | 'agent'
}

export interface ClipEvent {
  at: string
  by: 'owner' | 'agent'
  event: 'created' | 'updated' | 'resubmitted' | 'approved' | 'changes' | 'declined' | 'posted'
  note?: string
}

export interface ClipCaptions {
  tiktok: string
  instagram: string
  x: string
}

export interface Clip {
  id: string
  date: string
  title: string
  series?: string
  pillar?: string
  hook: { text: string; spoken?: string; visual?: string }
  duration: number
  videoUrl: string
  coverUrl?: string
  sheetUrl?: string
  captions: ClipCaptions
  script: string[]
  onScreenText?: string[]
  /** The clip holds AI-made pictures or voice: the platform's own AI label is ticked when posting */
  aiLabel: boolean
  sources?: { claim: string; url: string }[]
  why?: string
  cost?: Record<string, unknown>
  status: ClipStatus
  /** The owner's latest note, and when he last decided */
  ownerNote?: string | null
  decidedAt?: string | null
  posts: Partial<Record<ShortsPlatform, ClipPost>>
  history: ClipEvent[]
  /** How many times the agent sent it (1 = first version) */
  version: number
  createdAt: string
  updatedAt: string
}

// ── Rows ───────────────────────────────────────────────────────────────────

const SETTING_TYPE = 'setting'
const KEY_PREFIX = 'shorts_clip:'
const ID_PATTERN = /^[a-z0-9-]{3,60}$/

interface Row {
  id: string
  title: string
  data: Clip | null
  status: string
  body?: string | null
}

function fail(error: { message: string }): never {
  throw new Error(`Supabase: ${error.message}`)
}

function fromRow(row: Row): Clip | null {
  const clip = row.data
  if (!clip || typeof clip !== 'object' || typeof clip.id !== 'string') return null
  return { ...clip, posts: clip.posts ?? {}, history: clip.history ?? [] }
}

async function readRow(id: string, withRecipe = false): Promise<Row | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('system_items')
    .select(withRecipe ? 'id, title, data, status, body' : 'id, title, data, status')
    .eq('type', SETTING_TYPE)
    .eq('title', `${KEY_PREFIX}${id}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) fail(error)
  return (data as unknown as Row | null) ?? null
}

async function writeClip(rowId: string | null, clip: Clip, recipe?: string | null): Promise<void> {
  const supabase = createServerClient()
  const patch: Record<string, unknown> = { data: clip, status: clip.status, summary: clip.title }
  if (recipe !== undefined) patch.body = recipe
  const { error } = rowId
    ? await supabase.from('system_items').update(patch).eq('id', rowId)
    : await supabase.from('system_items').insert({ type: SETTING_TYPE, agent: SHORTS_AGENT, title: `${KEY_PREFIX}${clip.id}`, ...patch })
  if (error) fail(error)
}

export async function getClip(id: string): Promise<Clip | null> {
  if (!ID_PATTERN.test(id)) return null
  const row = await readRow(id)
  return row ? fromRow(row) : null
}

/** A clip with the reel's recipe as the agent sent it (JSON text), for the agent's own reading */
export async function getClipWithRecipe(id: string): Promise<{ clip: Clip; recipe: string | null } | null> {
  if (!ID_PATTERN.test(id)) return null
  const row = await readRow(id, true)
  const clip = row ? fromRow(row) : null
  return clip ? { clip, recipe: row?.body ?? null } : null
}

/** Clips, newest day first. `sinceDays` keeps those dated within that many days. */
export async function listClips(opts: { sinceDays?: number; limit?: number } = {}): Promise<Clip[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('system_items')
    .select('id, title, data, status')
    .eq('type', SETTING_TYPE)
    .like('title', `${KEY_PREFIX}%`)
    .order('created_at', { ascending: false })
    .limit(opts.limit ?? 200)
  if (error) fail(error)
  let clips = ((data ?? []) as unknown as Row[]).map(fromRow).filter((c): c is Clip => c !== null)
  if (opts.sinceDays) {
    const from = new Date(Date.now() - opts.sinceDays * 86_400_000).toISOString().slice(0, 10)
    clips = clips.filter((c) => c.date >= from)
  }
  return clips.sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)))
}

/**
 * Clips waiting for the owner: the counter in the dashboard's navigation. It is on
 * every page, so it never throws: a failed read counts as none.
 */
export async function countClipsToReview(): Promise<number> {
  try {
    const supabase = createServerClient()
    const { count, error } = await supabase
      .from('system_items')
      .select('id', { count: 'exact', head: true })
      .eq('type', SETTING_TYPE)
      .eq('status', 'review')
      .like('title', `${KEY_PREFIX}%`)
    if (error) return 0
    return count ?? 0
  } catch {
    return 0
  }
}

/** Approved by the owner so far (posted clips were approved first) */
export function approvedCount(clips: Clip[]): number {
  return clips.filter((c) => c.status === 'approved' || c.status === 'posted').length
}

// ── Storage ────────────────────────────────────────────────────────────────

const CONTENT_TYPES: Record<string, string> = {
  mp4: 'video/mp4',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}

function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!url) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL in environment variables.')
  return url.replace(/\/+$/, '')
}

/** Every file of the queue is served from here */
export function shortsPublicBase(): string {
  return `${supabaseUrl()}/storage/v1/object/public/${SHORTS_BUCKET}/`
}

async function ensureBucket(): Promise<void> {
  const supabase = createServerClient()
  const { data } = await supabase.storage.getBucket(SHORTS_BUCKET)
  if (data) return
  const { error } = await supabase.storage.createBucket(SHORTS_BUCKET, {
    public: true,
    allowedMimeTypes: [...new Set(Object.values(CONTENT_TYPES))],
  })
  // Two uploads at once: the other one created it first
  if (error && !/already exists/i.test(error.message)) throw new Error(`Supabase Storage: ${error.message}`)
}

export interface UploadSlot {
  /** PUT the bytes here within 2 hours, with the content type below and `x-upsert: true` */
  uploadUrl: string
  publicUrl: string
  path: string
  contentType: string
}

/** A signed address the agent uploads one file to, and the public address it will have */
export async function createUpload(clipId: string, filename: string, size: number): Promise<UploadSlot> {
  if (!ID_PATTERN.test(clipId)) throw new ShortsError('the clip id is 3 to 60 characters: lowercase letters, digits and hyphens (for example 2026-12-18-fireworks)')
  const name = filename.toLowerCase()
  if (!/^[a-z0-9][a-z0-9._-]{0,79}$/.test(name)) throw new ShortsError(`"${filename}" is not a usable file name: letters, digits, dots, hyphens and underscores only, 80 characters at most`)
  const contentType = CONTENT_TYPES[name.split('.').pop() ?? '']
  if (!contentType) throw new ShortsError(`"${filename}": only .mp4, .jpg, .png and .webp files are stored`)
  if (!Number.isFinite(size) || size <= 0) throw new ShortsError('the file is empty')
  if (size > SHORTS_MAX_BYTES) {
    throw new ShortsError(`the file is ${(size / 1_048_576).toFixed(1)} MB: the storage takes ${SHORTS_MAX_BYTES / 1_048_576} MB at most. Encode the clip again at a lower bitrate.`)
  }

  await ensureBucket()
  const path = `${clipId}/${name}`
  const supabase = createServerClient()
  const { data, error } = await supabase.storage.from(SHORTS_BUCKET).createSignedUploadUrl(path, { upsert: true })
  if (error || !data) throw new Error(`Supabase Storage: ${error?.message ?? 'no upload address returned'}`)
  // A render sent again keeps its path: the version in the address keeps browsers and the CDN from serving the old file
  const publicUrl = `${shortsPublicBase()}${path}?v=${Date.now().toString(36)}`
  return { uploadUrl: data.signedUrl, publicUrl, path: `${SHORTS_BUCKET}/${path}`, contentType }
}

// ── What the agent sends ───────────────────────────────────────────────────

const CLIP_KEYS = [
  'id', 'date', 'title', 'series', 'pillar', 'hook', 'duration', 'videoUrl', 'coverUrl', 'sheetUrl',
  'captions', 'script', 'onScreenText', 'aiLabel', 'sources', 'why', 'cost', 'recipe',
]
const OWNER_KEYS = ['status', 'ownerNote', 'decidedAt', 'posts', 'history', 'version', 'createdAt', 'updatedAt']
const MAX_HASHTAGS = 5
const RECIPE_MAX = 60_000

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function str(obj: Record<string, unknown>, key: string, max: number, where: string, required = true): string | undefined {
  const value = obj[key]
  if (value == null || value === '') {
    if (required) throw new ShortsError(`${where}"${key}" is required`)
    return undefined
  }
  if (typeof value !== 'string') throw new ShortsError(`${where}"${key}" must be text`)
  const text = value.trim()
  if (!text) {
    if (required) throw new ShortsError(`${where}"${key}" is required`)
    return undefined
  }
  if (text.length > max) throw new ShortsError(`${where}"${key}" is ${text.length} characters: ${max} at most`)
  // House rule for anything a customer reads
  if (text.includes('—')) throw new ShortsError(`${where}"${key}" has an em dash: the brand never uses one, write a comma, a colon or two sentences`)
  return text
}

function lines(obj: Record<string, unknown>, key: string, most: number, max: number, required: boolean): string[] | undefined {
  const value = obj[key]
  if (value == null) {
    if (required) throw new ShortsError(`"${key}" is required: an array of lines`)
    return undefined
  }
  if (!Array.isArray(value) || value.some((line) => typeof line !== 'string')) throw new ShortsError(`"${key}" must be an array of text lines`)
  const out = (value as string[]).map((line) => line.trim()).filter(Boolean)
  if (required && out.length === 0) throw new ShortsError(`"${key}" is empty`)
  if (out.length > most) throw new ShortsError(`"${key}" has ${out.length} lines: ${most} at most`)
  out.forEach((line, i) => {
    if (line.length > max) throw new ShortsError(`"${key}" line ${i + 1} is ${line.length} characters: ${max} at most`)
    if (line.includes('—')) throw new ShortsError(`"${key}" line ${i + 1} has an em dash: the brand never uses one`)
  })
  return out
}

function storedUrl(obj: Record<string, unknown>, key: string, clipId: string, extensions: RegExp, required: boolean): string | undefined {
  const value = obj[key]
  if (value == null || value === '') {
    if (required) throw new ShortsError(`"${key}" is required: the address printed by shorts-upload`)
    return undefined
  }
  const prefix = `${shortsPublicBase()}${clipId}/`
  if (typeof value !== 'string' || !value.startsWith(prefix) || value.length > 600) {
    throw new ShortsError(`"${key}" must be a file of this clip uploaded with shorts-upload (it starts with ${prefix})`)
  }
  const path = value.slice(prefix.length).split('?')[0]
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(path) || !extensions.test(path)) throw new ShortsError(`"${key}" does not point to the right kind of file`)
  return value
}

function httpsUrl(value: unknown, where: string): string {
  if (typeof value !== 'string' || value.length > 500) throw new ShortsError(`${where} must be an https address of 500 characters at most`)
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    throw new ShortsError(`${where} is not an address`)
  }
  if (url.protocol !== 'https:') throw new ShortsError(`${where} must start with https://`)
  return url.toString()
}

function hashtagCount(text: string): number {
  return (text.match(/(^|\s)#[\p{L}\p{N}_]+/gu) ?? []).length
}

interface ClipInput {
  fields: Omit<Clip, 'status' | 'ownerNote' | 'decidedAt' | 'posts' | 'history' | 'version' | 'createdAt' | 'updatedAt'>
  recipe: string | null
}

function validateClip(raw: unknown): ClipInput {
  if (!isObject(raw)) throw new ShortsError('shorts-clip needs one clip as a JSON object')
  for (const key of Object.keys(raw)) {
    if (OWNER_KEYS.includes(key)) throw new ShortsError(`do not send "${key}": it is set by the site and by the owner`)
    if (!CLIP_KEYS.includes(key)) throw new ShortsError(`unknown field "${key}". Fields: ${CLIP_KEYS.join(', ')}`)
  }

  const id = typeof raw.id === 'string' ? raw.id : ''
  if (!ID_PATTERN.test(id)) throw new ShortsError('"id" is 3 to 60 characters: lowercase letters, digits and hyphens (for example 2026-12-18-fireworks)')
  const date = typeof raw.date === 'string' ? raw.date : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) throw new ShortsError('"date" is the day the clip is meant for, written YYYY-MM-DD')

  if (!isObject(raw.hook)) throw new ShortsError('"hook" is an object: { text, spoken?, visual? }')
  for (const key of Object.keys(raw.hook)) if (!['text', 'spoken', 'visual'].includes(key)) throw new ShortsError(`unknown field "hook.${key}"`)
  const hook = {
    text: str(raw.hook, 'text', 200, 'hook: ') as string,
    spoken: str(raw.hook, 'spoken', 300, 'hook: ', false),
    visual: str(raw.hook, 'visual', 400, 'hook: ', false),
  }

  const duration = raw.duration
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration < 3 || duration > 180) throw new ShortsError('"duration" is the clip\'s length in seconds, between 3 and 180')

  if (!isObject(raw.captions)) throw new ShortsError('"captions" is an object: { tiktok, instagram, x }')
  for (const key of Object.keys(raw.captions)) {
    if (!['tiktok', 'instagram', 'x'].includes(key)) throw new ShortsError(`unknown field "captions.${key}"`)
  }
  const captions: ClipCaptions = {
    tiktok: str(raw.captions, 'tiktok', 2200, 'captions: ') as string,
    instagram: str(raw.captions, 'instagram', 2200, 'captions: ') as string,
    x: str(raw.captions, 'x', 280, 'captions: ') as string,
  }
  for (const platform of ['tiktok', 'instagram'] as const) {
    const tags = hashtagCount(captions[platform])
    if (tags > MAX_HASHTAGS) throw new ShortsError(`captions: "${platform}" has ${tags} hashtags: ${MAX_HASHTAGS} at most on this platform`)
  }

  if (typeof raw.aiLabel !== 'boolean') throw new ShortsError('"aiLabel" is true or false: true when the clip holds AI-made pictures or voice')

  let sources: Clip['sources']
  if (raw.sources != null) {
    if (!Array.isArray(raw.sources) || raw.sources.length > 20) throw new ShortsError('"sources" is an array of at most 20 { claim, url }')
    sources = raw.sources.map((source, i) => {
      if (!isObject(source)) throw new ShortsError(`sources ${i + 1}: an object { claim, url }`)
      return { claim: str(source, 'claim', 300, `sources ${i + 1}: `) as string, url: httpsUrl(source.url, `sources ${i + 1}: "url"`) }
    })
  }

  let cost: Clip['cost']
  if (raw.cost != null) {
    if (!isObject(raw.cost) || JSON.stringify(raw.cost).length > 2000) throw new ShortsError('"cost" is a small object (2,000 characters at most as JSON)')
    cost = raw.cost
  }

  let recipe: string | null = null
  if (raw.recipe != null) {
    recipe = JSON.stringify(raw.recipe)
    if (recipe.length > RECIPE_MAX) throw new ShortsError(`"recipe" is ${recipe.length} characters as JSON: ${RECIPE_MAX} at most`)
  }

  return {
    fields: {
      id,
      date,
      title: str(raw, 'title', 120, '') as string,
      series: str(raw, 'series', 80, '', false),
      pillar: str(raw, 'pillar', 80, '', false),
      hook,
      duration: Math.round(duration * 10) / 10,
      videoUrl: storedUrl(raw, 'videoUrl', id, /\.mp4$/, true) as string,
      coverUrl: storedUrl(raw, 'coverUrl', id, /\.(jpe?g|png|webp)$/, false),
      sheetUrl: storedUrl(raw, 'sheetUrl', id, /\.(jpe?g|png|webp)$/, false),
      captions,
      script: lines(raw, 'script', 60, 500, true) as string[],
      onScreenText: lines(raw, 'onScreenText', 60, 200, false),
      aiLabel: raw.aiLabel,
      sources,
      why: str(raw, 'why', 600, '', false),
      cost,
    },
    recipe,
  }
}

function withEvent(history: ClipEvent[], event: ClipEvent): ClipEvent[] {
  return [...history, event].slice(-40)
}

/** The agent creates a clip, or sends again one that is still in review or was sent back */
export async function saveClip(raw: unknown): Promise<{ clip: Clip; outcome: 'created' | 'updated' | 'resubmitted' }> {
  const { fields, recipe } = validateClip(raw)
  const row = await readRow(fields.id)
  const existing = row ? fromRow(row) : null
  const now = new Date().toISOString()

  if (!existing) {
    const clip: Clip = {
      ...fields,
      status: 'review',
      ownerNote: null,
      decidedAt: null,
      posts: {},
      history: [{ at: now, by: 'agent', event: 'created' }],
      version: 1,
      createdAt: now,
      updatedAt: now,
    }
    await writeClip(row?.id ?? null, clip, recipe)
    return { clip, outcome: 'created' }
  }

  if (existing.status !== 'review' && existing.status !== 'changes') {
    throw new ShortsError(
      `clip ${existing.id} is ${existing.status}: the owner has decided, it can no longer be changed. ` +
        (existing.status === 'declined' ? 'Read his note and make a new clip with a new id.' : 'Record its numbers with shorts-numbers.'),
    )
  }
  const outcome = existing.status === 'changes' ? 'resubmitted' : 'updated'
  const clip: Clip = {
    ...fields,
    status: 'review',
    // The note stays readable on the clip until the owner decides again
    ownerNote: existing.ownerNote ?? null,
    decidedAt: existing.decidedAt ?? null,
    posts: existing.posts,
    history: withEvent(existing.history, { at: now, by: 'agent', event: outcome }),
    version: existing.version + 1,
    createdAt: existing.createdAt,
    updatedAt: now,
  }
  await writeClip(row?.id ?? null, clip, recipe)
  return { clip, outcome }
}

// ── Numbers and posts ──────────────────────────────────────────────────────

function isPlatform(value: unknown): value is ShortsPlatform {
  return typeof value === 'string' && (SHORTS_PLATFORMS as readonly string[]).includes(value)
}

function count(value: unknown, where: string): number | undefined {
  if (value == null || value === '') return undefined
  const n = typeof value === 'string' ? Number(value.replace(/[,\s]/g, '')) : value
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 10_000_000_000) throw new ShortsError(`${where} must be a whole number, 0 or more`)
  return n
}

function postUrl(value: unknown, where: string): string {
  if (typeof value !== 'string' || value.length > 500) throw new ShortsError(`${where} must be an address of 500 characters at most`)
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    throw new ShortsError(`${where} is not an address (it starts with https://)`)
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new ShortsError(`${where} must start with https://`)
  return url.toString()
}

function anyPosted(posts: Clip['posts']): boolean {
  return SHORTS_PLATFORMS.some((p) => Boolean(posts[p]?.url))
}

/**
 * The agent records what it could read for clips that are out: numbers per platform,
 * and the post's address when the owner has not entered it yet (never over his).
 */
export async function recordNumbers(raw: unknown): Promise<string[]> {
  const entries = Array.isArray(raw) ? raw : raw == null ? [] : [raw]
  if (entries.length === 0) throw new ShortsError('shorts-numbers needs an array of { id, platform, views?, likes?, comments?, shares?, saves?, readAt? }')
  if (entries.length > 200) throw new ShortsError('at most 200 lines per shorts-numbers')

  // Validate everything first, so a bad line never leaves half the numbers written
  const parsed = entries.map((entry, i) => {
    const where = `line ${i + 1}: `
    if (!isObject(entry)) throw new ShortsError(`${where}an object { id, platform, ... }`)
    for (const key of Object.keys(entry)) {
      if (!['id', 'platform', 'url', 'readAt', ...NUMBER_FIELDS].includes(key)) throw new ShortsError(`${where}unknown field "${key}"`)
    }
    if (typeof entry.id !== 'string' || !ID_PATTERN.test(entry.id)) throw new ShortsError(`${where}"id" is the clip's id`)
    if (!isPlatform(entry.platform)) throw new ShortsError(`${where}"platform" is one of ${SHORTS_PLATFORMS.join(', ')}`)
    const numbers: Partial<Record<NumberField, number>> = {}
    for (const field of NUMBER_FIELDS) {
      const n = count(entry[field], `${where}"${field}"`)
      if (n !== undefined) numbers[field] = n
    }
    const url = entry.url == null || entry.url === '' ? undefined : httpsUrl(entry.url, `${where}"url"`)
    if (Object.keys(numbers).length === 0 && !url) throw new ShortsError(`${where}nothing to record: give at least one number`)
    let readAt = new Date().toISOString()
    if (entry.readAt != null) {
      const t = typeof entry.readAt === 'string' ? Date.parse(entry.readAt) : NaN
      if (Number.isNaN(t)) throw new ShortsError(`${where}"readAt" is a date and time (ISO 8601)`)
      readAt = new Date(t).toISOString()
    }
    return { id: entry.id, platform: entry.platform, numbers, url, readAt }
  })

  const out: string[] = []
  const ids = [...new Set(parsed.map((p) => p.id))]
  const rows = new Map<string, { row: Row; clip: Clip }>()
  for (const id of ids) {
    const row = await readRow(id)
    const clip = row ? fromRow(row) : null
    if (!row || !clip) throw new ShortsError(`no clip with id ${id}`)
    if (clip.status !== 'approved' && clip.status !== 'posted') throw new ShortsError(`clip ${id} is ${clip.status}: numbers are recorded for a clip the owner approved`)
    rows.set(id, { row, clip })
  }
  for (const entry of parsed) {
    const { clip } = rows.get(entry.id) as { row: Row; clip: Clip }
    const before = clip.posts[entry.platform] ?? {}
    if (!before.url && !entry.url) {
      throw new ShortsError(`clip ${entry.id} has no ${PLATFORM_LABELS[entry.platform]} post recorded: give its "url", or wait for the owner to enter it`)
    }
    const post: ClipPost = { ...before, ...entry.numbers }
    if (Object.keys(entry.numbers).length > 0) {
      post.readAt = entry.readAt
      post.readBy = 'agent'
    }
    if (!before.url && entry.url) {
      post.url = entry.url
      post.postedAt = entry.readAt
    }
    clip.posts = { ...clip.posts, [entry.platform]: post }
    const read = NUMBER_FIELDS.filter((f) => entry.numbers[f] !== undefined).map((f) => `${entry.numbers[f]} ${f}`)
    out.push(`recorded ${entry.id} · ${entry.platform}: ${read.join(', ') || 'post address'}`)
  }
  const now = new Date().toISOString()
  for (const { row, clip } of rows.values()) {
    if (clip.status === 'approved' && anyPosted(clip.posts)) {
      clip.status = 'posted'
      clip.history = withEvent(clip.history, { at: now, by: 'agent', event: 'posted' })
    }
    clip.updatedAt = now
    await writeClip(row.id, clip)
  }
  return out
}

// ── What the owner does in the dashboard ───────────────────────────────────

export type ClipDecision = 'approved' | 'changes' | 'declined'

/** Approve, send back or decline a clip that waits for review. Returns false when there was nothing to decide. */
export async function decideClip(id: string, decision: ClipDecision, note: string): Promise<boolean> {
  if (!ID_PATTERN.test(id)) return false
  const row = await readRow(id)
  const clip = row ? fromRow(row) : null
  if (!row || !clip || clip.status !== 'review') return false
  // The agent can only act on a reason
  if (decision !== 'approved' && !note) return false

  const now = new Date().toISOString()
  clip.status = decision
  clip.ownerNote = note || null
  clip.decidedAt = now
  clip.history = withEvent(clip.history, { at: now, by: 'owner', event: decision, ...(note ? { note } : {}) })
  clip.updatedAt = now
  await writeClip(row.id, clip)
  return true
}

export type PostInput = Partial<Record<ShortsPlatform, { url?: string } & Partial<Record<NumberField, string | number>>>>

/**
 * The owner posted the clip by hand: the post's address per platform, and the numbers
 * he reads there if he wants to. An empty address removes the post; an empty number
 * leaves the one on record. Throws ShortsError on an address or number that cannot be read.
 */
export async function saveClipPosts(id: string, input: PostInput): Promise<boolean> {
  if (!ID_PATTERN.test(id)) return false
  const row = await readRow(id)
  const clip = row ? fromRow(row) : null
  if (!row || !clip || (clip.status !== 'approved' && clip.status !== 'posted')) return false

  const now = new Date().toISOString()
  const posts: Clip['posts'] = { ...clip.posts }
  for (const platform of SHORTS_PLATFORMS) {
    const given = input[platform]
    if (!given) continue
    const before = posts[platform] ?? {}
    const url = given.url?.trim() ? postUrl(given.url, `${PLATFORM_LABELS[platform]}: the address`) : undefined
    if (!url) {
      // No address: the clip is not out on this platform (any earlier line is dropped)
      delete posts[platform]
      continue
    }
    const post: ClipPost = { ...before, url, postedAt: before.url === url ? (before.postedAt ?? now) : now }
    let changed = false
    for (const field of NUMBER_FIELDS) {
      const n = count(given[field], `${PLATFORM_LABELS[platform]}: ${field}`)
      if (n !== undefined && n !== before[field]) {
        post[field] = n
        changed = true
      }
    }
    if (changed) {
      post.readAt = now
      post.readBy = 'owner'
    }
    posts[platform] = post
  }

  const posted = anyPosted(posts)
  if (posted && clip.status === 'approved') clip.history = withEvent(clip.history, { at: now, by: 'owner', event: 'posted' })
  clip.status = posted ? 'posted' : 'approved'
  clip.posts = posts
  clip.updatedAt = now
  await writeClip(row.id, clip)
  return true
}

// ── What the agent reads ───────────────────────────────────────────────────

function when(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
}

function numbersLine(post: ClipPost): string {
  const read = NUMBER_FIELDS.filter((f) => post[f] !== undefined).map((f) => `${(post[f] as number).toLocaleString('en-US')} ${f}`)
  if (read.length === 0) return 'no numbers yet'
  return `${read.join(', ')} (read ${post.readAt ? when(post.readAt) : 'at an unknown time'} by ${post.readBy === 'owner' ? 'the owner' : 'you'})`
}

function clipBlock(clip: Clip): string[] {
  const out: string[] = []
  out.push(`### ${clip.date} · ${clip.id} · ${clip.status.toUpperCase()}`)
  out.push('')
  out.push(`- Title: ${clip.title}`)
  out.push(`- Hook: "${clip.hook.text}"`)
  out.push(`- ${[clip.series ? `Series: ${clip.series}` : '', clip.pillar ? `Pillar: ${clip.pillar}` : '', `${clip.duration} s`, `AI label: ${clip.aiLabel ? 'yes' : 'no'}`, `version ${clip.version}`, `updated ${when(clip.updatedAt)}`].filter(Boolean).join(' · ')}`)
  const notes = clip.history.filter((e) => e.by === 'owner' && e.note)
  if (notes.length === 0 && clip.status === 'approved') out.push(`- Approved by the owner ${clip.decidedAt ? when(clip.decidedAt) : ''}, no note.`)
  for (const event of notes) out.push(`- Owner's note (${event.event}, ${when(event.at)}): ${event.note}`)
  if (clip.status === 'changes') out.push('- To do: fix what the note says and send the clip again with the same id (shorts-clip).')
  if (clip.status === 'approved' || clip.status === 'posted') {
    for (const platform of SHORTS_PLATFORMS) {
      const post = clip.posts[platform]
      out.push(`- ${PLATFORM_LABELS[platform]}: ${post?.url ? `${post.url} · posted ${post.postedAt ? when(post.postedAt) : 'at an unknown time'} · ${numbersLine(post)}` : 'not posted'}`)
    }
  }
  out.push(`- Video: ${clip.videoUrl}`)
  out.push('')
  return out
}

/** `shorts`: the gate, then the clips of the last days with the owner's notes, the posts and the numbers */
export async function shortsMarkdown(args: string[]): Promise<string> {
  const id = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--days')
  const all = await listClips({ limit: 400 })

  if (id) {
    const found = await getClipWithRecipe(id)
    if (!found) throw new ShortsError(`no clip with id ${id}`)
    const { clip, recipe } = found
    const out = [`# Clip ${clip.id}`, '', ...clipBlock(clip).slice(2)]
    if (clip.why) out.push(`Why: ${clip.why}`, '')
    if (clip.hook.spoken) out.push(`Hook, spoken: ${clip.hook.spoken}`)
    if (clip.hook.visual) out.push(`Hook, visual: ${clip.hook.visual}`)
    out.push('', '## Script', '', ...clip.script.map((line) => `- ${line}`))
    if (clip.onScreenText?.length) out.push('', '## On-screen text', '', ...clip.onScreenText.map((line) => `- ${line}`))
    out.push('', '## Captions', '')
    out.push(`<caption platform="tiktok">\n${clip.captions.tiktok}\n</caption>`)
    out.push(`<caption platform="instagram">\n${clip.captions.instagram}\n</caption>`)
    out.push(`<caption platform="x">\n${clip.captions.x}\n</caption>`)
    if (clip.sources?.length) out.push('', '## Sources', '', ...clip.sources.map((source) => `- ${source.claim}: ${source.url}`))
    if (clip.cost) out.push('', `Cost: ${JSON.stringify(clip.cost)}`)
    out.push('', '## History', '', ...clip.history.map((e) => `- ${when(e.at)} · ${e.by} · ${e.event}${e.note ? ` · ${e.note}` : ''}`))
    if (args.includes('--recipe')) out.push('', '## Recipe', '', '```json', recipe ?? 'null', '```')
    return out.join('\n')
  }

  const daysFlag = args.indexOf('--days')
  const days = daysFlag >= 0 ? Number(args[daysFlag + 1]) : 21
  if (!Number.isFinite(days) || days < 1 || days > 180) throw new ShortsError('shorts: --days is between 1 and 180')
  const from = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
  const clips = all.filter((c) => c.date >= from)

  const approved = approvedCount(all)
  const waiting = all.filter((c) => c.status === 'review')
  const sentBack = all.filter((c) => c.status === 'changes')
  const toPost = all.filter((c) => c.status === 'approved')

  const out: string[] = []
  out.push('# Short-form clips')
  out.push('')
  out.push(
    approved >= SHORTS_GATE
      ? `Approval gate: passed (${approved} clips approved, ${SHORTS_GATE} were needed).`
      : `Approval gate: ${approved} of ${SHORTS_GATE} approved. Until ${SHORTS_GATE} clips are approved, every clip waits for the owner's review in the dashboard.`,
  )
  out.push('Posting: by hand. No posting service is connected: the owner posts each approved clip himself and enters the address of the post.')
  out.push(`Waiting for the owner's review: ${waiting.length}${waiting.length ? ` (${waiting.map((c) => c.id).join(', ')})` : ''}.`)
  out.push(`Sent back for changes: ${sentBack.length}${sentBack.length ? ` (${sentBack.map((c) => c.id).join(', ')}): fix and send again with the same id` : ''}.`)
  out.push(`Approved, not posted yet: ${toPost.length}${toPost.length ? ` (${toPost.map((c) => c.id).join(', ')})` : ''}.`)
  out.push('')
  out.push(`## Clips of the last ${days} days`)
  out.push('')
  if (clips.length === 0) out.push('No clip yet.')
  for (const clip of clips) out.push(...clipBlock(clip))

  const posted = clips.flatMap((clip) => SHORTS_PLATFORMS.filter((p) => clip.posts[p]?.url).map((p) => ({ clip, platform: p, post: clip.posts[p] as ClipPost })))
  if (posted.length > 0) {
    const cell = (n: number | undefined) => (n === undefined ? '–' : n.toLocaleString('en-US'))
    out.push('## Numbers, one line per post')
    out.push('')
    out.push('| Day | Clip | Platform | Views | Likes | Comments | Shares | Saves | Read |')
    out.push('|---|---|---|---:|---:|---:|---:|---:|---|')
    for (const { clip, platform, post } of posted) {
      out.push(`| ${clip.date} | ${clip.id} | ${platform} | ${cell(post.views)} | ${cell(post.likes)} | ${cell(post.comments)} | ${cell(post.shares)} | ${cell(post.saves)} | ${post.readAt ? when(post.readAt) : 'never'} |`)
    }
    out.push('')
  }
  out.push('`shorts <id>` prints one clip in full (script, captions, sources, history); add `--recipe` for its recipe.')
  return out.join('\n')
}
