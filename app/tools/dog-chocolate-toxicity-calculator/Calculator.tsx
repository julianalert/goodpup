'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Select, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, G_PER_OZ, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Theobromine + caffeine (the two methylxanthines) in mg per gram,
// from USDA FoodData Central averages. Real products vary.
const CHOCOLATE = {
  white: { label: 'White chocolate', mgPerG: 0.01 },
  milk: { label: 'Milk chocolate', mgPerG: 2.25 },
  baked: { label: 'Brownie, chocolate cake or cookie (estimate)', mgPerG: 3 },
  dark50: { label: 'Semi-sweet or dark, 45–59% cacao (chocolate chips)', mgPerG: 5.36 },
  dark65: { label: 'Dark chocolate, 60–69% cacao', mgPerG: 7.18 },
  dark80: { label: 'Dark chocolate, 70–85% cacao', mgPerG: 8.82 },
  baking: { label: 'Unsweetened baking chocolate (86–100%)', mgPerG: 13.78 },
  cocoa: { label: 'Cocoa powder, unsweetened', mgPerG: 22.87 },
} as const

type ChocolateType = keyof typeof CHOCOLATE
type AmountUnit = 'g' | 'oz'

// mg/kg thresholds for methylxanthine signs in dogs
const MILD = 20
const SEVERE = 40
const SEIZURE = 60

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'none', label: 'Very low' },
  { level: 'low', label: 'Low' },
  { level: 'moderate', label: 'Mild–moderate' },
  { level: 'high', label: 'Severe' },
  { level: 'critical', label: 'Life-threatening' },
]

function assess(doseMgKg: number): { index: number; title: string; body: string } {
  if (doseMgKg < 5) {
    return {
      index: 0,
      title: 'Very low dose: poisoning is unlikely',
      body: 'This is well under the amount that causes chocolate poisoning. The fat and sugar can still upset the stomach. Watch your dog for the next 24 hours and call your vet if it vomits repeatedly or seems unwell.',
    }
  }
  if (doseMgKg < MILD) {
    return {
      index: 1,
      title: 'Low dose: below the level where signs usually start',
      body: 'Most dogs will be fine or have a mild upset stomach. Because individual dogs vary and wrapper amounts are often underestimated, call your vet for advice, especially if the dose is close to 20 mg/kg or your dog is small, old or has a heart condition.',
    }
  }
  if (doseMgKg < SEVERE) {
    return {
      index: 2,
      title: 'Toxic dose: call your vet now',
      body: 'Vomiting, diarrhea, thirst, panting and restlessness are likely. Your vet may want to make your dog vomit, which works best soon after eating. Do not wait for signs to appear: they can take 6 to 12 hours.',
    }
  }
  if (doseMgKg < SEIZURE) {
    return {
      index: 3,
      title: 'Severe dose: go to a vet now',
      body: 'At this dose chocolate affects the heart: a racing or irregular heartbeat, high blood pressure, tremors and agitation are likely. Take your dog and the wrapper to your vet or an emergency clinic straight away.',
    }
  }
  return {
    index: 4,
    title: 'Life-threatening dose: emergency',
    body: 'Doses this high can cause seizures and dangerous heart rhythms. Go to the nearest emergency vet immediately and call ahead so they are ready for you.',
  }
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [type, setType] = useState<ChocolateType>('milk')
  const [amount, setAmount] = useState('')
  const [amountUnit, setAmountUnit] = useState<AmountUnit>('oz')
  const [submitted, setSubmitted] = useState(false)

  const w = parsePositive(weight)
  const a = parsePositive(amount)
  const valid = w !== null && a !== null

  let result: null | {
    kg: number
    grams: number
    mg: number
    dose: number
    verdict: ReturnType<typeof assess>
    gramsForMild: number
    gramsForSevere: number
  } = null

  if (submitted && valid) {
    const kg = toKg(w, weightUnit)
    const grams = amountUnit === 'g' ? a : a * G_PER_OZ
    const mg = grams * CHOCOLATE[type].mgPerG
    const dose = mg / kg
    result = {
      kg,
      grams,
      mg,
      dose,
      verdict: assess(dose),
      gramsForMild: (MILD * kg) / CHOCOLATE[type].mgPerG,
      gramsForSevere: (SEVERE * kg) / CHOCOLATE[type].mgPerG,
    }
  }

  const reset = () => setSubmitted(false)
  const fmtAmount = (g: number) => (amountUnit === 'g' ? `${Math.round(g)} g` : `${(g / G_PER_OZ).toFixed(1)} oz`)

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="Dog's weight" htmlFor="choc-weight">
            <NumberWithUnit
              id="choc-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label="Amount eaten" htmlFor="choc-amount" hint="Check the wrapper: most list the weight of the bar.">
            <NumberWithUnit
              id="choc-amount"
              value={amount}
              onChange={v => { setAmount(v); reset() }}
              unit={amountUnit}
              units={['oz', 'g'] as const}
              onUnitChange={u => { setAmountUnit(u); reset() }}
              placeholder={amountUnit === 'g' ? 'e.g. 50' : 'e.g. 1.5'}
              unitLabel="Amount unit"
            />
          </Field>
          <Field label="Type of chocolate" htmlFor="choc-type" full>
            <Select
              id="choc-type"
              value={type}
              onChange={v => { setType(v); reset() }}
              options={(Object.keys(CHOCOLATE) as ChocolateType[]).map(k => ({ value: k, label: CHOCOLATE[k].label }))}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && <ErrorText>Enter your dog&apos;s weight and the amount of chocolate eaten.</ErrorText>}

      {result && (
        <Result title="Chocolate toxicity result">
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
            sub="theobromine and caffeine per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.verdict.index].level]}
          />
          <Stats
            items={[
              { label: 'Total eaten', value: `${Math.round(result.mg)} mg`, sub: `from ${fmtAmount(result.grams)}` },
              { label: 'Signs start at', value: fmtAmount(result.gramsForMild), sub: 'of this chocolate (20 mg/kg)' },
              { label: 'Severe from', value: fmtAmount(result.gramsForSevere), sub: 'of this chocolate (40 mg/kg)' },
            ]}
          />
          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Note the time your dog ate the chocolate and keep the wrapper.</li>
              <li>Do not make your dog vomit at home unless a vet tells you to.</li>
              <li>Signs usually start 6 to 12 hours after eating and can last up to 3 days.</li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Cocoa content varies between brands, so treat this as an estimate. Sugar-free chocolate can contain xylitol and fruit-and-nut bars can contain raisins or macadamias, which are dangerous on their own. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
