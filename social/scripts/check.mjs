#!/usr/bin/env node
/**
 * Refuses a reel that would lose its viewer, before anything is rendered.
 *
 *   node scripts/check.mjs <id>
 *
 * It reads reels/<id>/reel.json (and the voice timing, and post.json if there is one)
 * and checks what the owner asked for in every clip:
 *   - the hook is complete at frame 0, in picture, text and sound;
 *   - something changes on screen every 2 to 3 seconds, to the last second;
 *   - no hole in the pictures, no frozen clip, no text under the apps' buttons;
 *   - none of the words PawCraft never says.
 * It prints the beat map (every change, second by second) so the rhythm can be read
 * at a glance. An error stops the render; a warning is a thing to look at twice.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { args, fmt, isVideo, probe, PUBLIC, readJson, reelPaths, ROOT } from './lib.mjs'

const RULES = readJson(join(ROOT, 'rules.json'))
const SAFE = { top: 230, bottom: 1490, left: 64, right: 1016 }
const TEXT_KEYS = ['text', 'sub', 'label', 'note', 'title', 'kicker', 'prefix', 'suffix']

/** Every piece of text an element shows. */
export function textsOf(el) {
  const out = []
  for (const k of TEXT_KEYS) if (typeof el[k] === 'string') out.push(el[k])
  for (const line of el.lines ?? []) out.push(line)
  for (const item of el.items ?? []) out.push(typeof item === 'string' ? item : `${item.label} ${item.value}`)
  for (const row of el.rows ?? []) out.push(row.text)
  return out.map((t) => t.replace(/\*/g, ''))
}

export function wordsBanned(text) {
  const found = []
  const lower = text.toLowerCase()
  for (const phrase of RULES.banned) if (lower.includes(phrase)) found.push(phrase)
  for (const word of RULES.bannedWords) if (new RegExp(`\\b${word}\\b`, 'i').test(text)) found.push(word)
  if (/[—–]/.test(text)) found.push('a dash (— or –)')
  return found
}

/** Every moment the picture changes. Sounds do not count: the eye has to get something. */
export function beatsOf(reel) {
  const beats = []
  for (const shot of reel.shots ?? []) {
    beats.push({ t: shot.from, what: `cut to ${shot.src.split('/').pop()}${isVideo(shot.src) ? ' (clip)' : ''}` })
    for (const t of shot.punch ?? []) beats.push({ t, what: 'punch in' })
    for (const t of shot.shake ?? []) beats.push({ t, what: 'shake' })
  }
  for (const el of reel.elements ?? []) {
    const name = `${el.type}${textsOf(el)[0] ? ` "${textsOf(el)[0].slice(0, 28)}"` : ''}`
    beats.push({ t: el.from, what: name })
    const times = Array.isArray(el.at) ? el.at : typeof el.at === 'number' ? [el.at] : []
    for (const t of times) if (t > el.from + 0.15) beats.push({ t, what: `${el.type} next step` })
  }
  beats.sort((a, b) => a.t - b.t)
  // Changes closer than 0.15 s read as one.
  const merged = []
  for (const b of beats) {
    const last = merged[merged.length - 1]
    if (last && b.t - last.t < 0.15) last.what += ` + ${b.what}`
    else merged.push({ ...b })
  }
  return merged
}

