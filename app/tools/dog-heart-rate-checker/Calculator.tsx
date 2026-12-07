'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, Choices, Checkboxes, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, toolStyles, type RiskLevel,
} from '../_components/ui'
import { parsePositive } from '@/lib/tools-units'
import css from './Calculator.module.css'

type Size = 'small' | 'medium' | 'large'
type Age = 'puppy' | 'adult' | 'senior'
type State = 'rest' | 'active'
type Mode = 'count' | 'bpm'
type Window = '15' | '30' | '60'
type Rhythm = 'steady' | 'breath' | 'chaotic' | 'unsure'
type Sign = 'collapse' | 'weak' | 'gums' | 'breathing'

// Normal resting heart rates in beats per minute, from the Merck Veterinary
// Manual reference values for dogs. Newborn puppies can reach about 220.
const ADULT_RANGE: Record<Size, { lo: number; hi: number }> = {
  small: { lo: 100, hi: 140 },
  medium: { lo: 80, hi: 120 },
  large: { lo: 60, hi: 100 },
}
const PUPPY_RANGE = { lo: 120, hi: 160 }

// Asleep, or in very fit dogs, the rate can sit 10–20% below the range
// (Merck Veterinary Manual). We allow the full 20% before calling it slow.
const ASLEEP_FACTOR = 0.8

// Up to 10% above the range at rest is treated as borderline: count again after
// more rest. Beyond that, a fast resting rate means calling the vet today.
const BORDERLINE_FACTOR = 1.1

// Resting rates above these need a vet now. Small-animal emergency triage
// guidance uses about 180 bpm for small dogs and 160 bpm for large dogs; we use
// the stricter 160 for medium dogs. The puppy figure is our conservative choice.
const URGENT_FAST: Record<Size | 'puppy', number> = { small: 180, medium: 160, large: 160, puppy: 200 }

// Very slow: below about 50 bpm (emergency triage guidance), or below 60% of
// the bottom of the normal range for the dog's size. With weakness, fainting or
// collapse this is an emergency.
const VERY_SLOW = 50
const VERY_SLOW_FACTOR = 0.6

// Readings outside this window are almost certainly a counting or typing error.
const MIN_BPM = 20
const MAX_BPM = 350

// The built-in countdown: a short "get ready", then 15 seconds of counting.
const READY_SECONDS = 3
const COUNT_SECONDS = 15

const SIZES: { value: Size; label: string; description: string }[] = [
  { value: 'small', label: 'Toy or small', description: 'Under 20 lb (9 kg)' },
  { value: 'medium', label: 'Medium', description: '20–50 lb (9–23 kg)' },
  { value: 'large', label: 'Large or giant', description: 'Over 50 lb (23 kg)' },
]

const AGES: { value: Age; label: string; description: string }[] = [
  { value: 'puppy', label: 'Puppy', description: 'Under 1 year' },
  { value: 'adult', label: 'Adult', description: '1 year to senior' },
  { value: 'senior', label: 'Senior', description: 'Last quarter of life expectancy' },
]

const STATES: { value: State; label: string; description: string }[] = [
  { value: 'rest', label: 'Asleep or resting calmly', description: 'Lying down for at least 5 minutes' },
  { value: 'active', label: 'Just moved around', description: 'Walked, played, got excited or was handled' },
]

const WINDOWS: Record<Window, { label: string; description: string; mult: number }> = {
  '15': { label: '15 seconds', description: 'We multiply by 4', mult: 4 },
  '30': { label: '30 seconds', description: 'We multiply by 2', mult: 2 },
  '60': { label: '60 seconds', description: 'No math needed', mult: 1 },
}

const RHYTHMS: { value: Rhythm; label: string; description: string }[] = [
  { value: 'steady', label: 'Steady', description: 'Even beats' },
  { value: 'breath', label: 'Speeds up and slows down', description: 'In time with the breathing' },
  { value: 'chaotic', label: 'Chaotic or with pauses', description: 'No pattern, or skipped beats' },
  { value: 'unsure', label: 'Not sure', description: 'Hard to tell' },
]

const SIGNS: { value: Sign; label: string }[] = [
  { value: 'collapse', label: 'Fainted or collapsed, even briefly' },
  { value: 'weak', label: 'Weak, wobbly or unusually tired' },
  { value: 'gums', label: 'Pale, gray or blue gums' },
  { value: 'breathing', label: 'Hard or fast breathing at rest' },
]

