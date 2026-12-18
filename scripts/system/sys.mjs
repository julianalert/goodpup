#!/usr/bin/env node
/**
 * The agents' command line: how an agent reads the business and writes to the
 * system dashboard (https://system.pawcraftplan.com). Run it from the repository root:
 *
 *   node scripts/system/sys.mjs <command>
 *
 *   brief <agent>             everything the agent needs to start its run: live figures,
 *                             what waits for the owner, the owner's decisions and directives,
 *                             its boss's directives, its reports' reports, open incidents,
 *                             the last meetings, and its own memory notes
 *   metrics [--json]          the business figures only
 *   funnel [--days 30]       the conversion funnel stage by stage: each quiz step, email, checkout,
 *                             paid; by source and landing page; where people are lost
 *   opens [--days 3] [--day YYYY-MM-DD] [--tests | --visitors]
 *                             the quizzes opened, one line each: when, how far it went, source,
 *                             landing page, and whether it is a test. Explains a spike.
 *   emails [--days 3]         every email sent (Resend's log), the abandoned-cart queue and
 *                             what is late in it. No full address.
 *   orders [--days 3]         recent paid orders and whether each plan and add-on was delivered
 *   voice [--days 30]         what customers wrote in their own words. No names, no emails.
 *   health                    is the site up: key pages (checked from here), delivery queue
 *   ads [view] [--days n]     Google Ads, as the bridge script last read it (it reports every hour):
 *                             no view = the campaign, its settings and results; views: keywords, terms,
 *                             negatives, creatives, conversions, segments, funnel, changes, queue,
 *                             raw <table>, cancel <op id>
 *   ads-do <file.json>        SEA agent only: queue changes to the campaign (one operation or an
 *                             array). The script applies them at its next run (agents/sea/SKILL.md)
 *   shorts [--days 21]        Short Form Producer: the approval gate, the clips of the last days with
 *                             the owner's notes, where each was posted and its numbers
 *   shorts <clipId> [--recipe]
 *                             one clip in full: script, captions, sources, history
 *   shorts-upload <clipId> <file>
 *                             send a clip's file (.mp4, .jpg, .png, .webp, 50 MB at most) to the storage
 *                             and print its public address
 *   shorts-clip <file.json>   put a clip in the owner's review queue, or send again one he sent back
 *   shorts-numbers <file.json>
 *                             record the numbers read for clips that are posted (agents/shorts/SKILL.md)
 *   shorts-read [--all] [--dry]
 *                             read the two accounts' public pages from here: followers, the latest posts,
 *                             and the numbers of every posted clip (the last 30 days; --all for 120). A post
 *                             is tied to its clip by its caption. Records everything; --dry only prints.
 *   links                     Link Builder: the desk. Is outreach on, the approval gate, today's limits,
 *                             who answered, what waits for the owner, the pipeline, follow-ups that are due
 *   links prospects [--lane l] [--status s] [--limit n] | links inbox | links wins | links sent | links <site>
 *                             the sites on the list, the answers to deal with, the links earned, the
 *                             emails written, or one site with its whole thread
 *   links-prospect <file.json>
 *                             add sites to the list or update them (one or an array, 50 at most)
 *   links-send <file.json>    queue emails (first, followup, reply, quote). The site checks every limit
 *                             and sends them itself from the outreach mailbox (agents/links/SKILL.md)
 *   links-cancel <message id> take back an email that has not gone out
 *   links-won <file.json>     record links earned: the site opens each page and keeps only what it finds
 *   links-test                maintenance, not an agent's command: one sample email to the owner's own test
 *                             addresses (a settings row), to check the outreach mailbox. Nobody else can be written to
 *   links-backlinks summary <domain|page> | links <domain|page> | domains <domain> | ranks <domain…> |
 *                   ranks --new | budget
 *                             backlink data (paid per request, under a daily ceiling held by the site)
 *   post <file.json>          write one item or an array of items (agents/company/OPERATING-SYSTEM.md)
 *   set <id> <status>         change an item's status (an agent can never approve or reject)
 *   show <id>                 print one item in full
 *   list [--type t] [--agent a] [--status s] [--days n] [--limit n]
 *   mail-meeting <id> [--dry-run] [--force]
 *                             email a meeting's minutes to the owner (Chief of Staff only, once
 *                             per meeting). The recipient is the owner, nobody else.
 *   agents                    who is who
 *
 * This file needs nothing installed: plain Node, no package. The work is done by the
 * site (/api/system/agent, code in lib/system/commands.ts), where the keys to the
 * database, Stripe and Resend are. This script only proves who it is, with a token
 * derived from SUPABASE_SERVICE_ROLE_KEY (set in the agents' cloud environment; read
 * from .env.local on the owner's computer), and prints the answer.
 */
