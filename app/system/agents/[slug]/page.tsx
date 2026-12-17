import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { notFound } from 'next/navigation'
import { AGENTS, agentName, directReports, getAgent } from '@/lib/system/agents'
import { requireSystem } from '@/lib/system/auth'
import { countClipsToReview } from '@/lib/system/shorts'
import { countItems, lastActivityByAgent, listItems } from '@/lib/system/store'
import { trySystem } from '../../_components/data'
import { AgentWho, HealthStatus, ItemRows, ListCard, NotReadyNotice, Prose, Shell, agentHealth } from '../../_components/ui'
import s from '../../system.module.css'

// The skill file is the agent's instructions: agents/<slug>/SKILL.md in the repository
// (bundled with the dashboard's routes by outputFileTracingIncludes in next.config.ts)
async function readSkill(slug: string): Promise<string | null> {
  if (!AGENTS.some((a) => a.slug === slug)) return null
  try {
    const raw = await readFile(path.join(process.cwd(), 'agents', slug, 'SKILL.md'), 'utf8')
    // Drop the front matter: it is for the machine
    return raw.replace(/^---\n[\s\S]*?\n---\n/, '')
  } catch {
    return null
  }
}

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const base = await requireSystem()
  const { slug } = await params
  const agent = getAgent(slug)
  if (!agent) notFound()

  const [skill, result] = await Promise.all([
    readSkill(agent.slug),
    trySystem(async () => {
      const [items, notes, lastActivity, pending, clips] = await Promise.all([
        listItems({ agent: agent.slug, limit: 40 }),
        listItems({ agent: agent.slug, types: ['note'], statuses: ['active'], limit: 60, withBody: true }),
        lastActivityByAgent(),
        countItems('approval', 'pending'),
        countClipsToReview(),
      ])
      return { items: items.filter((i) => i.type !== 'note'), notes, lastActivity, pending, clips }
    }),
  ])

  const health = agentHealth(agent, result.ready ? result.value.lastActivity[agent.slug] : undefined)
  const reports = directReports(agent.slug)

  return (
    <Shell base={base} active="agents" pending={result.ready ? result.value.pending : 0} clips={result.ready ? result.value.clips : 0}>
      <div className={s.pageHead}>
        <div className={s.pageHeadText}>
          <h1 className={s.pageTitle}>{agent.name}</h1>
          <p className={s.pageLead}>
            {agent.role} · reports to {agentName(agent.reportsTo)}
          </p>
        </div>
        <div className={s.pageActions}>
          <HealthStatus health={health} />
        </div>
      </div>

      {!result.ready && <NotReadyNotice />}

      <section className={s.card}>
        <AgentWho agent={agent} size={72} />
        <p className={s.body}>{agent.mission}</p>
        <dl className={s.defList}>
          <dt>Reports to</dt>
          <dd>{agentName(agent.reportsTo)}</dd>
          <dt>Leads</dt>
          <dd>{reports.length ? reports.map((r) => r.name).join(' · ') : <span className={s.missing}>–</span>}</dd>
          <dt>Schedule</dt>
          <dd>{agent.cadence}</dd>
          <dt>Scheduled tasks</dt>
          <dd className={s.mono}>{agent.tasks.join(' · ')}</dd>
        </dl>
      </section>

      {result.ready && (
        <div className={s.grid2}>
          <ListCard title="What it wrote" meta="last 40 items">
            <ItemRows items={result.value.items} base={base} empty="Nothing yet." />
          </ListCard>
          <ListCard title="Its memory" counter={result.value.notes.length ? `${result.value.notes.length}` : undefined} counterQuiet meta="read again at the start of every run">
            {result.value.notes.length === 0 ? (
              <p className={s.empty}>No note yet.</p>
            ) : (
              <ul className={s.rows}>
                {result.value.notes.map((note) => (
                  <li key={note.id} className={s.row} style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
                    <div className={s.rowMain}>
                      <span className={s.rowTitle}>{note.title}</span>
                      {note.body ? <Prose markdown={note.body} /> : note.summary && <p className={s.rowSub}>{note.summary}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </ListCard>
        </div>
      )}

      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.cardTitle}>Its skill</h2>
          <span className={s.mono}>agents/{agent.slug}/SKILL.md</span>
        </div>
        {skill ? <Prose markdown={skill} /> : <p className={s.empty}>File not found.</p>}
      </section>
    </Shell>
  )
}
