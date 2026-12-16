// The one email the agents send: the minutes of a direction meeting, from the Chief
// of Staff to the owner. The recipient is the owner's address, read from the
// SYSTEM_OWNER_EMAIL variable or from the system's settings (store.ts), and from
// nowhere else: no agent can write to anyone but the owner with this.
import { Resend } from 'resend'
import { SITE_EMAIL } from '../site'
import { agentName } from './agents'
import { SYSTEM_URL } from './host'
import { renderMarkdown } from './markdown'
import type { SystemMetrics } from './metrics'
import { getSetting, type SystemItem } from './store'

// Sodobat design system, as inline values (mail clients read no custom properties)
const C = {
  brand: '#0E5A5F',
  ink: '#16181A',
  text: '#3D4145',
  muted: '#6B6F73',
  faint: '#8A8E92',
  page: '#F6F6F4',
  card: '#FFFFFF',
  soft: '#FAFAF8',
  line: '#E6E6E2',
  warnBg: '#FBEFD9',
  warn: '#8A4B06',
  badBg: '#F7E6E3',
  bad: '#B4352A',
}
const FONT = "Geist, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const int = (n: number) => new Intl.NumberFormat('fr-FR').format(n)
const dollars = (cents: number) =>
  `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100)} $`

function heldAt(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Lisbon',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

function label(text: string): string {
  return `<p style="margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${C.brand};">${esc(text)}</p>`
}

function card(inner: string, background = C.card): string {
  return `<div style="background:${background};border:1px solid ${C.line};border-radius:12px;padding:20px 24px;margin:0 0 16px;">${inner}</div>`
}

function itemList(items: SystemItem[]): string {
  return items
    .map((item, i) => {
      const who = item.to_agent && item.to_agent !== item.agent ? ` · ${esc(agentName(item.to_agent))}` : ''
      return (
        `<div style="padding:${i === 0 ? 0 : 12}px 0 12px;${i === items.length - 1 ? 'padding-bottom:0;' : `border-bottom:1px solid ${C.line};`}">` +
        `<p style="margin:0;font-size:15px;font-weight:600;color:${C.ink};line-height:1.4;">${esc(item.title)}</p>` +
        (item.summary ? `<p style="margin:4px 0 0;font-size:14px;color:${C.text};line-height:1.5;">${esc(item.summary)}</p>` : '') +
        `<p style="margin:4px 0 0;font-size:12px;color:${C.faint};">${esc(agentName(item.agent))}${who}</p>` +
        `</div>`
      )
    })
    .join('')
}

function button(text: string, href: string): string {
  return `<a href="${esc(href)}" style="display:inline-block;background:${C.brand};color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:10px 16px;border-radius:8px;">${esc(text)} →</a>`
}

function figures(m: SystemMetrics): string {
  const cells: [string, string, string][] = [
    ['Revenu aujourd’hui', dollars(m.today.revenueCents), `hier ${dollars(m.yesterday.revenueCents)}`],
    ['Revenu 7 jours', dollars(m.last7.revenueCents), `7 j d’avant ${dollars(m.prev7.revenueCents)}`],
    ['Commandes 7 jours', int(m.last7.orders), `7 j d’avant ${int(m.prev7.orders)}`],
    ['Quiz démarrés 7 jours', int(m.last7.starts), `7 j d’avant ${int(m.prev7.starts)}`],
  ]
  const tds = cells
    .map(
      ([name, value, context], i) =>
        `<td width="25%" valign="top" style="padding:0 12px;${i ? `border-left:1px solid ${C.line};` : 'padding-left:0;'}">` +
        `<p style="margin:0;font-size:12px;color:${C.muted};">${name}</p>` +
        `<p style="margin:6px 0 4px;font-size:24px;font-weight:600;color:${C.ink};line-height:1.1;">${value}</p>` +
        `<p style="margin:0;font-size:12px;color:${C.faint};">${context}</p></td>`,
    )
    .join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr>${tds}</tr></table>`
}

export interface MeetingEmail {
  subject: string
  html: string
  text: string
}

/**
 * Builds the email from what is stored: the meeting item, the items attached to it,
 * and what is still open whatever meeting raised it: the approvals that wait for the
 * owner and the incidents nobody has resolved yet.
 */
export function buildMeetingEmail(
  meeting: SystemItem,
  children: SystemItem[],
  pending: SystemItem[],
  incidents: SystemItem[],
  metrics: SystemMetrics | null,
): MeetingEmail {
  const of = (type: string) => children.filter((c) => c.type === type)
  const decisions = of('decision')
  const actions = of('action')
  const recommendations = of('recommendation')
  const reports = of('report')
  const inbox = `${SYSTEM_URL}/inbox`
  const page = `${SYSTEM_URL}/items/${meeting.id}`

  const parts: string[] = []

  parts.push(
    `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr>` +
      `<td style="width:32px;height:32px;background:${C.brand};border-radius:8px;color:#FFFFFF;font-size:15px;font-weight:600;text-align:center;">P</td>` +
      `<td style="padding-left:10px;font-size:13px;color:${C.muted};"><strong style="color:${C.ink};">PawCraft</strong> · Système d’agents</td>` +
      `</tr></table>`,
  )
  parts.push(
    `<h1 style="margin:0 0 6px;font-size:24px;font-weight:600;color:${C.ink};line-height:1.25;">${esc(meeting.title)}</h1>` +
      `<p style="margin:0 0 20px;font-size:13px;color:${C.muted};">Compte rendu du Chief of Staff · ${esc(heldAt(meeting.created_at))}</p>`,
  )
  if (meeting.summary) {
    parts.push(`<p style="margin:0 0 24px;font-size:16px;color:${C.text};line-height:1.55;">${esc(meeting.summary)}</p>`)
  }

  if (pending.length > 0) {
    parts.push(
      card(
        `<p style="margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${C.warn};">À valider · ${pending.length}</p>` +
          itemList(pending) +
          `<p style="margin:16px 0 0;">${button('Répondre', inbox)}</p>`,
        C.warnBg,
      ),
    )
  }
  if (incidents.length > 0) {
    parts.push(
      card(
        `<p style="margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${C.bad};">Incidents ouverts · ${incidents.length}</p>` +
          itemList(incidents),
        C.badBg,
      ),
    )
  }
  if (metrics) parts.push(card(label('Chiffres') + figures(metrics)))
  if (decisions.length > 0) parts.push(card(label(`Décisions · ${decisions.length}`) + itemList(decisions)))
  if (meeting.body) parts.push(card(label('Compte rendu') + `<div class="md">${renderMarkdown(meeting.body)}</div>`))
  for (const report of reports) {
    parts.push(card(label(report.title) + `<div class="md">${renderMarkdown(report.body ?? report.summary ?? '')}</div>`))
  }
  if (actions.length > 0) parts.push(card(label(`Fait en autonomie · ${actions.length}`) + itemList(actions)))
  if (recommendations.length > 0) parts.push(card(label(`Recommandations · ${recommendations.length}`) + itemList(recommendations)))

  parts.push(
    `<p style="margin:24px 0 0;font-size:13px;color:${C.muted};">` +
      `<a href="${esc(page)}" style="color:${C.brand};font-weight:600;text-decoration:none;">Ouvrir la réunion dans le tableau de bord →</a></p>` +
      `<p style="margin:12px 0 0;font-size:12px;color:${C.faint};line-height:1.5;">Envoyé automatiquement après chaque réunion de direction. ` +
      `Pour répondre aux agents, écrivez une consigne dans le tableau de bord : ils ne lisent pas les réponses à cet e-mail.</p>`,
  )

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  .md { font-size: 14px; line-height: 1.6; color: ${C.text}; }
  .md h1, .md h2, .md h3, .md h4 { color: ${C.ink}; font-weight: 600; line-height: 1.3; margin: 20px 0 8px; }
  .md h1 { font-size: 18px; } .md h2 { font-size: 16px; } .md h3, .md h4 { font-size: 14px; }
  .md > :first-child { margin-top: 0; } .md > :last-child { margin-bottom: 0; }
  .md p { margin: 0 0 12px; } .md ul, .md ol { margin: 0 0 12px; padding-left: 20px; } .md li { margin: 0 0 4px; }
  .md a { color: ${C.brand}; }
  .md table { border-collapse: collapse; width: 100%; margin: 0 0 12px; font-size: 13px; }
  .md th { text-align: left; font-weight: 600; color: ${C.muted}; border-bottom: 1px solid ${C.line}; padding: 6px 8px 6px 0; }
  .md th[align=right], .md td[align=right] { text-align: right; padding-right: 0; padding-left: 8px; }
  .md td { border-bottom: 1px solid ${C.line}; padding: 6px 8px 6px 0; vertical-align: top; }
  .md code { font-family: 'Geist Mono', ui-monospace, Menlo, monospace; font-size: 12px; background: ${C.soft}; padding: 1px 4px; border-radius: 4px; }
  .md blockquote { margin: 0 0 12px; padding-left: 12px; border-left: 2px solid ${C.line}; color: ${C.muted}; }
</style>
</head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="background:${C.page};padding:32px 16px;font-family:${FONT};">
<div style="max-width:640px;margin:0 auto;">
${parts.join('\n')}
</div>
</div>
</body>
</html>`

  const lines: string[] = [meeting.title, `Compte rendu du Chief of Staff, ${heldAt(meeting.created_at)}`, '']
  if (meeting.summary) lines.push(meeting.summary, '')
  const plain = (title: string, items: SystemItem[]) => {
    if (items.length === 0) return
    lines.push(`${title.toUpperCase()} (${items.length})`)
    for (const item of items) lines.push(`- ${item.title}${item.summary ? ` : ${item.summary}` : ''}`)
    lines.push('')
  }
  plain('À valider', pending)
  if (pending.length) lines.push(`Répondre : ${inbox}`, '')
  plain('Incidents ouverts', incidents)
  plain('Décisions', decisions)
  if (meeting.body) lines.push('COMPTE RENDU', '', meeting.body, '')
  for (const report of reports) lines.push(report.title.toUpperCase(), '', report.body ?? report.summary ?? '', '')
  plain('Fait en autonomie', actions)
  plain('Recommandations', recommendations)
  lines.push(`Tableau de bord : ${page}`)

  const count = pending.length
  const subject = `${meeting.title}${count ? ` · ${count} à valider` : ''}`
  return { subject: subject.slice(0, 180), html, text: lines.join('\n') }
}

export const OWNER_EMAIL_SETTING = 'owner_email'

/** The owner's address: the environment variable if set, otherwise the stored setting */
export async function ownerEmail(): Promise<string> {
  const to = (process.env.SYSTEM_OWNER_EMAIL ?? (await getSetting(OWNER_EMAIL_SETTING)) ?? '').trim()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
    throw new Error("The owner's email address is not set (SYSTEM_OWNER_EMAIL, or the owner_email setting)")
  }
  return to
}

export async function sendMeetingEmail(email: MeetingEmail, to: string): Promise<string | null> {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is missing')
  const resend = new Resend(process.env.RESEND_API_KEY)
  // Resend reports a failed send in its return value instead of throwing
  const { data, error } = await resend.emails.send({
    from: `Chief of Staff @ PawCraft <${SITE_EMAIL}>`,
    to,
    subject: email.subject,
    html: email.html,
    text: email.text,
  })
  if (error) throw new Error(`meeting email not sent: ${error.message}`)
  return data?.id ?? null
}
