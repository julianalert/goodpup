import Link from 'next/link'
import { AGENTS, OWNER } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { getSystemMetrics, type SystemMetrics } from '@/lib/system/metrics'
import { lastActivityByAgent, listItems } from '@/lib/system/store'
import { sendDirective } from './actions'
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
  const [pending, lastActivity, meetings, reports, actions, recommendations, incidents, consignes] = await Promise.all([
    listItems({ types: ['approval'], statuses: ['pending'], limit: 20 }),
    lastActivityByAgent(),
    listItems({ types: ['meeting'], limit: 1 }),
    listItems({ types: ['report'], agent: 'chief-of-staff', limit: 1, withBody: true }),
    listItems({ types: ['action'], since: since48h, limit: 8 }),
    listItems({ types: ['recommendation'], statuses: ['open'], limit: 8 }),
    listItems({ types: ['incident'], statuses: ['open'], limit: 10 }),
    listItems({ types: ['directive'], agent: OWNER, statuses: ['open'], limit: 6 }),
  ])
  const meeting = meetings[0] ?? null
  const decisions = meeting ? await listItems({ types: ['decision'], parentId: meeting.id, limit: 20 }) : []
  return { pending, lastActivity, meeting, decisions, report: reports[0] ?? null, actions, recommendations, incidents, consignes }
}

type SystemData = Awaited<ReturnType<typeof loadSystem>>

