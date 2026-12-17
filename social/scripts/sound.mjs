#!/usr/bin/env node
/**
 * Makes one sound for a reel with ElevenLabs: the real sound of the scene (a doorbell,
 * a firework behind a wall, a kibble bag) or an effect the library does not have.
 *
 *   node scripts/sound.mjs <id> <name> <seconds> "<what it sounds like>" [--force]
 *
 * Writes public/work/<id>/<name>.mp3 and prints the line to paste into reel.json's
 * "sounds", with `onset` (silence before the sound really starts) and `gain` (brings
 * its peak to the level of the library), so it lands exactly on its beat.
 * The library itself (pop, whoosh, thud, stamp, tick...) is in public/sfx/index.json.
 *
 * Needs ELEVENLABS_API_KEY. Seconds: 0.5 to 10.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { args, die, ffmpeg, reelPaths } from './lib.mjs'

const { positional, has } = args()
const [id, name, seconds, ...rest] = positional
const prompt = rest.join(' ')
const { work, rel } = reelPaths(id)
if (!/^[a-z0-9][a-z0-9-]*$/.test(name ?? '') || !(Number(seconds) >= 0.5 && Number(seconds) <= 10) || !prompt) die('usage: node scripts/sound.mjs <id> <name> <seconds> "<what it sounds like>"')
const file = join(work, `${name}.mp3`)

if (has('force') || !existsSync(file)) {
  const KEY = process.env.ELEVENLABS_API_KEY
  if (!KEY) die('ELEVENLABS_API_KEY is not set in this environment: use the sounds of public/sfx/ today, and say so in your report')
  const response = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: prompt, duration_seconds: Number(seconds), prompt_influence: 0.6 }),
    signal: AbortSignal.timeout(120_000),
  })
  if (!response.ok) die(`ElevenLabs answered ${response.status}: ${(await response.text()).slice(0, 300)}`)
  writeFileSync(file, Buffer.from(await response.arrayBuffer()))
}

// Decode to raw samples to find the first audible moment and the peak.
const RATE = 44100
const pcm = join(work, `${name}.pcm`)
ffmpeg(['-y', '-loglevel', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 's16le', pcm])
const bytes = readFileSync(pcm)
const samples = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 2))
let peak = 1
for (const s of samples) if (Math.abs(s) > peak) peak = Math.abs(s)
let firstLoud = 0
while (firstLoud < samples.length && Math.abs(samples[firstLoud]) < peak * 0.12) firstLoud++
const onset = Math.max(0, Math.round((firstLoud / RATE - 0.01) * 1000) / 1000)
const gain = Math.round((0.5 / (peak / 32768)) * 100) / 100
console.log(`Sound saved: public/${rel}/${name}.mp3  ${(samples.length / RATE).toFixed(2)}s`)
console.log(`In reel.json: { "src": "${rel}/${name}.mp3", "at": 0, "volume": 0.5, "onset": ${onset}, "gain": ${gain} }`)
