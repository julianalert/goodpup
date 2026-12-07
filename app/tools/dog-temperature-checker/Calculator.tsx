'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, Choices, Checkboxes, Result, BigNumber, Stats,
  RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { cToF, fToC, parsePositive, type TempUnit } from '@/lib/tools-units'

// Rectal temperature bands for adult dogs. The normal range (101.0–102.5°F,
// 38.3–39.2°C) is the reference range given by the Merck Veterinary Manual.
// The fever, heatstroke and hypothermia cut-offs follow standard small-animal
// emergency and critical care guidance. Each number is the lowest reading of a
// band, in °F and the matching °C.
const BAND_START_F = [98.0, 99.5, 101.0, 102.6, 103.5, 105.0, 106.0]
const BAND_START_C = [36.7, 37.5, 38.3, 39.3, 39.7, 40.6, 41.1]
const NORMAL_BAND = 3

// Armpit (axillary) readings run about 1–2°F lower than rectal. We add the
// smaller figure, 1°F (0.56°C), so a fever is never hidden by the correction.
const ARMPIT_OFFSET_F = 1

// Pre-labor drop: in late pregnancy a rectal temperature below about 99°F
// (37.2°C) usually means labor within 24 hours (veterinary reproduction texts).
const LABOR_DROP_F = 99.0

// On a hot day, 104°F (40°C) or more is treated as possible heatstroke
// (emergency medicine guidance), one band earlier than the usual 105°F.
const HEAT_RISK_F = 104.0

// Stop active cooling at about 103°F (39.4°C) so the dog does not overshoot
// into hypothermia (Merck Veterinary Manual heatstroke first aid).
const STOP_COOLING = '103°F (39.4°C)'

// Readings outside this window are treated as typos or the wrong unit.
const MIN_F = 80
const MAX_F = 113

type Method = 'rectal' | 'ear' | 'armpit' | 'forehead'
type Context = 'exercise' | 'hot' | 'pregnant' | 'surgery'

const METHODS: { value: Method; label: string; description: string }[] = [
  { value: 'rectal', label: 'Rectal', description: 'The most accurate method' },
  { value: 'ear', label: 'Ear (pet ear thermometer)', description: 'Close to rectal if done properly' },
  { value: 'armpit', label: 'Armpit', description: 'Reads 1–2°F low, so we add 1°F' },
  { value: 'forehead', label: 'No-contact forehead', description: 'Not reliable on dogs' },
]

const CONTEXTS: { value: Context; label: string }[] = [
  { value: 'exercise', label: 'Just exercised or got excited' },
  { value: 'hot', label: 'Hot day, hot car or hot room' },
  { value: 'pregnant', label: 'Heavily pregnant, near the due date' },
  { value: 'surgery', label: 'Had surgery in the last 2 weeks' },
]

const BANDS = [
  { label: 'Very low', color: '#2B5C8A' },
  { label: 'Low', color: '#4C7FB0' },
  { label: 'Slightly low', color: '#8DB2D4' },
  { label: 'Normal', color: RISK_COLOR.none },
  { label: 'Mildly high', color: RISK_COLOR.moderate },
  { label: 'Fever', color: RISK_COLOR.high },
  { label: 'Emergency', color: RISK_COLOR.critical },
  { label: 'Critical', color: '#4A0F0A' },
]

const COOLING_STEPS = [
  'Move your dog somewhere cool and shaded, with air conditioning or a fan if you can.',
  'Pour or sponge cool water, not ice-cold water, over the belly, armpits, groin and paws. Ice water narrows blood vessels and slows cooling.',
  'Do not leave wet towels on your dog: they trap heat. Wet the coat, then let the air move over it.',
  'Offer small sips of cool water. Do not force a weak dog to drink.',
  `Stop cooling once the temperature reaches ${STOP_COOLING}, and go to the vet even if your dog seems better. Heatstroke can damage organs hours later.`,
]

const NO_HUMAN_MEDS =
  'Do not give fever medicine made for people. Acetaminophen (Tylenol), ibuprofen (Advil, Motrin), naproxen (Aleve) and aspirin can all poison dogs.'

