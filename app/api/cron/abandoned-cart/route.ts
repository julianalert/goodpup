import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createServerClient } from '@/lib/supabase'
import {
  RECOVERY_EMAIL_SEQUENCE,
  RECOVERY_EMAIL_DELAYS_MINUTES,
  type RecoveryEmailData,
} from '@/lib/recovery-emails'
import { SITE_URL, SITE_EMAIL } from '@/lib/site'
import { quizIdOf, type QuizId } from '@/lib/quizzes'
import { LEASH_RECOVERY_SEQUENCE } from '@/lib/quizzes/leash-emails'
import { PUPPY_RECOVERY_SEQUENCE } from '@/lib/quizzes/puppy-emails'
import type { RecoveryEmailFn } from '@/lib/recovery-emails'
import { isReservedAddress } from '@/lib/system/tests'

// Each quiz has its own four emails, sent on the same schedule. A leash-quiz row
// whose answers were never stored (before migration 009) reads as a general row,
// and gets the general sequence about its problem.
const SEQUENCES: Record<QuizId, RecoveryEmailFn[]> = {
  general: RECOVERY_EMAIL_SEQUENCE,
  leash: LEASH_RECOVERY_SEQUENCE,
  puppy: PUPPY_RECOVERY_SEQUENCE,
}

type Supabase = ReturnType<typeof createServerClient>

// Why the last attempt for a row did not send (migration 012), so the reason is in the
// database, where the agents read it (`sys.mjs emails`), and not only in Vercel's logs.
// `giveUp` also takes the row out of the sequence: without it, an address that can
// never receive mail would be tried again every 15 minutes for ever.
async function recordFailure(supabase: Supabase, sessionId: string, reason: string, giveUp: boolean) {
  const patch: Record<string, unknown> = { recovery_error: `${new Date().toISOString().slice(0, 16)}Z ${reason}`.slice(0, 500) }
  if (giveUp) patch.recovery_suppressed = true
  const { error } = await supabase.from('submissions').update(patch).eq('session_id', sessionId)
  // Before migration 012 the column does not exist: still stop trying a dead address
  if (error && giveUp) {
    await supabase.from('submissions').update({ recovery_suppressed: true }).eq('session_id', sessionId)
  }
}

