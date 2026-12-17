# The short-form pipeline

What the Short Form Producer (`agents/shorts/SKILL.md`) makes its clips with: a voice, pictures, sounds, a recipe, a check that refuses a dull clip, and a Remotion render. It is its own project (own `package.json`), kept out of the site's build.

Everything here runs from this folder:

```
cd social && npm ci
```

## One reel, start to finish

A reel is a folder `reels/<id>/` (id: the date and a word, `2026-12-18-doorbell`) holding four small files. Its heavy files (pictures, clips, voice) go to `public/work/<id>/`, which is never committed.

| Step | Command | Reads | Writes |
|---|---|---|---|
| 1. Voice | `node scripts/voice.mjs <id>` | `reels/<id>/voice.json` | `public/work/<id>/voice.mp3`, `voice.timing.json` (every word with its time). Every pause is cut to 0.3s (`rules.json`, `voice.maxPause`); a line keeps a longer one with `"hold": 0.6`. The take itself is kept, so changing a pause costs nothing |
| 2. Pictures | `node scripts/images.mjs <id> [--only <file>] [--force]` | `reels/<id>/images.json` | `public/work/<id>/<file>.png` and a small `.png.jpg` to look at |
| 3. Clips | the Higgsfield connector (see the skill), then `curl -o public/work/<id>/<name>.mp4 <url>` | | 720p clips of 3 to 6 seconds |
| 3b. Look at a clip | `node scripts/look.mjs public/work/<id>/<name>.mp4 [--fps 4]` | | `<name>.sheet.jpg`: its frames, each with its time, to choose `clipFrom` |
| 4. Sounds | `node scripts/sound.mjs <id> <name> <seconds> "<what it sounds like>"` | | `public/work/<id>/<name>.mp3` and the line to paste in the recipe |
| 5. Recipe | you write `reels/<id>/reel.json`, every time taken from `voice.timing.json` | | |
| 6. Check | `node scripts/check.mjs <id>` | recipe, timing, `post.json` | the beat map, errors, warnings |
| 7. Render | `node scripts/render.mjs <id> [--draft]` | | `out/<id>/<id>.mp4`, `hook.jpg`, `sheet.jpg`, `cover.jpg`, `render.json` |

`reels/2026-12-18-doorbell/` is a complete example: copy its shape, never its content.

Keys, from the environment: `ELEVENLABS_API_KEY` (voice, sounds) and `OPENAI_API_KEY` (pictures). Which voice speaks, and with which model, is in `rules.json` under `voice`: the house voice, the same for every clip. A script that lacks its key says so and stops; nothing else breaks. A full `ffmpeg` on the machine (or `FFMPEG_PATH`) is needed for the sheets.

## What the check refuses

`scripts/check.mjs` reads `rules.json` and stops the render on any of these:

- **Voice**: a silence of more than 0.9s between two words (dead air).
- **Hook**: no `hook` element at 0.0s, a hook over 12 words, a hook not complete within about 2 seconds, no picture at 0.0s, no sound within 0.15s, a voice that starts after 0.3s.
- **Pace**: nothing changes within the first 1.6s; any wait over 3 seconds between two changes, to the last frame. A change is a cut, a punch in, a shake, a new element, or the next step of one. Sounds do not count.
- **Pictures**: a hole with no shot, a missing file, a clip shown longer than it lasts (it would freeze).
- **Text**: a banned word or a dash (— or –) on screen, in the voice or in a caption; text on screen under 0.6s; text under the apps' buttons (outside y 230 to 1430); captions outside y 1150 to 1400.
- **End**: no `cta` held to the last frame.
- **Sound**: a voice without captions; no voice and no music; a sound that does not exist.
- **Post** (`post.json`): an empty caption (TikTok, Instagram, X), more than 5 hashtags on TikTok or Instagram, an X post over 280 characters or with a link, the same caption on TikTok and Instagram.

Warnings are things to look at twice: a wait over 2.5s, a still held over 4.5s, a slow average, a first picture that barely moves, a long goodbye, a soft clip.

It also prints the **beat map**: every change with its time. Read it like a drummer reads a bar.

Passing the check is the floor, not the goal. After every render, open `out/<id>/hook.jpg` (the first 3 seconds, 5 frames a second) and `out/<id>/sheet.jpg` (one frame a second) and judge them as a stranger would.

## The recipe: `reel.json`

Positions are pixels on a 1080 x 1920 canvas, times are seconds of the reel. `src/types.ts` is the exact reference.

