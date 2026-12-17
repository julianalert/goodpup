#!/usr/bin/env node
/**
 * Records a reel's voice with ElevenLabs and writes the time of every word.
 *
 *   node scripts/voice.mjs <id> [--force]
 *
 * Reads reels/<id>/voice.json:
 *   { "speed": 1.15, "lines": [ { "id": "hook", "text": "This is your doorbell." }, ... ] }
 * Writes public/work/<id>/voice.mp3 (silence before the first word removed, loudness
 * evened out) and public/work/<id>/voice.timing.json (every line and every word with
 * its start and end, in seconds of the reel). The times are what the reel is cut on:
 * every shot and every element of reel.json lands on one of these words.
 *
 * The same text and speed are not recorded twice (it costs credits): --force redoes it.
 *
 * Needs ELEVENLABS_API_KEY in the environment. The voice itself (which voice speaks,
 * with which model) is the house voice written in rules.json under "voice": neither is
 * a secret, so nothing else has to be set. ELEVENLABS_VOICE_ID and ELEVENLABS_MODEL_ID,
 * when present, win over it.
 */
import { createHash } from 'node:crypto'
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, args, die, ffmpeg, fmt, probe, readJson, reelPaths, writeJson } from './lib.mjs'

const { positional, has } = args()
const { dir, work } = reelPaths(positional[0])
const KEY = process.env.ELEVENLABS_API_KEY
const house = readJson(join(ROOT, 'rules.json')).voice ?? {}
const VOICE = process.env.ELEVENLABS_VOICE_ID || house.id
const MODEL = process.env.ELEVENLABS_MODEL_ID || house.model || 'eleven_multilingual_v2'

const script = readJson(join(dir, 'voice.json'))
const speed = script.speed ?? house.speed ?? 1.15
if (!Array.isArray(script.lines) || !script.lines.length) die('voice.json needs "lines": [{ "id", "text" }]')
if (speed < 1 || speed > 1.2) die('speed must be between 1 and 1.2 (1.15 is the house pace)')
for (const line of script.lines) {
  if (!line.id || !line.text?.trim()) die('every line needs an "id" and a "text"')
  if (/[—–]/.test(line.text)) die(`line "${line.id}" has a dash (— or –): write two sentences instead`)
}

const text = script.lines.map((l) => l.text.trim()).join(' ')
// Dead air loses viewers: no pause in the voice is left longer than this. A line can
// keep a longer one after it on purpose with "hold": 0.6 in voice.json.
const maxPause = script.maxPause ?? house.maxPause ?? 0.3
const holds = script.lines.map((l) => l.hold ?? null)
const take = createHash('sha256').update(JSON.stringify([text, speed, VOICE, MODEL])).digest('hex').slice(0, 16)
const hash = createHash('sha256').update(JSON.stringify([take, maxPause, holds])).digest('hex').slice(0, 16)
const audioFile = join(work, 'voice.mp3')
const timingFile = join(work, 'voice.timing.json')
const raw = join(work, 'voice.raw.mp3')
const rawFile = join(work, 'voice.raw.json')

if (!has('force') && existsSync(audioFile) && existsSync(timingFile) && readJson(timingFile).hash === hash) {
  console.log('Voice already recorded for this exact text and speed (use --force to record it again).')
  report(readJson(timingFile))
  process.exit(0)
}

// The recording is kept as it came, so changing a pause never costs a second take.
let words
if (!has('force') && existsSync(raw) && existsSync(rawFile) && readJson(rawFile).take === take) {
  words = readJson(rawFile).words
  console.log('Same text, speed and voice as the take already here: cutting it again, no new recording.')
} else {
  if (!KEY) die('ELEVENLABS_API_KEY is not set in this environment: no voice today. Say so in your report (the owner adds it to the cloud environment).')
  if (!VOICE) die('rules.json has no "voice.id": the house voice is missing')

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: MODEL, voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.15, speed } }),
    signal: AbortSignal.timeout(120_000),
  })
  if (!response.ok) die(`ElevenLabs answered ${response.status}: ${(await response.text()).slice(0, 300)}`)
  const body = await response.json()
  const alignment = body.alignment
  if (!body.audio_base64 || !alignment?.characters?.length) die('ElevenLabs returned no audio or no timing')

  // Characters to words.
  words = []
  let current = null
  alignment.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      current = null
      return
    }
    if (!current) {
      current = { word: '', start: alignment.character_start_times_seconds[i], end: 0 }
      words.push(current)
    }
    current.word += ch
    current.end = alignment.character_end_times_seconds[i]
  })
  writeFileSync(raw, Buffer.from(body.audio_base64, 'base64'))
  writeJson(rawFile, { take, words })
}

