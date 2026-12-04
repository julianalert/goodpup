'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { captureAttribution } from '@/lib/attribution'
import { identifyUser, trackEvent } from '@/lib/mixpanel-client'
import { FOCUS_QUIZZES, focusSteps, type FocusQuizId } from '@/lib/quizzes/focus'
import type { QuizAnswers, QuizOption, QuizScreen } from '@/lib/quizzes/types'
// The page frame (header, intro, card, progress bar, action bar, fields) is the
// general quiz's own stylesheet, so both quizzes look like one product.
import s from '../page.module.css'
import q from './quiz.module.css'

// A focused quiz: one question per screen. Tapping an answer moves on by itself;
// the action bar is there for typed answers, multiple choice and going back.

// ── Server ─────────────────────────────────────────────────────────────────
// Same API as the general quiz (app/api/submission): one row per session_id.

async function saveToApi(data: Record<string, unknown>): Promise<void> {
  try {
    await fetch('/api/submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // The traffic source rides along in case the row doesn't exist yet (open ping lost)
      body: JSON.stringify({ ...data, attribution: captureAttribution() }),
    })
  } catch (err) {
    // Log but don't block the visitor: a lost save is better than a broken quiz
    console.error('[quiz] save failed:', err)
  }
}

async function registerOpen(sessionId: string, quiz: FocusQuizId): Promise<string | null> {
  try {
    const res = await fetch('/api/submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, quiz, event: 'open', attribution: captureAttribution() }),
    })
    if (!res.ok) return null
    const json = await res.json()
    return typeof json.status === 'string' ? json.status : null
  } catch (err) {
    console.error('[quiz] registerOpen failed:', err)
    return null
  }
}

function newSessionId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // Older browsers / non-secure contexts: build a v4 UUID by hand (the API only accepts UUIDs)
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

// ── Resume ─────────────────────────────────────────────────────────────────
// Each quiz keeps its own progress and its own session_id, so someone who took
// the general quiz and then this one has two separate rows.

const RESUME_TTL_MS = 30 * 24 * 60 * 60 * 1000
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const storageKey = (quiz: FocusQuizId) => `pawcraft_quiz_${quiz}`

interface Details {
  dogName: string
  dogBreed: string
  /** A general-quiz age bracket, or 'unsure' */
  dogAge: string
  email: string
}

const EMPTY_DETAILS: Details = { dogName: '', dogBreed: '', dogAge: '', email: '' }

interface SavedQuiz {
  sessionId: string
  /** Key of the screen the visitor is on */
  current: string
  /** Highest funnel step already submitted to the server */
  maxStep: number
  answers: QuizAnswers
  details: Details
  updatedAt: number
}

function loadSaved(quiz: FocusQuizId): SavedQuiz | null {
  try {
    const raw = localStorage.getItem(storageKey(quiz))
    if (!raw) return null
    const saved = JSON.parse(raw) as Partial<SavedQuiz>
    if (
      typeof saved.sessionId !== 'string' || !UUID_REGEX.test(saved.sessionId) ||
      typeof saved.current !== 'string' ||
      typeof saved.updatedAt !== 'number' || Date.now() - saved.updatedAt > RESUME_TTL_MS
    ) return null
    return {
      sessionId: saved.sessionId,
      current: saved.current,
      maxStep: typeof saved.maxStep === 'number' ? saved.maxStep : 0,
      answers: FOCUS_QUIZZES[quiz].cleanAnswers(saved.answers),
      details: { ...EMPTY_DETAILS, ...(saved.details && typeof saved.details === 'object' ? saved.details : {}) },
      updatedAt: saved.updatedAt,
    }
  } catch {
    return null
  }
}

function storeSaved(quiz: FocusQuizId, saved: Omit<SavedQuiz, 'updatedAt'>) {
  try {
    localStorage.setItem(storageKey(quiz), JSON.stringify({ ...saved, updatedAt: Date.now() }))
  } catch { /* private mode / storage full: resume just won't be available */ }
}

