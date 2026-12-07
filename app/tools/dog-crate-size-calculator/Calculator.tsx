'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Choices, Result, BigNumber, Stats, RiskBanner,
  Advice, Callout, DataTable, Disclaimer, ErrorText,
} from '../_components/ui'
import {
  toCm, toKg, parsePositive, formatLength, CM_PER_IN, KG_PER_LB, type LengthUnit, type WeightUnit,
} from '@/lib/tools-units'

// Room to add to the dog's length (nose to base of tail) and standing height: about
// 4 in (10 cm) each way, so the dog can stand, turn around and lie flat. This is the
// rule of thumb used on US crate makers' size guides; it is not a formal standard.
const EXTRA_IN = 4
const EXTRA_CM = 10

// Typical interior of US wire crates by nominal size, in inches (L × W × H), with the
// rough weight ranges printed on typical size charts. Real crates vary by maker, so the
// maker's own size chart always wins.
const CRATES = [
  { size: 18, l: 18, w: 12, h: 14, maxLb: 12, weight: 'Up to about 12 lb' },
  { size: 22, l: 22, w: 13, h: 16, maxLb: 20, weight: 'About 12–20 lb' },
  { size: 24, l: 24, w: 18, h: 19, maxLb: 30, weight: 'About 20–30 lb' },
  { size: 30, l: 30, w: 19, h: 21, maxLb: 40, weight: 'About 30–40 lb' },
  { size: 36, l: 36, w: 23, h: 25, maxLb: 70, weight: 'About 40–70 lb' },
  { size: 42, l: 42, w: 28, h: 30, maxLb: 90, weight: 'About 70–90 lb' },
  { size: 48, l: 48, w: 30, h: 33, maxLb: 110, weight: 'About 90–110 lb' },
  { size: 54, l: 54, w: 35, h: 45, maxLb: Infinity, weight: '110 lb and up' },
]

type Crate = (typeof CRATES)[number]
type Stage = 'adult' | 'puppy'

// Plausible ranges for the measurements, in inches and pounds.
const MIN_IN = 4
const MAX_IN = 80
const MAX_LB = 350

const EPSILON = 0.05

const linkStyle = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' } as const

function dims(c: Crate, unit: LengthUnit): string {
  if (unit === 'in') return `${c.l} × ${c.w} × ${c.h} in`
  const cm = (n: number) => Math.round(n * CM_PER_IN)
  return `${cm(c.l)} × ${cm(c.w)} × ${cm(c.h)} cm`
}

/** Largest dog (length × height) a crate suits, after taking off the extra room. */
function fitsUpTo(c: Crate, unit: LengthUnit): string {
  if (unit === 'in') return `${c.l - EXTRA_IN} × ${c.h - EXTRA_IN} in`
  const cm = (n: number) => Math.round(n * CM_PER_IN - EXTRA_CM)
  return `${cm(c.l)} × ${cm(c.h)} cm`
}

