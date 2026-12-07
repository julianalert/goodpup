'use client'

import { useState, type ReactNode } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Choices, Result, BigNumber, Stats, RiskBanner,
  Advice, Callout, DataTable, Pill, Disclaimer, ErrorText, toolStyles as s,
} from '../_components/ui'
import { toCm, toKg, parsePositive, CM_PER_IN, KG_PER_LB, type LengthUnit, type WeightUnit } from '@/lib/tools-units'

// IATA Live Animals Regulations, container requirement for dogs. Measurements:
// A = tip of the nose to the root of the tail, B = floor to the elbow joint,
// C = width across the shoulders or the widest point, D = standing height from the
// floor to the top of the head or the ear tips.
// Minimum interior: length = A + ½B, width = C × 2, height = D.
const lengthNeeded = (a: number, b: number) => a + b / 2
const widthNeeded = (c: number) => c * 2
const heightNeeded = (d: number) => d

// Snub-nosed (brachycephalic) breeds: many airlines ask for a container about 10%
// larger than the IATA minimum, and some do not carry them in the hold at all.
const BRACHY_FACTOR = 1.1

// Typical interior dimensions (L × W × H, inches) of plastic travel kennels by the
// size numbers most makers use. Real kennels vary by maker: check the maker's chart.
const KENNELS = [
  { size: '100', l: 19, w: 12, h: 12 },
  { size: '200', l: 24, w: 16, h: 15 },
  { size: '300', l: 28, w: 19, h: 19 },
  { size: '400', l: 32, w: 20, h: 22 },
  { size: '500', l: 36, w: 23, h: 25 },
  { size: '700', l: 44, w: 28, h: 30 },
]

type Kennel = (typeof KENNELS)[number]

// In the cabin: under-seat soft carriers are usually limited to about 18 × 11 × 11 in,
// and pet plus carrier to about 15 to 20 lb. Both vary by airline.
const CABIN = { l: 18, w: 11, h: 11 }
const CABIN_LB_LOW = 15
const CABIN_LB_HIGH = 20

// Plausible ranges for each measurement, in inches.
const LIMITS = {
  a: [6, 60],
  b: [1, 30],
  c: [2, 24],
  d: [5, 50],
} as const
const MAX_LB = 350
const EPSILON = 0.05

const CHECKLIST: { group: string; items: { id: string; text: string }[] }[] = [
  {
    group: 'The kennel',
    items: [
      { id: 'rigid', text: 'Rigid kennel held together with metal nuts and bolts, not plastic clips.' },
      { id: 'vents', text: 'Ventilation on at least 3 sides, or all 4 for many international flights.' },
      { id: 'door', text: 'A metal door with a secure latch.' },
      { id: 'wheels', text: 'Wheels removed or disabled.' },
      { id: 'bowls', text: 'Food and water bowls fixed inside, which can be filled from outside without opening the door.' },
      { id: 'bedding', text: 'Absorbent bedding on the floor.' },
      { id: 'labels', text: '"Live Animal" and "This way up" labels on the kennel.' },
      { id: 'details', text: 'Your name, phone number and destination address attached to the kennel.' },
    ],
  },
  {
    group: 'Your dog',
    items: [
      { id: 'training', text: 'Crate training started weeks before the flight, so the kennel feels safe.' },
      { id: 'meal', text: 'A light meal about 4 hours before the flight, and water up to check-in.' },
      { id: 'walk', text: 'A long walk and a potty break just before you check in.' },
      { id: 'sedation', text: 'No sedation unless your vet advises it. Sedatives can cause breathing and balance problems in flight.' },
      { id: 'papers', text: 'Health certificate and vaccine records, if your airline or destination asks for them.' },
      { id: 'heat', text: 'Checked the airline\'s summer heat (and winter cold) rules for every airport on the route.' },
    ],
  },
]
const CHECKLIST_TOTAL = CHECKLIST.reduce((n, g) => n + g.items.length, 0)

