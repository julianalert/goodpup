import Link from 'next/link'
import {
  OWNER,
  PRIORITY_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  agentName,
  type AgentDef,
  type Priority,
} from '@/lib/system/agents'
import { systemPath } from '@/lib/system/auth'
import { countLinksForOwner } from '@/lib/system/links'
import { renderMarkdown } from '@/lib/system/markdown'
import type { SystemItem } from '@/lib/system/store'
import { addNote, closeItem, decide, logout } from '../actions'
import { Avatar } from './avatars'
import { HeaderMenu } from './menu'
import s from '../system.module.css'

// ── Formats (en-US, a 24-hour clock, the owner's timezone) ─────────────────
// Commas for thousands, a real minus sign, an explicit + on a positive change,
// "–" for a missing value: the rules of the design system (system.module.css).

const LOCALE = 'en-US'
const TZ = 'Europe/Lisbon'
const MINUS = '−'
export const MISSING = '–'

export function fmtInt(n: number): string {
  return n.toLocaleString(LOCALE).replace('-', MINUS)
}

/** Dollars without the sign: the unit is set beside the value, in grey */
export function fmtAmount(cents: number): string {
  return (cents / 100)
    .toLocaleString(LOCALE, { minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })
    .replace('-', MINUS)
}

export function fmtMoney(cents: number): string {
  return cents < 0 ? `${MINUS}$${fmtAmount(-cents)}` : `$${fmtAmount(cents)}`
}

export function fmtPct(ratio: number): string {
  return `${(ratio * 100).toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString(LOCALE, { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

export function fmtDay(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'short' })
}

export function fmtDayNumber(isoDate: string): string {
  return String(Number(isoDate.slice(8, 10)))
}

export function fmtToday(): string {
  return new Date().toLocaleDateString(LOCALE, { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })
}

export function fmtAgo(iso: string): string {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours} h ago`
  return `${Math.round(hours / 24)} days ago`
}

/** A change against a previous value: "+12%", "−40%", or "new" when there is no base */
export function change(now: number, before: number): { label: string; tone: 'good' | 'bad' | 'flat' } {
  if (before === 0) return now === 0 ? { label: '0%', tone: 'flat' } : { label: 'new', tone: 'good' }
  const delta = Math.round(((now - before) / before) * 100)
  if (delta === 0) return { label: '0%', tone: 'flat' }
  return { label: `${delta > 0 ? '+' : MINUS}${Math.abs(delta).toLocaleString(LOCALE)}%`, tone: delta > 0 ? 'good' : 'bad' }
}

// ── Frame ──────────────────────────────────────────────────────────────────

export type NavKey = 'dashboard' | 'journal' | 'inbox' | 'shorts' | 'links' | 'agents'

/** The agents' work that comes back to the owner, under "Tasks" in the header */
const TASKS: { key: NavKey; label: string; sub: string; path: string }[] = [
  { key: 'shorts', label: 'Shorts', sub: 'Clips for TikTok and Instagram', path: '/shorts' },
  { key: 'links', label: 'Links', sub: 'Link building: emails and tasks', path: '/links' },
]

function Waiting({ n, label }: { n: number; label: string }) {
  if (n <= 0) return null
  return (
    <span className={s.counter} aria-label={`${n} ${label}`}>
      {n}
    </span>
  )
}