export default function Calculator() {
  const [length, setLength] = useState('')
  const [height, setHeight] = useState('')
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>('in')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [stage, setStage] = useState<Stage>('adult')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const l = parsePositive(length)
  const h = parsePositive(height)
  const w = weight.trim() === '' ? null : parsePositive(weight)
  const lIn = l === null ? null : toCm(l, lengthUnit) / CM_PER_IN
  const hIn = h === null ? null : toCm(h, lengthUnit) / CM_PER_IN
  const lb = w === null ? null : toKg(w, weightUnit) / KG_PER_LB

  let error: string | null = null
  if (submitted) {
    if (lIn === null || hIn === null) error = 'Enter your dog\'s length and height.'
    else if (lIn < MIN_IN || lIn > MAX_IN || hIn < MIN_IN || hIn > MAX_IN) {
      error = lengthUnit === 'in'
        ? `Length and height should each be between ${MIN_IN} and ${MAX_IN} inches. Check the unit.`
        : `Length and height should each be between ${Math.round(MIN_IN * CM_PER_IN)} and ${Math.round(MAX_IN * CM_PER_IN)} cm. Check the unit.`
    } else if (weight.trim() !== '' && (lb === null || lb > MAX_LB)) {
      error = 'Enter a weight in the right unit, or leave it blank.'
    }
  }

  let result: null | {
    needLenCm: number
    needHtCm: number
    byMeasure: Crate | null
    byWeight: Crate | null
    pick: Crate | null
  } = null

  if (submitted && !error && l !== null && h !== null) {
    const extra = lengthUnit === 'in' ? EXTRA_IN : EXTRA_CM
    const needLenCm = toCm(l + extra, lengthUnit)
    const needHtCm = toCm(h + extra, lengthUnit)
    const needLenIn = needLenCm / CM_PER_IN
    const needHtIn = needHtCm / CM_PER_IN
    const byMeasure = CRATES.find(c => c.l >= needLenIn - EPSILON && c.h >= needHtIn - EPSILON) ?? null
    const byWeight = lb === null ? null : CRATES.find(c => lb <= c.maxLb) ?? null
    // A puppy's crate is bought for the adult: take the larger of today's fit and the adult weight guide.
    let pick = byMeasure
    if (stage === 'puppy' && byMeasure && byWeight && byWeight.size > byMeasure.size) pick = byWeight
    result = { needLenCm, needHtCm, byMeasure, byWeight, pick }
  }

  const fmt = (cm: number) => formatLength(cm, lengthUnit)

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Find the crate size →">
        <FieldGrid>
          <Field label="Length" htmlFor="crate-length" hint="Tip of the nose to the base of the tail, not the tip of the tail.">
            <NumberWithUnit
              id="crate-length"
              value={length}
              onChange={v => { setLength(v); reset() }}
              unit={lengthUnit}
              units={['in', 'cm'] as const}
              onUnitChange={u => { setLengthUnit(u); reset() }}
              placeholder={lengthUnit === 'in' ? 'e.g. 26' : 'e.g. 66'}
              unitLabel="Length unit"
            />
          </Field>
          <Field label="Height" htmlFor="crate-height" hint="Standing, from the floor to the top of the head, or the ear tips if they stand up.">
            <NumberWithUnit
              id="crate-height"
              value={height}
              onChange={v => { setHeight(v); reset() }}
              unit={lengthUnit}
              units={['in', 'cm'] as const}
              onUnitChange={u => { setLengthUnit(u); reset() }}
              placeholder={lengthUnit === 'in' ? 'e.g. 22' : 'e.g. 56'}
              unitLabel="Length unit"
            />
          </Field>
          <Field label="Puppy or adult?" full>
            <Choices
              value={stage}
              onChange={v => { setStage(v); reset() }}
              options={[
                { value: 'adult', label: 'Adult dog', description: 'Fully grown' },
                { value: 'puppy', label: 'Puppy', description: 'Still growing' },
              ]}
            />
          </Field>
          <Field
            label={stage === 'puppy' ? 'Expected adult weight (optional)' : 'Weight (optional)'}
            htmlFor="crate-weight"
            full
            hint={stage === 'puppy'
              ? <>Not sure? Estimate it with the <Link href="/dog-size-calculator" style={linkStyle}>puppy size calculator</Link>.</>
              : 'Used to cross-check against the weight chart.'}
          >
            <NumberWithUnit
              id="crate-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'lb' ? 'e.g. 45' : 'e.g. 20'}
              unitLabel="Weight unit"
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Your dog's crate size">
          {result.pick ? (
            <BigNumber
              value={`${result.pick.size}"`}
              unit="crate"
              sub={`Typical interior ${dims(result.pick, lengthUnit)}`}
            />
          ) : (
            <RiskBanner level="moderate" title="Bigger than standard crates">
              Your dog needs an inside space of at least {fmt(result.needLenCm)} long and {fmt(result.needHtCm)} tall, more than a typical 54&quot; crate. Look for giant-breed crates or a custom-built one, and compare the maker&apos;s inside measurements, not the name on the box.
            </RiskBanner>
          )}

          <Stats
            items={[
              { label: 'Inside length', value: fmt(result.needLenCm), sub: stage === 'puppy' ? 'at least, for now' : 'at least' },
              { label: 'Inside height', value: fmt(result.needHtCm), sub: stage === 'puppy' ? 'at least, for now' : 'at least' },
              ...(result.byWeight
                ? [{ label: stage === 'puppy' ? 'Adult weight guide' : 'Weight guide', value: `${result.byWeight.size}"`, sub: result.byWeight.weight }]
                : []),
            ]}
          />

          {stage === 'adult' && result.byMeasure && result.byWeight && result.byWeight.size !== result.byMeasure.size && (
            <Callout>
              {result.byWeight.size > result.byMeasure.size
                ? <>The weight chart points to a bigger {result.byWeight.size}&quot; crate. Body shapes vary, so trust the measurements, then check your dog can lie flat on its side with its legs stretched out. If it cannot, go up a size.</>
                : <>The weight chart points to a smaller {result.byWeight.size}&quot; crate, but your dog&apos;s length or height needs the {result.byMeasure.size}&quot;. Long or tall dogs outgrow weight charts, so go with the measurements.</>}
            </Callout>
          )}

          {stage === 'puppy' && result.pick && (
            <Callout tone="warn">
              <strong>Buy for the adult, divide for now.</strong>{' '}
              {result.byWeight
                ? <>The {result.pick.size}&quot; crate should fit your puppy as an adult. </>
                : <>This size fits your puppy today, and it will outgrow it. Estimate the adult size with the <Link href="/dog-size-calculator" style={linkStyle}>puppy size calculator</Link> and use the weight guide in the table. </>}
              Use a divider panel so the space is about {fmt(result.needLenCm)} long for now, and move it back every couple of weeks as your puppy grows. Too much room lets a puppy use one end as a bathroom.
            </Callout>
          )}

          <DataTable
            columns={['Crate', 'Typical interior (L × W × H)', 'Fits a dog up to (length × height)', 'Weight guide']}
            rows={CRATES.map(c => [`${c.size}"`, dims(c, lengthUnit), fitsUpTo(c, lengthUnit), c.weight])}
            activeRow={result.pick ? CRATES.indexOf(result.pick) : undefined}
          />

          <Advice>
            <p><strong>Check the fit once it arrives</strong></p>
            <ul>
              <li>Your dog can stand up without ducking its head or touching the roof with its ears.</li>
              <li>It can turn around easily in one movement.</li>
              <li>It can lie flat on its side with its legs stretched out.</li>
              <li>There is not so much spare room that one end could become a bathroom spot.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Crate size names are approximate, and the inside space varies by maker and by style. Plastic and soft crates of the same size are often smaller inside than wire ones. Always compare these numbers with the maker&apos;s size chart before you buy.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