const SPEEDS = [
  { label: 'Very slow', color: RISK_COLOR.critical },
  { label: 'Slow', color: RISK_COLOR.moderate },
  { label: 'Normal', color: RISK_COLOR.none },
  { label: 'Fast', color: RISK_COLOR.moderate },
  { label: 'Very fast', color: RISK_COLOR.critical },
]

const LEVELS: RiskLevel[] = ['none', 'low', 'moderate', 'high', 'critical']
const atLeast = (a: RiskLevel, b: RiskLevel): RiskLevel => (LEVELS.indexOf(a) >= LEVELS.indexOf(b) ? a : b)

type Verdict = { speed: number; level: RiskLevel; title: string; body: string; steps: string[] }

function assess(
  bpm: number,
  range: { lo: number; hi: number },
  urgent: number,
  puppy: boolean,
  state: State,
  signs: Sign[],
  rhythm: Rhythm,
): Verdict {
  const { lo, hi } = range
  const resting = state === 'rest'
  const weak = signs.includes('weak')

  let speed: number
  if (bpm < VERY_SLOW || bpm < lo * VERY_SLOW_FACTOR) speed = 0
  else if (bpm < lo * ASLEEP_FACTOR || (!resting && bpm < lo)) speed = 1
  else if (bpm <= hi) speed = 2
  else if (bpm <= urgent) speed = 3
  else speed = 4

  // Red-flag signs override the number.
  if (signs.includes('collapse') || signs.includes('gums') || signs.includes('breathing')) {
    return {
      speed,
      level: 'critical',
      title: 'Emergency: go to a vet now',
      body: 'Fainting, collapse, pale, gray or blue gums, or hard breathing at rest need a vet now, whatever the heart rate. Call your vet or the nearest emergency clinic on the way.',
      steps: [
        'Keep your dog calm, still and cool. Carry a small dog; support a large dog on a blanket.',
        'Do not give any medicine unless a vet tells you to.',
        'Tell the clinic the heart rate you counted and what happened just before.',
      ],
    }
  }

  let v: Omit<Verdict, 'speed'>
  if (speed === 0) {
    v = {
      level: weak ? 'critical' : 'high',
      title: weak ? 'Very slow heart rate with weakness: go to a vet now' : 'Very slow heart rate: call your vet today',
      body: 'A heart rate this low can mean a problem with the electrical system of the heart, or illness elsewhere in the body. A dog that is weak or wobbly with a slow heart may not be getting enough blood to the brain.',
      steps: [
        'Count again after a few minutes, for a full 30 or 60 seconds.',
        weak ? 'Go to your vet or an emergency clinic now and call ahead.' : 'If it is still this slow, call your vet today.',
        'Go now if your dog faints, collapses or its gums look pale or gray.',
      ],
    }
  } else if (speed === 1) {
    v = {
      level: weak ? 'critical' : puppy ? 'high' : 'moderate',
      title: weak
        ? 'Slow heart rate with weakness: go to a vet now'
        : puppy
          ? 'Slow for a puppy: call your vet today'
          : 'Slower than usual: call your vet for advice',
      body: !resting
        ? 'The heart should speed up when a dog moves around, so this is slow for an active dog. Count again once your dog has rested.'
        : puppy
          ? 'Puppies normally have fast hearts. A slow rate in a puppy can come with being cold, low blood sugar or illness.'
          : 'This is below the normal range for your dog\'s size, even allowing for sleep. Some very fit dogs run this low. If your dog is not an athlete, or seems tired, your vet should listen to the heart.',
      steps: [
        'Count again after 10 minutes, for a full 30 or 60 seconds.',
        weak ? 'Go to your vet or an emergency clinic now.' : puppy ? 'If it is still slow, call your vet today and keep your puppy warm.' : 'If it is still slow, call your vet in the next day or two.',
        'Go now if your dog faints, collapses or seems weak.',
      ],
    }
  } else if (speed === 2) {
    const lowEnd = bpm < lo
    v = weak
      ? {
          level: 'high',
          title: 'Normal heart rate, but weakness needs a vet today',
          body: 'The number is in the normal range, but a dog that is weak, wobbly or unusually tired should still be checked the same day.',
          steps: ['Call your vet today and describe what you see.', 'Go now if your dog collapses, faints or breathes with effort.'],
        }
      : {
          level: 'none',
          title: lowEnd ? 'Normal for a sleeping or very fit dog' : 'Normal heart rate',
          body: lowEnd
            ? 'This is just below the usual resting range, which is common while a dog sleeps or in fit, athletic dogs.'
            : `This is within the normal ${resting ? 'resting ' : ''}range for your dog's size and age.`,
          steps: [
            'Write the number down. Knowing your dog\'s normal rate helps you spot a change later.',
            'If your dog seems unwell anyway, call your vet: a normal heart rate does not rule out illness.',
          ],
        }
  } else if (speed === 3) {
    if (!resting) {
      v = {
        level: weak ? 'high' : 'low',
        title: weak ? 'Fast heart rate with weakness: call your vet today' : 'Fast, as expected after activity: count again at rest',
        body: 'Exercise, excitement and being handled all speed the heart up. Only a resting count tells you whether the rate is normal.',
        steps: [
          'Let your dog lie quietly for 10 minutes, or wait until it is asleep, then count again.',
          `If the resting rate is still above ${hi} bpm, call your vet.`,
        ],
      }
    } else if (bpm <= hi * BORDERLINE_FACTOR) {
      v = {
        level: weak ? 'high' : 'low',
        title: weak ? 'Slightly fast with weakness: call your vet today' : 'Slightly fast: count again after more rest',
        body: 'This is just above the usual range. A dog that has not fully settled, is a little anxious or is warm can read this high.',
        steps: [
          'Wait 10 minutes, or until your dog is asleep, and count again for a full 30 seconds.',
          `If it stays above ${hi} bpm at rest, call your vet for advice.`,
        ],
      }
    } else {
      v = {
        level: weak ? 'critical' : 'high',
        title: weak ? 'Fast heart rate with weakness: go to a vet now' : 'Fast at rest: call your vet today',
        body: 'A fast heart at rest can come with pain, fever, dehydration, blood loss, heart disease or stress. Your vet will want to know the number and how your dog seems.',
        steps: [
          'Count again after 10 minutes of rest to confirm.',
          'Check the gums: they should be pink and turn pink again within 2 seconds of a light press.',
          'Take your dog\'s temperature and breathing rate if you can. Your vet will ask.',
          `Go now if it climbs above ${urgent} bpm, or your dog collapses, faints or breathes with effort.`,
        ],
      }
    }
  } else {
    v = !resting
      ? {
          level: weak ? 'critical' : 'moderate',
          title: weak ? 'Very fast heart rate with weakness: go to a vet now' : 'Very fast: let your dog rest and count again in 10 minutes',
          body: 'Hard exercise can push the heart this high for a short time. It should come down quickly with rest.',
          steps: [
            'Let your dog lie down somewhere cool and quiet.',
            `Count again after 10 minutes. If it is still above ${urgent} bpm at rest, go to a vet now.`,
          ],
        }
      : {
          level: 'critical',
          title: 'Very fast at rest: go to a vet now',
          body: `A resting rate above ${urgent} bpm can mean an abnormal heart rhythm, severe pain, shock or heatstroke. Go to your vet or the nearest emergency clinic now and call ahead.`,
          steps: ['Keep your dog calm and cool on the way.', 'Tell the clinic the rate you counted and when.'],
        }
  }

  if (rhythm === 'chaotic') {
    const level = atLeast(v.level, weak ? 'critical' : 'high')
    v = level === v.level
      ? { ...v, steps: [...v.steps, 'You also felt a chaotic rhythm or pauses. Tell your vet: an irregular heartbeat with no pattern needs checking.'] }
      : {
          level,
          title: weak ? 'Irregular rhythm with weakness: go to a vet now' : 'Irregular rhythm: call your vet today',
          body: `The rate itself ${speed === 2 ? 'is in the normal range' : 'is outside the normal range'}, but a rhythm with no pattern, or with pauses, can be a sign of an abnormal heart rhythm. Your vet should listen to the heart, and may want an ECG.`,
          steps: [
            'Count again after 10 minutes of rest, feeling the chest and the pulse in the back leg at the same time if you can.',
            weak ? 'Go to your vet or an emergency clinic now and call ahead.' : 'Call your vet today and describe what you felt.',
            'Go now if your dog faints, collapses or its gums look pale or gray.',
          ],
        }
  }

  return { speed, ...v }
}

