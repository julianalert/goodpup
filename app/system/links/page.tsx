import { requireSystem } from '@/lib/system/auth'
import {
  LANE_LABELS,
  LINKS_GATE,
  LinksNotReadyError,
  PROSPECT_STATUSES,
  PROSPECT_STATUS_LABELS,
  getDesk,
  type Desk,
  type MessageWithProspect,
  type Prospect,
} from '@/lib/system/links'
import { countClipsToReview } from '@/lib/system/shorts'
import { countItems } from '@/lib/system/store'
import { trySystem } from '../_components/data'
import { Kpi, ListCard, MISSING, PageHead, Shell, fmtDateTime, fmtDay, fmtInt } from '../_components/ui'
import { ownerTask, pauseOutreach, reviewMessage } from './actions'
import s from '../system.module.css'

// The Link Builder's desk: the emails it wrote that wait for the owner, the tasks only
// he can do, who answered, every email that went out in his name, and the links earned,
// each one checked on its page (lib/system/links.ts).

const KIND_LABELS: Record<string, string> = {
  first: 'First email',
  followup: 'Follow-up',
  reply: 'Reply',
  quote: 'Journalist quote',
  inbound: 'Their message',
  bounce: 'Bounce',
}

const REL_LABELS: Record<string, string> = {
  follow: 'Followed',
  nofollow: 'Nofollow',
  sponsored: 'Sponsored',
  ugc: 'User content',
  mention: 'Mention, no link',
}

const site = (domain: string | undefined) =>
  domain ? (
    <a href={`https://${domain}`} target="_blank" rel="noopener noreferrer nofollow">
      {domain}
    </a>
  ) : (
    <span className={s.missing}>{MISSING}</span>
  )

function Why({ prospect }: { prospect: Prospect | null }) {
  if (!prospect) return null
  return (
    <p className={s.rowSub}>
      {LANE_LABELS[prospect.lane]}
      {prospect.authority != null ? ` · authority ${prospect.authority}` : ''}
      {prospect.why ? ` · ${prospect.why}` : ''}
    </p>
  )
}

/** One email the agent wrote, in full, with the two buttons */
function ReviewCard({ message, error }: { message: MessageWithProspect; error: boolean }) {
  const prospect = message.prospect
  return (
    <section className={s.card} id={`message-${message.id}`}>
      <div className={s.cardHead}>
        <div className={s.rowTop}>
          <span className={`${s.chip} ${s.chipWarn}`}>{KIND_LABELS[message.kind] ?? message.kind}</span>
          <h2 className={s.cardTitle}>{prospect?.site_name || prospect?.domain || 'Unknown site'}</h2>
        </div>
        <span className={s.rowSide}>
          {site(prospect?.domain)} · to {message.to_email} · written {fmtDateTime(message.created_at)}
        </span>
      </div>
      <Why prospect={prospect} />
      {prospect?.page_url && (
        <p className={s.rowSub}>
          Their page ·{' '}
          <a href={prospect.page_url} target="_blank" rel="noopener noreferrer nofollow">
            {prospect.page_url}
          </a>
        </p>
      )}
      <div className={s.caption} style={{ marginTop: 12 }}>
        <div className={s.captionBar}>
          <span className={s.captionName}>{message.subject}</span>
        </div>
        <p className={s.captionText} style={{ maxHeight: 'none' }}>
          {message.body}
        </p>
      </div>
      <p className={s.rowSub} style={{ marginTop: 8 }}>
        {message.kind === 'quote'
          ? 'Sent under your name as the founder. A quote always waits for you.'
          : 'The site adds the signature (Julian, PawCraft, Miami, Florida) and a line that lets the reader ask not to be written to again.'}
      </p>
      {error && (
        <p className={s.errorBox} role="alert">
          Nothing was saved · write a note to decline: the agent can only write better from what you tell it.
        </p>
      )}
      <form action={reviewMessage} className={s.form} style={{ marginTop: 12 }}>
        <input type="hidden" name="id" value={message.id} />
        <label className={s.label} htmlFor={`note-${message.id}`}>
          Note for the agent (needed to decline)
        </label>
        <textarea id={`note-${message.id}`} name="note" className={s.textarea} maxLength={2000} placeholder="What is wrong: the tone, the ask, the site itself…" />
        <div className={s.formRow}>
          <button type="submit" name="decision" value="approved" className={`${s.btn} ${s.btnPrimary}`}>
            Approve and send
          </button>
          <button type="submit" name="decision" value="declined" className={s.btn}>
            Decline
          </button>
        </div>
      </form>
    </section>
  )
}

