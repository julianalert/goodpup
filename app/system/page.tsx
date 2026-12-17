import Link from 'next/link'
import { AGENTS, OWNER } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { getSystemMetrics, type SystemMetrics } from '@/lib/system/metrics'
import { listClips } from '@/lib/system/shorts'
import { lastActivityByAgent, listItems } from '@/lib/system/store'
import { sendDirective } from './actions'
import { Avatar } from './_components/avatars'
import { trySystem } from './_components/data'
import {
  AgentsTable,
  Histogram,
  ItemRows,
  Kpi,
  ListCard,
  NotReadyNotice,
  PageHead,
  Prose,
  ShareLines,
  Shell,
  agentHealth,
  change,
  fmtAmount,
  fmtDateTime,
  fmtDay,
  fmtInt,
  fmtMoney,
  fmtPct,
  fmtToday,
} from './_components/ui'
import s from './system.module.css'

const HOUR_MS = 3_600_000
const CHART_DAYS = 14

async function loadSystem() {
  const since48h = new Date(Date.now() - 48 * HOUR_MS).toISOString()
  const [pending, lastActivity, meetings, reports, actions, recommendations, incidents, ownerDirectives, clips] = await Promise.all([
    listItems({ types: ['approval'], statuses: ['pending'], limit: 20 }),
    lastActivityByAgent(),
    listItems({ types: ['meeting'], limit: 1 }),
    listItems({ types: ['report'], agent: 'chief-of-staff', limit: 1, withBody: true }),
    listItems({ types: ['action'], since: since48h, limit: 8 }),
    listItems({ types: ['recommendation'], statuses: ['open'], limit: 8 }),
    listItems({ types: ['incident'], statuses: ['open'], limit: 10 }),
    listItems({ types: ['directive'], agent: OWNER, statuses: ['open'], limit: 6 }),
    // Short-form clips the owner has not reviewed yet; a failed read never hides the rest of the page
    listClips({ limit: 60 }).then((all) => all.filter((clip) => clip.status === 'review'), () => []),
  ])
  const meeting = meetings[0] ?? null
  const decisions = meeting ? await listItems({ types: ['decision'], parentId: meeting.id, limit: 20 }) : []
  return { pending, lastActivity, meeting, decisions, report: reports[0] ?? null, actions, recommendations, incidents, ownerDirectives, clips }
}

type SystemData = Awaited<ReturnType<typeof loadSystem>>