type Verdict = { level: RiskLevel; title: string; body: string; steps: string[] }

function bandOf(value: number, unit: TempUnit): number {
  const starts = unit === 'F' ? BAND_START_F : BAND_START_C
  let band = 0
  starts.forEach((start, i) => {
    if (value >= start) band = i + 1
  })
  return band
}

function assess(band: number, tempF: number, ctx: Context[], method: Method): Verdict {
  const has = (c: Context) => ctx.includes(c)

  // Very low: below 98°F (36.7°C)
  if (band === 0) {
    return {
      level: 'critical',
      title: 'Too low: possible hypothermia. Warm your dog and go to a vet now',
      body: has('pregnant')
        ? 'This is lower than the normal drop before labor. A body temperature this low slows the heart and the brain. Call your vet or an emergency clinic on the way.'
        : 'A body temperature this low slows the heart and the brain. Small dogs, puppies, old dogs and dogs that got wet in the cold lose heat fastest. Call your vet or an emergency clinic on the way.',
      steps: [
        'Dry your dog if it is wet and wrap it in a dry blanket or towel.',
        'Warm it slowly: warm (not hot) water bottles wrapped in a towel against the chest and belly, and a warm car.',
        'Do not put a heating pad or hair dryer directly on the skin. Cold skin burns easily.',
        'Check the temperature every 10 minutes on the way if someone else can drive.',
      ],
    }
  }

  // Low: 98.0–99.4°F (36.7–37.4°C)
  if (band === 1) {
    if (has('pregnant') && tempF < LABOR_DROP_F) {
      return {
        level: 'moderate',
        title: 'Below 99°F (37.2°C): labor usually starts within 24 hours',
        body: 'In a dog near her due date, this drop is expected. Most dogs start to whelp within a day of it. Let your vet know, and keep the whelping area warm and quiet.',
        steps: [
          'Call your vet if no puppy arrives within 24 hours of the drop.',
          'Call straight away if she strains hard for 30 minutes without a puppy, or if she seems very weak or unwell.',
          'Green or black discharge before the first puppy is born also means call now.',
          'Take her temperature every few hours so you can tell your vet exactly when it dropped.',
        ],
      }
    }
    if (has('pregnant')) {
      return {
        level: 'low',
        title: 'Low, and close to the drop that comes before labor',
        body: 'In a dog near her due date, the temperature often falls below 99°F (37.2°C) in the day before labor. Keep checking it two or three times a day.',
        steps: [
          'Take her temperature again in a few hours, always the same way.',
          'Once it is below 99°F (37.2°C), labor usually starts within 24 hours.',
          'Call your vet if she is weak, shivering, not eating or seems unwell.',
        ],
      }
    }
    return {
      level: 'high',
      title: 'Low temperature: call your vet today',
      body: 'This is below normal. It can be a reading error, but it can also mean shock, illness or cold. Check again carefully, and call your vet if it is still low.',
      steps: [
        'Take the temperature again in 15 minutes with a rectal thermometer, holding it in place until it beeps.',
        'Keep your dog warm and dry in the meantime.',
        'If it is still below 99.5°F (37.5°C), call your vet today.',
        'Go now if your dog is weak, shivering hard, has pale gums or is not responding normally.',
        ...(has('surgery') ? ['Your dog had surgery recently: call the clinic that did it.'] : []),
      ],
    }
  }

  // Slightly low: 99.5–100.9°F (37.5–38.2°C)
  if (band === 2) {
    return {
      level: 'low',
      title: has('pregnant') ? 'Slightly low: labor may be getting close' : 'Slightly low: check again',
      body: has('pregnant')
        ? 'A dog near her due date often runs a little low as labor approaches. The real signal is a drop below about 99°F (37.2°C).'
        : 'Readings taken too fast or not deep enough often come out a little low. A quiet dog asleep in a cool room can also read slightly low.',
      steps: [
        'Take the temperature again in 15 minutes, holding the thermometer in place until it beeps.',
        has('pregnant')
          ? 'Keep checking her two or three times a day. Below 99°F (37.2°C), labor usually starts within 24 hours.'
          : 'If it stays below 101°F (38.3°C) and your dog seems cold, quiet or unwell, call your vet.',
        ...(has('surgery') ? ['After surgery, a low temperature can mean your dog is not recovering well. Call the clinic if it stays low.'] : []),
      ],
    }
  }

  // Normal: 101.0–102.5°F (38.3–39.2°C)
  if (band === NORMAL_BAND) {
    if (method === 'forehead') {
      return {
        level: 'low',
        title: 'In the normal range, but this method is not reliable',
        body: 'No-contact thermometers are made for human skin. Fur and room temperature throw them off, so a fever can be missed. If your dog seems unwell, check with a rectal thermometer.',
        steps: ['Take a rectal temperature to be sure.', 'Call your vet if your dog seems unwell, whatever the number says.'],
      }
    }
    return {
      level: 'none',
      title: 'Normal temperature',
      body: 'A healthy dog runs between 101.0 and 102.5°F (38.3–39.2°C), warmer than people do. A normal temperature does not rule out illness, so trust what you see too.',
      steps: [
        'If your dog seems unwell, note the other signs and call your vet.',
        ...(has('pregnant') ? ['Near the due date, keep checking two or three times a day. A drop below 99°F (37.2°C) usually means labor within 24 hours.'] : []),
      ],
    }
  }

  // Mildly high: 102.6–103.4°F (39.3–39.6°C)
  if (band === 4) {
    if (has('hot')) {
      return {
        level: 'moderate',
        title: 'Mildly high on a hot day: start cooling your dog now',
        body: 'Heat stress can climb fast. Cool your dog down and check again in 15 minutes.',
        steps: [
          'Move your dog into shade or air conditioning and offer water.',
          'Wet the coat with cool, not ice-cold, water and let a fan blow over it.',
          'Check again in 15 minutes.',
          'Go to a vet now if it reaches 104°F (40°C), or if your dog is weak, wobbly, vomiting, drooling heavily or panting hard.',
        ],
      }
    }
    if (has('surgery')) {
      return {
        level: 'moderate',
        title: 'Mildly high after surgery: check again and call the clinic if it stays up',
        body: 'Excitement can push the reading up, but a raised temperature after surgery can also be an early sign of infection.',
        steps: [
          'Let your dog rest in a cool, quiet room for 30 minutes, then check again.',
          'If it is still above 102.5°F (39.2°C), call the clinic that did the surgery.',
          'Look at the wound: redness, swelling, discharge or a bad smell need a call today.',
        ],
      }
    }
    return {
      level: 'low',
      title: 'Mildly high: let your dog rest and check again in 30 minutes',
      body: has('exercise')
        ? 'Exercise and excitement often push a dog\'s temperature up this much. It should settle with rest.'
        : 'Excitement, exercise, a warm room or the stress of being handled can push the temperature up this much.',
      steps: [
        'Let your dog rest in a cool, quiet room with water for 30 minutes.',
        'Check again. If it is still above 102.5°F (39.2°C) after rest, call your vet for advice.',
        'If it climbs to 103.5°F (39.7°C) or more, call your vet today.',
        ...(has('pregnant') ? ['Near the due date, call your vet if she also seems unwell, restless without straining, or has a smelly discharge.'] : []),
      ],
    }
  }

  // Fever: 103.5–104.9°F (39.7–40.5°C)
  if (band === 5) {
    if (has('hot') && tempF >= HEAT_RISK_F) {
      return {
        level: 'critical',
        title: 'On a hot day this may be heatstroke: start cooling and go now',
        body: 'At 104°F (40°C) or more after heat exposure, treat it as heatstroke. Start cooling right away and drive to your vet or an emergency clinic. Call ahead.',
        steps: COOLING_STEPS,
      }
    }
    if (has('hot')) {
      return {
        level: 'high',
        title: 'High on a hot day: start cooling and call your vet now',
        body: 'Your dog may be overheating. Cool it down now and call your vet for advice. If it keeps climbing, go in.',
        steps: [...COOLING_STEPS.slice(0, 4), 'Check again every 5 to 10 minutes. Go now if it reaches 104°F (40°C) or your dog is weak, wobbly or vomiting.'],
      }
    }
    return {
      level: 'high',
      title: 'Fever: call your vet today',
      body: has('surgery')
        ? 'A fever after surgery can mean infection. Call the clinic that did the surgery today.'
        : has('pregnant')
          ? 'A fever late in pregnancy can be serious for the mother and the puppies. Call your vet today.'
          : has('exercise')
            ? 'Hard exercise can push a dog briefly this high, especially in warm weather. If it does not come down with rest, it is a fever.'
            : 'A temperature this high usually means infection or inflammation. Pain and stress can add to it. Your vet will want to find the cause.',
      steps: [
        has('exercise')
          ? 'Let your dog rest in a cool room for 15 minutes and check again. If it is still above 103.5°F (39.7°C), call your vet.'
          : 'Let your dog rest in a cool room and check again in 15 to 30 minutes, then call your vet with both readings.',
        'Keep water available and note any other signs: not eating, vomiting, coughing, limping, a wound.',
        NO_HUMAN_MEDS,
        'Go now if it reaches 105°F (40.6°C), or if your dog is weak, wobbly, collapses or breathes with effort.',
      ],
    }
  }

  // 105.0–105.9°F (40.6–41.0°C)
  if (band === 6) {
    return {
      level: 'critical',
      title: 'Emergency: go to a vet now',
      body: has('hot') || has('exercise')
        ? 'This is in the heatstroke range. Start cooling now and drive to your vet or an emergency clinic. Call ahead so they are ready.'
        : 'A temperature this high, from heatstroke or a very high fever, can damage the organs. Go to your vet or an emergency clinic now and call ahead.',
      steps: has('hot') || has('exercise') ? COOLING_STEPS : [
        'Keep your dog in a cool place and offer water on the way.',
        'Wet the coat with cool, not ice-cold, water and let air move over it.',
        NO_HUMAN_MEDS,
      ],
    }
  }

  // 106°F (41.1°C) and above
  return {
    level: 'critical',
    title: 'Critical: start cooling and go now',
    body: 'At 106°F (41.1°C) and above, the organs start to be damaged within minutes. Cool your dog with cool, not ice-cold, water and drive to the nearest emergency vet while someone keeps cooling. Call ahead.',
    steps: COOLING_STEPS,
  }
}

