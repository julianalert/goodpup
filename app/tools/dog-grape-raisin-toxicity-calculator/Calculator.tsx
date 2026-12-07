'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Choices, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, G_PER_OZ, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Typical weights. Grapes vary a lot in size, so both are editable.
const G_PER_GRAPE = 5
const G_PER_RAISIN = 0.5 // currants are smaller, so this errs on the safe side

// Lowest doses reported in dogs that developed kidney injury (Merck Veterinary Manual).
// They are not safe limits: there is no known safe dose and reactions are unpredictable.
const LOWEST_REPORTED_G_PER_KG = { grapes: 19.6, raisins: 2.8 } as const

// Rough share of raisins by weight in foods that contain them. Our own estimate,
// rounded up on purpose; real recipes vary.
const FOOD_SHARES = {
  light: { label: 'A few raisins', description: 'Raisin bread, bagels, cinnamon rolls, cereal (about 15%)', share: 0.15 },
  average: { label: 'Raisins in every bite', description: 'Oatmeal raisin cookies, granola, most trail mix (about 30%)', share: 0.3 },
  heavy: { label: 'Mostly fruit', description: 'Fruitcake, dried fruit mix, fruit-heavy trail mix (about 50%)', share: 0.5 },
} as const

type Kind = 'grapes' | 'raisins' | 'food'
type RaisinUnit = 'count' | 'oz' | 'g'
type FoodUnit = 'oz' | 'g'
type FoodShare = keyof typeof FOOD_SHARES
type Timing = '' | 'under2' | '2to6' | 'over6'
type Signs = '' | 'no' | 'yes'

const KINDS: { value: Kind; label: string; description: string }[] = [
  { value: 'grapes', label: 'Grapes', description: 'Any color, seeded or seedless' },
  { value: 'raisins', label: 'Raisins', description: 'Also sultanas and currants' },
  { value: 'food', label: 'Food with raisins', description: 'Bread, cookies, trail mix, fruitcake' },
]

const TIMINGS: { value: Exclude<Timing, ''>; label: string; short: string; note: string }[] = [
  { value: 'under2', label: 'Under 2 hours', short: 'Under 2 h', note: 'best window for vomiting' },
  { value: '2to6', label: '2 to 6 hours', short: '2–6 h', note: 'vomiting may still help' },
  { value: 'over6', label: 'Over 6 hours', short: 'Over 6 h', note: 'focus on the kidneys' },
]

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'high', label: 'Call your vet now' },
  { level: 'critical', label: 'Emergency' },
]

const TIMING_ADVICE: Record<Exclude<Timing, ''>, string> = {
  under2: 'Eaten under 2 hours ago: this is the best window. Your vet can usually make your dog bring the fruit back up before much of it is absorbed. Go now.',
  '2to6': 'Eaten 2 to 6 hours ago: your vet may still try to make your dog vomit, since fruit can stay in the stomach for some hours. Expect blood tests and possibly a drip.',
  over6: 'Eaten over 6 hours ago: making your dog vomit is less likely to help now. Your vet will focus on protecting the kidneys with IV fluids, usually for 48 to 72 hours, and blood tests to track kidney values.',
}

function assess(dose: number, threshold: number, signs: boolean): { index: number; title: string; body: string } {
  if (signs) {
    return {
      index: 1,
      title: 'Emergency: your dog is showing signs',
      body: 'Vomiting, tiredness or not eating after grapes or raisins can be the first sign of kidney injury. Go to an emergency vet now and call on the way. Early fluids give the kidneys the best chance.',
    }
  }
  if (dose >= threshold) {
    return {
      index: 1,
      title: 'Emergency: a dose seen in kidney injury cases',
      body: 'Your dog ate at least as much as the smallest amounts reported to cause kidney injury in dogs. Go to a vet now, even if your dog seems fine. Signs can take a day or more to appear.',
    }
  }
  return {
    index: 0,
    title: 'Call your vet now: there is no known safe amount',
    body: 'This is below the smallest doses reported in kidney injury cases, but some dogs react to very little and there is no way to tell in advance which ones. Most vets advise treatment for any amount, and it works best early.',
  }
}

function fmt(n: number): string {
  if (n < 10) return String(Math.round(n * 10) / 10)
  return String(Math.round(n))
}

