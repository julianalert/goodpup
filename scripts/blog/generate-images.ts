/**
 * Generates a blog post's pictures with the OpenAI Images API, from the prompts
 * in the post's front matter (`hero` and `images`). Each one is saved as a
 * 1200×800 WebP at the path its `src` names (public/blog/<slug>/…). Pictures
 * that already exist are skipped.
 *
 * Usage:
 *   npx tsx --env-file .env.local scripts/blog/generate-images.ts <slug>
 *   … <slug> --only hero.webp,stop-and-stand.webp   (just these files)
 *   … <slug> --force                                 (redo even if they exist)
 *   … <slug> --dry-run                               (print the full prompts)
 *
 * Needs OPENAI_API_KEY (in .env.local or the environment).
 * Model: --model <id>, or OPENAI_IMAGE_MODEL, default gpt-image-2. Quality: --quality (default high).
 *
 * Front matter shape (see content/blog/README.md):
 *   hero:   { src: /blog/<slug>/hero.webp, alt: …, prompt: …, style: photo }
 *   images: [{ src: /blog/<slug>/x.webp, alt: …, prompt: …, style: illustration }]
 * `style` picks the house style added to the prompt: hero defaults to photo,
 * the others to illustration.
 */

import { readFile, mkdir, access } from 'node:fs/promises'
import path from 'node:path'
import matter from 'gray-matter'
import sharp from 'sharp'

const SIZE = '1536x1024'
const OUT_WIDTH = 1200
const OUT_HEIGHT = 800
const MAX_RETRIES = 3

const STYLES: Record<string, string> = {
  photo: [
    'Photorealistic editorial photograph, as if taken by a professional pet photographer for a magazine.',
    'Soft natural daylight, warm natural colours, shallow depth of field, eye-level camera, real home or outdoor setting.',
    'Dogs must look anatomically correct with the right number of legs, natural eyes and realistic fur.',
    'Wide landscape 3:2 framing with the subject well inside the frame.',
    'No text, no letters, no logos, no watermark, no border.',
  ].join(' '),
  illustration: [
    'Clean modern flat vector illustration in a calm editorial style, like an infographic in a premium magazine.',
    'Palette: soft cream background (#F9F7F3), deep green (#1A6B4A), sage green (#4A9B6F), pale green (#E8F4EE), warm amber accents (#C4850A), charcoal (#1C1C1A) for thin outlines.',
    'Simple rounded shapes, friendly characters, correct dog anatomy, generous empty space, no gradients-heavy 3D look.',
    'Wide landscape 3:2 framing.',
    'Only include text if the prompt quotes it: then use exactly those words, in English, spelled correctly, in a clean sans-serif. Otherwise no text at all. No watermark, no logo, no border.',
  ].join(' '),
}

const argv = process.argv.slice(2)
const arg = (name: string) => {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 ? argv[i + 1] : undefined
}
const flag = (name: string) => argv.includes(`--${name}`)
const slug = argv.find((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'))

const MODEL = arg('model') ?? process.env.OPENAI_IMAGE_MODEL ?? 'gpt-image-2'
const QUALITY = arg('quality') ?? 'high'
const ONLY = arg('only')?.split(',').map((s) => s.trim())
const FORCE = flag('force')
const DRY_RUN = flag('dry-run')
const KEY = process.env.OPENAI_API_KEY

interface Spec {
  src: string
  alt: string
  prompt: string
  style?: string
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const exists = (f: string) => access(f).then(() => true, () => false)

async function generate(prompt: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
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
    if (!(res.status === 429 || res.status >= 500) || attempt >= MAX_RETRIES) {
      throw new Error(`${res.status} ${text.slice(0, 500)}`)
    }
    const wait = res.status === 429 ? 30_000 * attempt : 5_000 * attempt
    console.log(`    ↻ ${res.status}, retrying in ${wait / 1000}s`)
    await sleep(wait)
  }
}

async function main() {
  if (!slug) throw new Error('Usage: generate-images.ts <slug> [--only a.webp,b.webp] [--force] [--dry-run]')
  const file = path.join(process.cwd(), 'content/blog/posts', `${slug}.md`)
  const { data } = matter(await readFile(file, 'utf8'))

  const specs: Spec[] = [
    ...(data.hero ? [{ style: 'photo', ...data.hero }] : []),
    ...((data.images ?? []) as Spec[]).map((s) => ({ style: 'illustration', ...s })),
  ]
  let todo = specs.filter((s) => !ONLY || ONLY.includes(path.basename(s.src)))
  for (const s of todo) {
    if (!s.src?.startsWith(`/blog/${slug}/`) || !s.src.endsWith('.webp')) {
      throw new Error(`${s.src}: an image src must be /blog/${slug}/<name>.webp`)
    }
    if (!s.prompt) throw new Error(`${s.src}: no prompt`)
    if (!STYLES[s.style ?? '']) throw new Error(`${s.src}: style must be one of ${Object.keys(STYLES).join(', ')}`)
  }
  if (!FORCE) {
    const missing: Spec[] = []
    for (const s of todo) if (!(await exists(path.join(process.cwd(), 'public', s.src)))) missing.push(s)
    todo = missing
  }

  console.log(`${slug}: ${specs.length} images in the post, ${todo.length} to generate (model ${MODEL}, ${QUALITY})`)
  if (todo.length === 0) return

  if (DRY_RUN) {
    for (const s of todo) console.log(`\n· ${s.src}\n${s.prompt}\n${STYLES[s.style!]}`)
    return
  }
  if (!KEY) throw new Error('OPENAI_API_KEY is missing (add it to .env.local)')

  await mkdir(path.join(process.cwd(), 'public/blog', slug), { recursive: true })

  const failed: string[] = []
  await Promise.all(
    todo.map(async (s) => {
      const started = Date.now()
      try {
        const png = await generate(`${s.prompt}\n\n${STYLES[s.style!]}`)
        await sharp(png)
          .resize({ width: OUT_WIDTH, height: OUT_HEIGHT, fit: 'cover' })
          .webp({ quality: 80 })
          .toFile(path.join(process.cwd(), 'public', s.src))
        console.log(`  ✓ ${s.src} (${Math.round((Date.now() - started) / 1000)}s)`)
      } catch (err) {
        failed.push(s.src)
        console.log(`  ✗ ${s.src}: ${(err as Error).message}`)
      }
    })
  )
  if (failed.length) {
    console.log(`\n${failed.length} failed: ${failed.join(', ')}. Run the same command again to retry them.`)
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
