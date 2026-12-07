'use client'

import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import {
  Field, NumberWithUnit, Choices, Result, BigNumber, Stats, RiskBanner, Scale,
  Advice, Callout, Disclaimer, ErrorText, RISK_COLOR, toolStyles as s, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, formatWeight, type WeightUnit } from '@/lib/tools-units'

// ── Scoring ────────────────────────────────────────────────────────────────
// The WSAVA 9-point body condition scale (WSAVA Global Nutrition Committee
// body condition chart): 1–3 too thin, 4–5 ideal, 6–9 too heavy.
//
// How the answers become one score:
//   1. Every answer to the ribs, waist, belly and fat questions is placed on the
//      1–9 scale at the score whose WSAVA description it matches (`score`).
//   2. Ribs are the main sign on the WSAVA chart, so the ribs answer counts
//      double in the average: (2 × ribs + waist + belly + fat) / 5, rounded.
//   3. The ribs answer also sets a band the score must stay inside (`band`).
//      "I cannot feel them under a thick layer of fat" forces 8–9 even if the
//      dog still looks like it has a waist; "they stick out" keeps it at 1–3.
//   4. Bones you can see from across the room cannot be hidden by fat, so that
//      answer sets a ceiling (`cap`): visible ribs, spine or hips pull any
//      score down to 3, 2 or 1 however the other answers came out.
// Worked examples: back-of-the-hand ribs, gentle waist, clear tuck and a thin
// layer over the spine → (2×5 + 5 + 4.5 + 4.5) / 5 = 4.8 → 5. Ribs that need a
// firm press, a barely-there waist, a flat belly and padding over the back →
// (2×6.5 + 7 + 7.5 + 6.5) / 5 = 6.8 → 7. Ribs that cannot be felt, thick pads
// and a hanging belly → (2×9 + 7 + 9 + 8.5) / 5 = 8.5 → 9; the same dog with a
// flat belly → 8.2 → 8.

const RIBS_WEIGHT = 2

/** Two answers this far apart on the scale disagree enough to mention it. */
const DISAGREEMENT_POINTS = 4
/** Visible bones that pull the score this far below the hands-on answers also get a mention. */
const BONES_OVERRIDE_POINTS = 2.5

// Common veterinary rule of thumb (used in AAHA and WSAVA weight-management
// guidance): each BCS point away from 5 is roughly 10% of body weight.
const PERCENT_PER_POINT = 0.1

type QuestionId = 'ribs' | 'waist' | 'belly' | 'fat' | 'visible'

type Option = {
  value: string
  label: string
  description: string
  /** Where this answer sits on the 1–9 scale */
  score?: number
  /** Ribs only: the lowest and highest score this answer allows */
  band?: [number, number]
  /** Visible bones only: the highest score possible with this answer */
  cap?: number
}

type Question = { id: QuestionId; title: string; how: string; options: Option[] }

