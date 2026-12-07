'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Choices, Result, BigNumber, Stats,
  Advice, Callout, DataTable, Disclaimer, ErrorText,
} from '../_components/ui'
import {
  toKg, fromKg, parsePositive, restingKcal, formatWeight, formatDate, addDays, type WeightUnit,
} from '@/lib/tools-units'

// ── Calories ───────────────────────────────────────────────────────────────
// Weight loss is fed at 1.0 × RER at the TARGET weight, RER = 70 × kg^0.75.
// This is the usual veterinary starting point (AAHA weight-management
// guidance). If loss stalls, vets may go down to 0.8 × RER, never lower
// without supervision.
const LOSS_FACTOR = 1.0
const VET_FLOOR_FACTOR = 0.8
/** After a 2–3 week plateau (and a recount of treats), cut the day's calories by 10%. */
const PLATEAU_CUT = 0.1
/** If the dog loses faster than the top of the safe range, add about this much back. */
const TOO_FAST_ADD = 0.1

// The 10% treat rule (WSAVA and AAHA nutrition guidance): treats and extras
// stay under 10% of the day's calories.
const TREAT_SHARE = 0.1

// ── Pace ───────────────────────────────────────────────────────────────────
// Safe loss for dogs is 1–2% of body weight a week (AAHA weight-management
// guidance). The plan uses the middle of that range. Each week's loss is a
// share of that week's weight, so the pounds lost shrink as the dog slims.
const RATE_PLAN = 0.015
const RATE_SLOW = 0.01
const RATE_FAST = 0.02
const CHECK_IN_WEEKS = 2

// ── Estimating the goal from body condition ───────────────────────────────
// Rule of thumb on the WSAVA 9-point scale: each point above 5 ≈ 10% over ideal,
// so ideal = current / (1 + 0.10 × (BCS − 5)).
const PERCENT_PER_POINT = 0.1

// When to hand the plan to a vet: more than 20% of body weight to lose, or BCS 8–9.
const VET_LOSS_SHARE = 0.2
const VET_BCS = 8
/** Under this share of body weight to lose, a full diet is often more than the dog needs (our own guide). */
const SMALL_LOSS_SHARE = 0.05

type TargetMode = 'known' | 'estimate'
type Bcs = '6' | '7' | '8' | '9'

const BCS_OPTIONS: { value: Bcs; label: string; description: string }[] = [
  { value: '6', label: '6: a little heavy', description: 'Ribs felt under some extra fat, waist faint' },
  { value: '7', label: '7: overweight', description: 'Ribs hard to find, waist almost gone' },
  { value: '8', label: '8: obese', description: 'Ribs only with a firm press, round belly' },
  { value: '9', label: '9: severely obese', description: 'Ribs cannot be felt, belly sags' },
]

const weeksAt = (rate: number, startKg: number, goalKg: number) => Math.log(goalKg / startKg) / Math.log(1 - rate)
const round5 = (n: number) => Math.round(n / 5) * 5

const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞']
/** 1.27 → "1¼ cups", nearest eighth of a US cup. */
function formatCups(cups: number): string {
  const eighths = Math.round(cups * 8)
  if (eighths === 0) return 'under ⅛ cup'
  const whole = Math.floor(eighths / 8)
  const text = `${whole > 0 ? whole : ''}${EIGHTHS[eighths % 8]}`
  return `${text} ${eighths > 8 ? 'cups' : 'cup'}`
}

const linkStyle: CSSProperties = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' }
function ToolLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} style={linkStyle}>{children}</Link>
}

