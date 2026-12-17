// Shared by the pipeline's scripts.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const PUBLIC = join(ROOT, 'public')
export const FONT = join(ROOT, 'scripts', 'fonts', 'Montserrat-Bold.ttf')

export function die(message) {
  console.error(`Error: ${message}`)
  process.exit(1)
}

export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
export const writeJson = (file, value) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
}

/** The reel's id, and where its files live. */
export function reelPaths(id) {
  if (!id || !/^[a-z0-9][a-z0-9-_]{1,60}$/.test(id)) die('give a reel id: lower-case letters, digits and dashes, e.g. 2026-12-18-doorbell')
  const dir = join(ROOT, 'reels', id)
  if (!existsSync(dir)) die(`reels/${id}/ does not exist`)
  const work = join(PUBLIC, 'work', id)
  mkdirSync(work, { recursive: true })
  return { dir, work, out: join(ROOT, 'out', id), rel: `work/${id}` }
}

export const args = () => {
  const list = process.argv.slice(2)
  const flags = new Set(list.filter((a) => a.startsWith('--')))
  const value = (name) => {
    const i = list.indexOf(`--${name}`)
    return i >= 0 ? list[i + 1] : undefined
  }
  const valued = new Set(list.filter((a, i) => i > 0 && list[i - 1].startsWith('--') && !a.startsWith('--') && ['--only', '--at', '--fps'].includes(list[i - 1])))
  return { positional: list.filter((a) => !a.startsWith('--') && !valued.has(a)), has: (name) => flags.has(`--${name}`), value }
}

let full
/** A full ffmpeg (the system's, or FFMPEG_PATH). Sheets with time stamps need it. */
export function fullFfmpeg() {
  if (full !== undefined) return full
  for (const candidate of [process.env.FFMPEG_PATH, 'ffmpeg'].filter(Boolean)) {
    if (spawnSync(candidate, ['-version'], { encoding: 'utf8' }).status === 0) return (full = candidate)
  }
  return (full = null)
}

/** Runs ffmpeg: the full one when there is one, else the small one that ships with Remotion. */
export function ffmpeg(argv, { allowFail = false } = {}) {
  const bin = fullFfmpeg()
  const result = bin
    ? spawnSync(bin, ['-hide_banner', ...argv], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    : spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', ...argv], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (result.status !== 0 && !allowFail) die(`ffmpeg failed: ${(result.stderr || '').trim().split('\n').slice(-3).join(' | ')}`)
  return result
}

/** Length and size of a picture or clip, read from ffmpeg's own description of it. */
export function probe(file) {
  const text = ffmpeg(['-i', file], { allowFail: true }).stderr || ''
  const d = text.match(/Duration: (\d+):(\d+):(\d+\.\d+)/)
  const v = text.match(/Video: .*? (\d{2,5})x(\d{2,5})/)
  return {
    duration: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : 0,
    width: v ? Number(v[1]) : 0,
    height: v ? Number(v[2]) : 0,
    hasAudio: /Audio:/.test(text),
  }
}

export const isVideo = (src) => /\.(mp4|mov|webm|m4v)$/i.test(src)
export const fmt = (seconds) => seconds.toFixed(2).padStart(6)
