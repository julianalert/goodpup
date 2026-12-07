'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, NumberWithUnit, Select, Choices, Checkboxes,
  Result, BigNumber, Stats, RiskBanner, Scale, Advice, Callout, Disclaimer, ErrorText,
  RISK_COLOR, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, G_PER_OZ, formatWeight, type WeightUnit } from '@/lib/tools-units'

// Grams of macadamia nut per kg of body weight.
// Merck Veterinary Manual: signs reported from about 2.4 g/kg; most dogs recover
// within 24–48 hours and deaths are very rare.
const SIGNS_LIKELY = 2.4
// Our own conservative "call your vet" line, not a published threshold.
const CALL_VET = 1

// Escalation to "emergency" (our own conservative rules, explained in the result):
// a toy-sized dog that ate at least twice the dose where signs are reported.
const VERY_SMALL_KG = 5 // about 11 lb
const A_LOT = 2 * SIGNS_LIKELY

// Estimates, editable in the form.
const G_PER_NUT = 2.5 // one shelled kernel
const NUTS_PER_COOKIE = 3 // cookies usually hold 2–3 nuts; the higher figure keeps it cautious
const CHOC_G_PER_PIECE = 5 // chocolate around one coated nut

// Theobromine + caffeine in mg per gram of chocolate, USDA FoodData Central
// averages (the same values the chocolate calculator uses). "Dark" uses the
// 60–69% cacao figure to stay on the cautious side.
const CHOCOLATE = {
  milk: { label: 'Milk chocolate', mgPerG: 2.25 },
  dark: { label: 'Dark chocolate', mgPerG: 7.18 },
  white: { label: 'White chocolate', mgPerG: 0.01 },
} as const
// Chocolate thresholds in mg/kg (same as the chocolate calculator):
// signs from 20, severe from 40.
const CHOC_TOXIC = 20
const CHOC_SEVERE = 40

type Form = 'plain' | 'salted' | 'chocolate' | 'cookie'
type AmountUnit = 'nuts' | 'g' | 'oz'
type ChocType = keyof typeof CHOCOLATE

const FORMS: { value: Form; label: string; description: string }[] = [
  { value: 'plain', label: 'Plain or roasted', description: 'Raw, roasted, unsalted' },
  { value: 'salted', label: 'Salted or flavored', description: 'Salted, honey-roasted, seasoned' },
  { value: 'chocolate', label: 'Chocolate-covered', description: 'We also check the chocolate' },
  { value: 'cookie', label: 'In cookies', description: 'Count the cookies instead' },
]

const LEVELS: { level: RiskLevel; label: string }[] = [
  { level: 'low', label: 'Low' },
  { level: 'moderate', label: 'Signs possible' },
  { level: 'high', label: 'Signs likely' },
  { level: 'critical', label: 'Emergency' },
]

const VERDICTS: { title: string; body: string }[] = [
  {
    title: 'Low dose: signs are unlikely',
    body: 'This is well under the lowest dose where signs have been reported. The fat may cause a mild upset stomach. Watch your dog for the next 24 hours and call your vet if it seems weak, wobbly or unwell.',
  },
  {
    title: 'Signs possible: call your vet for advice',
    body: 'This is just below the dose where signs are usually reported, so some dogs may show mild weakness or vomiting. Call your vet. If the nuts were eaten in the last hour or two, they may suggest making your dog vomit.',
  },
  {
    title: 'Signs likely: call your vet now',
    body: 'At this dose, weakness (especially in the back legs), wobbliness, vomiting, tremors and fever are likely within about 12 hours. Call your vet now. If it was recent, they may make your dog vomit to limit the dose.',
  },
]

type Escalation = { index: number; title: string; body: string }

function nutLevel(dose: number): number {
  if (dose < CALL_VET) return 0
  if (dose < SIGNS_LIKELY) return 1
  return 2
}

