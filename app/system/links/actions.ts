'use server'

import { RedirectType, redirect } from 'next/navigation'
import { requireSystem, systemPath } from '@/lib/system/auth'
import { closeOwnerTask, decideMessage, setPaused } from '@/lib/system/links'

// What the owner does on the Links page (lib/system/links.ts): he approves or declines
// an email the Link Builder wrote, closes a task that only he could do, and switches
// all outreach off or back on.

function text(formData: FormData, name: string, max: number): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function page(base: string, query = ''): string {
  return `${systemPath(base, '/links')}${query}`
}

/** Approve an email (it joins the sending queue) or decline it with a note for the agent */
export async function reviewMessage(formData: FormData) {
  const base = await requireSystem()
  const id = text(formData, 'id', 40)
  const decision = formData.get('decision')
  if (!id || (decision !== 'approved' && decision !== 'declined')) redirect(page(base))
  const note = text(formData, 'note', 2000)
  // The agent can only write better from what it is told
  if (decision === 'declined' && !note) redirect(page(base, `?error=note#message-${id}`), RedirectType.replace)
  await decideMessage(id, decision, note)
  redirect(page(base), RedirectType.replace)
}

/** A task only the owner could do (a CAPTCHA, an account, a call): done, or skipped */
export async function ownerTask(formData: FormData) {
  const base = await requireSystem()
  const id = text(formData, 'id', 40)
  const outcome = formData.get('outcome')
  if (id && (outcome === 'done' || outcome === 'skip')) await closeOwnerTask(id, outcome, text(formData, 'note', 600))
  redirect(page(base), RedirectType.replace)
}

/** The switch above everything: while outreach is paused nothing is queued and nothing is sent */
export async function pauseOutreach(formData: FormData) {
  const base = await requireSystem()
  await setPaused(formData.get('paused') === 'yes')
  redirect(page(base), RedirectType.replace)
}
