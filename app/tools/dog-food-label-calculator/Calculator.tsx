'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, Choices, UnitToggle, Result, BigNumber, Stats,
  DataTable, Advice, Callout, Pill, Disclaimer, ErrorText, toolStyles,
} from '../_components/ui'
import { parsePositive, parseNonNegative, G_PER_OZ } from '@/lib/tools-units'

type Mode = 'calories' | 'drymatter'
type Measure = 'cup' | 'can'
type FoodType = 'dry' | 'wet'

// Modified Atwater factors (NRC 2006, as used in AAFCO's method for estimating the
// metabolizable energy of pet food): kcal per gram of protein, fat and carbohydrate.
const ATWATER = { protein: 3.5, fat: 8.5, carb: 3.5 }

// Ash is rarely on US labels. Typical values used when it is missing (estimates).
const ASH_DEFAULT: Record<FoodType, number> = { dry: 7, wet: 2 }

// AAFCO Dog Food Nutrient Profiles, minimums on a dry matter basis
// (the profiles assume a food with 4,000 kcal ME/kg).
const AAFCO = {
  adult: { protein: 18, fat: 5.5 },
  growth: { protein: 22.5, fat: 8.5 },
}

// Plausible ranges used only for validation and sanity warnings.
const KCAL_KG_MIN = 200
const KCAL_KG_MAX = 8000
const CUP_G_TYPICAL = { min: 70, max: 140 } // rough weight of a level 8 fl oz cup of kibble

/** 2.375 → "2⅜" (cups to the nearest eighth, cans to the nearest quarter) */
function fraction(n: number, denominator: 4 | 8): string {
  const rounded = Math.round(n * denominator) / denominator
  const whole = Math.floor(rounded)
  const rest = Math.round((rounded - whole) * denominator)
  const glyphs8 = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞']
  const glyph = denominator === 8 ? glyphs8[rest] : glyphs8[rest * 2]
  if (whole === 0 && !glyph) return n > 0 ? (denominator === 8 ? '<⅛' : '<¼') : '0'
  return `${whole > 0 ? whole : ''}${glyph}`
}

const n0 = (n: number) => Math.round(n).toLocaleString('en-US')
const n1 = (n: number) => n.toFixed(1)
const n2 = (n: number) => n.toFixed(2)