import { createHmac } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, resolve } from 'node:path'

const SITE = 'https://www.pawcraftplan.com'
const API = process.env.SYSTEM_API_URL || `${SITE}/api/system/agent`
const OUT_DIR = '/tmp/pawcraft-system'

function die(message) {
  console.error(`Error: ${message}`)
  process.exit(1)
}

// ── Who we are ─────────────────────────────────────────────────────────────

function fromEnvFile(name) {
  if (!existsSync('.env.local')) return undefined
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match && match[1] === name) return match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  return undefined
}

// Keep in step with lib/system/agent-token.ts
function token() {
  const own = (process.env.SYSTEM_AGENT_TOKEN || fromEnvFile('SYSTEM_AGENT_TOKEN') || '').trim()
  if (own) return own
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || fromEnvFile('SUPABASE_SERVICE_ROLE_KEY') || '').trim()
  if (!key) die('SUPABASE_SERVICE_ROLE_KEY is not set in this environment (and there is no .env.local here): the command line cannot identify itself')
  return createHmac('sha256', key).update('pawcraft-system-agent-v1').digest('hex')
}

async function call(command, args = [], input) {
  let response
  try {
    response = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token()}` },
      body: JSON.stringify({ command, args, input }),
      signal: AbortSignal.timeout(90_000),
    })
  } catch (err) {
    throw new Error(`the system did not answer (${API}): ${err instanceof Error ? err.message : err}`)
  }
  let data = null
  try {
    data = await response.json()
  } catch {
    // not JSON: the site itself is failing
  }
  if (!response.ok || !data?.ok) {
    throw new Error(data?.error ? data.error : `the system answered ${response.status}`)
  }
  return data
}

// ── post: files are read here, where the agent wrote them ──────────────────

function inlineBodies(item, baseDir, where) {
  if (!item || typeof item !== 'object') return item
  const out = { ...item }
  if (typeof out.body_file === 'string') {
    const path = isAbsolute(out.body_file) ? out.body_file : resolve(baseDir, out.body_file)
    try {
      out.body = readFileSync(path, 'utf8')
    } catch {
      die(`${where}: cannot read body_file ${path}`)
    }
    delete out.body_file
  }
  if (Array.isArray(out.children)) {
    out.children = out.children.map((child, i) => inlineBodies(child, baseDir, `${where}, child ${i + 1}`))
  }
  return out
}

async function post(file, command = 'post') {
  if (!file) die(`usage: ${command} <file.json>`)
  let parsed
  try {
    parsed = JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) {
    die(`cannot read ${file} as JSON: ${err instanceof Error ? err.message : err}`)
  }
  if (command !== 'post') {
    const { output } = await call(command, [], parsed)
    return console.log(output)
  }
  const baseDir = dirname(resolve(file))
  const input = Array.isArray(parsed)
    ? parsed.map((item, i) => inlineBodies(item, baseDir, `item ${i + 1}`))
    : inlineBodies(parsed, baseDir, 'item 1')
  const { output } = await call('post', [], input)
  console.log(output)
}

// ── shorts-upload: the file goes straight to the storage, not through the site ──

async function shortsUpload(args) {
  const [clipId, file] = args
  if (!clipId || !file) die('usage: shorts-upload <clipId> <file>')
  let size
  try {
    size = statSync(file).size
  } catch {
    die(`cannot read ${file}`)
  }
  // The site checks the name and the size, and answers with an address to send the bytes to
  const { data } = await call('shorts-upload', [clipId, basename(file), String(size)])
  if (!data?.uploadUrl || !data?.publicUrl) die('the site did not return an upload address')

  let response
  try {
    response = await fetch(data.uploadUrl, {
      method: 'PUT',
      headers: { 'content-type': data.contentType, 'cache-control': 'max-age=3600', 'x-upsert': 'true' },
      body: readFileSync(file),
      signal: AbortSignal.timeout(600_000),
    })
  } catch (err) {
    die(`the storage did not take the file: ${err instanceof Error ? err.message : err}`)
  }
  if (!response.ok) {
    const answer = await response.text().catch(() => '')
    die(`the storage refused the file (${response.status}): ${answer.slice(0, 300)}`)
  }

  // Proof that what the owner will open is there
  const check = await fetch(data.publicUrl, { method: 'HEAD', signal: AbortSignal.timeout(30_000) }).catch(() => null)
  if (!check?.ok) die(`the file was sent but its public address answers ${check ? check.status : 'nothing'}: ${data.publicUrl}`)

  console.log(`uploaded ${data.path} · ${(size / 1_048_576).toFixed(1)} MB`)
  console.log(data.publicUrl)
}

// ── shorts-read: the accounts' public pages are read from here, not from the site ──
//
// Only what a visitor who is not signed in can open: the profile as each platform
// offers it for embedding (its followers and latest posts), then each post's own page.
// No login, no cookie, no made-up header, and no way around a refusal: a page that
// answers with a login wall, a block or a layout this code does not know is listed
// under "Could not be read", and the reading goes on with the rest.

const READ_PAUSE_MS = 1500
const READ_DAYS = 30
const READ_DAYS_ALL = 120

const pause = (ms) => new Promise((done) => setTimeout(done, ms))

let lastFetch = 0
async function publicPageOnce(url) {
  const wait = lastFetch + READ_PAUSE_MS - Date.now()
  if (wait > 0) await pause(wait)
  lastFetch = Date.now()
  try {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(25_000) })
    const text = await response.text()
    if (/\/accounts\/login|\/login\?/.test(response.url)) return { ok: false, why: 'the platform asked to log in' }
    if (!response.ok) return { ok: false, why: `the page answered ${response.status}`, retry: response.status >= 500 }
    return { ok: true, text, url: response.url }
  } catch (err) {
    return { ok: false, why: err instanceof Error ? err.message : 'request failed', retry: true }
  }
}

/** One page, asked a second time only when the platform's own server failed (5xx, timeout): a refusal is final */
async function publicPage(url) {
  const first = await publicPageOnce(url)
  if (first.ok || !first.retry) return first
  await pause(6000)
  return publicPageOnce(url)
}

function scriptJson(html, id) {
  const match = html.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`))
  if (!match) return null
  try {
    return JSON.parse(match[1])
  } catch {
    return null
  }
}

