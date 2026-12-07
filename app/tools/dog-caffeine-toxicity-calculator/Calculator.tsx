'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Approximate caffeine per unit. Coffee, espresso and tea from USDA FoodData Central
// averages; drinks, pills and powders from typical US label values. Brands, brewing
// strength and serving sizes vary, so every figure is editable.
// null = no typical value: the label is needed.
const SOURCES = {
  coffee: { label: 'Brewed coffee', unit: 'cup', qty: 'Cups drunk (8 fl oz each)', mg: 95, hint: 'About 95 mg in an 8 fl oz cup of regular coffee. Large or strong coffee-shop drinks can hold much more.' },
  espresso: { label: 'Espresso', unit: 'shot', qty: 'Shots', mg: 63, hint: 'About 63 mg in a single shot.' },
  instant: { label: 'Instant coffee powder', unit: 'teaspoon', qty: 'Teaspoons of powder', mg: 60, hint: 'Estimate: about 60 mg per teaspoon of dry powder.' },
  grounds: { label: 'Ground coffee, whole beans or coffee pods', unit: 'gram', qty: 'Grams of grounds or beans', mg: 12, hint: 'About 12 mg per gram, assuming fresh coffee. A tablespoon of grounds is about 5 g and a single-serve pod about 10 g. Used grounds hold less but still contain caffeine: counting them as fresh is the safe choice.' },
  espressoBean: { label: 'Chocolate-covered espresso beans', unit: 'bean', qty: 'Beans eaten', mg: 12, hint: 'About 12 mg of caffeine per bean, before the chocolate.' },
  blackTea: { label: 'Black tea, brewed', unit: 'cup', qty: 'Cups drunk (8 fl oz each)', mg: 47, hint: 'About 47 mg in an 8 fl oz cup.' },
  greenTea: { label: 'Green tea, brewed', unit: 'cup', qty: 'Cups drunk (8 fl oz each)', mg: 28, hint: 'About 28 mg in an 8 fl oz cup.' },
  teaBag: { label: 'Dry tea bag or loose tea', unit: 'bag', qty: 'Tea bags eaten', mg: 50, hint: 'Estimate: about 50 mg in a dry black tea bag. For loose tea, a teaspoon is roughly one bag.' },
  energySmall: { label: 'Energy drink, small can (8.4 fl oz)', unit: 'can', qty: 'Cans drunk', mg: 80, hint: 'Most energy drinks hold about 32 mg per 100 ml, or 80 mg in an 8.4 fl oz can. Some brands hold 200 mg or more per can: check the label.' },
  energyLarge: { label: 'Energy drink, large can (16 fl oz)', unit: 'can', qty: 'Cans drunk', mg: 160, hint: 'Most energy drinks hold about 32 mg per 100 ml, or 160 mg in a 16 fl oz can. Some brands hold more: check the label.' },
  cola: { label: 'Cola (12 fl oz can)', unit: 'can', qty: 'Cans drunk', mg: 34, hint: 'About 34 mg in a 12 fl oz can of regular cola.' },
  pill: { label: 'Caffeine pill or tablet', unit: 'pill', qty: 'Pills eaten', mg: 200, hint: 'Most caffeine pills hold 200 mg, some 100 mg. Check the label.' },
  preworkout: { label: 'Pre-workout powder', unit: 'scoop', qty: 'Scoops eaten', mg: 200, hint: 'Often around 200 mg per scoop, but some hold far more. Check the label: many also contain other stimulants your vet needs to know about.' },
  custom: { label: 'Something else (enter caffeine from the label)', unit: 'serving', qty: 'Servings', mg: null, hint: 'Enter the caffeine per serving printed on the label.' },
} as const

type SourceId = keyof typeof SOURCES

// mg of caffeine per kg of body weight (Merck Veterinary Manual, methylxanthines)
const RESTLESS = 10 // our "low to mild" band: restlessness possible
const MILD = 20 // mild signs usually begin
const SEVERE = 40 // severe heart effects from about 40 to 50
const SEIZURE = 60 // seizures possible
const LETHAL = 140 // lethal range reported around 140 to 150

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'none', label: 'Low' },
  { level: 'low', label: 'Low–mild' },
  { level: 'moderate', label: 'Moderate' },
  { level: 'high', label: 'High' },
  { level: 'critical', label: 'Critical' },
]

function assess(dose: number): { index: number; title: string; body: string } {
  if (dose < RESTLESS) {
    return {
      index: 0,
      title: 'Low dose: serious poisoning is unlikely',
      body: 'This is well under the level where caffeine usually causes signs. Watch your dog for the next few hours and call your vet if it seems agitated, shaky or unwell.',
    }
  }
  if (dose < MILD) {
    return {
      index: 1,
      title: 'Low to mild dose: restlessness possible',
      body: 'Signs are not usually expected below 20 mg/kg, but some dogs get restless, pant or have a faster heartbeat. Call your vet for advice, especially if your dog is small, old or has a heart condition.',
    }
  }
  if (dose < SEVERE) {
    return {
      index: 2,
      title: 'Toxic dose: call your vet now',
      body: 'Expect restlessness, panting, vomiting, a racing heart and possibly tremors. Caffeine acts fast, often within 30 to 60 minutes, so your vet may want to make your dog vomit straight away.',
    }
  }
  if (dose < SEIZURE) {
    return {
      index: 3,
      title: 'Severe dose: go to a vet now',
      body: 'At this dose caffeine can cause dangerous heart rhythms, high blood pressure and tremors. Take your dog and the packaging to your vet or an emergency clinic straight away.',
    }
  }
  if (dose < LETHAL) {
    return {
      index: 4,
      title: 'Life-threatening dose: emergency',
      body: 'Seizures and collapse become possible at this dose. Go to the nearest emergency vet immediately and call ahead so they are ready for you.',
    }
  }
  return {
    index: 4,
    title: 'Potentially fatal dose: emergency',
    body: 'This is in the range reported to be fatal for dogs. Go to the nearest emergency vet immediately and call on the way. Fast hospital treatment gives your dog the best chance.',
  }
}

