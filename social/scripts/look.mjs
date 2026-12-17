#!/usr/bin/env node
/**
 * Lets you see a clip without playing it: one picture of its frames, each stamped
 * with its time. Used on every generated clip before it goes into a reel, to check
 * what is in the picture and to choose where the shot starts ("clipFrom").
 *
 *   node scripts/look.mjs <file.mp4> [--fps 4]
 *       Writes <file>.sheet.jpg next to the clip. Default: about 24 frames over the
 *       whole clip; --fps 4 gives four frames a second (for a 3-second hook clip).
 *
 * Run it from the social/ folder. Needs a full ffmpeg (the system's, or FFMPEG_PATH).
 *
 * Throw a clip away if it shows a prong, choke or shock collar, a frightened dog, a
 * child's face, a logo, letters, or a hand or a paw with the wrong number of anything.
 */
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { args, die, ffmpeg, FONT, fullFfmpeg, probe } from './lib.mjs'

const { positional, value } = args()
const file = positional[0] && resolve(positional[0])
if (!file || !existsSync(file)) die('usage: node scripts/look.mjs <file.mp4> [--fps 4]')
if (!fullFfmpeg()) die('no full ffmpeg on this machine (set FFMPEG_PATH): the sheet needs it')

const { duration, width, height } = probe(file)
if (!duration) die(`cannot read ${file} as a video`)

const asked = Number(value('fps'))
const fps = asked > 0 ? Math.min(asked, 12) : Math.min(24 / duration, 4)
const count = Math.max(1, Math.round(duration * fps))
const cols = Math.min(6, count)
const rows = Math.ceil(count / cols)
const out = file.replace(/\.[^.]+$/, '') + '.sheet.jpg'
const stamp = `drawtext=fontfile='${FONT}':text='%{pts\\:hms}':x=10:y=10:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.75:boxborderw=8`
ffmpeg(['-y', '-loglevel', 'error', '-i', file, '-vf', `fps=${fps.toFixed(3)},scale=-2:420,${stamp},tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', out])

console.log(`Frames: ${out}   (${duration.toFixed(1)}s, ${width}x${height}, ${count} frames)`)
if (Math.min(width / 1080, height / 1920) < 0.6) console.log('Note: small once cropped to 9:16; it will look soft.')
