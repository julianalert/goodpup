'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberInput, Choices, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, DataTable, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { parsePositive } from '@/lib/tools-units'

/* ---------------------------------------------------------------- numbers */
// Typical total sleep per 24 hours (night sleep plus naps and dozing), as commonly given in
// veterinary and AKC owner guidance. There is no formal guideline and dogs vary a lot.
type Age = 'puppyYoung' | 'puppyOlder' | 'adult' | 'senior'
type Size = 'small' | 'medium' | 'large' | 'giant'
type Activity = 'low' | 'moderate' | 'high' | 'working'

const AGES: Record<Age, { label: string; description: string; hours: [number, number] }> = {
  puppyYoung: { label: 'Puppy under 4 months', description: 'Still a baby: sleeps most of the day', hours: [18, 20] },
  puppyOlder: { label: 'Puppy 4–12 months', description: 'Growing fast, awake for longer', hours: [15, 18] },
  adult: { label: 'Adult', description: 'From 1 year until the senior years', hours: [12, 14] },
  senior: { label: 'Senior', description: 'About 7+ for big dogs, 10+ for small', hours: [14, 18] },
}

// Large and giant breeds tend to sleep 1–2 hours more a day. Not applied to young puppies,
// which are already near the top of the scale.
const SIZES: Record<Size, { label: string; description: string; extra: number }> = {
  small: { label: 'Toy or small', description: 'Up to 20 lb (9 kg)', extra: 0 },
  medium: { label: 'Medium', description: '21–50 lb (10–23 kg)', extra: 0 },
  large: { label: 'Large', description: '51–100 lb (23–45 kg)', extra: 1 },
  giant: { label: 'Giant', description: 'Over 100 lb (45 kg)', extra: 2 },
}

// Very active and working dogs may rest a little less at night (one hour off the low end),
// but still need real downtime.
const ACTIVITIES: Record<Activity, { label: string; description: string; lowEndShift: number; nightHours: number }> = {
  low: { label: 'Low', description: 'Short walks, mostly at home', lowEndShift: 0, nightHours: 9 },
  moderate: { label: 'Moderate', description: 'Daily walks and play', lowEndShift: 0, nightHours: 9 },
  high: { label: 'High', description: 'Runs, hikes or dog sports most days', lowEndShift: 0, nightHours: 9 },
  working: { label: 'Working', description: 'Herding, farm, service or detection work', lowEndShift: -1, nightHours: 8 },
}

// Nobody sleeps more than this in a day; keeps size adjustments realistic.
const MAX_HOURS = 20
// Puppies: a nap after every 1–2 hours awake (younger puppies at the short end).
const AWAKE_WINDOW: Record<'puppyYoung' | 'puppyOlder', string> = { puppyYoung: 'about an hour', puppyOlder: '1–2 hours' }

type Comparison = { index: number; level: RiskLevel; title: string; body: string }

const COMPARE_SEGMENTS: { label: string; level: RiskLevel }[] = [
  { label: 'Much less', level: 'high' },
  { label: 'A bit less', level: 'moderate' },
  { label: 'Normal', level: 'none' },
  { label: 'A bit more', level: 'moderate' },
  { label: 'Much more', level: 'high' },
]

function compare(hours: number, lo: number, hi: number, puppy: boolean): Comparison {
  if (hours < lo - 2) {
    return {
      index: 0,
      level: 'high',
      title: 'Much less sleep than expected',
      body: puppy
        ? 'Most puppies who sleep this little are overtired, and overtired puppies bite, chase and whine more. Build in naps using the sample day below. If your puppy truly cannot settle, mention it to your vet.'
        : 'Your dog may not be getting enough rest, or may be woken often. Look at the signs below, give it a quiet spot for daytime naps and mention it to your vet if it seems restless or cannot settle.',
    }
  }
  if (hours < lo) {
    return {
      index: 1,
      level: 'moderate',
      title: 'A little under the usual range',
      body: 'This can be fine, especially for active dogs, as long as your dog is calm and settles easily. If it is cranky, mouthy or wound up, more daytime rest will help.',
    }
  }
  if (hours <= hi) {
    return {
      index: 2,
      level: 'none',
      title: 'Right in the normal range',
      body: 'Your dog\'s sleep matches what is typical for its age, size and activity. Keep the routine going.',
    }
  }
  if (hours <= hi + 2) {
    return {
      index: 3,
      level: 'moderate',
      title: 'A bit more than usual',
      body: 'Often harmless: a quiet day, hot weather or not much to do. If it comes with other changes, such as eating less, drinking more or moving stiffly, ask your vet.',
    }
  }
  return {
    index: 4,
    level: 'high',
    title: 'Much more sleep than expected',
    body: 'Sleeping far more than usual can point to illness, pain, a thyroid problem or simply too little to do. If it is new or came on quickly, book a vet visit.',
  }
}

