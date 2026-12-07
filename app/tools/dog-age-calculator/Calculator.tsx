'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, NumberInput, Choices, Result, BigNumber, Stats,
  Advice, Disclaimer, ErrorText, Scale,
} from '../_components/ui'
import { parseNonNegative } from '@/lib/tools-units'

type Size = 'small' | 'medium' | 'large' | 'giant'

// Human years added per dog year after the second birthday, and typical lifespan.
const SIZES: Record<Size, { label: string; description: string; perYear: number; lifespan: number; growthEnds: number }> = {
  small: { label: 'Small', description: 'Up to 20 lb (9 kg)', perYear: 4, lifespan: 15, growthEnds: 0.75 },
  medium: { label: 'Medium', description: '21–50 lb (10–23 kg)', perYear: 5, lifespan: 13, growthEnds: 1 },
  large: { label: 'Large', description: '51–100 lb (23–45 kg)', perYear: 6, lifespan: 11, growthEnds: 1.5 },
  giant: { label: 'Giant', description: 'Over 100 lb (45 kg)', perYear: 7, lifespan: 9, growthEnds: 2 },
}

/** Human-equivalent age: 15 at one year, 24 at two, then a size-based rate per year. */
function humanYears(dogYears: number, size: Size): number {
  if (dogYears <= 1) return 15 * Math.sqrt(dogYears) // fast early development, 6 months ≈ 10.6
  if (dogYears <= 2) return 15 + (dogYears - 1) * 9
  return 24 + (dogYears - 2) * SIZES[size].perYear
}

/** The DNA-methylation formula from the 2020 UC San Diego study of Labradors. */
function epigeneticYears(dogYears: number): number | null {
  return dogYears >= 1 ? 16 * Math.log(dogYears) + 31 : null
}

type Stage = { name: string; color: string; summary: string; tips: string[] }

const STAGES: Stage[] = [
  {
    name: 'Puppy',
    color: '#4A9B6F',
    summary: 'Growing fast, learning faster. What your dog learns now about people, places and other dogs shapes the rest of its life.',
    tips: [
      'Finish the puppy vaccine course and keep up parasite control.',
      'Feed a puppy food made for your dog\'s adult size until growth ends.',
      'Socialize gently and often: new people, surfaces, sounds and calm dogs.',
      'Short training sessions several times a day beat one long one.',
    ],
  },
  {
    name: 'Young adult',
    color: '#1A6B4A',
    summary: 'Full size but often still a teenager in the head. Energy is high and boundaries get tested.',
    tips: [
      'Switch to adult food once growth ends and watch the waistline.',
      'Give a daily outlet for energy: walks, sniffing games and training.',
      'Keep training going: many problem behaviors appear between 1 and 3 years.',
      'Book a yearly check-up and keep vaccines and dental care up to date.',
    ],
  },
  {
    name: 'Mature adult',
    color: '#C4850A',
    summary: 'Settled and in its prime. The habits you keep now decide how well your dog ages.',
    tips: [
      'Keep your dog lean: extra weight is the biggest avoidable cause of joint problems.',
      'Yearly vet visits, with blood tests from the middle of this stage.',
      'Brush the teeth: most dogs have some dental disease by this age.',
      'Keep the brain busy with new tricks, puzzle feeders and new routes.',
    ],
  },
  {
    name: 'Senior',
    color: '#B84034',
    summary: 'Slowing down. Small changes in appetite, thirst, sleep or mobility are worth mentioning to your vet early.',
    tips: [
      'Move to vet checks every 6 months, with blood and urine tests.',
      'Shorter, more frequent walks; non-slip rugs and a ramp help stiff joints.',
      'Ask your vet about a senior diet and joint support.',
      'Watch for night waking, confusion or new accidents: these can be treated.',
    ],
  },
  {
    name: 'Geriatric',
    color: '#7A1F17',
    summary: 'Past the typical lifespan for its size. Comfort, routine and close monitoring come first.',
    tips: [
      'Keep a simple diary of appetite, mobility and good and bad days.',
      'Talk to your vet about pain relief: many old dogs hurt more than they show.',
      'Make home easy: water and bed close by, soft footing, short outings.',
      'Ask your vet about quality-of-life scales to help with hard decisions.',
    ],
  },
]

function stageIndex(dogYears: number, size: Size): number {
  const { growthEnds, lifespan } = SIZES[size]
  if (dogYears < growthEnds) return 0
  if (dogYears < 3) return 1
  if (dogYears < lifespan * 0.75) return 2
  if (dogYears < lifespan) return 3
  return 4
}

export default function Calculator() {
  const [years, setYears] = useState('')
  const [months, setMonths] = useState('')
  const [size, setSize] = useState<Size>('medium')
  const [submitted, setSubmitted] = useState(false)

  const y = years.trim() === '' ? 0 : parseNonNegative(years)
  const m = months.trim() === '' ? 0 : parseNonNegative(months)
  const dogYears = y !== null && m !== null ? y + m / 12 : null
  const valid = dogYears !== null && dogYears > 0 && dogYears <= 30

  const reset = () => setSubmitted(false)

  let result: null | { human: number; epi: number | null; stage: number; nextBirthday: number; lifespan: number } = null
  if (submitted && valid) {
    result = {
      human: humanYears(dogYears, size),
      epi: epigeneticYears(dogYears),
      stage: stageIndex(dogYears, size),
      nextBirthday: humanYears(Math.floor(dogYears) + 1, size),
      lifespan: SIZES[size].lifespan,
    }
  }

  const stage = result ? STAGES[result.stage] : null

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Calculate human age →">
        <FieldGrid>
          <Field label="Years" htmlFor="age-years">
            <NumberInput id="age-years" value={years} onChange={v => { setYears(v); reset() }} placeholder="e.g. 4" min={0} max={30} step={1} />
          </Field>
          <Field label="Months" htmlFor="age-months" hint="Leave blank if you only know the years.">
            <NumberInput id="age-months" value={months} onChange={v => { setMonths(v); reset() }} placeholder="e.g. 6" min={0} max={11} step={1} />
          </Field>
          <Field label="Adult size" full>
            <Choices
              value={size}
              onChange={v => { setSize(v); reset() }}
              options={(Object.keys(SIZES) as Size[]).map(k => ({ value: k, label: SIZES[k].label, description: SIZES[k].description }))}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && <ErrorText>Enter your dog&apos;s age in years and/or months (up to 30 years).</ErrorText>}

      {result && stage && (
        <Result title="Your dog in human years">
          <BigNumber value={Math.round(result.human)} unit="human years" sub={`Life stage: ${stage.name}`} color={stage.color} />
          <Scale segments={STAGES.map(st => ({ label: st.name, color: st.color }))} active={result.stage} />
          <Stats
            items={[
              { label: 'Next birthday', value: `${Math.round(result.nextBirthday)} yrs`, sub: 'in human years' },
              { label: 'Typical lifespan', value: `${result.lifespan - 1}–${result.lifespan + 1} yrs`, sub: `for a ${SIZES[size].label.toLowerCase()} dog` },
              ...(result.epi !== null
                ? [{ label: 'DNA-clock estimate', value: `${Math.round(result.epi)} yrs`, sub: 'UC San Diego formula' }]
                : []),
            ]}
          />
          <Advice>
            <p><strong>{stage.name}:</strong> {stage.summary}</p>
            <ul>
              {stage.tips.map(t => <li key={t}>{t}</li>)}
            </ul>
          </Advice>
          <Disclaimer>
            Dogs do not age on a fixed scale, so every dog-to-human formula is an estimate. Breed, weight and health matter more than the number. Your vet can tell you how your dog is aging.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