/** 0.15, 2.3, 14: fewer decimals as numbers grow. */
function fmt(n: number): string {
  const digits = n >= 10 ? 0 : n >= 1 ? 1 : 2
  return String(Number(n.toFixed(digits)))
}

function fmtNuts(n: number): string {
  if (n < 1) return 'under 1 nut'
  const r = Math.round(n)
  return `about ${r} nut${r === 1 ? '' : 's'}`
}

export default function Calculator() {
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [form, setForm] = useState<Form>('plain')
  const [amount, setAmount] = useState('')
  const [amountUnit, setAmountUnit] = useState<AmountUnit>('nuts')
  const [perNut, setPerNut] = useState(String(G_PER_NUT))
  const [perCookie, setPerCookie] = useState(String(NUTS_PER_COOKIE))
  const [chocPerPiece, setChocPerPiece] = useState(String(CHOC_G_PER_PIECE))
  const [chocType, setChocType] = useState<ChocType>('milk')
  const [flags, setFlags] = useState<'shells'[]>([])
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)
  const byCount = form === 'chocolate' || form === 'cookie' || amountUnit === 'nuts'
  const shells = (form === 'plain' || form === 'salted') && flags.includes('shells')

  const w = parsePositive(weight)
  const a = parsePositive(amount)
  const g = byCount ? parsePositive(perNut) : G_PER_NUT
  const c = form === 'cookie' ? parsePositive(perCookie) : 1
  const cp = form === 'chocolate' ? parsePositive(chocPerPiece) : 0

  let error: string | null = null
  if (w === null) error = 'Enter your dog\'s weight.'
  else if (a === null) error = form === 'cookie' ? 'Enter how many cookies your dog ate.' : 'Enter how many nuts your dog ate.'
  else if (g === null) error = 'Enter the grams per nut, or keep the suggested 2.5 g.'
  else if (c === null) error = 'Enter how many nuts are in each cookie.'
  else if (cp === null) error = 'Enter the grams of chocolate per piece, or keep the suggested value.'

  let result: null | {
    kg: number
    nutG: number
    nuts: number
    dose: number
    base: number
    index: number
    escalation: Escalation | null
    chocDose: number | null
    gPerNut: number
  } = null

  if (submitted && !error && w !== null && a !== null && g !== null && c !== null && cp !== null) {
    const kg = toKg(w, weightUnit)
    let nutG: number
    if (form === 'cookie') nutG = a * c * g
    else if (form === 'chocolate' || amountUnit === 'nuts') nutG = a * g
    else nutG = a * (amountUnit === 'oz' ? G_PER_OZ : 1)
    const dose = nutG / kg
    const base = nutLevel(dose)
    const chocDose = form === 'chocolate' ? (a * cp * CHOCOLATE[chocType].mgPerG) / kg : null

    // Only the reasons below can raise the level; the most serious one wins.
    const raises: Escalation[] = []
    if (chocDose !== null && chocDose >= CHOC_SEVERE) {
      raises.push({
        index: 3,
        title: 'Emergency: the chocolate is the bigger danger',
        body: `The chocolate coating adds about ${Math.round(chocDose)} mg/kg of theobromine and caffeine, a severe chocolate dose on its own, on top of the macadamias. Go to your vet or an emergency clinic now and bring the box.`,
      })
    } else if (chocDose !== null && chocDose >= CHOC_TOXIC) {
      raises.push({
        index: 2,
        title: 'See a vet now: the chocolate adds a toxic dose',
        body: `The nut dose may be manageable, but the chocolate coating adds about ${Math.round(chocDose)} mg/kg of theobromine and caffeine. That is where chocolate poisoning starts. Call your vet now: they may want to make your dog vomit.`,
      })
    }
    if (kg < VERY_SMALL_KG && dose >= A_LOT) {
      raises.push({
        index: 3,
        title: 'Emergency: a very small dog and a large dose',
        body: 'Your dog weighs under 11 lb and ate more than twice the dose where signs are reported. Small dogs can become very weak, overheated and dehydrated from vomiting quickly, and this much fat can also trigger pancreatitis. Go to a vet now.',
      })
    }
    if (shells) {
      raises.push({
        index: 1,
        title: 'Call your vet: shells can cause a blockage',
        body: 'Macadamia shells are extremely hard, and swallowed pieces can get stuck in the gut. Call your vet for advice and watch for repeated vomiting, a swollen belly, straining or no poop.',
      })
    }
    const top = raises.filter(r => r.index > base).sort((x, y) => y.index - x.index)[0] ?? null

    result = {
      kg,
      nutG,
      nuts: nutG / g,
      dose,
      base,
      index: top ? top.index : base,
      escalation: top,
      chocDose,
      gPerNut: g,
    }
  }

  const verdict = result
    ? result.escalation ?? VERDICTS[result.index]
    : null

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check the risk →">
        <FieldGrid>
          <Field label="How the nuts were eaten" full>
            <Choices value={form} onChange={v => { setForm(v); reset() }} options={FORMS} />
          </Field>

          <Field label="Dog's weight" htmlFor="mac-weight">
            <NumberWithUnit
              id="mac-weight"
              value={weight}
              onChange={v => { setWeight(v); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>

          {(form === 'plain' || form === 'salted') && (
            <Field label="Amount eaten" htmlFor="mac-amount" hint="Count what is missing from the bag. A dozen nuts is about 1 oz.">
              <NumberWithUnit
                id="mac-amount"
                value={amount}
                onChange={v => { setAmount(v); reset() }}
                unit={amountUnit}
                units={[
                  { value: 'nuts', label: 'nuts' },
                  { value: 'g', label: 'g' },
                  { value: 'oz', label: 'oz' },
                ]}
                onUnitChange={u => { setAmountUnit(u); reset() }}
                placeholder={amountUnit === 'nuts' ? 'e.g. 6' : amountUnit === 'g' ? 'e.g. 15' : 'e.g. 0.5'}
                unitLabel="Amount unit"
              />
            </Field>
          )}
          {form === 'chocolate' && (
            <Field label="Chocolate-covered nuts eaten" htmlFor="mac-amount" hint="Count the pieces. Most hold one nut each.">
              <NumberInput id="mac-amount" value={amount} onChange={v => { setAmount(v); reset() }} placeholder="e.g. 4" min={0} />
            </Field>
          )}
          {form === 'cookie' && (
            <Field label="Cookies eaten" htmlFor="mac-amount" hint="Fractions are fine, e.g. 1.5.">
              <NumberInput id="mac-amount" value={amount} onChange={v => { setAmount(v); reset() }} placeholder="e.g. 2" min={0} />
            </Field>
          )}

          {byCount && (
            <Field label="Grams per nut" htmlFor="mac-per-nut" hint="A shelled macadamia is about 2.5 g. Change it if yours are bigger.">
              <NumberInput id="mac-per-nut" value={perNut} onChange={v => { setPerNut(v); reset() }} min={0} />
            </Field>
          )}
          {form === 'cookie' && (
            <Field label="Nuts per cookie" htmlFor="mac-per-cookie" hint="Most cookies hold 2 or 3. Break one open to check.">
              <NumberInput id="mac-per-cookie" value={perCookie} onChange={v => { setPerCookie(v); reset() }} min={0} />
            </Field>
          )}
          {form === 'chocolate' && (
            <>
              <Field label="Type of chocolate" htmlFor="mac-choc-type">
                <Select
                  id="mac-choc-type"
                  value={chocType}
                  onChange={v => { setChocType(v); reset() }}
                  options={(Object.keys(CHOCOLATE) as ChocType[]).map(k => ({ value: k, label: CHOCOLATE[k].label }))}
                />
              </Field>
              <Field label="Grams of chocolate per piece" htmlFor="mac-choc-g" hint="An estimate. Weigh one piece and subtract about 2.5 g for the nut.">
                <NumberInput id="mac-choc-g" value={chocPerPiece} onChange={v => { setChocPerPiece(v); reset() }} min={0} />
              </Field>
            </>
          )}

          {(form === 'plain' || form === 'salted') && (
            <Field label="Shells" full>
              <Checkboxes
                values={flags}
                onChange={v => { setFlags(v); reset() }}
                options={[{ value: 'shells', label: 'Some nuts were still in the shell', description: 'Shell pieces can block the gut' }]}
              />
            </Field>
          )}
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {result && verdict && (
        <Result title="Macadamia nut toxicity result">
          <RiskBanner level={LEVELS[result.index].level} title={verdict.title}>
            {verdict.body}
          </RiskBanner>
          <Scale
            segments={LEVELS.map(l => ({ label: l.label, color: RISK_COLOR[l.level] }))}
            active={result.index}
          />
          <BigNumber
            value={fmt(result.dose)}
            unit="g/kg"
            sub="of macadamia nut per kilo of body weight"
            color={RISK_COLOR[LEVELS[result.index].level]}
          />
          <Stats
            items={[
              { label: 'Nuts eaten', value: fmtNuts(result.nuts), sub: `${fmt(result.nutG)} g (${fmt(result.nutG / G_PER_OZ)} oz) of nut` },
              { label: 'Call your vet from', value: fmtNuts((CALL_VET * result.kg) / result.gPerNut), sub: 'at 1 g/kg' },
              { label: 'Signs likely from', value: fmtNuts((SIGNS_LIKELY * result.kg) / result.gPerNut), sub: 'at 2.4 g/kg' },
              ...(result.chocDose !== null
                ? [{ label: 'Chocolate dose', value: `${fmt(result.chocDose)} mg/kg`, sub: 'theobromine and caffeine (estimate)' }]
                : []),
            ]}
          />

          {result.escalation && (
            <Callout tone="warn">
              <strong>The nut dose alone</strong> would put this at &ldquo;{LEVELS[result.base].label.toLowerCase()}&rdquo;. The level is higher for the reason above.
            </Callout>
          )}
          {form === 'chocolate' && (
            <Callout tone="info">
              The chocolate figure uses average cocoa content. For a closer look, enter the total chocolate in the{' '}
              <Link href="/tools/dog-chocolate-toxicity-calculator">chocolate toxicity calculator</Link>.
            </Callout>
          )}
          {form === 'cookie' && (
            <Callout tone="info">
              White chocolate is not a poisoning risk, but milk or dark chocolate chips are. Check those with the{' '}
              <Link href="/tools/dog-chocolate-toxicity-calculator">chocolate calculator</Link>, and any raisins with the{' '}
              <Link href="/tools/dog-grape-raisin-toxicity-calculator">grape and raisin checker</Link>.
            </Callout>
          )}
          {form === 'salted' && (
            <Callout tone="info">
              Salted and seasoned nuts add salt, which makes dogs thirsty. Some seasonings also contain onion or garlic powder, so check the label.
            </Callout>
          )}

          <Advice>
            <p><strong>What to do next</strong></p>
            <ul>
              <li>Signs usually start within 12 hours: weakness (especially in the back legs), wobbliness, vomiting, tremors and fever.</li>
              <li>Most dogs recover within 24 to 48 hours. Keep your dog quiet, cool and close to water.</li>
              <li>Do not make your dog vomit at home unless your vet tells you to.</li>
              <li>Keep the package: it shows the weight and any other risky ingredients.</li>
              <li>Weight used: {formatWeight(result.kg, weightUnit)}.</li>
            </ul>
          </Advice>
          <Disclaimer>
            Nut size and recipes vary, so treat this as an estimate. The emergency rules for chocolate and very small dogs are cautious choices of ours, not published thresholds. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
