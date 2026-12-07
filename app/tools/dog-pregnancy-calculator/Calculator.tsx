'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, TextInput, Choices, Result, BigNumber, Stats, RiskBanner,
  Scale, Advice, Callout, DataTable, Pill, Disclaimer, ErrorText,
} from '../_components/ui'
import { addDays, formatDate, parseDateInput } from '@/lib/tools-units'

// Gestation length, Merck Veterinary Manual (canine pregnancy and parturition):
// 63 ± 1 days from ovulation and 65 ± 1 days from the LH surge. Counted from a
// mating date the range is much wider, about 58 to 68 days, because sperm survive
// several days and a mating can happen days before ovulation.
const FROM_OVULATION = { min: 62, likely: 63, max: 64 }
const FROM_LH = { min: 64, likely: 65, max: 66 }
const FROM_MATING = { min: 58, likely: 63, max: 68 }
// Ovulation usually follows the LH surge by about 2 days (Merck).
const LH_TO_OVULATION = 2
// Estrus, the phase in which she accepts the male, can last up to about 21 days (Merck).
const MAX_MATING_SPAN = 21
// Sanity limits on the date entered.
const MAX_DAYS_AGO = 120
const MAX_DAYS_AHEAD = 365
// Rectal temperature that usually signals labor within 24 hours (Merck).
const LABOR_TEMP = '99°F (37.2°C)'

type Mode = 'mating' | 'ovulation' | 'lh'

const MODES: { value: Mode; label: string; description: string }[] = [
  { value: 'mating', label: 'Mating date', description: 'The date or dates she was mated' },
  { value: 'ovulation', label: 'Ovulation date', description: 'Estimated by your vet from progesterone tests' },
  { value: 'lh', label: 'LH surge date', description: 'The day an LH blood test turned positive' },
]

const linkStyle = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' } as const

// Pregnancy milestones in days from day 0 (ovulation, or the first mating).
// end: null means the milestone stays relevant until the puppies arrive.
type Milestone = { when: string; start: number; end: number | null; title: string; body: ReactNode }

const MILESTONES: Milestone[] = [
  {
    when: 'Days 18–21',
    start: 18,
    end: 21,
    title: 'Implantation',
    body: 'The embryos attach to the wall of the uterus. You will not see any change yet. Ask your vet before giving any new medicine, flea product or vaccine.',
  },
  {
    when: 'From day 25',
    start: 25,
    end: null,
    title: 'Ultrasound can confirm',
    body: 'A scan can show the pregnancy and the heartbeats. It is a poor way to count puppies, so do not rely on it for the number.',
  },
  {
    when: 'From day 25–30',
    start: 25,
    end: null,
    title: 'Relaxin blood test',
    body: 'A blood test for the pregnancy hormone relaxin. An early negative result can be wrong, so your vet may repeat it a week later.',
  },
  {
    when: 'Days 28–35',
    start: 28,
    end: 35,
    title: 'Vet palpation',
    body: 'Your vet may be able to feel the small swellings in the uterus through the belly. After this window they are harder to feel. Do not press on her belly yourself.',
  },
  {
    when: 'From week 5–6',
    start: 35,
    end: null,
    title: 'Increase her food gradually',
    body: 'Move her slowly onto a puppy or growth food and raise the amount week by week, up to about 1.5 times her usual intake by the end. Smaller, more frequent meals are easier for her.',
  },
  {
    when: 'From day 45',
    start: 45,
    end: null,
    title: 'X-ray to count puppies',
    body: 'The skeletons now show on X-ray, so your vet can count the puppies. Knowing the number tells you when she has finished giving birth.',
  },
  {
    when: 'Around day 55',
    start: 55,
    end: null,
    title: 'Set up the whelping box',
    body: 'Put it in a quiet, warm room away from traffic and let her sleep in it, so it feels like her own space before labor starts.',
  },
  {
    when: 'From day 57',
    start: 57,
    end: null,
    title: 'Take her temperature twice a day',
    body: `Use a rectal thermometer morning and evening. A drop below about ${LABOR_TEMP} usually means labor within 24 hours.`,
  },
]

const STAGES = [
  { label: 'Weeks 1–3', color: '#4A9B6F' },
  { label: 'Weeks 4–6', color: '#1A6B4A' },
  { label: 'Weeks 7–9', color: '#C4850A' },
  { label: 'Due window', color: '#B84034' },
  { label: 'Past due', color: '#7A1F17' },
]

