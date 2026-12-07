'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Grams of xylitol per unit. Brands vary a lot and many do not print the figure,
// so presets sit at the upper end of typical content (ASPCA Animal Poison Control,
// Merck Veterinary Manual). The mint figure is our own cautious estimate from the
// weight of a small pressed mint. null = no reliable typical value: use the label.
const PRODUCTS = {
  gum: {
    label: 'Sugar-free gum',
    unit: 'piece',
    units: 'pieces',
    gPerUnit: 1,
    hint: 'Gum holds roughly 0.2 to 1 g of xylitol per piece, so we start at 1 g to be safe. If xylitol (or birch sugar, E967) is listed first in the ingredients, the higher figure is more likely.',
  },
  mint: {
    label: 'Sugar-free breath mint',
    unit: 'mint',
    units: 'mints',
    gPerUnit: 1,
    hint: 'Estimate. Small mints usually weigh 1 g or less, and xylitol mints can be almost pure xylitol, so we start at 1 g. Bigger mints can hold more: check the label.',
  },
  candy: {
    label: 'Sugar-free hard candy or lozenge',
    unit: 'piece',
    units: 'pieces',
    gPerUnit: null,
    hint: 'Sugar-free candies range from no xylitol at all to pieces made mostly of it. Check the label for grams per piece.',
  },
  tsp: {
    label: 'Xylitol sweetener (granules), by the teaspoon',
    unit: 'teaspoon',
    units: 'teaspoons',
    gPerUnit: 4,
    hint: 'A level teaspoon of xylitol granules weighs about 4 g.',
  },
  tbsp: {
    label: 'Xylitol sweetener (granules), by the tablespoon',
    unit: 'tablespoon',
    units: 'tablespoons',
    gPerUnit: 12,
    hint: 'A level tablespoon of xylitol granules weighs about 12 g.',
  },
  nutButter: {
    label: 'Peanut or nut butter made with xylitol, by the tablespoon',
    unit: 'tablespoon',
    units: 'tablespoons',
    gPerUnit: null,
    hint: 'Most peanut butter has no xylitol, but a few brands do, in different amounts. The Nutrition Facts panel may list sugar alcohol per serving (often 2 tablespoons): divide by the tablespoons in a serving.',
  },
  baked: {
    label: 'Sugar-free baked good (muffin, cookie, cake)',
    unit: 'piece',
    units: 'pieces',
    gPerUnit: null,
    hint: 'Sugar-free baking varies too much to guess. Check the label or the recipe for grams of xylitol per piece.',
  },
  grams: {
    label: 'I know the grams of xylitol',
    unit: 'gram',
    units: 'grams',
    gPerUnit: 1,
    hint: '',
  },
} as const

type ProductId = keyof typeof PRODUCTS

// g of xylitol per kg of body weight (Merck Veterinary Manual, ASPCA Animal Poison Control)
const LOW_SUGAR = 0.1 // risk of dangerously low blood sugar
const LIVER = 0.5 // risk of acute liver failure
const NEAR = 0.05 // our "moderate" band starts here, half the low blood sugar level

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'low', label: 'Low' },
  { level: 'moderate', label: 'Moderate' },
  { level: 'high', label: 'High' },
  { level: 'critical', label: 'Critical' },
]

function assess(dose: number): { index: number; title: string; body: string } {
  if (dose < NEAR) {
    return {
      index: 0,
      title: 'Low dose: still call your vet',
      body: 'This is below the level linked to low blood sugar. Many vets still treat any xylitol ingestion, because product contents are hard to pin down and dogs vary. Call your vet now for advice and watch your dog closely for the rest of the day.',
    }
  }
  if (dose < LOW_SUGAR) {
    return {
      index: 1,
      title: 'Moderate dose: call your vet now',
      body: 'This is close to the 0.1 g/kg level where blood sugar can crash. Your vet will likely want to see your dog, check its blood sugar and may make it vomit while it is still bright and alert.',
    }
  }
  if (dose < LIVER) {
    return {
      index: 2,
      title: 'High dose: go to an emergency vet now',
      body: 'This is enough to cause a dangerous drop in blood sugar, sometimes within 10 to 60 minutes. Leave now and call on the way so the clinic is ready. Dogs at this dose usually need blood sugar checks for several hours.',
    }
  }
  return {
    index: 3,
    title: 'Critical dose: risk of liver failure',
    body: 'At this dose xylitol can cause acute liver failure as well as low blood sugar. Go to the nearest emergency vet immediately. Liver damage can show 12 to 72 hours later, even in a dog that seems to recover.',
  }
}

/** 0.045, 0.32, 1.2, 14 */
function fmtDose(d: number): string {
  if (d < 0.1) return d.toFixed(3)
  if (d < 1) return d.toFixed(2)
  if (d < 10) return d.toFixed(1)
  return String(Math.round(d))
}

