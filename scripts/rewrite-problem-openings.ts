/**
 * Rewrites the "why this breed" paragraph of every behavior problem on a breed page so the
 * 15 sections stop opening on the same breed-history sentence ("Pugs were bred as…").
 * The breed's origin is told once, in the Overview tab; each problem section should open on
 * the problem itself. Facts and length stay the same.
 *
 * Two steps, so nothing reaches the database unseen:
 *
 * 1. Propose (one API call per breed, no database write). Saves the current and the new text
 *    side by side in <out>/<breed>.json: that file is also the backup.
 *      npx tsx --env-file .env.local scripts/rewrite-problem-openings.ts --out <dir> --breed pug --breed beagle
 *      npx tsx --env-file .env.local scripts/rewrite-problem-openings.ts --out <dir> --all
 *
 * 2. Apply the saved proposals. A row is only updated if its text in the database is still
 *    exactly the one the proposal was made from.
 *      npx tsx --env-file .env.local scripts/rewrite-problem-openings.ts --out <dir> --apply
 *
 * Undo with --restore: puts the saved original text back.
 */

import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const MODEL = 'claude-sonnet-5-5'
const MAX_TOKENS = 32000 // thinking + 15 paragraphs: a Border Collie run used ~15k
const CONCURRENCY = 4
const OPENINGS_SHOWN = 12 // per problem: openings already used on other breed pages
// Removing the history sentences makes paragraphs shorter (Sonnet often cuts 25–30 %),
// so allow more room below than above.
const MAX_SHRINK = 0.4
const MAX_GROWTH = 0.25

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const anthropic = new Anthropic({ maxRetries: 2 })

interface Section {
  id: string
  problem_slug: string
  problem_name: string
  old: string
  new: string
}

interface Proposal {
  breed_slug: string
  breed_name: string
  model: string
  created_at: string
  sections: Section[]
}

// ── Arguments ──────────────────────────────────────────────────────────────

function parseArgs() {
  const args = process.argv.slice(2)
  const breeds: string[] = []
  let out = ''
  let mode: 'propose' | 'apply' | 'restore' = 'propose'
  let all = false
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--breed') breeds.push(args[++i])
    else if (a === '--out') out = args[++i]
    else if (a === '--all') all = true
    else if (a === '--apply') mode = 'apply'
    else if (a === '--restore') mode = 'restore'
    else throw new Error(`Unknown argument: ${a}`)
  }
  if (!out) throw new Error('--out <dir> is required (where proposals and backups are saved)')
  if (mode === 'propose' && !all && breeds.length === 0) throw new Error('Name breeds with --breed <slug>, or pass --all')
  return { breeds, out, mode, all }
}

// ── Reading ────────────────────────────────────────────────────────────────

