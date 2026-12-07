/**
 * Generates one photo per breed with the OpenAI Images API and saves it to
 * public/images/breeds/<slug>.webp. Breeds that already have a photo are skipped.
 *
 * Each photo also gets a 1200×630 JPEG at public/images/breeds/og/<slug>.jpg, the
 * image of link previews (og:image). Any photo missing one gets it on every run,
 * without calling the API.
 *
 * At the end it rewrites lib/breed-images.json (the slugs that have a photo).
 * The /dogs cards and the breed page hero read that list, so a breed without
 * a photo keeps the plain look instead of showing a broken image.
 *
 * Usage:
 *   npm run generate:breed-images
 *   npm run generate:breed-images -- --limit 3                 (first 3 missing ones)
 *   npm run generate:breed-images -- --breed australian-shepherd
 *   npm run generate:breed-images -- --breed beagle --force    (redo one)
 *   npm run generate:breed-images -- --dry-run
 *
 * Needs OPENAI_API_KEY in .env.local.
 * Model: --model <id>, or OPENAI_IMAGE_MODEL, default gpt-image-2.
 * Quality: --quality low|medium|high (default high).
 */

import { mkdir, readdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { createClient } from '@supabase/supabase-js'

// ── Config ────────────────────────────────────────────────────────────────

const OUT_DIR = path.join(process.cwd(), 'public/images/breeds')
const SHARE_DIR = path.join(OUT_DIR, 'og')
const MANIFEST = path.join(process.cwd(), 'lib/breed-images.json')
const SIZE = '1536x1024' // landscape 3:2 — fits the cards as is, and the hero once cropped
const CONCURRENCY = 3
const MAX_RETRIES = 3

// ── Args ──────────────────────────────────────────────────────────────────

const argv = process.argv.slice(2)
function arg(name: string): string | undefined {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 ? argv[i + 1] : undefined
}
const flag = (name: string) => argv.includes(`--${name}`)

const MODEL = arg('model') ?? process.env.OPENAI_IMAGE_MODEL ?? 'gpt-image-2'
const QUALITY = arg('quality') ?? 'high'
const ONLY_BREED = arg('breed')
const LIMIT = arg('limit') ? Number(arg('limit')) : Infinity
const FORCE = flag('force')
const DRY_RUN = flag('dry-run')

const OPENAI_API_KEY = process.env.OPENAI_API_KEY

// ── Prompt ────────────────────────────────────────────────────────────────

function promptFor(breedName: string): string {
  return [
    `Photorealistic editorial photograph of one adult ${breedName} dog.`,
    `It must be unmistakably the ${breedName} breed: breed-standard build, size, head shape, ears, tail, coat length and texture, in the most typical colouring for the breed.`,
    'Setting: outdoors on grass at the edge of a park or meadow, background softly out of focus with muted greens and warm earth tones.',
    'Light: soft late-afternoon natural light, warm and calm.',
    'Composition: wide landscape frame. The dog sits or stands calmly, looking toward the camera, placed slightly right of centre, seen from head to front paws with its head in the upper half of the frame.',
    'The left third of the frame is plain, out-of-focus background with nothing in it.',
    'Eye-level shot, 85mm lens, shallow depth of field, natural colours, no heavy filter.',
    'Only the one dog. No people, no other animals, no leash, no toys, no text, no logo, no watermark, no border.',
  ].join(' ')
}

// ── Helpers ───────────────────────────────────────────────────────────────

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function exists(file: string) {
  try {
    await access(file)
    return true
  } catch {
    return false
  }
}

async function listImageModels(): Promise<string[]> {
  const res = await fetch('https://api.openai.com/v1/models', {
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
  })
  if (!res.ok) throw new Error(`Listing models failed: ${res.status} ${await res.text()}`)
  const body = (await res.json()) as { data: Array<{ id: string }> }
  return body.data.map((m) => m.id).filter((id) => id.includes('image')).sort()
}

async function generateImage(prompt: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1 }),
    })

    if (res.ok) {
      const body = (await res.json()) as { data: Array<{ b64_json?: string; url?: string }> }
      const item = body.data?.[0]
      if (item?.b64_json) return Buffer.from(item.b64_json, 'base64')
      if (item?.url) return Buffer.from(await (await fetch(item.url)).arrayBuffer())
      throw new Error('The response had no image')
    }

    const text = await res.text()
    const retryable = res.status === 429 || res.status >= 500
    if (!retryable || attempt >= MAX_RETRIES) {
      throw new Error(`${res.status} ${text.slice(0, 500)}`)
    }
    const wait = res.status === 429 ? 30_000 * attempt : 5_000 * attempt
    console.log(`    ↻ ${res.status}, retrying in ${wait / 1000}s`)
    await sleep(wait)
  }
}

