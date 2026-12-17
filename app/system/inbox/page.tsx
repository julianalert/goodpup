import Link from 'next/link'
import { agentName } from '@/lib/system/agents'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { listItems } from '@/lib/system/store'
import { Avatar } from '../_components/avatars'
import { trySystem } from '../_components/data'
import { DecisionForm, ItemRows, ListCard, NotReadyNotice, PageHead, PriorityStatus, Prose, Shell, fmtDateTime } from '../_components/ui'
import s from '../system.module.css'

export default async function InboxPage() {
  const base = await requireSystem()

  const result = await trySystem(async () => {
    const [pending, approved, closed] = await Promise.all([
      listItems({ types: ['approval'], statuses: ['pending'], limit: 50, withBody: true }),
      listItems({ types: ['approval'], statuses: ['approved'], limit: 30 }),
      listItems({ types: ['approval'], statuses: ['rejected', 'done'], limit: 30 }),
    ])
    return { pending, approved, closed }
  })

  const here = systemPath(base, '/inbox')
  const pending = result.ready ? result.value.pending : []

  return (
    <Shell base={base} active="inbox" pending={pending.length}>
      <PageHead
        title="À valider"
        lead={`${pending.length} en attente · ce que les agents n'ont pas le droit de faire seuls · votre réponse est lue à leur prochain passage`}
      />

      {!result.ready && <NotReadyNotice />}

      {result.ready && pending.length === 0 && (
        <section className={s.card}>
          <p className={s.empty}>Rien n&apos;attend votre décision.</p>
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
          <h2 className={s.sectionLabel}>Approuvé, en cours d&apos;exécution</h2>
          <ListCard title="À exécuter" counter={result.value.approved.length ? `${result.value.approved.length}` : undefined} counterQuiet meta="approuvé, pas encore marqué comme fait">
            <ItemRows items={result.value.approved} base={base} empty="Rien en cours." showType={false} />
          </ListCard>
          <h2 className={s.sectionLabel}>Historique</h2>
          <ListCard title="Refusé ou terminé" meta="30 derniers">
            <ItemRows items={result.value.closed} base={base} empty="Aucune décision close pour l'instant." showType={false} />
          </ListCard>
        </>
      )}
    </Shell>
  )
}
