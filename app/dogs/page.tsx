import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllBreeds, getAllProblems, getAllBreedProblemStats } from '@/lib/supabase-dogs'
import BreedGrid from './_components/BreedGrid'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'

export const revalidate = 86400

const DESCRIPTION =
  "Every breed has different instincts, drives, and problem patterns. Find yours and understand exactly what you're working with. 100 breeds, 15 behavior problems, breed by breed."

export const metadata: Metadata = {
  title: 'Dog Training by Breed',
  description: DESCRIPTION,
  openGraph: {
    title: 'Dog Training by Breed',
    description: DESCRIPTION,
    url: '/dogs',
    type: 'website',
  },
  twitter: {
    title: 'Dog Training by Breed',
    description: DESCRIPTION,
  },
  alternates: {
    canonical: '/dogs',
  },
}

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Dog Training Guides by Breed', item: `${SITE_URL}/dogs` },
  ],
}

const FREQUENCY_RANK: Record<string, number> = { 'very-common': 0, common: 1, occasional: 2, rare: 3 }
const BREEDS_SHOWN = 5

interface Problem {
  slug: string
  name: string
  emoji: string | null
  description: string | null
  root_cause: string | null
  avg_difficulty: number | null
  avg_timeline_weeks_min: number | null
  avg_timeline_weeks_max: number | null
  peak_age: string | null
}

interface BreedStat {
  slug: string
  name: string
  frequency: string | null
  difficulty: number | null
}

function BreedLinks({ stats, problemSlug }: { stats: BreedStat[]; problemSlug: string }) {
  return (
    <div className="breed-strip">
      {stats.map((b) => (
        <Link key={b.slug} href={`/dogs/${b.slug}#${problemSlug}`} className="breed-strip-link">
          {b.name} · {b.difficulty ?? '?'}/10
        </Link>
      ))}
    </div>
  )
}

// What used to be /dogs/problems/<problem>: each problem is a section of this page, and
// the breed-specific detail lives in that breed's own page (/dogs/<breed>#<problem>).
function ProblemOverview({ problem, stats, breedCount }: { problem: Problem; stats: BreedStat[]; breedCount: number }) {
  const byDifficulty = [...stats].sort(
    (a, b) =>
      (b.difficulty ?? 0) - (a.difficulty ?? 0) ||
      (FREQUENCY_RANK[a.frequency ?? ''] ?? 9) - (FREQUENCY_RANK[b.frequency ?? ''] ?? 9)
  )
  const hardest = byDifficulty.slice(0, BREEDS_SHOWN)
  const easiest = byDifficulty.slice(-BREEDS_SHOWN).reverse()
  const veryCommon = stats.filter((b) => b.frequency === 'very-common').length

  return (
    <article id={problem.slug} className="bp-section">
      <div className="bp-title">
        <span className="bp-emoji" aria-hidden="true">{problem.emoji ?? '🐾'}</span>
        <h3>{problem.name}</h3>
      </div>
      <div className="bp-chips">
        {problem.avg_difficulty != null && <span className="bp-chip">Average difficulty {problem.avg_difficulty}/10</span>}
        {problem.avg_timeline_weeks_min != null && problem.avg_timeline_weeks_max != null && (
          <span className="bp-chip">
            {problem.avg_timeline_weeks_min}–{problem.avg_timeline_weeks_max} weeks on average
          </span>
        )}
        {problem.peak_age && <span className="bp-chip">Peaks: {problem.peak_age}</span>}
      </div>
      {problem.description && <p>{problem.description}</p>}
      {problem.root_cause && (
        <p>
          <strong>Root cause:</strong> {problem.root_cause}.{' '}
          {veryCommon > 0 && `Very common in ${veryCommon} of the ${breedCount} breeds we cover.`}
        </p>
      )}
      {hardest.length > 0 && (
        <>
          <h4>Hardest breeds to fix it in</h4>
          <BreedLinks stats={hardest} problemSlug={problem.slug} />
        </>
      )}
      {easiest.length > 0 && (
        <>
          <h4>Easiest breeds to fix it in</h4>
          <BreedLinks stats={easiest} problemSlug={problem.slug} />
        </>
      )}
    </article>
  )
}

export default async function DogsPage() {
  const [breeds, problems, stats] = await Promise.all([getAllBreeds(), getAllProblems(), getAllBreedProblemStats()])

  const breedName = new Map(breeds.map((b) => [b.slug as string, b.name as string]))
  const statsByProblem = new Map<string, BreedStat[]>()
  for (const row of stats) {
    const name = breedName.get(row.breed_slug)
    if (!name) continue
    const list = statsByProblem.get(row.problem_slug) ?? []
    list.push({ slug: row.breed_slug, name, frequency: row.frequency, difficulty: row.difficulty })
    statsByProblem.set(row.problem_slug, list)
  }

  return (
    <div className="dogs-container">
      <JsonLd data={breadcrumbSchema} />
      <div className="breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        Dog Training Guides by Breed
      </div>

      <div className="page-header">
        <span className="section-label">Dogs library</span>
        <h1>
          Dog training guides, <em>built by breed.</em>
        </h1>
        <p>
          Every breed has different instincts, drives, and problem patterns. Find yours and
          understand exactly what you&apos;re working with.
        </p>
        <div className="header-stats">
          <div className="header-stat">
            <span className="stat-num-lg">{breeds.length || 50}</span>
            <span className="stat-label-sm">breeds covered</span>
          </div>
          <div className="header-stat">
            <span className="stat-num-lg">{problems.length || 15}</span>
            <span className="stat-label-sm">problem types</span>
          </div>
          <div className="header-stat">
            <span className="stat-num-lg">{(breeds.length || 50) * (problems.length || 15)}</span>
            <span className="stat-label-sm">breed × problem guides</span>
          </div>
        </div>
      </div>

      {/* @ts-expect-error – Supabase returns untyped data; shape matches component props */}
      <BreedGrid breeds={breeds} />

      <section id="problems" className="clusters-section">
        <span className="section-label">Browse by problem</span>
        <h2>
          What&apos;s your dog <em>struggling with?</em>
        </h2>
        <p className="lead">Every problem plays out differently depending on the breed.</p>
        <nav className="problem-cluster-grid" aria-label="Behavior problems">
          {problems.map((p) => (
            <a key={p.slug} href={`#${p.slug}`} className="cluster-card">
              <span className="cluster-icon">{p.emoji ?? '🐾'}</span>
              <div className="cluster-name">{p.name}</div>
              <div className="cluster-count">{breeds.length || 50} breed guides</div>
            </a>
          ))}
        </nav>
        <div className="problem-overviews">
          {(problems as Problem[]).map((p) => (
            <ProblemOverview
              key={p.slug}
              problem={p}
              stats={statsByProblem.get(p.slug) ?? []}
              breedCount={breeds.length}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