function Caret() {
  return (
    <svg className={s.caret} viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Brand() {
  return (
    <>
      <span className={s.logo} aria-hidden="true">
        P
      </span>
      <span className={s.brandText}>
        <span className={s.brandName}>PawCraft</span>
        <span className={s.brandSub}>Agent system</span>
      </span>
    </>
  )
}

export async function Shell({
  base,
  active,
  pending = 0,
  clips = 0,
  children,
}: {
  base: string
  active: NavKey | null
  /** Approvals waiting for the owner */
  pending?: number
  /** Short-form clips waiting for the owner's review */
  clips?: number
  children: React.ReactNode
}) {
  // Emails and tasks of the Link Builder that wait for the owner: read here, so no page has to pass it
  const links = await countLinksForOwner()
  const waiting: Partial<Record<NavKey, number>> = { shorts: clips, links }
  const tasksActive = TASKS.some((task) => task.key === active)
  const tasksWaiting = TASKS.reduce((sum, task) => sum + (waiting[task.key] ?? 0), 0)

  const navLink = (key: NavKey, label: string, path: string, counter?: React.ReactNode) => (
    <Link
      href={systemPath(base, path)}
      className={`${s.navLink} ${key === active ? s.navActive : ''}`}
      aria-current={key === active ? 'page' : undefined}
    >
      {label}
      {counter}
    </Link>
  )

  return (
    <div className={s.page}>
      <header className={s.header}>
        <Link href={systemPath(base, '/')} className={s.brand}>
          <Brand />
        </Link>
        <nav className={s.nav} aria-label="Sections">
          {navLink('dashboard', 'Dashboard', '/')}
          {navLink('journal', 'Journal', '/journal')}
          {navLink('inbox', 'For review', '/inbox', <Waiting n={pending} label="pending" />)}
          <HeaderMenu
            triggerClass={`${s.navLink} ${s.navButton} ${tasksActive ? s.navActive : ''}`}
            trigger={
              <>
                Tasks
                <Waiting n={tasksWaiting} label="waiting for you" />
                <Caret />
              </>
            }
          >
            {TASKS.map((task) => (
              <Link
                key={task.key}
                href={systemPath(base, task.path)}
                className={`${s.menuItem} ${task.key === active ? s.menuItemActive : ''}`}
                aria-current={task.key === active ? 'page' : undefined}
              >
                <span className={s.menuItemText}>
                  {task.label}
                  <span className={s.menuItemSub}>{task.sub}</span>
                </span>
                <Waiting n={waiting[task.key] ?? 0} label="waiting for you" />
              </Link>
            ))}
          </HeaderMenu>
        </nav>
        <div className={s.headerRight}>
          <HeaderMenu
            align="right"
            label="Your menu"
            triggerClass={`${s.userTrigger} ${active === 'agents' ? s.userTriggerActive : ''}`}
            trigger={
              <>
                <Avatar slug="owner" size={34} />
                <Caret />
              </>
            }
          >
            <div className={s.menuHead}>
              <Avatar slug="owner" size={40} />
              <span className={s.menuItemText}>
                <strong>{agentName(OWNER)}</strong>
                <span className={s.menuItemSub}>Founder</span>
              </span>
            </div>
            <div className={s.menuSep} />
            <Link
              href={systemPath(base, '/agents')}
              className={`${s.menuItem} ${active === 'agents' ? s.menuItemActive : ''}`}
              aria-current={active === 'agents' ? 'page' : undefined}
            >
              Agents
            </Link>
            <div className={s.menuSep} />
            <form action={logout}>
              <button type="submit" className={s.menuItem}>
                Sign out
              </button>
            </form>
          </HeaderMenu>
        </div>
      </header>
      <main className={s.main}>{children}</main>
    </div>
  )
}

export function PageHead({ title, lead, children }: { title: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={s.pageHead}>
      <div className={s.pageHeadText}>
        <h1 className={s.pageTitle}>{title}</h1>
        {lead && <p className={s.pageLead}>{lead}</p>}
      </div>
      {children && <div className={s.pageActions}>{children}</div>}
    </div>
  )
}

/** Shown while supabase/migrations/011_system.sql has not been run */
export function NotReadyNotice() {
  return (
    <p className={s.notice} role="status">
      The agents&apos; table does not exist in Supabase yet. Run <code>supabase/migrations/011_system.sql</code> in the SQL
      editor: meetings, reports and approvals will show up after the agents&apos; first run. The figures are already
      live.
    </p>
  )
}

// ── Chips ──────────────────────────────────────────────────────────────────

const STATUS_TONE: Record<string, string> = {
  approved: s.chipGood,
  done: s.chipGood,
  resolved: s.chipGood,
  rejected: s.chipBad,
  pending: s.chipWarn,
  open: s.chipWarn,
}

export function StatusChip({ item }: { item: SystemItem }) {
  // "Logged" and "Active" say nothing: only a status that can change is shown
  if (item.status === 'logged' || item.status === 'active') return null
  return <span className={`${s.chip} ${STATUS_TONE[item.status] ?? ''}`}>{STATUS_LABELS[item.status] ?? item.status}</span>
}

export function PriorityStatus({ item }: { item: SystemItem }) {
  if (item.priority !== 'high' && item.priority !== 'urgent') return null
  const urgent = item.priority === 'urgent'
  return (
    <span className={`${s.status} ${urgent ? s.statusBad : s.statusWarn}`}>
      <span className={`${s.dot} ${urgent ? s.dotBad : s.dotWarn}`} aria-hidden="true" />
      {PRIORITY_LABELS[item.priority as Priority]} priority
    </span>
  )
}

/** One colour per kind of item (system.module.css, "Kind of item"); memory stays neutral */
const TYPE_CLASS: Record<string, string> = {
  report: s.typeReport,
  meeting: s.typeMeeting,
  decision: s.typeDecision,
  action: s.typeAction,
  recommendation: s.typeRecommendation,
  approval: s.typeApproval,
  incident: s.typeIncident,
  directive: s.typeDirective,
}

export function TypeChip({ item }: { item: SystemItem }) {
  return <span className={`${s.chip} ${TYPE_CLASS[item.type] ?? ''}`}>{TYPE_LABELS[item.type]?.one ?? item.type}</span>
}

// ── Items ──────────────────────────────────────────────────────────────────

export function ItemRow({
  item,
  base,
  showType = true,
  action,
}: {
  item: SystemItem
  base: string
  showType?: boolean
  /** Label of a small button on the right that opens the item, e.g. "Decide" */
  action?: string
}) {
  const href = systemPath(base, `/items/${item.id}`)
  return (
    <li className={`${s.row} ${s.rowWho}`}>
      <Avatar slug={item.agent} size={36} />
      <div className={s.rowMain}>
        <div className={s.rowTop}>
          {showType && <TypeChip item={item} />}
          <Link href={href} className={s.rowTitle}>
            {item.title}
          </Link>
          <StatusChip item={item} />
        </div>
        {item.summary && <p className={s.rowSub}>{item.summary}</p>}
        {item.owner_note && <p className={s.rowNote}>Your note · {item.owner_note}</p>}
      </div>
      <div className={s.rowSide}>
        <PriorityStatus item={item} />
        <span>
          {agentName(item.agent)}
          {item.to_agent ? ` → ${agentName(item.to_agent)}` : ''} · {fmtDateTime(item.created_at)}
        </span>
        {action && (
          <Link href={href} className={`${s.btn} ${s.btnSmall}`}>
            {action}
          </Link>
        )}
      </div>
    </li>
  )
}

export function ItemRows({
  items,
  base,
  empty,
  showType = true,
  action,
}: {
  items: SystemItem[]
  base: string
  empty: string
  showType?: boolean
  action?: string
}) {
  if (items.length === 0) return <p className={s.empty}>{empty}</p>
  return (
    <ul className={s.rows}>
      {items.map((item) => (
        <ItemRow key={item.id} item={item} base={base} showType={showType} action={action} />
      ))}
    </ul>
  )
}

/** A flush card: a title bar (with an optional counter and an action link), then rows */
export function ListCard({
  title,
  counter,
  counterQuiet,
  meta,
  link,
  children,
}: {
  title: string
  counter?: string
  /** A neutral counter instead of the amber one */
  counterQuiet?: boolean
  meta?: React.ReactNode
  link?: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <section className={`${s.card} ${s.cardFlush}`}>
      <div className={s.cardBar}>
        <div className={s.cardTitleRow}>
          <h2 className={s.cardTitle}>{title}</h2>
          {counter && <span className={`${s.counter} ${counterQuiet ? s.counterQuiet : ''}`}>{counter}</span>}
        </div>
        {link ? (
          <Link href={link.href} className={s.linkAction}>
            {link.label} →
          </Link>
        ) : (
          meta && <span className={s.cardMeta}>{meta}</span>
        )}
      </div>
      {children}
    </section>
  )
}

export function Prose({ markdown }: { markdown: string | null | undefined }) {
  if (!markdown) return null
  // renderMarkdown escapes raw HTML and restricts links (lib/system/markdown.ts)
  return <div className={s.prose} dangerouslySetInnerHTML={{ __html: renderMarkdown(markdown) }} />
}

/** Approve or reject, with an optional note the agents read on their next run */
export function DecisionForm({ item, back }: { item: SystemItem; back: string }) {
  return (
    <form action={decide} className={s.form}>
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="back" value={back} />
      <label className={s.label} htmlFor={`note-${item.id}`}>
        Note for the agents (optional)
      </label>
      <textarea id={`note-${item.id}`} name="note" className={s.textarea} placeholder="A condition, a detail, the reason for a rejection…" />
      <div className={s.formRow}>
        <button type="submit" name="decision" value="approved" className={`${s.btn} ${s.btnPrimary}`}>
          Approve
        </button>
        <button type="submit" name="decision" value="rejected" className={s.btn}>
          Reject
        </button>
      </div>
    </form>
  )
}

/** The owner answers a recommendation or an incident: an optional note, and the button that closes it */
export function ReplyForm({ item, back }: { item: SystemItem; back: string }) {
  const incident = item.type === 'incident'
  return (
    <form action={closeItem} className={s.form}>
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="back" value={back} />
      <label className={s.label} htmlFor={`note-${item.id}`}>
        Note for the agents (optional)
      </label>
      <textarea
        id={`note-${item.id}`}
        name="note"
        className={s.textarea}
        placeholder={incident ? 'What was done, what is left to watch…' : 'What you did, what you found, why you set it aside…'}
      />
      <div className={s.formRow}>
        {incident ? (
          <button type="submit" name="status" value="resolved" className={`${s.btn} ${s.btnPrimary}`}>
            Mark as resolved
          </button>
        ) : (
          <>
            <button type="submit" name="status" value="done" className={`${s.btn} ${s.btnPrimary}`}>
              Mark as done
            </button>
            <button type="submit" name="status" value="dismissed" className={s.btn}>
              Dismiss
            </button>
          </>
        )}
      </div>
    </form>
  )
}

/** A note added after the fact, on a recommendation or an incident closed without one */
export function NoteForm({ item, back }: { item: SystemItem; back: string }) {
  return (
    <form action={addNote} className={s.form}>
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="back" value={back} />
      <label className={s.label} htmlFor={`note-${item.id}`}>
        Note for the agents
      </label>
      <textarea id={`note-${item.id}`} name="note" className={s.textarea} required placeholder="What you did, what you found…" />
      <div className={s.formRow}>
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>
          Save the note
        </button>
      </div>
    </form>
  )
}

/** One button that closes a recommendation, an incident or a directive */
export function CloseButton({ item, status, label, back }: { item: SystemItem; status: string; label: string; back: string }) {
  return (
    <form action={closeItem}>
      <input type="hidden" name="id" value={item.id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="back" value={back} />
      <button type="submit" className={s.btn}>
        {label}
      </button>
    </form>
  )
}

// ── Agents ─────────────────────────────────────────────────────────────────

export type AgentHealth = { state: 'ok' | 'late' | 'never'; label: string }

/** On time, late, or never run: from the last thing the agent wrote and how often it is meant to work */
export function agentHealth(agent: AgentDef, lastActivity: string | undefined): AgentHealth {
  if (!lastActivity) return { state: 'never', label: 'Not run yet' }
  const hours = (Date.now() - new Date(lastActivity).getTime()) / 3_600_000
  return hours > agent.maxSilenceHours
    ? { state: 'late', label: `Late · ${fmtAgo(lastActivity)}` }
    : { state: 'ok', label: `On time · ${fmtAgo(lastActivity)}` }
}

export function HealthStatus({ health }: { health: AgentHealth }) {
  return (
    <span className={`${s.status} ${health.state === 'late' ? s.statusBad : ''}`}>
      <span className={`${s.dot} ${health.state === 'ok' ? s.dotGood : health.state === 'late' ? s.dotBad : ''}`} aria-hidden="true" />
      {health.label}
    </span>
  )
}

export function AgentWho({ agent, size = 36 }: { agent: AgentDef; size?: number }) {
  return (
    <span className={s.who}>
      <Avatar slug={agent.slug} size={size} />
      <span className={s.whoText}>
        <span className={s.whoName}>{agent.name}</span>
        <span className={s.whoRole}>{agent.role}</span>
      </span>
    </span>
  )
}

/** The team as a table: who, reports to, rhythm, state */
export function AgentsTable({
  agents,
  lastActivity,
  base,
}: {
  agents: AgentDef[]
  lastActivity: Record<string, string>
  base: string
}) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Agent</th>
            <th scope="col">Reports to</th>
            <th scope="col">Schedule</th>
            <th scope="col">State</th>
            <th scope="col" aria-label="Open" />
          </tr>
        </thead>
        <tbody>
          {agents.map((agent) => (
            <tr key={agent.slug}>
              <td>
                <AgentWho agent={agent} />
              </td>
              <td>{agentName(agent.reportsTo)}</td>
              <td>{agent.cadence}</td>
              <td>
                <HealthStatus health={agentHealth(agent, lastActivity[agent.slug])} />
              </td>
              <td className={s.num}>
                <Link href={systemPath(base, `/agents/${agent.slug}`)} className={`${s.btn} ${s.btnSmall}`}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Figures ────────────────────────────────────────────────────────────────

export function Kpi({
  label,
  value,
  prefix,
  unit,
  tone,
  chip,
  chipTone,
  context,
}: {
  label: string
  value: string
  /** A unit set before the value, in grey: "$" */
  prefix?: string
  unit?: string
  /** Colour of the value: only when the figure itself is good, bad or to check */
  tone?: 'good' | 'bad' | 'warn'
  chip?: string
  chipTone?: 'good' | 'bad' | 'warn' | 'flat'
  context?: string
}) {
  const chipClass = chipTone === 'good' ? s.chipGood : chipTone === 'bad' ? s.chipBad : chipTone === 'warn' ? s.chipWarn : ''
  return (
    <div className={s.kpi}>
      <p className={s.kpiLabel}>{label}</p>
      <div className={s.kpiFigure}>
        {prefix && <span className={`${s.kpiUnit} ${s.kpiPrefix}`}>{prefix}</span>}
        <span className={`${s.kpiValue} ${tone ? s[tone] : ''}`}>{value}</span>
        {unit && <span className={s.kpiUnit}>{unit}</span>}
      </div>
      <div className={s.kpiContext}>
        {chip && <span className={`${s.chip} ${chipClass}`}>{chip}</span>}
        {context && <span>{context}</span>}
      </div>
    </div>
  )
}

/** Label, value, share and a thin bar per line: a funnel, a breakdown */
export function ShareLines({ lines }: { lines: { label: string; value: string; share: string; ratio: number }[] }) {
  return (
    <div className={s.lines}>
      {lines.map((line) => (
        <div key={line.label} className={s.line}>
          <div className={s.lineTop}>
            <span className={s.lineLabel}>{line.label}</span>
            <span className={s.lineValues}>
              <span className={s.lineValue}>{line.value}</span>
              <span className={s.lineShare}>{line.share}</span>
            </span>
          </div>
          <div className={s.track}>
            <div className={s.trackFill} style={{ width: `${Math.min(100, Math.max(0, line.ratio * 100))}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * One series over days, on one axis: light bars, the last day in petrol, the average
 * as a dashed line, the value above each bar that has one and the full reading on hover.
 */
export function Histogram({
  title,
  points,
  format,
}: {
  title: string
  points: { date: string; value: number }[]
  format: (value: number) => string
}) {
  const max = Math.max(...points.map((p) => p.value), 0)
  const average = points.reduce((sum, p) => sum + p.value, 0) / Math.max(points.length, 1)
  // The plot is 190px high with 20px kept for the value labels above the tallest bar
  const AREA = 150
  const height = (value: number) => (max > 0 ? Math.max(Math.round((value / max) * AREA), value > 0 ? 3 : 0) : 0)

  return (
    <figure className={s.chart}>
      <div className={s.chartPlot} aria-hidden="true">
        {max > 0 && <div className={s.chartAvg} style={{ bottom: Math.round((average / max) * AREA) }} />}
        {points.map((p, i) => (
          <div key={p.date} className={`${s.chartCol} ${i === points.length - 1 ? s.chartLast : ''}`}>
            {p.value > 0 && <span className={s.chartVal}>{format(p.value)}</span>}
            <div className={s.chartBar} style={{ height: height(p.value) }} />
            <span className={s.chartTip}>
              {fmtDay(p.date)} · {format(p.value)}
            </span>
          </div>
        ))}
      </div>
      <div className={s.chartAxis} aria-hidden="true">
        {points.map((p, i) => (
          <span key={p.date} className={s.chartTick}>
            {i === 0 || p.date.endsWith('-01') ? fmtDay(p.date) : fmtDayNumber(p.date)}
          </span>
        ))}
      </div>
      {/* The same data for a screen reader */}
      <table className={s.srOnly}>
        <caption>{title}</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <th scope="row">{fmtDay(p.date)}</th>
              <td>{format(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
