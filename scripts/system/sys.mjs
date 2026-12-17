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
    console.log('commands: brief <agent> | metrics | funnel | opens | emails | orders | voice | health | ads [view] | ads-do <file.json> | shorts [clipId] | shorts-upload <clipId> <file> | shorts-clip <file.json> | shorts-numbers <file.json> | post <file.json> | set <id> <status> | show <id> | list | mail-meeting <id> | agents')
    return
  }
  if (command === 'post') return post(args[0])
  if (command === 'ads-do') return post(args[0], 'ads-do')
  if (command === 'shorts-clip' || command === 'shorts-numbers') return post(args[0], command)
  if (command === 'shorts-upload') return shortsUpload(args)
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
