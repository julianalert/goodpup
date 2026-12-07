'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, Choices, Checkboxes, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, DataTable, Pill, Disclaimer, ErrorText, RISK_COLOR, toolStyles,
  type RiskLevel,
} from '../_components/ui'
import { parsePositive } from '@/lib/tools-units'
import css from './Calculator.module.css'

type State = 'asleep' | 'awake' | 'panting'
type Age = 'adult' | 'puppy'
type YesNo = 'no' | 'yes'
type Effort = 'belly' | 'nostrils' | 'mouth' | 'neck' | 'gums'

// Sleeping respiratory rate: healthy adult dogs are usually under 30 breaths
// per minute, often 15–25. Veterinary cardiology guidance (ACVIM consensus on
// heart valve disease) uses the sleeping rate for home monitoring.
const SLEEP_NORMAL_MAX = 30
// Awake, calm and lying down: about 15–35 breaths per minute (veterinary
// reference ranges, Merck Veterinary Manual). Over 40 at rest: call the vet.
const AWAKE_NORMAL_MAX = 35
const AWAKE_CALL_ABOVE = 40
// Awake and calm over 50, or over 40 with known heart disease: call the vet today.
const AWAKE_HIGH_ABOVE = 50
// Sleeping and over 40: call the vet today rather than in a day or two.
const SLEEP_HIGH_ABOVE = 40
// Over 60 at rest, or any sign of breathing effort: emergency (emergency triage guidance).
const EMERGENCY_ABOVE = 60
// Dogs with heart disease: a sleeping rate above 30 (some cardiologists use 35)
// can be an early sign of fluid on the lungs (ACVIM consensus guidance).
const HEART_SLEEP_ALERT = 30
// Puppies breathe faster than adults. Our conservative allowance: their
// "call the vet" line is 40 asleep or awake, instead of 30 / 35.
const PUPPY_NORMAL_MAX = 40
// Below this, the count was probably missed or the dog is very deeply asleep.
const LOW_RECOUNT = 10
// Readings outside this window are almost certainly a typing error.
const MIN_RATE = 4
const MAX_RATE = 250

const COUNT_SECONDS = 30
const READY_SECONDS = 3
const LOG_KEY = 'pawcraft-breathing-log'
const LOG_SHOWN = 10
const LOG_KEPT = 100

const STATES: { value: State; label: string; description: string }[] = [
  { value: 'asleep', label: 'Asleep', description: 'The best time to count' },
  { value: 'awake', label: 'Awake and calm', description: 'Lying down, relaxed, not panting' },
  { value: 'panting', label: 'Panting or just active', description: 'Hot, excited or after exercise' },
]

const EFFORTS: { value: Effort; label: string }[] = [
  { value: 'belly', label: 'Belly pushes hard with each breath' },
  { value: 'nostrils', label: 'Nostrils flare with each breath' },
  { value: 'mouth', label: 'Open-mouth breathing at rest in a cool room' },
  { value: 'neck', label: 'Neck stretched out, elbows pushed out' },
  { value: 'gums', label: 'Blue, pale or gray gums or tongue' },
]

const BANDS = [
  { label: 'Low', color: '#4C7FB0' },
  { label: 'Normal', color: RISK_COLOR.none },
  { label: 'A bit high', color: RISK_COLOR.low },
  { label: 'High', color: RISK_COLOR.high },
  { label: 'Emergency', color: RISK_COLOR.critical },
]

type Verdict = { band: number | null; level: RiskLevel; title: string; body: string; steps: string[] }

