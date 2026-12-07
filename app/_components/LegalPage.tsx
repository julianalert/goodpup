import type { ReactNode } from 'react'
import SiteNav from './SiteNav'
import SiteFooter from './SiteFooter'
import s from './LegalPage.module.css'

// The shared layout of the privacy policy and the terms: the same reading column
// and headings as the About page, one H2 per section, and a contents box at the top.

export type LegalSection = {
  id: string
  title: string
  body: ReactNode
}

type Props = {
  label: string
  /** The H1, with the accent word set apart as on the About page */
  title: ReactNode
  updated: string
  intro: ReactNode
  sections: LegalSection[]
}

export default function LegalPage({ label, title, updated, intro, sections }: Props) {
  return (
    <>
      <SiteNav ctaHref="/start" ctaLabel="Get my plan →" />

      <main className={s.page}>
        <header className={s.hero}>
          <div className={s.wrap}>
            <span className={s.label}>{label}</span>
            <h1 className={s.h1}>{title}</h1>
            <p className={s.updated}>Last updated: {updated}</p>
            <div className={s.intro}>{intro}</div>

            <nav className={s.toc} aria-label="On this page">
              <p className={s.tocHeading}>On this page</p>
              <ol>
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </header>

        <div className={s.body}>
          <div className={s.wrap}>
            {sections.map((section) => (
              <section key={section.id} id={section.id} className={s.section}>
                <h2 className={s.h2}>{section.title}</h2>
                {section.body}
              </section>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  )
}

/**
 * A fact only the owner can give (see lib/legal.ts). Shows the value once it is
 * set, and a highlighted note until then, so a gap is never filled by a guess.
 */
export function OwnerFact({ value, missing }: { value: string | null; missing: string }) {
  if (value) return <>{value}</>
  return <mark className={s.todo}>[To confirm: {missing}]</mark>
}

/** The table of outside providers on the privacy page. */
export function ProviderTable({ rows }: { rows: { name: string; role: string; data: string }[] }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Provider</th>
            <th scope="col">What it does for us</th>
            <th scope="col">What it receives</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{row.role}</td>
              <td>{row.data}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
