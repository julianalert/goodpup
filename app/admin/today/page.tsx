import Link from 'next/link'
import { marked } from 'marked'
import { requireAdmin } from '@/lib/admin-auth'
import { getAdminStats, type AdminStats } from '@/lib/admin-data'
import { getToday, type DecisionRow, type TodayData } from '@/lib/today'
import { PRICE_CENTS } from '@/lib/pricing'
import { approveDecision, logout, rejectDecision, resumeAds } from '../actions'
import { fmtDateTime, fmtInt, fmtMoney } from '../_components/Charts'
import s from '../admin.module.css'

export const metadata = { title: 'Today · PawCraft admin', robots: { index: false } }

// The agents this page expects to hear from, and how often
const AGENTS: { id: string; label: string; every: string; staleAfterHours: number }[] = [
  { id: 'chief', label: 'Chief of staff', every: 'daily', staleAfterHours: 30 },
  { id: 'paid', label: 'Paid traffic', every: 'daily', staleAfterHours: 30 },
  { id: 'organic', label: 'Organic traffic', every: 'weekly', staleAfterHours: 8 * 24 },
  { id: 'conversion', label: 'Conversion', every: 'weekly', staleAfterHours: 8 * 24 },
  { id: 'email', label: 'Email and upsell', every: 'weekly', staleAfterHours: 8 * 24 },
]

const AGENT_LABEL: Record<string, string> = {
  ...Object.fromEntries(AGENTS.map((a) => [a.id, a.label])),
  sensor: 'Spending limits',
  owner: 'You',
  support: 'Support',
}

// The brief is markdown written by an agent. Any HTML in it is shown as text.
function briefHtml(body: string): string {
  return marked.parse(body.replace(/</g, '&lt;'), { async: false })
}

/**
 * /admin/today — the morning page. One screen, made for a phone: how the money
 * went, what the agents want a yes or a no on, what they did by themselves, and
 * whether they are all running. The full report stays at /admin.
 */
export default async function TodayPage() {
  await requireAdmin()

  let stats: AdminStats | null = null
  let today: TodayData | null = null
  let loadError: string | null = null
  try {
    ;[stats, today] = await Promise.all([getAdminStats('7d'), getToday()])
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Failed to load data'
  }

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div className={s.headerLeft}>
          <Link href="/admin/today" className={s.brand}>
            PawCraft <span>today</span>
          </Link>
          <Link href="/admin" className={s.rangeLink}>Full report</Link>
        </div>
        <div className={s.headerRight}>
          <form action={logout}>
            <button type="submit" className={s.logout}>Log out</button>
          </form>
        </div>
      </header>

      <main className={s.main}>
        {loadError && (
          <div className={s.errorBox} role="alert">
            <strong>Couldn&apos;t load data.</strong> {loadError}
          </div>
        )}
        {stats && today && <Today stats={stats} today={today} />}
      </main>
    </div>
  )
}

