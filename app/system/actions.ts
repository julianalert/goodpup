'use server'

import { cookies } from 'next/headers'
import { RedirectType, redirect } from 'next/navigation'
import { SESSION_TTL_SECONDS, createSessionToken, safeEqual } from '@/lib/admin-session'
import { AGENT_SLUGS, OWNER } from '@/lib/system/agents'
import { requireSystem, systemBase, systemPath } from '@/lib/system/auth'
import { SYSTEM_COOKIE } from '@/lib/system/host'
import { createItems, getItem, setItemStatus } from '@/lib/system/store'

// Same password as /admin (ADMIN_PASSWORD), a separate cookie: the dashboard lives
// on its own host. A long random password is the real defence; the delay only
// slows down guessing a little.
const FAIL_DELAY_MS = 750

export async function login(formData: FormData) {
  const base = await systemBase()
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) redirect(`${systemPath(base, '/login')}?error=unconfigured`)

  const password = formData.get('password')
  const ok = typeof password === 'string' && password.length > 0 && (await safeEqual(password, expected))
  if (!ok) {
    await new Promise((resolve) => setTimeout(resolve, FAIL_DELAY_MS))
    redirect(`${systemPath(base, '/login')}?error=invalid`)
  }

  const cookieStore = await cookies()
  cookieStore.set({
    name: SYSTEM_COOKIE,
    value: await createSessionToken(expected),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })

  redirect(systemPath(base, '/'))
}

export async function logout() {
  const base = await systemBase()
  const cookieStore = await cookies()
  cookieStore.set({ name: SYSTEM_COOKIE, value: '', path: '/', maxAge: 0 })
  redirect(systemPath(base, '/login'))
}

/** Where to send the owner after an action: the page the form was on, if it is one of ours */
function backTo(formData: FormData, base: string, fallback: string): string {
  const back = formData.get('back')
  if (typeof back === 'string' && back.startsWith('/') && !back.startsWith('//')) return back
  return systemPath(base, fallback)
}

function text(formData: FormData, name: string, max: number): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

/** The owner approves or rejects something an agent asked for */
export async function decide(formData: FormData) {
  const base = await requireSystem()
  const id = text(formData, 'id', 64)
  const decision = formData.get('decision')
  if (!id || (decision !== 'approved' && decision !== 'rejected')) redirect(systemPath(base, '/inbox'))

  const item = await getItem(id)
  if (item?.type === 'approval' && item.status === 'pending') {
    await setItemStatus(id, decision, { ownerNote: text(formData, 'note', 4000) || null, decided: true })
  }
  redirect(backTo(formData, base, '/inbox'))
}

/** The owner closes a recommendation, an incident or a directive */
export async function closeItem(formData: FormData) {
  const base = await requireSystem()
  const id = text(formData, 'id', 64)
  const status = text(formData, 'status', 20)
  const item = id ? await getItem(id) : null
  // Approvals only change through decide()
  if (item && item.type !== 'approval' && ['done', 'dismissed', 'resolved', 'archived'].includes(status)) {
    await setItemStatus(id, status, { ownerNote: text(formData, 'note', 4000) || undefined, decided: true })
  }
  // Back on the same page: replace, so that "Retour" still leaves it in one click
  redirect(backTo(formData, base, '/'), RedirectType.replace)
}

/** The owner adds his note to a recommendation or an incident already closed without one */
export async function addNote(formData: FormData) {
  const base = await requireSystem()
  const id = text(formData, 'id', 64)
  const note = text(formData, 'note', 4000)
  const item = id ? await getItem(id) : null
  if (item && note && !item.owner_note && item.status !== 'open' && (item.type === 'recommendation' || item.type === 'incident')) {
    // Same status: only the note and its date change, which puts the item back in the agents' brief
    await setItemStatus(id, item.status, { ownerNote: note, decided: true })
  }
  redirect(backTo(formData, base, '/'), RedirectType.replace)
}

/** The owner writes to the agents: read by the recipient at the start of its next run */
export async function sendDirective(formData: FormData) {
  const base = await requireSystem()
  const message = text(formData, 'message', 6000)
  const to = text(formData, 'to', 40)
  if (message) {
    const firstLine = message.split('\n')[0]
    await createItems([
      {
        type: 'directive',
        agent: OWNER,
        to_agent: AGENT_SLUGS.includes(to) ? to : null,
        title: firstLine.length > 110 ? `${firstLine.slice(0, 107)}…` : firstLine,
        body: message,
        priority: formData.get('urgent') === 'on' ? 'urgent' : 'normal',
      },
    ])
  }
  redirect(backTo(formData, base, '/'))
}
