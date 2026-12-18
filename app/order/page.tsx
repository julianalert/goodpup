'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { trackEvent } from '@/lib/mixpanel-client'
import { DISCOUNT_LABEL, LIST_PRICE_LABEL, PRICE_CENTS, PRICE_LABEL } from '@/lib/pricing'
import { ADDONS, addonDog, cleanAddonIds, formatPrice, type AddonId } from '@/lib/addons'
import { QUIZZES, quizIdOf } from '@/lib/quizzes'
import {
  goalPhrase,
  goalSummary,
  placePhrase,
  readLeashAnswers,
  startPhrase,
  startSummary,
  timePhrase,
  triggerMoment,
  triggerSummary,
} from '@/lib/quizzes/leash'
import {
  agePhrase as puppyAgePhrase,
  alsoPhrase,
  alsoSummary,
  hardestPhrase,
  hardestSummary,
  readPuppyAnswers,
  timePhrase as puppyTimePhrase,
} from '@/lib/quizzes/puppy'
import type { QuizAnswers } from '@/lib/quizzes/types'
import s from './page.module.css'

const PROBLEM_LABELS: Record<string, string> = {
  leash_pulling: 'Pulls on leash',
  recall: "Won't come when called",
  jumping: 'Jumps on people',
  barking: 'Excessive barking',
  aggression: 'Reactivity / aggression',
  separation: 'Separation anxiety',
  destruction: 'Chewing / destruction',
  basic_obedience: 'Basic obedience',
  potty: 'Potty training',
  biting: 'Biting / mouthing',
  stealing: 'Stealing food',
  fearful: 'Fear / anxiety',
  crate_sleep: 'Nights & crate',
}

const LIVING_LABELS: Record<string, string> = {
  apartment: 'Apartment (no garden)',
  house_no_garden: 'House (no garden)',
  house_garden: 'House + garden',
  rural: 'Rural / countryside',
}

const EXPERIENCE_LABELS: Record<string, string> = {
  first_dog: 'First dog ever',
  some_experience: 'Had dogs before',
  experienced: 'Experienced owner',
}

const AGE_LABELS: Record<string, string> = {
  puppy_under6: 'Puppy (under 6 months)',
  puppy_6to12: 'Young pup (6–12 months)',
  adolescent: 'Adolescent (1–2 years)',
  adult: 'Adult (2–7 years)',
  senior: 'Senior (7+ years)',
}

// ── Personalisation ───────────────────────────────────────────────────────
// How each quiz answer reads mid-sentence. Every line below describes something
// the plan generation (lib/plan-v2.ts) really adapts to, or a feature the training
// space really has, so the page promises nothing the buyer doesn't get.

const PROBLEM_PHRASES: Record<string, string> = {
  leash_pulling: 'leash pulling',
  recall: 'poor recall',
  jumping: 'jumping on people',
  barking: 'excessive barking',
  aggression: 'reactivity',
  separation: 'separation anxiety',
  destruction: 'chewing and destruction',
  basic_obedience: 'gaps in basic obedience',
  potty: 'potty accidents',
  biting: 'biting and mouthing',
  stealing: 'food stealing',
  fearful: 'fear and anxiety',
  crate_sleep: 'crying at night',
}

const LIVING_PHRASES: Record<string, string> = {
  apartment: 'apartment life with no garden',
  house_no_garden: 'a house with no garden',
  house_garden: 'a house with a garden',
  rural: 'life in the countryside',
}

const EXPERIENCE_FIT: Record<string, { title: string; body: string }> = {
  first_dog: {
    title: 'Written for a first-time owner',
    body: 'Plain language and simple progressions, no trainer jargon.',
  },
  some_experience: {
    title: 'Pitched at your experience',
    body: 'Clear steps for someone who has had dogs before, without over-explaining the basics.',
  },
  experienced: {
    title: 'Written for an experienced owner',
    body: 'Less hand-holding on the basics, more depth on technique.',
  },
}