function whole(value) {
  const n = typeof value === 'string' ? Number(value) : value
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : undefined
}

const fromEpoch = (seconds) => (whole(Number(seconds)) ? new Date(Number(seconds) * 1000).toISOString() : undefined)

const tiktokId = (url) => (String(url).match(/\/video\/(\d{6,})/) ?? [])[1]
const instagramCode = (url) => (/\/share\//.test(String(url)) ? undefined : (String(url).match(/instagram\.com\/(?:[^/]+\/)?(?:reel|reels|p|tv)\/([\w-]{5,})/) ?? [])[1])

/** When a TikTok video was made: the first part of its number is the time, in seconds */
function tiktokPostedAt(id) {
  if (!/^\d{15,20}$/.test(String(id))) return undefined
  const ms = Number(BigInt(id) >> 32n) * 1000
  return ms > 1_400_000_000_000 && ms < Date.now() + 86_400_000 ? new Date(ms).toISOString() : undefined
}

/** When an Instagram post was made: its address is a number whose first part is the time (to about half a minute) */
function instagramPostedAt(code) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  if (!/^[\w-]{11}$/.test(code)) return undefined
  let n = 0n
  for (const char of code) n = n * 64n + BigInt(alphabet.indexOf(char))
  const ms = Number(n >> 23n) + 1314220021721
  // Only a plausible date: after Instagram opened, not in the future
  return ms > 1314220021721 && ms < Date.now() + 86_400_000 ? new Date(ms).toISOString() : undefined
}

