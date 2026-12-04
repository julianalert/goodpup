/**
 * Abandoned-cart emails for the leash-pulling quiz: the same four moments as the
 * general sequence (lib/recovery-emails.ts: 30 min, 24 h, 72 h, 120 h), written
 * from what the owner told us about their walks. Same layout, same order link,
 * same unsubscribe.
 */

import { PRICE_LABEL } from '../pricing'
import { SITE_EMAIL } from '../site'
import {
  blockquote,
  bulletList,
  ctaButton,
  dogPill,
  emailShell,
  orderUrl,
  p,
  sig,
  type RecoveryEmailData,
  type RecoveryEmailFn,
} from '../recovery-emails'
import { goalPhrase, readLeashAnswers, startPhrase, timePhrase, triggerClause, triggerMoment, type LeashAnswers } from './leash'

// What the owner said they do when the dog pulls, as the end of a sentence
// ("…, and that stopping hasn't fixed it")
const TRIED_CLAUSE: Record<string, string> = {
  stop: ", and that stopping hasn't fixed it",
  turn: ", and that turning around hasn't fixed it",
  treats: ', and that treats only get you so far',
  keep_walking: ', and that most days you just keep walking',
  other: ", and that you've already tried more than one thing",
}

/** Email 2: the subject and the paragraph about the approach this owner uses */
function triedLesson(answers: LeashAnswers, dog: string): { subject: string; body: string } {
  switch (answers.tried) {
    case 'stop':
      return {
        subject: `Why stopping doesn't stop ${dog} pulling`,
        body: `Stopping is a good instinct: it takes the reward away. But on its own it only tells ${dog} what doesn't work. It never shows them what does. So you get the stop-start walk: a second of slack, then a tight leash again the moment you move.`,
      }
    case 'turn':
      return {
        subject: `Why turning around hasn't stopped ${dog} pulling`,
        body: `Turning around is a good instinct: it takes the reward away. But on its own it only tells ${dog} what doesn't work. It never shows them what does. For a lot of dogs it just becomes the same walk in a new direction.`,
      }
    case 'treats':
      return {
        subject: `Why treats alone haven't stopped ${dog} pulling`,
        body: `Treats are the right tool. What usually goes missing is when and where they arrive. A treat that turns up after the pull can end up paying for the pull-then-come-back pattern. And a skill learned somewhere quiet doesn't move to a street full of smells by itself.`,
      }
    case 'keep_walking':
      return {
        subject: `What ${dog} learns every time the walk keeps going`,
        body: `It's what most of us do: there is somewhere to be. But every walk like that is one more lesson that a tight leash is how you get down the street.`,
      }
    default:
      return {
        subject: `Why ${dog} pulls, and what actually changes it`,
        body: `Most advice treats pulling as something to correct. But a correction only says what not to do. It never shows ${dog} what to do instead.`,
      }
  }
}

// ── Email 1 — 30 minutes — Warm personal ──────────────────────────────────