const QUESTIONS: Question[] = [
  {
    id: 'ribs',
    title: 'How easily can you feel the ribs?',
    how: 'Stand behind your dog and lay both hands flat on its sides, thumbs along the spine. Slide your fingertips over the ribs with gentle pressure.',
    options: [
      { value: 'sharp', label: 'They stick out', description: 'Each rib feels sharp, with nothing between the skin and the bone.', score: 1.5, band: [1, 3] },
      { value: 'easy', label: 'Instantly, with almost no padding', description: 'Bumpy and close to the surface, like the knuckles of a closed fist.', score: 3.5, band: [2, 4] },
      { value: 'light', label: 'Easily, under a thin layer', description: 'Like the back of your hand: you feel each rib without pressing.', score: 5, band: [4, 6] },
      { value: 'firm', label: 'Only if I press firmly', description: 'Like the palm of your hand: there is a layer of fat to push through.', score: 6.5, band: [6, 7] },
      { value: 'none', label: 'I cannot feel them', description: 'A thick layer of fat hides them, even when I press.', score: 9, band: [8, 9] },
    ],
  },
  {
    id: 'waist',
    title: 'Looking down from above, is there a waist?',
    how: 'Stand over your dog while it stands still and look at the line from the last ribs to the hips.',
    options: [
      { value: 'extreme', label: 'A very deep hourglass', description: 'The waist is very narrow and the hip bones jut out.', score: 2 },
      { value: 'obvious', label: 'A strong, obvious waist', description: 'The body narrows a lot behind the ribs.', score: 3.5 },
      { value: 'clear', label: 'A clear but gentle waist', description: 'The body curves in a little behind the ribs.', score: 5 },
      { value: 'slight', label: 'Barely, or not at all', description: 'The sides run almost straight from the ribs to the hips.', score: 7 },
      { value: 'bulge', label: 'The sides bulge out', description: 'The middle is the widest part of the body.', score: 9 },
    ],
  },
  {
    id: 'belly',
    title: 'From the side, does the belly tuck up?',
    how: 'Crouch down level with your dog and follow the line of the belly from the chest to the back legs.',
    options: [
      { value: 'extreme', label: 'Sharply, high and thin', description: 'The belly almost disappears behind the chest.', score: 2 },
      { value: 'clear', label: 'Yes, a clear upward slope', description: 'The belly rises from the chest toward the back legs.', score: 4.5 },
      { value: 'slight', label: 'Only a little', description: 'The line is close to level.', score: 6.5 },
      { value: 'flat', label: 'No, it is flat', description: 'The belly runs level with the bottom of the chest.', score: 7.5 },
      { value: 'hangs', label: 'It hangs down', description: 'The belly sags below the line of the chest.', score: 9 },
    ],
  },
  {
    id: 'fat',
    title: 'What do the spine, hips and base of the tail feel like?',
    how: 'Run a hand along the backbone, then feel the hip bones and the top of the tail where it joins the body.',
    options: [
      { value: 'bony', label: 'Sharp, with no padding', description: 'The bones stand out right under the skin.', score: 1.5 },
      { value: 'thin', label: 'Easy to feel under a thin, smooth layer', description: 'A little covering, no lumps of fat.', score: 4.5 },
      { value: 'padded', label: 'Soft and padded', description: 'There is a layer of fat and the bones take some finding.', score: 6.5 },
      { value: 'thick', label: 'Thick pads or rolls', description: 'The tail base feels squishy and fat sits on the lower back.', score: 8.5 },
    ],
  },
  {
    id: 'visible',
    title: 'From across the room, can you see any bones?',
    how: 'Look at your dog from a few steps away in good light. If a long or fluffy coat hides the shape, pick the last answer and trust your hands.',
    options: [
      { value: 'all', label: 'Yes, all over', description: 'Ribs, spine, hip bones and shoulder blades show, and the dog has lost muscle.', cap: 1 },
      { value: 'many', label: 'Ribs, spine and hip bones', description: 'All three are easy to see without touching.', cap: 2 },
      { value: 'some', label: 'Some ribs or the top of the spine', description: 'They show clearly when the dog stands still.', cap: 3 },
      { value: 'faint', label: 'Just the last rib or two', description: 'A faint outline when it moves, on a short coat.', cap: 5 },
      { value: 'none', label: 'No, or the coat hides them', description: 'Nothing bony stands out from a few steps away.' },
    ],
  },
]

type Answers = Partial<Record<QuestionId, string>>

