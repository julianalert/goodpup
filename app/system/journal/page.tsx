import Link from 'next/link'
import { AGENTS, ITEM_TYPES, OWNER, TYPE_LABELS, getAgent, isItemType, type ItemType } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { countClipsToReview } from '@/lib/system/shorts'
import { countItems, listItems } from '@/lib/system/store'
import { trySystem } from '../_components/data'
import { ItemRows, ListCard, NotReadyNotice, PageHead, Shell } from '../_components/ui'
import s from '../system.module.css'

const PAGE_SIZE = 60

// The agents' own memory notes are on each agent's page, not in the journal
const JOURNAL_TYPES = ITEM_TYPES.filter((t) => t !== 'note')

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const base = await requireSystem()
  const params = await searchParams
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

  const typeParam = one(params.type)
  const type: ItemType | null = isItemType(typeParam) && typeParam !== 'note' ? typeParam : null
  const agentParam = one(params.agent)
  const agent = agentParam === OWNER || (agentParam && getAgent(agentParam)) ? (agentParam as string) : null

  const result = await trySystem(async () => {
    const [items, pending, clips] = await Promise.all([
      listItems({ types: type ? [type] : JOURNAL_TYPES, agent: agent ?? undefined, limit: PAGE_SIZE }),
      countItems('approval', 'pending'),
      countClipsToReview(),
    ])
    return { items, pending, clips }
  })

  const href = (next: { type?: string | null; agent?: string | null }) => {
    const query = new URLSearchParams()
    const t = next.type === undefined ? type : next.type
    const a = next.agent === undefined ? agent : next.agent
    if (t) query.set('type', t)
    if (a) query.set('agent', a)
    const qs = query.toString()
    return `${systemPath(base, '/journal')}${qs ? `?${qs}` : ''}`
  }
  const seg = (active: boolean) => `${s.segItem} ${active ? s.segActive : ''}`

  return (
    <Shell base={base} active="journal" pending={result.ready ? result.value.pending : 0} clips={result.ready ? result.value.clips : 0}>
      <PageHead title="Journal" lead="Everything the agents wrote, newest first · meetings, reports, decisions, actions, incidents" />

      {!result.ready && <NotReadyNotice />}

      <div className={s.filters}>
        <nav className={s.seg} aria-label="Type">
          <Link href={href({ type: null })} className={seg(type === null)} aria-current={type === null ? 'page' : undefined}>
            All
          </Link>
          {JOURNAL_TYPES.map((t) => (
            <Link key={t} href={href({ type: t })} className={seg(type === t)} aria-current={type === t ? 'page' : undefined}>
              {TYPE_LABELS[t].many}
            </Link>
          ))}
        </nav>
        <nav className={s.seg} aria-label="Author">
          <Link href={href({ agent: null })} className={seg(agent === null)} aria-current={agent === null ? 'page' : undefined}>
            All authors
          </Link>
          {AGENTS.map((a) => (
            <Link key={a.slug} href={href({ agent: a.slug })} className={seg(agent === a.slug)} aria-current={agent === a.slug ? 'page' : undefined}>
              {a.name}
            </Link>
          ))}
          <Link href={href({ agent: OWNER })} className={seg(agent === OWNER)} aria-current={agent === OWNER ? 'page' : undefined}>
            Julien
          </Link>
        </nav>
      </div>

      {result.ready && (
        <ListCard
          title={type ? TYPE_LABELS[type].many : 'All items'}
          meta={result.value.items.length === PAGE_SIZE ? `${PAGE_SIZE} most recent · filter to go further back` : `${result.value.items.length} item${result.value.items.length === 1 ? '' : 's'}`}
        >
          <ItemRows items={result.value.items} base={base} empty="Nothing to show with these filters." showType={type === null} />
        </ListCard>
      )}
    </Shell>
  )
}