/** TikTok: the profile page for the totals, the profile embed for the latest videos */
async function readTiktokAccount(handle) {
  const out = { account: {}, posts: [], problems: [] }
  const profile = await publicPage(`https://www.tiktok.com/@${handle}`)
  const stats = profile.ok ? scriptJson(profile.text, '__UNIVERSAL_DATA_FOR_REHYDRATION__')?.__DEFAULT_SCOPE__?.['webapp.user-detail']?.userInfo?.stats : null
  if (stats) {
    out.account = { followers: whole(stats.followerCount), likes: whole(stats.heartCount ?? stats.heart), posts: whole(stats.videoCount) }
  } else {
    out.problems.push(`TikTok profile: ${profile.ok ? 'the page did not hold the figures' : profile.why}`)
  }
  const embed = await publicPage(`https://www.tiktok.com/embed/@${handle}`)
  const data = embed.ok ? scriptJson(embed.text, '__FRONTITY_CONNECT_STATE__')?.source?.data : null
  const state = data ? Object.entries(data).find(([key]) => key.startsWith('/embed/@'))?.[1] : null
  if (state && Array.isArray(state.videoList)) {
    if (out.account.followers === undefined) out.account.followers = whole(state.userInfo?.followerCount)
    if (out.account.likes === undefined) out.account.likes = whole(state.userInfo?.heartCount)
    out.posts = state.videoList
      .filter((video) => video && /^\d{6,}$/.test(String(video.id)) && !video.privateItem)
      .map((video) => ({
        key: String(video.id),
        url: `https://www.tiktok.com/@${handle}/video/${video.id}`,
        caption: String(video.desc ?? ''),
        postedAt: tiktokPostedAt(video.id),
        numbers: { views: whole(video.playCount) },
      }))
  } else {
    out.problems.push(`TikTok latest videos: ${embed.ok ? 'the page did not hold the list' : embed.why}`)
  }
  return out
}

async function readTiktokPost(url) {
  const page = await publicPage(url)
  if (!page.ok) return { ok: false, why: page.why }
  const detail = scriptJson(page.text, '__UNIVERSAL_DATA_FOR_REHYDRATION__')?.__DEFAULT_SCOPE__?.['webapp.video-detail']
  const item = detail?.itemInfo?.itemStruct
  const stats = item?.statsV2 ?? item?.stats
  if (!stats) return { ok: false, why: detail?.statusMsg ? `TikTok says: ${String(detail.statusMsg).slice(0, 80)}` : 'the page did not hold the figures (removed, private, or a new layout)' }
  return {
    ok: true,
    url: tiktokId(page.url) ? page.url.split('?')[0] : url,
    caption: String(item.desc ?? ''),
    postedAt: fromEpoch(item.createTime),
    numbers: {
      views: whole(stats.playCount),
      likes: whole(stats.diggCount),
      comments: whole(stats.commentCount),
      shares: whole(stats.shareCount),
      saves: whole(stats.collectCount),
    },
  }
}

/** Instagram: the profile embed holds the followers, the number of posts and the six latest posts */
async function readInstagramAccount(handle) {
  const out = { account: {}, posts: [], problems: [] }
  const embed = await publicPage(`https://www.instagram.com/${handle}/embed/`)
  const raw = embed.ok ? embed.text.match(/"contextJSON":"((?:[^"\\]|\\.)*)"/) : null
  let context = null
  try {
    context = raw ? JSON.parse(JSON.parse(`"${raw[1]}"`))?.context : null
  } catch {
    context = null
  }
  if (!context) {
    out.problems.push(`Instagram profile: ${embed.ok ? 'the page did not hold the figures' : embed.why}`)
    return out
  }
  out.account = { followers: whole(context.followers_count), posts: whole(context.posts_count) }
  out.posts = (Array.isArray(context.graphql_media) ? context.graphql_media : [])
    .map((entry) => entry?.shortcode_media ?? entry)
    .filter((media) => media && typeof media.shortcode === 'string')
    .map((media) => ({
      key: media.shortcode,
      url: `https://www.instagram.com/${media.is_video ? 'reel' : 'p'}/${media.shortcode}/`,
      caption: String(media.edge_media_to_caption?.edges?.[0]?.node?.text ?? ''),
      postedAt: fromEpoch(media.taken_at_timestamp),
      numbers: { likes: whole(media.edge_liked_by?.count), comments: whole(media.edge_media_to_comment?.count) },
    }))
  return out
}