const HISTORY_PHRASES: Record<string, string> = {
  none: 'has had no training yet',
  some_home: 'has done some basics at home',
  classes: 'has attended classes',
  trainer: 'has worked with a trainer',
}

/** "a", "a and b", "a, b and c" */
function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

interface FormData {
  dogName: string
  dogBreed: string
  dogAge: string
  problems: string[]
  problemContext: string
  experience: string
  living: string
  dailyTime: number
  trainingHistory: string
  email: string
  /** Which quiz the answers come from; absent for the general quiz */
  quiz?: string
  /** A focused quiz's own answers */
  answers?: QuizAnswers
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const DEFAULT_DATA: FormData = {
  dogName: 'Max',
  dogBreed: 'Border Collie',
  dogAge: 'adolescent',
  problems: ['leash_pulling', 'aggression'],
  problemContext: '',
  experience: 'some_experience',
  living: 'apartment',
  dailyTime: 25,
  trainingHistory: 'some_home',
  email: 'you@email.com',
}

export default function OrderPage() {
  const [data, setData] = useState<FormData>(DEFAULT_DATA)
  const [checkoutState, setCheckoutState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [sessionId, setSessionId] = useState<string | null>(null)

  useEffect(() => {
    // 1. Try sessionStorage first (normal post-form flow)
    try {
      const stored = sessionStorage.getItem('pawcraft_form')
      if (stored) setData(JSON.parse(stored))

      const sid = sessionStorage.getItem('pawcraft_session_id')
      if (sid) {
        setSessionId(sid)
        return
      }
    } catch { /* ignore */ }

    // 2. Fallback: load from URL ?session_id param (abandoned-cart email flow)
    const params = new URLSearchParams(window.location.search)
    const urlSessionId = params.get('session_id')
    if (!urlSessionId) return

    setSessionId(urlSessionId)

    fetch(`/api/submission-data?session_id=${encodeURIComponent(urlSessionId)}`)
      .then(async (res) => {
        if (!res.ok) return
        const json = await res.json()
        setData(json)
        // Hydrate sessionStorage so downstream pages (success) still work
        try {
          sessionStorage.setItem('pawcraft_form', JSON.stringify(json))
          sessionStorage.setItem('pawcraft_session_id', urlSessionId)
        } catch { /* ignore */ }
      })
      .catch(() => { /* keep DEFAULT_DATA */ })
  }, [])

  // Add-ons the server says this order can include (none until it answers, so
  // nothing is offered that could not be delivered), and the ones ticked.
  const [offers, setOffers] = useState<AddonId[]>([])
  const [selected, setSelected] = useState<AddonId[]>([])
  const [addonDetails, setAddonDetails] = useState<AddonId | null>(null)

  useEffect(() => {
    if (!sessionId) return
    let cancelled = false
    fetch(`/api/addons?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json) setOffers(cleanAddonIds(json.offers))
      })
      .catch(() => { /* no add-ons offered */ })
    return () => { cancelled = true }
  }, [sessionId])

  const toggleAddon = (id: AddonId) => {
    const on = !selected.includes(id)
    setSelected(on ? [...selected, id] : selected.filter((x) => x !== id))
    trackEvent('addon_toggled', { addon: id, selected: on, quiz: quizIdOf(data), session_id: sessionId ?? undefined })
  }

  // Add-ons: only the offered ones that still make sense for the answers on screen
  const quiz = quizIdOf(data)
  const dog = addonDog(data.dogName, data.dogBreed)
  const shownAddons = offers.filter((id) => ADDONS[id].available(dog))
  const chosen = shownAddons.filter((id) => selected.includes(id))
  const totalLabel = formatPrice(PRICE_CENTS + chosen.reduce((sum, id) => sum + ADDONS[id].priceCents, 0))

  // Phones get a fixed pay bar; it steps aside while the main pay button is on screen
  const mainCtaRef = useRef<HTMLButtonElement>(null)
  const [mainCtaVisible, setMainCtaVisible] = useState(false)

  useEffect(() => {
    const el = mainCtaRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setMainCtaVisible(entry.isIntersecting), { threshold: 0.6 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleCheckout = async (source: 'order_box' | 'sticky_bar') => {
    if (checkoutState === 'loading') return
    setCheckoutState('loading')

    trackEvent('checkout_started', {
      source,
      session_id: sessionId ?? undefined,
      quiz,
      dog_breed: data.dogBreed,
      problem_count: data.problems.length,
      addons: chosen.join(','),
    })

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, addons: chosen }),
      })

      const json = await res.json()

      if (!res.ok || !json.url) {
        console.error('[order] checkout error:', json.error)
        setCheckoutState('error')
        return
      }

      // Redirect to Stripe Checkout
      window.location.href = json.url
    } catch (err) {
      console.error('[order] checkout fetch failed:', err)
      setCheckoutState('error')
    }
  }

  // Answers, with safe fallbacks for a row that is missing a field
  const name = data.dogName.trim() || 'your dog'
  const breed = data.dogBreed.trim() || 'Breed'
  const problemPhrases = data.problems.map((p) => PROBLEM_PHRASES[p]).filter(Boolean)
  const livingPhrase = LIVING_PHRASES[data.living]
  const historyPhrase = HISTORY_PHRASES[data.trainingHistory]
  const experienceFit = EXPERIENCE_FIT[data.experience] ?? {
    title: 'Written at your level',
    body: 'Wording and difficulty adjusted to your experience.',
  }

  const breedPlural = breed.includes(' ') || !data.dogBreed.trim() ? 'this breed' : breed + 's'

  // The leash quiz: its own answers, read the same way the plan reads them
  // (lib/quizzes/plan-focus.ts), so each line below is something the plan does.
  const leash = quiz === 'leash' ? readLeashAnswers(data.answers) : null
  const leashPlace = leash ? placePhrase(leash) : ''

  // The puppy quiz, read the same way
  const puppy = quiz === 'puppy' ? readPuppyAnswers(data.answers) : null
  const puppyAge = puppy ? puppyAgePhrase(puppy) : ''
  const puppyAlso = puppy ? alsoPhrase(puppy) : ''

  const planName = QUIZZES[quiz].planName
  const editHref = `${QUIZZES[quiz].path}?edit=1`

  // A focused quiz's own lines in "Your plan summary", under the dog, breed and age
  const focusRows: { key: string; value: string }[] | null = leash ? [
    { key: 'Goal', value: goalSummary(leash, name) },
    { key: 'Starting point', value: startSummary(leash, name) },
    { key: 'Leash goes tight', value: triggerSummary(leash) },
    { key: 'Daily practice', value: capitalize(timePhrase(leash)) },
    ...(leashPlace ? [{ key: 'Where you practice', value: capitalize(leashPlace) }] : []),
  ] : puppy ? [
    { key: 'First', value: hardestSummary(puppy) },
    ...(alsoSummary(puppy) ? [{ key: 'Then', value: alsoSummary(puppy) }] : []),
    { key: 'Daily practice', value: capitalize(puppyTimePhrase(puppy)) },
  ] : null

  const insideItems = puppy ? [
    {
      title: `A daily routine for ${name}`,
      body: `When ${puppyAge ? `a puppy of ${puppyAge}` : 'a puppy of this age'} needs to sleep, go out, eat, play and train, set out on Day 1. Each exercise hangs off a moment of that day.`,
    },
    {
      title: `What to do about ${hardestPhrase(puppy)}`,
      body: `Why it happens at this age, what is normal, and step-by-step work on it from Day 1${puppyAlso ? `. Then ${puppyAlso}` : ''}.`,
    },
    {
      title: `Practice that fits ${puppyTimePhrase(puppy)}`,
      body: `Sessions of a minute or two with a built-in timer. Each one says what ready-for-more looks like, and what to drop back to on a bad day.`,
    },
    {
      title: 'Progress you can see',
      body: `Weekly milestones to tick off, and your own rating of each thing you asked about from week to week.`,
    },
    {
      title: 'A toolkit for the hard moments',
      body: `"What to do when…" scripts, house rules for everyone at home, and the mistakes that are easy to make with a puppy.`,
    },
  ] : leash ? [
    {
      title: `Why ${name} pulls`,
      body: `What is behind it ${triggerMoment(leash)}${leash.tried && leash.tried !== 'none' ? ", why what you've tried hasn't stuck" : ''}, and a temperament snapshot: drive, trainability, need for mental work and reactivity.`,
    },
    {
      title: `A starting exercise at ${name}'s level`,
      body: `Day 1 starts ${startPhrase(leash, name)}. From there it gets one small step harder at a time, toward ${goalPhrase(leash, name)}.`,
    },
    {
      title: `Practice that fits ${timePhrase(leash)}`,
      body: `Step-by-step sessions with a built-in timer${leashPlace ? `, set up for ${leashPlace}` : ''}. Each one says what ready-for-more looks like, and what to drop back to when it isn't working.`,
    },
    {
      title: 'Progress you can see',
      body: `Weekly milestones to tick off, and your own rating of ${name}'s pulling from week to week.`,
    },
    {
      title: 'A toolkit for the hard moments',
      body: `"What to do when…" scripts for the walk, rules for everyone who holds the leash, and the mistakes that keep pulling going with ${breedPlural}.`,
    },
  ] : [
    {
      title: problemPhrases.length > 0 ? `Why ${name} does it` : `${breed} temperament snapshot`,
      body: problemPhrases.length > 0
        ? `The root cause of ${name}'s ${joinList(problemPhrases)}, plus a temperament snapshot: drive, trainability, need for mental work and reactivity.`
        : 'Drive, trainability, need for mental work and reactivity, explained clearly.',
    },
    {
      title: `Exercises that fit ${data.dailyTime} minutes a day`,
      body: `Step-by-step instructions with a built-in timer${livingPhrase ? `, adapted to ${livingPhrase}` : ''}, and what to change when it isn't working.`,
    },
    {
      title: 'Progress you can see',
      body: problemPhrases.length > 0
        ? `Weekly milestones to tick off, and your own rating of ${name}'s ${joinList(problemPhrases)} from week to week.`
        : 'Weekly milestones to tick off, and your own ratings from week to week.',
    },
    {
      title: 'A toolkit for the hard moments',
      body: `"What to do when…" scripts, house rules for everyone at home, and the mistakes that silently kill progress with ${breedPlural}.`,
    },
    {
      title: experienceFit.title,
      body: `${experienceFit.body}${historyPhrase ? ` It also takes into account that ${name} ${historyPhrase}.` : ''}`,
    },
  ]

  return (
    <>
      {/* NAV */}
      <nav className={s.nav}>
        <a href="/" className={s.navLogo}>
          <img src="/icon.png" alt="" className="appIcon" width={28} height={28} />
          Paw<span>Craft</span>
        </a>
        <div className={s.navSecure}>🔒 Secure checkout</div>
      </nav>

      {/* PROGRESS STRIP */}
      <div className={s.progressStrip}>
        <div className={s.progressSteps}>
          <div className={`${s.progStep} ${s.progStepDone}`}>
            <div className={s.progDot}>✓</div>
            About your dog
          </div>
          <div className={`${s.progLine} ${s.progLineDone}`} />
          <div className={`${s.progStep} ${s.progStepActive}`}>
            <div className={s.progDot}>2</div>
            Review &amp; pay
          </div>
          <div className={s.progLine} />
          <div className={s.progStep}>
            <div className={s.progDot}>3</div>
            Get your plan
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className={s.pageWrap}>

        {/* LEFT */}
        <div className={s.colLeft}>

          {/* HERO CARD */}
          <div className={`${s.heroCard} ${s.secHero}`}>
            <div className={s.heroTag}><span className={s.heroTagDot} />Almost there</div>
            <h1>{name.charAt(0).toUpperCase() + name.slice(1)}&apos;s plan is <em>one step away.</em></h1>
          </div>

          {/* WHAT'S INSIDE */}
          <div className={`${s.card} ${s.secInside}`}>
            <div className={s.cardHeader}>
              <div className={s.cardHeaderIcon}>📦</div>
              <h2 className={s.cardTitle}>What&apos;s inside {name}&apos;s plan</h2>
            </div>
            <div className={s.cardBody}>
              <div className={s.insideList}>
                {insideItems.map((item, i) => (
                  <div key={i} className={s.insideItem}>
                    <div className={s.insideNum}>{i + 1}</div>
                    <div className={s.insideText}>
                      <h4>{item.title}</h4>
                      <p>{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* TESTIMONIAL — the leash quiz shows the owner whose problem was pulling
              (her words exactly as on the homepage, app/page.tsx) */}
          {leash ? (
            <div className={`${s.miniTestimonial} ${s.secQuote}`}>
              <div className={s.miniStars}>★★★★★</div>
              <div className={s.miniQuote}>&ldquo;I&apos;ve spent $400 on group classes and nothing clicked. This plan finally explained WHY Koda does what he does, and within 2 weeks the leash pulling has dropped by like 80%.&rdquo;</div>
              <div className={s.miniAuthor}>
                <div className={`${s.miniAvatar} ${s.miniInitials}`} aria-hidden="true">SL</div>
                <div>
                  <div className={s.miniName}>Sarah L.</div>
                  <div className={s.miniDog}>Koda · Husky · 2 years</div>
                </div>
              </div>
            </div>
          ) : (
            <div className={`${s.miniTestimonial} ${s.secQuote}`}>
              <div className={s.miniStars}>★★★★★</div>
              <div className={s.miniQuote}>&ldquo;A trainer quoted me $600 for six sessions. I tried PawCraft first for {PRICE_LABEL}, and it gave me everything I needed to train Nala myself.&rdquo;</div>
              <div className={s.miniAuthor}>
                <div className={s.miniAvatar}>
                  <Image src="/images/carine.jpeg" alt="Carine P." width={120} height={120} />
                </div>
                <div>
                  <div className={s.miniName}>Carine P.</div>
                  <div className={s.miniDog}>Nala · Dogue de Bordeaux · 6 months</div>
                </div>
              </div>
            </div>
          )}

          {/* PLAN SUMMARY */}
          <div className={`${s.card} ${s.secSummary}`}>
            <div className={s.cardHeader}>
              <div className={s.cardHeaderIcon}>📋</div>
              <h2 className={s.cardTitle}>Your plan summary</h2>
              {/* ?edit=1 stops the quiz from sending a finished visitor straight back here */}
              <Link href={editHref} className={s.cardEdit}>Edit answers</Link>
            </div>
            <div className={s.cardBody}>
              <div className={s.summaryBlock}>
                <div className={s.summaryRow}>
                  <span className={s.sumKey}>Dog</span>
                  <span className={s.sumVal}>{data.dogName}</span>
                </div>
                <div className={s.summaryRow}>
                  <span className={s.sumKey}>Breed &amp; age</span>
                  <span className={s.sumVal}>{data.dogBreed}{puppyAge ? ` · ${capitalize(puppyAge)}` : AGE_LABELS[data.dogAge] ? ` · ${AGE_LABELS[data.dogAge]}` : ''}</span>
                </div>
                {focusRows ? (
                  focusRows.map((row) => (
                    <div key={row.key} className={s.summaryRow}>
                      <span className={s.sumKey}>{row.key}</span>
                      <span className={s.sumVal}>{row.value}</span>
                    </div>
                  ))
                ) : (
                <>
                <div className={s.summaryRow}>
                  <span className={s.sumKey}>Focus areas</span>
                  <span className={s.sumVal}>
                    <div className={s.sumTags}>
                      {data.problems.map((p) => (
                        <span key={p} className={s.sumTag}>{PROBLEM_LABELS[p]}</span>
                      ))}
                    </div>
                  </span>
                </div>
                <div className={s.summaryRow}>
                  <span className={s.sumKey}>Daily training time</span>
                  <span className={s.sumVal}>{data.dailyTime} min/day</span>
                </div>
                <div className={s.summaryRow}>
                  <span className={s.sumKey}>Living situation</span>
                  <span className={s.sumVal}>{data.living ? LIVING_LABELS[data.living] : '-'}</span>
                </div>
                <div className={s.summaryRow}>
                  <span className={s.sumKey}>Experience level</span>
                  <span className={s.sumVal}>{data.experience ? EXPERIENCE_LABELS[data.experience] : '-'}</span>
                </div>
                </>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT — ORDER BOX */}
        {/* With add-ons the column is taller than most screens: it then scrolls with
            the page instead of sticking, so its lower card can always be reached */}
        <div className={`${s.colRight} ${shownAddons.length > 0 ? s.colRightTall : ''}`}>
          <div className={s.orderBox}>

            <div className={s.orderBoxHeader}>
              <svg className={s.orderPaw} viewBox="0 0 100 100" aria-hidden="true">
                <ellipse cx="22" cy="40" rx="9" ry="12" transform="rotate(-20 22 40)" />
                <ellipse cx="41" cy="24" rx="9" ry="13" transform="rotate(-8 41 24)" />
                <ellipse cx="62" cy="24" rx="9" ry="13" transform="rotate(8 62 24)" />
                <ellipse cx="80" cy="40" rx="9" ry="12" transform="rotate(20 80 40)" />
                <path d="M51 46c-13 0-25 12-25 24 0 9 7 13 14 13 5 0 7-2 11-2s6 2 11 2c7 0 14-4 14-13 0-12-12-24-25-24z" />
              </svg>
              <div className={s.orderBoxTitle}>Your order</div>
              <div className={s.orderPlanName}>{data.dogName.trim() ? `${name}'s ${planName}` : `Personalized ${planName}`}</div>
            </div>

            <div className={s.orderBoxBody}>
              <div className={s.orderLine}>
                <span className={s.orderLineLabel}>{QUIZZES[quiz].orderLine}</span>
                <span className={s.orderLineValue}>{LIST_PRICE_LABEL}.00</span>
              </div>
              <div className={s.orderLine}>
                <span className={s.orderLineLabel}>Launch discount</span>
                <span className={`${s.orderLineValue} ${s.orderLineValueGreen}`}>{DISCOUNT_LABEL}</span>
              </div>

              {chosen.map((id) => (
                <div key={id} className={s.orderLine}>
                  <span className={s.orderLineLabel}>{ADDONS[id].label}</span>
                  <span className={s.orderLineValue}>${(ADDONS[id].priceCents / 100).toFixed(2)}</span>
                </div>
              ))}

              <hr className={s.orderDivider} />

              <div className={s.orderTotal}>
                <span className={s.orderTotalLabel}>Total today</span>
                <span className={s.orderTotalValue}>{totalLabel}</span>
              </div>

              <button
                ref={mainCtaRef}
                type="button"
                className={s.btnCheckout}
                onClick={() => handleCheckout('order_box')}
                disabled={checkoutState === 'loading'}
                style={checkoutState === 'loading' ? { opacity: 0.75, cursor: 'default' } : {}}
              >
                {checkoutState === 'loading' ? 'Redirecting to secure payment…' : 'Get my plan →'}
                {checkoutState === 'error' && <small style={{ color: '#ffb3ae' }}>Something went wrong, please try again</small>}
              </button>

              <div className={s.orderMicro}>
                <div className={s.orderMicroItem}><span className={s.microIcon}>🔒</span> Secured by Stripe · SSL encrypted</div>
                <div className={s.orderMicroItem}><span className={s.microIcon}>📧</span> Sent straight to your inbox</div>
                <div className={s.orderMicroItem}><span className={s.microIcon}>🐾</span> {data.dogName.trim() ? `${name}'s` : 'Your dog\'s'} own training space, on any device</div>
                <div className={s.orderMicroItem}><span className={s.microIcon}>🔔</span> One short email a day, off whenever you like</div>
                <div className={s.orderMicroItem}><span className={s.microIcon}>🚫</span> No subscription, ever</div>
              </div>

              <div className={s.urgencyBar}>
                <span className={s.urgencyDot} />
                <span>Launch price ends soon. Normally {LIST_PRICE_LABEL}.</span>
              </div>
            </div>

            <div className={s.bottomTrust}>
              <div className={s.btItem}>💳 Visa / Mastercard / Amex</div>
              <div className={s.btItem}>🔒 SSL secure</div>
              <div className={s.btItem}>⚡ Ready in minutes</div>
            </div>

          </div>

          {/* ADD-ONS — a card of its own under the price card. Optional extras,
              unticked by default; ticking one adds its line and its price above. */}
          {shownAddons.length > 0 && (
            <div className={`${s.card} ${s.addonsCard}`}>
              <div className={s.cardHeader}>
                <div className={s.cardHeaderIcon}>➕</div>
                <h2 className={s.cardTitle}>Optional add-ons</h2>
              </div>
              <div className={s.cardBody}>
                {shownAddons.map((id) => {
                  const addon = ADDONS[id]
                  const on = chosen.includes(id)
                  const open = addonDetails === id
                  return (
                    <div key={id} className={`${s.addon} ${on ? s.addonOn : ''}`}>
                      <label className={s.addonMain}>
                        <input type="checkbox" className={s.addonCheck} checked={on} onChange={() => toggleAddon(id)} />
                        <span className={s.addonText}>
                          <span className={s.addonTitle}>{addon.title(dog)}</span>
                          <span className={s.addonPitch}>{addon.pitch(dog)}</span>
                          {on && addon.intake && <span className={s.addonNote}>{addon.intake.note(dog)}</span>}
                        </span>
                        <span className={s.addonPrice}>+{formatPrice(addon.priceCents)}</span>
                      </label>
                      <button type="button" className={s.addonMore} onClick={() => setAddonDetails(open ? null : id)} aria-expanded={open}>
                        {open ? 'Hide what\'s inside' : 'See what\'s inside'}
                      </button>
                      {open && (
                        <ul className={s.addonList}>
                          {addon.contents(dog).map((line, i) => <li key={i}>{line}</li>)}
                        </ul>
                      )}
                    </div>
                  )
                })}
                <p className={s.addonsFoot}>Ticked add-ons are added to the total above and paid in the same checkout.</p>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MOBILE PAY BAR — hidden on desktop, and while the main pay button is in view */}
      <div className={`${s.stickyCta} ${mainCtaVisible ? s.stickyCtaHidden : ''}`} aria-hidden={mainCtaVisible}>
        <div className={s.stickyPrice}>
          <div className={s.stickyPriceRow}>
            <span className={s.stickyNew}>{totalLabel}</span>
            <span className={s.stickyOld}>{LIST_PRICE_LABEL}</span>
          </div>
          <div className={s.stickySub}>One-time payment</div>
        </div>
        <button
          type="button"
          className={s.stickyBtn}
          onClick={() => handleCheckout('sticky_bar')}
          disabled={checkoutState === 'loading'}
          tabIndex={mainCtaVisible ? -1 : undefined}
        >
          {checkoutState === 'loading' ? 'Redirecting…' : checkoutState === 'error' ? 'Try again →' : 'Get my plan →'}
        </button>
      </div>
    </>
  )
}