// Resend answers 422 "validation_error" when the request itself is wrong. Only a
// message about the `to` field means this address will never work: anything else
// (the sender, the domain, a quota) is ours to fix, and the row must stay in the queue.
function isBadRecipient(error: { statusCode?: number | null; name?: string; message?: string }): boolean {
  return error.statusCode === 422 && error.name === 'validation_error' && /[`'"]to[`'"]/.test(error.message ?? '')
}

// Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` — we verify it.
// In local development (CRON_SECRET unset) the check is skipped so you can
// hit the route directly with curl or fetch.
function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return true // dev / local — no secret configured
  const auth = req.headers.get('authorization')
  return auth === `Bearer ${secret}`
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServerClient()
  const resend = new Resend(process.env.RESEND_API_KEY)
  const now = new Date()
  const results: Array<{ session_id: string; emailIndex: number; outcome: string }> = []

  // ── Find all submissions eligible for the next recovery email ────────────
  //
  // We fetch all unpaid, unsuppressed submissions that have an email address
  // and haven't finished the sequence yet (recovery_emails_sent < 4).
  // We check timing client-side because Supabase JS doesn't support complex
  // interval OR conditions in a single filter call.
  //
  // Max 200 rows per run to stay within Vercel function memory/time limits.

  const { data: candidates, error } = await supabase
    .from('submissions')
    // Every column: the quiz columns (migration 009) may not exist yet, and naming a
    // missing one would stop every recovery email. Unpaid rows hold no plan, so this is light.
    .select('*')
    .eq('recovery_suppressed', false)
    .neq('status', 'paid')
    .not('email', 'is', null)
    .lt('recovery_emails_sent', RECOVERY_EMAIL_SEQUENCE.length)
    .order('created_at', { ascending: true })
    .limit(200)

  if (error) {
    console.error('[cron/abandoned-cart] Supabase fetch error:', error.message)
    return NextResponse.json({ error: 'Database error' }, { status: 500 })
  }

  if (!candidates || candidates.length === 0) {
    return NextResponse.json({ sent: 0, skipped: 0 })
  }

  // ── Process each candidate ───────────────────────────────────────────────

  for (const row of candidates) {
    const emailIndex: number = row.recovery_emails_sent ?? 0
    const delayMinutes = RECOVERY_EMAIL_DELAYS_MINUTES[emailIndex]
    const createdAt = new Date(row.created_at)
    const dueAt = new Date(createdAt.getTime() + delayMinutes * 60 * 1000)

    if (now < dueAt) {
      results.push({ session_id: row.session_id, emailIndex, outcome: 'not_due_yet' })
      continue
    }

    // example.com and the like: nobody receives mail there, and Resend refuses them
    if (isReservedAddress(row.email)) {
      await recordFailure(supabase, row.session_id, 'made-up address (reserved domain): nothing sent', true)
      results.push({ session_id: row.session_id, emailIndex, outcome: 'gave_up_bad_address' })
      continue
    }

    const data: RecoveryEmailData = {
      sessionId:  row.session_id,
      dogName:    row.dog_name    ?? 'your dog',
      dogBreed:   row.dog_breed   ?? 'your dog\'s breed',
      dogAge:     row.dog_age     ?? null,
      problems:   row.problems    ?? [],
      dailyTime:  row.daily_time  ?? null,
      living:     row.living      ?? null,
      email:      row.email!,
      answers:    row.quiz_answers ?? null,
    }

    const sequence = SEQUENCES[quizIdOf(row)] ?? RECOVERY_EMAIL_SEQUENCE
    const { subject, previewText, html } = sequence[emailIndex](data)

    try {
      const sendResult = await resend.emails.send({
        from:    `Julian @ PawCraft <${SITE_EMAIL}>`,
        to:      data.email,
        subject,
        html:    addPreviewText(html, previewText),
        headers: {
          'List-Unsubscribe': `<${process.env.NEXT_PUBLIC_APP_URL ?? SITE_URL}/api/unsubscribe?session_id=${row.session_id}>`,
        },
      })

      if (sendResult.error) {
        console.error(`[cron/abandoned-cart] Resend error for ${row.session_id}:`, sendResult.error)
        const giveUp = isBadRecipient(sendResult.error)
        await recordFailure(supabase, row.session_id, `Resend refused email ${emailIndex + 1}: ${sendResult.error.message}`, giveUp)
        results.push({ session_id: row.session_id, emailIndex, outcome: giveUp ? 'gave_up_bad_address' : 'resend_error' })
        continue
      }

      // Increment the counter — even if status changed since we fetched,
      // the update will still succeed; the webhook suppression check stops
      // future emails regardless.
      await supabase
        .from('submissions')
        .update({ recovery_emails_sent: emailIndex + 1 })
        .eq('session_id', row.session_id)

      // An earlier attempt had failed and this one went through: forget the error.
      // (Only set once migration 012 is run, so this never touches a missing column.)
      if (row.recovery_error) {
        await supabase.from('submissions').update({ recovery_error: null }).eq('session_id', row.session_id)
      }

      results.push({ session_id: row.session_id, emailIndex, outcome: 'sent' })
    } catch (err) {
      console.error(`[cron/abandoned-cart] Unexpected error for ${row.session_id}:`, err)
      await recordFailure(supabase, row.session_id, `email ${emailIndex + 1} failed: ${err instanceof Error ? err.message : 'unknown error'}`, false)
      results.push({ session_id: row.session_id, emailIndex, outcome: 'error' })
    }
  }

  const sent    = results.filter((r) => r.outcome === 'sent').length
  const skipped = results.filter((r) => r.outcome === 'not_due_yet').length
  const failed  = results.filter((r) => r.outcome !== 'sent' && r.outcome !== 'not_due_yet').length

  console.log(`[cron/abandoned-cart] Done — sent:${sent} skipped:${skipped} failed:${failed}`)

  return NextResponse.json({ sent, skipped, failed, details: results })
}

/**
 * Injects a hidden preview-text snippet right after <body> so email clients
 * show the custom preview line instead of the first body text.
 */
function addPreviewText(html: string, previewText: string): string {
  const escaped = previewText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  const snippet = `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escaped}&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;</div>`

  return html.replace('<body', `${snippet}<body`)
}
