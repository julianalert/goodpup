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
import { parseAdCommand } from '@/lib/ad-commands'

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

/**
 * The owner's answer to a proposal on /admin/today.
 *
 * Yes: the decision becomes `approved`. If it carries an ad command, the command
 * is queued now and the Google Ads script applies it within the hour; otherwise
 * the agent that proposed it carries it out on its next run. No: `rejected`, and
 * the agents leave the subject alone for three weeks (agents/README.md).
 */
async function answerDecision(formData: FormData, approve: boolean) {
  await requireAdmin()

  const id = formData.get('id')
  if (typeof id !== 'string' || !id) redirect('/admin/today')

  const supabase = createServerClient()
  const now = new Date().toISOString()

  const { data: decision, error } = await supabase
    .from('decisions')
    .select('id, status, action')
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(`Could not load the decision: ${error.message}`)
  // Already answered (a double tap, or another tab): nothing to do
  if (!decision || decision.status !== 'proposed') redirect('/admin/today')

  if (approve) {
    const action = decision.action as { type?: string; kind?: unknown; params?: unknown } | null
    if (action?.type === 'ad_command') {
      const { data: limits, error: limitsError } = await supabase
        .from('limits')
        .select('daily_ad_budget_cents')
        .eq('id', true)
        .maybeSingle()
      if (limitsError || !limits) throw new Error('Could not read the limits.')

      // Checked again here: the limit may have changed since the agent proposed it
      const parsed = parseAdCommand(action.kind, action.params, limits.daily_ad_budget_cents)
      if (!parsed.ok) throw new Error(`This proposal can no longer be applied: ${parsed.error}`)

      const { error: queueError } = await supabase
        .from('ad_commands')
        .insert({ kind: parsed.command.kind, params: parsed.command.params, decision_id: decision.id })
      if (queueError) throw new Error(`Could not queue the change: ${queueError.message}`)
    }
  }

  const { error: updateError } = await supabase
    .from('decisions')
    .update({ status: approve ? 'approved' : 'rejected', decided_by: 'owner', decided_at: now })
    .eq('id', decision.id)
    .eq('status', 'proposed')
  if (updateError) throw new Error(`Could not save your answer: ${updateError.message}`)

  redirect('/admin/today')
}

export async function approveDecision(formData: FormData) {
  await answerDecision(formData, true)
}

export async function rejectDecision(formData: FormData) {
  await answerDecision(formData, false)
}
