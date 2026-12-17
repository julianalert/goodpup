import { notFound } from 'next/navigation'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { countClipsToReview, getClip } from '@/lib/system/shorts'
import { countItems } from '@/lib/system/store'
import { BackLink } from '../../_components/back'
import { trySystem } from '../../_components/data'
import { Shell } from '../../_components/ui'
import { ClipCard } from '../clip'
import s from '../../system.module.css'

const ERROR_MESSAGES: Record<string, string> = {
  note: 'Nothing was saved · write a note to ask for changes or to decline: the agent can only fix what you tell it.',
  post: 'Nothing was saved · one address or number could not be read. An address starts with https://, a number is a whole number.',
}

export default async function ClipPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const base = await requireSystem()
  const { id } = await params
  if (!/^[a-z0-9-]{3,60}$/.test(id)) notFound()

  const result = await trySystem(async () => {
    const [clip, pending, clips] = await Promise.all([getClip(id), countItems('approval', 'pending'), countClipsToReview()])
    return { clip, pending, clips }
  })
  if (!result.ready || !result.value.clip) notFound()
  const { clip, pending, clips } = result.value

  const query = await searchParams
  const errorKey = Array.isArray(query.error) ? query.error[0] : query.error
  const error = errorKey ? ERROR_MESSAGES[errorKey] ?? null : null
  const list = systemPath(base, '/shorts')

  return (
    <Shell base={base} active="shorts" pending={pending} clips={clips}>
      <BackLink href={list} label="All clips" />
      {error && (
        <p className={s.errorBox} role="alert">
          {error}
        </p>
      )}
      {/* A decision sends the owner back to the list; a saved post keeps him on the clip */}
      <ClipCard clip={clip} base={base} back={clip.status === 'review' ? list : systemPath(base, `/shorts/${clip.id}`)} linkTitle={false} />
    </Shell>
  )
}
