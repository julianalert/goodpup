import Link from 'next/link'
import { systemPath } from '@/lib/system/auth'
import {
  CLIP_STATUS_LABELS,
  NUMBER_FIELDS,
  PLATFORM_LABELS,
  SHORTS_PLATFORMS,
  series,
  type Clip,
  type ClipStatus,
} from '@/lib/system/shorts'
import { reviewClip, saveClipPostsAction } from '../actions'
import { Avatar } from '../_components/avatars'
import { CopyButton } from '../_components/copy'
import { fmtDateTime, fmtDay, fmtInt } from '../_components/ui'
import s from '../system.module.css'

const STATUS_TONE: Record<ClipStatus, string> = {
  review: s.chipWarn,
  changes: s.chipWarn,
  approved: s.chipGood,
  posted: s.chipGood,
  declined: s.chipBad,
}

export function ClipStatusChip({ status }: { status: ClipStatus }) {
  return <span className={`${s.chip} ${STATUS_TONE[status] ?? ''}`}>{CLIP_STATUS_LABELS[status] ?? status}</span>
}

const EVENT_LABELS: Record<string, string> = {
  created: 'sent',
  updated: 'sent again',
  resubmitted: 'sent again after your note',
  approved: 'approved',
  changes: 'changes asked',
  declined: 'declined',
  posted: 'posted',
}

function Caption({ name, meta, text }: { name: string; meta?: string; text: string }) {
  return (
    <div className={s.caption}>
      <div className={s.captionBar}>
        <span className={s.captionName}>
          {name}
          {meta && <span className={s.captionMeta}> · {meta}</span>}
        </span>
        <CopyButton text={text} />
      </div>
      <p className={s.captionText}>{text}</p>
    </div>
  )
}

/** Approve, send back or decline: the note is what the agent works from at its next run */
function ReviewForm({ clip, back }: { clip: Clip; back: string }) {
  return (
    <form action={reviewClip} className={s.form}>
      <input type="hidden" name="id" value={clip.id} />
      <input type="hidden" name="back" value={back} />
      <label className={s.label} htmlFor={`note-${clip.id}`}>
        Note for the agent (needed to ask for changes or to decline)
      </label>
      <textarea
        id={`note-${clip.id}`}
        name="note"
        className={s.textarea}
        maxLength={2000}
        placeholder="What to change: the hook, the pace, a picture, a line of the caption…"
      />
      <div className={s.formRow}>
        <button type="submit" name="decision" value="approved" className={`${s.btn} ${s.btnPrimary}`}>
          Approve
        </button>
        <button type="submit" name="decision" value="changes" className={s.btn}>
          Ask for changes
        </button>
        <button type="submit" name="decision" value="declined" className={s.btn}>
          Decline
        </button>
      </div>
    </form>
  )
}