function assess(rate: number, state: State, heart: boolean, puppy: boolean, effort: Effort[]): Verdict {
  if (effort.length > 0) {
    return {
      band: 4,
      level: 'critical',
      title: 'Breathing with effort: go to a vet now',
      body: 'A dog that has to work to breathe, or whose gums are blue, pale or gray, is not getting enough oxygen. Go to your vet or the nearest emergency clinic now, whatever the count. Call ahead.',
      steps: [
        'Keep your dog calm and cool. Do not make it walk far: carry it or use a blanket as a stretcher.',
        'Keep the car cool and the windows open a little.',
        'Do not hold the mouth shut, put anything in it or give any medicine.',
        heart ? 'Bring the heart medicines your dog takes and your breathing log.' : 'Tell the clinic the rate you counted.',
      ],
    }
  }

  if (state === 'panting') {
    return {
      band: null,
      level: 'low',
      title: 'Panting is not a resting rate: count again when your dog is calm',
      body: 'Panting after exercise, in the heat or from excitement can reach well over 100 breaths a minute and is normal. Only a count while your dog is asleep or calmly lying down tells you about the lungs and heart.',
      steps: [
        'Let your dog settle in a cool room and count again once it is asleep.',
        'If it keeps panting for more than 30 minutes at rest in a cool room, call your vet.',
        'Panting hard on a hot day with drooling, weakness or vomiting can be heatstroke: check the temperature and go to a vet.',
      ],
    }
  }

  if (rate > EMERGENCY_ABOVE) {
    return {
      band: 4,
      level: 'critical',
      title: `Over ${EMERGENCY_ABOVE} breaths a minute at rest: go to a vet now`,
      body: 'A dog breathing this fast while asleep or resting calmly needs a vet now. It can mean fluid in or around the lungs, pneumonia, pain, heatstroke or another emergency.',
      steps: [
        'Count once more for 30 seconds to make sure your dog was not panting or dreaming.',
        'If it is still this high, go to your vet or an emergency clinic now and call ahead.',
        'Keep your dog calm and cool on the way.',
      ],
    }
  }

  if (rate < LOW_RECOUNT) {
    return {
      band: 0,
      level: 'low',
      title: 'Lower than expected: count again',
      body: 'Some large dogs breathe this slowly in deep sleep, but a count this low often means a breath was missed. Watch the chest or the belly, and count each rise and fall as one breath.',
      steps: [
        'Count again for a full 30 seconds while your dog sleeps.',
        'Call your vet now if your dog is hard to wake, weak, or its gums are pale or gray.',
      ],
    }
  }

  if (state === 'asleep') {
    const normalMax = puppy ? PUPPY_NORMAL_MAX : SLEEP_NORMAL_MAX
    if (heart && rate > HEART_SLEEP_ALERT) {
      return {
        band: 3,
        level: 'high',
        title: 'Above 30 in a dog with heart disease: call your vet today',
        body: 'In a dog with heart disease, a sleeping rate that climbs above 30 can be the first sign of fluid building up in the lungs, often days before coughing or breathing trouble. Your vet may want to adjust the medicines.',
        steps: [
          'Count once more in an hour while your dog sleeps.',
          'Call your vet or cardiologist today with both counts, even if your dog seems fine.',
          'Go now if your dog breathes with effort, cannot settle, or the rate goes above 60.',
          'If your vet gave you a personal threshold, use theirs.',
        ],
      }
    }
    if (rate <= normalMax) {
      return {
        band: 1,
        level: 'none',
        title: 'Normal sleeping breathing rate',
        body: puppy
          ? 'Puppies breathe a little faster than adults. This is within the range we would expect while asleep.'
          : `Healthy dogs usually breathe under ${SLEEP_NORMAL_MAX} times a minute while asleep, often 15 to 25.`,
        steps: heart
          ? ['Keep counting once a day while your dog sleeps and save each reading.', 'Call your vet if it is over 30 on two counts in a row, or keeps creeping up.']
          : ['Save this reading. Knowing your dog\'s normal number helps you spot a change later.'],
      }
    }
    if (rate <= SLEEP_HIGH_ABOVE) {
      return {
        band: 2,
        level: 'moderate',
        title: 'Higher than normal: count again, and call your vet if it stays up',
        body: 'A healthy dog is usually under 30 breaths a minute while asleep. One high count can come from dreaming or a warm room, so check again before you worry.',
        steps: [
          'Count again in an hour or two while your dog is deeply asleep in a cool room.',
          'If it is still over 30, call your vet in the next day for advice.',
          'Call today if your dog also coughs, tires easily or eats less.',
        ],
      }
    }
    return {
      band: 3,
      level: 'high',
      title: 'High sleeping breathing rate: call your vet today',
      body: `Over ${SLEEP_HIGH_ABOVE} breaths a minute while asleep is well above normal. It can come with heart disease, lung problems, pain, fever or anemia.`,
      steps: [
        'Count once more to confirm, then call your vet today.',
        'Check the gums: they should be pink. Blue, pale or gray gums mean go now.',
        'Go now if the rate goes above 60 or your dog starts to breathe with effort.',
      ],
    }
  }

  // Awake and calm
  const normalMax = puppy ? PUPPY_NORMAL_MAX : AWAKE_NORMAL_MAX
  if (rate <= normalMax) {
    return {
      band: 1,
      level: 'none',
      title: 'Normal for an awake, calm dog',
      body: 'An awake, relaxed dog usually breathes about 15 to 35 times a minute. For tracking, the sleeping rate is the more reliable number.',
      steps: [
        'Count again later while your dog is asleep: that is the number vets prefer.',
        ...(heart ? ['With heart disease, count the sleeping rate once a day and save it.'] : []),
      ],
    }
  }
  if (rate <= AWAKE_CALL_ABOVE) {
    return {
      band: 2,
      level: heart ? 'moderate' : 'low',
      title: 'A little high: count again while your dog sleeps',
      body: 'A dog that has not fully settled, is warm or a little anxious can breathe this fast while awake. The sleeping rate will tell you more.',
      steps: [
        'Count again once your dog is asleep in a cool room.',
        `If the sleeping rate is over ${puppy ? PUPPY_NORMAL_MAX : SLEEP_NORMAL_MAX}, call your vet.`,
      ],
    }
  }
  if (rate <= AWAKE_HIGH_ABOVE && !heart) {
    return {
      band: 2,
      level: 'moderate',
      title: 'High for a calm dog: call your vet soon',
      body: `Over ${AWAKE_CALL_ABOVE} breaths a minute while lying calmly is above normal. Heat, pain, fever, anxiety, lung or heart problems can all cause it.`,
      steps: [
        'Move your dog to a cool room and count again in 15 minutes, or once it is asleep.',
        'If it stays over 40 awake or over 30 asleep, call your vet in the next day.',
        'Go now if your dog starts to breathe with effort or its gums look pale, gray or blue.',
      ],
    }
  }
  return {
    band: 3,
    level: 'high',
    title: 'Fast breathing at rest: call your vet today',
    body: heart
      ? 'In a dog with heart disease, fast breathing at rest can mean fluid is building up in the lungs. Your vet should hear about it today.'
      : 'This is well above normal for a calm dog. Your vet should hear about it today.',
    steps: [
      'Count once more after 15 minutes in a cool room.',
      'Call your vet today with the counts.',
      'Go now if the rate goes above 60 or your dog breathes with effort.',
    ],
  }
}

