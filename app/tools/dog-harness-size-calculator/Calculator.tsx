'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Choices, Result, BigNumber, Stats, RiskBanner,
  Scale, Advice, Callout, DataTable, Disclaimer, ErrorText,
} from '../_components/ui'
import {
  toCm, toKg, parsePositive, formatWeight, CM_PER_IN, KG_PER_LB, type LengthUnit, type WeightUnit,
} from '@/lib/tools-units'

// Generic chest-girth chart built from typical US harness size charts. Every maker
// cuts its harnesses differently, so the maker's own chart always wins, and the best
// fit puts your dog's chest near the middle of a range.
const SIZES = [
  { size: 'XXS', inMin: 10, inMax: 14, cmMin: 25, cmMax: 36, dogs: 'Toy breeds and young puppies', color: '#A8D1BA' },
  { size: 'XS', inMin: 13, inMax: 18, cmMin: 33, cmMax: 46, dogs: 'Very small dogs', color: '#86BF9E' },
  { size: 'S', inMin: 17, inMax: 22, cmMin: 43, cmMax: 56, dogs: 'Small dogs', color: '#66AD83' },
  { size: 'M', inMin: 21, inMax: 28, cmMin: 53, cmMax: 71, dogs: 'Medium dogs', color: '#4A9B6F' },
  { size: 'L', inMin: 27, inMax: 34, cmMin: 69, cmMax: 86, dogs: 'Large dogs', color: '#2F8058' },
  { size: 'XL', inMin: 32, inMax: 40, cmMin: 81, cmMax: 102, dogs: 'Very large dogs', color: '#1A6B4A' },
  { size: 'XXL', inMin: 38, inMax: 46, cmMin: 97, cmMax: 117, dogs: 'Giant breeds', color: '#0F4F36' },
]

type HarnessSize = (typeof SIZES)[number]
type Stage = 'adult' | 'puppy'

// Collar: neck girth plus about 2 in (5 cm), so two flat fingers fit underneath
// (the two-finger rule used by vets and trainers).
const COLLAR_EXTRA_IN = 2
const COLLAR_EXTRA_CM = 5

// Plausible measurement ranges, in inches and pounds.
const CHEST_MIN_IN = 6
const CHEST_MAX_IN = 60
const NECK_MIN_IN = 4
const NECK_MAX_IN = 40
const MAX_LB = 350

const linkStyle = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' } as const

function bounds(s: HarnessSize, unit: LengthUnit): [number, number] {
  return unit === 'in' ? [s.inMin, s.inMax] : [s.cmMin, s.cmMax]
}

function rangeText(s: HarnessSize, unit: LengthUnit): string {
  const [a, b] = bounds(s, unit)
  return `${a}–${b} ${unit}`
}

/** 0 at the bottom of the size's range, 1 at the top. */
function position(s: HarnessSize, value: number, unit: LengthUnit): number {
  const [a, b] = bounds(s, unit)
  return (value - a) / (b - a)
}