function plainText(html: string | null, maxWords: number) {
  const text = (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  const words = text.split(' ')
  return words.length > maxWords ? words.slice(0, maxWords).join(' ') + ' …' : text
}

async function loadBreed(slug: string) {
  const { data, error } = await supabase
    .from('breeds')
    .select('slug, name, overview_content, breed_problems(id, why_this_breed, problem:problems(slug, name))')
    .eq('slug', slug)
    .single()
  if (error || !data) throw new Error(`${slug}: ${error?.message ?? 'not found'}`)
  const rows = (data.breed_problems as unknown as { id: string; why_this_breed: string | null; problem: { slug: string; name: string } }[])
    .filter((r) => r.why_this_breed)
    .sort((a, b) => a.problem.slug.localeCompare(b.problem.slug))
  return {
    slug: data.slug as string,
    name: data.name as string,
    overview: plainText(data.overview_content as string | null, 350),
    rows,
  }
}

async function allBreedSlugs() {
  const { data, error } = await supabase.from('breeds').select('slug').order('slug')
  if (error) throw error
  return (data ?? []).map((b) => b.slug as string)
}

// ── Prompt ─────────────────────────────────────────────────────────────────

const SYSTEM = `You edit a dog-training website. Each breed has one page. Its "Behavior Problems" tab has 15 sections, one per problem, and each opens with a paragraph explaining why this breed is prone to that problem.

The trouble: read top to bottom, almost every paragraph starts by retelling the breed's history ("Pugs were bred as companions for Chinese emperors…", "Border Collies were developed to herd sheep…"). The breed's origin is already told once in the page's Overview tab, so the reader sees the same opening 15 times.

Your job is to rewrite these 15 paragraphs so each one opens on the problem itself, as it shows up in this breed.

Rules:
- The first sentence of each paragraph says what the problem looks like in this breed, or names its direct cause (a trait, a drive, the anatomy, a typical owner habit). Never open on the breed's origin, history or original job.
- Keep the breed's working background only where it really explains the problem, as a short clause later in the paragraph that names the trait ("their herding drive", "a scent hound's nose"), not a retelling of where and when the breed was developed. Across the 15 paragraphs, mention the breed's history or original purpose in at most 3.
- Vary how the paragraphs begin: no two may start with the same three words, and at most 3 may start with the breed's name.
- Keep every fact, claim and nuance of the original paragraph that is not breed history. Add no new facts, numbers or advice.
- Keep each paragraph about the same length as the original (within 15 %), as one paragraph of plain prose: no lists, no headings, no markdown.
- Explain why the problem happens; don't add training steps or how-to instructions (other parts of the section cover the fix).
- Plain, warm, specific American English, the same voice as the original. Use the breed's name naturally; don't stuff it in.`

function firstWords(text: string, n = 3) {
  return text.trim().toLowerCase().split(/\s+/).slice(0, n).join(' ').replace(/[^a-z' ]/g, '')
}

function firstSentence(text: string) {
  return text.trim().split(/(?<=[.!?:])\s/)[0].split(/\s+/).slice(0, 12).join(' ')
}

// Openings the rewrites of other breeds already use, by problem: shown to the model so 100
// breeds don't converge on a new shared opening ("Destructive chewing in a …").
async function usedOpenings(out: string) {
  const byProblem = new Map<string, string[]>()
  for (const file of (await readdir(out)).filter((f) => f.endsWith('.json'))) {
    const proposal = JSON.parse(await readFile(join(out, file), 'utf8')) as Proposal
    for (const s of proposal.sections) {
      const list = byProblem.get(s.problem_slug) ?? []
      list.push(firstSentence(s.new.replaceAll(proposal.breed_name, 'X')))
      byProblem.set(s.problem_slug, list)
    }
  }
  return byProblem
}

function buildPrompt(breed: Awaited<ReturnType<typeof loadBreed>>, used: Map<string, string[]>) {
  const sections = breed.rows
    .map((r) => {
      const all = used.get(r.problem.slug) ?? []
      const taken = all.slice(-OPENINGS_SHOWN)
      // First words other breeds already start this problem with more than once: off limits.
      const counts = new Map<string, number>()
      for (const t of all) counts.set(firstWords(t), (counts.get(firstWords(t)) ?? 0) + 1)
      const banned = [...counts].filter(([, n]) => n >= 2).map(([w]) => `"${w}"`)
      const avoid =
        (taken.length
          ? `\n<openings_used_on_other_breed_pages>\n${taken.map((t) => `- ${t} …`).join('\n')}\n</openings_used_on_other_breed_pages>`
          : '') + (banned.length ? `\n<banned_first_words>${banned.join(', ')}</banned_first_words>` : '')
      return `<section problem_slug="${r.problem.slug}" problem="${r.problem.name}" words="${r.why_this_breed!.split(/\s+/).length}">\n${r.why_this_breed}${avoid}\n</section>`
    })
    .join('\n\n')
  return `Breed: ${breed.name}

What the Overview tab already says about the breed (for context only; don't copy it):
<overview>
${breed.overview}
</overview>

The ${breed.rows.length} paragraphs to rewrite:
${sections}

Where a section lists openings already used on other breed pages (X stands for that breed), start this breed's paragraph differently from all of them: not the same first words, not the same sentence pattern. Where a section lists banned first words, the paragraph must not begin with those words (for example, if "ankle nipping in" is banned, don't write "Ankle nipping in a Corgi…"). Before answering, check the first three words of each paragraph against its lists.

Return every paragraph, rewritten, with its problem_slug.`
}

function schemaFor(slugs: string[]) {
  return {
    type: 'object',
    properties: {
      sections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            problem_slug: { type: 'string', enum: slugs },
            why_this_breed: { type: 'string' },
          },
          required: ['problem_slug', 'why_this_breed'],
          additionalProperties: false,
        },
      },
    },
    required: ['sections'],
    additionalProperties: false,
  }
}

// ── Propose ────────────────────────────────────────────────────────────────