/** Something only the owner can do for a site: a CAPTCHA, an account, a form behind a login */
function TaskCard({ prospect }: { prospect: Prospect }) {
  return (
    <section className={s.card}>
      <div className={s.cardHead}>
        <div className={s.rowTop}>
          <span className={`${s.chip} ${s.chipWarn}`}>For you</span>
          <h2 className={s.cardTitle}>{prospect.site_name || prospect.domain}</h2>
        </div>
        <span className={s.rowSide}>{site(prospect.domain)}</span>
      </div>
      <Why prospect={prospect} />
      {prospect.page_url && (
        <p className={s.rowSub}>
          Where ·{' '}
          <a href={prospect.page_url} target="_blank" rel="noopener noreferrer nofollow">
            {prospect.page_url}
          </a>
        </p>
      )}
      <div className={s.caption} style={{ marginTop: 12 }}>
        <p className={s.captionText} style={{ maxHeight: 'none' }}>
          {prospect.owner_task}
        </p>
      </div>
      <form action={ownerTask} className={s.form} style={{ marginTop: 12 }}>
        <input type="hidden" name="id" value={prospect.id} />
        <label className={s.label} htmlFor={`task-${prospect.id}`}>
          Note for the agent (optional)
        </label>
        <input id={`task-${prospect.id}`} name="note" className={s.input} maxLength={600} placeholder="The listing is waiting for their review, the account is under hello@…" />
        <div className={s.formRow}>
          <button type="submit" name="outcome" value="done" className={`${s.btn} ${s.btnPrimary}`}>
            Done
          </button>
          <button type="submit" name="outcome" value="skip" className={s.btn}>
            Skip this site
          </button>
        </div>
      </form>
    </section>
  )
}