export default async function SituationPage() {
  const base = await requireSystem()

  const [metricsResult, system] = await Promise.all([
    getSystemMetrics().then(
      (value) => ({ value, error: null as string | null }),
      (err) => ({ value: null as SystemMetrics | null, error: err instanceof Error ? err.message : 'Figures unavailable' }),
    ),
    trySystem(loadSystem),
  ])

  const data: SystemData | null = system.ready ? system.value : null
  const metrics = metricsResult.value
  const journal = (type: string) => `${systemPath(base, '/journal')}?type=${type}`

  return (
    <Shell base={base} active="situation" pending={data?.pending.length ?? 0} clips={data?.clips.length ?? 0}>
      <PageHead title="Situation" lead={`${fmtToday()} · ${teamLine(data)} · live figures, UTC days`}>
        <Link href={systemPath(base, '/journal')} className={s.btn}>
          Open the journal
        </Link>
        <a href="#directive" className={`${s.btn} ${s.btnPrimary}`}>
          Give a directive
        </a>
      </PageHead>

      {!system.ready && <NotReadyNotice />}
      {metricsResult.error && <p className={s.errorBox}>Figures unavailable · {metricsResult.error}</p>}
      {metrics?.stripeError && <p className={s.errorBox}>Stripe is not answering ({metrics.stripeError}) · orders and revenue are missing.</p>}

      {/* ── What needs the owner ── */}
      {(data || (metrics && metrics.deliveryIssues.length > 0)) && <h2 className={s.sectionLabel}>Needs you</h2>}

      {data && (
        <ListCard
          title="To approve"
          counter={data.pending.length > 0 ? `${data.pending.length} pending` : undefined}
          link={{ href: systemPath(base, '/inbox'), label: 'Manage all' }}
        >
          <ItemRows items={data.pending.slice(0, 5)} base={base} empty="Nothing is waiting for your decision." showType={false} action="Decide" />
          {data.pending.length > 5 && <p className={s.cardFoot}>+ {data.pending.length - 5} more requests</p>}
        </ListCard>
      )}

      {data && data.clips.length > 0 && (
        <ListCard
          title="Clips to review"
          counter={`${data.clips.length} waiting`}
          link={{ href: systemPath(base, '/shorts'), label: 'Review all' }}
        >
          <ul className={s.rows}>
            {data.clips.slice(0, 5).map((clip) => (
              <li key={clip.id} className={`${s.row} ${s.rowWho}`}>
                <Avatar slug="shorts" size={36} />
                <div className={s.rowMain}>
                  <Link href={systemPath(base, `/shorts/${clip.id}`)} className={s.rowTitle}>
                    {clip.title}
                  </Link>
                  <p className={s.rowSub}>{clip.hook.text}</p>
                </div>
                <div className={s.rowSide}>
                  <span>
                    {fmtDay(clip.date)} · {clip.duration} s
                  </span>
                  <Link href={systemPath(base, `/shorts/${clip.id}`)} className={`${s.btn} ${s.btnSmall}`}>
                    Watch
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          {data.clips.length > 5 && <p className={s.cardFoot}>+ {data.clips.length - 5} more clips</p>}
        </ListCard>
      )}

      {data && data.incidents.length > 0 && (
        <ListCard
          title="Incidents"
          counter={`${data.incidents.length} open`}
          link={{ href: journal('incident'), label: 'All incidents' }}
        >
          <ItemRows items={data.incidents} base={base} empty="" showType={false} action="Check" />
        </ListCard>
      )}

      {metrics && metrics.deliveryIssues.length > 0 && (
        <ListCard title="Failed or late deliveries" counter={`${metrics.deliveryIssues.length} to check`} meta="paid, not delivered after 20 min">
          <ul className={s.rows}>
            {metrics.deliveryIssues.map((issue) => (
              <li key={`${issue.kind}-${issue.session_id}-${issue.what}`} className={s.row}>
                <div className={s.rowMain}>
                  <span className={s.rowTitle}>{issue.what}</span>
                  {issue.lastError && <p className={s.rowSub}>{issue.lastError}</p>}
                </div>
                <div className={s.rowSide}>
                  <span className={`${s.status} ${s.statusWarn}`}>
                    <span className={`${s.dot} ${s.dotWarn}`} aria-hidden="true" />
                    {issue.status} · {issue.attempts} attempt{issue.attempts === 1 ? '' : 's'}
                  </span>
                  <span>since {fmtDateTime(issue.since)}</span>
                  <span className={s.mono}>{issue.session_id.slice(0, 8)}</span>
                </div>
              </li>
            ))}
          </ul>
        </ListCard>
      )}

      {/* ── The figures, live ── */}
      {metrics && (
        <>
          <h2 className={s.sectionLabel}>Figures</h2>
          <Figures metrics={metrics} />
        </>
      )}

      {/* ── What the agents said and did ── */}
      {data && (
        <>
          <h2 className={s.sectionLabel}>The agents</h2>
          <div className={s.grid2}>
            <section className={s.card}>
              <div className={s.cardHead}>
                <h3 className={s.cardTitle}>Latest meeting</h3>
                {data.meeting && (
                  <Link href={systemPath(base, `/items/${data.meeting.id}`)} className={s.linkAction}>
                    Minutes →
                  </Link>
                )}
              </div>
              {data.meeting ? (
                <>
                  <p className={s.cardMeta}>
                    <strong>{data.meeting.title}</strong> · {fmtDateTime(data.meeting.created_at)}
                  </p>
                  {data.meeting.summary && <p className={s.body}>{data.meeting.summary}</p>}
                  {data.decisions.length > 0 && (
                    <div className={s.lines}>
                      {data.decisions.map((d) => (
                        <div key={d.id} className={s.line}>
                          <Link href={systemPath(base, `/items/${d.id}`)} className={s.rowTitle}>
                            {d.title}
                          </Link>
                          {d.summary && <p className={s.rowSub}>{d.summary}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className={s.empty}>No meeting yet · the leadership meets at 8:30 and 18:30.</p>
              )}
            </section>

            <section className={s.card}>
              <div className={s.cardHead}>
                <h3 className={s.cardTitle}>Chief of Staff&apos;s report</h3>
                {data.report && (
                  <Link href={systemPath(base, `/items/${data.report.id}`)} className={s.linkAction}>
                    Read in full →
                  </Link>
                )}
              </div>
              {data.report ? (
                <>
                  <p className={s.cardMeta}>
                    <strong>{data.report.title}</strong> · {fmtDateTime(data.report.created_at)}
                  </p>
                  {data.report.summary ? <p className={s.body}>{data.report.summary}</p> : <Prose markdown={data.report.body?.slice(0, 900)} />}
                </>
              ) : (
                <p className={s.empty}>The first report comes after the evening meeting.</p>
              )}
            </section>
          </div>

          <div className={s.grid2}>
            <ListCard title="Done autonomously" meta="last 48 hours" link={{ href: journal('action'), label: 'See all' }}>
              <ItemRows items={data.actions} base={base} empty="No autonomous action in the last 48 hours." showType={false} />
            </ListCard>
            <ListCard
              title="Recommendations"
              counter={data.recommendations.length > 0 ? `${data.recommendations.length} open` : undefined}
              counterQuiet
              link={{ href: journal('recommendation'), label: 'See all' }}
            >
              <ItemRows items={data.recommendations} base={base} empty="No open recommendation." showType={false} />
            </ListCard>
          </div>
        </>
      )}

      {/* ── The team ── */}
      <h2 className={s.sectionLabel}>Team</h2>
      <ListCard title="Agents" meta={`${AGENTS.length} agents`} link={{ href: systemPath(base, '/agents'), label: 'Org chart' }}>
        <AgentsTable agents={AGENTS} lastActivity={data?.lastActivity ?? {}} base={base} />
      </ListCard>

      {/* ── Talk to the agents ── */}
      {data && (
        <>
          <h2 className={s.sectionLabel} id="directive">
            Directive
          </h2>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h3 className={s.cardTitle}>Give the agents a directive</h3>
              <span className={s.cardMeta}>read at their next run · outranks their priorities</span>
            </div>
            <form action={sendDirective} className={s.form}>
              <input type="hidden" name="back" value={systemPath(base, '/')} />
              <label className={s.srOnly} htmlFor="message">
                Your directive
              </label>
              <textarea id="message" name="message" className={s.textarea} required placeholder="This week, the puppy quiz comes first. Do not touch the home page." />
              <div className={s.formRow}>
                <label className={s.label} htmlFor="to">
                  To
                </label>
                <select id="to" name="to" className={s.select} defaultValue="">
                  <option value="">All agents</option>
                  {AGENTS.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <label className={s.check}>
                  <input type="checkbox" name="urgent" /> Urgent
                </label>
                <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>
                  Send
                </button>
              </div>
            </form>
          </section>
          {data.ownerDirectives.length > 0 && (
            <ListCard title="Your open directives" counter={`${data.ownerDirectives.length}`} counterQuiet link={{ href: journal('directive'), label: 'See all' }}>
              <ItemRows items={data.ownerDirectives} base={base} empty="" showType={false} />
            </ListCard>
          )}
        </>
      )}
    </Shell>
  )
}

/** "5 agents on time", "2 agents late", or that nothing has run yet */
function teamLine(data: SystemData | null): string {
  if (!data) return `${AGENTS.length} agents`
  const states = AGENTS.map((a) => agentHealth(a, data.lastActivity[a.slug]).state)
  const late = states.filter((x) => x === 'late').length
  const never = states.filter((x) => x === 'never').length
  if (never === AGENTS.length) return 'the agents have not run yet'
  if (late > 0) return `${late} agent${late > 1 ? 's' : ''} late`
  if (never > 0) return `${AGENTS.length - never} agents on time, ${never} not run yet`
  return `${AGENTS.length} agents on time`
}

function Figures({ metrics: m }: { metrics: SystemMetrics }) {
  const issues = m.deliveryIssues.length
  const revenueDay = change(m.today.revenueCents, m.yesterday.revenueCents)
  const revenueWeek = change(m.last7.revenueCents, m.prev7.revenueCents)
  const ordersWeek = change(m.last7.orders, m.prev7.orders)
  const startsWeek = change(m.last7.starts, m.prev7.starts)

  const days = m.days.slice(-CHART_DAYS)
  const avgRevenue = days.reduce((sum, d) => sum + d.revenueCents, 0) / days.length
  const avgStarts = days.reduce((sum, d) => sum + d.starts, 0) / days.length

  // The funnel of the quizzes opened in the last 7 days: every line is a share of the opens
  const week = m.last7
  const paid = m.quizzes7d.reduce((sum, q) => sum + q.paid, 0)
  const share = (n: number) => (week.opens > 0 ? n / week.opens : 0)
  const funnel = [
    { label: 'Quizzes opened', n: week.opens },
    { label: 'Quizzes started', n: week.starts },
    { label: 'Emails left', n: week.emails },
    { label: 'Checkouts started', n: week.checkouts },
    { label: 'Paid', n: paid },
  ].map((line) => ({ label: line.label, value: fmtInt(line.n), share: fmtPct(share(line.n)), ratio: share(line.n) }))

  const sources = m.sources7d.slice(0, 6).map((row) => ({
    label: row.label,
    value: `${fmtInt(row.opens)} opened · ${fmtInt(row.paid)} paid`,
    share: fmtPct(share(row.opens)),
    ratio: share(row.opens),
  }))

  return (
    <>
      <section className={s.kpis} aria-label="Key figures">
        <Kpi
          label="Revenue today"
          value={fmtAmount(m.today.revenueCents)}
          prefix="$"
          chip={revenueDay.label}
          chipTone={revenueDay.tone}
          context={`yesterday: ${fmtMoney(m.yesterday.revenueCents)}`}
        />
        <Kpi
          label="Revenue 7 days"
          value={fmtAmount(m.last7.revenueCents)}
          prefix="$"
          chip={revenueWeek.label}
          chipTone={revenueWeek.tone}
          context={`previous 7 days: ${fmtMoney(m.prev7.revenueCents)}`}
        />
        <Kpi
          label="Orders 7 days"
          value={fmtInt(m.last7.orders)}
          chip={ordersWeek.label}
          chipTone={ordersWeek.tone}
          context={`previous 7 days: ${fmtInt(m.prev7.orders)} · ${fmtInt(m.last7.addonOrders)} add-on${m.last7.addonOrders === 1 ? '' : 's'}`}
        />
        <Kpi
          label="Quizzes started 7 days"
          value={fmtInt(m.last7.starts)}
          chip={startsWeek.label}
          chipTone={startsWeek.tone}
          context={`previous 7 days: ${fmtInt(m.prev7.starts)} · today ${fmtInt(m.today.starts)}`}
        />
        <Kpi
          label="Failed deliveries"
          value={fmtInt(issues)}
          tone={issues > 0 ? 'bad' : 'good'}
          chip={issues > 0 ? 'to check' : 'all delivered'}
          chipTone={issues > 0 ? 'warn' : 'flat'}
          context={`${fmtInt(m.planHealth.ready)} plans delivered in 30 days`}
        />
      </section>

      <div className={s.grid2}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Revenue per day</h3>
            <span className={s.cardMeta}>
              Average <strong>{fmtMoney(Math.round(avgRevenue))}</strong> / day · {CHART_DAYS} days
            </span>
          </div>
          <Histogram title="Revenue per day, in dollars" points={days.map((d) => ({ date: d.date, value: d.revenueCents }))} format={fmtAmount} />
        </section>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Quiz funnel</h3>
            <span className={s.cardMeta}>7 days · as a % of quizzes opened</span>
          </div>
          <ShareLines lines={funnel} />
        </section>
      </div>

      <div className={s.grid2}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Quizzes started per day</h3>
            <span className={s.cardMeta}>
              Average <strong>{avgStarts.toLocaleString('en-US', { maximumFractionDigits: 1 })}</strong> / day · {CHART_DAYS} days
            </span>
          </div>
          <Histogram title="Quizzes started per day" points={days.map((d) => ({ date: d.date, value: d.starts }))} format={fmtInt} />
        </section>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Traffic sources</h3>
            <span className={s.cardMeta}>7 days · as a % of quizzes opened</span>
          </div>
          {sources.length > 0 ? <ShareLines lines={sources} /> : <p className={s.empty}>No quiz opened in the period.</p>}
        </section>
      </div>
    </>
  )
}
