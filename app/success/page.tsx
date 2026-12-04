'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { trackEvent } from '@/lib/mixpanel-client'
import { measureOrderCreated } from '@/lib/oaiq'
import { trackPurchaseConversion } from '@/lib/gtag'
import s from './page.module.css'

const GEN_STEPS = [
  'Analysing breed profile & temperament',
  'Identifying root causes of issues',
  'Building week-by-week program',
  'Writing daily exercises & schedules',
  'Compiling mistakes to avoid',
  'Sending to your inbox ✓',
]

// The same six moments, in the words of a focused quiz's plan
const GEN_STEPS_BY_QUIZ: Record<string, string[]> = {
  leash: [
    'Reading what happens on your walks',
    'Working out why the leash goes tight',
    'Choosing the starting exercise',
    'Writing 30 short daily sessions',
    'Preparing the toolkit for hard moments',
    'Sending to your inbox ✓',
  ],
}

// How long to show each step label (ms) — purely cosmetic, polling drives the real transition
const GEN_DELAYS = [0, 4000, 8000, 12000, 17000, 22000]

type GenState = 'generating' | 'ready' | 'failed'

// How many times this page retries a failed generation by itself before showing the
// error card, and how long it ignores a 'failed' status right after asking again.
const AUTO_RETRIES = 2
const RETRY_GRACE_MS = 20_000

// The Stripe checkout ID from the return URL goes along with the request so the server
// can confirm the payment with Stripe itself if the webhook hasn't arrived yet.
function generateRequestBody(sessionId: string): string {
  const stripeSessionId = new URLSearchParams(window.location.search).get('stripe_session_id')
  return JSON.stringify({ session_id: sessionId, stripe_session_id: stripeSessionId ?? undefined })
}

// Send a conversion to an ads pixel once per order: `send` returns false until its
// pixel is on the page (they are injected after hydration), so it is retried for a
// few seconds. Returns a function that stops the retrying.
function reportOnce(dedupeKey: string, send: () => boolean): () => void {
  try {
    if (localStorage.getItem(dedupeKey)) return () => {}
  } catch { /* storage blocked: report anyway */ }

  const fire = () => {
    if (!send()) return false
    try {
      localStorage.setItem(dedupeKey, '1')
    } catch { /* ignore */ }
    return true
  }

  if (fire()) return () => {}

  const interval = setInterval(() => {
    if (fire()) clearInterval(interval)
  }, 100)
  const timeout = setTimeout(() => clearInterval(interval), 5000)

  return () => {
    clearInterval(interval)
    clearTimeout(timeout)
  }
}

// The buyer's email as typed in the quiz (the one checkout is pre-filled with), when
// this browser still has the quiz answers. Missing when the buyer lands here in
// another browser or tab.
function storedEmail(): string | undefined {
  try {
    const stored = sessionStorage.getItem('pawcraft_form')
    const email: unknown = stored ? JSON.parse(stored).email : undefined
    return typeof email === 'string' && email.includes('@') ? email : undefined
  } catch {
    return undefined
  }
}

