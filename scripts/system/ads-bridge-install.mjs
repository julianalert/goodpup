#!/usr/bin/env node
// Writes the owner's own copy of the Google Ads bridge script, with its token filled
// in, ready to paste into Google Ads (Tools > Bulk actions > Scripts):
//
//   node scripts/system/ads-bridge-install.mjs
//
// The copy (scripts/system/google-ads-bridge.local.js) is ignored by git: it holds a
// secret. The token is derived from SUPABASE_SERVICE_ROLE_KEY in .env.local, the same
// way the site derives it (lib/system/agent-token.ts), or is ADS_BRIDGE_TOKEN if set.
import { createHmac } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

function fromEnvFile(name) {
  if (!existsSync('.env.local')) return undefined
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match && match[1] === name) return match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  return undefined
}

const read = (name) => (process.env[name] || fromEnvFile(name) || '').trim()
const key = read('SUPABASE_SERVICE_ROLE_KEY')
const token = read('ADS_BRIDGE_TOKEN') || (key ? createHmac('sha256', key).update('pawcraft-ads-bridge-v1').digest('hex') : '')
if (!token) {
  console.error('Error: SUPABASE_SERVICE_ROLE_KEY is not set (and there is no .env.local here). Run this from the repository root, on the owner\'s computer.')
  process.exit(1)
}

const source = 'scripts/system/google-ads-bridge.js'
const target = 'scripts/system/google-ads-bridge.local.js'
const script = readFileSync(source, 'utf8')
if (!script.includes("'PASTE_TOKEN_HERE'")) {
  console.error(`Error: ${source} has no PASTE_TOKEN_HERE placeholder.`)
  process.exit(1)
}
writeFileSync(target, script.replace("'PASTE_TOKEN_HERE'", `'${token}'`))
console.log(`Written: ${target}
Paste its whole content into a new script in Google Ads (Tools > Bulk actions > Scripts > +),
authorize it, click Preview once, then set its frequency to Hourly.
The file holds a secret: do not commit it, do not share it.`)
