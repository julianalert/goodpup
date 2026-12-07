'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Choices, Result, BigNumber, Stats,
  Advice, Callout, Disclaimer, ErrorText,
} from '../_components/ui'
import { toKg, parsePositive, parseNonNegative, formatWeight, type WeightUnit } from '@/lib/tools-units'

type Goal = 'wellness' | 'skin' | 'joints' | 'heart' | 'kidney'
type Form = 'capsule' | 'pump' | 'ml' | 'tsp'

// Combined EPA + DHA in mg per kg of body weight per day. Typical doses used in
// veterinary practice and the clinical literature for each purpose; a vet may
// choose differently for an individual dog.
const GOALS: Record<Goal, { label: string; description: string; mgPerKg: number; epa?: number; dha?: number }> = {
  wellness: { label: 'General wellness', description: '50 mg/kg a day', mgPerKg: 50 },
  skin: { label: 'Skin and coat', description: 'Itchy skin, dull coat: 75 mg/kg', mgPerKg: 75 },
  joints: { label: 'Joints and arthritis', description: 'Stiffness, osteoarthritis: 100 mg/kg', mgPerKg: 100 },
  // About 40 mg/kg EPA + 25 mg/kg DHA, as used by veterinary cardiologists
  heart: { label: 'Heart disease', description: 'About 40 EPA + 25 DHA: 65 mg/kg', mgPerKg: 65, epa: 40, dha: 25 },
  kidney: { label: 'Kidney disease', description: '60 mg/kg a day', mgPerKg: 60 },
}

// NRC 2006 safe upper limit for EPA + DHA in adult dogs: 370 mg × kg^0.75 a day.
const SUL_FACTOR = 370
const SUL_EXPONENT = 0.75

// How each product form is measured and rounded. `fine` is used for very small doses.
const FORMS: Record<Form, { label: string; one: string; many: string; step: number; fine: number }> = {
  capsule: { label: 'Capsule or softgel', one: 'capsule', many: 'capsules', step: 1, fine: 1 },
  pump: { label: 'Pump (liquid)', one: 'pump', many: 'pumps', step: 0.5, fine: 0.5 },
  ml: { label: 'Milliliter (liquid)', one: 'ml', many: 'ml', step: 0.5, fine: 0.1 },
  tsp: { label: 'Teaspoon (liquid)', one: 'teaspoon', many: 'teaspoons', step: 0.25, fine: 0.125 },
}

const MIN_KG = 0.5
const MAX_KG = 115
const MAX_MG_PER_UNIT = 10000

function roundUnits(x: number, form: Form): number {
  const { step, fine } = FORMS[form]
  const s = x < step ? fine : step
  return Math.max(fine, Math.round(x / s) * s)
}

const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞']

function formatUnits(n: number, form: Form): string {
  const { one, many } = FORMS[form]
  let num: string
  if (form === 'ml') {
    num = Number.isInteger(n) ? String(n) : n.toFixed(1)
  } else if (form === 'capsule') {
    num = String(n)
  } else {
    const whole = Math.floor(n)
    const glyph = EIGHTHS[Math.round((n - whole) * 8)]
    num = `${whole > 0 ? whole : ''}${glyph}` || '0'
  }
  return `${num} ${n <= 1 ? one : many}`
}

