'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Choices, Select, UnitToggle, Result, BigNumber, Stats,
  DataTable, Advice, Callout, Disclaimer, ErrorText,
} from '../_components/ui'
import { toKg, parsePositive, G_PER_OZ, formatWeight, type WeightUnit } from '@/lib/tools-units'

type Stage = 'adult' | 'puppy'
type Activity = 'low' | 'typical' | 'active'
type PuppyAge = 'm2to4' | 'm4to6' | 'm6to9' | 'm9to12'
type Model = 'pmr' | 'barf'
type Meals = '1' | '2' | '3'
type AmountUnit = 'g' | 'oz' | 'lb'
type PartKey = 'muscle' | 'bone' | 'liver' | 'organ' | 'veg'

// Daily raw portion as a percentage of body weight. These are the rules of thumb
// shared across raw-feeding guides (common practice, not the result of a controlled
// study). Adults are fed on IDEAL body weight, puppies on CURRENT body weight.
const ADULT: Record<Activity, { label: string; description: string; pct: number }> = {
  low: { label: 'Low activity', description: 'Senior, couch lover or losing weight: 2%', pct: 2 },
  typical: { label: 'Typical adult', description: 'Daily walks and play: 2.5%', pct: 2.5 },
  active: { label: 'Very active', description: 'Working, sport or hiking dog: 3%', pct: 3 },
}

const PUPPY: Record<PuppyAge, { label: string; min: number; max: number }> = {
  m2to4: { label: '2–4 months', min: 8, max: 10 },
  m4to6: { label: '4–6 months', min: 6, max: 8 },
  m6to9: { label: '6–9 months', min: 4, max: 6 },
  m9to12: { label: '9–12 months', min: 3, max: 4 },
}

// Share of the whole diet by weight. PMR = prey model raw, BARF = biologically
// appropriate raw food. "Bone" is the weight of the bone itself, not of the bony cut.
const PARTS: Record<PartKey, { label: string; examples: string }> = {
  muscle: { label: 'Muscle meat', examples: 'Beef, chicken, turkey, lamb or pork meat, plus heart, gizzards and green tripe' },
  bone: { label: 'Raw edible bone', examples: 'Chicken necks, wings, backs or feet; turkey or duck necks for bigger dogs' },
  liver: { label: 'Liver', examples: 'Beef, lamb, pork, chicken or duck liver' },
  organ: { label: 'Other secreting organ', examples: 'Kidney, spleen, pancreas or brain' },
  veg: { label: 'Vegetables and fruit', examples: 'Puréed or lightly cooked greens, squash, broccoli, carrots, berries' },
}

const MODELS: Record<Model, { label: string; description: string; split: Partial<Record<PartKey, number>> }> = {
  pmr: {
    label: 'PMR (prey model)',
    description: '80% meat, 10% bone, 5% liver, 5% other organ',
    split: { muscle: 80, bone: 10, liver: 5, organ: 5 },
  },
  barf: {
    label: 'BARF',
    description: '70% meat, 10% bone, 5% liver, 5% other organ, 10% veg and fruit',
    split: { muscle: 70, bone: 10, liver: 5, organ: 5, veg: 10 },
  },
}

const MIN_KG = 0.5
const MAX_KG = 115

function amount(g: number, unit: AmountUnit): { value: string; unit: string } {
  if (unit === 'g') {
    if (g >= 1000) return { value: (g / 1000).toFixed(2), unit: 'kg' }
    return { value: g < 10 ? g.toFixed(1) : String(Math.round(g)), unit: 'g' }
  }
  const oz = g / G_PER_OZ
  if (unit === 'oz') return { value: oz < 10 ? oz.toFixed(1) : String(Math.round(oz)), unit: 'oz' }
  const lb = oz / 16
  return { value: lb < 0.1 ? lb.toFixed(3) : lb.toFixed(2), unit: 'lb' }
}

function fmt(g: number, unit: AmountUnit): string {
  const a = amount(g, unit)
  const oz = g / G_PER_OZ
  // Big ounce figures (weekly batches) are easier to read with pounds beside them.
  if (unit === 'oz' && oz >= 32) return `${a.value} oz (${(oz / 16).toFixed(1)} lb)`
  return `${a.value} ${a.unit}`
}

function fmtRange(lowG: number, highG: number, unit: AmountUnit): string {
  const lo = amount(lowG, unit)
  const hi = amount(highG, unit)
  return lo.unit === hi.unit ? `${lo.value}–${hi.value} ${hi.unit}` : `${fmt(lowG, unit)}–${fmt(highG, unit)}`
}

