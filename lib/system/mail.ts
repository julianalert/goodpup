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

const int = (n: number) => new Intl.NumberFormat('en-US').format(n)
const dollars = (cents: number) =>
  `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(cents / 100)}`

function heldAt(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Lisbon',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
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
    ['Revenue today', dollars(m.today.revenueCents), `yesterday ${dollars(m.yesterday.revenueCents)}`],
    ['Revenue 7 days', dollars(m.last7.revenueCents), `previous 7 days ${dollars(m.prev7.revenueCents)}`],
    ['Orders 7 days', int(m.last7.orders), `previous 7 days ${int(m.prev7.orders)}`],
    ['Quizzes started 7 days', int(m.last7.starts), `previous 7 days ${int(m.prev7.starts)}`],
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
      `<td style="padding-left:10px;font-size:13px;color:${C.muted};"><strong style="color:${C.ink};">PawCraft</strong> · Agent system</td>` +
      `</tr></table>`,
  )
  parts.push(
    `<h1 style="margin:0 0 6px;font-size:24px;font-weight:600;color:${C.ink};line-height:1.25;">${esc(meeting.title)}</h1>` +
      `<p style="margin:0 0 20px;font-size:13px;color:${C.muted};">Minutes by the Chief of Staff · ${esc(heldAt(meeting.created_at))}</p>`,
  )
  if (meeting.summary) {
    parts.push(`<p style="margin:0 0 24px;font-size:16px;color:${C.text};line-height:1.55;">${esc(meeting.summary)}</p>`)
  }

  if (pending.length > 0) {
    parts.push(
      card(
        `<p style="margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${C.warn};">For review · ${pending.length}</p>` +
          itemList(pending) +
          `<p style="margin:16px 0 0;">${button('Answer', inbox)}</p>`,
        C.warnBg,
      ),
    )
  }
  if (incidents.length > 0) {
    parts.push(
      card(
        `<p style="margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${C.bad};">Open incidents · ${incidents.length}</p>` +
          itemList(incidents),
        C.badBg,
      ),
    )
  }
  if (metrics) parts.push(card(label('Figures') + figures(metrics)))
  if (decisions.length > 0) parts.push(card(label(`Decisions · ${decisions.length}`) + itemList(decisions)))
  if (meeting.body) parts.push(card(label('Minutes') + `<div class="md">${renderMarkdown(meeting.body)}</div>`))
  for (const report of reports) {
    parts.push(card(label(report.title) + `<div class="md">${renderMarkdown(report.body ?? report.summary ?? '')}</div>`))
  }
  if (actions.length > 0) parts.push(card(label(`Done autonomously · ${actions.length}`) + itemList(actions)))
  if (recommendations.length > 0) parts.push(card(label(`Recommendations · ${recommendations.length}`) + itemList(recommendations)))

  parts.push(
    `<p style="margin:24px 0 0;font-size:13px;color:${C.muted};">` +
      `<a href="${esc(page)}" style="color:${C.brand};font-weight:600;text-decoration:none;">Open the meeting in the dashboard →</a></p>` +
      `<p style="margin:12px 0 0;font-size:12px;color:${C.faint};line-height:1.5;">Sent automatically after every leadership meeting. ` +
      `To answer the agents, write a directive in the dashboard: they do not read replies to this email.</p>`,
  )

  const html = `<!doctype html>
<html lang="en">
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

  const lines: string[] = [meeting.title, `Minutes by the Chief of Staff, ${heldAt(meeting.created_at)}`, '']
  if (meeting.summary) lines.push(meeting.summary, '')
  const plain = (title: string, items: SystemItem[]) => {
    if (items.length === 0) return
    lines.push(`${title.toUpperCase()} (${items.length})`)
    for (const item of items) lines.push(`- ${item.title}${item.summary ? `: ${item.summary}` : ''}`)
    lines.push('')
  }
  plain('For review', pending)
  if (pending.length) lines.push(`Answer: ${inbox}`, '')
  plain('Open incidents', incidents)
  plain('Decisions', decisions)
  if (meeting.body) lines.push('MINUTES', '', meeting.body, '')
  for (const report of reports) lines.push(report.title.toUpperCase(), '', report.body ?? report.summary ?? '', '')
  plain('Done autonomously', actions)
  plain('Recommendations', recommendations)
  lines.push(`Dashboard: ${page}`)

  const count = pending.length
  const subject = `${meeting.title}${count ? ` · ${count} for review` : ''}`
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
