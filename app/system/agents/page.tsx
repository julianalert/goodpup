import Link from 'next/link'
import { AGENTS, OWNER, directReports, type AgentDef } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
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
    const [lastActivity, pending] = await Promise.all([lastActivityByAgent(), countItems('approval', 'pending')])
    return { lastActivity, pending }
  })
  const lastActivity = result.ready ? result.value.lastActivity : {}
  const direction = AGENTS.filter((a) => a.tier === 'direction')
  const specialists = AGENTS.filter((a) => a.tier === 'specialiste')

  return (
    <Shell base={base} active="agents" pending={result.ready ? result.value.pending : 0}>
      <PageHead
        title="Agents"
        lead={`${AGENTS.length} agents · ${direction.length} de direction, ${specialists.length} spécialistes · chacun a son skill et partage le savoir commun de l'entreprise`}
      />

      {!result.ready && <NotReadyNotice />}

      <h2 className={s.sectionLabel}>Direction</h2>
      <ListCard title="Agents de direction" meta="se réunissent à 8 h 30 et 18 h 30">
        <AgentsTable agents={direction} lastActivity={lastActivity} base={base} />
      </ListCard>

      <h2 className={s.sectionLabel}>Spécialistes</h2>
      <ListCard title="Agents spécialistes" meta="exécutent une tâche et rendent compte à leur responsable">
        <AgentsTable agents={specialists} lastActivity={lastActivity} base={base} />
      </ListCard>

      <h2 className={s.sectionLabel}>Organigramme</h2>
      <section className={s.card}>
        <ul className={s.org}>
          <li>
            <strong>Julien</strong> <span className={s.orgRole}>· fondateur · valide ce que les agents ne peuvent pas décider seuls</span>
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