export default async function SituationPage() {
  const base = await requireSystem()

  const [metricsResult, system] = await Promise.all([
    getSystemMetrics().then(
      (value) => ({ value, error: null as string | null }),
      (err) => ({ value: null as SystemMetrics | null, error: err instanceof Error ? err.message : 'Chiffres indisponibles' }),
    ),
    trySystem(loadSystem),
  ])

  const data: SystemData | null = system.ready ? system.value : null
  const metrics = metricsResult.value
  const journal = (type: string) => `${systemPath(base, '/journal')}?type=${type}`

  return (
    <Shell base={base} active="situation" pending={data?.pending.length ?? 0}>
      <PageHead title="Situation" lead={`${fmtToday()} · ${teamLine(data)} · chiffres en direct, jours UTC`}>
        <Link href={systemPath(base, '/journal')} className={s.btn}>
          Ouvrir le journal
        </Link>
        <a href="#consigne" className={`${s.btn} ${s.btnPrimary}`}>
          Donner une consigne
        </a>
      </PageHead>

      {!system.ready && <NotReadyNotice />}
      {metricsResult.error && <p className={s.errorBox}>Chiffres indisponibles · {metricsResult.error}</p>}
      {metrics?.stripeError && <p className={s.errorBox}>Stripe ne répond pas ({metrics.stripeError}) · commandes et revenu manquent.</p>}

      {/* ── What needs the owner ── */}
      {(data || (metrics && metrics.deliveryIssues.length > 0)) && <h2 className={s.sectionLabel}>À traiter</h2>}

      {data && (
        <ListCard
          title="À valider"
          counter={data.pending.length > 0 ? `${data.pending.length} en attente` : undefined}
          link={{ href: systemPath(base, '/inbox'), label: 'Tout gérer' }}
        >
          <ItemRows items={data.pending.slice(0, 5)} base={base} empty="Rien n'attend votre décision." showType={false} action="Décider" />
          {data.pending.length > 5 && <p className={s.cardFoot}>+ {data.pending.length - 5} autres demandes</p>}
        </ListCard>
      )}

      {data && data.incidents.length > 0 && (
        <ListCard
          title="Incidents"
          counter={`${data.incidents.length} ouvert${data.incidents.length > 1 ? 's' : ''}`}
          link={{ href: journal('incident'), label: 'Tous les incidents' }}
        >
          <ItemRows items={data.incidents} base={base} empty="" showType={false} action="Vérifier" />
        </ListCard>
      )}

      {metrics && metrics.deliveryIssues.length > 0 && (
        <ListCard title="Livraisons en échec ou en retard" counter={`${metrics.deliveryIssues.length} à vérifier`} meta="payé, pas livré après 20 min">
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
                    {issue.status} · {issue.attempts} essai{issue.attempts > 1 ? 's' : ''}
                  </span>
                  <span>depuis le {fmtDateTime(issue.since)}</span>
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
          <h2 className={s.sectionLabel}>Chiffres</h2>
          <Figures metrics={metrics} />
        </>
      )}

      {/* ── What the agents said and did ── */}
      {data && (
        <>
          <h2 className={s.sectionLabel}>Les agents</h2>
          <div className={s.grid2}>
            <section className={s.card}>
              <div className={s.cardHead}>
                <h3 className={s.cardTitle}>Dernière réunion</h3>
                {data.meeting && (
                  <Link href={systemPath(base, `/items/${data.meeting.id}`)} className={s.linkAction}>
                    Compte rendu →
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
                <p className={s.empty}>Aucune réunion pour l&apos;instant · la direction se réunit à 8 h 30 et 18 h 30.</p>
              )}
            </section>

            <section className={s.card}>
              <div className={s.cardHead}>
                <h3 className={s.cardTitle}>Rapport du Chief of Staff</h3>
                {data.report && (
                  <Link href={systemPath(base, `/items/${data.report.id}`)} className={s.linkAction}>
                    Lire en entier →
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
                <p className={s.empty}>Le premier rapport arrive après la réunion du soir.</p>
              )}
            </section>
          </div>

          <div className={s.grid2}>
            <ListCard title="Fait en autonomie" meta="48 dernières heures" link={{ href: journal('action'), label: 'Tout voir' }}>
              <ItemRows items={data.actions} base={base} empty="Aucune action autonome depuis 48 heures." showType={false} />
            </ListCard>
            <ListCard
              title="Recommandations"
              counter={data.recommendations.length > 0 ? `${data.recommendations.length} ouverte${data.recommendations.length > 1 ? 's' : ''}` : undefined}
              counterQuiet
              link={{ href: journal('recommendation'), label: 'Tout voir' }}
            >
              <ItemRows items={data.recommendations} base={base} empty="Aucune recommandation ouverte." showType={false} />
            </ListCard>
          </div>
        </>
      )}

      {/* ── The team ── */}
      <h2 className={s.sectionLabel}>Équipe</h2>
      <ListCard title="Agents" meta={`${AGENTS.length} agents`} link={{ href: systemPath(base, '/agents'), label: 'Organigramme' }}>
        <AgentsTable agents={AGENTS} lastActivity={data?.lastActivity ?? {}} base={base} />
      </ListCard>

      {/* ── Talk to the agents ── */}
      {data && (
        <>
          <h2 className={s.sectionLabel} id="consigne">
            Consigne
          </h2>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h3 className={s.cardTitle}>Donner une consigne aux agents</h3>
              <span className={s.cardMeta}>lue au prochain passage · prime sur leurs priorités</span>
            </div>
            <form action={sendDirective} className={s.form}>
              <input type="hidden" name="back" value={systemPath(base, '/')} />
              <label className={s.srOnly} htmlFor="message">
                Votre consigne
              </label>
              <textarea id="message" name="message" className={s.textarea} required placeholder="Cette semaine, priorité au quiz chiot. Ne pas toucher à la page d'accueil." />
              <div className={s.formRow}>
                <label className={s.label} htmlFor="to">
                  Pour
                </label>
                <select id="to" name="to" className={s.select} defaultValue="">
                  <option value="">Tous les agents</option>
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
                  Envoyer
                </button>
              </div>
            </form>
          </section>
          {data.consignes.length > 0 && (
            <ListCard title="Vos consignes en cours" counter={`${data.consignes.length}`} counterQuiet link={{ href: journal('directive'), label: 'Tout voir' }}>
              <ItemRows items={data.consignes} base={base} empty="" showType={false} />
            </ListCard>
          )}
        </>
      )}
    </Shell>
  )
}