export default function Calculator() {
  const [chest, setChest] = useState('')
  const [neck, setNeck] = useState('')
  const [unit, setUnit] = useState<LengthUnit>('in')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [stage, setStage] = useState<Stage>('adult')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const c = parsePositive(chest)
  const n = parsePositive(neck)
  const w = weight.trim() === '' ? null : parsePositive(weight)
  const cIn = c === null ? null : toCm(c, unit) / CM_PER_IN
  const nIn = n === null ? null : toCm(n, unit) / CM_PER_IN
  const lb = w === null ? null : toKg(w, weightUnit) / KG_PER_LB
  const cmOrIn = (inches: number) => (unit === 'in' ? `${inches} in` : `${Math.round(inches * CM_PER_IN)} cm`)

  let error: string | null = null
  if (submitted) {
    if (cIn === null || nIn === null) error = 'Enter both the chest and the neck measurement.'
    else if (cIn < CHEST_MIN_IN || cIn > CHEST_MAX_IN) error = `The chest should be between ${cmOrIn(CHEST_MIN_IN)} and ${cmOrIn(CHEST_MAX_IN)}. Check the unit.`
    else if (nIn < NECK_MIN_IN || nIn > NECK_MAX_IN) error = `The neck should be between ${cmOrIn(NECK_MIN_IN)} and ${cmOrIn(NECK_MAX_IN)}. Check the unit.`
    else if (nIn >= cIn) error = 'The neck should measure less than the chest. Measure the chest at its widest point, just behind the front legs.'
    else if (weight.trim() !== '' && (lb === null || lb > MAX_LB)) error = 'Enter a weight in the right unit, or leave it blank.'
  }

  let result: null | {
    chest: number
    neck: number
    pick: HarnessSize | null
    other: HarnessSize | null
    outside: 'below' | 'above' | null
    edge: 'low' | 'high' | null
    collar: number
  } = null

  if (submitted && !error && c !== null && n !== null) {
    const matches = SIZES.filter(s => {
      const [a, b] = bounds(s, unit)
      return c >= a && c <= b
    })
    let pick: HarnessSize | null = null
    let other: HarnessSize | null = null
    let outside: 'below' | 'above' | null = null
    let edge: 'low' | 'high' | null = null

    if (matches.length === 0) {
      outside = c < bounds(SIZES[0], unit)[0] ? 'below' : 'above'
    } else if (matches.length === 1) {
      pick = matches[0]
      const p = position(pick, c, unit)
      edge = p < 0.15 ? 'low' : p > 0.85 ? 'high' : null
    } else {
      const [small, large] = matches
      // A growing puppy gets the larger size; otherwise the size whose middle is closest.
      const smallFit = Math.abs(position(small, c, unit) - 0.5)
      const largeFit = Math.abs(position(large, c, unit) - 0.5)
      pick = stage === 'puppy' || largeFit <= smallFit ? large : small
      other = pick === large ? small : large
    }

    const collar = n + (unit === 'in' ? COLLAR_EXTRA_IN : COLLAR_EXTRA_CM)
    result = { chest: c, neck: n, pick, other, outside, edge, collar }
  }

  // A value in the user's unit, with the other unit in brackets: "24.5 in (62 cm)"
  const fmt = (v: number) => unit === 'in'
    ? `${+v.toFixed(1)} in (${Math.round(v * CM_PER_IN)} cm)`
    : `${Math.round(v)} cm (${+(v / CM_PER_IN).toFixed(1)} in)`

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Find the harness size →">
        <FieldGrid>
          <Field label="Chest girth" htmlFor="harness-chest" hint="Around the widest part of the ribcage, just behind the front legs.">
            <NumberWithUnit
              id="harness-chest"
              value={chest}
              onChange={v => { setChest(v); reset() }}
              unit={unit}
              units={['in', 'cm'] as const}
              onUnitChange={u => { setUnit(u); reset() }}
              placeholder={unit === 'in' ? 'e.g. 24' : 'e.g. 61'}
              unitLabel="Length unit"
            />
          </Field>
          <Field label="Neck girth" htmlFor="harness-neck" hint="Around the neck where a collar sits.">
            <NumberWithUnit
              id="harness-neck"
              value={neck}
              onChange={v => { setNeck(v); reset() }}
              unit={unit}
              units={['in', 'cm'] as const}
              onUnitChange={u => { setUnit(u); reset() }}
              placeholder={unit === 'in' ? 'e.g. 15' : 'e.g. 38'}
              unitLabel="Length unit"
            />
          </Field>
          <Field label="Weight (optional)" htmlFor="harness-weight" hint="Only used as a cross-check.">
            <NumberWithUnit
              id="harness-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'lb' ? 'e.g. 40' : 'e.g. 18'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label="Still growing?">
            <Choices
              value={stage}
              onChange={v => { setStage(v); reset() }}
              options={[
                { value: 'adult', label: 'Adult' },
                { value: 'puppy', label: 'Puppy' },
              ]}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Your dog's harness size">
          {result.pick ? (
            <>
              <BigNumber
                value={result.pick.size}
                unit="harness"
                sub={`Chest ${fmt(result.chest)} is in the ${result.pick.size} range (${rangeText(result.pick, unit)})`}
              />
              <Scale segments={SIZES.map(s => ({ label: s.size, color: s.color }))} active={SIZES.indexOf(result.pick)} />
            </>
          ) : (
            <RiskBanner level="moderate" title={result.outside === 'below' ? 'Smaller than a standard XXS' : 'Bigger than a standard XXL'}>
              {result.outside === 'below'
                ? `Look for harnesses made for toy breeds or tiny puppies, often sold as XXXS, and check that the maker's chest range includes ${fmt(result.chest)}.`
                : `Look for XXXL or giant-breed harnesses, and check that the maker's chest range includes ${fmt(result.chest)}.`}
            </RiskBanner>
          )}

          <Stats
            items={[
              { label: 'Chest', value: fmt(result.chest), sub: 'widest part of the ribcage' },
              { label: 'Collar length', value: fmt(result.collar), sub: `neck plus ${unit === 'in' ? `${COLLAR_EXTRA_IN} in` : `${COLLAR_EXTRA_CM} cm`}` },
              ...(result.pick ? [{ label: 'Size range', value: rangeText(result.pick, unit), sub: `${result.pick.size} chest girth` }] : []),
            ]}
          />

          {result.pick && result.other && (
            <Callout tone="warn">
              <strong>Your dog fits both {SIZES.indexOf(result.other) < SIZES.indexOf(result.pick) ? `${result.other.size} and ${result.pick.size}` : `${result.pick.size} and ${result.other.size}`}.</strong>{' '}
              {stage === 'puppy'
                ? <>We picked {result.pick.size} because your puppy is still growing. Choose a model with plenty of adjustment and tighten it for now.</>
                : <>We picked {result.pick.size} because the chest sits closer to the middle of that range.</>}
              {' '}To decide on the maker&apos;s chart, check the neck too: a thick neck for the chest (bulldog types) points to the larger size, while a narrow head that can slip out (sighthounds) points to the smaller one. A harness with more adjustment points makes either choice easier.
            </Callout>
          )}
          {result.pick && result.edge && !result.other && (
            <Callout>
              The chest is near the {result.edge === 'low' ? 'bottom' : 'top'} of the {result.pick.size} range. That works, but check the maker&apos;s chart closely and pick a model with good adjustment{result.edge === 'high' ? ', or size up if the straps are already near their limit' : ''}.
            </Callout>
          )}

          <DataTable
            columns={['Size', 'Chest girth', 'Typical dog']}
            rows={SIZES.map(s => [s.size, `${rangeText(s, unit)} (${unit === 'in' ? `${s.cmMin}–${s.cmMax} cm` : `${s.inMin}–${s.inMax} in`})`, s.dogs])}
            activeRow={result.pick ? SIZES.indexOf(result.pick) : undefined}
          />

          <Advice>
            <p><strong>Check the fit</strong></p>
            <ul>
              <li>You can slide two flat fingers under every strap, no more and no less.</li>
              <li>Nothing rubs behind the front legs. The chest strap should sit a couple of fingers back from the armpits.</li>
              <li>A Y-shaped front leaves the shoulders free. Avoid straps that cross the front of the shoulders.</li>
              <li>Your dog cannot back out of it when you gently pull forward from the front.</li>
              {stage === 'puppy' && <li>Puppies grow fast: recheck the fit every week or two and expect to size up.</li>}
            </ul>
            <p>
              <strong>Collar:</strong> choose one that adjusts to about {fmt(result.collar)}, ideally with that number near the middle of its range. Two fingers should fit under it.
            </p>
            {lb !== null && (
              <p>
                Some makers also list weights. If {formatWeight(toKg(lb, 'lb'), weightUnit, 0)} puts your dog in a different size on their chart, go by the chest measurement.
              </p>
            )}
            <p>
              <strong>Pulling on the leash?</strong> A front-clip harness turns your dog to the side when it pulls, which takes the power out of it. It is a tool, not a cure: the pulling stops when your dog learns that a loose leash is what gets it moving. A{' '}
              <Link href="/start" style={linkStyle}>training plan built for your dog</Link> can get you there.
            </p>
          </Advice>
          <Disclaimer>
            This is a generic chart. Sizes differ between makers, so always compare your measurements with the maker&apos;s own size chart before you buy, and aim for the middle of a range.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
