'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Choices, Result, BigNumber, Stats,
  RiskBanner, Advice, Callout, Disclaimer, ErrorText, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, formatWeight, ML_PER_CUP, ML_PER_FL_OZ, type WeightUnit } from '@/lib/tools-units'

// ── Baseline ───────────────────────────────────────────────────────────────
// Maintenance water for a healthy adult dog: about 50 ml per kg a day, with
// 40–60 ml/kg/day as the normal range (standard small-animal maintenance
// figure used in veterinary nutrition and fluid-therapy references).
const ML_PER_KG = 50
const ML_PER_KG_LOW = 40
const ML_PER_KG_HIGH = 60

// More than 100 ml/kg/day is the usual veterinary definition of excessive
// thirst (polydipsia). That is about 1.5 fl oz per lb.
const POLYDIPSIA_ML_PER_KG = 100

/** A measured amount below this share of the low end of the estimate is worth a closer look (our own rough guide). */
const LOW_INTAKE_SHARE = 0.5

// ── Adjustments (estimates) ────────────────────────────────────────────────
type Activity = 'low' | 'moderate' | 'high'
type Weather = 'cool' | 'warm' | 'hot'
type Stage = 'adult' | 'puppy' | 'nursing'
type Diet = 'dry' | 'mixed' | 'wet'
type VolumeUnit = 'cup' | 'floz' | 'ml'

const ACTIVITY: Record<Activity, { label: string; description: string; factor: number }> = {
  low: { label: 'Low', description: 'Short walks, lots of naps', factor: 1.0 },
  moderate: { label: 'Moderate', description: '30–60 minutes of walks and play', factor: 1.15 },
  high: { label: 'High or working', description: 'Running, hiking, herding, sport', factor: 1.4 },
}

const WEATHER: Record<Weather, { label: string; description: string; factor: number }> = {
  cool: { label: 'Cool', description: 'Under 70°F (21°C)', factor: 1.0 },
  warm: { label: 'Warm', description: '70–85°F (21–29°C)', factor: 1.15 },
  hot: { label: 'Hot', description: 'Over 85°F (29°C) or humid', factor: 1.35 },
}

// Nursing mothers can need 2–3 × their usual water; 2.0 is the low end of that.
const STAGE: Record<Stage, { label: string; description: string; factor: number }> = {
  adult: { label: 'Adult or senior', description: 'Fully grown', factor: 1.0 },
  puppy: { label: 'Puppy', description: 'Still growing', factor: 1.1 },
  nursing: { label: 'Nursing mother', description: 'Feeding a litter', factor: 2.0 },
}

// Wet and fresh foods are about 75–80% moisture, so a dog eating them gets a
// large part of its water from the food and drinks less from the bowl.
const DIET: Record<Diet, { label: string; description: string; bowlShare: number }> = {
  dry: { label: 'Dry kibble', description: 'All water comes from the bowl', bowlShare: 1.0 },
  mixed: { label: 'Mix of dry and wet', description: 'About a quarter comes from food', bowlShare: 0.75 },
  wet: { label: 'Wet, fresh or raw', description: 'About half comes from food', bowlShare: 0.5 },
}

const VOLUME_UNITS = [
  { value: 'cup' as const, label: 'cups' },
  { value: 'floz' as const, label: 'fl oz' },
  { value: 'ml' as const, label: 'ml' },
]
const ML_PER: Record<VolumeUnit, number> = { cup: ML_PER_CUP, floz: ML_PER_FL_OZ, ml: 1 }

const QUARTERS = ['', '¼', '½', '¾']
/** Cups to the nearest quarter, no unit: 3.3 → "3¼" */
function cupNumber(ml: number): string {
  const quarters = Math.round(ml / ML_PER_CUP * 4)
  if (quarters === 0) return '¼'
  const whole = Math.floor(quarters / 4)
  return `${whole > 0 ? whole : ''}${QUARTERS[quarters % 4]}`
}
const cupUnit = (ml: number) => (Math.round(ml / ML_PER_CUP * 4) > 4 ? 'cups' : 'cup')
const cups = (ml: number) => `${cupNumber(ml)} ${cupUnit(ml)}`
const flOz = (ml: number) => `${Math.round(ml / ML_PER_FL_OZ)} fl oz`
const mlText = (ml: number) => `${(Math.round(ml / 10) * 10).toLocaleString('en-US')} ml`

const linkStyle: CSSProperties = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' }
function ToolLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} style={linkStyle}>{children}</Link>
}