// ── The dog ────────────────────────────────────────────────────────────────
// Same age brackets as the general quiz, so everything downstream reads them.

const AGE_OPTIONS = [
  { value: 'puppy_under6', icon: '🐣', label: 'Under 6 months' },
  { value: 'puppy_6to12', icon: '🐾', label: '6–12 months' },
  { value: 'adolescent', icon: '⚡', label: '1–2 years' },
  { value: 'adult', icon: '🐕', label: '2–7 years' },
  { value: 'senior', icon: '🧓', label: '7 years or older' },
  { value: 'unsure', icon: '🤷', label: 'I’m not sure' },
]

/** The age as the database stores it: nothing when the owner doesn't know */
const storedAge = (dogAge: string): string | null => (dogAge && dogAge !== 'unsure' ? dogAge : null)

// ── Screens ────────────────────────────────────────────────────────────────

type Slot =
  | { key: string; kind: 'question'; screen: QuizScreen; step: number }
  | { key: 'dog'; kind: 'dog'; step: number }
  | { key: 'email'; kind: 'email'; step: number }

const text = (answers: QuizAnswers, key: string): string => {
  const value = answers[key]
  return typeof value === 'string' ? value : ''
}
const picks = (answers: QuizAnswers, key: string): string[] => {
  const value = answers[key]
  return Array.isArray(value) ? value : []
}

// How long a tapped answer stays highlighted before the next question appears
const ADVANCE_DELAY_MS = 260

