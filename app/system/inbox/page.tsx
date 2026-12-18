import Link from 'next/link'
import { agentName } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { countClipsToReview } from '@/lib/system/shorts'
import { listItems } from '@/lib/system/store'
import { Avatar } from '../_components/avatars'
import { trySystem } from '../_components/data'
import { DecisionForm, ItemRows, ListCard, NotReadyNotice, PageHead, PriorityStatus, Prose, Shell, fmtDateTime } from '../_components/ui'
import s from '../system.module.css'

export default async function InboxPage() {
  const base = await requireSystem()

  const result = await trySystem(async () => {
    const [pending, approved, closed, clips] = await Promise.all([
      listItems({ types: ['approval'], statuses: ['pending'], limit: 50, withBody: true }),
      listItems({ types: ['approval'], statuses: ['approved'], limit: 30 }),
      listItems({ types: ['approval'], statuses: ['rejected', 'done'], limit: 30 }),
      countClipsToReview(),
    ])
    return { pending, approved, closed, clips }
  })

  const here = systemPath(base, '/inbox')
  const pending = result.ready ? result.value.pending : []

  return (
    <Shell base={base} active="inbox" pending={pending.length} clips={result.ready ? result.value.clips : 0}>
      <PageHead
        title="For review"
        lead={`${pending.length} pending · what the agents may not do alone · your answer is read at their next run`}
      />

      {!result.ready && <NotReadyNotice />}

      {result.ready && pending.length === 0 && (
        <section className={s.card}>
          <p className={s.empty}>Nothing is waiting for your decision.</p>
        </section>
      )}

      {pending.map((item) => (
        <section key={item.id} className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>
              <Link href={systemPath(base, `/items/${item.id}`)} className={s.rowTitle} style={{ fontWeight: 600 }}>
                {item.title}
              </Link>
            </h2>
            <span className={s.rowSide}>
              <PriorityStatus item={item} />
              <span className={s.byline}>
                <Avatar slug={item.agent} size={24} />
                {agentName(item.agent)} · {fmtDateTime(item.created_at)}
              </span>
            </span>
          </div>
          {item.summary && <p className={s.body}>{item.summary}</p>}
          <Prose markdown={item.body} />
          <DecisionForm item={item} back={here} />
        </section>
      ))}

      {result.ready && (
        <>
          <h2 className={s.sectionLabel}>Approved, being carried out</h2>
          <ListCard title="To carry out" counter={result.value.approved.length ? `${result.value.approved.length}` : undefined} counterQuiet meta="approved, not marked as done yet">
            <ItemRows items={result.value.approved} base={base} empty="Nothing in progress." showType={false} />
          </ListCard>
          <h2 className={s.sectionLabel}>History</h2>
          <ListCard title="Rejected or done" meta="last 30">
            <ItemRows items={result.value.closed} base={base} empty="No closed decision yet." showType={false} />
          </ListCard>
        </>
      )}
    </Shell>
  )
}