function fmt(n: number): string {
  if (n < 10) return String(Math.round(n * 10) / 10)
  return String(Math.round(n))
}

function plural(n: number, unit: string): string {
  return fmt(n) === '1' ? unit : `${unit}s`
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [source, setSource] = useState<SourceId>('coffee')
  const [quantity, setQuantity] = useState('')
  const [perUnit, setPerUnit] = useState(String(SOURCES.coffee.mg))
  const [submitted, setSubmitted] = useState(false)

  const src = SOURCES[source]

  const w = parsePositive(weight)
  const q = parsePositive(quantity)
  const mgPer = parsePositive(perUnit)
  const valid = w !== null && q !== null && mgPer !== null

  const reset = () => setSubmitted(false)
  const changeSource = (v: SourceId) => {
    setSource(v)
    const preset = SOURCES[v].mg
    setPerUnit(preset === null ? '' : String(preset))
    reset()
  }

  let result: null | {
    kg: number
    qty: number
    mgPer: number
    mg: number
    dose: number
    verdict: ReturnType<typeof assess>
    unitsForMild: number
    unitsForSeizure: number
  } = null

  if (submitted && valid) {
    const kg = toKg(w, weightUnit)
    const mg = q * mgPer
    const dose = mg / kg
    result = {
      kg,
      qty: q,
      mgPer,
      mg,
      dose,
      verdict: assess(dose),
      unitsForMild: (MILD * kg) / mgPer,
      unitsForSeizure: (SEIZURE * kg) / mgPer,
    }
  }

  const fmtUnits = (n: number) => `${fmt(n)} ${src.unit === 'gram' ? 'g' : plural(n, src.unit)}`

  let error: string | null = null
  if (submitted && !valid) {
    const missing: string[] = []
    if (w === null) missing.push('your dog\'s weight')
    if (q === null) missing.push('how much was eaten or drunk')
    if (mgPer === null) missing.push(`the caffeine per ${src.unit} from the label`)
    error = `Please add ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="What did your dog get into?" htmlFor="caf-source" full>
            <Select
              id="caf-source"
              value={source}
              onChange={changeSource}
              options={(Object.keys(SOURCES) as SourceId[]).map(k => ({ value: k, label: SOURCES[k].label }))}
            />
          </Field>
          <Field label="Dog's weight" htmlFor="caf-weight">
            <NumberWithUnit
              id="caf-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label={src.qty} htmlFor="caf-quantity" hint="Decimals are fine: half a cup is 0.5. If unsure, round up.">
            <NumberInput
              id="caf-quantity"
              value={quantity}
              onChange={v => { setQuantity(v); reset() }}
              placeholder={src.unit === 'gram' ? 'e.g. 10' : 'e.g. 0.5'}
              min={0}
            />
          </Field>
          <Field label={`Caffeine per ${src.unit} (mg)`} htmlFor="caf-per-unit" hint={src.hint} full>
            <NumberInput
              id="caf-per-unit"
              value={perUnit}
              onChange={v => { setPerUnit(v); reset() }}
              placeholder="From the label"
              min={0}
            />
          </Field>
          {source === 'espressoBean' && (
            <div style={{ gridColumn: '1 / -1', marginTop: -12 }}>
              <Callout tone="warn">
                <strong>Check the chocolate too.</strong> The chocolate coating adds theobromine, which acts like caffeine and adds to the risk. Weigh the beans and run them through the{' '}
                <Link href="/tools/dog-chocolate-toxicity-calculator">chocolate toxicity calculator</Link> as well.
              </Callout>
            </div>
          )}
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Caffeine toxicity result">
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
            sub="caffeine per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.verdict.index].level]}
          />
          <Stats
            items={[
              {
                label: 'Total caffeine',
                value: `${Math.round(result.mg)} mg`,
                sub: `${fmt(result.qty)} ${src.unit === 'gram' ? 'g' : plural(result.qty, src.unit)} × ${fmt(result.mgPer)} mg`,
              },
              { label: 'Signs start at', value: fmtUnits(result.unitsForMild), sub: 'of this source (20 mg/kg)' },
              { label: 'Seizures possible from', value: fmtUnits(result.unitsForSeizure), sub: 'of this source (60 mg/kg)' },
            ]}
          />
          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Signs usually start within 30 to 60 minutes and can last 12 hours or more: restlessness, panting, vomiting, a racing heart, trembling and, at high doses, seizures.</li>
              <li>Do not make your dog vomit at home unless a vet tells you to, and never if it is already shaking or agitated.</li>
              <li>Keep the packaging: it shows the caffeine content and any other stimulants or sweeteners.</li>
              {source === 'espressoBean' && <li>Chocolate-covered beans also contain theobromine. Check the chocolate dose too.</li>}
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Caffeine content varies with the brand, the brew and the serving, so treat this as an estimate and change the mg per {src.unit} if the label shows a different figure. Some energy products also contain other stimulants, or sweeteners such as xylitol. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