export default function Calculator() {
  const [kind, setKind] = useState<Kind>('grapes')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [amount, setAmount] = useState('')
  const [raisinUnit, setRaisinUnit] = useState<RaisinUnit>('count')
  const [foodUnit, setFoodUnit] = useState<FoodUnit>('oz')
  const [grapeG, setGrapeG] = useState(String(G_PER_GRAPE))
  const [raisinG, setRaisinG] = useState(String(G_PER_RAISIN))
  const [foodShare, setFoodShare] = useState<FoodShare>('average')
  const [timing, setTiming] = useState<Timing>('')
  const [signs, setSigns] = useState<Signs>('')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const w = parsePositive(weight)
  const a = parsePositive(amount)
  const needsPieceWeight = kind === 'grapes' || (kind === 'raisins' && raisinUnit === 'count')
  const pieceWeight = kind === 'grapes' ? parsePositive(grapeG) : parsePositive(raisinG)
  const valid = w !== null && a !== null && (!needsPieceWeight || pieceWeight !== null) && timing !== '' && signs !== ''

  const fruit: 'grapes' | 'raisins' = kind === 'grapes' ? 'grapes' : 'raisins'
  const threshold = LOWEST_REPORTED_G_PER_KG[fruit]

  let result: null | {
    kg: number
    fruitGrams: number
    dose: number
    verdict: ReturnType<typeof assess>
    thresholdGrams: number
    pieceWeight: number
    timing: Exclude<Timing, ''>
  } = null

  if (submitted && valid) {
    const kg = toKg(w, weightUnit)
    const piece = pieceWeight ?? (kind === 'grapes' ? G_PER_GRAPE : G_PER_RAISIN)
    let fruitGrams: number
    if (kind === 'grapes') fruitGrams = a * piece
    else if (kind === 'raisins') fruitGrams = raisinUnit === 'count' ? a * piece : raisinUnit === 'oz' ? a * G_PER_OZ : a
    else fruitGrams = (foodUnit === 'oz' ? a * G_PER_OZ : a) * FOOD_SHARES[foodShare].share
    const dose = fruitGrams / kg
    result = {
      kg,
      fruitGrams,
      dose,
      verdict: assess(dose, threshold, signs === 'yes'),
      thresholdGrams: threshold * kg,
      pieceWeight: piece,
      timing,
    }
  }

  let error: string | null = null
  if (submitted && !valid) {
    const missing: string[] = []
    if (w === null) missing.push('your dog\'s weight')
    if (a === null) missing.push('how much was eaten')
    if (needsPieceWeight && pieceWeight === null) missing.push(kind === 'grapes' ? 'the weight per grape' : 'the weight per raisin')
    if (timing === '') missing.push('how long ago it happened')
    if (signs === '') missing.push('whether your dog has any signs')
    error = `Please add ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`
  }

  const fmtGrams = (g: number) => `${fmt(g)} g (${(g / G_PER_OZ).toFixed(g / G_PER_OZ < 1 ? 2 : 1)} oz)`

  let thresholdText = ''
  let thresholdSub = ''
  if (result) {
    if (kind === 'grapes') {
      thresholdText = `${fmt(result.thresholdGrams / result.pieceWeight)} grapes`
      thresholdSub = `${fmt(result.thresholdGrams)} g, lowest reported (19.6 g/kg)`
    } else {
      thresholdText = fmtGrams(result.thresholdGrams)
      const perRaisin = kind === 'raisins' && raisinUnit === 'count' ? result.pieceWeight : G_PER_RAISIN
      thresholdSub = `of raisins, about ${Math.round(result.thresholdGrams / perRaisin)} raisins (2.8 g/kg)`
    }
  }

  const timingInfo = result ? TIMINGS.find(t => t.value === result.timing) : undefined

  let eatenSub = ''
  if (result) {
    if (kind === 'grapes') eatenSub = `${fmt(a ?? 0)} grapes × ${fmt(result.pieceWeight)} g`
    else if (kind === 'raisins') eatenSub = raisinUnit === 'count' ? `${fmt(a ?? 0)} raisins × ${fmt(result.pieceWeight)} g` : 'of raisins, as entered'
    else eatenSub = `estimated raisins (${Math.round(FOOD_SHARES[foodShare].share * 100)}% of the food)`
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check what to do →">
        <FieldGrid>
          <Field label="What did your dog eat?" full>
            <Choices value={kind} onChange={v => { setKind(v); setAmount(''); reset() }} options={KINDS} cols={3} />
          </Field>
          <Field label="Dog's weight" htmlFor="grape-weight">
            <NumberWithUnit
              id="grape-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>

          {kind === 'grapes' && (
            <>
              <Field label="Number of grapes" htmlFor="grape-amount" hint="Count what is missing. If unsure, assume the most it could have eaten.">
                <NumberInput id="grape-amount" value={amount} onChange={v => { setAmount(v); reset() }} placeholder="e.g. 6" min={0} />
              </Field>
              <Field label="Weight per grape (g)" htmlFor="grape-piece" hint="A typical seedless grape weighs about 5 g. Large grapes can weigh twice that." full>
                <NumberInput id="grape-piece" value={grapeG} onChange={v => { setGrapeG(v); reset() }} min={0} />
              </Field>
            </>
          )}

          {kind === 'raisins' && (
            <>
              <Field label="Amount of raisins" htmlFor="grape-amount" hint="A small snack box of raisins holds about 1 oz (28 g).">
                <NumberWithUnit
                  id="grape-amount"
                  value={amount}
                  onChange={v => { setAmount(v); reset() }}
                  unit={raisinUnit}
                  units={[{ value: 'count', label: 'count' }, { value: 'oz', label: 'oz' }, { value: 'g', label: 'g' }]}
                  onUnitChange={u => { setRaisinUnit(u); reset() }}
                  placeholder={raisinUnit === 'count' ? 'e.g. 20' : raisinUnit === 'oz' ? 'e.g. 0.5' : 'e.g. 15'}
                  unitLabel="Raisin amount unit"
                />
              </Field>
              {raisinUnit === 'count' && (
                <Field label="Weight per raisin (g)" htmlFor="grape-piece" hint="A raisin weighs about 0.5 g. Currants are smaller, so this errs on the safe side." full>
                  <NumberInput id="grape-piece" value={raisinG} onChange={v => { setRaisinG(v); reset() }} min={0} />
                </Field>
              )}
            </>
          )}

          {kind === 'food' && (
            <>
              <Field label="Amount of food eaten" htmlFor="grape-amount" hint="A slice of bread is about 1 oz (28 g). Use the pack weight if you can.">
                <NumberWithUnit
                  id="grape-amount"
                  value={amount}
                  onChange={v => { setAmount(v); reset() }}
                  unit={foodUnit}
                  units={['oz', 'g'] as const}
                  onUnitChange={u => { setFoodUnit(u); reset() }}
                  placeholder={foodUnit === 'g' ? 'e.g. 60' : 'e.g. 2'}
                  unitLabel="Food amount unit"
                />
              </Field>
              <Field label="How much of it is raisins? (rough estimate)" full>
                <Choices
                  value={foodShare}
                  onChange={v => { setFoodShare(v); reset() }}
                  options={(Object.keys(FOOD_SHARES) as FoodShare[]).map(k => ({ value: k, label: FOOD_SHARES[k].label, description: FOOD_SHARES[k].description }))}
                  cols={3}
                />
              </Field>
            </>
          )}

          <Field label="How long ago did your dog eat it?" full>
            <Choices value={timing} onChange={v => { setTiming(v); reset() }} options={TIMINGS} cols={3} />
          </Field>
          <Field label="Any signs yet?" full>
            <Choices
              value={signs}
              onChange={v => { setSigns(v); reset() }}
              options={[
                { value: 'no', label: 'No signs yet', description: 'Acting normally' },
                { value: 'yes', label: 'Yes', description: 'Vomiting, tiredness, not eating, belly pain or peeing less' },
              ]}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Grape and raisin result">
          <RiskBanner level={LEVELS[result.verdict.index].level} title={result.verdict.title}>
            {result.verdict.body}
          </RiskBanner>
          <Scale
            segments={LEVELS.map(l => ({ label: l.label, color: RISK_COLOR[l.level] }))}
            active={result.verdict.index}
          />
          <BigNumber
            value={result.dose < 10 ? result.dose.toFixed(2) : result.dose.toFixed(1)}
            unit="g/kg"
            sub={`grams of ${fruit} per kilo of body weight`}
            color={RISK_COLOR[LEVELS[result.verdict.index].level]}
          />
          <Stats
            items={[
              { label: 'Total eaten', value: fmtGrams(result.fruitGrams), sub: eatenSub },
              { label: 'Kidney cases reported from', value: thresholdText, sub: thresholdSub },
              { label: 'Time since eating', value: timingInfo?.short ?? '', sub: timingInfo?.note },
            ]}
          />
          <Advice>
            <p><strong>What to do next</strong></p>
            <p>{TIMING_ADVICE[result.timing]}</p>
            <ul>
              <li>Call your vet or a pet poison hotline now, even if your dog seems fine.</li>
              <li>Do not make your dog vomit at home unless a vet tells you to.</li>
              <li>If your dog is treated, expect IV fluids for about 48 to 72 hours and kidney blood tests.</li>
              <li>Watch for vomiting within 6 to 24 hours, then tiredness, not eating and peeing less at 24 to 72 hours.</li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Grape and raisin poisoning does not follow a simple dose rule: some dogs are unharmed by large amounts and others become ill after a few. The dose helps your vet, but it cannot tell you that your dog is safe. Food estimates assume a rough share of raisins by weight. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
