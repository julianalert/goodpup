// The internal-linking pieces every tool page shares, including the three
// original calculators that live outside /tools: a breadcrumb back to the
// /tools hub and a "more free tools" block linking sibling tools.

import Link from 'next/link'
import { JsonLd } from '@/app/_components/JsonLd'
import { SITE_URL } from '@/lib/site'
import { getTool, getCategory, relatedTools, categoryAnchor, TOOLS } from '@/lib/tools'
import s from '../tools.module.css'

/** Visible breadcrumb (Home › Dog tools › Category) plus its BreadcrumbList JSON-LD. Sits inside a green hero. */
export function ToolBreadcrumb({ href }: { href: string }) {
  const tool = getTool(href)
  const category = getCategory(tool.category)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Dog tools', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: tool.name, item: `${SITE_URL}${tool.href}` },
    ],
  }
  return (
    <>
      <JsonLd data={schema} />
      <nav className={s.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span className={s.breadcrumbSep} aria-hidden="true">›</span>
        <Link href="/tools">Dog tools</Link>
        <span className={s.breadcrumbSep} aria-hidden="true">›</span>
        <Link href={categoryAnchor(category.id)}>{category.label}</Link>
      </nav>
    </>
  )
}

/** "More free dog tools": same-category siblings first, then a link to the hub. */
export function RelatedToolsSection({ href, alt = false }: { href: string; alt?: boolean }) {
  const tool = getTool(href)
  const category = getCategory(tool.category)
  return (
    <section className={alt ? s.sectionAlt : s.section}>
      <div className={s.containerWide}>
        <span className={s.sectionLabel}>{category.label}</span>
        <h2 className={s.h2}>More free <em>dog tools</em></h2>
        <div className={s.related}>
          {relatedTools(href).map(t => (
            <Link key={t.href} href={t.href} className={s.relatedCard}>
              <span className={s.relatedEmoji} aria-hidden="true">{t.emoji}</span>
              <span>
                <span className={s.relatedName}>{t.name}</span>
                <span className={s.relatedBlurb} style={{ display: 'block' }}>{t.blurb}</span>
              </span>
            </Link>
          ))}
        </div>
        <Link href="/tools" className={s.allToolsLink}>See all {TOOLS.length} free dog tools →</Link>
      </div>
    </section>
  )
}