function Today({ stats, today }: { stats: AdminStats; today: TodayData }) {
  const { totals, revenue, ads } = stats
  const revenueCents = revenue.ok ? revenue.net : totals.paid * PRICE_CENTS
  const afterAds = revenueCents - ads.spendCents
  const adCostPerSale = ads.orders > 0 ? Math.round(ads.spendCents / ads.orders) : null

  if (!today.available) {
    return (
      <div className={s.errorBox} role="status">
        <strong>The agents&apos; tables are not there yet.</strong> Run{' '}
        <code>supabase/migrations/011_autonomy.sql</code> and <code>012_agents.sql</code> in the Supabase SQL Editor.
      </div>
    )
  }

  return (
    <>
      {ads.paused && (
        <div className={s.errorBox} role="status">
          <strong>Every ad campaign is paused{ads.pausedAt ? ` (${fmtDateTime(ads.pausedAt)})` : ''}.</strong>{' '}
          {ads.pausedReason} Nothing restarts until you resume.
          <form action={resumeAds} className={s.actionRow}>
            <button type="submit" className={s.actionButton}>Resume ads</button>
          </form>
        </div>
      )}

      {/* ── The money ────────────────────────────────────────────── */}
      <section className={s.kpis} aria-label="Last 7 days">
        <Tile
          label="Orders · last 7 days"
          value={fmtInt(totals.paid)}
          sub={totals.paid >= 7 ? 'At or above one a day' : `Target: 7 (one a day)`}
        />
        <Tile
          label="Revenue"
          value={fmtMoney(revenueCents)}
          sub={revenue.ok ? 'Net of refunds, from Stripe' : 'Estimate, Stripe unavailable'}
        />
        <Tile label="Ad spend" value={fmtMoney(ads.spendCents)} sub={ads.lastSyncAt ? `${fmtInt(ads.clicks)} clicks` : 'No report from Google Ads yet'} />
        <Tile
          label="Revenue minus ad spend"
          value={fmtMoney(afterAds)}
          sub={
            adCostPerSale === null
              ? 'No order from ads this week'
              : `${fmtMoney(adCostPerSale)} per sale from ads · limit ${fmtMoney(ads.limits.maxCostPerSaleCents)}`
          }
        />
      </section>

      {/* ── Needs you ────────────────────────────────────────────── */}
      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.cardTitle}>Needs you · {fmtInt(today.waiting.length)}</h2>
          <p className={s.cardHint}>
            A yes on an ad change reaches Google Ads within the hour. A yes on anything else is carried out on that
            agent&apos;s next run. A no closes the subject for three weeks.
          </p>
        </div>
        {today.waiting.length === 0 ? (
          <p className={s.empty}>Nothing is waiting for you.</p>
        ) : (
          <div className={s.decisions}>
            {today.waiting.map((d) => (
              <div key={d.id} className={s.decision}>
                <p className={s.decisionMeta}>{AGENT_LABEL[d.agent] ?? d.agent} · {fmtDateTime(d.created_at)}</p>
                <p className={s.decisionTitle}>{d.title}</p>
                {d.detail && <p className={s.decisionDetail}>{d.detail}</p>}
                <div className={s.decisionActions}>
                  <form action={approveDecision}>
                    <input type="hidden" name="id" value={d.id} />
                    <button type="submit" className={s.actionButton}>Approve</button>
                  </form>
                  <form action={rejectDecision}>
                    <input type="hidden" name="id" value={d.id} />
                    <button type="submit" className={s.buttonGhost}>Reject</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── The brief ────────────────────────────────────────────── */}
      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.cardTitle}>Morning brief{today.brief ? ` · ${today.brief.day}` : ''}</h2>
        </div>
        {today.brief ? (
          <div className={s.brief} dangerouslySetInnerHTML={{ __html: briefHtml(today.brief.body) }} />
        ) : (
          <p className={s.empty}>No brief yet. The chief of staff writes one every morning once it is running.</p>
        )}
      </section>

      {/* ── What the system did ──────────────────────────────────── */}
      {today.inProgress.length > 0 && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Approved, being carried out</h2>
          </div>
          <DecisionList rows={today.inProgress} />
        </section>
      )}

      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.cardTitle}>Done in the last 48 hours</h2>
          <p className={s.cardHint}>Everything an agent did by itself, and every proposal you answered.</p>
        </div>
        {today.recent.length === 0 ? <p className={s.empty}>Nothing yet.</p> : <DecisionList rows={today.recent} />}
      </section>

      {/* ── The team ─────────────────────────────────────────────── */}
      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.cardTitle}>The team</h2>
          <p className={s.cardHint}>Each agent&apos;s last run. One that has gone quiet is flagged.</p>
        </div>
        <div className={s.tableWrap}>
          <table className={s.dataTable}>
            <thead>
              <tr>
                <th scope="col">Agent</th>
                <th scope="col">Last run</th>
                <th scope="col">What it did</th>
              </tr>
            </thead>
            <tbody>
              {AGENTS.map((agent) => {
                const run = today.runs.find((r) => r.agent === agent.id)
                const stale = !run || run.ageHours > agent.staleAfterHours
                const bad = stale || run?.status === 'failed'
                return (
                  <tr key={agent.id}>
                    <td><strong>{agent.label}</strong> <span className={s.muted}>· {agent.every}</span></td>
                    <td className={s.nowrap}>
                      {run ? fmtDateTime(run.started_at) : 'Never'}{' '}
                      <span className={`${s.badge} ${bad ? s.badgeBad : run?.status === 'skipped' ? s.badgeNeutral : s.badgeGood}`}>
                        {!run ? 'not started' : stale ? 'quiet' : run.status}
                      </span>
                    </td>
                    <td className={run?.summary ? undefined : s.muted}>{run?.summary ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

function DecisionList({ rows }: { rows: DecisionRow[] }) {
  return (
    <div className={s.decisions}>
      {rows.map((d) => (
        <div key={d.id} className={s.decision}>
          <p className={s.decisionMeta}>
            {AGENT_LABEL[d.agent] ?? d.agent} · {fmtDateTime(d.created_at)} ·{' '}
            <span className={`${s.badge} ${d.status === 'rejected' ? s.badgeNeutral : s.badgeGood}`}>{d.status}</span>
          </p>
          <p className={s.decisionTitle}>{d.title}</p>
          {d.detail && <p className={s.decisionDetail}>{d.detail}</p>}
          {d.outcome && <p className={s.decisionDetail}><strong>Result:</strong> {d.outcome}</p>}
        </div>
      ))}
    </div>
  )
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className={s.tile}>
      <p className={s.tileLabel}>{label}</p>
      <p className={s.tileValue}>{value}</p>
      {sub && <p className={s.tileSub}>{sub}</p>}
    </div>
  )
}
