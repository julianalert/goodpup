#!/usr/bin/env node
/**
 * Checks a reel, renders it, and writes what is needed to judge it.
 *
 *   node scripts/render.mjs <id> [--draft]
 *
 * Reads reels/<id>/reel.json and the voice timing, runs the check (scripts/check.mjs:
 * an error stops here), then writes to out/<id>/:
 *   <id>.mp4     the clip, 1080 x 1920, 30 fps, loudness evened out, ready to post
 *   hook.jpg     the first 3 seconds, 5 frames a second: is the first frame a reason to stay?
 *   sheet.jpg    one frame a second with its time: does every second look different?
 *   cover.jpg    the cover picture (the frame at "cover" seconds of reel.json, 0.6 by default)
 *   render.json  length, size, and what the check said
 * --draft renders at half size, fast, to look at the rhythm before the real render.
 *
 * Look at hook.jpg and sheet.jpg every time. A clip that passes the check can still be dull.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { checkReel, load, printReport } from './check.mjs'
import { args, die, ffmpeg, FONT, fullFfmpeg, probe, PUBLIC, readJson, ROOT, writeJson } from './lib.mjs'

const { positional, has } = args()
const id = positional[0]
const draft = has('draft')
const { paths, reel, timing, post } = load(id)
if (reel.id !== id) die(`reel.json says "id": "${reel.id}" but the folder is ${id}`)

const result = checkReel(reel, { timing, post })
printReport(reel, result)
if (result.errors.length) process.exit(1)

// ----- the props Remotion gets -----
const index = readJson(join(PUBLIC, 'sfx', 'index.json'))
const props = {
  ...reel,
  words: timing ? timing.words.map(({ word, start, end }) => ({ word, start, end })) : [],
  sounds: (reel.sounds ?? []).map((s) => (s.name ? { ...s, src: index[s.name].src, onset: index[s.name].onset, gain: index[s.name].gain } : { onset: 0, gain: 1, ...s })),
}
mkdirSync(paths.out, { recursive: true })
const propsFile = join(paths.out, 'props.json')
writeJson(propsFile, props)

// ----- render -----
const raw = join(paths.out, 'raw.mp4')
const base = ['remotion', 'render', 'src/index.ts', 'Reel', raw, `--props=${propsFile}`, '--codec=h264', `--crf=${draft ? 26 : 18}`, '--pixel-format=yuv420p', '--audio-bitrate=192k', '--log=error']
if (draft) base.push('--scale=0.5')
const run = (extra) => spawnSync('npx', [...base, ...extra], { cwd: ROOT, stdio: 'inherit' })
console.log(`\nRendering ${id}${draft ? ' (draft, half size)' : ''}...`)
let done = run([])
if (done.status !== 0) {
  // No browser of Remotion's own could be fetched or started: use the Chrome of the machine.
  const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p))
  if (chrome) {
    console.log(`First try failed: trying again with ${chrome}`)
    done = run([`--browser-executable=${chrome}`, '--chrome-mode=chrome-for-testing'])
  }
}
if (done.status !== 0 || !existsSync(raw)) die('the render failed (see the lines above)')

// ----- loudness: every clip leaves at the same level -----
const final = join(paths.out, `${id}.mp4`)
ffmpeg(['-y', '-loglevel', 'error', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final])

// ----- what to look at -----
const info = probe(final)
const cover = Math.min(Math.max(0, reel.cover ?? 0.6), Math.max(0, info.duration - 0.1))
ffmpeg(['-y', '-loglevel', 'error', '-ss', cover.toFixed(2), '-i', final, '-frames:v', '1', '-q:v', '2', join(paths.out, 'cover.jpg')])
const sheets = []
if (fullFfmpeg()) {
  const stamp = `drawtext=fontfile='${FONT}':text='%{pts\\:hms}':x=10:y=10:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=8`
  const cols = Math.min(8, Math.ceil(info.duration))
  const rows = Math.ceil(Math.ceil(info.duration) / cols)
  ffmpeg(['-y', '-loglevel', 'error', '-i', final, '-vf', `fps=1,scale=270:480,${stamp},tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', join(paths.out, 'sheet.jpg')])
  ffmpeg(['-y', '-loglevel', 'error', '-t', '3', '-i', final, '-vf', `fps=5,scale=324:576,${stamp},tile=5x3:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', join(paths.out, 'hook.jpg')])
  sheets.push('hook.jpg', 'sheet.jpg')
} else {
  console.log('No full ffmpeg here (set FFMPEG_PATH): hook.jpg and sheet.jpg are not written.')
}

const size = statSync(final).size
writeJson(join(paths.out, 'render.json'), {
  id,
  draft,
  duration: Math.round(info.duration * 100) / 100,
  width: info.width,
  height: info.height,
  megabytes: Math.round((size / 1048576) * 10) / 10,
  changes: result.beats.length,
  longestWait: Math.round(Math.max(...result.gaps) * 100) / 100,
  warnings: result.warnings,
})
console.log(`\nDone: out/${id}/${id}.mp4  ${info.duration.toFixed(1)}s  ${info.width}x${info.height}  ${(size / 1048576).toFixed(1)} MB`)
console.log(`Now look at ${sheets.map((s) => `out/${id}/${s}`).join(' and ') || `out/${id}/cover.jpg`} before anything else.`)
if (draft) console.log('This is a draft: render again without --draft before uploading.')
