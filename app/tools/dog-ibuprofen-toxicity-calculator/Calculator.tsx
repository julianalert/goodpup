'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Checkboxes, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Ibuprofen strengths of common US products (from the product labels).
// The figure is editable because strengths differ between brands and countries.
// per 'ml' = liquid, mg is per ml (100 mg per 5 ml = 20 mg/ml, 50 mg per 1.25 ml = 40 mg/ml).
const PRODUCTS = {
  tab200: { label: 'Standard tablet, caplet or liquid gel, 200 mg (Advil, Motrin IB)', per: 'tablet', mg: 200 },
  tab400: { label: 'Prescription tablet, 400 mg', per: 'tablet', mg: 400 },
  tab600: { label: 'Prescription tablet, 600 mg', per: 'tablet', mg: 600 },
  tab800: { label: 'Prescription tablet, 800 mg', per: 'tablet', mg: 800 },
  junior100: { label: 'Junior strength chewable, 100 mg', per: 'tablet', mg: 100 },
  child100: { label: 'Children\'s liquid, 100 mg per 5 ml', per: 'ml', mg: 20 },
  infant50: { label: 'Infants\' drops, 50 mg per 1.25 ml', per: 'ml', mg: 40 },
  custom: { label: 'Other strength (enter mg per tablet)', per: 'tablet', mg: null },
} as const

type ProductId = keyof typeof PRODUCTS
type RiskFactor = 'kidney' | 'senior' | 'nsaid' | 'steroid'

// mg of ibuprofen per kg of body weight, dogs (Merck Veterinary Manual, ASPCA Animal Poison Control)
const STOMACH = 25 // stomach irritation and ulcers
const KIDNEY = 175 // acute kidney injury
const NEURO = 400 // seizures, wobbliness, coma
const FATAL = 600 // potentially fatal

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'low', label: 'Low' },
  { level: 'moderate', label: 'Moderate' },
  { level: 'high', label: 'High' },
  { level: 'critical', label: 'Critical' },
]

function assess(dose: number, atRisk: boolean): { index: number; title: string; body: string } {
  if (dose < STOMACH) {
    if (atRisk) {
      return {
        index: 1,
        title: 'Low dose, but your dog is at higher risk: call your vet now',
        body: 'This is below the usual 25 mg/kg level, but dogs with kidney disease, older dogs and dogs already on an anti-inflammatory or a steroid can be harmed by smaller doses. Your vet may want to start stomach protectants.',
      }
    }
    return {
      index: 0,
      title: 'Low dose: call your vet for advice',
      body: 'This is below the level where ibuprofen usually irritates a dog\'s stomach. The safety margin in dogs is narrow, though, so call your vet or a pet poison hotline and do not give any more.',
    }
  }
  if (dose < KIDNEY) {
    return {
      index: 1,
      title: 'Moderate dose: see a vet now',
      body: 'At this dose ibuprofen can cause stomach irritation and ulcers. Your vet will usually make your dog vomit if it was recent, give activated charcoal and start stomach protectants.',
    }
  }
  if (dose < NEURO) {
    return {
      index: 2,
      title: 'High dose: risk of kidney injury',
      body: 'On top of stomach ulcers, this dose can cause acute kidney injury. Your dog needs to be seen now and will likely need IV fluids and kidney blood tests over the next few days.',
    }
  }
  if (dose < FATAL) {
    return {
      index: 3,
      title: 'Critical dose: emergency',
      body: 'Doses this high can affect the brain, causing wobbliness, seizures or coma, along with ulcers and kidney injury. Go to the nearest emergency vet immediately and call ahead.',
    }
  }
  return {
    index: 3,
    title: 'Potentially fatal dose: emergency',
    body: 'This is in the range that can be fatal to dogs. Go to the nearest emergency vet immediately and call on the way. Fast, intensive treatment gives your dog the best chance.',
  }
}

