import Link from 'next/link'
import { AGENTS, OWNER, directReports, type AgentDef } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { countClipsToReview } from '@/lib/system/shorts'
import { countItems, lastActivityByAgent } from '@/lib/system/store'
import { trySystem } from '../_components/data'
import { AgentsTable, ListCard, NotReadyNotice, PageHead, Shell } from '../_components/ui'
import s from '../system.module.css'

function OrgBranch({ agent, base }: { agent: AgentDef; base: string }) {
  const reports = directReports(agent.slug)
  return (
    <li>
      <Link href={systemPath(base, `/agents/${agent.slug}`)}>{agent.name}</Link> <span className={s.orgRole}>· {agent.role}</span>
      {reports.length > 0 && (
        <ul>
          {reports.map((r) => (
            <OrgBranch key={r.slug} agent={r} base={base} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default async function AgentsPage() {
  const base = await requireSystem()
  const result = await trySystem(async () => {
    const [lastActivity, pending, clips] = await Promise.all([lastActivityByAgent(), countItems('approval', 'pending'), countClipsToReview()])
    return { lastActivity, pending, clips }
  })
  const lastActivity = result.ready ? result.value.lastActivity : {}
  const direction = AGENTS.filter((a) => a.tier === 'direction')
  const specialists = AGENTS.filter((a) => a.tier === 'specialiste')

  return (
    <Shell base={base} active="agents" pending={result.ready ? result.value.pending : 0} clips={result.ready ? result.value.clips : 0}>
      <PageHead
        title="Agents"
        lead={`${AGENTS.length} agents · ${direction.length} in leadership, ${specialists.length} specialists · each has its own skill and shares the company's common knowledge`}
      />

      {!result.ready && <NotReadyNotice />}

      <h2 className={s.sectionLabel}>Leadership</h2>
      <ListCard title="Leadership agents" meta="meet at 8:30 and 18:30">
        <AgentsTable agents={direction} lastActivity={lastActivity} base={base} />
      </ListCard>

      <h2 className={s.sectionLabel}>Specialists</h2>
      <ListCard title="Specialist agents" meta="carry out one job and report to their manager">
        <AgentsTable agents={specialists} lastActivity={lastActivity} base={base} />
      </ListCard>

      <h2 className={s.sectionLabel}>Org chart</h2>
      <section className={s.card}>
        <ul className={s.org}>
          <li>
            <strong>Julien</strong> <span className={s.orgRole}>· founder · approves what the agents cannot decide alone</span>
            <ul>
              {directReports(OWNER).map((a) => (
                <OrgBranch key={a.slug} agent={a} base={base} />
              ))}
            </ul>
          </li>
        </ul>
      </section>
    </Shell>
  )
}
