'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_PATH,
  SESSION_TTL_SECONDS,
  createSessionToken,
  safeEqual,
} from '@/lib/admin-session'
import { requireAdmin } from '@/lib/admin-auth'
import { createServerClient } from '@/lib/supabase'

// Slow down password guessing a little. Serverless makes a real rate limiter
// awkward without extra infrastructure; a long random password is the real defence.
const FAIL_DELAY_MS = 750

export async function login(formData: FormData) {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) redirect('/admin/login?error=unconfigured')

  const password = formData.get('password')
  const ok =
    typeof password === 'string' &&
    password.length > 0 &&
    (await safeEqual(password, expected))

  if (!ok) {
    await new Promise((resolve) => setTimeout(resolve, FAIL_DELAY_MS))
    redirect('/admin/login?error=invalid')
  }

  const cookieStore = await cookies()
  cookieStore.set({
    name: ADMIN_COOKIE,
    value: await createSessionToken(expected),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: ADMIN_COOKIE_PATH,
    maxAge: SESSION_TTL_SECONDS,
  })

  redirect('/admin')
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.set({ name: ADMIN_COOKIE, value: '', path: ADMIN_COOKIE_PATH, maxAge: 0 })
  redirect('/admin/login')
}

/**
 * Lift a pause the hard stops put on the ads (lib/ad-guard.ts). The Google Ads
 * script switches the campaigns it paused back on at its next hourly run, and
 * the stop-loss starts counting again from tomorrow. If the cause is still
 * there (plans still failing, say), the next sync pauses them again.
 */
export async function resumeAds() {
  await requireAdmin()

  const supabase = createServerClient()
  const now = new Date().toISOString()

  const { error } = await supabase
    .from('limits')
    .update({ ads_paused: false, ads_paused_reason: null, ads_paused_at: null, stop_loss_reset_at: now })
    .eq('id', true)
  if (error) throw new Error(`Could not resume the ads: ${error.message}`)

  const { error: decisionError } = await supabase.from('decisions').insert({
    agent: 'owner',
    level: 'approval',
    status: 'executed',
    title: 'Resumed Google Ads after a pause',
    decided_by: 'owner',
    decided_at: now,
  })
  if (decisionError) console.error('[admin] could not record the resume:', decisionError.message)

  redirect('/admin')
}
