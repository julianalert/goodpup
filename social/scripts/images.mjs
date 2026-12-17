#!/usr/bin/env node
/**
 * Makes a reel's still pictures with the OpenAI image API.
 *
 *   node scripts/images.mjs <id> [--only <file>] [--force]
 *
 * Reads reels/<id>/images.json:
 *   {
 *     "style": "words added to every prompt: the look of the whole reel",
 *     "images": [
 *       { "file": "01-hall.png", "prompt": "..." },
 *       { "file": "02-hall-night.png", "prompt": "...", "ref": "01-hall.png", "refNote": "Keep the same hallway..." }
 *     ]
 *   }
 * Writes public/work/<id>/<file> (1024 x 1536) and a small <file>.jpg next to it to
 * look at. A picture with a "ref" is made from that earlier picture, so the place or
 * the dog stays the same; a ref is a file of the same reel, or a path inside public/.
 *
 * Needs OPENAI_API_KEY. A picture that is already there is not made again.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { args, die, ffmpeg, PUBLIC, readJson, reelPaths } from './lib.mjs'

const { positional, has, value } = args()
const { dir, work } = reelPaths(positional[0])
const KEY = process.env.OPENAI_API_KEY
if (!KEY) die('OPENAI_API_KEY is not set in this environment')
const QUALITY = process.env.OPENAI_IMAGE_QUALITY || 'medium'
const SIZE = '1024x1536'
const only = value('only')

async function api(endpoint, init) {
  const response = await fetch(`https://api.openai.com/v1${endpoint}`, { ...init, headers: { Authorization: `Bearer ${KEY}`, ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(300_000) })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) die(`OpenAI ${endpoint} answered ${response.status}: ${body?.error?.message ?? 'unknown error'}`)
  return body
}

async function pickModel() {
  if (process.env.OPENAI_IMAGE_MODEL) return process.env.OPENAI_IMAGE_MODEL
  const { data } = await api('/models')
  const candidates = data.filter((m) => /^gpt-image/.test(m.id) && !/mini/.test(m.id)).sort((a, b) => b.created - a.created)
  if (!candidates.length) die('this OpenAI key has no access to a gpt-image model')
  return candidates[0].id
}

const spec = readJson(join(dir, 'images.json'))
if (!Array.isArray(spec.images)) die('images.json needs "images": [{ "file", "prompt" }]')
const model = await pickModel()
console.log(`Model ${model}, ${SIZE}, quality ${QUALITY}`)

for (const image of spec.images) {
  if (only && image.file !== only) continue
  if (!/^[a-z0-9][a-z0-9-_.]*\.png$/.test(image.file ?? '')) die(`"${image.file}": a file name in lower case ending in .png`)
  const target = join(work, image.file)
  if (!has('force') && existsSync(target)) {
    console.log(`kept   ${image.file}`)
    continue
  }
  const prompt = [image.prompt, spec.style].filter(Boolean).join(' ')
  let result
  if (image.ref) {
    const refFile = [join(work, image.ref), join(PUBLIC, image.ref)].find((f) => existsSync(f))
    if (!refFile) die(`"${image.file}": its ref "${image.ref}" does not exist yet (list the ref before it)`)
    const form = new FormData()
    form.set('model', model)
    form.set('size', SIZE)
    form.set('quality', QUALITY)
    form.set('prompt', `${prompt} ${image.refNote ?? spec.refNote ?? 'Keep exactly the same place and the same dog as in the reference picture; this is a new, different picture of them.'}`)
    form.set('image', new Blob([readFileSync(refFile)], { type: 'image/png' }), basename(refFile))
    result = await api('/images/edits', { method: 'POST', body: form })
  } else {
    result = await api('/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, prompt, size: SIZE, quality: QUALITY, n: 1 }) })
  }
  const b64 = result.data?.[0]?.b64_json
  if (!b64) die(`no picture came back for ${image.file}`)
  writeFileSync(target, Buffer.from(b64, 'base64'))
  ffmpeg(['-y', '-loglevel', 'error', '-i', target, '-vf', 'scale=540:-2', '-q:v', '4', `${target}.jpg`], { allowFail: true })
  console.log(`made   ${image.file}  (look at public/work/${positional[0]}/${image.file}.jpg)`)
}