async function readInstagramPost(url) {
  let code = instagramCode(url)
  if (!code) {
    // A share link: follow it once to the post's own address
    const landed = await publicPage(url)
    if (!landed.ok) return { ok: false, why: landed.why }
    code = instagramCode(landed.url)
    if (!code) return { ok: false, why: 'this address does not lead to a post' }
  }
  const page = await publicPage(`https://www.instagram.com/reel/${code}/embed/captioned/`)
  if (!page.ok) return { ok: false, why: page.why }
  const find = (pattern) => whole(Number((page.text.match(pattern) ?? [])[1]))
  const numbers = {
    views: find(/video_view_count\\?":(\d+)/),
    likes: find(/edge_liked_by\\?":\{\\?"count\\?":(\d+)/),
    comments: find(/edge_media_to_comment\\?":\{\\?"count\\?":(\d+)/),
  }
  if (numbers.views === undefined && numbers.likes === undefined && numbers.comments === undefined) {
    return { ok: false, why: 'the page did not hold the figures (removed, private, or a new layout)' }
  }
  return {
    ok: true,
    url: `https://www.instagram.com/reel/${code}/`,
    postedAt: fromEpoch((page.text.match(/taken_at_timestamp\\?":(\d+)/) ?? [])[1]) ?? instagramPostedAt(code),
    numbers,
  }
}

const READERS = {
  tiktok: { label: 'TikTok', account: readTiktokAccount, post: readTiktokPost, key: tiktokId },
  instagram: { label: 'Instagram', account: readInstagramAccount, post: readInstagramPost, key: instagramCode },
}

const plain = (text) => String(text ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '')

/** The clip a post is: the one whose caption (for any platform) starts like the post's. Null when none or more than one does. */
function clipOfCaption(caption, clips) {
  const start = plain(caption).slice(0, 40)
  if (start.length < 24) return null
  const found = clips.filter((clip) => Object.values(clip.captions ?? {}).some((text) => plain(text).startsWith(start)))
  return found.length === 1 ? found[0] : null
}

async function shortsRead(args) {
  const dry = args.includes('--dry')
  const days = args.includes('--all') ? READ_DAYS_ALL : READ_DAYS
  const { data } = await call('shorts-watch')
  if (!data?.accounts || !Array.isArray(data.clips)) die('the site did not return the accounts and the clips')
  const from = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
  const clips = data.clips.filter((clip) => clip.date >= from)
  const firstClip = data.clips.map((clip) => clip.createdAt).filter(Boolean).sort()[0]

  const accounts = {}
  const numbers = []
  const rows = []
  const strangers = []
  const problems = []

  for (const [platform, reader] of Object.entries(READERS)) {
    const where = data.accounts[platform]
    if (!where?.handle) continue
    const seen = await reader.account(where.handle)
    problems.push(...seen.problems)
    const account = Object.fromEntries(Object.entries(seen.account).filter(([, n]) => n !== undefined))
    if (Object.keys(account).length > 0) accounts[platform] = account

    // Each post to read: the ones already tied to a clip, then the ones found on the account
    const targets = new Map()
    for (const clip of clips) {
      const url = clip.posts?.[platform]?.url
      if (url) targets.set(reader.key(url) ?? url, { clip, url, found: false })
    }
    const open = clips.filter((clip) => !clip.posts?.[platform]?.url)
    // Posts of older clips, outside the days read today, are known too
    const older = new Set(data.clips.map((clip) => clip.posts?.[platform]?.url).filter(Boolean).map((url) => reader.key(url) ?? url))
    const unmatched = []
    for (const post of seen.posts) {
      const known = targets.get(post.key)
      if (known) {
        known.listed = post
        continue
      }
      if (older.has(post.key)) continue
      const clip = clipOfCaption(post.caption, open)
      if (clip && ![...targets.values()].some((target) => target.clip.id === clip.id)) targets.set(post.key, { clip, url: post.url, found: true, listed: post })
      else unmatched.push({ platform, ...post })
    }

    const readKeys = new Set()
    for (const target of targets.values()) {
      const read = await reader.post(target.url)
      if (read.ok) readKeys.add(reader.key(read.url))
      const figures = Object.fromEntries(Object.entries({ ...target.listed?.numbers, ...(read.ok ? read.numbers : {}) }).filter(([, n]) => n !== undefined))
      if (!read.ok) {
        problems.push(`${reader.label} · ${target.clip.id} · ${target.url}: ${read.why}${Object.keys(figures).length > 0 ? ' (the figures shown on the account page are recorded instead)' : ''}`)
        if (Object.keys(figures).length === 0) continue
      }
      const postedAt = target.listed?.postedAt ?? (read.ok ? read.postedAt : undefined)
      // A post older than the clip itself cannot be that clip
      if (target.found && postedAt && target.clip.createdAt && Date.parse(postedAt) < Date.parse(target.clip.createdAt)) {
        unmatched.push({ platform, key: target.listed?.key, url: target.url, caption: target.listed?.caption ?? '', postedAt })
        continue
      }
      numbers.push({ id: target.clip.id, platform, ...(target.found ? { url: target.url } : {}), ...(postedAt ? { postedAt } : {}), ...figures })
      rows.push({ id: target.clip.id, label: reader.label, postedAt, figures, found: target.found, url: target.url })
    }
    // A post read through a share link is on the account's list under its own address: it is not a stranger
    strangers.push(...unmatched.filter((post) => !readKeys.has(post.key)))
  }

  const cell = (n) => (n === undefined ? '–' : n.toLocaleString('en-US'))
  console.log(`# The accounts, read ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC${dry ? ' (dry run: nothing recorded)' : ''}\n`)
  console.log('## Accounts\n')
  for (const [platform, reader] of Object.entries(READERS)) {
    const where = data.accounts[platform]
    if (!where) {
      console.log(`- ${reader.label}: no account set in the dashboard's settings, so it is not read. Say so in your report.`)
      continue
    }
    const account = accounts[platform]
    console.log(`- ${reader.label} (${where.url}): ${account ? Object.entries(account).map(([field, n]) => `${cell(n)} ${field === 'likes' ? 'likes in all' : field}`).join(', ') : 'could not be read'}`)
  }
  console.log('\n## Posts of your clips\n')
  if (rows.length === 0) {
    console.log(`None of the ${clips.length} clip(s) approved in the last ${days} days is out on an account yet.`)
  } else {
    console.log('| Clip | Platform | Posted | Views | Likes | Comments | Shares | Saves | Note |')
    console.log('|---|---|---|---:|---:|---:|---:|---:|---|')
    for (const row of rows) {
      const f = row.figures
      console.log(`| ${row.id} | ${row.label} | ${row.postedAt ? row.postedAt.slice(0, 16).replace('T', ' ') : '–'} | ${cell(f.views)} | ${cell(f.likes)} | ${cell(f.comments)} | ${cell(f.shares)} | ${cell(f.saves)} | ${row.found ? `found by its caption: ${row.url}` : ''} |`)
    }
  }

  // Posts made before the agent's first clip are not its business
  const recent = strangers.filter((post) => !post.postedAt || !firstClip || Date.parse(post.postedAt) >= Date.parse(firstClip))
  if (recent.length > 0) {
    console.log('\n## On the accounts, tied to no clip\n')
    for (const post of recent) {
      console.log(`- ${READERS[post.platform].label} · ${post.postedAt ? post.postedAt.slice(0, 10) : 'date not shown'} · ${post.url} · "${post.caption.replace(/\s+/g, ' ').slice(0, 90)}"`)
    }
    console.log('\nIf one of these is a clip of yours posted under another caption, tie it yourself: `shorts-numbers` with the clip\'s id, the platform and this "url". Otherwise leave it.')
  }
  if (problems.length > 0) {
    console.log('\n## Could not be read\n')
    for (const problem of problems) console.log(`- ${problem}`)
    console.log('\nSay so in your report and go on: never log in, never try another way in.')
  }

  if (dry) return
  console.log('\n## Recorded\n')
  if (Object.keys(accounts).length > 0) console.log((await call('shorts-accounts', [], accounts)).output)
  for (let i = 0; i < numbers.length; i += 50) console.log((await call('shorts-numbers', [], numbers.slice(i, i + 50))).output)
  if (Object.keys(accounts).length === 0 && numbers.length === 0) console.log('Nothing: no page gave a figure.')
}

// ── health: the pages are fetched from here, not from the site itself ──────

const HEALTH_PATHS = [
  '/',
  '/start',
  '/start/leash-pulling',
  '/start/puppy-training',
  '/order',
  '/blog',
  '/dogs',
  '/dogs/labrador-retriever',
  '/tools',
  '/dog-food-calculator',
  '/about',
  '/sitemap.xml',
  '/blog/sitemap.xml',
  '/robots.txt',
]

async function health() {
  console.log(`# Platform check, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC\n`)
  console.log('## Pages\n')
  console.log('| Page | Status | Time | Note |')
  console.log('|---|---:|---:|---|')
  let bad = 0
  for (const path of HEALTH_PATHS) {
    const started = Date.now()
    let status = 0
    let note = ''
    try {
      const res = await fetch(`${SITE}${path}`, {
        redirect: 'follow',
        signal: AbortSignal.timeout(20_000),
        headers: { 'user-agent': 'pawcraft-system-health/1.0' },
      })
      status = res.status
      const text = await res.text()
      if (res.ok && text.length < 300 && path !== '/robots.txt') note = `very short response (${text.length} bytes)`
      if (res.ok && /noindex/i.test(res.headers.get('x-robots-tag') ?? '') && path !== '/order') note = 'sent with X-Robots-Tag noindex'
    } catch (err) {
      note = err instanceof Error ? err.message : 'request failed'
    }
    const ms = Date.now() - started
    if (status !== 200 || ms > 5000) bad += 1
    console.log(`| ${path} | ${status || 'no answer'} | ${ms} ms | ${note || (ms > 5000 ? 'slow' : 'ok')} |`)
  }
  console.log(`\n${bad === 0 ? 'Every page answered 200 in under 5 seconds.' : `**${bad} page(s) failed or were slow.**`}\n`)

  try {
    const { output } = await call('health')
    console.log(output)
  } catch (err) {
    console.log(`## Delivery\n\n**The delivery queue could not be read: ${err instanceof Error ? err.message : err}**`)
    process.exitCode = 1
  }
}

// ── main ───────────────────────────────────────────────────────────────────

async function main() {
  const [command, ...args] = process.argv.slice(2)
  if (!command || command === 'help' || command === '--help') {
    console.log('commands: brief <agent> | metrics | funnel | opens | emails | orders | voice | health | ads [view] | ads-do <file.json> | shorts [clipId] | shorts-upload <clipId> <file> | shorts-clip <file.json> | shorts-numbers <file.json> | shorts-read [--all] [--dry] | links [view] | links-prospect <file.json> | links-send <file.json> | links-cancel <id> | links-won <file.json> | links-backlinks <view> | post <file.json> | set <id> <status> | show <id> | list | mail-meeting <id> | agents')
    return
  }
  if (command === 'post') return post(args[0])
  if (command === 'ads-do') return post(args[0], 'ads-do')
  if (command === 'shorts-clip' || command === 'shorts-numbers') return post(args[0], command)
  if (command === 'links-prospect' || command === 'links-send' || command === 'links-won') return post(args[0], command)
  if (command === 'shorts-upload') return shortsUpload(args)
  if (command === 'shorts-read') return shortsRead(args)
  if (command === 'health') return health()

  const { output, attachment } = await call(command, args)
  console.log(output)
  if (attachment?.filename && typeof attachment.content === 'string') {
    mkdirSync(OUT_DIR, { recursive: true })
    const file = `${OUT_DIR}/${attachment.filename.replace(/[^\w.-]/g, '_')}`
    writeFileSync(file, attachment.content)
    console.log(`preview: ${file}`)
  }
}

main().catch((err) => {
  console.error(`Error: ${err instanceof Error ? err.message : err}`)
  process.exit(1)
})
