import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getBreedBySlug, getAllBreedSlugs, getSimilarBreeds, getBreedScorePool } from '@/lib/supabase-dogs'
import { buildBreedFaq, breedFaqSchema, type BreedFaqItem } from '@/lib/breed-faq'
import {
  breedImageSrc,
  breedShareImageSrc,
  BREED_IMAGE_WIDTH,
  BREED_IMAGE_HEIGHT,
} from '@/lib/breed-images'
import { sanitizeMetaText, sanitizeMetaTitle } from '@/lib/metadata'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'
import BreedTabs from './_components/BreedTabs'

export const revalidate = 86400

export async function generateStaticParams() {
  const slugs = await getAllBreedSlugs()
  return slugs.map((slug) => ({ breed: slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ breed: string }>
}): Promise<Metadata> {
  const { breed: slug } = await params
  const breed = await getBreedBySlug(slug)
  if (!breed) return {}
  const title = sanitizeMetaTitle(breed.meta_title, `${breed.name} Training Guide`)
  const description =
    sanitizeMetaText(breed.meta_description) ??
    `Training guide for the ${breed.name}: temperament, behavior problems, daily life and what actually works for this breed.`
  // A page's openGraph/twitter replace the site-wide ones instead of merging with
  // them, so the preview image has to be set here, or the link shows none at all.
  const shareImage = breedShareImageSrc(slug)
  const image = shareImage
    ? { url: shareImage, width: 1200, height: 630, alt: `An adult ${breed.name}` }
    : { url: '/opengraph-image.png', width: 1200, height: 630, alt: 'PawCraft — Personalized Dog Training Plans' }
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/dogs/${slug}`,
      siteName: 'PawCraft',
      type: 'article',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
    alternates: { canonical: `/dogs/${slug}` },
  }
}

interface BreedProblem {
  frequency: string | null
  difficulty: number | null
  timeline_weeks_min: number | null
  timeline_weeks_max: number | null
  why_this_breed: string | null
  makes_it_worse: string | null
  what_fix_requires: string[] | null
  common_mistakes: Array<{ title: string; description: string }> | null
  age_risk_note: string | null
  meta_title: string | null
  problem: { slug: string; name: string; emoji: string | null } | null
}

type ProblemWithInfo = BreedProblem & { problem: NonNullable<BreedProblem['problem']> }

const FREQUENCY_RANK: Record<string, number> = { 'very-common': 0, common: 1, occasional: 2, rare: 3 }

function frequencyLabel(f: string | null): string {
  if (!f) return 'Unknown'
  return f.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

function frequencyBadge(f: string | null): string {
  return f === 'very-common' ? 'badge-high' : 'badge-common-amber'
}

function paragraphs(text: string | null) {
  return (text ?? '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => <p key={i}>{p}</p>)
}

function weeks(bp: BreedProblem): string | null {
  if (bp.timeline_weeks_min == null || bp.timeline_weeks_max == null) return null
  return `${bp.timeline_weeks_min}–${bp.timeline_weeks_max} weeks`
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function Bar({ label, value, variant }: { label: string; value: number | null; variant: 'score' | 'trait' }) {
  return (
    <div className={`${variant}-row`}>
      <span className={variant === 'score' ? 'score-lbl' : 'trait-name'}>{label}</span>
      <div className={`${variant}-track`}>
        <div className={`${variant}-fill`} style={{ width: `${value ?? 0}%` }} />
      </div>
      <span className={`${variant}-val`}>{value ?? '—'}</span>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="info-card">
      <span className="info-card-label">{label}</span>
      <div className="info-card-value">{value || '—'}</div>
    </div>
  )
}

function RichContent({ html, fallback }: { html: string | null; fallback: string | null }) {
  if (html) return <div className="breed-rich-content" dangerouslySetInnerHTML={{ __html: html }} />
  return fallback ? <p className="panel-lead">{fallback}</p> : null
}

function ProblemSection({ bp, breedName }: { bp: ProblemWithInfo; breedName: string }) {
  const { problem } = bp
  const heading = sanitizeMetaTitle(bp.meta_title, `${breedName} and ${problem.name.toLowerCase()}`)
  const mistakes = Array.isArray(bp.common_mistakes) ? bp.common_mistakes : []
  const fixes = Array.isArray(bp.what_fix_requires) ? bp.what_fix_requires : []
  const timeline = weeks(bp)

  return (
    <article id={problem.slug} className="bp-section">
      <div className="bp-title">
        <span className="bp-emoji" aria-hidden="true">{problem.emoji ?? '🐾'}</span>
        <h3>{heading}</h3>
      </div>
      <div className="bp-chips">
        <span className={`problem-link-badge ${frequencyBadge(bp.frequency)}`}>{frequencyLabel(bp.frequency)}</span>
        {bp.difficulty != null && <span className="bp-chip">Difficulty {bp.difficulty}/10</span>}
        {timeline && <span className="bp-chip">{timeline} to improve</span>}
      </div>

      {paragraphs(bp.why_this_breed)}

      {bp.makes_it_worse && (
        <>
          <h4>What makes it worse</h4>
          {paragraphs(bp.makes_it_worse)}
        </>
      )}

      {mistakes.length > 0 && (
        <>
          <h4>Mistakes owners make</h4>
          <ul className="bp-list bp-mistakes">
            {mistakes.map((m, i) => (
              <li key={i}>
                <strong>{m.title}.</strong> {m.description}
              </li>
            ))}
          </ul>
        </>
      )}

      {fixes.length > 0 && (
        <>
          <h4>What fixing it takes</h4>
          <ul className="bp-list bp-fixes">
            {fixes.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </>
      )}

      {bp.age_risk_note && (
        <p className="bp-age">
          <strong>When it peaks:</strong> {bp.age_risk_note}
        </p>
      )}

      <Link href={`/dogs#${problem.slug}`} className="bp-more">
        {problem.name} in other breeds →
      </Link>
    </article>
  )
}

