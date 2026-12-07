/**
 * Ranks the breeds in the breeds table (the data behind /dogs/<breed>) for the
 * "ranked list" posts, so every ranking uses the same, stated formula.
 *
 *   npx tsx --env-file .env.local scripts/blog/breed-scores.ts <ranking> [options]
 *   npx tsx --env-file .env.local scripts/blog/breed-scores.ts --by score_energy --asc
 *   npx tsx --env-file .env.local scripts/blog/breed-scores.ts --breed chow-chow
 *
 * Rankings: laziest, calmest, first-time-owners, easiest-to-train, most-stubborn
 * Options:  --limit 15            how many breeds to print (default 15)
 *           --min-weight 50       only breeds whose top weight is at least this (lb)
 *           --max-weight 40       only breeds whose top weight is at most this (lb)
 *           --by <column> --asc   rank by any numeric column instead of a named ranking
 *           --json                print JSON instead of a Markdown table
 *           --breed <slug>        print everything the breed guide says about one breed
 *                                 (scores, traits, training notes, page text), for breed posts
 *
 * The scores are the 0 to 100 ratings shown on each breed guide (Trainability,
 * Energy level, For beginners, Sociability, Independence) and the trait and drive
 * ratings behind them. They are PawCraft's own ratings of each breed's typical
 * temperament, history and purpose: say so in the post, never call them a study.
 */

type Breed = {
  slug: string
  name: string
  weight_range: string | null
  tags: string[] | null
  score_trainability: number
  score_energy: number
  score_beginner_friendly: number
  score_sociability: number
  score_independence: number
  trait_patience: number
  trait_prey_drive: number
  drive_food: number
  drive_praise: number
  daily_exercise_minutes: number | null
  max_alone_hours: number | null
  apartment_suitable: boolean | null
  good_with_kids: string | null
  good_with_dogs: string | null
} & Record<string, unknown>

const RANKINGS: Record<string, { label: string; formula: string; score: (b: Breed) => number }> = {
  laziest: {
    label: 'Laziest (lowest energy)',
    formula: '100 minus the Energy level score; ties go to the breed that needs less daily exercise',
    score: (b) => 100 - b.score_energy - (b.daily_exercise_minutes ?? 0) / 1000,
  },
  calmest: {
    label: 'Calmest temperament',
    formula: 'average of (100 minus Energy level), Patience and (100 minus Prey drive)',
    score: (b) => (100 - b.score_energy + b.trait_patience + (100 - b.trait_prey_drive)) / 3,
  },
  'first-time-owners': {
    label: 'Best for first-time owners',
    formula: 'the "For beginners" score; ties go to the more trainable breed',
    score: (b) => b.score_beginner_friendly + b.score_trainability / 1000,
  },
  'easiest-to-train': {
    label: 'Easiest to train',
    formula: 'the Trainability score; ties go to the breed more motivated by praise',
    score: (b) => b.score_trainability + b.drive_praise / 1000,
  },
  'most-stubborn': {
    label: 'Most stubborn',
    formula: 'average of Independence and (100 minus Trainability)',
    score: (b) => (b.score_independence + (100 - b.score_trainability)) / 2,
  },
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}

/** "55–75 lbs" → 75 */
function topWeight(range: string | null): number {
  const nums = String(range ?? '').match(/\d+(\.\d+)?/g)
  return nums ? Number(nums[nums.length - 1]) : NaN
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Run with --env-file .env.local (needs the Supabase URL and service key)')

  const named = process.argv.slice(2).find((a) => !a.startsWith('--') && RANKINGS[a])
  const by = arg('by')
  const one = arg('breed')
  if (!named && !by && !one) {
    console.log(`Name a ranking (${Object.keys(RANKINGS).join(', ')}), or pass --by <column> or --breed <slug>.`)
    process.exit(1)
  }

  const res = await fetch(`${url}/rest/v1/breeds?select=*`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`)
  let breeds = (await res.json()) as Breed[]

  if (one) {
    const b = breeds.find((x) => x.slug === one)
    if (!b) throw new Error(`No breed "${one}". Slugs: ${breeds.map((x) => x.slug).sort().join(', ')}`)
    const skip = new Set(['id', 'created_at', 'emoji', 'meta_title', 'meta_description'])
    const text = (v: unknown) =>
      typeof v === 'string' ? v.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : v
    const out: Record<string, unknown> = { link: `/dogs/${b.slug}` }
    for (const [k, v] of Object.entries(b)) if (!skip.has(k) && v !== null) out[k] = text(v)
    console.log(JSON.stringify(out, null, 2))
    return
  }

  const minW = arg('min-weight')
  const maxW = arg('max-weight')
  if (minW) breeds = breeds.filter((b) => topWeight(b.weight_range) >= Number(minW))
  if (maxW) breeds = breeds.filter((b) => topWeight(b.weight_range) <= Number(maxW))

  const ranking = named ? RANKINGS[named] : null
  const asc = process.argv.includes('--asc')
  const score = ranking ? ranking.score : (b: Breed) => Number(b[by!]) * (asc ? -1 : 1)
  const limit = Number(arg('limit') ?? 15)
  const rows = breeds
    .filter((b) => Number.isFinite(score(b)))
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit)
    .map((b, i) => ({
      rank: i + 1,
      name: b.name,
      link: `/dogs/${b.slug}`,
      score: Math.round(Math.abs(score(b))),
      trainability: b.score_trainability,
      energy: b.score_energy,
      beginners: b.score_beginner_friendly,
      independence: b.score_independence,
      patience: b.trait_patience,
      prey_drive: b.trait_prey_drive,
      exercise_min_per_day: b.daily_exercise_minutes,
      max_alone_hours: b.max_alone_hours,
      weight: b.weight_range,
      apartment: b.apartment_suitable,
      kids: b.good_with_kids,
      tags: (b.tags ?? []).join(', '),
    }))

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ ranking: named ?? `by ${by}${asc ? ' (ascending)' : ''}`, formula: ranking?.formula, breeds: rows }, null, 2))
    return
  }

  console.log(`## ${ranking ? ranking.label : `By ${by}${asc ? ' (lowest first)' : ''}`}`)
  if (ranking) console.log(`Score: ${ranking.formula}.`)
  if (minW || maxW) console.log(`Filter: top weight ${minW ? `>= ${minW} lb` : ''}${minW && maxW ? ' and ' : ''}${maxW ? `<= ${maxW} lb` : ''}.`)
  console.log(`${breeds.length} breeds considered.\n`)
  const cols = Object.keys(rows[0] ?? {}) as (keyof (typeof rows)[number])[]
  console.log(`| ${cols.join(' | ')} |`)
  console.log(`|${cols.map(() => '---').join('|')}|`)
  for (const r of rows) console.log(`| ${cols.map((c) => String(r[c] ?? '')).join(' | ')} |`)
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
