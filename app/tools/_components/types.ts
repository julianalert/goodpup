// The long-form copy of a tool page is plain data (no JSX), so every tool page
// renders the same structure through <ToolPage>.

export type ToolSection =
  | {
      kind: 'steps'
      label: string
      heading: string
      headingAccent?: string
      lead?: string
      steps: { title: string; body: string }[]
    }
  | {
      kind: 'prose'
      label: string
      heading: string
      headingAccent?: string
      paragraphs: string[]
      bullets?: string[]
    }
  | {
      kind: 'cards'
      label: string
      heading: string
      headingAccent?: string
      lead?: string
      cards: { icon: string; title: string; body: string; tone?: 'green' | 'amber' | 'red' }[]
    }
  | {
      kind: 'list'
      label: string
      heading: string
      headingAccent?: string
      lead?: string
      items: { icon: string; title: string; body: string }[]
    }
  | {
      kind: 'table'
      label: string
      heading: string
      headingAccent?: string
      lead?: string
      columns: string[]
      rows: string[][]
      note?: string
    }

export type ToolContent = {
  /** Must match the tool's href in lib/tools.ts */
  href: string
  /** Topic only, no brand suffix (Google adds the site name). Aim for 50–60 characters. */
  metaTitle: string
  /** 140–160 characters */
  metaDescription: string
  /** Small pill above the H1 */
  eyebrow?: string
  /** H1 is rendered as `{h1} <em>{h1Accent}</em>` */
  h1: string
  h1Accent?: string
  /** One or two sentences under the H1 */
  intro: string
  /** Small line under the tool card */
  micro?: string
  /** Show the red "emergency? call now" banner with poison hotline numbers above the tool */
  emergency?: boolean
  /** Widen the tool card for tools with a lot of output (lists, schedules) */
  wide?: boolean
  /** 3–4 short facts in the bar under the hero */
  proof?: { strong: string; text: string }[]
  sections: ToolSection[]
  faq: { question: string; answer: string }[]
  /** Short description for the WebApplication JSON-LD */
  schemaDescription: string
}