function MessageRows({ messages, empty }: { messages: MessageWithProspect[]; empty: string }) {
  if (messages.length === 0) return <p className={s.empty}>{empty}</p>
  return (
    <ul className={s.rows}>
      {messages.map((message) => (
        <li key={message.id} className={s.row}>
          <div className={s.rowMain}>
            <div className={s.rowTop}>
              <span className={`${s.chip} ${message.status === 'failed' ? s.chipBad : message.status === 'sent' ? s.chipGood : message.direction === 'in' ? s.chipWarn : ''}`}>
                {message.direction === 'in' ? KIND_LABELS[message.kind] : `${KIND_LABELS[message.kind] ?? message.kind} · ${message.status}`}
              </span>
              <span className={s.rowTitle}>{message.prospect?.site_name || message.prospect?.domain || 'Unknown site'}</span>
            </div>
            <details className={s.more}>
              <summary className={s.rowSub}>{message.subject || '(no subject)'}</summary>
              <p className={s.captionText} style={{ maxHeight: 'none', padding: 0 }}>
                {message.body}
              </p>
            </details>
            {message.error && <p className={s.rowNote}>{message.error}</p>}
          </div>
          <div className={s.rowSide}>
            <span>{fmtDateTime(message.sent_at ?? message.created_at)}</span>
            <span>{message.direction === 'in' ? `from ${message.from_email}` : `to ${message.to_email}`}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Status({ desk }: { desk: Desk }) {
  const { caps } = desk
  return (
    <section className={s.card}>
      <div className={s.cardHead}>
        <div className={s.rowTop}>
          <span className={`${s.chip} ${caps.paused ? s.chipBad : s.chipGood}`}>{caps.paused ? 'Outreach paused' : 'Outreach on'}</span>
          <span className={`${s.chip} ${caps.mailReady ? s.chipGood : s.chipWarn}`}>{caps.mailReady ? 'Mailbox connected' : 'Mailbox not connected'}</span>
        </div>
        <form action={pauseOutreach}>
          <input type="hidden" name="paused" value={caps.paused ? 'no' : 'yes'} />
          <button type="submit" className={`${s.btn} ${s.btnSmall}`}>
            {caps.paused ? 'Switch outreach back on' : 'Pause all outreach'}
          </button>
        </form>
      </div>
      <p className={s.rowSub}>
        {caps.paused
          ? 'Nothing is queued and nothing is sent until you switch it back on. Answers are still read.'
          : `First emails today: ${caps.firstUsed} of ${caps.firstCap} (the ceiling starts at 5 a day and rises by 5 a week to 20). Two follow-ups at most, none once a site has answered. Emails leave on weekdays, 9:00 to 16:00 in New York.`}
      </p>
      {!caps.mailReady && (
        <p className={s.notice} role="status">
          The outreach mailbox is not connected: emails wait in the queue and nothing goes out. Add <code>OUTREACH_MAIL_USER</code> and <code>OUTREACH_MAIL_PASSWORD</code> to the site&apos;s
          variables in Vercel, then redeploy.
        </p>
      )}
      {desk.mailError && <p className={s.errorBox}>Sending failed · {desk.mailError}</p>}
      {desk.inboxError && <p className={s.errorBox}>The inbox could not be read · {desk.inboxError}</p>}
    </section>
  )
}

export default async function LinksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const base = await requireSystem()
  const query = await searchParams

  const counters = await trySystem(async () => {
    const [pending, clips] = await Promise.all([countItems('approval', 'pending'), countClipsToReview()])
    return { pending, clips }
  })
  let desk: Desk | null = null
  try {
    desk = await getDesk()
  } catch (err) {
    if (!(err instanceof LinksNotReadyError)) throw err
  }

  const live = desk ? desk.wins.filter((w) => w.live && w.rel !== 'mention') : []
  const domains = new Set(live.map((w) => w.source_domain)).size
  const followed = live.filter((w) => w.rel === 'follow').length
  const contacted = desk ? desk.pipeline.reduce((sum, line) => sum + line.counts.contacted + line.counts.replied + line.counts.won + line.counts.lost, 0) : 0

  return (
    <Shell base={base} active="links" pending={counters.ready ? counters.value.pending : 0} clips={counters.ready ? counters.value.clips : 0}>
      <PageHead
        title="Links"
        lead={
          desk
            ? `${desk.review.length} email(s) to review · ${desk.ownerTasks.length} task(s) for you · ${Math.min(desk.caps.approved, LINKS_GATE)} of the first ${LINKS_GATE} emails approved · every link below was found on its page by the site itself`
            : undefined
        }
      />

      {!desk && (
        <p className={s.notice} role="status">
          The Link Builder&apos;s tables do not exist in Supabase yet. Run <code>supabase/migrations/013_links.sql</code> in the SQL editor: the pipeline, the emails and the links will show up here.
        </p>
      )}

      {desk && (
        <>
          <div className={s.kpis}>
            <Kpi label="Sites linking to us" value={fmtInt(domains)} context={`${fmtInt(live.length)} live link(s), ${fmtInt(followed)} followed`} />
            <Kpi label="To review" value={fmtInt(desk.review.length)} tone={desk.review.length > 0 ? 'warn' : undefined} context="emails waiting for your decision" />
            <Kpi
              label="Approved"
              value={fmtInt(desk.caps.approved)}
              unit={`of ${LINKS_GATE}`}
              chip={desk.caps.gatePassed ? 'Gate passed' : undefined}
              chipTone="good"
              context={desk.caps.gatePassed ? 'only journalist quotes still wait for you' : 'every email needs your approval until then'}
            />
            <Kpi label="Answers" value={fmtInt(desk.replies.length)} context={`waiting for the agent · ${fmtInt(contacted)} site(s) contacted so far`} />
          </div>

          <Status desk={desk} />

          {desk.review.length > 0 && <h2 className={s.sectionLabel}>To review</h2>}
          {desk.review.map((message) => (
            <ReviewCard key={message.id} message={message} error={query.error === 'note'} />
          ))}

          {desk.ownerTasks.length > 0 && <h2 className={s.sectionLabel}>For you</h2>}
          {desk.ownerTasks.map((prospect) => (
            <TaskCard key={prospect.id} prospect={prospect} />
          ))}

          <h2 className={s.sectionLabel}>Links earned</h2>
          <ListCard title="Checked on the page" counter={`${desk.wins.length}`} counterQuiet meta="opened again every Monday: is the link still there, still followed">
            {desk.wins.length === 0 && <p className={s.empty}>None yet · a link is listed here once the site has opened the page and found it.</p>}
            {desk.wins.length > 0 && (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead>
                    <tr>
                      <th scope="col">Site</th>
                      <th scope="col" className={s.num}>
                        Authority
                      </th>
                      <th scope="col">Kind</th>
                      <th scope="col">Anchor</th>
                      <th scope="col">Points to</th>
                      <th scope="col">First seen</th>
                      <th scope="col">Now</th>
                    </tr>
                  </thead>
                  <tbody>
                    {desk.wins.map((win) => (
                      <tr key={win.id}>
                        <td className={s.strong}>
                          <a href={win.source_url} target="_blank" rel="noopener noreferrer nofollow">
                            {win.source_domain}
                          </a>
                        </td>
                        <td className={s.num}>{win.authority ?? <span className={s.missing}>{MISSING}</span>}</td>
                        <td>{REL_LABELS[win.rel] ?? win.rel}</td>
                        <td>{win.anchor || <span className={s.missing}>{MISSING}</span>}</td>
                        <td>{win.target_url ? win.target_url.replace(/^https?:\/\/(www\.)?pawcraftplan\.com/, '') || '/' : <span className={s.missing}>{MISSING}</span>}</td>
                        <td>{fmtDay(win.first_seen.slice(0, 10))}</td>
                        <td>
                          <span className={`${s.chip} ${win.live ? s.chipGood : s.chipBad}`}>{win.live ? 'Live' : 'Gone'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ListCard>

          <h2 className={s.sectionLabel}>Pipeline</h2>
          <ListCard title="Sites by lane" counter={`${desk.total}`} counterQuiet meta="one row per site, whatever the number of emails">
            {desk.pipeline.length === 0 && <p className={s.empty}>Empty · the agent fills it at its first run.</p>}
            {desk.pipeline.length > 0 && (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead>
                    <tr>
                      <th scope="col">Lane</th>
                      {PROSPECT_STATUSES.map((status) => (
                        <th key={status} scope="col" className={s.num}>
                          {PROSPECT_STATUS_LABELS[status]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {desk.pipeline.map((line) => (
                      <tr key={line.lane}>
                        <td className={s.strong}>{LANE_LABELS[line.lane]}</td>
                        {PROSPECT_STATUSES.map((status) => (
                          <td key={status} className={s.num}>
                            {line.counts[status] > 0 ? fmtInt(line.counts[status]) : <span className={s.missing}>{MISSING}</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ListCard>

          <h2 className={s.sectionLabel}>Mail</h2>
          <ListCard title="Answers the agent has not dealt with yet" counter={`${desk.replies.length}`} counterQuiet={desk.replies.length === 0} meta="it reads them at its next run">
            <MessageRows messages={desk.replies} empty="None is waiting." />
          </ListCard>
          <ListCard title="Sent in your name" counter={`${desk.recent.length}`} counterQuiet meta="the latest 40 · open one to read it">
            <MessageRows messages={desk.recent} empty="Nothing has gone out yet." />
          </ListCard>
        </>
      )}
    </Shell>
  )
}
