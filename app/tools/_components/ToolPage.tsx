import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import SiteNav from '@/app/_components/SiteNav'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'
import { getTool } from '@/lib/tools'
import ToolsFooter from './ToolsFooter'
import { ToolBreadcrumb, RelatedToolsSection } from './Silo'
import type { ToolContent, ToolSection } from './types'
import s from '../tools.module.css'

/** Page metadata for a tool, built from its content file. */
export function toolMetadata(content: ToolContent): Metadata {
  return {
    title: content.metaTitle,
    description: content.metaDescription,
    alternates: { canonical: content.href },
    openGraph: {
      title: content.metaTitle,
      description: content.metaDescription,
      url: content.href,
      type: 'website',
      images: [{ url: '/opengraph-image.png' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: content.metaTitle,
      description: content.metaDescription,
    },
  }
}

function Heading({ heading, accent }: { heading: string; accent?: string }) {
  return (
    <h2 className={s.h2}>
      {heading}
      {accent ? <> <em>{accent}</em></> : null}
    </h2>
  )
}

function Section({ section, alt }: { section: ToolSection; alt: boolean }) {
  return (
    <section className={alt ? s.sectionAlt : s.section}>
      <div className={s.container}>
        <span className={s.sectionLabel}>{section.label}</span>
        <Heading heading={section.heading} accent={section.headingAccent} />

        {section.kind === 'steps' && (
          <>
            {section.lead && <p className={s.lead}>{section.lead}</p>}
            <ol className={s.stepsList} style={{ listStyle: 'none' }}>
              {section.steps.map((step, i) => (
                <li key={step.title} className={s.step}>
                  <div className={s.stepNum} aria-hidden="true">{i + 1}</div>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        {section.kind === 'prose' && (
          <div className={s.prose}>
            {section.paragraphs.map(p => <p key={p.slice(0, 40)}>{p}</p>)}
            {section.bullets && (
              <ul>
                {section.bullets.map(b => <li key={b}>{b}</li>)}
              </ul>
            )}
          </div>
        )}

        {section.kind === 'cards' && (
          <>
            {section.lead && <p className={s.lead}>{section.lead}</p>}
            <div className={s.cardGrid}>
              {section.cards.map(card => (
                <div
                  key={card.title}
                  className={`${s.card} ${card.tone === 'amber' ? s.cardAmber : card.tone === 'red' ? s.cardRed : ''}`}
                >
                  <span className={s.cardIcon} aria-hidden="true">{card.icon}</span>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {section.kind === 'list' && (
          <>
            {section.lead && <p className={s.lead}>{section.lead}</p>}
            <div className={s.iconList}>
              {section.items.map(item => (
                <div key={item.title} className={s.iconItem}>
                  <span className={s.iconItemIcon} aria-hidden="true">{item.icon}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {section.kind === 'table' && (
          <>
            {section.lead && <p className={s.lead}>{section.lead}</p>}
            <div className={s.tableWrap} style={{ marginTop: 28 }}>
              <table className={`${s.table} ${section.columns.length >= 3 ? s.tableStack : ''}`}>
                <thead>
                  <tr>{section.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {section.rows.map(row => (
                    <tr key={row.join('|')}>
                      {row.map((cell, i) => <td key={i} data-label={section.columns[i]}>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {section.note && <p className={s.tableNote}>{section.note}</p>}
          </>
        )}
      </div>
    </section>
  )
}

export function EmergencyBanner() {
  return (
    <div className={s.emergency} role="note">
      <strong>Already seeing signs</strong> such as vomiting, shaking, collapse or a seizure? Skip the calculator and call your vet or an emergency clinic now.
      {' '}US: ASPCA Animal Poison Control <a href="tel:+18884264435">(888) 426-4435</a> or Pet Poison Helpline <a href="tel:+18557647661">(855) 764-7661</a> (both charge a fee).
      {' '}UK: Animal PoisonLine <a href="tel:+441202509000">01202 509000</a>.
    </div>
  )
}

type Props = {
  content: ToolContent
  /** The interactive tool (a client component) */
  children: ReactNode
}

export default function ToolPage({ content, children }: Props) {
  const tool = getTool(content.href)
  const url = `${SITE_URL}${content.href}`

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    url,
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: content.schemaDescription,
    provider: { '@type': 'Organization', name: 'PawCraft', url: SITE_URL },
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }

  return (
    <>
      <JsonLd data={appSchema} />
      {content.faq.length > 0 && <JsonLd data={faqSchema} />}

      <SiteNav ctaHref="/start" ctaLabel="Get my dog's plan →" />

      <main>
        <section className={s.hero}>
          <div className={s.container}>
            <ToolBreadcrumb href={content.href} />
            <div className={s.heroEyebrow}>{content.eyebrow ?? `${tool.emoji} Free tool · no sign-up`}</div>
            <h1>
              {content.h1}
              {content.h1Accent ? <> <em>{content.h1Accent}</em></> : null}
            </h1>
            <p className={s.heroSub}>{content.intro}</p>

            {content.emergency && <EmergencyBanner />}

            <div className={`${s.calcCard} ${content.wide ? s.calcCardWide : ''}`}>
              {children}
            </div>

            {content.micro && <p className={s.heroMicro}>{content.micro}</p>}
          </div>
        </section>

        {content.proof && content.proof.length > 0 && (
          <div className={s.proofBar}>
            {content.proof.map(p => (
              <div key={p.strong} className={s.proofItem}><strong>{p.strong}</strong> {p.text}</div>
            ))}
          </div>
        )}

        {content.sections.map((section, i) => (
          <Section key={section.heading} section={section} alt={i % 2 === 1} />
        ))}

        {content.faq.length > 0 && (
          <section className={content.sections.length % 2 === 1 ? s.sectionAlt : s.section}>
            <div className={s.containerNarrow}>
              <span className={s.sectionLabel}>Questions answered</span>
              <h2 className={s.h2}>Frequently asked <em>questions</em></h2>
              <div className={s.faqList}>
                {content.faq.map(item => (
                  <details key={item.question} className={s.faqItem}>
                    <summary>
                      {item.question}
                      <span className={s.faqIcon} aria-hidden="true">+</span>
                    </summary>
                    <p className={s.faqAnswer}>{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        <RelatedToolsSection href={content.href} alt={content.sections.length % 2 === 0} />

        <div className={s.finalCta}>
          <div className={s.containerNarrow}>
            <h2>A healthy dog deserves<br /><em>a plan that fits.</em></h2>
            <p>
              Answer a few questions about your dog and get a 30-day training plan built around its breed, age and the problems you want to fix.
            </p>
            <Link href="/start" className={s.btnPrimary}>Get my dog&apos;s plan →</Link>
          </div>
        </div>

        <ToolsFooter />
      </main>
    </>
  )
}