/** Where the clip is on each platform once posted by hand, and the numbers read there */
function PostsForm({ clip, back }: { clip: Clip; back: string }) {
  return (
    <form action={saveClipPostsAction} className={s.form}>
      <input type="hidden" name="id" value={clip.id} />
      <input type="hidden" name="back" value={back} />
      <span className={s.label}>
        Posted by hand · the agent finds each post on the accounts by its caption and reads its numbers every morning. You can paste an address yourself, or type
        the figures from the app: a figure of yours is never lowered.
      </span>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">Platform</th>
              <th scope="col">Address of the post</th>
              {NUMBER_FIELDS.map((field) => (
                <th key={field} scope="col" className={s.num}>
                  {field[0].toUpperCase() + field.slice(1)}
                </th>
              ))}
              <th scope="col">Read</th>
            </tr>
          </thead>
          <tbody>
            {SHORTS_PLATFORMS.map((platform) => {
              const post = clip.posts[platform]
              return (
                <tr key={platform}>
                  <td className={s.strong}>{PLATFORM_LABELS[platform]}</td>
                  <td>
                    <input
                      type="url"
                      name={`url_${platform}`}
                      defaultValue={post?.url ?? ''}
                      className={`${s.input} ${s.inputUrl}`}
                      placeholder="https://"
                      aria-label={`${PLATFORM_LABELS[platform]}: address of the post`}
                    />
                  </td>
                  {NUMBER_FIELDS.map((field) => (
                    <td key={field} className={s.num}>
                      <input
                        type="text"
                        inputMode="numeric"
                        name={`${field}_${platform}`}
                        defaultValue={post?.[field] ?? ''}
                        className={`${s.input} ${s.inputSmall}`}
                        aria-label={`${PLATFORM_LABELS[platform]}: ${field}`}
                      />
                    </td>
                  ))}
                  <td>
                    {post?.readAt ? (
                      `${fmtDateTime(post.readAt)} · ${post.readBy === 'owner' ? 'you' : 'the agent'}`
                    ) : (
                      <span className={s.missing}>–</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {SHORTS_PLATFORMS.map((platform) => {
        const post = clip.posts[platform]
        const days = post ? series(post, 'views') : []
        if (days.length < 2) return null
        return (
          <p key={platform} className={s.rowSub}>
            {PLATFORM_LABELS[platform]} · views day by day · {days.slice(-14).map((day) => `${fmtDay(day.at.slice(0, 10))} ${fmtInt(day.n)}`).join(' · ')}
          </p>
        )
      })}
      <div className={s.formRow}>
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>
          Save
        </button>
      </div>
    </form>
  )
}

/**
 * One clip in full: the video, the hook, the captions to copy, and what the owner can
 * do with it at this stage (review it, or record where he posted it).
 */
export function ClipCard({
  clip,
  base,
  back,
  linkTitle = true,
}: {
  clip: Clip
  base: string
  /** Where the forms send the owner back to */
  back: string
  /** The title links to the clip's own page (not on that page itself) */
  linkTitle?: boolean
}) {
  const download = `${clip.videoUrl}${clip.videoUrl.includes('?') ? '&' : '?'}download=${clip.id}.mp4`
  const notes = clip.history.filter((event) => event.by === 'owner' && event.note)

  return (
    <section className={s.card} id={`clip-${clip.id}`}>
      <div className={s.cardHead}>
        <div className={s.rowTop}>
          <ClipStatusChip status={clip.status} />
          <h2 className={s.cardTitle}>
            {linkTitle ? (
              <Link href={systemPath(base, `/shorts/${clip.id}`)} className={s.rowTitle} style={{ fontWeight: 600 }}>
                {clip.title}
              </Link>
            ) : (
              clip.title
            )}
          </h2>
        </div>
        <span className={s.rowSide}>
          <span className={s.byline}>
            <Avatar slug="shorts" size={24} />
            {[fmtDay(clip.date), `${clip.duration} s`, clip.series, clip.version > 1 ? `version ${clip.version}` : ''].filter(Boolean).join(' · ')}
          </span>
        </span>
      </div>

      <div className={s.clip}>
        <div className={s.clipMedia}>
          <video className={s.clipVideo} src={clip.videoUrl} poster={clip.coverUrl} controls playsInline preload="metadata" />
          <a href={download} className={`${s.btn} ${s.btnSmall}`}>
            Download the mp4
          </a>
          {clip.sheetUrl && (
            <a href={clip.sheetUrl} target="_blank" rel="noopener noreferrer" className={s.linkAction}>
              Frame sheet →
            </a>
          )}
        </div>

        <div className={s.clipSide}>
          <div className={s.clipBlock}>
            <span className={s.label}>Hook</span>
            <p className={s.clipHook}>{clip.hook.text}</p>
            {clip.hook.visual && <p className={s.rowSub}>Picture · {clip.hook.visual}</p>}
            {clip.hook.spoken && <p className={s.rowSub}>Voice · {clip.hook.spoken}</p>}
          </div>

          {clip.why && (
            <div className={s.clipBlock}>
              <span className={s.label}>The bet</span>
              <p className={s.body}>{clip.why}</p>
            </div>
          )}

          {notes.length > 0 && (
            <div className={s.clipBlock}>
              {notes.map((event) => (
                <p key={event.at} className={s.rowNote}>
                  Your note · {event.note} ({EVENT_LABELS[event.event] ?? event.event}, {fmtDateTime(event.at)})
                </p>
              ))}
            </div>
          )}

          {clip.aiLabel && (
            <p className={s.notice}>
              AI label · this clip holds AI-made pictures or voice. When you post it, switch on the platform&apos;s own AI label.
            </p>
          )}

          <div className={s.clipBlock}>
            <span className={s.label}>Captions</span>
            <div className={s.captions}>
              <Caption name="TikTok" text={clip.captions.tiktok} />
              <Caption name="Instagram" text={clip.captions.instagram} />
              <Caption name="X" meta={`${clip.captions.x.length} of 280`} text={clip.captions.x} />
            </div>
          </div>

          <details className={s.more}>
            <summary className={s.linkAction}>Script, on-screen text, sources and history</summary>
            <div className={s.prose}>
              <h4>Script</h4>
              <ol>
                {clip.script.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
              {clip.onScreenText && clip.onScreenText.length > 0 && (
                <>
                  <h4>On-screen text</h4>
                  <ul>
                    {clip.onScreenText.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </>
              )}
              {clip.sources && clip.sources.length > 0 && (
                <>
                  <h4>Sources</h4>
                  <ul>
                    {clip.sources.map((source, i) => (
                      <li key={i}>
                        {source.claim} ·{' '}
                        <a href={source.url} target="_blank" rel="noopener noreferrer">
                          {hostOf(source.url)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <h4>History</h4>
              <ul>
                {clip.history.map((event, i) => (
                  <li key={i}>
                    {fmtDateTime(event.at)} · {event.by === 'owner' ? 'you' : 'the agent'} · {EVENT_LABELS[event.event] ?? event.event}
                  </li>
                ))}
              </ul>
            </div>
          </details>

          {clip.status === 'review' && <ReviewForm clip={clip} back={back} />}
          {(clip.status === 'approved' || clip.status === 'posted') && <PostsForm clip={clip} back={back} />}
          {clip.status === 'changes' && <p className={s.empty}>Sent back to the agent · it sends a new version at its next run.</p>}
        </div>
      </div>
    </section>
  )
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