export default function Calculator() {
  const [current, setCurrent] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('lb')
  const [mode, setMode] = useState<TargetMode>('known')
  const [target, setTarget] = useState('')
  const [bcs, setBcs] = useState<Bcs | ''>('')
  const [kcalPerCup, setKcalPerCup] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [startDate, setStartDate] = useState<Date | null>(null)

  const reset = () => setSubmitted(false)

  const c = parsePositive(current)
  const currentKg = c !== null ? toKg(c, unit) : null
  const t = parsePositive(target)
  const cupGiven = kcalPerCup.trim() !== ''
  const cup = parsePositive(kcalPerCup)

  let targetKg: number | null = null
  if (currentKg !== null) {
    if (mode === 'known' && t !== null) targetKg = toKg(t, unit)
    if (mode === 'estimate' && bcs) targetKg = currentKg / (1 + PERCENT_PER_POINT * (Number(bcs) - 5))
  }

  let error: string | null = null
  if (currentKg === null || currentKg > 120) error = 'Enter your dog\'s current weight (up to 265 lb or 120 kg).'
  else if (mode === 'known' && t === null) error = 'Enter a target weight, or choose "Estimate it for me".'
  else if (mode === 'estimate' && !bcs) error = 'Pick the body condition score that matches your dog.'
  else if (targetKg !== null && targetKg >= currentKg) error = 'The target needs to be lower than the current weight. For a dog that needs to gain weight, start with a vet check.'
  else if (targetKg !== null && targetKg < currentKg * 0.5) error = 'That target is less than half your dog\'s weight. Check both numbers, and plan a loss this big with your vet.'
  else if (cupGiven && (cup === null || cup < 100 || cup > 1000)) error = 'Calories per cup look off. Dry food is usually between 300 and 500 kcal per cup. Leave it blank if unsure.'

  let result: null | {
    currentKg: number
    targetKg: number
    lossShare: number
    rer: number
    daily: number
    treats: number
    meals: number
    cups: number | null
    weeks: number
    weeksFast: number
    weeksSlow: number
    rows: { week: number; date: Date; kg: number; goal: boolean }[]
    vet: boolean
  } = null

  if (submitted && !error && currentKg !== null && targetKg !== null && startDate) {
    const rer = restingKcal(targetKg)
    const daily = round5(rer * LOSS_FACTOR)
    const treats = Math.round(daily * TREAT_SHARE)
    const meals = daily - treats
    const weeks = weeksAt(RATE_PLAN, currentKg, targetKg)
    const goalWeek = Math.max(1, Math.ceil(weeks))
    const rows: { week: number; date: Date; kg: number; goal: boolean }[] = []
    for (let wk = 0; wk < goalWeek; wk += CHECK_IN_WEEKS) {
      rows.push({ week: wk, date: addDays(startDate, wk * 7), kg: currentKg * Math.pow(1 - RATE_PLAN, wk), goal: false })
    }
    rows.push({ week: goalWeek, date: addDays(startDate, goalWeek * 7), kg: targetKg, goal: true })
    const lossShare = (currentKg - targetKg) / currentKg
    result = {
      currentKg,
      targetKg,
      lossShare,
      rer,
      daily,
      treats,
      meals,
      cups: cup !== null && cupGiven ? meals / cup : null,
      weeks,
      weeksFast: weeksAt(RATE_FAST, currentKg, targetKg),
      weeksSlow: weeksAt(RATE_SLOW, currentKg, targetKg),
      rows,
      vet: lossShare > VET_LOSS_SHARE || (mode === 'estimate' && Number(bcs) >= VET_BCS),
    }
  }

  const inUnit = (kg: number) => `${fromKg(kg, unit).toFixed(1)} ${unit}`

  return (
    <>
      <CalcForm
        onSubmit={() => { setStartDate(new Date()); setSubmitted(true) }}
        submitLabel="Build my dog's plan →"
      >
        <FieldGrid>
          <Field label="Do you know your dog's goal weight?" full>
            <Choices
              value={mode}
              onChange={v => { setMode(v); reset() }}
              options={[
                { value: 'known', label: 'Yes, I have a goal', description: 'From your vet, or your dog\'s weight when it was lean' },
                { value: 'estimate', label: 'No, estimate it for me', description: 'From your dog\'s body condition score' },
              ]}
            />
          </Field>
          <Field label="Current weight" htmlFor="wl-current">
            <NumberWithUnit
              id="wl-current"
              value={current}
              onChange={v => { setCurrent(v); reset() }}
              unit={unit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setUnit(u); reset() }}
              placeholder={unit === 'kg' ? 'e.g. 32' : 'e.g. 70'}
              unitLabel="Weight unit"
            />
          </Field>
          {mode === 'known' && (
            <Field label="Goal weight" htmlFor="wl-target">
              <NumberWithUnit
                id="wl-target"
                value={target}
                onChange={v => { setTarget(v); reset() }}
                unit={unit}
                units={['lb', 'kg'] as const}
                onUnitChange={u => { setUnit(u); reset() }}
                placeholder={unit === 'kg' ? 'e.g. 27' : 'e.g. 60'}
                unitLabel="Weight unit"
              />
            </Field>
          )}
          <Field label="Food calories per cup (optional)" htmlFor="wl-kcal" hint="Printed on the bag as kcal/cup, usually near the feeding guide.">
            <NumberInput id="wl-kcal" value={kcalPerCup} onChange={v => { setKcalPerCup(v); reset() }} placeholder="e.g. 360" min={0} step={1} />
          </Field>
          {mode === 'estimate' && (
            <Field
              label="Body condition score"
              full
              hint={<>Not sure? Score your dog in two minutes with the <ToolLink href="/tools/dog-body-condition-score">Body Condition Score Checker</ToolLink>.</>}
            >
              <Choices value={bcs} onChange={v => { setBcs(v); reset() }} options={BCS_OPTIONS} />
            </Field>
          )}
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Your dog's weight loss plan">
          <BigNumber
            value={result.daily.toLocaleString('en-US')}
            unit="kcal a day"
            sub={`to go from ${formatWeight(result.currentKg, unit)} to ${formatWeight(result.targetKg, unit)}`}
          />
          <Stats
            items={[
              result.cups !== null
                ? { label: 'Food a day', value: formatCups(result.cups), sub: `${result.meals} kcal, split into 2 or more meals` }
                : { label: 'From meals', value: `${result.meals} kcal`, sub: 'add kcal/cup above to see cups' },
              { label: 'Treats', value: `${result.treats} kcal`, sub: 'a day at most (10%)' },
              { label: 'Time to goal', value: `~${Math.ceil(result.weeks)} weeks`, sub: `${Math.ceil(result.weeksFast)}–${Math.ceil(result.weeksSlow)} weeks at 1–2% a week` },
              { label: 'To lose', value: inUnit(result.currentKg - result.targetKg), sub: `${Math.round(result.lossShare * 100)}% of current weight` },
            ]}
          />

          {mode === 'estimate' && (
            <Callout>
              <strong>Estimated goal: {formatWeight(result.targetKg, unit)}.</strong> A score of {bcs} is about {(Number(bcs) - 5) * 10}% above ideal, so this is a starting estimate. Your vet can refine it after an exam.
            </Callout>
          )}

          {result.lossShare < SMALL_LOSS_SHARE && (
            <Callout>
              <strong>That is a small amount to lose.</strong> Cutting out extra treats and trimming meals a little is often enough. If you follow this calorie target, your dog may lose faster than the dates below: weigh it every 2 weeks and use the rule further down if it drops more than 2% in a week.
            </Callout>
          )}

          {result.vet && (
            <Callout tone="danger">
              <strong>Do this one with your vet.</strong>{' '}
              {result.lossShare > VET_LOSS_SHARE
                ? `Your dog needs to lose ${Math.round(result.lossShare * 100)}% of its weight, which is more than the 20% that is safe to manage alone.`
                : 'A body condition score of 8 or 9 means a lot of extra fat.'}{' '}
              Your vet can check for an underactive thyroid or joint pain, suggest a weight-loss food that keeps protein high while calories drop, and adjust the plan at each weigh-in.
            </Callout>
          )}

          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', marginTop: 16 }}>Check-in dates</p>
          <p style={{ fontSize: 13, color: 'var(--ink-mid)', marginTop: 2 }}>
            Weigh every 2 weeks on the same scale, at the same time of day, before a meal. About {inUnit(result.currentKg * RATE_PLAN)} in the first week is on track.
          </p>
          <DataTable
            columns={['Week', 'Check-in date', 'Target weight', 'Lost so far']}
            rows={result.rows.map(r => [
              r.week === 0 ? 'Start' : r.goal ? `${r.week} (goal)` : String(r.week),
              formatDate(r.date),
              inUnit(r.kg),
              r.week === 0 ? '-' : inUnit(result.currentKg - r.kg),
            ])}
            activeRow={result.rows.length - 1}
          />

          <Advice>
            <p><strong>If the scale stops moving</strong></p>
            <ul>
              <li>No loss for 2 to 3 weeks? First recount every treat, chew, table scrap and lick of the plate. Extras are the usual reason.</li>
              <li>If the count is honest and the weight still holds, cut the day by 10% to about {round5(result.daily * (1 - PLATEAU_CUT))} kcal.</li>
              <li>Your vet may take it as low as {round5(result.rer * VET_FLOOR_FACTOR)} kcal a day. Do not go below that without them.</li>
              <li>Losing more than 2% a week ({inUnit(result.currentKg * RATE_FAST)} or more in the first week) is too fast: feed about {Math.round(TOO_FAST_ADD * 100)}% more and tell your vet.</li>
            </ul>
            <p><strong>Make it easier</strong></p>
            <ul>
              <li>Measure every meal with a proper measuring cup or, better, a kitchen scale.</li>
              <li>Keep treats inside the {result.treats} kcal allowance with the <ToolLink href="/tools/dog-treat-calculator">Treat Calculator</ToolLink>. Green beans and baby carrots are cheap low-calorie swaps.</li>
              <li>At the goal, move to a maintenance amount with the <ToolLink href="/dog-food-calculator">Dog Food Calculator</ToolLink>. Raise food in small steps and keep weighing.</li>
            </ul>
          </Advice>

          <Disclaimer>
            The calorie target and dates are estimates: dogs differ, and food labels are not exact. This plan is for adult dogs. Puppies, pregnant or nursing dogs and dogs with a medical condition need a plan from their vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