function leashEmail1(d: RecoveryEmailData) {
  const a = readLeashAnswers(d.answers)
  const subject = `${d.dogName}'s walking plan is waiting for you 🐾`
  const previewText = `You told us what happens on walks with ${d.dogName}. It's all saved.`

  const body = `
    ${p(`You took the time to tell us what walks with ${d.dogName} are really like: ${triggerClause(a)}${TRIED_CLAUSE[a.tried] ?? ''}.`)}
    ${p(`That's not what someone does when they've given up on their dog.`)}
    ${p(`So we saved it all. The moment you complete your order, we build ${d.dogName}'s 30-day walking plan from your answers. It starts ${startPhrase(a, d.dogName)}, works toward ${goalPhrase(a, d.dogName)}, and fits ${timePhrase(a)}.`)}
    ${dogPill(d.dogName, d.dogBreed, d.dogAge, d.problems)}
    ${p(`<strong style="color:#1C1C1A;">All that's left is ${PRICE_LABEL}.</strong> That's it. Less than a coffee-shop afternoon. Less than one hour with a trainer who doesn't know your dog's name.`)}
    ${p(`No subscription. In this inbox a few minutes after you order.`)}
    ${ctaButton(orderUrl(d.sessionId, 1), `Get ${d.dogName}'s walking plan for ${PRICE_LABEL} →`)}
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(28,28,26,0.08);">
      <tr><td><p style="font-size:12px;color:#8A8A82;font-style:italic;line-height:1.6;margin:0;"><strong style="color:#4A4A44;font-style:normal;">P.S.</strong> If something stopped you, like a question or a doubt, just reply to this email. I read every reply personally.</p></td></tr>
    </table>
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 2 — 24 hours — Education: why what they do hasn't worked ─────────

function leashEmail2(d: RecoveryEmailData) {
  const a = readLeashAnswers(d.answers)
  const lesson = triedLesson(a, d.dogName)
  const previewText = `Pulling keeps happening for one simple reason. ${d.dogName}'s plan starts there.`

  const body = `
    ${p(`Here's the thing about pulling that most advice skips:`)}
    ${p(`<strong style="color:#1C1C1A;">Pulling works.</strong> Every time the leash is tight and the walk still moves forward, pulling got ${d.dogName} where they wanted to go. Dogs repeat what works.`)}
    ${p(lesson.body)}
    ${p(`${d.dogName}'s plan goes at it the other way round. First it teaches where the good things happen: next to you, with a loose leash, somewhere easy enough that ${d.dogName} gets it right. Then it takes that to harder places one small step at a time.`)}
    ${bulletList([
      `Where to start with ${d.dogName}, so the very first session works`,
      `Exactly when and where to reward, so you pay for the loose leash and not for the pull`,
      `What to do ${triggerMoment(a)}, step by step`,
    ])}
    ${p(`All of that is in ${d.dogName}'s plan. Built around your walks, sized to ${timePhrase(a)}. <strong style="color:#1C1C1A;">${PRICE_LABEL}.</strong>`)}
    ${ctaButton(orderUrl(d.sessionId, 2), `Get ${d.dogName}'s 30-day walking plan →`)}
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(28,28,26,0.08);">
      <tr><td>
        <p style="font-size:12px;color:#8A8A82;font-style:italic;line-height:1.6;margin:0 0 8px;"><strong style="color:#4A4A44;font-style:normal;">P.S.</strong> Still not sure? Here's what Jamie said after getting a plan for her French Bulldog Bruno:</p>
        ${blockquote(`My trainer quoted me $600 for a 6-session package. The PawCraft plan was more detailed than anything he gave me in session one.`, `Jamie K. · Bruno · French Bulldog · 3 years`)}
      </td></tr>
    </table>
    ${sig()}
  `

  return { subject: lesson.subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 3 — 72 hours — Social proof ─────────────────────────────────────

function leashEmail3(d: RecoveryEmailData) {
  // Sarah's words are quoted exactly as on the homepage (app/page.tsx) and in the
  // general sequence. Keep them identical for every reader.
  const a = readLeashAnswers(d.answers)
  const subject = `"I've spent $400 on group classes and nothing clicked."`
  const previewText = `A real story from a Husky owner whose dog pulled on every walk. Here's what changed.`

  const body = `
    ${p(`Sarah has a 2-year-old Husky named Koda, who pulled on the leash, like ${d.dogName}.`)}
    ${p(`She'd spent $400 on group classes. Tried every YouTube technique. Still ended every walk exhausted and embarrassed.`)}
    ${blockquote(
      `I've spent $400 on group classes and nothing clicked. This plan finally explained WHY Koda does what he does, and within 2 weeks the leash pulling has dropped by like 80%.`,
      `Sarah L. · Koda · Husky · 2 years`
    )}
    ${p(`The difference wasn't effort. Sarah was already trying hard. The difference was a plan built for <em>her dog</em>, not a recycled guide written for every dog on the planet.`)}
    ${p(`${d.dogName}'s plan is built from what you told us: what happens ${triggerMoment(a)}, ${a.tried === 'none' ? 'where you can practice' : "what you've already tried"}, and the time you really have. <strong style="color:#1C1C1A;">It's just waiting for you to unlock it.</strong>`)}
    ${p(`${PRICE_LABEL}. In your inbox a few minutes later.`)}
    ${ctaButton(orderUrl(d.sessionId, 3), `Unlock ${d.dogName}'s walking plan now →`)}
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 4 — 120 hours — Last one ────────────────────────────────────────

function leashEmail4(d: RecoveryEmailData) {
  const a = readLeashAnswers(d.answers)
  const subject = `Last note about ${d.dogName}'s walking plan`
  const previewText = `One last look at what's inside, then I'll leave you to it.`

  const body = `
    ${p(`Last one from me, I promise.`)}
    ${p(`Before I leave you to it, I want to make sure you know exactly what you'd be getting:`)}
    ${bulletList([
      // Each line matches a feature of the training space (app/plan/[id]/space) or a rule the
      // plan is written under (lib/quizzes/plan-focus.ts)
      `${d.dogName}'s own training space, on your phone or computer. Open it and today's session is waiting.`,
      `30 short daily sessions, each one sized to ${timePhrase(a)}`,
      `A starting exercise at ${d.dogName}'s level, then one small step harder at a time`,
      `Step-by-step exercises with a built-in timer, what ready-for-more looks like today, and what to drop back to if ${d.dogName} doesn't get it`,
      `Why ${d.dogName} pulls: the cause behind it, and a ${d.dogBreed} temperament profile`,
      `Progress you can see: tick off each day and each weekly milestone, and rate the pulling every week`,
      `A toolkit for the hard moments on a walk: "what to do when…" scripts, and the mistakes that keep pulling going`,
      `One short email a day with that day's session, at the time you choose, and none on days you've already trained`,
    ])}
    ${p(`All of that for ${PRICE_LABEL}.`)}
    ${p(`If you've decided it's not for you, no problem at all. But if something stopped you that I can answer, just hit reply. I'm a real person and I'll respond within a few hours.`)}
    ${p(`Either way, I hope walks with ${d.dogName} get easier soon. You clearly care about getting this right.`)}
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

/** Same length and same timing as the general sequence (RECOVERY_EMAIL_DELAYS_MINUTES) */
export const LEASH_RECOVERY_SEQUENCE: RecoveryEmailFn[] = [leashEmail1, leashEmail2, leashEmail3, leashEmail4]
