/**
 * Abandoned-cart recovery email templates (4-email sequence).
 * Each function returns { subject, previewText, html } ready for Resend.
 *
 * Timing (controlled by the cron job):
 *   Email 1 — 30 min after email captured
 *   Email 2 — 24 h
 *   Email 3 — 72 h
 *   Email 4 — 120 h  (last ever)
 */

import { PRICE_LABEL } from './pricing'
import { SITE_URL, SITE_EMAIL } from './site'

export interface RecoveryEmailData {
  sessionId: string
  dogName: string
  dogBreed: string
  dogAge: string | null
  problems: string[]
  dailyTime: number | null
  living: string | null
  email: string
  /** A focused quiz's own answers (submissions.quiz_answers); unused by this sequence */
  answers?: unknown
}

// ── Helpers ────────────────────────────────────────────────────────────────

const PROBLEM_LABELS: Record<string, string> = {
  leash_pulling:    'leash pulling',
  recall:           "won't come when called",
  jumping:          'jumping on people',
  barking:          'excessive barking',
  aggression:       'reactivity',
  separation:       'separation anxiety',
  destruction:      'chewing / destructive behaviour',
  basic_obedience:  'basic obedience',
  potty:            'potty training',
  biting:           'biting / mouthing',
  stealing:         'stealing food',
  fearful:          'fear & anxiety',
  crate_sleep:      'crying at night',
}

// Reads after the dog's name: "Why Milo pulls on the leash"
const PROBLEM_PHRASES: Record<string, string> = {
  leash_pulling:    'pulls on the leash',
  recall:           "won't come when called",
  jumping:          'jumps on people',
  barking:          'barks so much',
  aggression:       'reacts the way they do',
  separation:       "can't cope when left alone",
  destruction:      'chews and destroys things',
  basic_obedience:  "doesn't listen",
  potty:            'still has accidents indoors',
  biting:           'bites and mouths',
  stealing:         'steals food',
  fearful:          'gets so scared',
  crate_sleep:      'cries at night',
}

const AGE_LABELS: Record<string, string> = {
  puppy_under6: 'puppy',
  puppy_6to12:  'young pup',
  adolescent:   'adolescent',
  adult:        'adult',
  senior:       'senior',
}

const LIVING_LABELS: Record<string, string> = {
  apartment:       'an apartment',
  house_no_garden: 'a house without a garden',
  house_garden:    'a house with a garden',
  rural:           'a rural setting',
}

function problemText(problems: string[]): string {
  const labels = problems.slice(0, 3).map((p) => PROBLEM_LABELS[p] ?? p)
  if (labels.length === 0) return 'their challenges'
  if (labels.length === 1) return labels[0]
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`
  return `${labels[0]}, ${labels[1]}, and ${labels[2]}`
}

function primaryProblem(problems: string[]): string {
  return problems.length > 0 ? (PROBLEM_LABELS[problems[0]] ?? 'the behaviour issue') : 'the behaviour issue'
}

function ageText(dogAge: string | null): string {
  return dogAge ? (AGE_LABELS[dogAge] ?? dogAge) : 'dog'
}

function livingText(living: string | null): string {
  return living ? (LIVING_LABELS[living] ?? living) : ''
}

function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? SITE_URL
}

/**
 * Link back to the order page, tagged so a sale this sequence wins back is credited
 * to it in analytics instead of showing up as direct traffic. utm_content says which
 * of the four emails was clicked.
 */
export function orderUrl(sessionId: string, emailNumber: number): string {
  const params = new URLSearchParams({
    session_id: sessionId,
    utm_source: 'email',
    utm_medium: 'abandoned_checkout',
    utm_campaign: 'recovery',
    utm_content: `email_${emailNumber}`,
  })
  return `${getAppUrl()}/order?${params}`
}

function unsubscribeUrl(sessionId: string): string {
  return `${getAppUrl()}/api/unsubscribe?session_id=${encodeURIComponent(sessionId)}`
}

// ── Shared layout wrappers ─────────────────────────────────────────────────
// Exported: a focused quiz's own sequence (lib/quizzes/leash-emails.ts) is built
// from the same blocks, so every recovery email looks the same.

export function emailShell(dogName: string, sessionId: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>PawCraft</title>
</head>
<body style="margin:0;padding:0;background:#F9F7F3;font-family:'DM Sans',Arial,sans-serif;-webkit-font-smoothing:antialiased;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background:#F9F7F3;">
  <tr><td align="center" style="padding:28px 16px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="max-width:520px;">

      <!-- HEADER -->
      <tr><td style="background:#1A6B4A;padding:22px 32px;border-radius:12px 12px 0 0;">
        <p style="font-family:Georgia,'Times New Roman',serif;font-size:20px;color:white;margin:0;font-weight:600;letter-spacing:-0.3px;">PawCraft</p>
      </td></tr>

      <!-- BODY -->
      <tr><td style="background:white;padding:32px 32px 24px;border-left:1px solid rgba(28,28,26,0.09);border-right:1px solid rgba(28,28,26,0.09);">
        ${bodyHtml}
      </td></tr>

      <!-- FOOTER -->
      <tr><td style="background:#F9F7F3;padding:18px 32px 20px;border:1px solid rgba(28,28,26,0.09);border-top:none;border-radius:0 0 12px 12px;">
        <p style="font-size:11px;color:#8A8A82;margin:0;line-height:1.6;">
          You're receiving this because you started building a plan for ${dogName} on PawCraft and left before completing your order.<br>
          Questions? Just reply. I read every one.<br>
          <a href="${unsubscribeUrl(sessionId)}" style="color:#8A8A82;text-decoration:underline;">Unsubscribe</a>
        </p>
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`
}