// Under every tab, so it is on screen whichever tab is open. The same text goes into
// the FAQPage structured data.
function BreedFaq({ breedName, items }: { breedName: string; items: BreedFaqItem[] }) {
  return (
    <section id="faq" className="breed-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="panel-h2">
        Common questions about the <em>{breedName}</em>
      </h2>
      <p className="panel-lead">
        Short answers from our 0 to 100 ratings for the breed, the same ones as at the top of this guide.
      </p>
      <div className="breed-faq-list">
        {items.map((item) => (
          <details key={item.question} className="breed-faq-item">
            <summary>
              <h3>{item.question}</h3>
              <span className="breed-faq-icon" aria-hidden="true">+</span>
            </summary>
            <div className="breed-faq-answer">
              <p>{item.answer}</p>
              <p className="breed-faq-tip">
                <strong>Tip:</strong> {item.tip}
              </p>
              {item.link && (
                <a href={item.link.href} className="bp-more">
                  {item.link.label} →
                </a>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}

export default async function BreedPage({
  params,
}: {
  params: Promise<{ breed: string }>
}) {
  const { breed: slug } = await params
  const breed = await getBreedBySlug(slug)
  if (!breed) notFound()

  const [similarBreeds, scorePool] = await Promise.all([
    getSimilarBreeds(slug, breed.group_name),
    getBreedScorePool(),
  ])
  const photo = breedImageSrc(slug)

  const problems: ProblemWithInfo[] = ((breed.breed_problems ?? []) as BreedProblem[])
    .filter((bp): bp is ProblemWithInfo => bp.problem != null)
    .sort(
      (a, b) =>
        (FREQUENCY_RANK[a.frequency ?? ''] ?? 9) - (FREQUENCY_RANK[b.frequency ?? ''] ?? 9) ||
        (b.difficulty ?? 0) - (a.difficulty ?? 0)
    )
  const veryCommon = problems.filter((bp) => bp.frequency === 'very-common')
  const hardest = [...problems].sort((a, b) => (b.difficulty ?? 0) - (a.difficulty ?? 0))[0]

  const faq = buildBreedFaq(
    breed,
    scorePool,
    Object.fromEntries(problems.map((bp) => [bp.problem.slug, bp.frequency]))
  )

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Dog Training Guides by Breed', item: `${SITE_URL}/dogs` },
      { '@type': 'ListItem', position: 3, name: `${breed.name} Training Guide`, item: `${SITE_URL}/dogs/${slug}` },
    ],
  }

  // Tells search engines which photo is this page's main image (Google Images).
  const webPageSchema = photo && {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/dogs/${slug}`,
    url: `${SITE_URL}/dogs/${slug}`,
    name: `${breed.name} Training Guide`,
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${SITE_URL}${photo}`,
      width: BREED_IMAGE_WIDTH,
      height: BREED_IMAGE_HEIGHT,
      caption: `An adult ${breed.name}`,
    },
  }

  const overview = (
    <div className="tab-panel-body">
      <h2 className="panel-h2">
        {breed.name} <em>breed profile</em>
      </h2>
      <div className="info-grid">
        <InfoCard label="Lifespan" value={breed.lifespan} />
        <InfoCard label="Weight" value={breed.weight_range} />
        <InfoCard label="Origin" value={breed.origin} />
        <InfoCard label="Purpose" value={breed.purpose} />
      </div>
      <span className="section-label">Temperament</span>
      <div className="trait-list">
        <Bar variant="trait" label="Affectionate" value={breed.trait_affectionate} />
        <Bar variant="trait" label="Playfulness" value={breed.trait_playfulness} />
        <Bar variant="trait" label="Patience" value={breed.trait_patience} />
        <Bar variant="trait" label="Prey drive" value={breed.trait_prey_drive} />
        <Bar variant="trait" label="Guarding instinct" value={breed.trait_guarding_instinct} />
      </div>
      {breed.training_overview && (
        <div className="callout">
          <p>
            <strong>Training note:</strong> {breed.training_overview}
          </p>
        </div>
      )}
      <RichContent html={breed.overview_content} fallback={breed.description} />
    </div>
  )

  const training = (
    <div className="tab-panel-body">
      <h2 className="panel-h2">
        Training a <em>{breed.name}</em>
      </h2>
      <span className="section-label">What drives them</span>
      <div className="trait-list">
        <Bar variant="trait" label="Food motivation" value={breed.drive_food} />
        <Bar variant="trait" label="Praise motivation" value={breed.drive_praise} />
        <Bar variant="trait" label="Play motivation" value={breed.drive_play} />
        <Bar variant="trait" label="Focus outdoors" value={breed.drive_focus_outdoors} />
        <Bar variant="trait" label="Distraction threshold" value={breed.drive_distraction_threshold} />
      </div>
      <RichContent html={breed.training_full_content} fallback={breed.training_overview} />
      {breed.adolescence_warning && (
        <div className="callout">
          <p>
            <strong>Adolescence:</strong> {breed.adolescence_warning}
          </p>
        </div>
      )}
    </div>
  )

  const problemsPanel = (
    <div className="tab-panel-body">
      <h2 className="panel-h2">
        {breed.name} <em>behavior problems</em>
      </h2>
      {problems.length > 0 && (
        <p className="panel-lead">
          {veryCommon.length > 0 &&
            `Very common in the ${breed.name}: ${joinNames(veryCommon.map((bp) => bp.problem.name.toLowerCase()))}. `}
          {hardest?.difficulty != null &&
            `Hardest to fix: ${hardest.problem.name.toLowerCase()} (${hardest.difficulty}/10${
              weeks(hardest) ? `, usually ${weeks(hardest)}` : ''
            }).`}
        </p>
      )}
      <nav className="problem-links" aria-label={`${breed.name} problems`}>
        {problems.map((bp) => (
          <a key={bp.problem.slug} href={`#${bp.problem.slug}`} className="problem-link">
            <div className="problem-link-left">
              <span className="problem-link-icon" aria-hidden="true">{bp.problem.emoji ?? '🐾'}</span>
              <div>
                <div className="problem-link-name">{bp.problem.name}</div>
                <div className="problem-link-desc">
                  Difficulty {bp.difficulty ?? '?'}/10{weeks(bp) ? ` · ${weeks(bp)}` : ''}
                </div>
              </div>
            </div>
            <span className={`problem-link-badge ${frequencyBadge(bp.frequency)}`}>
              {frequencyLabel(bp.frequency)}
            </span>
          </a>
        ))}
      </nav>
      {problems.map((bp) => (
        <ProblemSection key={bp.problem.slug} bp={bp} breedName={breed.name} />
      ))}
    </div>
  )

  const dailyLife = (
    <div className="tab-panel-body">
      <h2 className="panel-h2">
        Living with a <em>{breed.name}</em>
      </h2>
      <div className="info-grid">
        <InfoCard
          label="Daily exercise"
          value={breed.daily_exercise_minutes ? `${breed.daily_exercise_minutes} min` : null}
        />
        <InfoCard label="Max time alone" value={breed.max_alone_hours ? `~${breed.max_alone_hours} hours` : null} />
        <InfoCard
          label="Apartment"
          value={breed.apartment_suitable == null ? null : breed.apartment_suitable ? 'Possible' : 'Not ideal'}
        />
        <InfoCard label="With kids" value={breed.good_with_kids} />
        <InfoCard label="With other dogs" value={breed.good_with_dogs} />
        <InfoCard label="With cats" value={breed.good_with_cats} />
      </div>
      {breed.apartment_note && (
        <div className="callout">
          <p>
            <strong>Apartment owners:</strong> {breed.apartment_note}
          </p>
        </div>
      )}
      <RichContent html={breed.daily_life_content} fallback={breed.description} />
    </div>
  )

  const sidebar = (
    <aside className="sidebar breed-sidebar">
      <div className="cta-card">
        <h3>
          Your {breed.name}&apos;s <em>plan</em>
        </h3>
        <p>A 30-day plan built around your dog&apos;s age, problems and your schedule.</p>
        <Link href="/start" className="cta-btn">
          Get my dog&apos;s plan →
        </Link>
        <div className="cta-micro">Delivered in 60 sec</div>
      </div>
      {problems.length > 0 && (
        <div className="sidebar-card">
          <span className="sidebar-card-label">Most common problems</span>
          <div className="related-breeds">
            {problems.slice(0, 5).map((bp) => (
              <a key={bp.problem.slug} href={`#${bp.problem.slug}`} className="related-breed">
                <span>
                  {bp.problem.emoji} {bp.problem.name}
                </span>
                <span>→</span>
              </a>
            ))}
          </div>
        </div>
      )}
      {similarBreeds.length > 0 && (
        <div className="sidebar-card">
          <span className="sidebar-card-label">{breed.group_name ? `More ${breed.group_name} breeds` : 'Similar breeds'}</span>
          <div className="related-breeds">
            {similarBreeds.map((b) => (
              <Link key={b.slug} href={`/dogs/${b.slug}`} className="related-breed">
                <span>
                  {b.emoji} {b.name}
                </span>
                <span>→</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  )

  return (
    <div className="dogs-container">
      <JsonLd data={breadcrumbSchema} />
      {webPageSchema && <JsonLd data={webPageSchema} />}
      {faq.length > 0 && <JsonLd data={breedFaqSchema(faq)} />}
      <div className="breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        <Link href="/dogs">Dogs</Link>
        <span>›</span>
        {breed.name}
      </div>

      <div className={`breed-hero${photo ? ' has-photo' : ''}`}>
        {photo && (
          <Image
            src={photo}
            alt={`An adult ${breed.name}`}
            fill
            preload
            sizes="(max-width: 960px) 100vw, 912px"
            className="breed-hero-bg"
          />
        )}
        <div>
          <span className="breed-eyebrow">Breed training guide</span>
          <h1 className="breed-title">{breed.name}</h1>
          <div className="breed-meta">
            {[breed.group_name, breed.weight_range, breed.lifespan].filter(Boolean).join(' · ')}
          </div>
          {breed.tags && breed.tags.length > 0 && (
            <div className="breed-tags">
              {breed.tags.map((tag: string) => (
                <span key={tag} className="breed-tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="scores-card">
          <div className="score-overall">
            <span className="score-big">{breed.score_overall ?? '—'}</span>
            <span className="score-big-label">Overall</span>
          </div>
          <Bar variant="score" label="Trainability" value={breed.score_trainability} />
          <Bar variant="score" label="Energy level" value={breed.score_energy} />
          <Bar variant="score" label="For beginners" value={breed.score_beginner_friendly} />
          <Bar variant="score" label="Sociability" value={breed.score_sociability} />
          <Bar variant="score" label="Independence" value={breed.score_independence} />
        </div>
      </div>

      <BreedTabs
        panels={[
          { id: 'overview', label: 'Overview', content: overview },
          { id: 'training', label: 'Training', content: training },
          { id: 'problems', label: 'Behavior Problems', content: problemsPanel },
          { id: 'daily-life', label: 'Daily Life', content: dailyLife },
        ]}
        sidebar={sidebar}
        after={faq.length > 0 ? <BreedFaq breedName={breed.name} items={faq} /> : null}
      />
    </div>
  )
}