/**
 * The link-preview version of a photo: 1200×630 (the og:image ratio), cut from the
 * top so the head stays in (the photos put it in the upper half), as a JPEG.
 */
async function writeShareImage(slug: string) {
  await mkdir(SHARE_DIR, { recursive: true })
  await sharp(path.join(OUT_DIR, `${slug}.webp`))
    .resize(1200, 630, { fit: 'cover', position: 'top' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(SHARE_DIR, `${slug}.jpg`))
}

async function photoSlugs(): Promise<string[]> {
  const files = (await exists(OUT_DIR)) ? await readdir(OUT_DIR) : []
  return files
    .filter((f) => f.endsWith('.webp'))
    .map((f) => f.replace(/\.webp$/, ''))
    .sort()
}

/** Adds the share image of any photo that lacks one, then rewrites the manifest. */
async function finish() {
  const slugs = await photoSlugs()

  let made = 0
  for (const slug of slugs) {
    if (!(await exists(path.join(SHARE_DIR, `${slug}.jpg`)))) {
      await writeShareImage(slug)
      made++
    }
  }
  if (made) console.log(`\n${made} share images made in public/images/breeds/og/`)

  await writeFile(MANIFEST, JSON.stringify(slugs, null, 2) + '\n')
  console.log(`\nlib/breed-images.json: ${slugs.length} breeds with a photo`)
}

// ── Main ──────────────────────────────────────────────────────────────────

async function main() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  const { data: breeds, error } = await supabase.from('breeds').select('slug, name').order('name')
  if (error || !breeds) throw new Error(`Loading breeds failed: ${error?.message}`)

  await mkdir(OUT_DIR, { recursive: true })

  let todo = breeds.filter(
    (b) => !ONLY_BREED || b.slug === ONLY_BREED || b.name.toLowerCase() === ONLY_BREED.toLowerCase()
  )
  if (ONLY_BREED && todo.length === 0) throw new Error(`No breed matches "${ONLY_BREED}"`)

  if (!FORCE) {
    const missing = []
    for (const b of todo) {
      if (!(await exists(path.join(OUT_DIR, `${b.slug}.webp`)))) missing.push(b)
    }
    todo = missing
  }
  todo = todo.slice(0, LIMIT)

  console.log(`${breeds.length} breeds, ${todo.length} to generate (model ${MODEL}, ${QUALITY}, ${SIZE})`)
  if (todo.length === 0) return finish()

  if (DRY_RUN) {
    for (const b of todo) console.log(`  · ${b.name}`)
    console.log(`\nPrompt for ${todo[0].name}:\n${promptFor(todo[0].name)}`)
    return
  }

  if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is missing from .env.local')

  const models = await listImageModels()
  if (!models.includes(MODEL)) {
    throw new Error(
      `Model "${MODEL}" is not available on this key. Image models it can use: ${models.join(', ') || 'none'}.\n` +
        'Pick one with --model <id>.'
    )
  }

  const failed: string[] = []
  let done = 0
  const queue = [...todo]

  async function worker() {
    for (let b = queue.shift(); b; b = queue.shift()) {
      const started = Date.now()
      try {
        const png = await generateImage(promptFor(b.name))
        await sharp(png)
          .resize({ width: 1536, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(path.join(OUT_DIR, `${b.slug}.webp`))
        await writeShareImage(b.slug) // also replaces it when --force redoes a photo
        done++
        console.log(`  ✓ ${b.name} (${Math.round((Date.now() - started) / 1000)}s) [${done}/${todo.length}]`)
      } catch (err) {
        failed.push(b.name)
        console.log(`  ✗ ${b.name}: ${(err as Error).message}`)
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker))
  await finish()

  if (failed.length) {
    console.log(`\n${failed.length} failed: ${failed.join(', ')} — run the script again to retry them.`)
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