function option(id: QuestionId, value: string | undefined): Option | undefined {
  return QUESTIONS.find(q => q.id === id)?.options.find(o => o.value === value)
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

type Conflict = 'bones' | 'belly' | 'spread' | null

function scoreDog(answers: Answers): { bcs: number; conflict: Conflict } | null {
  const ribs = option('ribs', answers.ribs)
  const waist = option('waist', answers.waist)
  const belly = option('belly', answers.belly)
  const fat = option('fat', answers.fat)
  const visible = option('visible', answers.visible)
  if (!ribs?.band || ribs.score === undefined || !waist || !belly || !fat || !visible) return null

  const scores = [ribs.score, waist.score ?? 5, belly.score ?? 5, fat.score ?? 5]
  const raw = (RIBS_WEIGHT * scores[0] + scores[1] + scores[2] + scores[3]) / (RIBS_WEIGHT + 3)

  let bcs = clamp(Math.round(raw), ribs.band[0], ribs.band[1])
  if (visible.cap !== undefined) bcs = Math.min(bcs, visible.cap)
  bcs = clamp(bcs, 1, 9)

  let conflict: Conflict = null
  if (visible.cap !== undefined && raw - visible.cap >= BONES_OVERRIDE_POINTS) conflict = 'bones'
  else if (Math.max(...scores) - Math.min(...scores) >= DISAGREEMENT_POINTS) {
    // A big belly on a dog with easy-to-feel ribs is a pattern worth naming on its own.
    conflict = ribs.score <= 5 && (belly.score ?? 0) >= 7.5 ? 'belly' : 'spread'
  }
  return { bcs, conflict }
}

/** Estimated ideal weight from the current weight and the score. */
function idealKg(kg: number, bcs: number): number {
  if (bcs > 5) return kg / (1 + PERCENT_PER_POINT * (bcs - 5))
  if (bcs < 4) return kg / (1 - PERCENT_PER_POINT * (5 - bcs))
  return kg
}

const SCORES: Record<number, { name: string; level: RiskLevel; color: string; meaning: string }> = {
  1: { name: 'Severely underweight', level: 'critical', color: RISK_COLOR.critical, meaning: 'Bones show all over from a distance, there is no fat to feel anywhere and the muscles have wasted.' },
  2: { name: 'Very thin', level: 'high', color: RISK_COLOR.high, meaning: 'Ribs, spine and hip bones are easy to see. There is no fat to feel and some muscle has been lost.' },
  3: { name: 'Thin', level: 'moderate', color: RISK_COLOR.moderate, meaning: 'Ribs are easy to feel and may show. The top of the spine is visible and the waist and tuck are very deep.' },
  4: { name: 'Ideal, on the lean side', level: 'none', color: '#4A9B6F', meaning: 'Ribs are easy to feel under a very thin layer. The waist is easy to see from above and the belly tucks up.' },
  5: { name: 'Ideal', level: 'none', color: RISK_COLOR.none, meaning: 'Ribs can be felt without pushing through fat. There is a waist behind the ribs and a clear tuck from the side.' },
  6: { name: 'Slightly overweight', level: 'moderate', color: RISK_COLOR.moderate, meaning: 'Ribs can be felt under a little extra fat. The waist is visible but not obvious, and the tuck is faint.' },
  7: { name: 'Overweight', level: 'moderate', color: '#B8651E', meaning: 'Ribs are hard to find under a heavy layer. Fat shows over the lower back and tail base, and the waist has almost gone.' },
  8: { name: 'Obese', level: 'high', color: RISK_COLOR.high, meaning: 'Ribs cannot be felt without a firm press, if at all. There is no waist or tuck, fat sits heavy on the back and the belly may look round.' },
  9: { name: 'Severely obese', level: 'critical', color: RISK_COLOR.critical, meaning: 'Heavy fat covers the chest, spine and tail base, with fat on the neck and legs, no waist and a belly that clearly sags.' },
}

const linkStyle: CSSProperties = { color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' }
function ToolLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} style={linkStyle}>{children}</Link>
}

const STEPS = QUESTIONS.length + 1 // five questions, then the optional weight