type Verdict = { level: RiskLevel; title: string; body: string }

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('lb')
  const [activity, setActivity] = useState<Activity>('moderate')
  const [weather, setWeather] = useState<Weather>('cool')
  const [stage, setStage] = useState<Stage>('adult')
  const [diet, setDiet] = useState<Diet>('dry')
  const [drank, setDrank] = useState('')
  const [drankUnit, setDrankUnit] = useState<VolumeUnit>('cup')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const w = parsePositive(weight)
  const kg = w !== null ? toKg(w, unit) : null
  const drankGiven = drank.trim() !== ''
  const d = parsePositive(drank)

  let error: string | null = null
  if (kg === null || kg > 120) error = 'Enter your dog\'s weight (up to 265 lb or 120 kg).'
  else if (drankGiven && d === null) error = 'Enter how much your dog drank as a number, or leave that field blank.'

  let result: null | {
    kg: number
    total: number
    bowl: number
    bowlLow: number
    bowlHigh: number
    limit: number
    measured: number | null
    verdict: Verdict | null
  } = null

  if (submitted && !error && kg !== null) {
    const factor = ACTIVITY[activity].factor * WEATHER[weather].factor * STAGE[stage].factor
    const share = DIET[diet].bowlShare
    const total = kg * ML_PER_KG * factor
    const bowl = total * share
    const bowlLow = kg * ML_PER_KG_LOW * factor * share
    const bowlHigh = kg * ML_PER_KG_HIGH * factor * share
    const limit = kg * POLYDIPSIA_ML_PER_KG
    const measured = drankGiven && d !== null ? d * ML_PER[drankUnit] : null

    let verdict: Verdict | null = null
    if (measured !== null) {
      const perKg = Math.round(measured / kg)
      if (stage === 'nursing') {
        verdict = measured < bowlLow * LOW_INTAKE_SHARE
          ? { level: 'moderate', title: 'Less than a nursing mother usually needs', body: 'Make sure fresh water is within reach of her bed, offer it often and add water to her food. If she is drinking little, eating little or seems weak, call your vet today.' }
          : { level: 'none', title: 'Plenty of water, as a nursing mother needs', body: 'Mothers feeding a litter can drink two to three times their usual amount. Keep the bowl full and close to her, and never limit it.' }
      } else if (measured > limit) {
        verdict = {
          level: 'high',
          title: `About ${perKg} ml per kg: more than normal`,
          body: 'That is above the 100 ml/kg line vets use for excessive thirst. Common causes include kidney disease, diabetes and Cushing\'s disease, and some medicines such as steroids. In an unspayed female that seems unwell, a womb infection (pyometra) is possible and needs a vet the same day. If today was very hot or very active, measure again on an ordinary day. If it is still high, book a vet visit and bring a fresh urine sample if you can.',
        }
      } else if (measured > bowlHigh) {
        verdict = {
          level: 'moderate',
          title: `About ${perKg} ml per kg: on the high side`,
          body: 'Above the range expected for your dog but under the 100 ml/kg line for excessive thirst. Salty treats, a switch to dry food, heat or extra exercise can explain it. Measure again over two or three ordinary days, and see your vet if it keeps climbing or your dog is also peeing more, losing weight or off its food.',
        }
      } else if (measured < bowlLow * LOW_INTAKE_SHARE) {
        verdict = {
          level: 'moderate',
          title: `About ${perKg} ml per kg: less than expected`,
          body: 'Well under the estimate for your dog. That can be fine on a cool, quiet day or if your dog drinks from other places. Check the dehydration signs below, and call your vet if your dog is also tired, off its food, vomiting or has diarrhea.',
        }
      } else {
        verdict = {
          level: 'none',
          title: `About ${perKg} ml per kg: in the normal range`,
          body: 'Your dog is drinking about what we would expect for its size, activity, weather and diet.',
        }
      }
    }

    result = { kg, total, bowl, bowlLow, bowlHigh, limit, measured, verdict }
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Calculate daily water →">
        <FieldGrid>
          <Field label="Dog's weight" htmlFor="water-weight">
            <NumberWithUnit
              id="water-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={unit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setUnit(u); reset() }}
              placeholder={unit === 'kg' ? 'e.g. 18' : 'e.g. 40'}
              unitLabel="Weight unit"
            />
          </Field>
          <Field
            label="Water drunk in 24 hours (optional)"
            htmlFor="water-drank"
            hint="Measure what goes in the bowl and what is left a day later."
          >
            <NumberWithUnit
              id="water-drank"
              value={drank}
              onChange={v => { setDrank(v); reset() }}
              unit={drankUnit}
              units={VOLUME_UNITS}
              onUnitChange={u => { setDrankUnit(u); reset() }}
              placeholder={drankUnit === 'ml' ? 'e.g. 900' : drankUnit === 'floz' ? 'e.g. 30' : 'e.g. 4'}
              unitLabel="Volume unit"
            />
          </Field>
          <Field label="Activity" full>
            <Choices
              cols={3}
              value={activity}
              onChange={v => { setActivity(v); reset() }}
              options={(Object.keys(ACTIVITY) as Activity[]).map(k => ({ value: k, label: ACTIVITY[k].label, description: ACTIVITY[k].description }))}
            />
          </Field>
          <Field label="Weather" full>
            <Choices
              cols={3}
              value={weather}
              onChange={v => { setWeather(v); reset() }}
              options={(Object.keys(WEATHER) as Weather[]).map(k => ({ value: k, label: WEATHER[k].label, description: WEATHER[k].description }))}
            />
          </Field>
          <Field label="Life stage" full>
            <Choices
              cols={3}
              value={stage}
              onChange={v => { setStage(v); reset() }}
              options={(Object.keys(STAGE) as Stage[]).map(k => ({ value: k, label: STAGE[k].label, description: STAGE[k].description }))}
            />
          </Field>
          <Field label="Main food" full>
            <Choices
              cols={3}
              value={diet}
              onChange={v => { setDiet(v); reset() }}
              options={(Object.keys(DIET) as Diet[]).map(k => ({ value: k, label: DIET[k].label, description: DIET[k].description }))}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Your dog's daily water">
          <BigNumber
            value={cupNumber(result.bowl)}
            unit={`${cupUnit(result.bowl)} a day`}
            sub={`${flOz(result.bowl)} · ${mlText(result.bowl)} from the water bowl`}
          />
          <Stats
            items={[
              { label: 'Normal range', value: `${cupNumber(result.bowlLow)}–${cups(result.bowlHigh)}`, sub: `${Math.round(result.bowlLow / ML_PER_FL_OZ)}–${flOz(result.bowlHigh)} from the bowl` },
              { label: 'Total water need', value: cups(result.total), sub: diet === 'dry' ? 'all of it from the bowl' : `${flOz(result.total)}, including water in food` },
              stage === 'nursing'
                ? { label: 'Too much above', value: 'No limit', sub: 'nursing mothers need far more' }
                : { label: 'Too much above', value: cups(result.limit), sub: `${flOz(result.limit)} (100 ml per kg)` },
            ]}
          />

          {result.verdict && (
            <div style={{ marginTop: 12 }}>
              <RiskBanner level={result.verdict.level} title={result.verdict.title}>
                {result.verdict.body}
              </RiskBanner>
            </div>
          )}

          {stage === 'nursing' && (
            <Callout tone="warn">
              <strong>Never restrict water for a nursing mother.</strong> Her needs can reach two to three times normal as the puppies grow and drink more milk. Keep fresh water right beside her bed, and call your vet if she stops drinking or eating, trembles or seems restless and weak.
            </Callout>
          )}

          <Advice>
            <p><strong>Keeping the bowl right</strong></p>
            <ul>
              <li>Fill the bowl with about {cups(result.bowl / 2)} morning and evening, and top it up whenever it runs low. Water should always be available.</li>
              <li>Pick a bowl that holds at least that much, so two fills a day cover your dog. Wash it daily: slimy bowls put some dogs off drinking.</li>
              <li>On walks and car trips, carry water and offer a drink at every break, more often in the heat.</li>
              {weather === 'hot' && (
                <li>Hot days raise the risk of heatstroke. Walk early or late, and if your dog is panting hard and seems wobbly, check it with the <ToolLink href="/tools/dog-temperature-checker">Dog Temperature Checker</ToolLink>.</li>
              )}
            </ul>
            <p><strong>Signs your dog needs more water</strong></p>
            <ul>
              <li>Dry or tacky gums. Press a gum with your finger: the pink color should come back within about 2 seconds.</li>
              <li>Skin tent: gently lift the skin between the shoulder blades. It should drop back at once, not stay up.</li>
              <li>Sunken, dull eyes, thick saliva, tiredness, and dark or very little urine.</li>
            </ul>
            <p>A dog with these signs that cannot keep water down needs a vet today.</p>
          </Advice>

          <Disclaimer>
            Weight used: {formatWeight(result.kg, unit)}. These amounts are estimates for a healthy dog. Individual dogs vary, and food moisture, salt and medicines all change thirst. For portion sizes, see the <ToolLink href="/dog-food-calculator">Dog Food Calculator</ToolLink>.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
