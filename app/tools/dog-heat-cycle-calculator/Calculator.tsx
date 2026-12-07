'use client'

import { useState, type ReactNode } from 'react'
import {
  CalcForm, FieldGrid, Field, TextInput, NumberInput, Choices, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, DataTable, Disclaimer, ErrorText, toolStyles as s,
  type RiskLevel,
} from '../_components/ui'
import { addDays, formatDate, parseDateInput, parsePositive } from '@/lib/tools-units'

// Phase lengths, Merck Veterinary Manual (estrous cycle of the bitch):
// proestrus about 9 days (range 3 to 17), estrus about 9 days (range 3 to 21),
// diestrus about 60 days, anestrus for the rest of the cycle.
const PROESTRUS_DAYS = 9
const ESTRUS_DAYS = 9
const DIESTRUS_DAYS = 60
// Ovulation usually comes about 2 days into estrus, which gives a rough fertile
// window of days 9 to 14 counted from the first day of bleeding (day 1). It varies
// widely: some dogs ovulate as early as day 5 or as late as day 25 (Merck).
const FERTILE_FROM_DAY = 9
const FERTILE_TO_DAY = 14
// Pyometra is most common 4 to 8 weeks after a heat ends (Merck).
const PYOMETRA_FROM_DAYS = 4 * 7
const PYOMETRA_TO_DAYS = 8 * 7
// Keep her away from intact males for about 3 weeks from the first day of bleeding.
const KEEP_AWAY_DAYS = 21
// Vets usually wait about 2 to 3 months after a heat before spaying.
const SPAY_FROM_DAYS = 61
const SPAY_TO_DAYS = 91
// Gap between heats in months: typical defaults by adult size, editable 4 to 18.
const MIN_INTERVAL = 4
const MAX_INTERVAL = 18
const DAYS_PER_MONTH = 30.44
// Oldest "last heat" date we accept.
const MAX_DAYS_AGO = 730

type Size = 'small' | 'medium' | 'large' | 'giant'

const SIZES: Record<Size, { label: string; description: string; months: number }> = {
  small: { label: 'Small', description: 'Up to 20 lb (9 kg)', months: 6 },
  medium: { label: 'Medium', description: '21–50 lb (10–23 kg)', months: 7 },
  large: { label: 'Large', description: '51–100 lb (23–45 kg)', months: 7 },
  giant: { label: 'Giant', description: 'Over 100 lb (45 kg)', months: 12 },
}