function vibrate(ms: number) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms)
}

type TimerPhase = 'idle' | 'ready' | 'count' | 'done'

export default function Calculator() {
  const [mode, setMode] = useState<Mode>('count')
  const [beats, setBeats] = useState('')
  const [win, setWin] = useState<Window>('15')
  const [bpmInput, setBpmInput] = useState('')
  const [size, setSize] = useState<Size | ''>('')
  const [age, setAge] = useState<Age>('adult')
  const [state, setState] = useState<State>('rest')
  const [rhythm, setRhythm] = useState<Rhythm>('unsure')
  const [signs, setSigns] = useState<Sign[]>([])
  const [submitted, setSubmitted] = useState(false)

  const [phase, setPhase] = useState<TimerPhase>('idle')
  const [secondsLeft, setSecondsLeft] = useState(COUNT_SECONDS)
  const startRef = useRef(0)
  const phaseRef = useRef<TimerPhase>('idle')

  const reset = () => setSubmitted(false)
  const running = phase === 'ready' || phase === 'count'

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000
      let next: TimerPhase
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
        if (next === 'count') vibrate(120)
        if (next === 'done') {
          vibrate(300)
          setWin('15')
          setSubmitted(false)
          document.getElementById('hr-beats')?.focus()
        }
      }
      setPhase(next)
      setSecondsLeft(left)
    }, 100)
    return () => window.clearInterval(id)
  }, [running])

  const startTimer = () => {
    startRef.current = Date.now()
    phaseRef.current = 'ready'
    setSecondsLeft(READY_SECONDS)
    setPhase('ready')
    setMode('count')
    reset()
  }

  const stopTimer = () => {
    phaseRef.current = 'idle'
    setPhase('idle')
  }

  // ---- validation and result
  const mult = WINDOWS[win].mult
  const counted = parsePositive(beats)
  const direct = parsePositive(bpmInput)
  const bpm = mode === 'count' ? (counted === null ? null : Math.round(counted) * mult) : direct === null ? null : Math.round(direct)

  let error: string | null = null
  if (bpm === null) {
    error = mode === 'count' ? 'Enter the number of beats you counted.' : 'Enter your dog\'s heart rate in beats per minute.'
  } else if (bpm < MIN_BPM || bpm > MAX_BPM) {
    error = `That works out to ${bpm} beats per minute, which is outside what this tool can check. Count again for a full 30 seconds. If your dog is collapsed or struggling to breathe, go to an emergency vet now.`
  } else if (size === '') {
    error = 'Pick your dog\'s size.'
  }

  let result: null | { bpm: number; range: { lo: number; hi: number }; urgent: number; verdict: Verdict } = null
  if (submitted && !error && bpm !== null && size !== '') {
    const puppy = age === 'puppy'
    const range = puppy ? PUPPY_RANGE : ADULT_RANGE[size]
    const urgent = puppy ? URGENT_FAST.puppy : URGENT_FAST[size]
    result = { bpm, range, urgent, verdict: assess(bpm, range, urgent, puppy, state, signs, rhythm) }
  }

  const sizeLabel = SIZES.find(x => x.value === size)?.label.toLowerCase() ?? ''

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the heart rate →">
        <FieldGrid>
          <Field label="How did you measure?" full>
            <Choices
              value={mode}
              onChange={v => { setMode(v); if (v === 'bpm') stopTimer(); reset() }}
              options={[
                { value: 'count', label: 'I counted beats', description: 'For 15, 30 or 60 seconds' },
                { value: 'bpm', label: 'I know the beats per minute', description: 'From a monitor or your own math' },
              ]}
            />
          </Field>

          {mode === 'count' ? (
            <>
              <Field label="Count with our timer" full>
                <div className={`${css.timer} ${running ? css.timerLive : ''}`} aria-live="polite">
                  <div className={`${css.timerDigits} ${phase === 'ready' ? css.timerDigitsReady : ''}`}>
                    {phase === 'idle' ? COUNT_SECONDS : phase === 'done' ? '0' : secondsLeft}
                  </div>
                  <div className={css.timerText}>
                    {phase === 'idle' && (
                      <><strong>Hand in place, then press start</strong>You get 3 seconds to get ready, then count every beat for 15 seconds.</>
                    )}
                    {phase === 'ready' && <><strong>Get ready…</strong>Counting starts in {secondsLeft}.</>}
                    {phase === 'count' && <><strong>Count every beat now</strong>Keep going until the timer hits zero.</>}
                    {phase === 'done' && <><strong>Stop counting</strong>Type the number of beats below. We set the time to 15 seconds.</>}
                  </div>
                  <div className={css.timerActions}>
                    {running ? (
                      <button type="button" className={`${toolStyles.calcBtn} ${toolStyles.calcBtnSecondary}`} style={{ width: 'auto' }} onClick={stopTimer}>
                        Cancel
                      </button>
                    ) : (
                      <button type="button" className={toolStyles.calcBtn} style={{ width: 'auto' }} onClick={startTimer}>
                        {phase === 'done' ? 'Count again' : 'Start 15-second timer'}
                      </button>
                    )}
                  </div>
                </div>
              </Field>
              <Field label="Beats counted" htmlFor="hr-beats">
                <NumberInput id="hr-beats" value={beats} onChange={v => { setBeats(v); reset() }} placeholder="e.g. 24" min={1} step={1} />
              </Field>
              <Field label="Counted for">
                <Choices
                  value={win}
                  onChange={v => { setWin(v); reset() }}
                  options={(Object.keys(WINDOWS) as Window[]).map(k => ({ value: k, label: WINDOWS[k].label, description: WINDOWS[k].description }))}
                  cols={1}
                />
              </Field>
            </>
          ) : (
            <Field label="Beats per minute" htmlFor="hr-bpm" full>
              <NumberInput id="hr-bpm" value={bpmInput} onChange={v => { setBpmInput(v); reset() }} placeholder="e.g. 96" min={1} step={1} />
            </Field>
          )}

          <Field label="Size" full hint="Puppies are compared with the puppy range whatever their size.">
            <Choices value={size} onChange={v => { setSize(v); reset() }} options={SIZES} cols={3} />
          </Field>
          <Field label="Age" full>
            <Choices value={age} onChange={v => { setAge(v); reset() }} options={AGES} cols={3} />
          </Field>
          <Field label="What was your dog doing?" full>
            <Choices value={state} onChange={v => { setState(v); reset() }} options={STATES} />
          </Field>
          <Field label="How did the rhythm feel?" full>
            <Choices value={rhythm} onChange={v => { setRhythm(v); reset() }} options={RHYTHMS} />
          </Field>
          <Field label="Any of these right now or today?" full hint="Leave blank if none apply.">
            <Checkboxes values={signs} onChange={v => { setSigns(v); reset() }} options={SIGNS} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Your dog's heart rate">
          <RiskBanner level={result.verdict.level} title={result.verdict.title}>
            {result.verdict.body}
          </RiskBanner>
          <Scale segments={SPEEDS} active={result.verdict.speed} />
          <BigNumber
            value={result.bpm}
            unit="beats per minute"
            sub={state === 'rest' ? 'at rest' : 'after activity'}
            color={SPEEDS[result.verdict.speed].color}
          />
          <Stats
            items={[
              {
                label: 'Normal at rest',
                value: `${result.range.lo}–${result.range.hi} bpm`,
                sub: age === 'puppy' ? 'puppies under 1 year' : `${sizeLabel} ${age === 'senior' ? 'seniors' : 'adults'}`,
              },
              { label: 'Asleep can read', value: `${Math.max(VERY_SLOW, Math.round(result.range.lo * ASLEEP_FACTOR))}–${result.range.hi} bpm`, sub: 'up to 20% lower' },
              ...(mode === 'count'
                ? [{ label: 'Your count', value: `${Math.round(counted ?? 0)} × ${mult}`, sub: `beats in ${WINDOWS[win].label}` }]
                : []),
            ]}
          />
          <Advice>
            <p><strong>What to do now</strong></p>
            <ul>
              {result.verdict.steps.map(step => <li key={step}>{step}</li>)}
            </ul>
          </Advice>
          <Callout>
            <strong>A rhythm that speeds up and slows down can be normal.</strong> In many healthy dogs the heart beats faster as they breathe in and slower as they breathe out. This is called sinus arrhythmia and is a sign of a relaxed dog. A rhythm with no pattern at all, or with long pauses, is different and needs a vet check.
          </Callout>
          {result.verdict.level !== 'critical' && (
            <Callout tone="danger">
              <strong>Go to an emergency vet now, whatever the number,</strong> if your dog faints or collapses, has pale, gray or blue gums, or breathes with effort at rest.
            </Callout>
          )}
          <Callout>
            For dogs with heart disease, the <strong>sleeping breathing rate</strong> is the best number to track at home. Count it with our <Link href="/tools/dog-breathing-rate-checker">breathing rate checker</Link>
            {age === 'senior' ? ', and ask your vet to listen for a murmur at the next check-up.' : '.'}
          </Callout>
          <Disclaimer>
            This tool compares one count with typical ranges for healthy dogs. It is not a diagnosis and cannot detect heart disease or an abnormal rhythm. Only a vet with a stethoscope or an ECG can do that. If your dog seems unwell, call your vet whatever the number.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
