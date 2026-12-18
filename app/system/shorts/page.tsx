import Link from 'next/link'
import { requireSystem, systemPath } from '@/lib/system/auth'
import {
  PLATFORM_LABELS,
  SHORTS_GATE,
  SHORTS_PLATFORMS,
  accountDayBefore,
  approvedCount,
  gained,
  getAccounts,
  getShortsAccounts,
  listClips,
  type AccountsLog,
  type ShortsAccounts,
  type Clip,
} from '@/lib/system/shorts'
import { countItems } from '@/lib/system/store'
import { trySystem } from '../_components/data'
import { Kpi, ListCard, MISSING, NotReadyNotice, PageHead, Shell, fmtDateTime, fmtDay, fmtInt } from '../_components/ui'
import { ClipCard, ClipStatusChip } from './clip'
import s from '../system.module.css'

// The Short Form Producer's clips: what waits for the owner's review, what is approved
// and still to post by hand, and what is out with its numbers (lib/system/shorts.ts).
// The agent reads the two accounts every morning: their followers, and each post.

const signed = (n: number) => (n > 0 ? `+${fmtInt(n)}` : fmtInt(n))

/** The two accounts as the agent last read them, with what a week changed */
function AccountsCard({ accounts, known }: { accounts: AccountsLog; known: ShortsAccounts }) {
  const read = SHORTS_PLATFORMS.some((platform) => (accounts[platform] ?? []).length > 0)
  return (
    <ListCard title="The accounts" meta="read every morning by the agent, on the public pages">
      {!read && <p className={s.empty}>Not read yet · the agent reads both accounts at its next run.</p>}
      {read && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col" className={s.num}>
                  Followers
                </th>
                <th scope="col" className={s.num}>
                  In 7 days
                </th>
                <th scope="col" className={s.num}>
                  Posts
                </th>
                <th scope="col" className={s.num}>
                  Likes in all
                </th>
                <th scope="col">Read</th>
              </tr>
            </thead>
            <tbody>
              {SHORTS_PLATFORMS.map((platform) => {
                const account = known[platform]
                if (!account) return null
                const days = accounts[platform] ?? []
                const last = days[days.length - 1]
                const week = last ? accountDayBefore(days, last, 7) : undefined
                const missing = <span className={s.missing}>{MISSING}</span>
                return (
                  <tr key={platform}>
                    <td className={s.strong}>
                      <a href={account.url} target="_blank" rel="noreferrer">
                        {PLATFORM_LABELS[platform]} · @{account.handle}
                      </a>
                    </td>
                    <td className={s.num}>{last?.followers !== undefined ? fmtInt(last.followers) : missing}</td>
                    <td className={s.num}>{last?.followers !== undefined && week?.followers !== undefined ? signed(last.followers - week.followers) : missing}</td>
                    <td className={s.num}>{last?.posts !== undefined ? fmtInt(last.posts) : missing}</td>
                    <td className={s.num}>{last?.likes !== undefined ? fmtInt(last.likes) : missing}</td>
                    <td>{last ? fmtDateTime(last.at) : missing}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </ListCard>
  )
}

function lastNote(clip: Clip): string | null {
  return clip.ownerNote ?? null
}

/** A clip as one line: sent back, or declined */
function ClipRows({ clips, base, empty }: { clips: Clip[]; base: string; empty: string }) {
  if (clips.length === 0) return <p className={s.empty}>{empty}</p>
  return (
    <ul className={s.rows}>
      {clips.map((clip) => (
        <li key={clip.id} className={s.row}>
          <div className={s.rowMain}>
            <div className={s.rowTop}>
              <ClipStatusChip status={clip.status} />
              <Link href={systemPath(base, `/shorts/${clip.id}`)} className={s.rowTitle}>
                {clip.title}
              </Link>
            </div>
            <p className={s.rowSub}>{clip.hook.text}</p>
            {lastNote(clip) && <p className={s.rowNote}>Your note · {lastNote(clip)}</p>}
          </div>
          <div className={s.rowSide}>
            <span>
              {fmtDay(clip.date)} · {clip.duration} s
            </span>
            <Link href={systemPath(base, `/shorts/${clip.id}`)} className={`${s.btn} ${s.btnSmall}`}>
              Open
            </Link>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default async function ShortsPage() {
  const base = await requireSystem()

  const result = await trySystem(async () => {
    const [clips, pending, accounts, known] = await Promise.all([listClips({ limit: 200 }), countItems('approval', 'pending'), getAccounts(), getShortsAccounts()])
    return { clips, pending, accounts, known }
  })

  const clips = result.ready ? result.value.clips : []
  const review = clips.filter((c) => c.status === 'review')
  const toPost = clips.filter((c) => c.status === 'approved')
  const sentBack = clips.filter((c) => c.status === 'changes')
  const posted = clips.filter((c) => c.status === 'posted')
  const declined = clips.filter((c) => c.status === 'declined')
  const approved = approvedCount(clips)
  const here = systemPath(base, '/shorts')

  return (
    <Shell base={base} active="shorts" pending={result.ready ? result.value.pending : 0} clips={review.length}>
      <PageHead
        title="Shorts"
        lead={`${review.length} to review · ${Math.min(approved, SHORTS_GATE)} of the first ${SHORTS_GATE} approved · you post each clip by hand · the agent finds each post on the accounts and reads its numbers every morning`}
      />

      {!result.ready && <NotReadyNotice />}

      {result.ready && (
        <div className={s.kpis}>
          <Kpi label="To review" value={fmtInt(review.length)} tone={review.length > 0 ? 'warn' : undefined} context="waiting for your decision" />
          <Kpi
            label="Approved"
            value={fmtInt(approved)}
            unit={`of ${SHORTS_GATE}`}
            chip={approved >= SHORTS_GATE ? 'Gate passed' : undefined}
            chipTone="good"
            context={approved >= SHORTS_GATE ? undefined : 'every clip needs your approval until then'}
          />
          <Kpi label="To post" value={fmtInt(toPost.length)} context="approved, not posted yet" />
          <Kpi label="Posted" value={fmtInt(posted.length)} context="on at least one platform" />
        </div>
      )}

      {result.ready && clips.length === 0 && (
        <section className={s.card}>
          <p className={s.empty}>No clip yet · the Short Form Producer sends one a day, it shows up here with its captions.</p>
        </section>
      )}

      {review.length > 0 && <h2 className={s.sectionLabel}>To review</h2>}
      {review.map((clip) => (
        <ClipCard key={clip.id} clip={clip} base={base} back={here} />
      ))}

      {toPost.length > 0 && <h2 className={s.sectionLabel}>Approved, to post</h2>}
      {toPost.map((clip) => (
        <ClipCard key={clip.id} clip={clip} base={base} back={`${here}#clip-${clip.id}`} />
      ))}

      {sentBack.length > 0 && (
        <>
          <h2 className={s.sectionLabel}>With the agent</h2>
          <ListCard title="Sent back for changes" counter={`${sentBack.length}`} counterQuiet meta="a new version comes at its next run">
            <ClipRows clips={sentBack} base={base} empty="" />
          </ListCard>
        </>
      )}

      {result.ready && (posted.length > 0 || toPost.length > 0) && (
        <>
          <h2 className={s.sectionLabel}>Posted</h2>
          <AccountsCard accounts={result.value.accounts} known={result.value.known} />
        </>
      )}

      {posted.length > 0 && (
        <>
          <ListCard title="Out, with their views" counter={`${posted.length}`} counterQuiet meta="views per platform, read on the public pages · open a clip for the other numbers, or to type the ones from the app">
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">Day</th>
                    <th scope="col">Clip</th>
                    {SHORTS_PLATFORMS.map((platform) => (
                      <th key={platform} scope="col" className={s.num}>
                        {PLATFORM_LABELS[platform]}
                      </th>
                    ))}
                    <th scope="col" className={s.num}>
                      All
                    </th>
                    <th scope="col" className={s.num}>
                      Since the reading before
                    </th>
                    <th scope="col" aria-label="Open" />
                  </tr>
                </thead>
                <tbody>
                  {posted.map((clip) => {
                    const total = SHORTS_PLATFORMS.reduce((sum, p) => sum + (clip.posts[p]?.views ?? 0), 0)
                    const anyViews = SHORTS_PLATFORMS.some((p) => clip.posts[p]?.views !== undefined)
                    const gains = SHORTS_PLATFORMS.flatMap((p) => {
                      const post = clip.posts[p]
                      const gain = post ? gained(post, 'views') : null
                      return gain ? [gain.n] : []
                    })
                    return (
                      <tr key={clip.id}>
                        <td>{fmtDay(clip.date)}</td>
                        <td>
                          <Link href={systemPath(base, `/shorts/${clip.id}`)}>{clip.title}</Link>
                        </td>
                        {SHORTS_PLATFORMS.map((platform) => {
                          const post = clip.posts[platform]
                          return (
                            <td key={platform} className={s.num}>
                              {post?.views !== undefined ? fmtInt(post.views) : post?.url ? 'posted' : <span className={s.missing}>{MISSING}</span>}
                            </td>
                          )
                        })}
                        <td className={`${s.num} ${s.strong}`}>{anyViews ? fmtInt(total) : <span className={s.missing}>{MISSING}</span>}</td>
                        <td className={s.num}>{gains.length > 0 ? signed(gains.reduce((sum, n) => sum + n, 0)) : <span className={s.missing}>{MISSING}</span>}</td>
                        <td className={s.num}>
                          <Link href={systemPath(base, `/shorts/${clip.id}`)} className={`${s.btn} ${s.btnSmall}`}>
                            Open
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </ListCard>
        </>
      )}

      {declined.length > 0 && (
        <>
          <h2 className={s.sectionLabel}>History</h2>
          <ListCard title="Declined" counter={`${declined.length}`} counterQuiet>
            <ClipRows clips={declined} base={base} empty="" />
          </ListCard>
        </>
      )}
    </Shell>
  )
}