```json
{
  "id": "2026-12-18-doorbell",
  "duration": 30.3,
  "cover": 1.6,
  "series": "PawCraft · Dog's-eye view",
  "shots": [],
  "elements": [],
  "captions": { "from": 2.75, "to": 27.1, "y": 1340, "skip": [[9.04, 12.34]] },
  "voice": { "src": "work/<id>/voice.mp3" },
  "music": { "src": "music/neon-pulse-01.mp3", "volume": 0.09 },
  "sounds": [{ "name": "thud", "at": 1.08, "volume": 0.45 }]
}
```

**Shots** are the pictures and clips, full screen, back to back with no hole: `src`, `from`, `to`, and:

| Field | What it does |
|---|---|
| `zoom: [1.04, 1.2]` | slow zoom over the shot; `origin: "50% 30%"` is the point it grows from, `pan` drifts |
| `punch: [8.06]` | the picture jumps 8% closer at that second: a cut without a cut |
| `shake: [6.48]` | an impact |
| `enter` | `"cut"` (default), `"slam"` (lands from close), `"whip"` (slides in blurred), `"flash"` (white flash) |
| `rate`, `clipFrom` | clips: speed, and the second of the clip to start from |
| `sound: 0.6` | clips: keep the clip's own sound at that volume (silent otherwise) |
| `dim: 0.3` | darkens the picture so text reads |
| `grade` | `"night"` (the dusk look), `"warm"`, `"cold"`, `"mono"` |
| `focus: "30% 60%"` | which part stays in frame when the picture is cropped |
| `half: "top"` | half the screen, with another shot as `"bottom"`: a side-by-side |

Pictures are 1024 x 1536 and clips 784 x 1176: both are cropped a little left and right to fill the screen. A point at (px, py) of a 1024 x 1536 picture sits at about (px × 1.25 − 100, py × 1.25) on the canvas before any zoom.

**Elements** land on a word of the voice. All have `type`, `from`, `to`:

| Type | For | Main fields |
|---|---|---|
| `hook` | the first frame | `lines` (`*word*` gets a lime block), `at` per line, `y`, `size`, `kicker`, `look: "block"` |
| `label` | a short line slammed on a picture | `text`, `x`, `y`, `size`, `bg`, `tone`, `rotate` |
| `word` | one huge word for half a second | `text`, `y`, `size`, `bg`, `rotate` |
| `stamp` | a rubber stamp ("On duty", "Myth") | `text`, `x`, `y`, `size`, `tone`, `rotate` |
| `tag` | a pin on something in the picture | `x`, `y`, `text`, `sub`, `side`, `tone` |
| `ring` | a pulsing circle around something | `x`, `y`, `size`, `label`, `tone` |
| `waves` | rings spreading from a point (a sound, a smell) | `x`, `y`, `tone`, `every` or `at`, `maxR` |
| `arrow` | an arrow that draws itself | `x1`, `y1`, `x2`, `y2`, `tone`, `bend` |
| `spot` | everything dark except a circle | `x`, `y`, `r`, `dim` |
| `flash` | a flash of colour over the frame | `tone` |
| `meter` | a gauge moving between two percentages | `label`, `fromPct`, `toPct`, `at`, `dur`, `note`, `y`, `rising: "bad"` |
| `counter` | a number that counts | `x`, `y`, `fromN`, `toN`, `at`, `dur`, `suffix`, `label`, `steps` |
| `bars` | two or three bars to compare | `y`, `title`, `items: [{ label, value, pct, tone }]`, `at` |
| `headline` | big lines, one after the other | `lines` (`*word*` is coloured), `at`, `y`, `size` |
| `chips` | steps lit one by one | `y`, `items`, `at` |
| `list` | a card with rows landing one by one | `y`, `title`, `kicker`, `rows: [{ text, mark }]`, `at` |
| `cta` | the last beat | `y`, `text`, `sub` |

Tones: `lime`, `coral`, `amber`, `cyan`, `pink`, `lilac`, `green`, `white`, `ink`, `night`.

**Captions** show the voice two or three words at a time, the current word in lime. Hide them (`skip`) wherever on-screen text already carries the line: two texts saying the same thing fight each other.

**Sounds**: `name` is one of `public/sfx/index.json` (`pop`, `whoosh`, `thud`, `stamp`, `tick`); `src` is a file made with `sound.mjs` (paste its `onset` and `gain`). Music beds are in `public/music/`: `neon-pulse-01`, `bright-pluck-01`, `cosy-playful-01`, `pov-light-01`, `warm-hopeful-01`. New beds and effects are added by the owner, not by a run.

## Adding to the engine

`src/elements.tsx` holds the elements, `src/Reel.tsx` the pictures, captions and sound, `src/types.ts` the recipe's shape, `scripts/check.mjs` the rules. A new element belongs in all of `types.ts`, `elements.tsx` and, if it shows text, `textsOf` in `check.mjs`. The pipeline's code changes like the site's: through the owner, not during a daily run.

`npm run studio` opens Remotion's preview on a computer.