export function checkReel(reel, { timing = null, post = null } = {}) {
  const errors = []
  const warnings = []
  const E = (m) => errors.push(m)
  const Wn = (m) => warnings.push(m)
  const D = reel.duration
  const shots = reel.shots ?? []
  const elements = reel.elements ?? []
  const sounds = reel.sounds ?? []
  if (!(D > 0)) return { errors: ['reel.json needs a "duration" in seconds'], warnings, beats: [] }

  // ----- length -----
  if (D < RULES.duration.min || D > RULES.duration.max) E(`the reel is ${D}s: keep it between ${RULES.duration.min} and ${RULES.duration.max}s`)
  else if (D < RULES.duration.warnMin || D > RULES.duration.warnMax) Wn(`the reel is ${D}s: most of ours should sit between ${RULES.duration.warnMin} and ${RULES.duration.warnMax}s`)

  // ----- the hook: picture, text and sound at frame 0 -----
  const hook = elements.find((el) => el.type === 'hook' && el.from === 0)
  if (!hook) E('no hook at 0.0s: the first element must be a "hook" with "from": 0, readable at the very first frame')
  else {
    if ((hook.at?.[0] ?? 0) > 0) E('the first line of the hook must be on screen at 0.0s (its "at" starts above 0)')
    const count = textsOf(hook).join(' ').split(/\s+/).filter(Boolean).length - (hook.kicker ? hook.kicker.split(/\s+/).length : 0)
    if (count > RULES.hook.maxWords) E(`the hook is ${count} words: ${RULES.hook.maxWords} at most, read in one glance`)
    if (count < 2) E('the hook needs at least two words')
    const lastLine = Math.max(0, ...(hook.at ?? [0]))
    if (lastLine > 2.2) E(`the hook's last line lands at ${lastLine}s: the whole hook must be on screen within about 2 seconds`)
  }
  const first = shots.filter((s) => s.from === 0)
  if (!first.length) E('no picture at 0.0s: a shot must start at 0')
  else if (!first.some((s) => isVideo(s.src)) && !first.some((s) => (s.punch ?? []).some((t) => t <= 1.2) || s.enter === 'slam' || (s.zoom && Math.abs(s.zoom[1] - s.zoom[0]) >= 0.12))) {
    Wn('the first picture is a still that barely moves: open on a clip, or give it a strong zoom, a slam or a punch in the first second')
  }
  const firstSound = Math.min(...sounds.map((s) => s.at), ...first.filter((s) => s.sound).map(() => 0), Infinity)
  if (firstSound > RULES.hook.soundBy) E(`no sound at the first frame: put a sound (a hit, a whoosh, the real sound of the scene) at 0.0s. The first one is at ${firstSound === Infinity ? 'never' : firstSound + 's'}`)
  if (reel.voice) {
    if (!timing) E('the reel has a voice but no voice timing: run scripts/voice.mjs first')
    else {
      if (timing.words[0].start > RULES.hook.voiceStartsBy) E(`the voice starts at ${timing.words[0].start}s: it must start with the first frame`)
      if (timing.duration > D + 0.05) E(`the voice lasts ${timing.duration}s but the reel ${D}s: the last words are cut`)
      if (D - timing.words[timing.words.length - 1].end > 3.5) Wn(`nothing is said for the last ${(D - timing.words[timing.words.length - 1].end).toFixed(1)}s: end on the voice, or shorten the reel`)
      if (!reel.captions) E('a voice without captions: most people watch with the sound off, so add "captions"')
      // Dead air: the owner flagged a 0.8s pause in the first clip. voice.mjs cuts every pause to rules.voice.maxPause.
      const limit = (timing.maxPause ?? RULES.voice?.maxPause ?? 0.3) + 0.6
      timing.words.slice(1).forEach((word, i) => {
        const gap = word.start - timing.words[i].end
        if (gap > limit) E(`the voice stops for ${gap.toFixed(2)}s after "${timing.words[i].word}" (${timing.words[i].end}s): dead air. Run scripts/voice.mjs again (it cuts pauses), or shorten the "hold" of that line`)
      })
      if (timing.maxPause === undefined) Wn('this voice was recorded before pauses were cut: run scripts/voice.mjs again so no pause runs over 0.3s')
    }
  } else if (!reel.music) E('no voice and no music: a silent clip is skipped')
  if (!reel.music) Wn('no music bed')

  // ----- pace -----
  const beats = beatsOf(reel)
  const second = beats.find((b) => b.t > 0.15)
  if (!second || second.t > RULES.pace.firstChangeBy) E(`nothing changes before ${second ? second.t + 's' : 'the end'}: the first change must come within ${RULES.pace.firstChangeBy}s`)
  const gaps = []
  beats.forEach((b, i) => {
    const next = beats[i + 1]?.t ?? D
    const gap = next - b.t
    gaps.push(gap)
    if (gap > RULES.pace.maxGap) E(`nothing changes from ${b.t.toFixed(2)}s to ${next.toFixed(2)}s (${gap.toFixed(1)}s): add a cut, a punch or an element on a word in between`)
    else if (gap > RULES.pace.warnGap) Wn(`${gap.toFixed(1)}s without a change after ${b.t.toFixed(2)}s`)
  })
  const average = D / Math.max(1, beats.length)
  if (average > 2.2) Wn(`a change every ${average.toFixed(1)}s on average: aim for one every 1.5 to 2s`)

  // ----- pictures -----
  const full = shots.filter((s) => !s.half).map((s) => [s.from, s.to])
  for (const half of ['top', 'bottom']) {
    for (const s of shots.filter((x) => x.half === half)) {
      const other = shots.find((x) => x.half && x.half !== half && x.from < s.to && x.to > s.from)
      if (!other) E(`the ${half} half at ${s.from}s has no other half next to it`)
      else if (half === 'top') full.push([Math.max(s.from, other.from), Math.min(s.to, other.to)])
    }
  }
  full.sort((a, b) => a[0] - b[0])
  let covered = 0
  for (const [from, to] of full) {
    if (from > covered + 0.05) E(`no picture from ${covered.toFixed(2)}s to ${from.toFixed(2)}s`)
    covered = Math.max(covered, to)
  }
  if (covered < D - 0.05) E(`no picture from ${covered.toFixed(2)}s to the end (${D}s)`)
  for (const s of shots) {
    if (!(s.to > s.from)) E(`shot ${s.src}: "to" must be after "from"`)
    const file = join(PUBLIC, s.src)
    if (!existsSync(file)) {
      E(`shot ${s.src}: the file is not in public/`)
      continue
    }
    const length = s.to - s.from
    if (isVideo(s.src)) {
      const info = probe(file)
      const available = (info.duration - (s.clipFrom ?? 0)) / (s.rate ?? 1)
      if (info.duration && length > available + 0.1) E(`shot ${s.src}: shown for ${length.toFixed(1)}s but the clip only gives ${available.toFixed(1)}s, so it would freeze (shorten the shot, lower "rate", or cut to another picture)`)
      if (info.height && info.height < 1200) Wn(`shot ${s.src}: only ${info.width}x${info.height}, it will look soft`)
    } else if (length > 4.5 && !(s.punch ?? []).length && !(s.shake ?? []).length) {
      Wn(`shot ${s.src}: a still held ${length.toFixed(1)}s with no punch in`)
    }
  }
  if (D > 15 && new Set(shots.map((s) => s.src)).size < 4) Wn('fewer than 4 different pictures: the eye gets bored')

  // ----- text -----
  const spoken = timing ? timing.lines.map((l) => l.text) : []
  for (const el of elements) {
    if (!(el.to > el.from)) E(`${el.type} at ${el.from}s: "to" must be after "from"`)
    if (el.to > D + 0.05) E(`${el.type} at ${el.from}s ends after the reel`)
    const texts = textsOf(el)
    for (const t of texts) for (const bad of wordsBanned(t)) E(`on screen at ${el.from}s: "${t}" uses ${bad}`)
    const count = texts.join(' ').split(/\s+/).filter(Boolean).length
    const shown = el.to - el.from
    if (count && shown < (el.type === 'word' ? 0.35 : 0.6)) E(`${el.type} at ${el.from}s is on screen ${shown.toFixed(2)}s: too short to read`)
    if (count && count / shown > 5.5) Wn(`${el.type} at ${el.from}s: ${count} words in ${shown.toFixed(1)}s is a lot to read`)
    if (typeof el.y === 'number' && (el.y < SAFE.top || el.y > SAFE.bottom - 60)) E(`${el.type} at ${el.from}s: y ${el.y} is under the apps' own buttons (stay between ${SAFE.top} and ${SAFE.bottom - 60})`)
    if (['tag', 'ring', 'stamp', 'counter', 'label'].includes(el.type) && typeof el.x === 'number' && (el.x < SAFE.left || el.x > SAFE.right)) E(`${el.type} at ${el.from}s: x ${el.x} is off the safe width (${SAFE.left} to ${SAFE.right})`)
    const cap = reel.captions
    if (cap && count && typeof el.y === 'number' && el.type !== 'cta' && el.y > 1180 && el.y < 1480) {
      const hidden = (cap.skip ?? []).some(([a, b]) => a <= el.from && b >= Math.min(el.to, cap.to))
      if (el.from < cap.to && el.to > cap.from && !hidden) Wn(`${el.type} at ${el.from}s sits where the captions are: move it up, or add its time to captions.skip`)
    }
  }
  for (const line of spoken) for (const bad of wordsBanned(line)) E(`the voice says "${line}": it uses ${bad}`)
  if (reel.captions) {
    const y = reel.captions.y ?? 1340
    if (y < 1150 || y > 1400) E(`captions at y ${y}: keep them between 1150 and 1400 (above the apps' caption and buttons)`)
  }

  // ----- the end -----
  const cta = elements.filter((el) => el.type === 'cta').pop()
  if (!cta) E('no "cta" element: the last beat tells the viewer what to do (send it, save it, follow for the next one)')
  else {
    if (cta.to < D - 0.1) E('the "cta" must stay to the last frame')
    if (cta.to - cta.from > 4.5) Wn(`the last beat lasts ${(cta.to - cta.from).toFixed(1)}s: viewers leave on a long goodbye, keep it under 4s`)
  }

  // ----- sounds -----
  const index = existsSync(join(PUBLIC, 'sfx', 'index.json')) ? readJson(join(PUBLIC, 'sfx', 'index.json')) : {}
  for (const s of sounds) {
    if (s.name && !index[s.name]) E(`sound "${s.name}" is not in public/sfx/index.json (${Object.keys(index).join(', ')})`)
    if (s.src && !existsSync(join(PUBLIC, s.src))) E(`sound ${s.src}: the file is not in public/`)
    if (!s.name && !s.src) E(`a sound at ${s.at}s has neither "name" nor "src"`)
  }
  const cuts = shots.filter((s) => s.from > 0).length
  if (sounds.length < cuts) Wn(`${cuts} cuts but only ${sounds.length} sounds: a cut lands harder with a sound under it`)
  for (const media of [reel.voice, reel.music]) if (media && !existsSync(join(PUBLIC, media.src))) E(`${media.src}: the file is not in public/`)

  // ----- the post -----
  if (post) {
    const c = post.captions ?? {}
    for (const key of ['tiktok', 'instagram', 'x']) {
      if (!c[key]?.trim()) E(`post.json: captions.${key} is empty`)
      else for (const bad of wordsBanned(c[key])) E(`post.json: captions.${key} uses ${bad}`)
    }
    for (const key of ['tiktok', 'instagram']) if ((c[key]?.match(/#\w+/g) ?? []).length > 5) E(`post.json: captions.${key} has more than 5 hashtags`)
    if ((c.x ?? '').length > 280) E(`post.json: the X caption is ${c.x.length} characters (280 at most)`)
    if (/https?:\/\//.test(c.x ?? '')) E('post.json: no link in the X post (put it in a reply)')
    if (c.tiktok && c.tiktok === c.instagram) E('post.json: TikTok and Instagram have the same caption: write one for each')
    if (hook && post.hook?.text && post.hook.text.replace(/\*/g, '').toLowerCase() !== hook.lines.join(' ').replace(/\*/g, '').toLowerCase()) Wn('post.json: hook.text is not the hook shown in the reel')
  }

  return { errors, warnings, beats, gaps }
}

export function printReport(reel, result) {
  const D = reel.duration
  console.log(`\nBeat map of ${reel.id} (${D}s): every change on screen`)
  result.beats.forEach((b, i) => {
    const gap = (result.beats[i + 1]?.t ?? D) - b.t
    const flag = gap > RULES.pace.maxGap ? '  <-- TOO LONG' : gap > RULES.pace.warnGap ? '  <-- slow' : ''
    console.log(`${fmt(b.t)}  ${b.what}${flag ? `   [then ${gap.toFixed(1)}s]${flag}` : ''}`)
  })
  console.log(`${fmt(D)}  end`)
  console.log(`\n${result.beats.length} changes in ${D}s: one every ${(D / Math.max(1, result.beats.length)).toFixed(1)}s, longest wait ${Math.max(...(result.gaps ?? [0])).toFixed(1)}s`)
  for (const w of result.warnings) console.log(`Warning: ${w}`)
  for (const e of result.errors) console.log(`ERROR: ${e}`)
  console.log(result.errors.length ? `\n${result.errors.length} error(s): the reel is not rendered until they are gone.` : `\nNo error${result.warnings.length ? `, ${result.warnings.length} warning(s) to look at` : ''}.`)
}

export function load(id) {
  const paths = reelPaths(id)
  const reel = readJson(join(paths.dir, 'reel.json'))
  const timingFile = join(paths.work, 'voice.timing.json')
  const postFile = join(paths.dir, 'post.json')
  return { paths, reel, timing: existsSync(timingFile) ? readJson(timingFile) : null, post: existsSync(postFile) ? readJson(postFile) : null }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { positional } = args()
  const { reel, timing, post } = load(positional[0])
  const result = checkReel(reel, { timing, post })
  printReport(reel, result)
  process.exit(result.errors.length ? 1 : 0)
}