function fmt(n: number): string {
  if (n < 10) return String(Math.round(n * 10) / 10)
  return String(Math.round(n))
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [product, setProduct] = useState<ProductId>('tab200')
  const [count, setCount] = useState('')
  const [strength, setStrength] = useState(String(PRODUCTS.tab200.mg))
  const [factors, setFactors] = useState<RiskFactor[]>([])
  const [submitted, setSubmitted] = useState(false)

  const p = PRODUCTS[product]
  const isLiquid = p.per === 'ml'
  const atRisk = factors.length > 0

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
    unitsForStomach: number
    unitsForKidney: number
    unitsForNeuro: number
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
      verdict: assess(dose, atRisk),
      unitsForStomach: (STOMACH * kg) / mgPer,
      unitsForKidney: (KIDNEY * kg) / mgPer,
      unitsForNeuro: (NEURO * kg) / mgPer,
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
          <Field label="Product and strength" htmlFor="ibu-product" full>
            <Select
              id="ibu-product"
              value={product}
              onChange={changeProduct}
              options={(Object.keys(PRODUCTS) as ProductId[]).map(k => ({ value: k, label: PRODUCTS[k].label }))}
            />
          </Field>
          <Field label="Dog's weight" htmlFor="ibu-weight">
            <NumberWithUnit
              id="ibu-weight"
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
            htmlFor="ibu-count"
            hint={isLiquid
              ? '1 teaspoon is 5 ml. Compare what is left with the volume on the bottle.'
              : 'Count what is missing. Halves are fine, e.g. 1.5. Caplets and liquid gels count as tablets.'}
          >
            <NumberInput
              id="ibu-count"
              value={count}
              onChange={v => { setCount(v); reset() }}
              placeholder={isLiquid ? 'e.g. 10' : 'e.g. 2'}
              min={0}
            />
          </Field>
          <Field
            label={isLiquid ? 'Ibuprofen per ml (mg)' : 'Ibuprofen per tablet (mg)'}
            htmlFor="ibu-strength"
            hint={isLiquid
              ? 'Children\'s liquid: 100 mg per 5 ml is 20 mg per ml. Infants\' drops: 50 mg per 1.25 ml is 40 mg per ml. Check the label.'
              : 'Printed on the front of the pack. Change it if your product is different.'}
            full
          >
            <NumberInput
              id="ibu-strength"
              value={strength}
              onChange={v => { setStrength(v); reset() }}
              placeholder="From the label"
              min={0}
            />
          </Field>
          <Field label="Does any of this apply to your dog?" full>
            <Checkboxes
              values={factors}
              onChange={v => { setFactors(v); reset() }}
              options={[
                { value: 'kidney', label: 'Kidney disease' },
                { value: 'senior', label: 'Senior dog', description: 'Roughly 8 years or older, younger for giant breeds' },
                { value: 'nsaid', label: 'Already takes an anti-inflammatory', description: 'Carprofen, meloxicam or a similar NSAID' },
                { value: 'steroid', label: 'Takes a steroid', description: 'Prednisone, prednisolone or similar' },
              ]}
            />
          </Field>
          <div style={{ gridColumn: '1 / -1', marginTop: -12 }}>
            <Callout tone="warn">
              <strong>Naproxen (Aleve) is not covered.</strong> It is much more dangerous to dogs, at far lower doses, and stays in the body longer. If your dog ate naproxen, call your vet now.
            </Callout>
          </div>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Ibuprofen toxicity result">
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
            sub="ibuprofen per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.verdict.index].level]}
          />
          {atRisk && result.dose >= STOMACH && (
            <Callout tone="warn">
              <strong>Your dog&apos;s health raises the risk.</strong> Kidney disease, older age, and other anti-inflammatories or steroids make ulcers and kidney injury possible at lower doses than the levels above. Tell your vet about every medicine your dog takes.
            </Callout>
          )}
          <Stats
            items={[
              { label: 'Total eaten', value: `${Math.round(result.mg)} mg`, sub: `${fmt(result.count)} ${isLiquid ? 'ml' : fmt(result.count) === '1' ? 'tablet' : 'tablets'} × ${fmt(result.mgPer)} mg` },
              { label: 'Stomach ulcers from', value: fmtUnits(result.unitsForStomach), sub: 'of this product (25 mg/kg)' },
              { label: 'Kidney injury from', value: fmtUnits(result.unitsForKidney), sub: 'of this product (175 mg/kg)' },
              { label: 'Seizures, coma from', value: fmtUnits(result.unitsForNeuro), sub: 'of this product (400 mg/kg)' },
            ]}
          />
          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Call your vet or a pet poison hotline now and keep the pack to read from.</li>
              <li>Do not make your dog vomit at home unless a vet tells you to.</li>
              <li>Watch for vomiting (with blood or what looks like coffee grounds), black tarry stools, not eating, belly pain, changes in drinking or peeing, wobbliness or seizures.</li>
              <li>Stomach signs can start within hours. Ulcers and kidney damage can take a few days to show, so follow your vet&apos;s plan even if your dog seems fine.</li>
              <li>Never give ibuprofen to a dog. If your dog needs pain relief, your vet can prescribe one made for dogs.</li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Based on published ibuprofen thresholds for dogs. Individual dogs vary, and the result is only as accurate as the strength and count you enter. Naproxen, aspirin and other painkillers are not covered. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
