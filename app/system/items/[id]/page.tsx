import Link from 'next/link'
import { notFound } from 'next/navigation'
import { agentName, getAgent } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { countClipsToReview } from '@/lib/system/shorts'
import { countItems, getItem, listItems } from '@/lib/system/store'
import { trySystem } from '../../_components/data'
import { CloseButton, DecisionForm, ItemRows, ListCard, NoteForm, PriorityStatus, Prose, ReplyForm, Shell, StatusChip, TypeChip, fmtDateTime } from '../../_components/ui'
import { Avatar } from '../../_components/avatars'
import { BackLink } from '../../_components/back'
import s from '../../system.module.css'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const base = await requireSystem()
  const { id } = await params
  if (!UUID.test(id)) notFound()

  const result = await trySystem(async () => {
    const item = await getItem(id)
    if (!item) return null
    const [children, parent, pending, clips] = await Promise.all([
      listItems({ parentId: item.id, limit: 60 }),
      item.parent_id ? getItem(item.parent_id) : null,
      countItems('approval', 'pending'),
      countClipsToReview(),
    ])
    return { item, children, parent, pending, clips }
  })
  if (!result.ready || !result.value) notFound()

  const { item, children, parent, pending, clips } = result.value
  const here = systemPath(base, `/items/${item.id}`)
  const author = getAgent(item.agent)

  return (
    <Shell base={base} active={item.type === 'approval' ? 'inbox' : 'journal'} pending={pending} clips={clips}>
      <BackLink href={systemPath(base, item.type === 'approval' ? '/inbox' : '/journal')} />
      <div className={s.pageHead}>
        <div className={s.pageHeadText}>
          <div className={s.rowTop}>
            <TypeChip item={item} />
            <StatusChip item={item} />
            <PriorityStatus item={item} />
          </div>
          <h1 className={s.pageTitle}>{item.title}</h1>
          <p className={s.pageLead}>
            <span className={s.byline}>
              <Avatar slug={item.agent} size={28} />
              {author ? (
                <Link href={systemPath(base, `/agents/${author.slug}`)} className={s.linkAction}>
                  {author.name}
                </Link>
              ) : (
                agentName(item.agent)
              )}
            </span>
            {item.to_agent ? ` → ${agentName(item.to_agent)}` : ''} · {fmtDateTime(item.created_at)}
            {parent && (
              <>
                {' · from '}
                <Link href={systemPath(base, `/items/${parent.id}`)} className={s.linkAction}>
                  {parent.title}
                </Link>
              </>
            )}
          </p>
        </div>
        {item.status === 'open' && item.type === 'directive' && (
          <div className={s.pageActions}>
            <CloseButton item={item} status="done" label="Close the directive" back={here} />
          </div>
        )}
      </div>

      <section className={s.card}>
        {item.summary && <p className={s.body} style={{ fontWeight: 500, color: 'var(--s-ink)' }}>{item.summary}</p>}
        {item.body ? <Prose markdown={item.body} /> : !item.summary && <p className={s.empty}>No detail.</p>}
      </section>

      {item.owner_note && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Your note</h2>
            {item.decided_at && <span className={s.cardMeta}>{fmtDateTime(item.decided_at)}</span>}
          </div>
          <p className={s.body}>{item.owner_note}</p>
        </section>
      )}

      {item.type === 'approval' && item.status === 'pending' && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Your decision</h2>
            <span className={s.cardMeta}>read by the agents at their next run</span>
          </div>
          <DecisionForm item={item} back={systemPath(base, '/inbox')} />
        </section>
      )}

      {item.status === 'open' && (item.type === 'recommendation' || item.type === 'incident') && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Your answer</h2>
            <span className={s.cardMeta}>read by the agents at their next run</span>
          </div>
          <ReplyForm item={item} back={here} />
        </section>
      )}

      {item.status !== 'open' && !item.owner_note && (item.type === 'recommendation' || item.type === 'incident') && (
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>Add a note</h2>
            <span className={s.cardMeta}>read by the agents at their next run</span>
          </div>
          <NoteForm item={item} back={here} />
        </section>
      )}

      {children.length > 0 && (
        <ListCard title="Attached to this item" counter={`${children.length}`} counterQuiet>
          <ItemRows items={children} base={base} empty="" />
        </ListCard>
      )}
    </Shell>
  )
}