export default function Calculator() {
  const [mode, setMode] = useState<Mode>('calories')
  const [submitted, setSubmitted] = useState(false)
  const reset = () => setSubmitted(false)

  // Calories mode
  const [measure, setMeasure] = useState<Measure>('cup')
  const [kcalKg, setKcalKg] = useState('')
  const [kcalPer, setKcalPer] = useState('')
  const [gramsPer, setGramsPer] = useState('')
  const [target, setTarget] = useState('')

  // Dry matter mode
  const [foodType, setFoodType] = useState<FoodType>('dry')
  const [protein, setProtein] = useState('')
  const [fat, setFat] = useState('')
  const [fiber, setFiber] = useState('')
  const [moisture, setMoisture] = useState('')
  const [ash, setAsh] = useState(String(ASH_DEFAULT.dry))

  /* ---------------------------------------------------------- calories */
  const kk = parsePositive(kcalKg)
  const kp = parsePositive(kcalPer)
  const gp = parsePositive(gramsPer)
  const tg = target.trim() === '' ? null : parsePositive(target)
  const targetInvalid = target.trim() !== '' && tg === null
  const kcalKgOk = kk !== null && kk >= KCAL_KG_MIN && kk <= KCAL_KG_MAX
  const calValid = kcalKgOk && (kp !== null || gp !== null) && !targetInvalid

  let cal: null | {
    perG: number
    per100: number
    perOz: number
    perMeasure: number
    gPerMeasure: number
    weighedG: number | null
    cups: number | null
    grams: number | null
    target: number | null
  } = null

  if (mode === 'calories' && submitted && calValid) {
    const perG = kk / 1000
    const perMeasure = kp ?? perG * gp!
    const gPerMeasure = kp !== null ? kp / perG : gp!
    cal = {
      perG,
      per100: perG * 100,
      perOz: perG * G_PER_OZ,
      perMeasure,
      gPerMeasure,
      weighedG: kp !== null && gp !== null ? gp : null,
      cups: tg !== null ? tg / perMeasure : null,
      grams: tg !== null ? tg / perG : null,
      target: tg,
    }
  }

  /* -------------------------------------------------------- dry matter */
  const p = parseNonNegative(protein)
  const f = parseNonNegative(fat)
  const fi = parseNonNegative(fiber)
  const m = parseNonNegative(moisture)
  const a = parseNonNegative(ash)
  const dmFilled = p !== null && f !== null && fi !== null && m !== null && a !== null
  const dmSum = dmFilled ? p + f + fi + m + a : 0
  const dmValid = dmFilled && m < 95 && p + f > 0 && dmSum <= 100.5

  let dm: null | {
    factor: number
    nfe: number
    nfeClamped: boolean
    kcal100: number
    kcalKgDm: number
    split: { protein: number; fat: number; carb: number }
  } = null

  if (mode === 'drymatter' && submitted && dmValid) {
    const rawNfe = 100 - dmSum
    const nfe = Math.max(0, rawNfe)
    const kcal100 = ATWATER.protein * p + ATWATER.fat * f + ATWATER.carb * nfe
    const factor = 100 / (100 - m)
    dm = {
      factor,
      nfe,
      nfeClamped: rawNfe < 0,
      kcal100,
      kcalKgDm: kcal100 * 10 * factor,
      split: {
        protein: (ATWATER.protein * p) / kcal100 * 100,
        fat: (ATWATER.fat * f) / kcal100 * 100,
        carb: (ATWATER.carb * nfe) / kcal100 * 100,
      },
    }
  }

  const unitWord = measure === 'cup' ? 'cup' : 'can'
  const unitPlural = measure === 'cup' ? 'cups' : 'cans'
  const cupWeightOdd = cal !== null && measure === 'cup' && (cal.gPerMeasure < CUP_G_TYPICAL.min || cal.gPerMeasure > CUP_G_TYPICAL.max)
  const weighedMismatch = cal !== null && cal.weighedG !== null && Math.abs(cal.weighedG - cal.gPerMeasure) / cal.gPerMeasure > 0.15

  const applyEstimate = () => {
    if (!dm) return
    setKcalKg(String(Math.round(dm.kcal100 * 10)))
    setKcalPer('')
    setMeasure(foodType === 'wet' ? 'can' : 'cup')
    setMode('calories')
    setSubmitted(false)
  }

  const dmRow = (label: string, asFed: number, note?: string) => [
    <span key="l">{label}{note && <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-light)', fontWeight: 400 }}>{note}</span>}</span>,
    `${n1(asFed)}%`,
    dm ? `${n1(asFed * dm.factor)}%` : '',
  ]

  return (
    <>
      <div style={{ marginBottom: 20 }}>
        <Field label="What do you want to work out?">
          <Choices
            value={mode}
            onChange={v => { setMode(v); reset() }}
            options={[
              { value: 'calories', label: 'Calories per cup', description: 'From the kcal/kg on the bag, plus cups a day' },
              { value: 'drymatter', label: 'Dry matter and carbs', description: 'From the guaranteed analysis, plus estimated calories' },
            ]}
          />
        </Field>
      </div>

      {mode === 'calories' ? (
        <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Convert the label →">
          <FieldGrid>
            <Field label="Calories per kg (kcal/kg)" htmlFor="lbl-kcal-kg" hint="From the calorie statement, e.g. “3,650 kcal/kg”. Labels may say kcal ME/kg.">
              <NumberInput id="lbl-kcal-kg" value={kcalKg} onChange={v => { setKcalKg(v); reset() }} placeholder="e.g. 3650" min={0} />
            </Field>
            <Field label="Label gives calories per" >
              <UnitToggle
                value={measure}
                options={[{ value: 'cup', label: 'Cup (dry food)' }, { value: 'can', label: 'Can (wet food)' }]}
                onChange={v => { setMeasure(v); reset() }}
                label="Serving measure"
              />
            </Field>
            <Field label={`Calories per ${unitWord}`} htmlFor="lbl-kcal-per" hint="Usually printed next to the kcal/kg. Leave blank if missing.">
              <NumberInput id="lbl-kcal-per" value={kcalPer} onChange={v => { setKcalPer(v); reset() }} placeholder={measure === 'cup' ? 'e.g. 390' : 'e.g. 420'} min={0} />
            </Field>
            <Field
              label={`Grams per ${unitWord}`}
              htmlFor="lbl-grams-per"
              hint={measure === 'cup'
                ? 'Only needed if kcal per cup is missing. Weigh one level 8 oz measuring cup of the food.'
                : 'Only needed if kcal per can is missing. Use the net weight in grams.'}
            >
              <NumberInput id="lbl-grams-per" value={gramsPer} onChange={v => { setGramsPer(v); reset() }} placeholder={measure === 'cup' ? 'e.g. 105' : 'e.g. 374'} min={0} />
            </Field>
            <Field
              label="Daily calorie target (optional)"
              htmlFor="lbl-target"
              full
              hint={<>Not sure? The <Link href="/dog-food-calculator">dog food calculator</Link> works it out from weight, age and activity.</>}
            >
              <NumberInput id="lbl-target" value={target} onChange={v => { setTarget(v); reset() }} placeholder="e.g. 950 kcal a day" min={0} />
            </Field>
          </FieldGrid>
        </CalcForm>
      ) : (
        <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Work out dry matter →">
          <FieldGrid cols={3}>
            <Field label="Type of food" full>
              <Choices
                value={foodType}
                onChange={v => { setFoodType(v); setAsh(String(ASH_DEFAULT[v])); reset() }}
                options={[
                  { value: 'dry', label: 'Dry kibble', description: 'Usually about 10% moisture' },
                  { value: 'wet', label: 'Wet or canned', description: 'Usually 70–85% moisture' },
                ]}
              />
            </Field>
            <Field label="Crude protein (min) %" htmlFor="lbl-protein">
              <NumberInput id="lbl-protein" value={protein} onChange={v => { setProtein(v); reset() }} placeholder={foodType === 'dry' ? 'e.g. 26' : 'e.g. 9'} min={0} max={100} />
            </Field>
            <Field label="Crude fat (min) %" htmlFor="lbl-fat">
              <NumberInput id="lbl-fat" value={fat} onChange={v => { setFat(v); reset() }} placeholder={foodType === 'dry' ? 'e.g. 16' : 'e.g. 6'} min={0} max={100} />
            </Field>
            <Field label="Crude fiber (max) %" htmlFor="lbl-fiber">
              <NumberInput id="lbl-fiber" value={fiber} onChange={v => { setFiber(v); reset() }} placeholder={foodType === 'dry' ? 'e.g. 4' : 'e.g. 1.5'} min={0} max={100} />
            </Field>
            <Field label="Moisture (max) %" htmlFor="lbl-moisture">
              <NumberInput id="lbl-moisture" value={moisture} onChange={v => { setMoisture(v); reset() }} placeholder={foodType === 'dry' ? 'e.g. 10' : 'e.g. 78'} min={0} max={100} />
            </Field>
            <Field label="Ash %" htmlFor="lbl-ash" hint={`Rarely listed. ${ASH_DEFAULT[foodType]}% is a typical ${foodType === 'dry' ? 'dry' : 'wet'} food estimate.`}>
              <NumberInput id="lbl-ash" value={ash} onChange={v => { setAsh(v); reset() }} min={0} max={100} />
            </Field>
          </FieldGrid>
        </CalcForm>
      )}

      {mode === 'calories' && submitted && !calValid && (
        <ErrorText>
          {!kcalKgOk
            ? 'Enter the calories per kg from the bag (usually 3,000–4,500 for kibble and about 700–1,400 for wet food).'
            : targetInvalid
              ? 'The daily calorie target must be a number above zero, or leave it blank.'
              : `Enter the calories per ${unitWord}, or the grams per ${unitWord} if the label does not give calories.`}
        </ErrorText>
      )}

      {mode === 'drymatter' && submitted && !dmValid && (
        <ErrorText>
          {!dmFilled
            ? 'Enter protein, fat, fiber and moisture from the guaranteed analysis (use 0 for any that are not listed), and an ash value.'
            : m !== null && m >= 95
              ? 'Moisture must be under 95%.'
              : dmSum > 100.5
                ? `Those numbers add up to ${n1(dmSum)}%, which is more than 100%. Check each value on the label.`
                : 'Enter the protein and fat percentages from the label.'}
        </ErrorText>
      )}

      {cal && (
        <Result title="Your food, converted">
          {cal.cups !== null && cal.grams !== null && cal.target !== null ? (
            <BigNumber
              value={fraction(cal.cups, measure === 'cup' ? 8 : 4)}
              unit={`${cal.cups > 1 ? unitPlural : unitWord} a day`}
              sub={`${n0(cal.grams)} g (${n1(cal.grams / G_PER_OZ)} oz) for ${n0(cal.target)} kcal`}
            />
          ) : (
            <BigNumber value={n0(cal.perMeasure)} unit={`kcal per ${unitWord}`} sub={`${n0(cal.gPerMeasure)} g per ${unitWord}`} />
          )}
          <Stats
            items={[
              { label: `kcal per ${unitWord}`, value: n0(cal.perMeasure), sub: kp !== null ? 'from the label' : 'calculated' },
              { label: `Grams per ${unitWord}`, value: n0(cal.gPerMeasure), sub: kp !== null ? 'calculated from the label' : 'as you entered' },
              { label: 'kcal per 100 g', value: n0(cal.per100), sub: `${n2(cal.perG)} kcal per gram` },
              { label: 'kcal per ounce', value: n0(cal.perOz), sub: 'by weight' },
            ]}
          />
          {cal.cups !== null && (
            <Advice>
              <p>
                <strong>{fraction(cal.cups, measure === 'cup' ? 8 : 4)} {cal.cups > 1 ? unitPlural : unitWord} a day</strong> is {n2(cal.cups)} {unitPlural} exactly. Split it across meals, and take treats out of the same budget: the <Link href="/tools/dog-treat-calculator">treat calculator</Link> shows how much room to leave.
              </p>
              {measure === 'cup' && <p>Scoops are rarely a true 8 oz cup. Weighing {n0(cal.grams!)} g on a kitchen scale is more accurate than any scoop.</p>}
            </Advice>
          )}
          {cupWeightOdd && (
            <Callout tone="warn">
              <strong>Double-check the numbers.</strong> That works out to {n0(cal.gPerMeasure)} g per cup, while most kibble weighs roughly {CUP_G_TYPICAL.min}–{CUP_G_TYPICAL.max} g per level cup. A typo in the kcal/kg or kcal per cup is the usual cause.
            </Callout>
          )}
          {weighedMismatch && (
            <Callout>
              Your weighed {unitWord} was {n0(cal.weighedG!)} g, but the label implies {n0(cal.gPerMeasure)} g. The results use the label calories. If your scoop is fuller than a level cup, go by weight.
            </Callout>
          )}
          <Disclaimer>
            Label calories are calculated or tested by the maker and are close but not exact. Your dog&apos;s needs vary with age, activity and neutering, so check its weight every few weeks and adjust by about 10% at a time.
          </Disclaimer>
        </Result>
      )}

      {dm && p !== null && f !== null && fi !== null && m !== null && a !== null && (
        <Result title="Dry matter and estimated calories">
          <BigNumber value={n0(dm.kcal100 * 10)} unit="kcal/kg" sub="estimated, as fed" />
          <Stats
            items={[
              { label: 'kcal per 100 g', value: n0(dm.kcal100), sub: 'as fed' },
              { label: 'kcal/kg dry matter', value: n0(dm.kcalKgDm), sub: 'with the water removed' },
              { label: 'Protein', value: `${n1(p * dm.factor)}%`, sub: 'dry matter' },
              { label: 'Carbohydrate', value: `${n1(dm.nfe * dm.factor)}%`, sub: 'dry matter, by difference' },
            ]}
          />
          <DataTable
            columns={['Nutrient', 'As fed (label)', 'Dry matter']}
            rows={[
              dmRow('Protein', p, 'minimum on the label'),
              dmRow('Fat', f, 'minimum on the label'),
              dmRow('Fiber', fi, 'maximum on the label'),
              dmRow('Ash (minerals)', a, ash === String(ASH_DEFAULT[foodType]) ? 'typical estimate' : 'as entered'),
              dmRow('Carbohydrate (NFE)', dm.nfe, 'what is left over'),
              [<span key="l">Moisture<span style={{ display: 'block', fontSize: 12, color: 'var(--ink-light)', fontWeight: 400 }}>maximum on the label</span></span>, `${n1(m)}%`, '0%'],
            ]}
          />
          <Advice>
            <p>
              <strong>Where the calories come from:</strong> {Math.round(dm.split.protein)}% protein, {Math.round(dm.split.fat)}% fat, {Math.round(dm.split.carb)}% carbohydrate.
            </p>
            <p>
              <strong>Against AAFCO minimums</strong> (dry matter):{' '}
              protein {n1(p * dm.factor)}%{' '}
              {p * dm.factor >= AAFCO.growth.protein
                ? <Pill tone="green">meets adult and growth</Pill>
                : p * dm.factor >= AAFCO.adult.protein
                  ? <Pill tone="amber">meets adult only</Pill>
                  : <Pill tone="red">below adult</Pill>}
              {' '}· fat {n1(f * dm.factor)}%{' '}
              {f * dm.factor >= AAFCO.growth.fat
                ? <Pill tone="green">meets adult and growth</Pill>
                : f * dm.factor >= AAFCO.adult.fat
                  ? <Pill tone="amber">meets adult only</Pill>
                  : <Pill tone="red">below adult</Pill>}
            </p>
            <p style={{ fontSize: 13 }}>
              AAFCO minimums are {AAFCO.adult.protein}% protein and {AAFCO.adult.fat}% fat for adults, {AAFCO.growth.protein}% and {AAFCO.growth.fat}% for growth, on a dry matter basis for a food of 4,000 kcal/kg. The nutritional adequacy statement on the bag is the real test of whether a food is complete.
            </p>
          </Advice>
          {dm.nfeClamped && (
            <Callout tone="warn">
              The numbers leave no room for carbohydrate, so it is shown as 0%. That is normal for some meat-heavy wet foods where the label minimums and maximums overlap.
            </Callout>
          )}
          <button type="button" className={`${toolStyles.calcBtn} ${toolStyles.calcBtnSecondary}`} style={{ marginTop: 14 }} onClick={applyEstimate}>
            Use {n0(dm.kcal100 * 10)} kcal/kg to work out {foodType === 'wet' ? 'cans' : 'cups'} a day →
          </button>
          <Disclaimer>
            The guaranteed analysis lists minimums and maximums, not exact amounts, so every number here is an estimate. The modified Atwater formula tends to underestimate calories in highly digestible foods. If the bag has a calorie statement, trust it over this estimate.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