function fmt(value: number, unit: TempUnit): string {
  return `${value.toFixed(1)}°${unit}`
}

export default function Calculator() {
  const [temp, setTemp] = useState('')
  const [unit, setUnit] = useState<TempUnit>('F')
  const [method, setMethod] = useState<Method>('rectal')
  const [context, setContext] = useState<Context[]>([])
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const value = parsePositive(temp)
  const valueF = value === null ? null : unit === 'F' ? value : cToF(value)

  let error: string | null = null
  if (value === null || valueF === null) {
    error = 'Enter the temperature reading from your thermometer.'
  } else if (unit === 'F' && value >= 26 && value <= 46) {
    error = `${value}°F looks like a reading in Celsius. Switch the unit to °C.`
  } else if (unit === 'C' && value >= MIN_F && value <= MAX_F) {
    error = `${value}°C looks like a reading in Fahrenheit. Switch the unit to °F.`
  } else if (valueF < MIN_F || valueF > MAX_F) {
    error = `Enter a reading between ${MIN_F} and ${MAX_F}°F (${Math.round(fToC(MIN_F))}–${Math.round(fToC(MAX_F))}°C). Check the number and the unit.`
  }

  let result: null | {
    entered: number
    adjusted: number
    adjustedF: number
    band: number
    verdict: Verdict
  } = null

  if (submitted && !error && value !== null) {
    const offset = method === 'armpit' ? (unit === 'F' ? ARMPIT_OFFSET_F : (ARMPIT_OFFSET_F * 5) / 9) : 0
    const adjusted = Math.round((value + offset) * 10) / 10
    const adjustedF = unit === 'F' ? adjusted : cToF(adjusted)
    const band = bandOf(adjusted, unit)
    result = { entered: value, adjusted, adjustedF, band, verdict: assess(band, adjustedF, context, method) }
  }

  const other: TempUnit = unit === 'F' ? 'C' : 'F'
  const convert = (v: number) => (unit === 'F' ? fToC(v) : cToF(v))

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the temperature →">
        <FieldGrid>
          <Field label="Temperature reading" htmlFor="temp-value" full>
            <NumberWithUnit
              id="temp-value"
              value={temp}
              onChange={v => { setTemp(v); reset() }}
              unit={unit}
              units={[{ value: 'F', label: '°F' }, { value: 'C', label: '°C' }]}
              onUnitChange={u => { setUnit(u); reset() }}
              placeholder={unit === 'F' ? 'e.g. 101.8' : 'e.g. 38.7'}
              unitLabel="Temperature unit"
            />
          </Field>
          <Field label="How did you take it?" full>
            <Choices value={method} onChange={v => { setMethod(v); reset() }} options={METHODS} />
          </Field>
          <Field label="Anything that applies right now?" full hint="Leave blank if none apply.">
            <Checkboxes values={context} onChange={v => { setContext(v); reset() }} options={CONTEXTS} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && (
        <Result title="Your dog's temperature">
          <RiskBanner level={result.verdict.level} title={result.verdict.title}>
            {result.verdict.body}
          </RiskBanner>
          <Scale segments={BANDS} active={result.band} />
          <BigNumber
            value={fmt(result.adjusted, unit)}
            unit={fmt(convert(result.adjusted), other)}
            sub={method === 'armpit' ? 'rectal equivalent' : BANDS[result.band].label.toLowerCase()}
            color={BANDS[result.band].color}
          />
          <Stats
            items={[
              {
                label: 'You entered',
                value: fmt(result.entered, unit),
                sub: `${fmt(convert(result.entered), other)}, ${METHODS.find(m => m.value === method)!.label.toLowerCase()}`,
              },
              ...(method === 'armpit'
                ? [{ label: 'Armpit correction', value: unit === 'F' ? '+1.0°F' : '+0.6°C', sub: 'armpit reads lower than rectal' }]
                : []),
              { label: 'Normal range', value: unit === 'F' ? '101.0–102.5°F' : '38.3–39.2°C', sub: unit === 'F' ? '38.3–39.2°C, rectal' : '101.0–102.5°F, rectal' },
            ]}
          />
          <Advice>
            <p><strong>What to do now</strong></p>
            <ul>
              {result.verdict.steps.map(step => <li key={step}>{step}</li>)}
            </ul>
          </Advice>

          {method === 'armpit' && (
            <Callout tone="warn">
              <strong>Armpit readings are only a rough guide.</strong> They usually come out 1 to 2°F lower than rectal readings, so we added 1°F (about 0.6°C). If the result is close to a line, confirm with a rectal thermometer.
            </Callout>
          )}
          {method === 'ear' && (
            <Callout>
              <strong>Ear readings</strong> are close to rectal ones when you use a thermometer made for pets and push the probe deep into the ear canal, aiming toward the jaw. An ear infection or a lot of wax can throw the reading off.
            </Callout>
          )}
          {method === 'forehead' && (
            <Callout tone="warn">
              <strong>No-contact thermometers are not reliable on dogs.</strong> Fur, skin color and room temperature all change the reading, and they often read low. Use a rectal thermometer before you decide anything.
            </Callout>
          )}
          {context.includes('pregnant') && (
            <Callout>
              Counting down to the big day? Our <Link href="/tools/dog-pregnancy-calculator">dog pregnancy calculator</Link> gives you the due date window and a week-by-week checklist.
            </Callout>
          )}
          {result.verdict.level !== 'critical' && (
            <Callout tone="danger">
              <strong>Go to an emergency vet now, whatever the number,</strong> if your dog collapses, has a seizure, struggles to breathe, has pale, gray or blue gums, or vomits again and again. Other signs worrying you? Try the <Link href="/tools/dog-symptom-checker">dog symptom checker</Link>.
            </Callout>
          )}
          <Disclaimer>
            This tool compares one reading with standard reference ranges. It is not a diagnosis and does not replace an exam by your vet. Thermometers and techniques vary, so if your dog seems unwell, call your vet even if the number looks normal.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
