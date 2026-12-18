#!/usr/bin/env node
// Draws an agent's portrait for the dashboard (app/system/_components/portraits/<slug>.webp)
// with OpenAI's image model, in the same cartoon style as the others.
//
//   node scripts/system/portrait.mjs <slug>                    one of the agents below, again
//   node scripts/system/portrait.mjs <slug> "<who> Background colour: soft … #RRGGBB."
//
// Needs OPENAI_API_KEY in .env.local. A new agent also needs its line in
// app/system/_components/avatars.tsx. Each run draws a different face: look at the
// result before committing it.
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const STYLE = `Fun cartoon character avatar of a fictional person, head and shoulders, facing the viewer, centred. Style of a modern 2D animated series: slightly oversized head, big expressive eyes, simplified rounded features, bold clean shapes, bright flat colours with simple cel shading, thin dark outline, lively and likeable expression. No text, no logo. The head fills about 60% of the height, with space above the hair. Background: one plain flat colour filling the whole square image edge to edge, no frame, no circle, no vignette, no shadow on the background.`

const PEOPLE = {
  'chief-of-staff': 'A woman in her forties, calm and composed, dark brown chin-length bob, navy blazer over a white top, small gold earrings. Background colour: soft teal #CFE3E2.',
  cmo: 'A man in his thirties, energetic wide smile, short curly black hair, warm brown skin, mustard yellow crew-neck sweater. Background colour: soft warm yellow #FBE7C2.',
  cto: 'A woman in her thirties, focused half smile, black hair in a high bun, East Asian, rectangular dark glasses, grey hoodie. Background colour: soft blue-grey #D5DCE6.',
  seo: 'A man in his fifties, experienced and kind, short grey hair and a trimmed grey beard, light skin, dark green shirt with an open collar. Background colour: soft green #DCEBCF.',
  cro: 'A woman in her late twenties, sharp attentive look, long red hair in a ponytail, freckles, light skin, white shirt under a coral cardigan. Background colour: soft coral pink #F6D5CE.',
  sea: 'A man in his forties, confident relaxed smile, shaved head, dark brown skin, short black beard with a little grey, light blue oxford shirt with the top button open. Background colour: soft apricot orange #F8CFA6.',
  shorts: 'A man in his early twenties, big excited grin, messy dark brown hair under a backwards cap, light olive skin, wireless earbuds, oversized lime green hoodie. Background colour: soft mint green #D3F0D0.',
  links: 'A woman in her forties, warm open smile, shoulder-length wavy auburn hair with a few grey strands, light skin, tortoiseshell glasses pushed up on her head, denim shirt over a cream t-shirt. Background colour: soft sky blue #CFE4F5.',
  researcher: 'A man in his thirties, curious thoughtful smile, wavy dark blond hair, light stubble, round thin glasses, plum turtleneck. Background colour: soft lavender #E2D8F0.',
}

const [slug, described] = process.argv.slice(2)
const who = described ?? PEOPLE[slug]
if (!slug || !/^[a-z0-9-]+$/.test(slug) || !who) {
  console.error(`Usage: node scripts/system/portrait.mjs <slug> ["<description>"]\nKnown: ${Object.keys(PEOPLE).join(', ')}`)
  process.exit(1)
}

const key = readFileSync('.env.local', 'utf8').match(/^\s*OPENAI_API_KEY\s*=\s*["']?([^"'\s]+)/m)?.[1]
if (!key) {
  console.error('OPENAI_API_KEY is missing from .env.local')
  process.exit(1)
}

const response = await fetch('https://api.openai.com/v1/images/generations', {
  method: 'POST',
  headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
  body: JSON.stringify({ model: 'gpt-image-2', prompt: `${STYLE}\n\n${who}`, size: '1024x1024', quality: 'medium', n: 1 }),
})
const json = await response.json()
if (!response.ok) {
  console.error(`OpenAI answered ${response.status}: ${json.error?.message ?? 'no message'}`)
  process.exit(1)
}

// A little tighter than the drawing, then small: the largest display is 72px
const file = `app/system/_components/portraits/${slug}.webp`
await sharp(Buffer.from(json.data[0].b64_json, 'base64'))
  .extract({ left: 82, top: 20, width: 860, height: 860 })
  .resize(192, 192)
  .webp({ quality: 84 })
  .toFile(file)
console.log(`Written: ${file}`)