/** A sample puppy day built around naps after every 1–2 hours awake. */
const SAMPLE_DAY: Record<'puppyYoung' | 'puppyOlder', [string, string][]> = {
  puppyYoung: [
    ['7:00 am', 'Wake up, potty break, breakfast'],
    ['7:30 am', 'Play and a 3-minute training game'],
    ['8:00 am', 'Nap in the crate or pen (about 2 h)'],
    ['10:00 am', 'Potty break, play, explore the yard'],
    ['11:00 am', 'Nap (about 2 h)'],
    ['1:00 pm', 'Potty break, lunch, gentle play'],
    ['2:00 pm', 'Nap (about 2 h)'],
    ['4:00 pm', 'Potty break, short outing carried in your arms'],
    ['5:00 pm', 'Nap (about 1.5 h)'],
    ['6:30 pm', 'Potty break, dinner, calm family time'],
    ['7:30 pm', 'Nap (about 1.5 h)'],
    ['9:00 pm', 'Last play session, potty break'],
    ['10:00 pm', 'Bedtime, with 1–3 potty breaks overnight'],
  ],
  puppyOlder: [
    ['7:00 am', 'Wake up, potty break, breakfast'],
    ['7:30 am', 'Walk and a short training session'],
    ['9:00 am', 'Nap (about 2 h)'],
    ['11:00 am', 'Potty break, play, a chew or puzzle feeder'],
    ['12:30 pm', 'Nap (about 2 h)'],
    ['2:30 pm', 'Walk or outing, then a potty break'],
    ['4:00 pm', 'Nap (about 1.5 h)'],
    ['5:30 pm', 'Dinner, training, family time'],
    ['7:30 pm', 'Nap or quiet chew time (about 1 h)'],
    ['8:30 pm', 'Play, last potty break'],
    ['10:00 pm', 'Bedtime'],
  ],
}

function hoursLabel(lo: number, hi: number): string {
  return lo === hi ? `${lo}` : `${lo}–${hi}`
}

