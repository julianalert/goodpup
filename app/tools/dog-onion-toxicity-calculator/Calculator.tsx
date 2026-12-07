'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Choices, Checkboxes,
  Result, BigNumber, Stats, RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText,
  RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, G_PER_OZ, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Dose thresholds in grams of fresh-onion equivalent per kg of body weight.
// Source: Merck Veterinary Manual and ASPCA Animal Poison Control guidance
// (Cope 2005, Veterinary Medicine): onion toxicosis is consistently seen when a
// dog eats more than 0.5% of its body weight at once (5 g/kg), and clinically
// important blood changes are reported at 15–30 g/kg.
// CALL_VET (2 g/kg) is our own conservative cut-off, not a published threshold.
const CALL_VET = 2
const TOXIC = 5
const SEVERE = 15

// Onion weights. Estimates of typical US supermarket onions (smaller than some
// reference tables, which keeps the dose on the cautious side). Editable in the form.
const ONION_G = { small: 70, medium: 150, large: 280 } as const
// USDA FoodData Central household measures.
const CUP_CHOPPED_G = 160
const POWDER_G_PER_TSP = 2.4
// Dried minced onion or flakes per teaspoon: estimate (about 5 g per tablespoon).
const DRIED_G_PER_TSP = 1.7
// Fresh onion is about 89% water, so 1 g of powder or dried onion ≈ 9 g of fresh onion.
const DRY_TO_FRESH = 9

type Size = keyof typeof ONION_G
type Form = 'fresh' | 'whole' | 'chopped' | 'powder' | 'dried'
type Mode = 'mass' | 'count' | 'spoon'

const FORMS: Record<Form, { label: string; mode: Mode; factor: number; one?: string; many?: string; perLabel?: string }> = {
  fresh: { label: 'Raw or cooked onion, by weight', mode: 'mass', factor: 1 },
  whole: { label: 'Whole onions, raw or cooked', mode: 'count', factor: 1, one: 'onion', many: 'onions', perLabel: 'Grams per onion' },
  chopped: { label: 'Chopped or sliced onion, by the cup', mode: 'count', factor: 1, one: 'cup', many: 'cups', perLabel: 'Grams per cup' },
  powder: { label: 'Onion powder', mode: 'spoon', factor: DRY_TO_FRESH, perLabel: 'Grams per teaspoon' },
  dried: { label: 'Dried minced onion or onion flakes', mode: 'spoon', factor: DRY_TO_FRESH, perLabel: 'Grams per teaspoon' },
}

const SIZES: { value: Size; label: string; description: string }[] = [
  { value: 'small', label: 'Small', description: `About ${ONION_G.small} g (2.5 oz)` },
  { value: 'medium', label: 'Medium', description: `About ${ONION_G.medium} g (5.3 oz)` },
  { value: 'large', label: 'Large', description: `About ${ONION_G.large} g (10 oz)` },
]

function defaultPer(form: Form, size: Size): number | null {
  if (form === 'whole') return ONION_G[size]
  if (form === 'chopped') return CUP_CHOPPED_G
  if (form === 'powder') return POWDER_G_PER_TSP
  if (form === 'dried') return DRIED_G_PER_TSP
  return null
}

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'low', label: 'Low' },
  { level: 'moderate', label: 'Moderate' },
  { level: 'high', label: 'High' },
  { level: 'critical', label: 'Critical' },
]

const VERDICTS: { title: string; body: string }[] = [
  {
    title: 'Low dose: serious harm is unlikely',
    body: 'This is well below the amount that usually damages red blood cells. A mild upset stomach is possible. Watch your dog for the next 5 days and call your vet if it seems weak, its gums look pale or its urine turns dark.',
  },
  {
    title: 'Moderate dose: call your vet today',
    body: 'This is below the level where anemia is usually seen, but close enough that your vet should know. If it was eaten in the last hour or two, they may suggest making your dog vomit, or a blood check in a few days. Watch closely for 5 days.',
  },
  {
    title: 'Toxic dose: see a vet now',
    body: 'At this dose onion can destroy red blood cells. Your vet will likely want to make your dog vomit if it was recent, and check its blood over the next few days. Do not wait for signs: they can take 1 to 5 days to show.',
  },
  {
    title: 'Very high dose: emergency',
    body: 'This is in the range where serious anemia is reported. Go to your vet or an emergency clinic now, and bring the packaging or recipe. Early treatment and blood monitoring make a big difference.',
  },
]

function levelIndex(dose: number): number {
  if (dose < CALL_VET) return 0
  if (dose < TOXIC) return 1
  if (dose < SEVERE) return 2
  return 3
}