export default function Calculator() {
  const [answers, setAnswers] = useState<Answers>({})
  const [step, setStep] = useState(0)
  const [weight, setWeight] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('lb')
  const [stepError, setStepError] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const question = step < QUESTIONS.length ? QUESTIONS[step] : null
  const scored = scoreDog(answers)
  const weightGiven = weight.trim() !== ''
  const w = parsePositive(weight)
  const weightValid = !weightGiven || (w !== null && toKg(w, unit) <= 120)
  const valid = scored !== null && weightValid

  const goTo = (next: number) => {
    setStep(next)
    setStepError(false)
    setSubmitted(false)
  }

  const answer = (id: QuestionId, value: string) => {
    setAnswers(prev => ({ ...prev, [id]: value }))
    setSubmitted(false)
    setStepError(false)
    setStep(prev => Math.min(prev + 1, STEPS - 1))
  }

  const next = () => {
    if (question && !answers[question.id]) {
      setStepError(true)
      return
    }
    goTo(step + 1)
  }

  const startOver = () => {
    setAnswers({})
    goTo(0)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  let result: null | {
    bcs: number
    conflict: Conflict
    kg: number | null
    ideal: number | null
  } = null
  if (submitted && valid && scored) {
    const kg = w !== null ? toKg(w, unit) : null
    result = { ...scored, kg, ideal: kg !== null ? idealKg(kg, scored.bcs) : null }
  }
  const band = result ? SCORES[result.bcs] : null

  return (
    <>
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-light)', marginBottom: 6 }}>
          <span>{question ? `Question ${step + 1} of ${QUESTIONS.length}` : 'Last step'}</span>
          <span>{Object.keys(answers).length} of {QUESTIONS.length} answered</span>
        </div>
        <div style={{ height: 6, borderRadius: 99, background: 'var(--cream-dark)', overflow: 'hidden' }} aria-hidden="true">
          <div style={{ height: '100%', width: `${((step + 1) / STEPS) * 100}%`, background: 'var(--green)', transition: 'width 0.2s' }} />
        </div>
      </div>

      {question ? (
        <div>
          <div role="group" aria-labelledby={`bcs-q-${question.id}`}>
            <p id={`bcs-q-${question.id}`} style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.35, marginBottom: 6 }}>
              {question.title}
            </p>
            <p className={s.calcHint} style={{ marginBottom: 14, fontSize: 13 }}>{question.how}</p>
            <Choices
              cols={1}
              value={answers[question.id] ?? ''}
              onChange={v => answer(question.id, v)}
              options={question.options.map(o => ({ value: o.value, label: o.label, description: o.description }))}
            />
          </div>
          {stepError && <ErrorText>Pick the answer closest to your dog. If you are torn between two, either is fine: the other questions balance it out.</ErrorText>}
          <div className={s.calcBtnRow} style={{ marginTop: 16 }}>
            {step > 0 && (
              <button type="button" className={`${s.calcBtn} ${s.calcBtnSecondary}`} onClick={() => goTo(step - 1)}>
                ← Back
              </button>
            )}
            <button type="button" className={s.calcBtn} onClick={next}>
              Next →
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit}>
          <Field
            label="Your dog's weight (optional)"
            htmlFor="bcs-weight"
            hint="Add it to get an estimated ideal weight. Leave it blank to see the score only."
          >
            <NumberWithUnit
              id="bcs-weight"
              value={weight}
              onChange={v => { setWeight(v); setSubmitted(false) }}
              unit={unit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setUnit(u); setSubmitted(false) }}
              placeholder={unit === 'kg' ? 'e.g. 14' : 'e.g. 30'}
              unitLabel="Weight unit"
            />
          </Field>
          <div className={s.calcBtnRow} style={{ marginTop: 16 }}>
            <button type="button" className={`${s.calcBtn} ${s.calcBtnSecondary}`} onClick={() => goTo(step - 1)}>
              ← Back
            </button>
            <button type="submit" className={s.calcBtn}>See the score →</button>
          </div>
        </form>
      )}

      {submitted && !valid && (
        <ErrorText>
          {scored === null
            ? 'Answer all five questions first. Use the Back button to find the one you skipped.'
            : 'Enter a weight up to 265 lb (120 kg), or leave the field blank.'}
        </ErrorText>
      )}

      {result && band && (
        <Result title="Your dog's body condition score">
          <BigNumber value={result.bcs} unit="out of 9" sub={band.name} color={band.color} />
          <Scale
            segments={[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ label: String(n), color: SCORES[n].color }))}
            active={result.bcs - 1}
          />
          <div style={{ display: 'flex', gap: 3, fontSize: 11, color: 'var(--ink-mid)', marginTop: -8, marginBottom: 14 }} aria-hidden="true">
            <span style={{ flex: 3, textAlign: 'center' }}>Too thin</span>
            <span style={{ flex: 2, textAlign: 'center', color: 'var(--green)', fontWeight: 600 }}>Ideal</span>
            <span style={{ flex: 4, textAlign: 'center' }}>Too heavy</span>
          </div>

          <RiskBanner level={band.level} title={`What a score of ${result.bcs} looks like`}>
            {band.meaning}
          </RiskBanner>

          {result.kg !== null && result.ideal !== null && (
            <Stats
              items={
                result.bcs >= 4 && result.bcs <= 5
                  ? [
                      { label: 'Current weight', value: formatWeight(result.kg, unit) },
                      { label: 'Estimated ideal', value: 'Right where it is', sub: 'keep this weight' },
                    ]
                  : [
                      { label: 'Current weight', value: formatWeight(result.kg, unit) },
                      { label: 'Estimated ideal', value: formatWeight(result.ideal, unit), sub: 'an estimate, not a target set in stone' },
                      result.bcs > 5
                        ? { label: 'To lose', value: formatWeight(result.kg - result.ideal, unit), sub: `about ${Math.round((PERCENT_PER_POINT * (result.bcs - 5)) * 100)}% above ideal` }
                        : { label: 'To gain', value: formatWeight(result.ideal - result.kg, unit), sub: `about ${Math.round((PERCENT_PER_POINT * (5 - result.bcs)) * 100)}% below ideal` },
                    ]
              }
            />
          )}

          {result.conflict && (
            <Callout tone="warn">
              <strong>Some answers point in different directions.</strong>{' '}
              {result.conflict === 'bones' && 'Bones you can see from across the room count for more than the other answers, because fat cannot hide what already shows. Check again with flat hands, or ask your vet to score your dog.'}
              {result.conflict === 'belly' && 'A round or hanging belly on a dog whose ribs are easy to feel is not always fat: fluid in the abdomen, weak muscles or a hormone problem such as Cushing\'s disease can cause it. Mention it to your vet.'}
              {result.conflict === 'spread' && 'Check again with flat hands, comparing the ribs with the back of your hand, or ask your vet to score your dog. The ribs answer counts most here.'}
            </Callout>
          )}

          {result.bcs <= 3 && (
            <Callout tone="danger">
              <strong>See your vet before you change the food.</strong> An underweight dog needs a check-up first. Weight loss can come from worms, bad teeth, a thyroid or gut problem, diabetes or other illness, and more food will not fix those.
            </Callout>
          )}

          {result.bcs >= 8 && (
            <Callout tone="danger">
              <strong>Plan the weight loss with your vet.</strong> At this score your dog carries 30% or more extra weight. Your vet can rule out an underactive thyroid, check the joints and set a safe calorie target.
            </Callout>
          )}

          <Advice>
            <p><strong>What to do next</strong></p>
            {result.bcs > 5 && (
              <ul>
                <li>Use the <ToolLink href="/tools/dog-weight-loss-calculator">Dog Weight Loss Planner</ToolLink> to get a daily calorie target and a week-by-week plan.</li>
                <li>Aim to lose 1–2% of body weight a week. Faster loss burns muscle and is hard to keep off.</li>
                <li>Count treats: keep them under 10% of the day&apos;s calories with the <ToolLink href="/tools/dog-treat-calculator">Treat Calculator</ToolLink>.</li>
                <li>Score your dog again every 2 to 4 weeks. One point down is real progress.</li>
              </ul>
            )}
            {result.bcs >= 4 && result.bcs <= 5 && (
              <ul>
                <li>Keep doing what you are doing. Recheck the score once a month, with your hands as well as your eyes.</li>
                <li>Check portions against the <ToolLink href="/dog-food-calculator">Dog Food Calculator</ToolLink> when you change food or your dog&apos;s routine changes.</li>
                <li>Keep treats under 10% of the day&apos;s calories. The <ToolLink href="/tools/dog-treat-calculator">Treat Calculator</ToolLink> shows what that looks like.</li>
                <li>Neutering, getting older and shorter walks all lower calorie needs, so watch the waist after each.</li>
              </ul>
            )}
            {result.bcs <= 3 && (
              <ul>
                <li>Book a vet check and bring a note of what and how much your dog eats each day.</li>
                <li>Once illness is ruled out, use the <ToolLink href="/dog-food-calculator">Dog Food Calculator</ToolLink> for a starting portion and add food gradually over a week or two.</li>
                <li>Weigh your dog every week and score it again every 2 weeks.</li>
              </ul>
            )}
          </Advice>

          <div style={{ marginTop: 12 }}>
            <button type="button" className={`${s.calcBtn} ${s.calcBtnSecondary}`} onClick={startOver}>
              Score again from the start
            </button>
          </div>

          <Disclaimer>
            This is a home check based on the WSAVA 9-point body condition scale. The ideal weight is an estimate using the rule that each point away from 5 is about 10% of body weight. Very muscular, deep-chested or long-coated dogs are harder to score by hand, so ask your vet to confirm.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
