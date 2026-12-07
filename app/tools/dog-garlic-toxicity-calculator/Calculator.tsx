'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Choices, Checkboxes,
  Result, BigNumber, Stats, RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText,
  RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, G_PER_OZ, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Dose thresholds in grams of fresh garlic per kg of body weight.
// Published study: Lee et al., 2000, American Journal of Veterinary Research.
// 5 g/kg of whole garlic a day for 7 days damaged red blood cells (Heinz bodies,
// eccentrocytes) in healthy dogs without causing anemia.
// CALL_VET (1 g/kg) and CRITICAL (15 g/kg) are our own conservative cut-offs,
// not published thresholds.
const CALL_VET = 1
const HIGH = 5
const CRITICAL = 15

// Typical weights. Estimates: garlic varies a lot, so the form lets you edit them.
const CLOVE_G = 4
const BULB_G = 40
const POWDER_G_PER_TSP = 3
const GARLIC_SALT_G_PER_TSP = 6
// Estimate, on the cautious side: 1 g of garlic powder counted as 5 g of fresh garlic.
const POWDER_TO_FRESH = 5
// Garlic salt is roughly one third garlic powder and two thirds salt.
const SALT_POWDER_SHARE = 1 / 3
const SALT_SALT_SHARE = 2 / 3
// Fresh garlic in one slice of garlic bread: rough estimate, recipes vary a lot.
const BREAD_FRESH_G_PER_SLICE = 2
// Merck Veterinary Manual (salt toxicosis): 2–3 g/kg of sodium chloride may cause
// poisoning in dogs, about 4 g/kg can be lethal.
const SALT_TOXIC_G_PER_KG = 2

type Form = 'cloves' | 'bulb' | 'fresh' | 'powder' | 'salt' | 'bread'
type Mode = 'mass' | 'count' | 'spoon'

const FORMS: Record<Form, { label: string; mode: Mode; factor: number; per?: number; one?: string; many?: string; perLabel?: string }> = {
  cloves: { label: 'Fresh garlic cloves, raw or cooked', mode: 'count', factor: 1, per: CLOVE_G, one: 'clove', many: 'cloves', perLabel: 'Grams per clove' },
  bulb: { label: 'Whole garlic bulbs (heads)', mode: 'count', factor: 1, per: BULB_G, one: 'bulb', many: 'bulbs', perLabel: 'Grams per bulb' },
  fresh: { label: 'Fresh, cooked or jarred minced garlic, by weight', mode: 'mass', factor: 1 },
  powder: { label: 'Garlic powder or granules', mode: 'spoon', factor: POWDER_TO_FRESH, per: POWDER_G_PER_TSP, perLabel: 'Grams per teaspoon' },
  salt: { label: 'Garlic salt', mode: 'spoon', factor: SALT_POWDER_SHARE * POWDER_TO_FRESH, per: GARLIC_SALT_G_PER_TSP, perLabel: 'Grams per teaspoon' },
  bread: { label: 'Garlic bread', mode: 'count', factor: 1, per: BREAD_FRESH_G_PER_SLICE, one: 'slice', many: 'slices', perLabel: 'Grams of garlic per slice' },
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
    body: 'This is well below the dose that damaged red blood cells in a study of healthy dogs. A mild upset stomach is possible. Watch your dog for the next 5 days and call your vet if it seems weak or its gums look pale.',
  },
  {
    title: 'Moderate dose: call your vet today',
    body: 'One meal at this level does not usually cause anemia, but garlic is strong and dogs vary. Call your vet for advice. If it was eaten in the last hour or two, they may suggest making your dog vomit. Watch closely for 5 days.',
  },
  {
    title: 'High dose: see a vet now',
    body: 'This reaches the daily dose that damaged red blood cells in healthy dogs in a published study. Your vet may make your dog vomit if it was recent and check its blood over the next few days. Do not wait for signs: they can take 1 to 5 days.',
  },
  {
    title: 'Very high dose: emergency',
    body: 'At this dose serious anemia is a real risk. Go to your vet or an emergency clinic now, and bring the packaging or recipe. Early treatment and blood checks make a big difference.',
  },
]

function levelIndex(dose: number): number {
  if (dose < CALL_VET) return 0
  if (dose < HIGH) return 1
  if (dose < CRITICAL) return 2
  return 3
}

/** 0.15, 2.3, 14: fewer decimals as numbers grow. */
function fmt(n: number): string {
  const digits = n >= 10 ? 0 : n >= 1 ? 1 : 2
  return String(Number(n.toFixed(digits)))
}