export default function SuccessPage() {
  const router = useRouter()
  const [dogName, setDogName] = useState<string | null>(null)
  const [genSteps, setGenSteps] = useState(GEN_STEPS)
  const [genState, setGenState] = useState<GenState>('generating')
  const [genStepIndex, setGenStepIndex] = useState(0)
  const sessionIdRef = useRef<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const autoRetriesRef = useRef(0)
  const retriedAtRef = useRef(0)

  // Ads conversions (ChatGPT ads, Google Ads): once per order. Stripe sends the buyer
  // here with the checkout ID in the URL, which is what makes a reload or a reopened
  // link not count twice.
  useEffect(() => {
    const checkoutId = new URLSearchParams(window.location.search).get('stripe_session_id')
    if (!checkoutId) return

    const email = storedEmail()
    const stops = [
      reportOnce(`pawcraft_oai_order_${checkoutId}`, measureOrderCreated),
      reportOnce(`pawcraft_gads_purchase_${checkoutId}`, () => trackPurchaseConversion(checkoutId, email)),
    ]
    return () => stops.forEach(stop => stop())
  }, [])

  useEffect(() => {
    let sessionId: string | null = null

    // 1. Try sessionStorage (normal post-form flow)
    try {
      sessionId = sessionStorage.getItem('pawcraft_session_id')
      const stored = sessionStorage.getItem('pawcraft_form')
      if (stored) {
        const form = JSON.parse(stored)
        setDogName(form.dogName ?? null)
        if (typeof form.quiz === 'string' && GEN_STEPS_BY_QUIZ[form.quiz]) setGenSteps(GEN_STEPS_BY_QUIZ[form.quiz])
      }
    } catch { /* ignore */ }

    if (sessionId) {
      startGeneration(sessionId)
      return () => {
        if (pollRef.current) clearInterval(pollRef.current)
        timersRef.current.forEach(clearTimeout)
      }
    }

    // 2. Fallback: recover session_id from Stripe session ID in URL
    //    (email recovery flow — sessionStorage is empty in a fresh browser tab)
    const stripeSessionId = new URLSearchParams(window.location.search).get('stripe_session_id')
    if (!stripeSessionId) {
      setGenState('failed')
      return
    }

    fetch(`/api/session-from-stripe?stripe_session_id=${encodeURIComponent(stripeSessionId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('not found')
        const json = await res.json()
        const recoveredId: string = json.session_id
        if (json.dog_name) setDogName(json.dog_name)
        try {
          sessionStorage.setItem('pawcraft_session_id', recoveredId)
        } catch { /* ignore */ }
        startGeneration(recoveredId)
      })
      .catch(() => setGenState('failed'))

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
      timersRef.current.forEach(clearTimeout)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  // Ask the server to generate (the Stripe webhook asks too; only one of them runs)
  function requestGeneration(sessionId: string) {
    retriedAtRef.current = Date.now()
    fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: generateRequestBody(sessionId),
    }).catch(err => console.error('[success] generate trigger failed:', err))
  }

  function startStepAnimation() {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = GEN_DELAYS.map((delay, i) => setTimeout(() => setGenStepIndex(i), delay))
  }

  // Poll for status every 3 s. A failed attempt is retried from here without the
  // buyer doing anything; the error card only shows once those retries are used up.
  function pollStatus(sessionId: string) {
    if (pollRef.current) clearInterval(pollRef.current)

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/plan-status?session_id=${sessionId}`)
        if (!res.ok) return
        const data = await res.json()

        if (data.plan_status === 'ready') {
          clearInterval(pollRef.current!)
          setGenState('ready')
          trackEvent('plan_generated', { session_id: sessionId })
          setTimeout(() => {
            router.push(`/plan/${sessionId}`)
          }, 800)
        } else if (data.plan_status === 'failed') {
          // A request we just sent may not have flipped the status yet
          if (Date.now() - retriedAtRef.current < RETRY_GRACE_MS) return

          if (autoRetriesRef.current < AUTO_RETRIES) {
            autoRetriesRef.current += 1
            trackEvent('plan_generation_retried', { session_id: sessionId, retry: autoRetriesRef.current, automatic: true })
            requestGeneration(sessionId)
            return
          }

          clearInterval(pollRef.current!)
          setGenState('failed')
        }
      } catch { /* keep polling */ }
    }, 3000)
  }

  function startGeneration(sessionId: string) {
    sessionIdRef.current = sessionId

    trackEvent('plan_generation_started', { session_id: sessionId })

    startStepAnimation()
    requestGeneration(sessionId)
    pollStatus(sessionId)
  }

  const handleRetry = () => {
    const sessionId = sessionIdRef.current
    if (!sessionId) return
    setGenState('generating')
    setGenStepIndex(0)
    autoRetriesRef.current = 0

    startStepAnimation()
    requestGeneration(sessionId)
    pollStatus(sessionId)
  }

  if (genState === 'failed') {
    return (
      <div className={s.page}>
        <nav className={s.nav}>
          <a href="/" className={s.navLogo}>
            <img src="/icon.png" alt="" className="appIcon" width={28} height={28} />
            Paw<span>Craft</span>
          </a>
        </nav>
        <main className={s.main}>
          <div className={s.genCard}>
            <div className={s.errorIcon}>⚠️</div>
            <h2 className={s.genTitle}>This is taking longer than it should</h2>
            <p className={s.genSub}>
              Your payment is safe. We keep retrying {dogName ? `${dogName}'s` : 'your'} plan automatically and will email it to you as soon as it&apos;s ready, so you can close this page. Or try again now:
            </p>
            <button className={s.btnRetry} onClick={handleRetry}>
              Try again now
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className={s.page}>
      <nav className={s.nav}>
        <a href="/" className={s.navLogo}>
          <img src="/icon.png" alt="" className="appIcon" width={28} height={28} />
          Paw<span>Craft</span>
        </a>
      </nav>

      <main className={s.main}>
        <div className={s.genCard}>
          {/* Spinner */}
          <div className={s.spinnerWrap}>
            {genState === 'ready' ? (
              <div className={s.checkmark}>✓</div>
            ) : (
              <div className={s.spinner} />
            )}
          </div>

          <h2 className={s.genTitle}>
            {genState === 'ready'
              ? `${dogName ? `${dogName}'s` : 'Your'} plan is ready!`
              : `Generating ${dogName ? `${dogName}'s` : 'your'} plan…`}
          </h2>

          <p className={s.genSub}>
            {genState === 'ready'
              ? 'Redirecting you now…'
              : 'This can take up to 5 minutes. Please keep this page open.'}
          </p>

          {/* Step list */}
          <div className={s.stepList}>
            {genSteps.map((label, i) => {
              const done = genState === 'ready' || i < genStepIndex
              const active = genState !== 'ready' && i === genStepIndex
              return (
                <div
                  key={i}
                  className={`${s.stepRow} ${done ? s.stepDone : ''} ${active ? s.stepActive : ''}`}
                >
                  <span className={s.stepDot}>
                    {done ? '✓' : active ? '·' : '○'}
                  </span>
                  <span className={s.stepLabel}>{label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