async function propose(slug: string, out: string, used: Map<string, string[]>) {
  // The saved file is the backup of the original text: never overwrite it, or a run made
  // after --apply would save the rewritten text as the "original".
  const file = join(out, `${slug}.json`)
  if (await readFile(file).then(() => true, () => false)) {
    console.log(`· ${slug}: already proposed in ${file}, skipped`)
    return
  }
  const breed = await loadBreed(slug)
  if (breed.rows.length === 0) throw new Error(`${slug}: no problem paragraphs`)
  const slugs = breed.rows.map((r) => r.problem.slug)

  // Server-side fallback: if the model declines, the API re-runs the request on
  // Anthropic's recommended fallback model inside the same call. This SDK version
  // doesn't type the field yet, so it is passed through as-is.
  const params = {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: schemaFor(slugs) } },
    messages: [{ role: 'user', content: buildPrompt(breed, used) }],
  } as unknown as Anthropic.Beta.Messages.MessageCreateParamsStreaming
  const startedAt = Date.now()
  const message = await anthropic.beta.messages.stream(params).finalMessage()

  if (message.stop_reason === 'refusal') throw new Error(`${slug}: the model declined`)
  if (message.stop_reason === 'max_tokens') throw new Error(`${slug}: answer cut off at max_tokens`)
  const text = message.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')
  const parsed = JSON.parse(text) as { sections: { problem_slug: string; why_this_breed: string }[] }
  const byProblem = new Map(parsed.sections.map((s) => [s.problem_slug, s.why_this_breed.trim()]))

  const sections: Section[] = breed.rows.map((r) => {
    const rewritten = byProblem.get(r.problem.slug)
    if (!rewritten) throw new Error(`${slug}: no rewrite for ${r.problem.slug}`)
    const before = r.why_this_breed!.split(/\s+/).length
    const after = rewritten.split(/\s+/).length
    if (after < before * (1 - MAX_SHRINK) || after > before * (1 + MAX_GROWTH)) {
      throw new Error(`${slug}/${r.problem.slug}: length changed too much (${before} → ${after} words)`)
    }
    return { id: r.id, problem_slug: r.problem.slug, problem_name: r.problem.name, old: r.why_this_breed!, new: rewritten }
  })

  const proposal: Proposal = {
    breed_slug: breed.slug,
    breed_name: breed.name,
    model: message.model,
    created_at: new Date().toISOString(),
    sections,
  }
  await writeFile(file, JSON.stringify(proposal, null, 2) + '\n')
  console.log(
    `✓ ${slug}: ${sections.length} paragraphs in ${Math.round((Date.now() - startedAt) / 1000)} s ` +
      `(${message.usage.input_tokens} in / ${message.usage.output_tokens} out, served by ${message.model})`
  )
}

// ── Apply / restore ────────────────────────────────────────────────────────

async function applyAll(out: string, direction: 'apply' | 'restore') {
  const files = (await readdir(out)).filter((f) => f.endsWith('.json')).sort()
  let updated = 0
  let skipped = 0
  for (const file of files) {
    const proposal = JSON.parse(await readFile(join(out, file), 'utf8')) as Proposal
    for (const s of proposal.sections) {
      const [expected, next] = direction === 'apply' ? [s.old, s.new] : [s.new, s.old]
      const { data, error } = await supabase.from('breed_problems').update({ why_this_breed: next }).eq('id', s.id).eq('why_this_breed', expected).select('id')
      if (error) throw new Error(`${proposal.breed_slug}/${s.problem_slug}: ${error.message}`)
      if (data && data.length === 1) updated++
      else {
        skipped++
        console.warn(`  skipped ${proposal.breed_slug}/${s.problem_slug}: text in the database is not the one expected`)
      }
    }
    console.log(`✓ ${proposal.breed_slug}`)
  }
  console.log(`${direction === 'apply' ? 'Applied' : 'Restored'} ${updated} paragraphs, skipped ${skipped}.`)
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Supabase env vars missing')
  const { breeds, out, mode, all } = parseArgs()
  if (mode !== 'propose') return applyAll(out, mode)

  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY missing')
  await mkdir(out, { recursive: true })
  const slugs = all ? await allBreedSlugs() : breeds
  const failed: string[] = []
  const queue = [...slugs]
  const worker = async () => {
    for (let slug = queue.shift(); slug; slug = queue.shift()) {
      try {
        await propose(slug, out, await usedOpenings(out))
      } catch (err) {
        failed.push(slug)
        console.error(`✗ ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  if (failed.length) {
    console.error(`\n${failed.length} failed: ${failed.join(' ')}`)
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