export function ctaButton(url: string, label: string): string {
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin:24px 0 8px;">
    <tr><td style="border-radius:99px;background:#1A6B4A;">
      <a href="${url}" style="display:inline-block;padding:14px 28px;color:white;font-size:14px;font-weight:500;text-decoration:none;border-radius:99px;font-family:'DM Sans',Arial,sans-serif;">${label}</a>
    </td></tr>
  </table>`
}

export function dogPill(dogName: string, dogBreed: string, dogAge: string | null, problems: string[]): string {
  const parts = [
    '🐾',
    dogName,
    dogBreed,
    dogAge ? AGE_LABELS[dogAge] ?? dogAge : null,
    problems.length > 0 ? problems.slice(0, 2).map((p) => PROBLEM_LABELS[p] ?? p).join(' + ') : null,
  ].filter(Boolean).join(' · ')

  return `<p style="display:inline-block;background:#E8F4EE;border:1px solid rgba(26,107,74,0.15);border-radius:99px;padding:6px 14px;font-size:12px;font-weight:500;color:#1A6B4A;margin:10px 0 16px;">${parts}</p>`
}

export function blockquote(quote: string, attribution: string): string {
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin:18px 0;">
    <tr><td style="border-left:3px solid #1A6B4A;padding:14px 16px;background:#F9F7F3;border-radius:0 8px 8px 0;">
      <p style="font-size:13px;color:#4A4A44;font-style:italic;margin:0 0 8px;line-height:1.65;">"${quote}"</p>
      <p style="font-size:11px;color:#8A8A82;margin:0;font-weight:500;">${attribution}</p>
    </td></tr>
  </table>`
}

export function bulletList(items: string[]): string {
  const rows = items.map(
    (item) => `<tr><td style="padding:4px 0;"><p style="margin:0;font-size:14px;color:#4A4A44;line-height:1.6;"><span style="color:#1A6B4A;margin-right:6px;">→</span>${item}</p></td></tr>`
  ).join('')
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin:14px 0;">${rows}</table>`
}

export function p(text: string, styles = ''): string {
  return `<p style="font-size:14px;color:#4A4A44;line-height:1.75;margin:0 0 16px;${styles}">${text}</p>`
}

export function sig(): string {
  return `<p style="font-size:14px;color:#4A4A44;line-height:1.75;margin:20px 0 0;">Julian<br><span style="font-size:12px;color:#8A8A82;">PawCraft</span></p>`
}

// ── Email 1 — 30 minutes — Warm personal ──────────────────────────────────