export default function Calculator() {
  const [age, setAge] = useState<Age>('adult')
  const [size, setSize] = useState<Size>('medium')
  const [activity, setActivity] = useState<Activity>('moderate')
  const [current, setCurrent] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const blank = current.trim() === ''
  const hours = blank ? null : parsePositive(current)
  const valid = blank || (hours !== null && hours <= 24)

  let result: null | { lo: number; hi: number; night: number; napLo: number; napHi: number; comparison: Comparison | null } = null
  if (submitted && valid) {
    const [baseLo, baseHi] = AGES[age].hours
    const extra = age === 'puppyYoung' ? 0 : SIZES[size].extra
    const act = ACTIVITIES[activity]
    const lo = Math.min(MAX_HOURS - 1, baseLo + extra + act.lowEndShift)
    const hi = Math.min(MAX_HOURS, baseHi + extra)
    result = {
      lo,
      hi,
      night: act.nightHours,
      napLo: Math.max(0, lo - act.nightHours),
      napHi: Math.max(0, hi - act.nightHours),
      comparison: hours !== null ? compare(hours, lo, hi, age === 'puppyYoung' || age === 'puppyOlder') : null,
    }
  }

  const puppy = age === 'puppyYoung' || age === 'puppyOlder' ? age : null

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Calculate sleep needs →">
        <FieldGrid>
          <Field label="Age" full>
            <Choices
              value={age}
              onChange={v => { setAge(v); reset() }}
              options={(Object.keys(AGES) as Age[]).map(k => ({ value: k, label: AGES[k].label, description: AGES[k].description }))}
            />
          </Field>
          <Field label="Adult size" full>
            <Choices
              value={size}
              onChange={v => { setSize(v); reset() }}
              options={(Object.keys(SIZES) as Size[]).map(k => ({ value: k, label: SIZES[k].label, description: SIZES[k].description }))}
            />
          </Field>
          <Field label="Activity level" full>
            <Choices
              value={activity}
              onChange={v => { setActivity(v); reset() }}
              options={(Object.keys(ACTIVITIES) as Activity[]).map(k => ({ value: k, label: ACTIVITIES[k].label, description: ACTIVITIES[k].description }))}
            />
          </Field>
          <Field
            label="Hours your dog sleeps a day (optional)"
            htmlFor="sleep-current"
            full
            hint="Count naps and dozing, not just the night. Leave blank to skip the comparison."
          >
            <NumberInput id="sleep-current" value={current} onChange={v => { setCurrent(v); reset() }} placeholder="e.g. 13" min={0} max={24} step={0.5} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && <ErrorText>Enter the hours your dog sleeps a day as a number up to 24, or leave it blank.</ErrorText>}

      {result && (
        <Result title="How much your dog should sleep">
          <BigNumber
            value={hoursLabel(result.lo, result.hi)}
            unit="hours a day"
            sub={`${AGES[age].label} · ${SIZES[size].label} size · ${ACTIVITIES[activity].label} activity`}
          />
          <Stats
            items={[
              { label: 'At night', value: `about ${result.night} h`, sub: puppy === 'puppyYoung' ? 'with 1–3 potty breaks' : 'in a few long stretches' },
              { label: 'Naps and rest by day', value: `${hoursLabel(result.napLo, result.napHi)} h`, sub: puppy ? 'in several naps' : 'dozing counts' },
              ...(hours !== null ? [{ label: 'Your dog now', value: `${hours} h`, sub: 'a day' }] : []),
            ]}
          />

          {result.comparison && (
            <>
              <div style={{ marginTop: 14 }}>
                <RiskBanner level={result.comparison.level} title={result.comparison.title}>
                  {result.comparison.body}
                </RiskBanner>
              </div>
              <Scale
                segments={COMPARE_SEGMENTS.map(s => ({ label: s.label, color: RISK_COLOR[s.level] }))}
                active={result.comparison.index}
              />
            </>
          )}

          {puppy && (
            <>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', margin: '16px 0 0' }}>
                A sample day: a nap after {AWAKE_WINDOW[puppy]} awake
              </p>
              <DataTable columns={['Time', 'What happens']} rows={SAMPLE_DAY[puppy]} />
              <Callout tone="warn">
                <strong>Overtired puppies bite more.</strong> Like toddlers, puppies do not wind down when they get tired. They get wired: more biting, zoomies and grabbing at clothes. If your puppy turns into a land shark after an hour of play, it usually needs a nap, not more play. A crate or pen in a quiet room helps it switch off.
              </Callout>
            </>
          )}

          {activity === 'working' && (
            <Callout>
              Working dogs may sleep a little less at night, but they still need real downtime: a quiet, off-duty rest spot after work where nobody asks anything of them.
            </Callout>
          )}
          {activity === 'low' && (
            <Callout>
              Dogs with little to do often sleep at the top of the range, or beyond it, out of boredom. Sniffing walks, puzzle feeders and short training games make for better, deeper rest.
            </Callout>
          )}

          <Advice>
            <p><strong>Signs your dog is not getting enough sleep</strong></p>
            <ul>
              <li>Cranky, snappy or mouthier than usual</li>
              <li>Cannot settle: paces, whines or gets up again and again</li>
              <li>Over the top in the evening, with zoomies and wild play</li>
              <li>Forgets cues it knows well, or learns slowly</li>
            </ul>
            <p><strong>When a change in sleep needs a vet</strong></p>
            <ul>
              <li>Your dog suddenly sleeps much more, is hard to wake or seems dull when awake.</li>
              <li>A senior dog is restless at night, pacing or panting: this can mean pain or canine cognitive decline, and both can be treated.</li>
              <li>A flat-faced dog, such as a Pug, Bulldog or French Bulldog, snores loudly with pauses in breathing or sleeps sitting up.</li>
              <li>Night waking to pee or drink is new: this can point to a urinary infection, kidney disease or diabetes.</li>
            </ul>
          </Advice>

          <Disclaimer>
            These are typical ranges, not rules: every dog is different, and how rested your dog seems matters more than the exact number. If your dog&apos;s sleep changes, your vet can look for a cause and tailor the final plan to your dog.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