/** 0.15, 2.3, 14: fewer decimals as numbers grow. */
function fmt(n: number): string {
  const digits = n >= 10 ? 0 : n >= 1 ? 1 : 2
  return String(Number(n.toFixed(digits)))
}

/** Ounces first for a US audience: "1.6 oz (45 g)". */
function fmtMass(g: number): string {
  return `${fmt(g / G_PER_OZ)} oz (${Math.round(g)} g)`
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [form, setForm] = useState<Form>('fresh')
  const [size, setSize] = useState<Size>('medium')
  const [amount, setAmount] = useState('')
  const [massUnit, setMassUnit] = useState<'oz' | 'g'>('oz')
  const [spoonUnit, setSpoonUnit] = useState<'tsp' | 'g'>('tsp')
  const [per, setPer] = useState('')
  const [frequency, setFrequency] = useState<'once' | 'repeated'>('once')
  const [days, setDays] = useState('')
  const [flags, setFlags] = useState<'sensitive'[]>([])
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)
  const def = FORMS[form]
  const needsPer = def.mode === 'count' || (def.mode === 'spoon' && spoonUnit === 'tsp')
  const repeated = frequency === 'repeated'

  const w = parsePositive(weight)
  const a = parsePositive(amount)
  const p = needsPer ? parsePositive(per) : 1
  const d = repeated ? parsePositive(days) : 1

  let error: string | null = null
  if (w === null) error = 'Enter your dog\'s weight.'
  else if (a === null) error = 'Enter how much onion your dog ate.'
  else if (p === null) error = 'Enter the grams per unit, or keep the suggested value.'
  else if (d === null || d > 365) error = 'Enter the number of days your dog has been eating onion (1 to 365).'

  /** Grams of the product itself (onion, powder or flakes) for an amount typed in the form's unit. */
  const productGrams = (value: number, perUnit: number): number => {
    if (def.mode === 'mass') return value * (massUnit === 'oz' ? G_PER_OZ : 1)
    if (def.mode === 'spoon' && spoonUnit === 'g') return value
    return value * perUnit
  }

  /** The same product amount, written back in the unit the owner used. */
  const inFormUnits = (grams: number, perUnit: number): string => {
    if (def.mode === 'mass') return massUnit === 'g' ? `${fmt(grams)} g` : `${fmt(grams / G_PER_OZ)} oz`
    if (def.mode === 'spoon') return spoonUnit === 'g' ? `${fmt(grams)} g` : `${fmt(grams / perUnit)} tsp`
    const n = fmt(grams / perUnit)
    const noun = n === '1' ? def.one : def.many
    return form === 'whole' ? `${n} ${size} ${noun}` : `${n} ${noun}`
  }

  let result: null | {
    kg: number
    freshPerDay: number
    dose: number
    base: number
    index: number
    reasons: string[]
    toxicAt: string
    severeAt: string
    days: number
  } = null

  if (submitted && !error && w !== null && a !== null && p !== null && d !== null) {
    const kg = toKg(w, weightUnit)
    const freshPerDay = productGrams(a, p) * def.factor
    const dose = freshPerDay / kg
    const base = levelIndex(dose)
    const reasons: string[] = []
    if (repeated) reasons.push('your dog has eaten onion on several days, and the damage builds up faster than red blood cells are replaced')
    if (flags.includes('sensitive')) reasons.push('Akitas and Shiba Inus are reported to be more sensitive to onion')
    result = {
      kg,
      freshPerDay,
      dose,
      base,
      index: Math.min(3, base + (reasons.length > 0 ? 1 : 0)),
      reasons,
      toxicAt: inFormUnits((TOXIC * kg) / def.factor, p),
      severeAt: inFormUnits((SEVERE * kg) / def.factor, p),
      days: Math.max(1, Math.round(d)),
    }
  }

  const changeForm = (f: Form) => {
    setForm(f)
    const dp = defaultPer(f, size)
    setPer(dp === null ? '' : String(dp))
    reset()
  }

  const changeSize = (sz: Size) => {
    setSize(sz)
    setPer(String(ONION_G[sz]))
    reset()
  }

  const amountLabel = repeated ? 'Amount eaten per day' : 'Amount eaten'

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="Dog's weight" htmlFor="onion-weight">
            <NumberWithUnit
              id="onion-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label="Form of onion" htmlFor="onion-form">
            <Select
              id="onion-form"
              value={form}
              onChange={changeForm}
              options={(Object.keys(FORMS) as Form[]).map(k => ({ value: k, label: FORMS[k].label }))}
            />
          </Field>

          {form === 'whole' && (
            <Field label="Onion size" full>
              <Choices value={size} onChange={changeSize} options={SIZES} cols={3} />
            </Field>
          )}

          <Field
            label={amountLabel}
            htmlFor="onion-amount"
            hint={
              def.mode === 'mass'
                ? 'For a cooked dish, estimate the onion in the portion your dog ate.'
                : def.mode === 'count'
                  ? 'Fractions are fine, e.g. 0.5.'
                  : 'Check the jar: 1 tablespoon = 3 teaspoons.'
            }
          >
            {def.mode === 'mass' && (
              <NumberWithUnit
                id="onion-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                unit={massUnit}
                units={['oz', 'g'] as const}
                onUnitChange={u => { setMassUnit(u); reset() }}
                placeholder={massUnit === 'g' ? 'e.g. 40' : 'e.g. 1.5'}
                unitLabel="Amount unit"
              />
            )}
            {def.mode === 'spoon' && (
              <NumberWithUnit
                id="onion-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                unit={spoonUnit}
                units={['tsp', 'g'] as const}
                onUnitChange={u => { setSpoonUnit(u); reset() }}
                placeholder={spoonUnit === 'g' ? 'e.g. 5' : 'e.g. 1'}
                unitLabel="Amount unit"
              />
            )}
            {def.mode === 'count' && (
              <NumberInput
                id="onion-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                placeholder={form === 'whole' ? 'Number of onions, e.g. 0.5' : 'Cups, e.g. 0.25'}
                min={0}
              />
            )}
          </Field>

          {needsPer && (
            <Field label={def.perLabel ?? 'Grams per unit'} htmlFor="onion-per" hint="An estimate. Change it if you know yours.">
              <NumberInput id="onion-per" value={per} onChange={v => { setPer(v); reset() }} min={0} />
            </Field>
          )}

          <Field label="How often" full>
            <Choices
              value={frequency}
              onChange={v => { setFrequency(v); reset() }}
              options={[
                { value: 'once', label: 'Once', description: 'A single meal or snack' },
                { value: 'repeated', label: 'Several days', description: 'Scraps, broth or food with onion eaten daily' },
              ]}
            />
          </Field>

          {repeated && (
            <Field label="Number of days" htmlFor="onion-days">
              <NumberInput id="onion-days" value={days} onChange={v => { setDays(v); reset() }} placeholder="e.g. 5" min={1} step={1} />
            </Field>
          )}

          <Field label="Breed" full>
            <Checkboxes
              values={flags}
              onChange={v => { setFlags(v); reset() }}
              options={[{ value: 'sensitive', label: 'My dog is an Akita or Shiba Inu', description: 'These breeds are reported to be more sensitive to onion' }]}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Onion toxicity result">
          <RiskBanner level={LEVELS[result.index].level} title={VERDICTS[result.index].title}>
            {VERDICTS[result.index].body}
          </RiskBanner>
          <Scale
            segments={LEVELS.map(l => ({ label: l.label, color: RISK_COLOR[l.level] }))}
            active={result.index}
          />
          <BigNumber
            value={fmt(result.dose)}
            unit={repeated ? 'g/kg a day' : 'g/kg'}
            sub="of fresh onion per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.index].level]}
          />
          <Stats
            items={[
              {
                label: repeated ? 'Fresh onion a day' : 'Fresh-onion equivalent',
                value: fmtMass(result.freshPerDay),
                sub: def.factor > 1 ? 'dried onion is about 9 times stronger' : 'eaten',
              },
              { label: 'Toxic from', value: result.toxicAt, sub: 'at 5 g/kg (0.5% of body weight)' },
              { label: 'Severe from', value: result.severeAt, sub: 'at 15 g/kg' },
              ...(repeated
                ? [{ label: `Total over ${result.days} days`, value: fmtMass(result.freshPerDay * result.days), sub: 'fresh-onion equivalent' }]
                : []),
            ]}
          />

          {result.index > result.base && (
            <Callout tone="warn">
              <strong>We moved this result up one level</strong> because {result.reasons.join(', and ')}.
            </Callout>
          )}

          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Signs are delayed. Vomiting can happen on the first day, but weakness, pale gums, fast breathing and red or brown urine usually appear 1 to 5 days later.</li>
              <li>Check your dog&apos;s gums once a day this week. If they turn pale, white or yellow, see a vet the same day.</li>
              <li>Do not make your dog vomit at home unless your vet tells you to.</li>
              {repeated && <li>Stop all food that contains onion or onion powder, including scraps, gravy and seasoned broth.</li>}
              <li>
                Garlic in the same dish? It is several times stronger than onion. Check it with the{' '}
                <Link href="/tools/dog-garlic-toxicity-calculator">garlic toxicity calculator</Link>.
              </li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Onions vary in size and strength, and dogs vary in how sensitive they are, so treat this as an estimate. Leeks, shallots, scallions and chives are in the same family: entering them as fresh onion gives a rough guide only. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
