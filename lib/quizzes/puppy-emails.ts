/**
 * Abandoned-cart emails for the puppy quiz: the same four moments as the general
 * sequence (lib/recovery-emails.ts: 30 min, 24 h, 72 h, 120 h), written from what
 * the owner told us about their puppy. Same layout, same order link, same
 * unsubscribe.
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
import { agePhrase, alsoPhrase, hardestClause, hardestPhrase, readPuppyAnswers, timePhrase, type PuppyAnswers } from './puppy'

/** "a puppy of 10 to 16 weeks", or "a puppy of this age" when the age isn't known */
const puppyOf = (answers: PuppyAnswers): string => `a puppy of ${agePhrase(answers) || 'this age'}`

/** Email 2: the subject and the paragraph about the thing this owner finds hardest */
function hardestLesson(answers: PuppyAnswers, dog: string): { subject: string; opener: string; body: string } {
  switch (answers.hardest) {
    case 'potty':
      return {
        subject: `Why ${dog} keeps having accidents`,
        opener: `Here's the thing about potty training that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">It's a timing problem, not a stubborn puppy.</strong> A young puppy can't hold it for long, and can't yet tell the rug from the grass. Most accidents happen because the trip outside came a few minutes too late, or because the reward came once you were back indoors, too late for ${dog} to link it to anything.`,
      }
    case 'biting':
      return {
        subject: `Why ${dog} bites (and why "no" doesn't stop it)`,
        opener: `Here's the thing about puppy biting that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">Most wild biting is a tired puppy.</strong> Biting is how puppies play and explore, and it gets worse when they are overtired or wound up. Telling ${dog} off adds excitement to a puppy who already has too much of it.`,
      }
    case 'sleep':
      return {
        subject: `Why ${dog} cries at night`,
        opener: `Here's the thing about the nights that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">Sleeping alone is brand new.</strong> A few weeks ago ${dog} slept in a pile of brothers and sisters. A quiet room with nobody in it is a big change, and crying is the only way to say so. It doesn't have to be waited out for hours.`,
      }
    case 'alone':
      return {
        subject: `Why ${dog} can't be left alone yet`,
        opener: `Here's the thing about leaving a puppy that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">Being alone is a skill, and nobody is born with it.</strong> A puppy who has always had someone in the room has simply never practiced. Long absences don't teach it. They only show ${dog} that being left is as hard as it looked.`,
      }
    case 'jumping':
      return {
        subject: `Why ${dog} jumps on everyone`,
        opener: `Here's the thing about jumping that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">Jumping works.</strong> It gets a look, a hand, a voice, even a push, and to a puppy all of those are attention. Every greeting where it works is one more rehearsal.`,
      }
    case 'basics':
      return {
        subject: `Why ${dog} doesn't listen yet`,
        opener: `Here's the thing about a puppy who "doesn't listen" that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">${dog} isn't ignoring you.</strong> A word only means something once it has been paid for many times, somewhere quiet, and then again in each new place. Most puppies are asked for too much, too early, somewhere too exciting.`,
      }
    case 'fear':
      return {
        subject: `Why ${dog} is nervous about new things`,
        opener: `Here's the thing about a nervous puppy that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">Facing it doesn't fix it.</strong> Some puppies are bolder than others, and that is temperament, not a flaw. What changes it is seeing new things from far enough away to stay relaxed, with something good happening at the same time.`,
      }
    default:
      return {
        subject: `The first weeks with ${dog} matter more than any trick`,
        opener: `Here's the thing about a new puppy that most advice skips:`,
        body: `<strong style="color:#1C1C1A;">The first weeks are about routine, not tricks.</strong> Where to sleep, where to go, what to chew, how to settle. Get those right and most "problems" never get the chance to start.`,
      }
  }
}

// ── Email 1 — 30 minutes — Warm personal ──────────────────────────────────