const mg = (n: number) => `${Math.round(n).toLocaleString('en-US')} mg`
/** Targets and limits to the nearest 10 mg, as in the dose chart */
const mg10 = (n: number) => mg(Math.round(n / 10) * 10)

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [goal, setGoal] = useState<Goal>('wellness')
  const [form, setForm] = useState<Form>('capsule')
  const [epa, setEpa] = useState('')
  const [dha, setDha] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const w = parsePositive(weight)
  const kg = w !== null ? toKg(w, weightUnit) : null
  const weightOk = kg !== null && kg >= MIN_KG && kg <= MAX_KG

  const productEntered = epa.trim() !== '' || dha.trim() !== ''
  const e = epa.trim() === '' ? 0 : parseNonNegative(epa)
  const d = dha.trim() === '' ? 0 : parseNonNegative(dha)
  const productOk = !productEntered || (e !== null && d !== null && e + d > 0 && e + d <= MAX_MG_PER_UNIT)
  const valid = weightOk && productOk

  let result: null | {
    kg: number
    goalDose: number
    target: number
    sul: number
    capped: boolean
    product: null | {
      perUnit: number
      epaPerUnit: number
      dhaPerUnit: number
      units: number
      start: number
      delivered: number
    }
  } = null

  if (submitted && valid) {
    const goalDose = GOALS[goal].mgPerKg * kg
    const sul = SUL_FACTOR * Math.pow(kg, SUL_EXPONENT)
    const target = Math.min(goalDose, sul)
    let product = null
    if (productEntered && e !== null && d !== null) {
      const perUnit = e + d
      const units = roundUnits(target / perUnit, form)
      product = {
        perUnit,
        epaPerUnit: e,
        dhaPerUnit: d,
        units,
        start: roundUnits(units / 2, form),
        delivered: units * perUnit,
      }
    }
    result = { kg, goalDose, target, sul, capped: goalDose > sul, product }
  }

  const g = GOALS[goal]
  const unit = FORMS[form]

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Calculate the dose →">
        <FieldGrid>
          <Field label="Dog's weight" htmlFor="o3-weight">
            <NumberWithUnit
              id="o3-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 25' : 'e.g. 55'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field label="Your product comes in" htmlFor="o3-form">
            <Select
              id="o3-form"
              value={form}
              onChange={v => { setForm(v); reset() }}
              options={(Object.keys(FORMS) as Form[]).map(k => ({ value: k, label: FORMS[k].label }))}
            />
          </Field>
          <Field label="Main reason for omega-3" full>
            <Choices
              value={goal}
              onChange={v => { setGoal(v); reset() }}
              options={(Object.keys(GOALS) as Goal[]).map(k => ({ value: k, label: GOALS[k].label, description: GOALS[k].description }))}
            />
          </Field>
          <Field label={`EPA per ${unit.one} (mg)`} htmlFor="o3-epa" hint="Optional. From the Supplement Facts panel.">
            <NumberInput id="o3-epa" value={epa} onChange={v => { setEpa(v); reset() }} placeholder="e.g. 180" min={0} />
          </Field>
          <Field label={`DHA per ${unit.one} (mg)`} htmlFor="o3-dha" hint="Not the total fish oil amount.">
            <NumberInput id="o3-dha" value={dha} onChange={v => { setDha(v); reset() }} placeholder="e.g. 120" min={0} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && (
        <ErrorText>
          {!weightOk
            ? 'Enter your dog\'s weight, between 1 and 250 lb (0.5 and 115 kg).'
            : `Enter the EPA and DHA in one ${unit.one} as numbers in mg (use 0 if one is not listed), or leave both blank.`}
        </ErrorText>
      )}

      {result && (
        <Result title="Daily omega-3 dose">
          <BigNumber
            value={mg10(result.target)}
            unit="EPA + DHA a day"
            sub={result.capped ? 'capped at the NRC safe upper limit' : `${g.mgPerKg} mg per kg for ${g.label.toLowerCase()}`}
          />
          <Stats
            items={[
              ...(g.epa && g.dha
                ? [
                    { label: 'EPA', value: mg10(g.epa * result.kg), sub: `${g.epa} mg/kg` },
                    { label: 'DHA', value: mg10(g.dha * result.kg), sub: `${g.dha} mg/kg` },
                  ]
                : []),
              ...(result.product
                ? [
                    {
                      label: 'Your product',
                      value: formatUnits(result.product.units, form),
                      sub: `${mg(result.product.delivered)} a day, ${Math.round((result.product.delivered / result.target) * 100)}% of target`,
                    },
                    {
                      label: 'First week',
                      value: formatUnits(result.product.start, form),
                      sub: result.product.start === result.product.units ? 'or every other day, to start' : 'about half, to start',
                    },
                  ]
                : []),
              { label: 'Safe upper limit', value: mg10(result.sul), sub: 'NRC 2006, per day' },
            ]}
          />

          {result.capped && (
            <Callout tone="warn">
              <strong>The cap applied.</strong> {g.mgPerKg} mg/kg would be {mg10(result.goalDose)} a day, above the NRC safe upper limit of {mg10(result.sul)} for a dog this size. The dose shown is the limit. Ask your vet before going higher.
            </Callout>
          )}

          {result.product && result.product.delivered > result.sul && (
            <Callout tone="danger">
              <strong>Above the safe upper limit.</strong> Even the smallest practical amount of this product gives {mg(result.product.delivered)} a day. Choose a less concentrated product or a liquid you can measure in smaller amounts.
            </Callout>
          )}

          {result.product && result.product.delivered <= result.sul && result.product.delivered > result.target * 1.5 && (
            <Callout tone="warn">
              <strong>This product is strong for your dog.</strong> One {unit.one} is well above the target. A liquid you can measure in small amounts, or a product made for small dogs, will be easier to dose.
            </Callout>
          )}

          {result.product && g.epa && g.dha && (
            <Advice>
              <p>
                <strong>EPA and DHA split:</strong> your product gives {mg(result.product.units * result.product.epaPerUnit)} EPA and {mg(result.product.units * result.product.dhaPerUnit)} DHA a day, against a target of about {mg10(g.epa * result.kg)} and {mg10(g.dha * result.kg)}. Products with more EPA than DHA fit the heart dose best.
              </p>
            </Advice>
          )}

          <Callout>
            <strong>“1,000 mg fish oil” is not the dose.</strong> That is the weight of the whole capsule. A typical 1,000 mg capsule holds only about 300 mg of EPA + DHA. Always add up the EPA and DHA lines on the label.
          </Callout>

          <Advice>
            <p><strong>How to start</strong></p>
            <ul>
              <li>Give about half the dose for the first week, with a meal, then build up.</li>
              <li>Common side effects are fishy breath, loose stools and an upset stomach. Splitting the dose over two meals helps.</li>
              <li>At high doses fish oil can slow blood clotting. Tell your vet your dog takes it before any surgery.</li>
              <li>Ask your vet first if your dog takes blood thinners or other medicines, or has had pancreatitis.</li>
              <li>Fish oil has calories: a teaspoon is about 40 kcal. Account for it with the <Link href="/tools/dog-treat-calculator">treat calculator</Link>.</li>
              <li>Flaxseed, chia and other plant oils give ALA, which dogs convert to EPA and DHA very poorly. They do not count toward this dose.</li>
            </ul>
            <p>Weight used: {formatWeight(result.kg, weightUnit)}.</p>
          </Advice>

          <Disclaimer>
            These are typical veterinary dosing ranges, not a prescription. Your vet may choose a different dose for your dog, especially for heart, kidney or joint disease. Check with your vet before starting any supplement.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
