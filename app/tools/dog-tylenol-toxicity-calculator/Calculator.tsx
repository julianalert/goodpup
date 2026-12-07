'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Checkboxes, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Acetaminophen strengths of common US products (from the product labels).
// Strengths differ between brands and countries, so the figure is editable.
// perUnit 'ml' = liquid, mg is per ml (160 mg per 5 ml = 32 mg/ml).
const PRODUCTS = {
  chew80: { label: 'Children\'s chewable, 80 mg', per: 'tablet', mg: 80 },
  junior160: { label: 'Junior strength chewable, 160 mg', per: 'tablet', mg: 160 },
  regular325: { label: 'Regular strength, 325 mg', per: 'tablet', mg: 325 },
  extra500: { label: 'Extra strength, 500 mg', per: 'tablet', mg: 500 },
  arthritis650: { label: '8 HR or Arthritis, 650 mg', per: 'tablet', mg: 650 },
  liquid160: { label: 'Infants\' or children\'s liquid, 160 mg per 5 ml', per: 'ml', mg: 32 },
  custom: { label: 'Other strength (enter mg per tablet)', per: 'tablet', mg: null },
} as const

type ProductId = keyof typeof PRODUCTS

// mg of acetaminophen per kg of body weight, dogs (Merck Veterinary Manual)
const ADVICE = 50 // our "moderate" band starts at half the liver level
const LIVER = 100 // liver injury reported from about here
const BLOOD = 200 // red blood cell damage (methemoglobinemia) from about here

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'low', label: 'Low' },
  { level: 'moderate', label: 'Moderate' },
  { level: 'high', label: 'High' },
  { level: 'critical', label: 'Critical' },
]

function assess(dose: number): { index: number; title: string; body: string } {
  if (dose < ADVICE) {
    return {
      index: 0,
      title: 'Low dose: call your vet for advice',
      body: 'This is below the level linked to liver damage in dogs. Dogs vary, though, and a vet should check the numbers. Call your vet or a pet poison hotline, and do not give your dog any more.',
    }
  }
  if (dose < LIVER) {
    return {
      index: 1,
      title: 'Moderate dose: call your vet now',
      body: 'This is getting close to the level where acetaminophen harms a dog\'s liver. Your vet may want to make your dog vomit and give activated charcoal, which work best soon after eating.',
    }
  }
  if (dose < BLOOD) {
    return {
      index: 2,
      title: 'High dose: risk of liver damage, see a vet now',
      body: 'At this dose acetaminophen can injure the liver. Your dog needs treatment now, before signs appear, often including the antidote N-acetylcysteine and blood tests over the next few days.',
    }
  }
  return {
    index: 3,
    title: 'Critical dose: risk to liver and red blood cells',
    body: 'At this dose acetaminophen can also damage red blood cells so they cannot carry oxygen (methemoglobinemia). Go to the nearest emergency vet immediately and call ahead so they are ready.',
  }
}