/** Ounces first for a US audience: "0.3 oz (9 g)". */
function fmtMass(g: number): string {
  return `${fmt(g / G_PER_OZ)} oz (${Math.round(g)} g)`
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [form, setForm] = useState<Form>('cloves')
  const [amount, setAmount] = useState('')
  const [massUnit, setMassUnit] = useState<'oz' | 'g'>('g')
  const [spoonUnit, setSpoonUnit] = useState<'tsp' | 'g'>('tsp')
  const [per, setPer] = useState(String(CLOVE_G))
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
  else if (a === null) error = 'Enter how much garlic your dog ate.'
  else if (p === null) error = 'Enter the grams per unit, or keep the suggested value.'
  else if (d === null || d > 365) error = 'Enter the number of days your dog has been eating garlic (1 to 365).'

  /** Grams of the product (garlic, powder, salt) or, for bread, grams of garlic in it. */
  const productGrams = (value: number, perUnit: number): number => {
    if (def.mode === 'mass') return value * (massUnit === 'oz' ? G_PER_OZ : 1)
    if (def.mode === 'spoon' && spoonUnit === 'g') return value
    return value * perUnit
  }

  /** The same amount written back in the unit the owner used. */
  const inFormUnits = (grams: number, perUnit: number): string => {
    if (def.mode === 'mass') return massUnit === 'g' ? `${fmt(grams)} g` : `${fmt(grams / G_PER_OZ)} oz`
    if (def.mode === 'spoon') return spoonUnit === 'g' ? `${fmt(grams)} g` : `${fmt(grams / perUnit)} tsp`
    const n = fmt(grams / perUnit)
    return `${n} ${n === '1' ? def.one : def.many}`
  }

  let result: null | {
    kg: number
    freshPerDay: number
    dose: number
    base: number
    index: number
    reasons: string[]
    saltDose: number | null
    saltRaised: boolean
    callAt: string
    highAt: string
    days: number
  } = null

  if (submitted && !error && w !== null && a !== null && p !== null && d !== null) {
    const kg = toKg(w, weightUnit)
    const product = productGrams(a, p)
    const freshPerDay = product * def.factor
    const dose = freshPerDay / kg
    const base = levelIndex(dose)
    const reasons: string[] = []
    if (repeated) reasons.push('your dog has eaten garlic on several days, and the damage builds up')
    if (flags.includes('sensitive')) reasons.push('Akitas and Shiba Inus are reported to be more sensitive to garlic')
    let index = Math.min(3, base + (reasons.length > 0 ? 1 : 0))
    const saltDose = form === 'salt' ? (product * SALT_SALT_SHARE) / kg : null
    const saltRaised = saltDose !== null && saltDose >= SALT_TOXIC_G_PER_KG && index < 2
    if (saltDose !== null && saltDose >= SALT_TOXIC_G_PER_KG) index = Math.max(index, 2)
    result = {
      kg,
      freshPerDay,
      dose,
      base,
      index,
      reasons,
      saltDose,
      saltRaised,
      callAt: inFormUnits((CALL_VET * kg) / def.factor, p),
      highAt: inFormUnits((HIGH * kg) / def.factor, p),
      days: Math.max(1, Math.round(d)),
    }
  }

  const changeForm = (f: Form) => {
    setForm(f)
    const dp = FORMS[f].per
    setPer(dp === undefined ? '' : String(dp))
    reset()
  }

  const amountHint =
    form === 'bread'
      ? 'Count slices or pieces. A very garlicky loaf? Raise the grams per slice.'
      : def.mode === 'count'
        ? 'Fractions are fine, e.g. 0.5.'
        : def.mode === 'spoon'
          ? '1 tablespoon = 3 teaspoons.'
          : 'For a cooked dish, estimate the garlic in the portion your dog ate.'

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="Dog's weight" htmlFor="garlic-weight">
            <NumberWithUnit
              id="garlic-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label="Form of garlic" htmlFor="garlic-form">
            <Select
              id="garlic-form"
              value={form}
              onChange={changeForm}
              options={(Object.keys(FORMS) as Form[]).map(k => ({ value: k, label: FORMS[k].label }))}
            />
          </Field>

          <Field label={repeated ? 'Amount eaten per day' : 'Amount eaten'} htmlFor="garlic-amount" hint={amountHint}>
            {def.mode === 'mass' && (
              <NumberWithUnit
                id="garlic-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                unit={massUnit}
                units={['g', 'oz'] as const}
                onUnitChange={u => { setMassUnit(u); reset() }}
                placeholder={massUnit === 'g' ? 'e.g. 10' : 'e.g. 0.5'}
                unitLabel="Amount unit"
              />
            )}
            {def.mode === 'spoon' && (
              <NumberWithUnit
                id="garlic-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                unit={spoonUnit}
                units={['tsp', 'g'] as const}
                onUnitChange={u => { setSpoonUnit(u); reset() }}
                placeholder={spoonUnit === 'g' ? 'e.g. 3' : 'e.g. 1'}
                unitLabel="Amount unit"
              />
            )}
            {def.mode === 'count' && (
              <NumberInput
                id="garlic-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                placeholder={`Number of ${def.many}, e.g. 2`}
                min={0}
              />
            )}
          </Field>

          {needsPer && (
            <Field
              label={def.perLabel ?? 'Grams per unit'}
              htmlFor="garlic-per"
              hint={form === 'bread' ? 'A rough estimate of fresh garlic per slice.' : 'An estimate. Change it if you know yours.'}
            >
              <NumberInput id="garlic-per" value={per} onChange={v => { setPer(v); reset() }} min={0} />
            </Field>
          )}

          <Field label="How often" full>
            <Choices
              value={frequency}
              onChange={v => { setFrequency(v); reset() }}
              options={[
                { value: 'once', label: 'Once', description: 'A single meal or snack' },
                { value: 'repeated', label: 'Several days', description: 'Supplements, flea remedies or garlicky food eaten daily' },
              ]}
            />
          </Field>

          {repeated && (
            <Field label="Number of days" htmlFor="garlic-days">
              <NumberInput id="garlic-days" value={days} onChange={v => { setDays(v); reset() }} placeholder="e.g. 14" min={1} step={1} />
            </Field>
          )}

          <Field label="Breed" full>
            <Checkboxes
              values={flags}
              onChange={v => { setFlags(v); reset() }}
              options={[{ value: 'sensitive', label: 'My dog is an Akita or Shiba Inu', description: 'These breeds are reported to be more sensitive to garlic and onion' }]}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Garlic toxicity result">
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
            sub="of fresh garlic per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.index].level]}
          />
          <Stats
            items={[
              {
                label: repeated ? 'Fresh garlic a day' : 'Fresh-garlic equivalent',
                value: fmtMass(result.freshPerDay),
                sub: form === 'powder' || form === 'salt' ? 'estimate: powder counted 5 times stronger' : 'eaten',
              },
              { label: 'Call your vet from', value: result.callAt, sub: 'at 1 g/kg' },
              { label: 'High risk from', value: result.highAt, sub: 'at 5 g/kg' },
              ...(repeated
                ? [{ label: `Total over ${result.days} days`, value: fmtMass(result.freshPerDay * result.days), sub: 'fresh-garlic equivalent' }]
                : []),
              ...(result.saltDose !== null
                ? [{ label: 'Salt', value: `${fmt(result.saltDose)} g/kg`, sub: 'poisoning possible from 2 g/kg' }]
                : []),
            ]}
          />

          {result.index > result.base && result.reasons.length > 0 && !result.saltRaised && (
            <Callout tone="warn">
              <strong>We moved this result up one level</strong> because {result.reasons.join(', and ')}.
            </Callout>
          )}
          {result.saltDose !== null && result.saltDose >= SALT_TOXIC_G_PER_KG && (
            <Callout tone="danger">
              <strong>The salt is a danger of its own.</strong> Garlic salt is about two thirds salt, and this is enough to cause salt poisoning. Watch for extreme thirst, vomiting, wobbliness or trembling, and call your vet now.
            </Callout>
          )}
          {form === 'bread' && (
            <Callout tone="info">
              Garlic bread is rich in butter or oil, which can upset the stomach or trigger pancreatitis a day or two later. Check for cheese, onion or herbs too.
            </Callout>
          )}

          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Signs are delayed. Vomiting can happen on the first day, but weakness, pale gums, fast breathing and red or brown urine usually appear 1 to 5 days later.</li>
              <li>Check your dog&apos;s gums once a day this week. If they turn pale, white or yellow, see a vet the same day.</li>
              <li>Do not make your dog vomit at home unless your vet tells you to.</li>
              {repeated && <li>If you have been giving garlic as a supplement or flea remedy, stop and ask your vet about a flea product that works.</li>}
              <li>
                Onion in the same dish? Check it with the{' '}
                <Link href="/tools/dog-onion-toxicity-calculator">onion toxicity calculator</Link>.
              </li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Garlic varies in size and strength, and the powder and garlic salt conversions are estimates on the cautious side, so treat this result as a guide. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