export function recoveryEmail1(d: RecoveryEmailData) {
  const subject = `${d.dogName}'s plan is waiting for you 🐾`
  const previewText = `You told us about ${d.dogName}. Everything's saved. It just needs one thing…`

  const livingCtx = d.living ? `, the ${livingText(d.living)} you're working from` : ''
  const timeCtx = d.dailyTime ? `, the ${d.dailyTime} minutes you have each day` : ''

  const body = `
    ${p(`You took the time to tell us about ${d.dogName}: their breed, their age, ${problemText(d.problems)}${timeCtx}${livingCtx}.`)}
    ${p(`That's not what someone does when they've given up on their dog.`)}
    ${p(`So we saved ${d.dogName}'s profile. The moment you complete your order, we build their full 30-day, ${d.dogBreed}-specific programme from it, day by day and exercise by exercise, around everything you told us.`)}
    ${dogPill(d.dogName, d.dogBreed, d.dogAge, d.problems)}
    ${p(`<strong style="color:#1C1C1A;">All that's left is ${PRICE_LABEL}.</strong> That's it. Less than a coffee-shop afternoon. Less than one hour with a trainer who doesn't know your dog's name.`)}
    ${p(`No subscription. In this inbox a few minutes after you order.`)}
    ${ctaButton(orderUrl(d.sessionId, 1), `Get ${d.dogName}'s plan for ${PRICE_LABEL} →`)}
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(28,28,26,0.08);">
      <tr><td><p style="font-size:12px;color:#8A8A82;font-style:italic;line-height:1.6;margin:0;"><strong style="color:#4A4A44;font-style:normal;">P.S.</strong> If something stopped you, like a question or a doubt, just reply to this email. I read every reply personally.</p></td></tr>
    </table>
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 2 — 24 hours — Education / root cause ────────────────────────────

export function recoveryEmail2(d: RecoveryEmailData) {
  const problem = primaryProblem(d.problems)
  const phrase = d.problems.length > 0 ? PROBLEM_PHRASES[d.problems[0]] : undefined
  const subject = phrase
    ? `Why ${d.dogName} ${phrase}, and what actually fixes it`
    : `What's really behind ${d.dogName}'s behaviour, and what actually fixes it`
  const previewText = `Most owners treat the symptom. The plan we built for ${d.dogName} goes after the cause.`

  const ageLabel = d.dogAge ? ` ${ageText(d.dogAge)}` : ''

  const body = `
    ${p(`Here's something most dog training guides will never tell you:`)}
    ${p(`<strong style="color:#1C1C1A;">${problem.charAt(0).toUpperCase() + problem.slice(1)} in a${ageLabel} ${d.dogBreed} isn't just a training problem. It's a needs problem.</strong>`)}
    ${p(`Most guides give you techniques: "stop and wait for slack", "say leave it firmly", "redirect with a toy". These work for some dogs. But without understanding <em>why</em> ${d.dogName} specifically does what they do (their breed drive, their age, their environment), the techniques don't stick.`)}
    ${p(`${d.dogName}'s plan starts differently. Before any technique, it explains what's driving the behaviour. Once you understand that, the training makes sense. Things start working, and keep working.`)}
    ${bulletList([
      `Why generic advice often makes ${problem} <em>worse</em> for ${d.dogBreed}s`,
      `The one routine change that drops reactivity faster than most outdoor sessions`,
      `Why your current approach may be accidentally reinforcing the behaviour you want to stop`,
    ])}
    ${p(`All of that is in ${d.dogName}'s plan. Breed-specific. Built for your situation. <strong style="color:#1C1C1A;">${PRICE_LABEL}.</strong>`)}
    ${ctaButton(orderUrl(d.sessionId, 2), `Get ${d.dogName}'s 30-day plan →`)}
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(28,28,26,0.08);">
      <tr><td>
        <p style="font-size:12px;color:#8A8A82;font-style:italic;line-height:1.6;margin:0 0 8px;"><strong style="color:#4A4A44;font-style:normal;">P.S.</strong> Still not sure? Here's what Jamie said after getting a plan for her French Bulldog Bruno:</p>
        ${blockquote(`My trainer quoted me $600 for a 6-session package. The PawCraft plan was more detailed than anything he gave me in session one.`, `Jamie K. · Bruno · French Bulldog · 3 years`)}
      </td></tr>
    </table>
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 3 — 72 hours — Social proof ─────────────────────────────────────

export function recoveryEmail3(d: RecoveryEmailData) {
  // Sarah's words are quoted exactly as on the homepage (app/page.tsx). Keep them
  // identical for every reader: never splice the reader's own problem into them.
  const subject = `"I've spent $400 on group classes and nothing clicked."`
  const previewText = `A real story from a Husky owner who'd tried everything. Here's what changed.`

  const body = `
    ${p(`Sarah has a 2-year-old Husky named Koda, who pulled on the leash. A different dog from ${d.dogName}, but the same reason the usual advice wasn't working.`)}
    ${p(`She'd spent $400 on group classes. Tried every YouTube technique. Still ended every walk exhausted and embarrassed.`)}
    ${blockquote(
      `I've spent $400 on group classes and nothing clicked. This plan finally explained WHY Koda does what he does, and within 2 weeks the leash pulling has dropped by like 80%.`,
      `Sarah L. · Koda · Husky · 2 years`
    )}
    ${p(`The difference wasn't effort. Sarah was already trying hard. The difference was having a plan built for <em>her dog's</em> specific drive level, age, and environment, not a recycled guide written for every dog on the planet.`)}
    ${p(`${d.dogName}'s plan is already built around their ${d.dogBreed} temperament, their specific triggers, and your situation. <strong style="color:#1C1C1A;">It's just waiting for you to unlock it.</strong>`)}
    ${p(`${PRICE_LABEL}. In your inbox a few minutes later.`)}
    ${ctaButton(orderUrl(d.sessionId, 3), `Unlock ${d.dogName}'s plan now →`)}
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 4 — 120 hours — Last chance ─────────────────────────────────────

export function recoveryEmail4(d: RecoveryEmailData) {
  const subject = `Closing ${d.dogName}'s profile today`
  const previewText = `We hold completed profiles for 5 days. After today, you'd need to start the form again.`

  const body = `
    ${p(`Last one from me, I promise.`)}
    ${p(`We hold the profile data from completed surveys for 5 days. After today, ${d.dogName}'s profile is cleared from our system and you'd need to fill out the form again to get a plan.`)}
    ${p(`I just want to make sure you're not leaving without knowing exactly what you'd be getting:`)}
    ${bulletList([
      // Each line matches a feature of the training space (app/plan/[id]/space) and the homepage copy
      `${d.dogName}'s own training space, on your phone or computer. Open it and today's session is waiting.`,
      d.dailyTime ? `30 daily sessions, each one sized to the ${d.dailyTime} minutes you have` : `30 daily sessions, each one sized to the time you have`,
      `Step-by-step exercises with a built-in timer, what success looks like today, and what to change if ${d.dogName} doesn't get it`,
      `A ${d.dogBreed} temperament profile: why ${d.dogName} behaves the way they do, and the root cause of each problem`,
      `Progress you can see: tick off each day and each weekly milestone, and rate how ${d.dogName} is doing every week`,
      `A toolkit for the hard moments: "what to do when…" scripts, house rules for everyone at home, and the mistakes to avoid`,
      `One short email a day with that day's session, at the time you choose, and none on days you've already trained`,
    ])}
    ${p(`All of that for ${PRICE_LABEL}.`)}
    ${p(`If you've decided it's not for you, no problem at all. But if something stopped you that I can answer, just hit reply. I'm a real person and I'll respond within a few hours.`)}
    ${p(`Either way, I hope ${d.dogName}'s walks (and days) get easier soon. You clearly care about getting this right.`)}
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin:24px 0 8px;">
      <tr>
        <td style="border-radius:99px;background:#1A6B4A;margin-right:10px;">
          <a href="${orderUrl(d.sessionId, 4)}" style="display:inline-block;padding:14px 28px;color:white;font-size:14px;font-weight:500;text-decoration:none;border-radius:99px;font-family:'DM Sans',Arial,sans-serif;">Get ${d.dogName}'s plan for ${PRICE_LABEL}</a>
        </td>
        <td style="padding-left:10px;">
          <a href="mailto:${SITE_EMAIL}" style="display:inline-block;padding:13px 22px;color:#1A6B4A;font-size:14px;font-weight:500;text-decoration:none;border-radius:99px;border:1.5px solid #1A6B4A;font-family:'DM Sans',Arial,sans-serif;">I have a question →</a>
        </td>
      </tr>
    </table>
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(28,28,26,0.08);">
      <tr><td><p style="font-size:12px;color:#8A8A82;font-style:italic;line-height:1.6;margin:0;"><strong style="color:#4A4A44;font-style:normal;">After today,</strong> this is the last email you'll receive from us about ${d.dogName}'s plan. No more follow-ups.</p></td></tr>
    </table>
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Sequence dispatcher ────────────────────────────────────────────────────

export type RecoveryEmailFn = (d: RecoveryEmailData) => { subject: string; previewText: string; html: string }

export const RECOVERY_EMAIL_SEQUENCE: RecoveryEmailFn[] = [
  recoveryEmail1,
  recoveryEmail2,
  recoveryEmail3,
  recoveryEmail4,
]

/** Delay in minutes before each email in the sequence should be sent */
export const RECOVERY_EMAIL_DELAYS_MINUTES = [30, 1440, 4320, 7200] // 30m, 24h, 72h, 120h