/* ---------------------------------------------------- saved readings log */

type Reading = { t: number; rate: number; state: State; level: RiskLevel }

const EMPTY: Reading[] = []
let cacheRaw: string | null = null
let cacheList: Reading[] = EMPTY
const listeners = new Set<() => void>()

function isReading(x: unknown): x is Reading {
  if (typeof x !== 'object' || x === null) return false
  const r = x as Record<string, unknown>
  return typeof r.t === 'number' && typeof r.rate === 'number' && typeof r.state === 'string' && typeof r.level === 'string'
}

function readLog(): Reading[] {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(LOG_KEY)
  } catch {
    raw = null
  }
  if (raw === cacheRaw) return cacheList
  cacheRaw = raw
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cacheList = Array.isArray(parsed) ? parsed.filter(isReading) : EMPTY
  } catch {
    cacheList = EMPTY
  }
  return cacheList
}

function writeLog(list: Reading[]) {
  try {
    if (list.length === 0) window.localStorage.removeItem(LOG_KEY)
    else window.localStorage.setItem(LOG_KEY, JSON.stringify(list.slice(-LOG_KEPT)))
  } catch {
    // Storage full or blocked (private mode): the reading simply is not kept.
  }
  listeners.forEach(l => l())
}

/** Append a reading, stamped with the current date and time. */
function addReading(reading: Omit<Reading, 't'>) {
  writeLog([...readLog(), { ...reading, t: Date.now() }])
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const getServerLog = () => EMPTY

const STATE_SHORT: Record<State, string> = { asleep: 'Asleep', awake: 'Awake, calm', panting: 'Panting' }
const LEVEL_PILL: Record<RiskLevel, { tone: 'green' | 'amber' | 'red'; text: string }> = {
  none: { tone: 'green', text: 'Normal' },
  low: { tone: 'green', text: 'Recheck' },
  moderate: { tone: 'amber', text: 'Call vet soon' },
  high: { tone: 'red', text: 'Call vet today' },
  critical: { tone: 'red', text: 'Emergency' },
}

function formatWhen(t: number): string {
  return new Date(t).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

/* -------------------------------------------------------------- component */

type CounterPhase = 'idle' | 'ready' | 'count' | 'done'

export default function Calculator() {
  const [rate, setRate] = useState('')
  const [state, setState] = useState<State>('asleep')
  const [age, setAge] = useState<Age>('adult')
  const [heart, setHeart] = useState<YesNo>('no')
  const [effort, setEffort] = useState<Effort[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(false)

  const [phase, setPhase] = useState<CounterPhase>('idle')
  const [secondsLeft, setSecondsLeft] = useState(COUNT_SECONDS)
  const [taps, setTaps] = useState(0)
  const startRef = useRef(0)
  const tapsRef = useRef(0)
  const phaseRef = useRef<CounterPhase>('idle')

  const log = useSyncExternalStore(subscribe, readLog, getServerLog)

  const reset = () => {
    setSubmitted(false)
    setSaved(false)
  }
  const running = phase === 'ready' || phase === 'count'

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000
      let next: CounterPhase
      let left: number
      if (elapsed < READY_SECONDS) {
        next = 'ready'
        left = Math.ceil(READY_SECONDS - elapsed)
      } else if (elapsed < READY_SECONDS + COUNT_SECONDS) {
        next = 'count'
        left = Math.ceil(READY_SECONDS + COUNT_SECONDS - elapsed)
      } else {
        next = 'done'
        left = 0
      }
      if (next !== phaseRef.current) {
        phaseRef.current = next
        if (next === 'done') {
          setRate(tapsRef.current > 0 ? String(tapsRef.current * 2) : '')
          setSubmitted(false)
          setSaved(false)
        }
      }
      setPhase(next)
      setSecondsLeft(left)
    }, 100)
    return () => window.clearInterval(id)
  }, [running])

  const startCounter = () => {
    startRef.current = Date.now()
    tapsRef.current = 0
    phaseRef.current = 'ready'
    setTaps(0)
    setSecondsLeft(READY_SECONDS)
    setPhase('ready')
    reset()
  }

  const cancelCounter = () => {
    phaseRef.current = 'idle'
    setPhase('idle')
    setTaps(0)
  }

  const tap = () => {
    if (phaseRef.current !== 'count') return
    tapsRef.current += 1
    setTaps(tapsRef.current)
  }

  // ---- validation and result
  const value = parsePositive(rate)
  let error: string | null = null
  if (value === null) {
    error = 'Count the breaths with the tap counter, or type the breaths per minute.'
  } else if (state !== 'panting' && (value < MIN_RATE || value > MAX_RATE)) {
    error = `Enter a rate between ${MIN_RATE} and ${MAX_RATE} breaths per minute.`
  }

  let verdict: Verdict | null = null
  const rounded = value === null ? 0 : Math.round(value)
  if (submitted && !error) {
    verdict = assess(rounded, state, heart === 'yes', age === 'puppy', effort)
  }

  const saveReading = () => {
    if (!verdict) return
    addReading({ rate: rounded, state, level: verdict.level })
    setSaved(true)
  }

  const clearLog = () => {
    if (window.confirm('Delete all saved breathing readings from this device?')) writeLog([])
  }

  const recent = log.slice(-LOG_SHOWN).reverse()

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the breathing rate →">
        <FieldGrid>
          <Field label="Count with the tap counter" full>
            <div className={`${css.counter} ${running ? css.counterLive : ''}`}>
              <div className={css.counterHead}>
                <div className={css.counterText} aria-live="polite">
                  {phase === 'idle' && (
                    <><strong>Watch your dog&apos;s chest</strong>Press start, then tap the big button once for every breath: one rise and fall of the chest. We count for 30 seconds.</>
                  )}
                  {phase === 'ready' && <><strong>Get ready…</strong>Counting starts in {secondsLeft}.</>}
                  {phase === 'count' && <><strong>Tap once per breath</strong>Keep your eyes on the chest, not the screen.</>}
                  {phase === 'done' && (
                    taps > 0
                      ? <><strong>{taps} breaths in 30 seconds = {taps * 2} per minute</strong>We filled it in below. Check the details, then press the button.</>
                      : <><strong>No breaths tapped</strong>Press start and tap once for every rise and fall of the chest.</>
                  )}
                </div>
                {phase !== 'idle' && (
                  <div className={css.counterNums}>
                    <div className={css.counterNum}>
                      <div className={`${css.counterNumValue} ${phase === 'ready' ? css.counterNumReady : ''}`}>{phase === 'done' ? 0 : secondsLeft}</div>
                      <div className={css.counterNumLabel}>Seconds</div>
                    </div>
                    <div className={css.counterNum}>
                      <div className={css.counterNumValue}>{taps}</div>
                      <div className={css.counterNumLabel}>Breaths</div>
                    </div>
                  </div>
                )}
              </div>
              {running && (
                <button type="button" className={css.tapBtn} onClick={tap} disabled={phase !== 'count'}>
                  {phase === 'ready' ? 'Get ready…' : 'Tap for each breath'}
                  <span className={css.tapSub}>{phase === 'ready' ? 'Watch the chest' : 'One rise and fall = one tap'}</span>
                </button>
              )}
              <div className={css.counterActions}>
                {running ? (
                  <button type="button" className={`${toolStyles.calcBtn} ${toolStyles.calcBtnSecondary}`} style={{ width: 'auto' }} onClick={cancelCounter}>
                    Cancel
                  </button>
                ) : (
                  <button type="button" className={toolStyles.calcBtn} style={{ width: 'auto' }} onClick={startCounter}>
                    {phase === 'done' ? 'Count again' : 'Start 30-second count'}
                  </button>
                )}
              </div>
            </div>
          </Field>

          <Field label="Breaths per minute" htmlFor="br-rate" hint="Filled in by the tap counter, or type your own count.">
            <NumberInput id="br-rate" value={rate} onChange={v => { setRate(v); reset() }} placeholder="e.g. 22" min={1} step={1} />
          </Field>
          <Field label="Has a vet diagnosed heart disease?">
            <Choices
              value={heart}
              onChange={v => { setHeart(v); reset() }}
              options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }]}
            />
          </Field>
          <Field label="What was your dog doing?" full>
            <Choices value={state} onChange={v => { setState(v); reset() }} options={STATES} cols={3} />
          </Field>
          <Field label="Age" full>
            <Choices
              value={age}
              onChange={v => { setAge(v); reset() }}
              options={[
                { value: 'adult', label: 'Adult', description: '1 year or older' },
                { value: 'puppy', label: 'Puppy', description: 'Under 1 year' },
              ]}
            />
          </Field>
          <Field label="Signs of breathing effort" full hint="Tick any you see. Leave blank if none.">
            <Checkboxes values={effort} onChange={v => { setEffort(v); reset() }} options={EFFORTS} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {verdict && (
        <Result title="Your dog's breathing rate">
          <RiskBanner level={verdict.level} title={verdict.title}>
            {verdict.body}
          </RiskBanner>
          {verdict.band !== null && <Scale segments={BANDS} active={verdict.band} />}
          <BigNumber
            value={rounded}
            unit="breaths per minute"
            sub={STATE_SHORT[state].toLowerCase()}
            color={verdict.band !== null ? BANDS[verdict.band].color : undefined}
          />
          <Stats
            items={[
              { label: 'Normal asleep', value: `Under ${age === 'puppy' ? PUPPY_NORMAL_MAX : SLEEP_NORMAL_MAX}`, sub: age === 'puppy' ? 'puppies run higher' : 'often 15–25' },
              { label: 'Normal awake, calm', value: age === 'puppy' ? `Up to ${PUPPY_NORMAL_MAX}` : `15–${AWAKE_NORMAL_MAX}`, sub: 'lying down, not panting' },
              { label: 'Emergency', value: `Over ${EMERGENCY_ABOVE}`, sub: 'at rest, or any effort' },
            ]}
          />
          <Advice>
            <p><strong>What to do now</strong></p>
            <ul>
              {verdict.steps.map(step => <li key={step}>{step}</li>)}
            </ul>
          </Advice>

          {heart === 'yes' && verdict.level !== 'critical' && (
            <Callout>
              <strong>Tracking a dog with heart disease?</strong> Count once a day while your dog is deeply asleep, in the same room and at about the same time, and save each reading below. A rate that creeps up over several days matters more than one odd count. Bring the log to every check-up.
            </Callout>
          )}
          {verdict.level !== 'critical' && (
            <Callout tone="danger">
              <strong>Go to an emergency vet now, whatever the number,</strong> if your dog breathes with effort (belly pushing, nostrils flaring, neck stretched out), breathes with its mouth open while resting in a cool room, or has blue, pale or gray gums.
            </Callout>
          )}

          {state !== 'panting' && (
            <div className={css.saveRow}>
              <button
                type="button"
                className={`${toolStyles.calcBtn} ${toolStyles.calcBtnSecondary}`}
                style={{ width: 'auto' }}
                onClick={saveReading}
                disabled={saved}
              >
                {saved ? 'Saved' : 'Save this reading'}
              </button>
              {saved && <span className={css.savedText}>Saved on this device with today&apos;s date and time.</span>}
            </div>
          )}

          <Callout>
            Want the full picture? Check the <Link href="/tools/dog-heart-rate-checker">heart rate</Link> and the <Link href="/tools/dog-temperature-checker">temperature</Link> too, or try the <Link href="/tools/dog-symptom-checker">symptom checker</Link> if you see other signs.
          </Callout>
          <Disclaimer>
            This tool compares a count with typical ranges for dogs. It is not a diagnosis and cannot tell why a dog is breathing fast. If your vet gave you a personal target, follow theirs. If your dog seems unwell or you are worried, call your vet whatever the number.
          </Disclaimer>
        </Result>
      )}

      {recent.length > 0 && (
        <div className={css.log}>
          <div className={css.logHead}>
            <span className={css.logTitle}>Your saved readings (last {Math.min(LOG_SHOWN, log.length)})</span>
            <button type="button" className={css.linkBtn} onClick={clearLog}>Clear all</button>
          </div>
          <DataTable
            columns={['Date and time', 'Breaths/min', 'While', 'Result']}
            rows={recent.map(r => [
              formatWhen(r.t),
              String(r.rate),
              STATE_SHORT[r.state] ?? r.state,
              <Pill key="pill" tone={LEVEL_PILL[r.level]?.tone ?? 'amber'}>{LEVEL_PILL[r.level]?.text ?? r.level}</Pill>,
            ])}
          />
          <p className={css.logNote}>Readings are stored only in this browser on this device. Nothing is sent to us.</p>
        </div>
      )}
    </>
  )
}