function todayAtMidnight(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/** Whole days from a to b (b - a), safe across daylight-saving changes. */
function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

function shortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function inDays(n: number): string {
  if (n === 1) return 'Tomorrow'
  return `In ${n} days`
}

type Computed = {
  day0: Date
  windowStart: Date
  windowEnd: Date
  likely: Date
  windowStartDay: number
  windowEndDay: number
  rangeText: string
  refLabel: string
  span: number
}

function compute(mode: Mode, first: Date, last: Date | null): Computed {
  if (mode === 'ovulation') {
    return {
      day0: first,
      windowStart: addDays(first, FROM_OVULATION.min),
      windowEnd: addDays(first, FROM_OVULATION.max),
      likely: addDays(first, FROM_OVULATION.likely),
      windowStartDay: FROM_OVULATION.min,
      windowEndDay: FROM_OVULATION.max,
      rangeText: `${FROM_OVULATION.min}–${FROM_OVULATION.max} days after ovulation`,
      refLabel: 'ovulation',
      span: 0,
    }
  }
  if (mode === 'lh') {
    const day0 = addDays(first, LH_TO_OVULATION)
    return {
      day0,
      windowStart: addDays(first, FROM_LH.min),
      windowEnd: addDays(first, FROM_LH.max),
      likely: addDays(first, FROM_LH.likely),
      windowStartDay: FROM_LH.min - LH_TO_OVULATION,
      windowEndDay: FROM_LH.max - LH_TO_OVULATION,
      rangeText: `${FROM_LH.min}–${FROM_LH.max} days after the LH surge`,
      refLabel: 'ovulation, 2 days after the LH surge',
      span: 0,
    }
  }
  const end = last ?? first
  const span = daysBetween(first, end)
  return {
    day0: first,
    windowStart: addDays(first, FROM_MATING.min),
    windowEnd: addDays(end, FROM_MATING.max),
    // With several matings, the most likely date is 63 days after the middle one.
    likely: addDays(first, FROM_MATING.likely + Math.floor(span / 2)),
    windowStartDay: FROM_MATING.min,
    windowEndDay: FROM_MATING.max + span,
    rangeText: span > 0
      ? `${FROM_MATING.min} days after the first mating to ${FROM_MATING.max} after the last`
      : `${FROM_MATING.min}–${FROM_MATING.max} days after mating`,
    refLabel: span > 0 ? 'the first mating' : 'the mating',
    span,
  }
}

export default function Calculator() {
  const [mode, setMode] = useState<Mode>('mating')
  const [firstDate, setFirstDate] = useState('')
  const [lastDate, setLastDate] = useState('')
  const [today, setToday] = useState<Date | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const first = parseDateInput(firstDate)
  const last = mode === 'mating' && lastDate.trim() !== '' ? parseDateInput(lastDate) : null

  let error: string | null = null
  if (submitted && today) {
    if (!first) {
      error = mode === 'mating'
        ? 'Enter the date of the first mating.'
        : mode === 'ovulation' ? 'Enter the ovulation date.' : 'Enter the date of the LH surge.'
    } else if (mode === 'mating' && lastDate.trim() !== '' && !last) {
      error = 'The last mating date is not a valid date.'
    } else if (last && daysBetween(first, last) < 0) {
      error = 'The last mating cannot be before the first one.'
    } else if (last && daysBetween(first, last) > MAX_MATING_SPAN) {
      error = `The matings are more than ${MAX_MATING_SPAN} days apart. Check the dates, or enter the dates of the matings in her most recent heat.`
    } else if (daysBetween(first, today) > MAX_DAYS_AGO) {
      error = 'That date is more than 4 months ago, longer than any dog pregnancy. Enter the date for the current pregnancy.'
    } else if (daysBetween(today, first) > MAX_DAYS_AHEAD) {
      error = 'That date is more than a year away. Check the year.'
    }
  }

  const result = submitted && today && first && !error ? compute(mode, first, last) : null

  let body: ReactNode = null
  if (result && today) {
    const dayNow = daysBetween(result.day0, today)
    const week = Math.floor(dayNow / 7) + 1
    const toLikely = daysBetween(today, result.likely)
    const beforeStart = daysBetween(today, result.windowStart) > 0
    const pastDue = daysBetween(result.windowEnd, today) > 0
    const inWindow = !beforeStart && !pastDue

    let stage = -1
    if (dayNow >= 0) {
      if (pastDue) stage = 4
      else if (inWindow) stage = 3
      else if (dayNow < 21) stage = 0
      else if (dayNow < 42) stage = 1
      else stage = 2
    }

    const rows = [
      ...MILESTONES.map(m => {
        const start = addDays(result.day0, m.start)
        const end = addDays(result.day0, m.end ?? result.windowEndDay)
        return { when: m.when, start, end, open: m.end === null, title: m.title, body: m.body }
      }),
      {
        when: `Day ${result.windowStartDay}–${result.windowEndDay}`,
        start: result.windowStart,
        end: result.windowEnd,
        open: false,
        title: 'Puppies due',
        body: `Most likely around ${shortDate(result.likely)}. Labor can start on any day of the window.`,
      },
    ].map(r => {
      const untilStart = daysBetween(today, r.start)
      const sinceEnd = daysBetween(r.end, today)
      const status = untilStart > 0 ? 'upcoming' : sinceEnd > 0 ? 'passed' : 'now'
      return { ...r, untilStart, status }
    })

    const nowRows = rows.map((r, i) => (r.status === 'now' ? i : -1)).filter(i => i >= 0)
    const activeRow = nowRows.length > 0 ? nowRows[nowRows.length - 1] : rows.findIndex(r => r.status === 'upcoming')

    body = (
      <>
        <BigNumber
          value={formatDate(result.likely)}
          sub={`Most likely due date · window ${shortDate(result.windowStart)} to ${shortDate(result.windowEnd)}`}
        />
        {stage >= 0 && <Scale segments={STAGES} active={stage} />}

        {dayNow < 0 && (
          <Callout>
            <strong>This date is {-dayNow} {dayNow === -1 ? 'day' : 'days'} from now.</strong> The dates below show what to expect if she conceives then.
          </Callout>
        )}
        {inWindow && (
          <RiskBanner level="moderate" title="Puppies could arrive any day now">
            Check her rectal temperature morning and evening and keep the whelping box ready. A drop below about {LABOR_TEMP} usually means labor within 24 hours.
          </RiskBanner>
        )}
        {pastDue && (
          <RiskBanner level="high" title="Past the latest due date">
            If she has not given birth yet, call your vet today. A pregnancy that runs past the window needs a check, and sometimes an X-ray or ultrasound to see how the puppies are doing.
          </RiskBanner>
        )}

        <Stats
          items={[
            { label: 'Due window', value: `${shortDate(result.windowStart)} – ${shortDate(result.windowEnd)}`, sub: result.rangeText },
            dayNow >= 0
              ? { label: 'Today', value: `Day ${dayNow} · Week ${week}`, sub: `counted from ${result.refLabel}` }
              : { label: 'Today', value: 'Not started', sub: `day 0 is ${shortDate(result.day0)}` },
            toLikely >= 0
              ? { label: 'Countdown', value: toLikely === 0 ? 'Today' : `${toLikely} day${toLikely === 1 ? '' : 's'}`, sub: 'to the most likely date' }
              : { label: 'Most likely date', value: `${-toLikely} day${toLikely === -1 ? '' : 's'} ago`, sub: shortDate(result.likely) },
          ]}
        />

        <DataTable
          columns={['When', 'Dates', 'What happens', 'Status']}
          activeRow={activeRow >= 0 ? activeRow : undefined}
          rows={rows.map(r => [
            r.when,
            r.open ? `From ${shortDate(r.start)}` : `${shortDate(r.start)} – ${shortDate(r.end)}`,
            <span key="what"><strong>{r.title}.</strong> {r.body}</span>,
            r.status === 'now'
              ? <Pill tone="amber">Now</Pill>
              : r.status === 'passed'
                ? <Pill tone="green">Passed</Pill>
                : <Pill>{inDays(r.untilStart)}</Pill>,
          ])}
        />
        {result.span > 0 && (
          <Callout>
            Days are counted from the first mating. If she conceived from a later one, the scan, test and X-ray dates can slip by a few days.
          </Callout>
        )}

        <Advice>
          <p><strong>Call your vet straight away if, once labor starts:</strong></p>
          <ul>
            <li>She strains hard for 30 minutes and no puppy comes.</li>
            <li>More than 2 to 4 hours pass between puppies and you know more are inside.</li>
            <li>You see green or black discharge before the first puppy is born.</li>
            <li>She is still pregnant after {shortDate(result.windowEnd)}, the end of the due window.</li>
            <li>She seems weak, shaky, in obvious pain or very distressed.</li>
          </ul>
          <p>
            Not sure if a reading is normal? Check it with the{' '}
            <Link href="/tools/dog-temperature-checker" style={linkStyle}>dog temperature checker</Link>.
          </p>
        </Advice>
        <Disclaimer>
          Every pregnancy runs a little differently, and dates from a mating are less precise than dates from progesterone or LH testing. Use these dates to plan, and let your vet confirm the pregnancy and guide the birth.
        </Disclaimer>
      </>
    )
  }

  return (
    <>
      <CalcForm
        onSubmit={() => { setToday(todayAtMidnight()); setSubmitted(true) }}
        submitLabel="Calculate the due date →"
      >
        <FieldGrid>
          <Field label="What date do you know?" full>
            <Choices value={mode} onChange={v => { setMode(v); reset() }} options={MODES} cols={3} />
          </Field>
          {mode === 'mating' && (
            <>
              <Field label="First mating" htmlFor="preg-first">
                <TextInput id="preg-first" type="date" value={firstDate} onChange={v => { setFirstDate(v); reset() }} />
              </Field>
              <Field label="Last mating (optional)" htmlFor="preg-last" hint="Add it if she was mated more than once. It widens the window.">
                <TextInput id="preg-last" type="date" value={lastDate} onChange={v => { setLastDate(v); reset() }} />
              </Field>
            </>
          )}
          {mode === 'ovulation' && (
            <Field label="Ovulation date" htmlFor="preg-first" full hint="The day your vet estimated she ovulated from her progesterone results.">
              <TextInput id="preg-first" type="date" value={firstDate} onChange={v => { setFirstDate(v); reset() }} />
            </Field>
          )}
          {mode === 'lh' && (
            <Field label="LH surge date" htmlFor="preg-first" full hint="The day the LH test came back positive. Ovulation usually follows about 2 days later.">
              <TextInput id="preg-first" type="date" value={firstDate} onChange={v => { setFirstDate(v); reset() }} />
            </Field>
          )}
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {body && <Result title="Your dog's pregnancy timeline">{body}</Result>}
    </>
  )
}