export default function FocusQuizForm({ quizId }: { quizId: FocusQuizId }) {
  const router = useRouter()
  const quiz = FOCUS_QUIZZES[quizId]
  const steps = focusSteps(quizId)

  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS)
  const [current, setCurrent] = useState<string>(quiz.screens[0].key)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [ready, setReady] = useState(false)
  // True while a returning visitor with a finished quiz is being sent on to /order
  const [forwarding, setForwarding] = useState(false)

  const sessionId = useRef('')
  const maxStep = useRef(0)
  // Set between a tap on an answer and the next question, so a double tap can't skip one
  const advancing = useRef(false)
  const freeTextRef = useRef<HTMLInputElement>(null)

  /** The screens this visitor goes through, given their answers so far */
  const slotsFor = useCallback((a: QuizAnswers): Slot[] => [
    ...quiz.screens
      .filter((screen) => !screen.showIf || screen.showIf(a))
      .map((screen): Slot => ({ key: screen.key, kind: 'question', screen, step: screen.step })),
    { key: 'dog', kind: 'dog', step: steps.dog },
    { key: 'email', kind: 'email', step: steps.email },
  ], [quiz, steps.dog, steps.email])

  /** What the order page reads from sessionStorage (same keys as the general quiz) */
  const orderForm = useCallback((a: QuizAnswers, d: Details) => {
    const row = quiz.rowFields(a)
    return {
      quiz: quizId,
      dogName: d.dogName,
      dogBreed: d.dogBreed,
      // A quiz that asks the age itself gives the bracket; otherwise it's the tile picked here
      dogAge: quiz.dogAge ? quiz.dogAge(a) ?? '' : storedAge(d.dogAge) ?? '',
      problems: row.problems,
      problemContext: '',
      experience: '',
      living: '',
      dailyTime: row.daily_time ?? 5,
      trainingHistory: '',
      email: d.email,
      answers: a,
    }
  }, [quiz, quizId])

  useEffect(() => {
    let cancelled = false
    const saved = loadSaved(quizId)

    // A visitor who already finished goes straight to the order page. The "Edit
    // answers" link there (?edit=1) skips this and starts back at the first question.
    const editing = new URLSearchParams(window.location.search).has('edit')
    // The server decides (status 'completed', below); this local guess only hides
    // the quiz while we ask, so a finished visitor doesn't see it flash by.
    const looksFinished = Boolean(saved && !editing && saved.maxStep >= steps.email)
    if (looksFinished) setForwarding(true)

    if (saved) {
      sessionId.current = saved.sessionId
      maxStep.current = saved.maxStep
      setAnswers(saved.answers)
      setDetails(saved.details)
      const known = slotsFor(saved.answers).some((slot) => slot.key === saved.current)
      setCurrent(editing || !known ? quiz.screens[0].key : saved.current)
    } else if (!sessionId.current) {
      // Guarded so a re-run of this effect (React StrictMode in dev) reuses the same ID
      sessionId.current = newSessionId()
    }
    setReady(true)

    trackEvent('form_started', {
      quiz: quizId,
      session_id: sessionId.current,
      resumed: Boolean(saved),
      resumed_step: saved?.maxStep,
      looks_finished: looksFinished,
    })

    registerOpen(sessionId.current, quizId).then((status) => {
      if (cancelled) return

      // That quiz was already paid for: it's finished, so this visit is a new one
      if (status === 'paid') {
        sessionId.current = newSessionId()
        maxStep.current = 0
        setAnswers({})
        setDetails(EMPTY_DETAILS)
        setCurrent(quiz.screens[0].key)
        setForwarding(false)
        registerOpen(sessionId.current, quizId)
        return
      }

      // Confirmed complete on the server: hand the answers to the order page and go there
      if (saved && !editing && status === 'completed') {
        try {
          sessionStorage.setItem('pawcraft_form', JSON.stringify(orderForm(saved.answers, saved.details)))
          sessionStorage.setItem('pawcraft_session_id', saved.sessionId)
        } catch { /* ignore */ }
        router.replace('/order')
        return
      }

      // Not confirmed (the save never reached the server, or we're offline): show the quiz
      setForwarding(false)
    })

    return () => { cancelled = true }
  }, [quizId, quiz, steps.email, slotsFor, orderForm, router])

  // Keep the saved copy current on every answer and screen change
  useEffect(() => {
    if (!ready) return
    storeSaved(quizId, { sessionId: sessionId.current, current, maxStep: maxStep.current, answers, details })
  }, [ready, quizId, current, answers, details])

  const slots = slotsFor(answers)
  const index = Math.max(0, slots.findIndex((slot) => slot.key === current))
  const slot = slots[index]

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!(key in prev)) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })

  const setDetail = <K extends keyof Details>(key: K, value: Details[K]) => {
    setDetails((prev) => ({ ...prev, [key]: value }))
    clearError(key)
  }

  // ── Saving ───────────────────────────────────────────────────────────────

  const dogPayload = (d: Details) => ({
    dog_name: d.dogName.trim(),
    dog_breed: d.dogBreed.trim(),
    // When the quiz asks the age itself, the server works dog_age out from the answers
    ...(quiz.dogAge ? {} : { dog_age: storedAge(d.dogAge) }),
  })

  /** Background save when a screen is left: never blocks, never shows a spinner */
  const saveStep = (left: Slot, a: QuizAnswers, d: Details) => {
    // current_step only ever moves forward, so going Back and re-answering an
    // earlier question doesn't make the funnel think the visitor never got further
    maxStep.current = Math.max(maxStep.current, left.step)
    saveToApi({
      session_id: sessionId.current,
      quiz: quizId,
      current_step: maxStep.current,
      quiz_answers: a,
      ...(left.kind === 'dog' ? dogPayload(d) : {}),
    })

    const answer = left.kind === 'question' ? a[left.key] : undefined
    trackEvent('quiz_step_completed', {
      quiz: quizId,
      session_id: sessionId.current,
      step: left.step,
      step_key: left.key,
      // Chosen answers only: never what the visitor typed
      answer: left.kind === 'question' && left.screen.kind !== 'text' ? answer : undefined,
    })
  }

  /** Leave `fromKey` for the next screen, given the answers as they are now */
  const advance = (fromKey: string, a: QuizAnswers, d: Details) => {
    const list = slotsFor(a)
    const at = list.findIndex((item) => item.key === fromKey)
    const next = list[at + 1]
    if (at < 0 || !next) return
    saveStep(list[at], a, d)
    setErrors({})
    setCurrent(next.key)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ── Answering ────────────────────────────────────────────────────────────

  const pickSingle = (screen: QuizScreen, option: QuizOption) => {
    if (advancing.current) return
    const changed = answers[screen.key] !== option.value
    const next: QuizAnswers = { ...answers, [screen.key]: option.value }
    // Answers that hung on the previous choice (a follow-up, a typed detail) go with it
    if (changed) for (const key of screen.clears ?? []) delete next[key]
    setAnswers(next)
    clearError(screen.key)

    // This answer needs a few words: stay here and put the cursor in the field
    if (option.textKey) {
      requestAnimationFrame(() => {
        const field = freeTextRef.current
        if (!field) return
        // The field appears at the bottom of the list, next to the fixed action bar:
        // bring it clear of the bar rather than leave it half hidden
        field.focus({ preventScroll: true })
        field.scrollIntoView({ block: 'center', behavior: 'smooth' })
      })
      return
    }

    advancing.current = true
    setTimeout(() => {
      advancing.current = false
      advance(screen.key, next, details)
    }, ADVANCE_DELAY_MS)
  }

  const toggleMulti = (screen: QuizScreen, option: QuizOption, options: QuizOption[]) => {
    const exclusive = new Set(options.filter((o) => o.exclusive).map((o) => o.value))
    const had = picks(answers, screen.key)
    let next: string[]
    if (had.includes(option.value)) next = had.filter((v) => v !== option.value)
    else if (option.exclusive) next = [option.value]
    else {
      next = [...had.filter((v) => !exclusive.has(v)), option.value]
      // Past the limit, the new pick takes the place of the oldest one
      if (screen.max && next.length > screen.max) next = next.slice(-screen.max)
    }
    setAnswers({ ...answers, [screen.key]: next })
    clearError(screen.key)
  }

  const setText = (key: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
    clearError(key)
  }

  // ── Checking ─────────────────────────────────────────────────────────────

  const validate = (): boolean => {
    const e: Record<string, string> = {}

    if (slot.kind === 'question') {
      const { screen } = slot
      if (screen.kind === 'single') {
        const value = text(answers, screen.key)
        const option = screen.options?.(answers).find((o) => o.value === value)
        if (!option) e[screen.key] = 'Please choose one'
        else if (option.textKey && text(answers, option.textKey).trim().length < 2) e[option.textKey] = 'Please tell us in a few words'
      }
      if (screen.kind === 'multi' && picks(answers, screen.key).length === 0) e[screen.key] = 'Please choose at least one'
      if (screen.kind === 'text' && !screen.optional && !text(answers, screen.key).trim()) e[screen.key] = 'Please tell us in a few words'
    }
    if (slot.kind === 'dog') {
      if (!details.dogName.trim()) e.dogName = 'Please enter your dog’s name'
      if (!details.dogBreed.trim()) e.dogBreed = 'Please enter the breed'
      if (!quiz.dogAge && !details.dogAge) e.dogAge = 'Please choose an age'
    }
    if (slot.kind === 'email' && !EMAIL_REGEX.test(details.email.trim())) e.email = 'Please enter a valid email address'

    setErrors(e)
    const ok = Object.keys(e).length === 0
    // On a phone the failing field is often off-screen: bring it into view
    if (!ok) {
      requestAnimationFrame(() => {
        document.querySelector(`.${CSS.escape(s.fieldError)}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      })
    }
    return ok
  }

  const submit = async () => {
    const d: Details = { ...details, email: details.email.trim() }
    setSaving(true)
    maxStep.current = steps.email
    // Final save: status 'completed', and every answer again rather than just the
    // email. Earlier screens are saved in the background and can be lost (a network
    // blip, or a resumed quiz whose row no longer exists); this guarantees the
    // completed row is whole, so checkout and the plan always have everything.
    await saveToApi({
      session_id: sessionId.current,
      quiz: quizId,
      current_step: steps.email,
      quiz_answers: answers,
      ...dogPayload(d),
      email: d.email,
      status: 'completed',
    })
    storeSaved(quizId, { sessionId: sessionId.current, current: 'email', maxStep: steps.email, answers, details: d })
    setSaving(false)

    const row = quiz.rowFields(answers)
    identifyUser(sessionId.current, { $email: d.email })
    trackEvent('form_completed', {
      quiz: quizId,
      session_id: sessionId.current,
      dog_breed: d.dogBreed,
      dog_age: quiz.dogAge ? quiz.dogAge(answers) ?? '' : d.dogAge,
      problem_count: row.problems.length,
      problems: row.problems,
      daily_time: row.daily_time,
      // The chosen answers, one property each (typed text is left out)
      ...Object.fromEntries(
        quiz.screens
          .filter((screen) => screen.kind !== 'text' && answers[screen.key] !== undefined)
          .map((screen) => [`answer_${screen.key}`, answers[screen.key]]),
      ),
    })

    try {
      sessionStorage.setItem('pawcraft_form', JSON.stringify(orderForm(answers, d)))
      sessionStorage.setItem('pawcraft_session_id', sessionId.current)
    } catch { /* ignore */ }

    router.push('/order')
  }

  const goNext = async () => {
    if (advancing.current || saving) return
    if (!validate()) return
    if (slot.kind === 'email') {
      await submit()
      return
    }
    advance(slot.key, answers, details)
  }

  const goBack = () => {
    if (index === 0) return
    setErrors({})
    setCurrent(slots[index - 1].key)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ── Page ─────────────────────────────────────────────────────────────────

  const header = (
    <div className={s.header}>
      <div className={s.logo}>
        <img src="/icon.png" alt="" className="appIcon" width={28} height={28} />
        Paw<span>Craft</span>
      </div>
      <span className={s.headerBadge}>{quiz.badge}</span>
    </div>
  )

  if (forwarding) {
    return (
      <>
        {header}
        <p className={s.forwardNote}>Taking you back to your plan…</p>
      </>
    )
  }

  const progress = ((index + 1) / slots.length) * 100
  const dogName = details.dogName.trim()

  const indicator =
    slot.kind === 'question' ? `Question ${slot.step} of ${quiz.questionSteps}`
    : slot.kind === 'dog' ? 'Almost done'
    : 'Last step'

  // The question on screen, when the screen is one
  const screen = slot.kind === 'question' ? slot.screen : null
  const options = screen?.options?.(answers) ?? []
  const notes = screen?.notes?.(answers) ?? []
  const titleId = `quiz-title-${screen?.key ?? ''}`

  return (
    <>
      {header}

      {/* On a phone the intro only shows with the first question, so later ones start at the top of the screen */}
      <div className={`${s.hero} ${index > 0 ? s.heroCollapsed : ''}`}>
        <h1 className={q.heroTitle}>{quiz.hero.title}</h1>
        <p className={`${s.heroSub} ${q.heroSub}`}>{quiz.hero.sub}</p>
      </div>

      <div className={s.formWrap}>
        <div className={s.formCard}>
          <div
            className={s.progressBarTrack}
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={slots.length}
            aria-valuenow={index + 1}
          >
            <div className={s.progressBarFill} style={{ width: `${progress}%` }} />
          </div>

          {screen && (
          <div key={screen.key} className={s.step}>
            <div className={s.stepIndicator}>{indicator}</div>
            <h2 id={titleId} className={`${s.stepTitle} ${q.question}`}>{screen.title(answers)}</h2>
            {screen.sub && <div className={`${s.stepSub} ${q.questionSub}`}>{screen.sub}</div>}

            {screen.kind === 'single' && (
              <div className={q.choices} role="radiogroup" aria-labelledby={titleId}>
                {options.map((option) => {
                  const on = text(answers, screen.key) === option.value
                  return (
                    <div key={option.value}>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        className={`${q.choice} ${on ? q.choiceOn : ''}`}
                        onClick={() => pickSingle(screen, option)}
                      >
                        <span className={q.mark} aria-hidden="true" />
                        <span className={q.choiceText}>{option.label}</span>
                      </button>
                      {on && option.textKey && (
                        <div className={q.freeText}>
                          <input
                            ref={freeTextRef}
                            className={`${s.input} ${errors[option.textKey] ? s.inputError : ''}`}
                            type="text"
                            maxLength={300}
                            placeholder={option.textPlaceholder}
                            aria-label={option.textPlaceholder ?? option.label}
                            value={text(answers, option.textKey)}
                            onChange={(e) => setText(option.textKey!, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') goNext() }}
                            autoComplete="off"
                            enterKeyHint="next"
                          />
                          {errors[option.textKey] && <div className={s.fieldError}>{errors[option.textKey]}</div>}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {screen.kind === 'multi' && (
              <div className={q.choices} role="group" aria-labelledby={titleId}>
                {options.map((option) => {
                  const on = picks(answers, screen.key).includes(option.value)
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      className={`${q.choice} ${q.choiceMulti} ${on ? q.choiceOn : ''}`}
                      onClick={() => toggleMulti(screen, option, options)}
                    >
                      <span className={q.mark} aria-hidden="true" />
                      <span className={q.choiceText}>{option.label}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {screen.kind === 'text' && (
              <textarea
                className={`${s.textarea} ${errors[screen.key] ? s.inputError : ''}`}
                maxLength={300}
                placeholder={screen.placeholder}
                aria-labelledby={titleId}
                value={text(answers, screen.key)}
                onChange={(e) => setText(screen.key, e.target.value)}
              />
            )}

            {errors[screen.key] && <div className={s.fieldError}>{errors[screen.key]}</div>}

            {notes.map((note, i) => (
              <div key={i} className={`${s.callout} ${note.tone === 'info' ? s.calloutGreen : ''}`}>{note.text}</div>
            ))}
          </div>
          )}

          {slot.kind === 'dog' && (
            <div key="dog" className={s.step}>
              <div className={s.stepIndicator}>{indicator}</div>
              <h2 className={`${s.stepTitle} ${q.question}`}>Who is this plan for?</h2>
              <div className={`${s.stepSub} ${q.questionSub}`}>{quiz.dogSub}</div>

              <div className={s.fieldRow}>
                <div className={s.field}>
                  <label className={s.fieldLabel} htmlFor="quiz-dog-name">Dog&apos;s name <span className={s.required}>*</span></label>
                  <input
                    id="quiz-dog-name"
                    className={`${s.input} ${errors.dogName ? s.inputError : ''}`}
                    type="text"
                    placeholder="e.g. Max"
                    value={details.dogName}
                    onChange={(e) => setDetail('dogName', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') document.getElementById('quiz-dog-breed')?.focus() }}
                    autoComplete="off"
                    autoCapitalize="words"
                    autoCorrect="off"
                    enterKeyHint="next"
                  />
                  {errors.dogName && <div className={s.fieldError}>{errors.dogName}</div>}
                </div>
                <div className={s.field}>
                  <label className={s.fieldLabel} htmlFor="quiz-dog-breed">Breed <span className={s.required}>*</span></label>
                  <input
                    id="quiz-dog-breed"
                    className={`${s.input} ${errors.dogBreed ? s.inputError : ''}`}
                    type="text"
                    placeholder="e.g. Labrador, or mixed breed"
                    value={details.dogBreed}
                    onChange={(e) => setDetail('dogBreed', e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return
                      // With no age tiles under it, Enter on the last field moves on
                      if (quiz.dogAge) goNext()
                      else (e.target as HTMLInputElement).blur()
                    }}
                    autoComplete="off"
                    autoCapitalize="words"
                    enterKeyHint="done"
                  />
                  {errors.dogBreed && <div className={s.fieldError}>{errors.dogBreed}</div>}
                </div>
              </div>

              {/* A quiz that asks the age as one of its questions doesn't ask it again here */}
              {!quiz.dogAge && (
              <div className={s.field}>
                <div className={s.fieldLabel} id="quiz-dog-age">Age <span className={s.required}>*</span></div>
                <div className={`${s.optionGrid} ${s.optionGridCols3}`} role="radiogroup" aria-labelledby="quiz-dog-age">
                  {AGE_OPTIONS.map((option) => {
                    const on = details.dogAge === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        className={`${s.optionCard} ${q.ageCard}`}
                        onClick={() => setDetail('dogAge', option.value)}
                      >
                        <span className={`${s.optionLabel} ${on ? s.optionLabelSelected : ''}`}>
                          <span className={s.optionIcon}>{option.icon}</span>
                          <span className={s.optionText}>{option.label}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {errors.dogAge && <div className={s.fieldError}>{errors.dogAge}</div>}
              </div>
              )}
            </div>
          )}

          {slot.kind === 'email' && (
            <div key="email" className={s.step}>
              <div className={s.stepIndicator}>{indicator}</div>
              <h2 className={`${s.stepTitle} ${q.question}`}>Where should we send {dogName ? `${dogName}’s` : 'your'} plan?</h2>
              <div className={`${s.stepSub} ${q.questionSub}`}>Your personalized plan will be ready in a few minutes.</div>

              <div className={s.field}>
                <label className={s.fieldLabel} htmlFor="quiz-email">Email address <span className={s.required}>*</span></label>
                <input
                  id="quiz-email"
                  type="email"
                  className={`${s.input} ${errors.email ? s.inputError : ''}`}
                  placeholder="you@email.com"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  value={details.email}
                  onChange={(e) => setDetail('email', e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') goNext() }}
                />
                {errors.email && <div className={s.fieldError}>{errors.email}</div>}
              </div>

              <div style={{ marginTop: 24 }}>
                <div className={s.summarySectionTitle}>📋 What {dogName ? `${dogName}’s` : 'your'} plan is built on</div>
                <div className={s.summaryRow}>
                  <span className={s.summaryKey}>Dog</span>
                  <span className={s.summaryVal}>{[dogName, details.dogBreed.trim()].filter(Boolean).join(' · ') || '-'}</span>
                </div>
                {quiz.summary(answers, dogName || 'your dog').map((row) => (
                  <div key={row.key} className={s.summaryRow}>
                    <span className={s.summaryKey}>{row.key}</span>
                    <span className={s.summaryVal}>{row.value}</span>
                  </div>
                ))}
              </div>

              <div className={`${s.callout} ${s.calloutGreen}`} style={{ marginTop: 20 }}>
                <strong>🔒 Your data is private.</strong> We only use it to build your plan and send it to your inbox. No spam, ever.
              </div>
            </div>
          )}

          {/* ACTION BAR */}
          <div className={s.stepFooter}>
            <div className={s.stepDots}>
              {slots.map((item, i) => (
                <div
                  key={item.key}
                  className={`${s.stepDot} ${i < index ? s.stepDotDone : ''} ${i === index ? s.stepDotActive : ''}`}
                />
              ))}
            </div>
            <div className={s.footerActions}>
              {index > 0 && (
                <button type="button" className={s.btnBack} onClick={goBack} disabled={saving}>← Back</button>
              )}
              <button type="button" className={s.btnNext} onClick={goNext} disabled={saving}>
                {saving ? 'Saving…' : slot.kind === 'email' ? 'Build my plan' : 'Continue'}
                {!saving && <span>→</span>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
