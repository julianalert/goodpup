import { createServerClient } from '@/lib/supabase'

export async function getAllBreeds() {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('breeds')
    .select(`
      slug, name, group_name, emoji, tags,
      score_overall, score_trainability, score_energy, score_beginner_friendly,
      breed_problems(
        problem:problems(slug, name)
      )
    `)
    .order('name')
  return data ?? []
}

export async function getBreedBySlug(slug: string) {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('breeds')
    .select(`
      *,
      breed_problems(
        frequency, difficulty, timeline_weeks_min, timeline_weeks_max,
        why_this_breed, makes_it_worse, what_fix_requires, common_mistakes,
        age_risk_note, meta_title,
        problem:problems(slug, name, emoji)
      )
    `)
    .eq('slug', slug)
    .single()
  return data
}

export async function getAllProblems() {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('problems')
    .select(
      'slug, name, emoji, description, root_cause, avg_difficulty, avg_timeline_weeks_min, avg_timeline_weeks_max, peak_age'
    )
    .order('name')
  return data ?? []
}

/** Difficulty and frequency of every breed × problem pair (100 breeds × 15 problems). */
export async function getAllBreedProblemStats() {
  const supabase = createServerClient()
  const PAGE = 1000 // PostgREST returns at most 1000 rows per request
  const rows: Array<{ breed_slug: string; problem_slug: string; frequency: string | null; difficulty: number | null }> = []
  for (let from = 0; ; from += PAGE) {
    const { data } = await supabase
      .from('breed_problem_paths')
      .select('breed_slug, problem_slug, frequency, difficulty')
      .order('breed_slug')
      .order('problem_slug')
      .range(from, from + PAGE - 1)
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE) break
  }
  return rows
}

/** Every breed's trainability and beginner ratings, so the breed FAQ can say where one breed stands. */
export async function getBreedScorePool() {
  const supabase = createServerClient()
  const { data } = await supabase.from('breeds').select('score_trainability, score_beginner_friendly')
  const rows = data ?? []
  const numbers = (values: Array<number | null>) => values.filter((v): v is number => typeof v === 'number')
  return {
    trainability: numbers(rows.map((r) => r.score_trainability)),
    beginnerFriendly: numbers(rows.map((r) => r.score_beginner_friendly)),
  }
}

export async function getAllBreedSlugs() {
  const supabase = createServerClient()
  const { data } = await supabase.from('breeds').select('slug')
  return data?.map((b) => b.slug) ?? []
}

export async function getSimilarBreeds(currentSlug: string, groupName: string | null) {
  const supabase = createServerClient()
  let query = supabase
    .from('breeds')
    .select('slug, name, emoji')
    .neq('slug', currentSlug)
    .limit(5)

  if (groupName) {
    query = query.eq('group_name', groupName)
  }

  const { data } = await query
  return data ?? []
}