export default function Calculator() {
  const [stage, setStage] = useState<Stage>('adult')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [activity, setActivity] = useState<Activity>('typical')
  const [puppyAge, setPuppyAge] = useState<PuppyAge>('m4to6')
  const [model, setModel] = useState<Model>('pmr')
  const [meals, setMeals] = useState<Meals>('2')
  const [display, setDisplay] = useState<AmountUnit>('oz')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const w = parsePositive(weight)
  const kg = w !== null ? toKg(w, weightUnit) : null
  const valid = kg !== null && kg >= MIN_KG && kg <= MAX_KG

  let result: null | {
    kg: number
    pct: number
    rangeMin: number
    rangeMax: number
    perDay: number
    mealsN: number
    rows: { key: PartKey; pct: number; day: number }[]
  } = null

  if (submitted && valid) {
    const pct = stage === 'adult' ? ADULT[activity].pct : (PUPPY[puppyAge].min + PUPPY[puppyAge].max) / 2
    const rangeMin = stage === 'adult' ? 2 : PUPPY[puppyAge].min
    const rangeMax = stage === 'adult' ? 3 : PUPPY[puppyAge].max
    const perDay = (kg * 1000 * pct) / 100
    const split = MODELS[model].split
    result = {
      kg,
      pct,
      rangeMin,
      rangeMax,
      perDay,
      mealsN: Number(meals),
      rows: (Object.keys(split) as PartKey[]).map(key => ({ key, pct: split[key]!, day: (perDay * split[key]!) / 100 })),
    }
  }

  const main = result ? amount(result.perDay, display) : null

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Calculate raw portions →">
        <FieldGrid>
          <Field label="Your dog is" full>
            <Choices
              value={stage}
              onChange={v => { setStage(v); setMeals(v === 'puppy' ? '3' : '2'); reset() }}
              options={[
                { value: 'adult', label: 'An adult dog', description: 'Fully grown, fed on ideal weight' },
                { value: 'puppy', label: 'A puppy (2–12 months)', description: 'Still growing, fed on current weight' },
              ]}
            />
          </Field>

          <Field
            label={stage === 'adult' ? 'Ideal adult weight' : 'Current weight'}
            htmlFor="raw-weight"
            hint={
              stage === 'adult'
                ? <>The weight your dog should be, not its current weight if it is over or under. Not sure? Use the <Link href="/tools/dog-body-condition-score">body condition checker</Link>.</>
                : 'Weigh your puppy every 1–2 weeks and recalculate.'
            }
          >
            <NumberWithUnit
              id="raw-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); setDisplay(u === 'kg' ? 'g' : 'oz'); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 20' : 'e.g. 45'}
              unitLabel="Weight unit"
            />
          </Field>

          {stage === 'puppy' ? (
            <Field
              label="Puppy's age"
              htmlFor="raw-puppy-age"
              hint="Large and giant breeds that are still growing after 12 months stay on the 9–12 month amount. Ask your vet when to switch."
            >
              <Select
                id="raw-puppy-age"
                value={puppyAge}
                onChange={v => { setPuppyAge(v); reset() }}
                options={(Object.keys(PUPPY) as PuppyAge[]).map(k => ({
                  value: k,
                  label: `${PUPPY[k].label}: ${PUPPY[k].min}–${PUPPY[k].max}% of weight`,
                }))}
              />
            </Field>
          ) : (
            <Field label="Meals per day" htmlFor="raw-meals-adult">
              <Select
                id="raw-meals-adult"
                value={meals}
                onChange={v => { setMeals(v); reset() }}
                options={[
                  { value: '1', label: '1 meal' },
                  { value: '2', label: '2 meals' },
                  { value: '3', label: '3 meals' },
                ]}
              />
            </Field>
          )}

          {stage === 'adult' ? (
            <Field label="Activity level" full>
              <Choices
                value={activity}
                cols={3}
                onChange={v => { setActivity(v); reset() }}
                options={(Object.keys(ADULT) as Activity[]).map(k => ({ value: k, label: ADULT[k].label, description: ADULT[k].description }))}
              />
            </Field>
          ) : (
            <Field label="Meals per day" htmlFor="raw-meals-puppy" hint="Puppies under 6 months do best on 3 meals." full>
              <Select
                id="raw-meals-puppy"
                value={meals}
                onChange={v => { setMeals(v); reset() }}
                options={[
                  { value: '1', label: '1 meal' },
                  { value: '2', label: '2 meals' },
                  { value: '3', label: '3 meals' },
                ]}
              />
            </Field>
          )}

          <Field label="Raw feeding model" full>
            <Choices
              value={model}
              onChange={v => { setModel(v); reset() }}
              options={(Object.keys(MODELS) as Model[]).map(k => ({ value: k, label: MODELS[k].label, description: MODELS[k].description }))}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && (
        <ErrorText>Enter your dog&apos;s weight, between 1 and 250 lb (0.5 and 115 kg).</ErrorText>
      )}

      {result && main && (
        <Result title="Daily raw food portion">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
            <UnitToggle
              value={display}
              options={[{ value: 'oz', label: 'oz' }, { value: 'lb', label: 'lb' }, { value: 'g', label: 'g' }]}
              onChange={setDisplay}
              label="Show amounts in"
            />
          </div>
          <BigNumber
            value={main.value}
            unit={`${main.unit} a day`}
            sub={`${result.pct}% of ${stage === 'adult' ? 'ideal' : 'current'} weight, ${MODELS[model].label}`}
          />
          <Stats
            items={[
              { label: 'Per meal', value: fmt(result.perDay / result.mealsN, display), sub: `${result.mealsN} meal${result.mealsN > 1 ? 's' : ''} a day` },
              { label: 'Per week', value: fmt(result.perDay * 7, display), sub: 'for batch prep' },
              {
                label: 'Usual range',
                value: fmtRange((result.kg * 1000 * result.rangeMin) / 100, (result.kg * 1000 * result.rangeMax) / 100, display),
                sub: `${result.rangeMin}–${result.rangeMax}% a day`,
              },
            ]}
          />
          <DataTable
            columns={['Part of the bowl', 'Share', 'Per day', 'Per meal', 'Per week']}
            rows={result.rows.map(r => [
              PARTS[r.key].label,
              `${r.pct}%`,
              fmt(r.day, display),
              fmt(r.day / result.mealsN, display),
              fmt(r.day * 7, display),
            ])}
          />
          <Advice>
            <p><strong>What goes in each part</strong></p>
            <ul>
              {result.rows.map(r => (
                <li key={r.key}><strong>{PARTS[r.key].label}:</strong> {PARTS[r.key].examples}.</li>
              ))}
            </ul>
            <p>
              The bone figure is the weight of bone itself. A chicken neck is only part bone, so you need more neck by weight than the bone line shows, and the meat on it counts toward muscle meat. Liver and other organs are rich: feed small amounts several times a week and aim for the weekly total.
            </p>
          </Advice>

          {stage === 'puppy' && (
            <Callout tone="danger">
              <strong>Growing puppies need a vet check on raw.</strong> Too much or too little calcium, or the wrong calcium-to-phosphorus balance, can cause lasting bone and joint problems, especially in large and giant breeds. Ask your vet or a board-certified veterinary nutritionist to check the recipe before you start, and weigh your puppy every week or two.
            </Callout>
          )}

          <Callout tone="warn">
            <strong>Safety first.</strong> Never feed cooked bones: they splinter. Pick raw bones too big to swallow whole and supervise every bone meal. Raw meat often carries Salmonella and Listeria that can make people sick even when the dog looks fine, so wash hands, bowls and counters with hot soapy water and thaw meat in the fridge. Take extra care if young children, pregnant people, older adults or anyone with a weak immune system lives with you.
          </Callout>

          <Advice>
            <p><strong>Gaps to watch in home raw diets</strong></p>
            <ul>
              <li>Vitamin E, zinc and iodine are often short in meat, bone and organ alone.</li>
              <li>Chicken and pork are high in omega-6 fats. Some oily fish or fish oil helps balance them: see the <Link href="/tools/dog-omega-3-calculator">omega-3 calculator</Link>.</li>
              <li>Aim for balance over a week, not in every meal, and rotate at least three proteins.</li>
              <li>Check the portion against calories with the <Link href="/dog-food-calculator">dog food calculator</Link>, then adjust 10% at a time based on your dog&apos;s waistline.</li>
            </ul>
            <p>Weight used: {formatWeight(result.kg, weightUnit)}.</p>
          </Advice>

          <Disclaimer>
            Percentage feeding is a starting estimate. Dogs differ in metabolism, and raw foods differ in fat content, so watch your dog&apos;s body condition and adjust. A homemade raw diet is only complete if the recipe is balanced, which this calculator cannot check. Talk to your vet before switching diets.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