function fmt(n: number): string {
  if (n < 10) return String(Math.round(n * 10) / 10)
  return String(Math.round(n))
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [product, setProduct] = useState<ProductId>('regular325')
  const [count, setCount] = useState('')
  const [strength, setStrength] = useState(String(PRODUCTS.regular325.mg))
  const [extras, setExtras] = useState<'combo'[]>([])
  const [submitted, setSubmitted] = useState(false)

  const p = PRODUCTS[product]
  const isLiquid = p.per === 'ml'
  const combo = extras.includes('combo')

  const w = parsePositive(weight)
  const c = parsePositive(count)
  const mgPer = parsePositive(strength)
  const valid = w !== null && c !== null && mgPer !== null

  const reset = () => setSubmitted(false)
  const changeProduct = (v: ProductId) => {
    setProduct(v)
    const preset = PRODUCTS[v].mg
    setStrength(preset === null ? '' : String(preset))
    reset()
  }

  let result: null | {
    kg: number
    count: number
    mgPer: number
    mg: number
    dose: number
    verdict: ReturnType<typeof assess>
    unitsForLiver: number
    unitsForBlood: number
  } = null

  if (submitted && valid) {
    const kg = toKg(w, weightUnit)
    const mg = c * mgPer
    const dose = mg / kg
    result = {
      kg,
      count: c,
      mgPer,
      mg,
      dose,
      verdict: assess(dose),
      unitsForLiver: (LIVER * kg) / mgPer,
      unitsForBlood: (BLOOD * kg) / mgPer,
    }
  }

  const fmtUnits = (n: number) => (isLiquid ? `${fmt(n)} ml` : `${fmt(n)} ${fmt(n) === '1' ? 'tablet' : 'tablets'}`)

  let error: string | null = null
  if (submitted && !valid) {
    const missing: string[] = []
    if (w === null) missing.push('your dog\'s weight')
    if (c === null) missing.push(isLiquid ? 'how many ml were swallowed' : 'how many tablets were eaten')
    if (mgPer === null) missing.push(isLiquid ? 'the mg per ml' : 'the mg per tablet from the pack')
    error = `Please add ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="Product and strength" htmlFor="apap-product" full>
            <Select
              id="apap-product"
              value={product}
              onChange={changeProduct}
              options={(Object.keys(PRODUCTS) as ProductId[]).map(k => ({ value: k, label: PRODUCTS[k].label }))}
            />
          </Field>
          <Field label="Dog's weight" htmlFor="apap-weight">
            <NumberWithUnit
              id="apap-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field
            label={isLiquid ? 'Liquid swallowed (ml)' : 'Tablets eaten'}
            htmlFor="apap-count"
            hint={isLiquid
              ? '1 teaspoon is 5 ml. A 4 fl oz bottle holds about 118 ml.'
              : 'Count what is missing. Halves are fine, e.g. 1.5. Caplets and gelcaps count as tablets.'}
          >
            <NumberInput
              id="apap-count"
              value={count}
              onChange={v => { setCount(v); reset() }}
              placeholder={isLiquid ? 'e.g. 10' : 'e.g. 2'}
              min={0}
            />
          </Field>
          <Field
            label={isLiquid ? 'Acetaminophen per ml (mg)' : 'Acetaminophen per tablet (mg)'}
            htmlFor="apap-strength"
            hint={isLiquid
              ? '160 mg per 5 ml is 32 mg per ml. Check the label: older or imported products can differ.'
              : 'Printed on the front of the pack. Change it if your product is different.'}
            full
          >
            <NumberInput
              id="apap-strength"
              value={strength}
              onChange={v => { setStrength(v); reset() }}
              placeholder="From the label"
              min={0}
            />
          </Field>
          <Field label="Other ingredients" full>
            <Checkboxes
              values={extras}
              onChange={v => { setExtras(v); reset() }}
              options={[{
                value: 'combo',
                label: 'It was a cold, flu, sinus, cough or "PM" product',
                description: 'These mix acetaminophen with other drugs. Check the active ingredients on the box.',
              }]}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Acetaminophen toxicity result">
          <RiskBanner level={LEVELS[result.verdict.index].level} title={result.verdict.title}>
            {result.verdict.body}
          </RiskBanner>
          <Scale
            segments={LEVELS.map(l => ({ label: l.label, color: RISK_COLOR[l.level] }))}
            active={result.verdict.index}
          />
          <BigNumber
            value={result.dose < 10 ? result.dose.toFixed(1) : Math.round(result.dose)}
            unit="mg/kg"
            sub="acetaminophen per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.verdict.index].level]}
          />
          {combo && (
            <Callout tone="danger">
              <strong>Combination product.</strong> Cold, flu and sinus products often add a decongestant such as phenylephrine or pseudoephedrine, an antihistamine or a cough suppressant. These can be dangerous to dogs on their own, sometimes at small doses. The level above covers acetaminophen only: call your vet or a poison line and read them every active ingredient.
            </Callout>
          )}
          <Stats
            items={[
              { label: 'Total eaten', value: `${Math.round(result.mg)} mg`, sub: `${fmt(result.count)} ${isLiquid ? 'ml' : fmt(result.count) === '1' ? 'tablet' : 'tablets'} × ${fmt(result.mgPer)} mg` },
              { label: 'Liver damage from', value: fmtUnits(result.unitsForLiver), sub: 'of this product (100 mg/kg)' },
              { label: 'Red cell damage from', value: fmtUnits(result.unitsForBlood), sub: 'of this product (200 mg/kg)' },
            ]}
          />
          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Call your vet or a pet poison hotline now and keep the pack to read from.</li>
              <li>Do not make your dog vomit at home unless a vet tells you to.</li>
              <li>Watch for brown or muddy gums, fast breathing, a swollen face or paws, vomiting, and yellow gums or eyes 24 to 72 hours later.</li>
              {!combo && <li>Check the box for other active ingredients. Cold and flu products contain more than one drug.</li>}
              <li>Never give acetaminophen to your dog unless your vet has worked out the dose, and never to a cat.</li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Based on published acetaminophen thresholds for dogs. Individual dogs vary, and the result is only as accurate as the strength and count you enter. This tool is for dogs only: acetaminophen is far more toxic to cats. It does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