// The text sent is the lines joined by one space, so a running count of words tells
// which line a word belongs to.
const counts = script.lines.map((l) => l.text.trim().split(/\s+/).length)
if (counts.reduce((a, b) => a + b, 0) !== words.length) die(`timing has ${words.length} words but the script has ${counts.reduce((a, b) => a + b, 0)}: record again with --force`)
const lastOfLine = new Map()
counts.reduce((sum, n, index) => (lastOfLine.set(sum + n - 1, holds[index]), sum + n), 0)

// What is kept of the take: everything, minus the silence before the first word and
// the part of every pause that runs over the limit (taken from the middle of the
// pause, so no word is clipped).
const length = probe(raw).duration
const cuts = [{ from: 0, to: Math.max(0, words[0].start - 0.03) }]
for (let i = 0; i < words.length - 1; i++) {
  const allowed = lastOfLine.get(i) ?? maxPause
  const gap = words[i + 1].start - words[i].end
  if (gap > allowed + 0.02) cuts.push({ from: words[i].end + allowed * 0.6, to: words[i + 1].start - allowed * 0.4 })
}
const keep = cuts.map((cut, i) => ({ from: cut.to, to: i + 1 < cuts.length ? cuts[i + 1].from : length })).filter((k) => k.to - k.from > 0.02)
const parts = keep.map((k, i) => `[0:a]atrim=start=${k.from.toFixed(3)}:end=${k.to.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${Math.max(0, k.to - k.from - 0.006).toFixed(3)}:d=0.006[a${i}]`)
const graph = `${parts.join(';')};${keep.map((_, i) => `[a${i}]`).join('')}concat=n=${keep.length}:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11[out]`
ffmpeg(['-y', '-loglevel', 'error', '-i', raw, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-b:a', '160k', audioFile])
/** A time of the take, as a time of the cut voice */
const round = (t) => Math.round((t - cuts.reduce((gone, cut) => gone + Math.max(0, Math.min(t, cut.to) - cut.from), 0)) * 1000) / 1000
const removed = cuts.slice(1).reduce((sum, cut) => sum + cut.to - cut.from, 0)

const lines = []
let cursor = 0
script.lines.forEach((line, index) => {
  const mine = words.slice(cursor, cursor + counts[index])
  mine.forEach((w) => (w.line = line.id))
  lines.push({ id: line.id, text: line.text.trim(), start: round(mine[0].start), end: round(mine[mine.length - 1].end) })
  cursor += counts[index]
})
const timing = {
  hash,
  speed,
  maxPause,
  duration: Math.round(probe(audioFile).duration * 1000) / 1000,
  characters: text.length,
  lines,
  words: words.map((w) => ({ word: w.word, start: Math.max(0, round(w.start)), end: round(w.end), line: w.line })),
}
writeJson(timingFile, timing)
if (cuts.length > 1) console.log(`Pauses cut to ${maxPause}s at most: ${cuts.length - 1} of them, ${removed.toFixed(2)}s of silence removed.`)
report(timing)

function report(t) {
  console.log(`Voice: ${t.duration}s at speed ${t.speed}, ${t.words.length} words, ${t.characters} characters`)
  for (const line of t.lines) {
    console.log(`\n${fmt(line.start)} → ${fmt(line.end)}  [${line.id}] ${line.text}`)
    console.log('   ' + t.words.filter((w) => w.line === line.id).map((w) => `${w.word}@${w.start.toFixed(2)}`).join('  '))
  }
  const rate = t.words.length / t.duration
  const longest = t.words.slice(1).reduce((most, w, i) => Math.max(most, w.start - t.words[i].end), 0)
  console.log(`\nLongest pause: ${longest.toFixed(2)}s.`)
  console.log(`\n${rate.toFixed(1)} words a second.${rate < 2.6 ? ' That is slow for a short clip: tighten the script or raise the speed.' : ''}`)
}