export default function Calculator() {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [c, setC] = useState('')
  const [d, setD] = useState('')
  const [unit, setUnit] = useState<LengthUnit>('in')
  const [snub, setSnub] = useState<'no' | 'yes'>('no')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [submitted, setSubmitted] = useState(false)
  const [done, setDone] = useState<string[]>([])

  const reset = () => setSubmitted(false)

  const toIn = (v: string) => {
    const n = parsePositive(v)
    return n === null ? null : toCm(n, unit) / CM_PER_IN
  }
  const aIn = toIn(a)
  const bIn = toIn(b)
  const cIn = toIn(c)
  const dIn = toIn(d)
  const w = weight.trim() === '' ? null : parsePositive(weight)
  const lb = w === null ? null : toKg(w, weightUnit) / KG_PER_LB

  // Show a length in the user's unit with the other unit in brackets.
  const fmt = (inches: number) => unit === 'in'
    ? `${+inches.toFixed(1)} in (${Math.round(inches * CM_PER_IN)} cm)`
    : `${Math.round(inches * CM_PER_IN)} cm (${+inches.toFixed(1)} in)`
  const fmtShort = (inches: number) => unit === 'in' ? `${+inches.toFixed(1)}` : `${Math.round(inches * CM_PER_IN)}`
  const unitLabel = unit === 'in' ? 'in' : 'cm'
  const bound = (inches: number) => unit === 'in' ? `${inches} in` : `${Math.round(inches * CM_PER_IN)} cm`

  let error: string | null = null
  if (submitted) {
    const out = (v: number, [lo, hi]: readonly [number, number]) => v < lo || v > hi
    if (aIn === null || bIn === null || cIn === null || dIn === null) error = 'Enter all four measurements, A to D.'
    else if (out(aIn, LIMITS.a)) error = `A (nose to root of tail) should be between ${bound(LIMITS.a[0])} and ${bound(LIMITS.a[1])}. Check the unit.`
    else if (out(bIn, LIMITS.b)) error = `B (floor to elbow) should be between ${bound(LIMITS.b[0])} and ${bound(LIMITS.b[1])}. Check the unit.`
    else if (out(cIn, LIMITS.c)) error = `C (width across the shoulders) should be between ${bound(LIMITS.c[0])} and ${bound(LIMITS.c[1])}. Check the unit.`
    else if (out(dIn, LIMITS.d)) error = `D (standing height) should be between ${bound(LIMITS.d[0])} and ${bound(LIMITS.d[1])}. Check the unit.`
    else if (bIn >= dIn) error = 'B (floor to elbow) should be less than D (floor to top of head). Check the two measurements.'
    else if (cIn >= aIn) error = 'C (shoulder width) should be less than A (body length). Check the two measurements.'
    else if (weight.trim() !== '' && (lb === null || lb > MAX_LB)) error = 'Enter a weight in the right unit, or leave it blank.'
  }

  let body: ReactNode = null
  if (submitted && !error && aIn !== null && bIn !== null && cIn !== null && dIn !== null) {
    const factor = snub === 'yes' ? BRACHY_FACTOR : 1
    const need = {
      l: lengthNeeded(aIn, bIn) * factor,
      w: widthNeeded(cIn) * factor,
      h: heightNeeded(dIn) * factor,
    }
    const fits = (k: Kennel) => ({
      l: k.l >= need.l - EPSILON,
      w: k.w >= need.w - EPSILON,
      h: k.h >= need.h - EPSILON,
    })
    const pick = KENNELS.find(k => { const f = fits(k); return f.l && f.w && f.h }) ?? null

    // Which measurement sets the size: the one that needs the biggest kennel on its own.
    const firstFit = (dim: 'l' | 'w' | 'h') => {
      const i = KENNELS.findIndex(k => fits(k)[dim])
      return i === -1 ? KENNELS.length : i
    }
    const dimIndex = { l: firstFit('l'), w: firstFit('w'), h: firstFit('h') }
    const maxIndex = Math.max(dimIndex.l, dimIndex.w, dimIndex.h)
    const dimNames = { l: 'length', w: 'width', h: 'height' } as const
    const dimMore = { l: 'longer', w: 'wider', h: 'taller' } as const
    const limitingKeys = (['l', 'w', 'h'] as const).filter(k => dimIndex[k] === maxIndex)
    const limiting = limitingKeys.map(k => dimNames[k])
    const othersSmaller = (['l', 'w', 'h'] as const).some(k => dimIndex[k] < maxIndex)

    const cabinSizeOk = need.l <= CABIN.l && need.w <= CABIN.w && need.h <= CABIN.h
    const cabinWeight = lb === null ? 'unknown' : lb <= CABIN_LB_LOW ? 'ok' : lb <= CABIN_LB_HIGH ? 'borderline' : 'over'

    let cabin: { tone: 'info' | 'warn'; title: string; text: string }
    if (!cabinSizeOk || cabinWeight === 'over') {
      cabin = {
        tone: 'warn',
        title: 'Probably too big for the cabin.',
        text: !cabinSizeOk
          ? `Under-seat carriers are usually limited to about ${CABIN.l} × ${CABIN.w} × ${CABIN.h} in, and your dog needs more room than that. Plan for the hold or cargo, unless your airline allows larger carriers.`
          : `Most airlines cap pet plus carrier at about ${CABIN_LB_LOW} to ${CABIN_LB_HIGH} lb. Plan for the hold or cargo.`,
      }
    } else if (cabinWeight === 'borderline') {
      cabin = {
        tone: 'warn',
        title: 'The cabin is borderline.',
        text: `Your dog fits a typical under-seat carrier, but most airlines cap pet plus carrier at about ${CABIN_LB_LOW} to ${CABIN_LB_HIGH} lb. Only airlines with the higher limit, and a light carrier, will work.`,
      }
    } else {
      cabin = {
        tone: 'info',
        title: 'The cabin may be an option.',
        text: `Your dog fits a typical under-seat carrier of about ${CABIN.l} × ${CABIN.w} × ${CABIN.h} in. Most airlines also cap pet plus carrier at about ${CABIN_LB_LOW} to ${CABIN_LB_HIGH} lb${cabinWeight === 'unknown' ? ', so weigh your dog in its carrier' : ''}. Cabin pet spaces are limited, so book early.`,
      }
    }

    body = (
      <>
        {snub === 'yes' && (
          <RiskBanner level="moderate" title="Snub-nosed breed: check your airline first">
            Many airlines ask for a kennel about 10% larger for these breeds, and some will not carry them in the hold at all, especially in warm weather. The sizes below include the extra 10%.
          </RiskBanner>
        )}

        {pick ? (
          <BigNumber
            value={pick.size}
            unit="size kennel (typical)"
            sub={`Typical interior ${unit === 'in' ? `${pick.l} × ${pick.w} × ${pick.h} in` : `${Math.round(pick.l * CM_PER_IN)} × ${Math.round(pick.w * CM_PER_IN)} × ${Math.round(pick.h * CM_PER_IN)} cm`}`}
          />
        ) : (
          <RiskBanner level="moderate" title="Bigger than a typical 700 kennel">
            Your dog needs more room than the largest standard plastic kennels. Look at giant kennels or a custom-built crate that meets IATA rules, and ask your airline&apos;s cargo team before you buy.
          </RiskBanner>
        )}

        <Stats
          items={[
            { label: 'Min. length', value: fmt(need.l), sub: `A + ½B${factor > 1 ? ', +10%' : ''}` },
            { label: 'Min. width', value: fmt(need.w), sub: `C × 2${factor > 1 ? ', +10%' : ''}` },
            { label: 'Min. height', value: fmt(need.h), sub: `D${factor > 1 ? ', +10%' : ''}` },
          ]}
        />

        {pick && othersSmaller && (
          <Callout>
            The {limiting.join(' and ')} {limiting.length > 1 ? 'decide' : 'decides'} the size here. A kennel that is a little {limitingKeys.map(k => dimMore[k]).join(' and ')} inside than typical could let you drop a size: compare the maker&apos;s inside measurements with the minimums above.
          </Callout>
        )}

        <DataTable
          columns={['Kennel', `Typical interior (${unitLabel})`, 'Fits your dog?']}
          activeRow={pick ? KENNELS.indexOf(pick) : undefined}
          rows={KENNELS.map(k => {
            const f = fits(k)
            const short = [!f.l && 'too short', !f.w && 'too narrow', !f.h && 'too low'].filter(Boolean).join(', ')
            return [
              k.size,
              `${fmtShort(k.l)} × ${fmtShort(k.w)} × ${fmtShort(k.h)}`,
              short ? <Pill tone="red">{short.charAt(0).toUpperCase() + short.slice(1)}</Pill> : <Pill tone="green">Yes</Pill>,
            ]
          })}
        />

        <Callout tone={cabin.tone}>
          <strong>{cabin.title}</strong> {cabin.text}
        </Callout>

        <Advice>
          <p><strong>Flight-day checklist</strong> · {done.length} of {CHECKLIST_TOTAL} ready</p>
          {CHECKLIST.map(group => (
            <div key={group.group} style={{ marginTop: 10 }}>
              <p style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{group.group}</p>
              <div className={s.checklist}>
                {group.items.map(item => {
                  const checked = done.includes(item.id)
                  return (
                    <label key={item.id} className={`${s.checklistItem} ${checked ? s.checklistItemDone : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setDone(checked ? done.filter(x => x !== item.id) : [...done, item.id])}
                      />
                      <span>{item.text}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </Advice>

        <Disclaimer>
          This is the IATA minimum. Each airline sets its own rules on top of it, and many want a few inches of space above the head or ears. Kennel sizes are typical interior dimensions and vary by maker. Check with your airline before you buy or book.
        </Disclaimer>
      </>
    )
  }

  const field = (id: string, label: string, hint: string, value: string, set: (v: string) => void, placeholder: string) => (
    <Field label={label} htmlFor={id} hint={hint}>
      <NumberWithUnit
        id={id}
        value={value}
        onChange={v => { set(v); reset() }}
        unit={unit}
        units={['in', 'cm'] as const}
        onUnitChange={u => { setUnit(u); reset() }}
        placeholder={placeholder}
        unitLabel="Length unit"
      />
    </Field>
  )

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Find the kennel size →">
        <FieldGrid>
          {field('air-a', 'A: Length', 'Tip of the nose to the root of the tail.', a, setA, unit === 'in' ? 'e.g. 24' : 'e.g. 61')}
          {field('air-b', 'B: Elbow height', 'Floor to the elbow joint of the front leg.', b, setB, unit === 'in' ? 'e.g. 11' : 'e.g. 28')}
          {field('air-c', 'C: Width', 'Across the shoulders, or the widest point of the body.', c, setC, unit === 'in' ? 'e.g. 8' : 'e.g. 20')}
          {field('air-d', 'D: Standing height', 'Floor to the top of the head, or the ear tips if they stand up.', d, setD, unit === 'in' ? 'e.g. 22' : 'e.g. 56')}
          <Field label="Snub-nosed breed?">
            <Choices
              value={snub}
              onChange={v => { setSnub(v); reset() }}
              options={[
                { value: 'no', label: 'No' },
                { value: 'yes', label: 'Yes', description: 'Pug, bulldog, boxer and similar' },
              ]}
            />
          </Field>
          <Field label="Weight (optional)" htmlFor="air-weight" hint="Used for the in-cabin check.">
            <NumberWithUnit
              id="air-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'lb' ? 'e.g. 30' : 'e.g. 14'}
              unitLabel="Weight unit"
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {body && <Result title="Your dog's travel kennel">{body}</Result>}
    </>
  )
}
