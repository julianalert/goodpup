import type { Metadata } from 'next'
import Link from 'next/link'
import SiteNav from '@/app/_components/SiteNav'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'
import { TOOLS, TOOL_CATEGORIES, toolsInCategory } from '@/lib/tools'
import ToolsFooter from './_components/ToolsFooter'
import s from './tools.module.css'

const TITLE = 'Free Dog Tools & Calculators for Every Owner'
const DESCRIPTION =
  `${TOOLS.length} free dog calculators: chocolate and xylitol toxicity, food and calories, age in human years, vaccine schedules, crate and harness sizes and more.`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/tools' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/tools',
    type: 'website',
    images: [{ url: '/opengraph-image.png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
}

const FAQ = [
  {
    question: 'Are these dog tools really free?',
    answer:
      'Yes. Every calculator and checker on this page is free, works in your browser and needs no account or email address. Nothing you type is stored on our servers.',
  },
  {
    question: 'Can these calculators replace a visit to the vet?',
    answer:
      'No. They turn published veterinary guidance into a quick answer for your dog\'s weight, age and situation, so you know how urgent something is and what to ask. Only a vet who examines your dog can diagnose or treat it. If your dog is unwell or has eaten something dangerous, call your vet first.',
  },
  {
    question: 'Where do the numbers come from?',
    answer:
      'Toxic doses come from veterinary toxicology references such as the Merck Veterinary Manual and poison control data. Calorie, weight and life stage tools use the standard veterinary energy formulas, the WSAVA body condition scale and AAHA life stage guidance. Each tool explains its method on its own page.',
  },
  {
    question: 'What should I do first if my dog ate something toxic?',
    answer:
      'Note what your dog ate, how much and when, keep the packaging, and call your vet or a pet poison hotline straight away. Do not make your dog vomit at home unless a vet tells you to. The emergency calculators above help you give the vet the dose in mg per kilo, which is the first thing they will ask for.',
  },
  {
    question: 'Do the tools work in pounds and kilograms?',
    answer:
      'Yes. Every tool that asks for a weight or a length lets you switch between pounds and kilograms or inches and centimeters, and shows results in both.',
  },
]

export default function ToolsHubPage() {
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/tools`,
    isPartOf: { '@type': 'WebSite', name: 'PawCraft', url: SITE_URL },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: TOOLS.length,
      itemListElement: TOOLS.map((tool, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: tool.name,
        url: `${SITE_URL}${tool.href}`,
      })),
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Dog tools', item: `${SITE_URL}/tools` },
    ],
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }

  return (
    <>
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <SiteNav ctaHref="/start" ctaLabel="Get my dog's plan →" />

      <main>
        <section className={s.hero}>
          <div className={s.container}>
            <nav className={s.breadcrumb} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className={s.breadcrumbSep} aria-hidden="true">›</span>
              <span>Dog tools</span>
            </nav>
            <div className={s.heroEyebrow}>🐾 {TOOLS.length} free tools · no sign-up</div>
            <h1>
              Free tools for <em>dog owners</em>
            </h1>
            <p className={s.heroSub}>
              Calculators, checkers and planners for the questions every owner has: is this dangerous, how much should my dog eat, is this normal, what size do I buy.
            </p>
            <nav className={s.hubNav} aria-label="Tool categories">
              {TOOL_CATEGORIES.map(c => (
                <a key={c.id} href={`#${c.id}`}>{c.label}</a>
              ))}
            </nav>
            <p className={s.hubDisclaimer}>
              These tools give general guidance based on published veterinary sources. They do not diagnose and do not replace your vet. If your dog is unwell or has eaten something dangerous, call your vet or an emergency clinic now.
            </p>
          </div>
        </section>

        {TOOL_CATEGORIES.map((category, i) => {
          const tools = toolsInCategory(category.id)
          return (
            <section
              key={category.id}
              id={category.id}
              className={s.hubCategory}
              style={i % 2 === 1 ? { background: 'white' } : undefined}
            >
              <div className={s.containerWide}>
                <div className={s.hubCategoryHead}>
                  <h2 className={s.h2} style={{ marginBottom: 8 }}>{category.label}</h2>
                  <span className={s.hubCount}>{tools.length} tools</span>
                </div>
                <p className={s.lead}>{category.blurb}</p>
                <div className={s.hubGrid}>
                  {tools.map(tool => (
                    <Link key={tool.href} href={tool.href} className={s.relatedCard}>
                      <span className={s.relatedEmoji} aria-hidden="true">{tool.emoji}</span>
                      <span>
                        <span className={s.relatedName}>{tool.name}</span>
                        <span className={s.relatedBlurb} style={{ display: 'block' }}>{tool.blurb}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )
        })}

        <section className={TOOL_CATEGORIES.length % 2 === 0 ? s.section : s.sectionAlt}>
          <div className={s.container}>
            <span className={s.sectionLabel}>How to use them</span>
            <h2 className={s.h2}>Quick answers, <em>then your vet</em></h2>
            <div className={s.prose}>
              <p>
                Most questions about a dog come down to a few numbers: its weight, its age, how much of something it ate, or a measurement with a tape. Each tool asks only for those numbers and turns them into a clear answer, using the same formulas and thresholds vets use.
              </p>
              <p>
                The emergency tools are built for the moment your dog has eaten something it should not have. They work out the dose per kilo of body weight, which is the first thing a vet or poison hotline will ask, and tell you how fast to act. Use them while you call, not instead of calling.
              </p>
              <p>
                The everyday tools help you plan: how much food and how many treats fit in a day, how to reach a healthy weight, which vaccines are due when, how often to groom, and which crate or harness size to order. A healthy, comfortable dog is also a dog that is easier to train, which is what the rest of PawCraft is about.
              </p>
            </div>
          </div>
        </section>

        <section className={TOOL_CATEGORIES.length % 2 === 0 ? s.sectionAlt : s.section}>
          <div className={s.containerNarrow}>
            <span className={s.sectionLabel}>Questions answered</span>
            <h2 className={s.h2}>Frequently asked <em>questions</em></h2>
            <div className={s.faqList}>
              {FAQ.map(item => (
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

        <div className={s.finalCta}>
          <div className={s.containerNarrow}>
            <h2>Healthy is step one.<br /><em>Well-behaved is step two.</em></h2>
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