const PHASES: { name: string; plain: string; color: string; level: RiskLevel }[] = [
  { name: 'Proestrus', plain: 'Bleeding and swelling', color: '#B84034', level: 'moderate' },
  { name: 'Estrus', plain: 'Accepts males', color: '#C4850A', level: 'high' },
  { name: 'Diestrus', plain: 'After the heat', color: '#4A9B6F', level: 'low' },
  { name: 'Anestrus', plain: 'Resting', color: '#1A6B4A', level: 'none' },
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

function monthYear(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function range(a: Date, b: Date): string {
  return `${shortDate(a)} – ${shortDate(b)}`
}

/** Date of cycle day n (day 1 is the first day of bleeding). */
function cycleDay(start: Date, n: number): Date {
  return addDays(start, n - 1)
}

function heatDates(start: Date) {
  const estrusStart = PROESTRUS_DAYS + 1
  const heatEnd = PROESTRUS_DAYS + ESTRUS_DAYS
  return {
    start,
    proestrus: [start, cycleDay(start, PROESTRUS_DAYS)] as const,
    estrus: [cycleDay(start, estrusStart), cycleDay(start, heatEnd)] as const,
    fertile: [cycleDay(start, FERTILE_FROM_DAY), cycleDay(start, FERTILE_TO_DAY)] as const,
    heatEnd: cycleDay(start, heatEnd),
    keepAwayUntil: cycleDay(start, KEEP_AWAY_DAYS),
    pyometra: [addDays(cycleDay(start, heatEnd), PYOMETRA_FROM_DAYS), addDays(cycleDay(start, heatEnd), PYOMETRA_TO_DAYS)] as const,
    spay: [addDays(cycleDay(start, heatEnd), SPAY_FROM_DAYS), addDays(cycleDay(start, heatEnd), SPAY_TO_DAYS)] as const,
  }
}

function phaseIndex(day: number): number {
  if (day <= PROESTRUS_DAYS) return 0
  if (day <= PROESTRUS_DAYS + ESTRUS_DAYS) return 1
  if (day <= PROESTRUS_DAYS + ESTRUS_DAYS + DIESTRUS_DAYS) return 2
  return 3
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

function untilText(days: number): string {
  if (days <= 0) return 'Now'
  if (days === 1) return 'Tomorrow'
  if (days < 21) return `In ${plural(days, 'day')}`
  if (days < 75) return `In about ${plural(Math.round(days / 7), 'week')}`
  return `In about ${plural(Math.round(days / DAYS_PER_MONTH), 'month')}`
}

export default function Calculator() {
  const [lastHeat, setLastHeat] = useState('')
  const [size, setSize] = useState<Size>('medium')
  const [intervalMonths, setIntervalMonths] = useState(String(SIZES.medium.months))
  const [age, setAge] = useState('')
  const [today, setToday] = useState<Date | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [done, setDone] = useState<string[]>([])

  const reset = () => setSubmitted(false)

  const start = parseDateInput(lastHeat)
  const months = parsePositive(intervalMonths)
  const ageYears = age.trim() === '' ? null : parsePositive(age)

  let error: string | null = null
  if (submitted && today) {
    if (!start) error = 'Enter the first day of her last heat.'
    else if (daysBetween(today, start) > 0) error = 'The first day of her last heat cannot be in the future.'
    else if (daysBetween(start, today) > MAX_DAYS_AGO) error = 'That heat was more than 2 years ago. Enter the start of her most recent heat.'
    else if (months === null || months < MIN_INTERVAL || months > MAX_INTERVAL) error = `Enter the months between heats, from ${MIN_INTERVAL} to ${MAX_INTERVAL}.`
    else if (age.trim() !== '' && (ageYears === null || ageYears < 0.25 || ageYears > 25)) error = 'Enter her age in years (for example 2 or 1.5), or leave it blank.'
  }

  let body: ReactNode = null
  if (submitted && today && start && months !== null && !error) {
    const intervalDays = Math.round(months * DAYS_PER_MONTH)
    const since = daysBetween(start, today)
    const cyclesSince = Math.floor(since / intervalDays)
    const current = heatDates(addDays(start, cyclesSince * intervalDays))
    const day = since - cyclesSince * intervalDays + 1
    const phase = phaseIndex(day)
    const inHeat = phase <= 1
    const fertileNow = day >= FERTILE_FROM_DAY && day <= FERTILE_TO_DAY

    const upcoming = [1, 2, 3].map(k => heatDates(addDays(current.start, k * intervalDays)))
    const next = upcoming[0]
    const daysToNext = daysBetween(today, next.start)

    // The heat the care list and fertile window refer to: this one while it lasts, else the next.
    const focus = inHeat ? current : next
    const fertileFocus = day <= FERTILE_TO_DAY ? current : next
    const pyo = daysBetween(current.pyometra[1], today) > 0 ? next.pyometra : current.pyometra
    const inPyoWindow = daysBetween(current.pyometra[0], today) >= 0 && daysBetween(today, current.pyometra[1]) >= 0
    const spayNow = daysBetween(current.spay[0], today) >= 0

    let banner: { level: RiskLevel; title: string; text: string }
    if (phase === 0) {
      banner = {
        level: fertileNow ? 'high' : 'moderate',
        title: fertileNow ? 'In heat and possibly fertile now' : 'In heat: the bleeding phase',
        text: `She attracts males but usually will not accept them yet. That changes within days, and some dogs are fertile early. Keep her away from intact males until at least ${shortDate(current.keepAwayUntil)}.`,
      }
    } else if (phase === 1) {
      banner = {
        level: fertileNow ? 'high' : 'moderate',
        title: fertileNow ? 'In heat: her most likely fertile days' : 'In heat: she may accept males',
        text: `Discharge often turns lighter or straw-colored now, which makes many owners think the heat is over. It is not. This is when most dogs can get pregnant. Keep her away from intact males until at least ${shortDate(current.keepAwayUntil)}.`,
      }
    } else if (phase === 2) {
      banner = inPyoWindow
        ? {
            level: 'moderate',
            title: 'Out of heat: watch closely for pyometra',
            text: 'She is in the 4 to 8 weeks after her heat, when womb infections are most common. Heavy drinking, discharge, tiredness or vomiting mean a vet visit the same day.',
          }
        : {
            level: 'low',
            title: 'Out of heat: the phase after the heat',
            text: 'Her hormones stay high for about two months whether or not she is pregnant, so some dogs nest, guard toys or even make milk. Mention it to your vet if it lasts or bothers her.',
          }
    } else {
      banner = {
        level: 'none',
        title: 'Between heats: the resting phase',
        text: `Her reproductive system is quiet. Her next heat is expected around ${monthYear(next.start)}.`,
      }
    }

    const care = [
      { id: 'males', text: `Keep her away from intact males for about 3 weeks, until ${shortDate(focus.keepAwayUntil)}.` },
      { id: 'leash', text: 'Walk her on a leash only, even if her recall is good, and stay with her in the yard. Males can jump or dig under fences.' },
      { id: 'parks', text: 'Skip dog parks, daycare and group classes until the heat is over.' },
      { id: 'bedding', text: 'Cover her bed and the couch with washable blankets, or use heat pants indoors.' },
      { id: 'quiet', text: 'Walk at quieter times and places to avoid attention from loose males.' },
      { id: 'log', text: 'Write down the first day of bleeding so the next prediction is more accurate.' },
    ]

    const rows: ReactNode[][] = []
    if (inHeat) {
      rows.push([
        <span key="h">Current heat<br /><small>began {shortDate(current.start)}</small></span>,
        range(...current.proestrus),
        range(...current.estrus),
        range(...current.fertile),
      ])
    }
    upcoming.forEach((h, i) => {
      rows.push([
        <span key="h">{i === 0 ? 'Next heat' : i === 1 ? 'Second' : 'Third'}<br /><small>around {monthYear(h.start)}</small></span>,
        range(...h.proestrus),
        range(...h.estrus),
        range(...h.fertile),
      ])
    })

    const ageNote = ageYears === null
      ? null
      : ageYears < 0.5
        ? 'That is young for a first heat. Small breeds can start around 6 months, but if you are not sure it was a heat, ask your vet.'
        : ageYears < 2
          ? 'Cycles are often irregular for the first year or two. Log each heat and update the gap between heats for a better prediction.'
          : ageYears >= 8
            ? 'Dogs do not go through menopause. She will keep coming into heat for life, although heats may come further apart and be harder to spot. Pyometra becomes more common with age.'
            : null

    body = (
      <>
        <BigNumber value={PHASES[phase].name} unit={PHASES[phase].plain.toLowerCase()} sub={`Day ${day} of her cycle`} color={PHASES[phase].color} />
        <Scale segments={PHASES.map(p => ({ label: p.name, color: p.color }))} active={phase} />
        <RiskBanner level={banner.level} title={banner.title}>{banner.text}</RiskBanner>

        {cyclesSince > 0 && (
          <Callout tone="warn">
            On a {months}-month cycle she has probably had {plural(cyclesSince, 'heat')} since {monthYear(start)}, so these dates are counted from that predicted heat. Enter the start of her most recent heat for a better estimate.
          </Callout>
        )}

        <Stats
          items={inHeat
            ? [
                { label: 'This heat began', value: shortDate(current.start), sub: `day ${day} today` },
                { label: 'Rough fertile days', value: range(...fertileFocus.fertile), sub: fertileFocus === current ? 'this heat' : 'next heat' },
                { label: 'Next heat', value: shortDate(next.start), sub: untilText(daysToNext).toLowerCase() },
              ]
            : [
                { label: 'Next heat', value: shortDate(next.start), sub: untilText(daysToNext).toLowerCase() },
                { label: 'Rough fertile days', value: range(...next.fertile), sub: 'next heat' },
                { label: 'Heat after that', value: shortDate(upcoming[1].start), sub: `${months} months later` },
              ]}
        />

        <DataTable
          columns={['Heat', 'Bleeding (proestrus)', 'Accepts males (estrus)', 'Rough fertile days']}
          rows={rows}
          activeRow={inHeat ? 0 : undefined}
        />
        <Callout>
          The fertile days are a rough average. Some dogs ovulate as early as day 5 or as late as day 25 of the heat. If you plan to breed, progesterone tests from your vet are the only reliable way to time it, and if you do not, treat the whole heat as risky.
        </Callout>

        <Advice>
          <p><strong>Care checklist for {focus === current ? 'this heat' : `her next heat (from about ${shortDate(next.start)})`}</strong></p>
          <div className={s.checklist}>
            {care.map(item => {
              const checked = done.includes(item.id)
              return (
                <label key={item.id} className={`${s.checklistItem} ${checked ? s.checklistItemDone : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => setDone(checked ? done.filter(d => d !== item.id) : [...done, item.id])}
                  />
                  <span>{item.text}</span>
                </label>
              )
            })}
          </div>
        </Advice>

        <Callout tone="danger">
          <strong>Watch for pyometra from {shortDate(pyo[0])} to {shortDate(pyo[1])}.</strong> This womb infection usually shows up 4 to 8 weeks after a heat and can be fatal. Drinking or peeing a lot, discharge from the vulva, tiredness, poor appetite or vomiting mean a vet visit the same day. A closed pyometra has no discharge at all and is even more dangerous.
        </Callout>

        <Advice>
          <p>
            <strong>Thinking about spaying?</strong>{' '}
            {spayNow
              ? `Vets usually wait about 2 to 3 months after a heat, so now is a good time to ask, before her next heat around ${shortDate(next.start)}.`
              : `Vets usually wait about 2 to 3 months after a heat. For this cycle that means around ${shortDate(current.spay[0])} to ${shortDate(current.spay[1])}, before her next heat around ${shortDate(next.start)}.`}
          </p>
          {ageNote && <p>{ageNote}</p>}
        </Advice>

        <Disclaimer>
          Every dog&apos;s cycle is different, and the first few are often irregular. These dates are estimates from average phase lengths, counted from {formatDate(start)}. They are not a way to prevent or plan a pregnancy.
        </Disclaimer>
      </>
    )
  }

  return (
    <>
      <CalcForm onSubmit={() => { setToday(todayAtMidnight()); setSubmitted(true) }} submitLabel="Predict her heats →">
        <FieldGrid>
          <Field label="First day of her last heat" htmlFor="heat-start" full hint="The first day you noticed bleeding or a swollen vulva.">
            <TextInput id="heat-start" type="date" value={lastHeat} onChange={v => { setLastHeat(v); reset() }} />
          </Field>
          <Field label="Adult size" full>
            <Choices
              value={size}
              onChange={v => { setSize(v); setIntervalMonths(String(SIZES[v].months)); reset() }}
              options={(Object.keys(SIZES) as Size[]).map(k => ({ value: k, label: SIZES[k].label, description: SIZES[k].description }))}
            />
          </Field>
          <Field label="Months between heats" htmlFor="heat-interval" hint="Filled in for her size. Change it if you know her own pattern.">
            <NumberInput id="heat-interval" value={intervalMonths} onChange={v => { setIntervalMonths(v); reset() }} min={MIN_INTERVAL} max={MAX_INTERVAL} step={0.5} />
          </Field>
          <Field label="Her age in years (optional)" htmlFor="heat-age" hint="Adds advice for young and older dogs.">
            <NumberInput id="heat-age" value={age} onChange={v => { setAge(v); reset() }} placeholder="e.g. 3" min={0} max={25} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {body && <Result title="Your dog's heat cycle">{body}</Result>}
    </>
  )
}