/** "5 agents à l'heure", "2 agents en retard", or that nothing has run yet */
function teamLine(data: SystemData | null): string {
  if (!data) return `${AGENTS.length} agents`
  const states = AGENTS.map((a) => agentHealth(a, data.lastActivity[a.slug]).state)
  const late = states.filter((x) => x === 'late').length
  const never = states.filter((x) => x === 'never').length
  if (never === AGENTS.length) return 'les agents ne sont pas encore lancés'
  if (late > 0) return `${late} agent${late > 1 ? 's' : ''} en retard`
  if (never > 0) return `${AGENTS.length - never} agents à l'heure, ${never} pas encore lancé${never > 1 ? 's' : ''}`
  return `${AGENTS.length} agents à l'heure`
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
    { label: 'Quiz ouverts', n: week.opens },
    { label: 'Quiz démarrés', n: week.starts },
    { label: 'E-mails laissés', n: week.emails },
    { label: 'Paiements lancés', n: week.checkouts },
    { label: 'Payés', n: paid },
  ].map((line) => ({ label: line.label, value: fmtInt(line.n), share: fmtPct(share(line.n)), ratio: share(line.n) }))

  const sources = m.sources7d.slice(0, 6).map((row) => ({
    label: row.label,
    value: `${fmtInt(row.opens)} ouvert${row.opens > 1 ? 's' : ''} · ${fmtInt(row.paid)} payé${row.paid > 1 ? 's' : ''}`,
    share: fmtPct(share(row.opens)),
    ratio: share(row.opens),
  }))

  return (
    <>
      <section className={s.kpis} aria-label="Chiffres clés">
        <Kpi
          label="Revenu aujourd'hui"
          value={fmtAmount(m.today.revenueCents)}
          unit="$"
          chip={revenueDay.label}
          chipTone={revenueDay.tone}
          context={`hier : ${fmtMoney(m.yesterday.revenueCents)}`}
        />
        <Kpi
          label="Revenu 7 jours"
          value={fmtAmount(m.last7.revenueCents)}
          unit="$"
          chip={revenueWeek.label}
          chipTone={revenueWeek.tone}
          context={`7 j d'avant : ${fmtMoney(m.prev7.revenueCents)}`}
        />
        <Kpi
          label="Commandes 7 jours"
          value={fmtInt(m.last7.orders)}
          chip={ordersWeek.label}
          chipTone={ordersWeek.tone}
          context={`7 j d'avant : ${fmtInt(m.prev7.orders)} · ${fmtInt(m.last7.addonOrders)} add-on`}
        />
        <Kpi
          label="Quiz démarrés 7 jours"
          value={fmtInt(m.last7.starts)}
          chip={startsWeek.label}
          chipTone={startsWeek.tone}
          context={`7 j d'avant : ${fmtInt(m.prev7.starts)} · aujourd'hui ${fmtInt(m.today.starts)}`}
        />
        <Kpi
          label="Livraisons en échec"
          value={fmtInt(issues)}
          tone={issues > 0 ? 'bad' : 'good'}
          chip={issues > 0 ? 'à vérifier' : 'tout est livré'}
          chipTone={issues > 0 ? 'warn' : 'flat'}
          context={`${fmtInt(m.planHealth.ready)} plans livrés sur 30 j`}
        />
      </section>

      <div className={s.grid2}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Revenu par jour</h3>
            <span className={s.cardMeta}>
              Moyenne <strong>{fmtMoney(Math.round(avgRevenue))}</strong> / jour · {CHART_DAYS} jours
            </span>
          </div>
          <Histogram title="Revenu par jour, en dollars" points={days.map((d) => ({ date: d.date, value: d.revenueCents }))} format={fmtAmount} />
        </section>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Entonnoir du quiz</h3>
            <span className={s.cardMeta}>7 jours · en % des quiz ouverts</span>
          </div>
          <ShareLines lines={funnel} />
        </section>
      </div>

      <div className={s.grid2}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Quiz démarrés par jour</h3>
            <span className={s.cardMeta}>
              Moyenne <strong>{avgStarts.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}</strong> / jour · {CHART_DAYS} jours
            </span>
          </div>
          <Histogram title="Quiz démarrés par jour" points={days.map((d) => ({ date: d.date, value: d.starts }))} format={fmtInt} />
        </section>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h3 className={s.cardTitle}>Sources de trafic</h3>
            <span className={s.cardMeta}>7 jours · en % des quiz ouverts</span>
          </div>
          {sources.length > 0 ? <ShareLines lines={sources} /> : <p className={s.empty}>Aucun quiz ouvert sur la période.</p>}
        </section>
      </div>
    </>
  )
}
