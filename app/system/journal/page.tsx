import Link from 'next/link'
import { AGENTS, ITEM_TYPES, OWNER, TYPE_LABELS, getAgent, isItemType, type ItemType } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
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
    const [items, pending] = await Promise.all([
      listItems({ types: type ? [type] : JOURNAL_TYPES, agent: agent ?? undefined, limit: PAGE_SIZE }),
      countItems('approval', 'pending'),
    ])
    return { items, pending }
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
    <Shell base={base} active="journal" pending={result.ready ? result.value.pending : 0}>
      <PageHead title="Journal" lead="Tout ce que les agents ont écrit, du plus récent au plus ancien · réunions, rapports, décisions, actions, incidents" />

      {!result.ready && <NotReadyNotice />}

      <div className={s.filters}>
        <nav className={s.seg} aria-label="Type">
          <Link href={href({ type: null })} className={seg(type === null)} aria-current={type === null ? 'page' : undefined}>
            Tout
          </Link>
          {JOURNAL_TYPES.map((t) => (
            <Link key={t} href={href({ type: t })} className={seg(type === t)} aria-current={type === t ? 'page' : undefined}>
              {TYPE_LABELS[t].many}
            </Link>
          ))}
        </nav>
        <nav className={s.seg} aria-label="Auteur">
          <Link href={href({ agent: null })} className={seg(agent === null)} aria-current={agent === null ? 'page' : undefined}>
            Tous les auteurs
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
          title={type ? TYPE_LABELS[type].many : 'Tous les éléments'}
          meta={result.value.items.length === PAGE_SIZE ? `${PAGE_SIZE} plus récents · filtrer pour remonter plus loin` : `${result.value.items.length} élément${result.value.items.length > 1 ? 's' : ''}`}
        >
          <ItemRows items={result.value.items} base={base} empty="Rien à afficher avec ces filtres." showType={type === null} />
        </ListCard>
      )}
    </Shell>
  )
}
