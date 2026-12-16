import Link from 'next/link'
import { notFound } from 'next/navigation'
import { agentName, getAgent } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { countItems, getItem, listItems } from '@/lib/system/store'
import { trySystem } from '../../_components/data'
import { CloseButton, DecisionForm, ItemRows, ListCard, PriorityStatus, Prose, Shell, StatusChip, TypeChip, fmtDateTime } from '../../_components/ui'
import s from '../../system.module.css'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const base = await requireSystem()
  const { id } = await params
  if (!UUID.test(id)) notFound()

  const result = await trySystem(async () => {
    const item = await getItem(id)
    if (!item) return null
    const [children, parent, pending] = await Promise.all([
      listItems({ parentId: item.id, limit: 60 }),
      item.parent_id ? getItem(item.parent_id) : null,
      countItems('approval', 'pending'),
    ])
    return { item, children, parent, pending }
  })
  if (!result.ready || !result.value) notFound()

  const { item, children, parent, pending } = result.value
  const here = systemPath(base, `/items/${item.id}`)
  const author = getAgent(item.agent)

  return (
    <Shell base={base} active={item.type === 'approval' ? 'inbox' : 'journal'} pending={pending}>
      <div className={s.pageHead}>
        <div className={s.pageHeadText}>
          <div className={s.rowTop}>
            <TypeChip item={item} />
            <StatusChip item={item} />
            <PriorityStatus item={item} />
          </div>
          <h1 className={s.pageTitle}>{item.title}</h1>
          <p className={s.pageLead}>
            {author ? (
              <Link href={systemPath(base, `/agents/${author.slug}`)} className={s.linkAction}>
                {author.name}
              </Link>
            ) : (
              agentName(item.agent)
            )}
            {item.to_agent ? ` → ${agentName(item.to_agent)}` : ''} · {fmtDateTime(item.created_at)}
            {parent && (
              <>
                {' · issu de '}
                <Link href={systemPath(base, `/items/${parent.id}`)} className={s.linkAction}>
                  {parent.title}
                </Link>
              </>
            )}
          </p>
        </div>
        {(item.status === 'open') && (
          <div className={s.pageActions}>
            {item.type === 'recommendation' && (
              <>
                <CloseButton item={item} status="dismissed" label="Écarter" back={here} />
                <CloseButton item={item} status="done" label="Marquer comme fait" back={here} />
              </>
            )}
            {item.type === 'incident' && <CloseButton item={item} status="resolved" label="Marquer comme résolu" back={here} />}
            {item.type === 'directive' && <CloseButton item={item} status="done" label="Clore la consigne" back={here} />}
          </div>
        )}
      </div>

      <section className={s.card}>
        {item.summary && <p className={s.body} style={{ fontWeight: 500, color: 'var(--s-ink)' }}>{item.summary}</p>}
        {item.body ? <Prose markdown={item.body} /> : !item.summary && <p className={s.empty}>Pas de détail.</p>}
      </section>

      {item.owner_note && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Votre note</h2>
            {item.decided_at && <span className={s.cardMeta}>{fmtDateTime(item.decided_at)}</span>}
          </div>
          <p className={s.body}>{item.owner_note}</p>
        </section>
      )}

      {item.type === 'approval' && item.status === 'pending' && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Votre décision</h2>
            <span className={s.cardMeta}>lue par les agents à leur prochain passage</span>
          </div>
          <DecisionForm item={item} back={systemPath(base, '/inbox')} />
        </section>
      )}

      {children.length > 0 && (
        <ListCard title="Rattaché à cet élément" counter={`${children.length}`} counterQuiet>
          <ItemRows items={children} base={base} empty="" />
        </ListCard>
      )}
    </Shell>
  )
}