/** 0.04, 0.4, 2.5, 12 */
function fmtNum(n: number): string {
  if (n < 1) return String(Math.round(n * 100) / 100)
  if (n < 10) return String(Math.round(n * 10) / 10)
  return String(Math.round(n))
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [product, setProduct] = useState<ProductId>('gum')
  const [quantity, setQuantity] = useState('')
  const [perUnit, setPerUnit] = useState(String(PRODUCTS.gum.gPerUnit))
  const [submitted, setSubmitted] = useState(false)

  const p = PRODUCTS[product]
  const isGrams = product === 'grams'
  const unknownContent = p.gPerUnit === null

  const w = parsePositive(weight)
  const q = parsePositive(quantity)
  const g = isGrams ? 1 : parsePositive(perUnit)
  const valid = w !== null && q !== null && g !== null

  const reset = () => setSubmitted(false)
  const changeProduct = (v: ProductId) => {
    setProduct(v)
    const preset = PRODUCTS[v].gPerUnit
    setPerUnit(preset === null ? '' : String(preset))
    reset()
  }

  let result: null | {
    kg: number
    qty: number
    perUnit: number
    grams: number
    dose: number
    verdict: ReturnType<typeof assess>
    unitsForLowSugar: number
    unitsForLiver: number
  } = null

  if (submitted && valid) {
    const kg = toKg(w, weightUnit)
    const grams = q * g
    const dose = grams / kg
    result = {
      kg,
      qty: q,
      perUnit: g,
      grams,
      dose,
      verdict: assess(dose),
      unitsForLowSugar: (LOW_SUGAR * kg) / g,
      unitsForLiver: (LIVER * kg) / g,
    }
  }

  const fmtUnits = (n: number) => {
    if (isGrams) return `${fmtNum(n)} g`
    return `${fmtNum(n)} ${fmtNum(n) === '1' ? p.unit : p.units}`
  }

  let error: string | null = null
  if (submitted && !valid) {
    if (w === null && q === null) error = isGrams ? 'Enter your dog\'s weight and the grams of xylitol eaten.' : `Enter your dog's weight and how many ${p.units} were eaten.`
    else if (w === null) error = 'Enter your dog\'s weight.'
    else if (q === null) error = isGrams ? 'Enter the grams of xylitol eaten.' : `Enter how many ${p.units} were eaten.`
    else error = unknownContent
      ? `Enter the xylitol per ${p.unit} from the label. If you cannot find out how much xylitol it contains, treat this as an emergency and call your vet now.`
      : `Enter the grams of xylitol per ${p.unit}.`
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="What did your dog eat?" htmlFor="xyl-product" full>
            <Select
              id="xyl-product"
              value={product}
              onChange={changeProduct}
              options={(Object.keys(PRODUCTS) as ProductId[]).map(k => ({ value: k, label: PRODUCTS[k].label }))}
            />
          </Field>
          <Field label="Dog's weight" htmlFor="xyl-weight">
            <NumberWithUnit
              id="xyl-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 8' : 'e.g. 18'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field
            label={isGrams ? 'Xylitol eaten (g)' : `How many ${p.units}`}
            htmlFor="xyl-quantity"
            hint={isGrams ? 'The total grams of xylitol, from the label or recipe.' : 'Count what is missing. If unsure, assume the most it could have eaten.'}
          >
            <NumberInput
              id="xyl-quantity"
              value={quantity}
              onChange={v => { setQuantity(v); reset() }}
              placeholder={isGrams ? 'e.g. 2.5' : 'e.g. 2'}
              min={0}
            />
          </Field>
          {!isGrams && (
            <Field label={`Xylitol per ${p.unit} (g)`} htmlFor="xyl-per-unit" hint={p.hint} full>
              <NumberInput
                id="xyl-per-unit"
                value={perUnit}
                onChange={v => { setPerUnit(v); reset() }}
                placeholder="From the label"
                min={0}
              />
            </Field>
          )}
          {unknownContent && (
            <div style={{ gridColumn: '1 / -1', marginTop: -12 }}>
              <Callout tone="danger">
                <strong>No typical figure for this product.</strong> Find the xylitol content on the label, or choose &quot;I know the grams of xylitol&quot;. If you cannot find out how much xylitol a sugar-free product contains, treat it as an emergency and call your vet now.
              </Callout>
            </div>
          )}
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Xylitol toxicity result">
          <RiskBanner level={LEVELS[result.verdict.index].level} title={result.verdict.title}>
            {result.verdict.body}
          </RiskBanner>
          <Scale
            segments={LEVELS.map(l => ({ label: l.label, color: RISK_COLOR[l.level] }))}
            active={result.verdict.index}
          />
          <BigNumber
            value={fmtDose(result.dose)}
            unit="g/kg"
            sub={`grams of xylitol per kilo of body weight (${Math.round(result.dose * 1000)} mg/kg)`}
            color={RISK_COLOR[LEVELS[result.verdict.index].level]}
          />
          <Stats
            items={[
              {
                label: 'Xylitol eaten',
                value: `${fmtNum(result.grams)} g`,
                sub: isGrams ? 'as entered' : `${fmtNum(result.qty)} × ${fmtNum(result.perUnit)} g`,
              },
              { label: 'Low blood sugar from', value: fmtUnits(result.unitsForLowSugar), sub: '0.1 g per kilo' },
              { label: 'Liver failure risk from', value: fmtUnits(result.unitsForLiver), sub: '0.5 g per kilo' },
            ]}
          />
          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Call your vet or a pet poison hotline now, and take the packaging with you.</li>
              <li>Signs of low blood sugar can start within 10 to 60 minutes: vomiting, weakness, wobbliness, collapse or seizures.</li>
              <li>If your dog is weak on the way, a vet or poison line may tell you to rub a little corn syrup or honey on its gums. Rub it on: do not pour it into the mouth.</li>
              <li>Do not make a weak, wobbly or collapsed dog vomit. Only make your dog sick if a vet tells you to.</li>
              <li>Liver failure can appear 12 to 72 hours later, even if your dog seems fine at first.</li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Xylitol content varies between brands and is often not printed, so treat this as an estimate. If xylitol (or birch sugar, E967) is listed first in the ingredients, the higher figure is more likely. If you cannot find out how much xylitol a sugar-free product contains, treat it as an emergency. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