function puppyEmail1(d: RecoveryEmailData) {
  const a = readPuppyAnswers(d.answers)
  const also = alsoPhrase(a)
  const subject = `${d.dogName}'s puppy plan is waiting for you 🐾`
  const previewText = `You told us what life with ${d.dogName} is like right now. It's all saved.`

  const body = `
    ${p(`You took the time to tell us what life with ${d.dogName} is really like right now: ${hardestClause(a)}.`)}
    ${p(`That's not what someone does when they're winging it. That's someone who wants to get this right.`)}
    ${p(`So we saved it all. The moment you complete your order, we build ${d.dogName}'s 30-day puppy plan from your answers. It starts with ${hardestPhrase(a)}${also ? `, then takes on ${also}` : ''}, and fits ${timePhrase(a)}.`)}
    ${dogPill(d.dogName, d.dogBreed, d.dogAge, d.problems)}
    ${p(`<strong style="color:#1C1C1A;">All that's left is ${PRICE_LABEL}.</strong> That's it. Less than a coffee-shop afternoon. Less than one hour with a trainer who doesn't know your puppy's name.`)}
    ${p(`No subscription. In this inbox a few minutes after you order.`)}
    ${ctaButton(orderUrl(d.sessionId, 1), `Get ${d.dogName}'s puppy plan for ${PRICE_LABEL} →`)}
    <table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(28,28,26,0.08);">
      <tr><td><p style="font-size:12px;color:#8A8A82;font-style:italic;line-height:1.6;margin:0;"><strong style="color:#4A4A44;font-style:normal;">P.S.</strong> If something stopped you, like a question or a doubt, just reply to this email. I read every reply personally.</p></td></tr>
    </table>
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 2 — 24 hours — Education: why the hardest thing happens ──────────

function puppyEmail2(d: RecoveryEmailData) {
  const a = readPuppyAnswers(d.answers)
  const lesson = hardestLesson(a, d.dogName)
  const previewText = `It usually comes down to one simple thing. ${d.dogName}'s plan starts there.`

  const body = `
    ${p(lesson.opener)}
    ${p(lesson.body)}
    ${p(`${d.dogName}'s plan goes at it from the other end. First the day: when ${puppyOf(a)} needs to sleep, go out, play and learn. Then short exercises that hang off those moments, easy enough that ${d.dogName} gets them right.`)}
    ${bulletList([
      `A daily routine for ${puppyOf(a)}, so the day does half the work`,
      `What to do about ${hardestPhrase(a)}, step by step, starting on Day 1`,
      `Short sessions that fit ${timePhrase(a)}`,
    ])}
    ${p(`All of that is in ${d.dogName}'s plan. Built around your days. <strong style="color:#1C1C1A;">${PRICE_LABEL}.</strong>`)}
    ${ctaButton(orderUrl(d.sessionId, 2), `Get ${d.dogName}'s 30-day puppy plan →`)}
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

function puppyEmail3(d: RecoveryEmailData) {
  // Carine's words are quoted exactly as on the order page (app/order/page.tsx).
  // Keep them identical for every reader.
  const a = readPuppyAnswers(d.answers)
  const subject = `"A trainer quoted me $600 for six sessions."`
  const previewText = `What the owner of a 6-month-old puppy did instead.`

  const body = `
    ${p(`Carine has a Dogue de Bordeaux puppy called Nala, 6 months old.`)}
    ${p(`She asked a trainer what it would cost to get help. Then she tried this first.`)}
    ${blockquote(
      `A trainer quoted me $600 for six sessions. I tried PawCraft first for ${PRICE_LABEL}, and it gave me everything I needed to train Nala myself.`,
      `Carine P. · Nala · Dogue de Bordeaux · 6 months`
    )}
    ${p(`A trainer sees a puppy for an hour a week. You have ${d.dogName} the other 167. What makes the difference is knowing what to do in those hours, with <em>your puppy</em>, in your home.`)}
    ${p(`${d.dogName}'s plan is built from what you told us: ${puppyOf(a)}, what is hardest right now, who lives with you, and the time you really have. <strong style="color:#1C1C1A;">It's just waiting for you to unlock it.</strong>`)}
    ${p(`${PRICE_LABEL}. In your inbox a few minutes later.`)}
    ${ctaButton(orderUrl(d.sessionId, 3), `Unlock ${d.dogName}'s puppy plan now →`)}
    ${sig()}
  `

  return { subject, previewText, html: emailShell(d.dogName, d.sessionId, body) }
}

// ── Email 4 — 120 hours — Last one ────────────────────────────────────────

function puppyEmail4(d: RecoveryEmailData) {
  const a = readPuppyAnswers(d.answers)
  const subject = `Last note about ${d.dogName}'s puppy plan`
  const previewText = `One last look at what's inside, then I'll leave you to it.`

  const body = `
    ${p(`Last one from me, I promise.`)}
    ${p(`Before I leave you to it, I want to make sure you know exactly what you'd be getting:`)}
    ${bulletList([
      // Each line matches a feature of the training space (app/plan/[id]/space) or a rule the
      // plan is written under (lib/quizzes/plan-focus.ts)
      `${d.dogName}'s own training space, on your phone or computer. Open it and today's session is waiting.`,
      `A daily routine for ${puppyOf(a)}: sleep, potty trips, meals, play and training`,
      `30 days of short sessions, sized to ${timePhrase(a)}`,
      `Step-by-step exercises with a built-in timer, what ready-for-more looks like today, and what to drop back to on a bad day`,
      `Why it happens: what is normal at this age, and a ${d.dogBreed} temperament profile`,
      `Progress you can see: tick off each day and each weekly milestone, and rate each thing you asked about every week`,
      `A toolkit for the hard moments: "what to do when…" scripts, house rules for everyone at home, and the mistakes that are easy to make with a puppy`,
      `One short email a day with that day's session, at the time you choose, and none on days you've already trained`,
    ])}
    ${p(`All of that for ${PRICE_LABEL}.`)}
    ${p(`If you've decided it's not for you, no problem at all. But if something stopped you that I can answer, just hit reply. I'm a real person and I'll respond within a few hours.`)}
    ${p(`Either way, I hope things with ${d.dogName} get easier soon. You clearly care about getting this right.`)}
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
export const PUPPY_RECOVERY_SEQUENCE: RecoveryEmailFn[] = [puppyEmail1, puppyEmail2, puppyEmail3, puppyEmail4]
