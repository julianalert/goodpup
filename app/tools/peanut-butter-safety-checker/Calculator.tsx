'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberWithUnit, TextArea, Result, Stats, RiskBanner, Advice,
  Callout, Disclaimer, ErrorText, Pill, type RiskLevel,
} from '../_components/ui'
import { toKg, parsePositive, restingKcal, formatWeight, type WeightUnit } from '@/lib/tools-units'
import c from './Calculator.module.css'

// Daily allowance.
// About 95 kcal per tablespoon (16 g) of peanut butter: USDA FoodData Central average.
const KCAL_PER_TBSP = 95
// Daily calories ≈ 1.6 × resting energy (70 × kg^0.75), a common estimate for a
// neutered adult dog (WSAVA / AAHA nutrition guidance).
const DAILY_FACTOR = 1.6
// Treats should stay at or under 10% of daily calories (the usual vet guideline).
const TREAT_SHARE = 0.1

type Tier = 'danger' | 'check' | 'note' | 'ok'

type Rule = {
  id: string
  name: string
  tier: Tier
  patterns: RegExp[]
  reason: string
  link?: { href: string; label: string }
  /** Hide this chip if any of these rules matched first (its words are still consumed). */
  unless?: string[]
}

const SWEETENERS = ['xylitol', 'polyols', 'sugar-alcohol', 'erythritol', 'stevia', 'monk-fruit', 'other-sweeteners']

// Rules run in order. Each one removes the words it matched, so later, broader
// rules ("sugar", "sweetener") do not fire again on "birch sugar" or "sugar alcohol".
// Toxicity notes: ASPCA Animal Poison Control and Merck Veterinary Manual.
const RULES: Rule[] = [
  {
    id: 'xylitol',
    name: 'Xylitol',
    tier: 'danger',
    patterns: [/\bxylitol\b/, /\bbirch(?: bark)? sugar\b/, /\bwood sugar\b/, /\be ?-? ?967\b/],
    reason: 'Poisonous to dogs. It can crash blood sugar within an hour and damage the liver. Do not share any amount.',
    link: { href: '/tools/dog-xylitol-toxicity-calculator', label: 'Already eaten? Check the dose' },
  },
  {
    id: 'polyols',
    name: 'Another sugar alcohol',
    tier: 'check',
    patterns: [/\b(?:maltitol|sorbitol|mannitol|isomalt|lactitol)\b/],
    reason: 'Not known to poison dogs the way xylitol does, but large amounts cause diarrhea. Ask the maker whether xylitol is also in the blend.',
  },
  {
    id: 'sugar-alcohol',
    name: 'Unnamed sugar alcohol',
    tier: 'check',
    patterns: [/\bsugar alcohols?\b/, /\bpolyols?\b/],
    reason: 'Xylitol is a sugar alcohol, and the label does not say which one this is. Ask the maker before sharing.',
    unless: ['xylitol', 'polyols'],
  },
  {
    id: 'erythritol',
    name: 'Erythritol',
    tier: 'check',
    patterns: [/\berythritol\b/],
    reason: 'Not known to be toxic to dogs, but it is often blended with xylitol. Make sure xylitol is not also in the list, or ask the maker.',
  },
  {
    id: 'stevia',
    name: 'Stevia',
    tier: 'check',
    patterns: [/\bstevia(?: leaf)?(?: extract)?\b/, /\bsteviol(?: glycosides?)?\b/, /\brebaudioside\b/],
    reason: 'Not known to be toxic to dogs, but sugar-free blends sometimes pair it with xylitol. Check the full list or ask the maker.',
  },
  {
    id: 'monk-fruit',
    name: 'Monk fruit',
    tier: 'check',
    patterns: [/\bmonk ?fruit(?: extract)?\b/, /\bluo han guo\b/, /\bmogrosides?\b/],
    reason: 'Not known to be toxic to dogs, but it is usually mixed with other sweeteners, sometimes xylitol. Check with the maker.',
  },
  {
    id: 'other-sweeteners',
    name: 'Sugar substitute',
    tier: 'check',
    patterns: [/\bsucralose\b/, /\ballulose\b/, /\baspartame\b/, /\bacesulfame(?: k| potassium)?\b/, /\bsaccharin\b/],
    reason: 'Not known to poison dogs in small amounts, but it shows the spread uses sugar substitutes. Ask the maker whether xylitol is in the blend too.',
  },
  {
    id: 'sweetener',
    name: 'Unnamed sweetener',
    tier: 'check',
    patterns: [/\b(?:natural |artificial |non-?nutritive |plant-?based )?sweeten(?:er|ers|ing)\b/],
    reason: 'The label does not say which sweetener this is, and it could be xylitol. Ask the maker before sharing.',
    unless: SWEETENERS,
  },
  {
    id: 'sugar-free',
    name: 'Sugar-free or keto claim',
    tier: 'check',
    patterns: [/\bsugar-? ?free\b/, /\bsugarless\b/, /\bketo\b/, /\b(?:low|reduced|zero)-? ?sugar\b/],
    reason: 'Sugar-free and keto spreads are the most likely to contain xylitol. No sweetener is named in what you pasted, so check the full list or ask the maker.',
    unless: [...SWEETENERS, 'sweetener'],
  },
  {
    id: 'chocolate',
    name: 'Chocolate or cocoa',
    tier: 'danger',
    patterns: [/\b(?:dark |milk |white )?chocolate\b/, /\bcocoa\b(?! butter)/, /\bcacao\b(?! butter)/],
    reason: 'Contains theobromine, which dogs clear very slowly. A lick is unlikely to poison a large dog, but it is not a dog treat.',
    link: { href: '/tools/dog-chocolate-toxicity-calculator', label: 'Ate a lot? Check the dose' },
  },
  {
    id: 'cocoa-butter',
    name: 'Cocoa butter',
    tier: 'note',
    patterns: [/\b(?:cocoa|cacao) butter\b/],
    reason: 'Holds very little theobromine on its own, but it is almost pure fat.',
    unless: ['chocolate'],
  },
  {
    id: 'caffeine',
    name: 'Coffee or caffeine',
    tier: 'danger',
    patterns: [/\bcoffee\b/, /\bespresso\b/, /\bcaffeine\b/, /\bguarana\b/, /\bmatcha\b/],
    reason: 'Caffeine overstimulates a dog\'s heart and nervous system.',
    link: { href: '/tools/dog-caffeine-toxicity-calculator', label: 'Check a caffeine dose' },
  },
  {
    id: 'grapes',
    name: 'Raisins or grapes',
    tier: 'danger',
    patterns: [/\braisins?\b/, /\bsultanas?\b/, /\bcurrants?\b/, /\bgrapes?\b(?! ?seed)/],
    reason: 'Linked to sudden kidney failure in dogs, with no known safe amount.',
    link: { href: '/tools/dog-grape-raisin-toxicity-calculator', label: 'Already eaten? See what to do' },
  },
  {
    id: 'macadamia',
    name: 'Macadamia nuts',
    tier: 'danger',
    patterns: [/\bmacadamias?\b/],
    reason: 'Can cause weakness, wobbly back legs, vomiting and fever within about 12 hours.',
    link: { href: '/tools/dog-macadamia-nut-toxicity-calculator', label: 'Check how many is too many' },
  },
  {
    id: 'onion',
    name: 'Onion family',
    tier: 'danger',
    patterns: [/\bonions?\b/, /\bshallots?\b/, /\bleeks?\b/, /\bchives?\b/, /\bscallions?\b/],
    reason: 'Damages red blood cells. Dried onion is concentrated, and small amounts add up if given often.',
    link: { href: '/tools/dog-onion-toxicity-calculator', label: 'Check an onion dose' },
  },
  {
    id: 'garlic',
    name: 'Garlic',
    tier: 'danger',
    patterns: [/\bgarlic\b/],
    reason: 'Several times stronger than onion and damages red blood cells the same way. Not suitable as a regular treat.',
    link: { href: '/tools/dog-garlic-toxicity-calculator', label: 'Check a garlic dose' },
  },
  {
    id: 'nutmeg',
    name: 'Nutmeg',
    tier: 'danger',
    patterns: [/\bnutmeg\b/, /\bmace\b/],
    reason: 'Contains myristicin, which affects the nervous system. A pinch in a spread is unlikely to poison, but a plain jar is the safer choice for regular treats.',
  },
  {
    id: 'salt',
    name: 'Salt',
    tier: 'note',
    patterns: [/\b(?:sea |kosher |pink |himalayan )?salt(?:ed)?\b/],
    reason: 'Most peanut butters have a little. Fine in treat amounts. Choose unsalted if you use it every day or your dog has heart or kidney disease.',
  },
  {
    id: 'palm',
    name: 'Palm oil',
    tier: 'note',
    patterns: [/\bpalm (?:fruit |kernel )?oil\b/],
    reason: 'Stops the oil from separating. Safe, but adds fat and calories.',
  },
  {
    id: 'hydrogenated',
    name: 'Hydrogenated oil',
    tier: 'note',
    patterns: [/\b(?:fully |partially )?hydrogenated\b/],
    reason: 'Keeps the spread smooth. Safe in small amounts, but adds fat.',
  },
  {
    id: 'sugar',
    name: 'Sugar or honey',
    tier: 'note',
    patterns: [
      /\b(?:cane |brown |coconut |powdered |raw |organic )?sugar\b/, /\bhoney\b/, /\bmolasses\b/,
      /\bcorn syrup(?: solids)?\b/, /\bdextrose\b/, /\bmaple syrup\b/, /\bagave(?: syrup| nectar)?\b/, /\bsyrup\b/,
    ],
    reason: 'Not toxic to dogs. Adds calories, so keep portions small.',
  },
  {
    id: 'cinnamon',
    name: 'Cinnamon',
    tier: 'note',
    patterns: [/\bcinnamon\b/],
    reason: 'Not toxic in the small amounts used in spreads. Spiced spreads can also contain nutmeg, so check for it.',
  },
  {
    id: 'peanuts',
    name: 'Peanuts',
    tier: 'ok',
    patterns: [/\bpeanuts?\b/],
    reason: 'Safe for most dogs in small amounts.',
  },
]

const TIER_ORDER: Tier[] = ['danger', 'check', 'note', 'ok']
const TIER_PILL: Record<Tier, { tone?: 'green' | 'amber' | 'red'; label: string; className: string }> = {
  danger: { tone: 'red', label: 'Do not give', className: c.chipDanger },
  check: { tone: 'amber', label: 'Check', className: c.chipCheck },
  note: { label: 'Fine in small amounts', className: c.chipNote },
  ok: { tone: 'green', label: 'Safe', className: c.chipOk },
}

// Written for this page. No brands.
const SAMPLES = [
  { label: 'Plain peanut butter', text: 'Ingredients: Dry roasted peanuts, salt.' },
  {
    label: 'Sugar-free blend',
    text: 'Ingredients: Roasted peanuts, palm fruit oil, birch sugar, sea salt, monk fruit extract, natural flavor.',
  },
  {
    label: 'Chocolate peanut spread',
    text: 'Ingredients: Peanuts, cane sugar, cocoa (processed with alkali), palm oil, cocoa butter, salt, soy lecithin, vanilla extract.',
  },
]

type Finding = { rule: Rule; match: string }

/** Lower-case, strip accents and punctuation, keep hyphens (sugar-free, E-967). */
function normalize(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[()[\]{},;:.*•·|/\\!?"“”'’+&%]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return ` ${cleaned} `
}

function analyze(raw: string): Finding[] {
  let text = normalize(raw)
  const matched = new Set<string>()
  const findings: Finding[] = []
  for (const rule of RULES) {
    let match: string | null = null
    for (const re of rule.patterns) {
      const m = text.match(re)
      if (m) {
        match = m[0].trim()
        break
      }
    }
    if (match === null) continue
    for (const re of rule.patterns) text = text.replace(new RegExp(re.source, 'g'), ' ')
    const hidden = rule.unless?.some(id => matched.has(id)) ?? false
    matched.add(rule.id)
    if (!hidden) findings.push({ rule, match })
  }
  return findings.sort((x, y) => TIER_ORDER.indexOf(x.rule.tier) - TIER_ORDER.indexOf(y.rule.tier))
}

function verdict(findings: Finding[]): { level: RiskLevel; title: string; body: string } {
  if (findings.length === 0) {
    return {
      level: 'low',
      title: 'Nothing flagged, but check the list is complete',
      body: 'We did not find any of the ingredients we look for, not even peanuts. Make sure you pasted the full ingredient list from the label.',
    }
  }
  if (findings.some(f => f.rule.id === 'xylitol')) {
    return {
      level: 'critical',
      title: 'Do not give: this contains xylitol',
      body: 'Xylitol is poisonous to dogs, even in small amounts. Keep this jar out of reach and pick a plain peanut butter for your dog.',
    }
  }
  if (findings.some(f => f.rule.tier === 'danger')) {
    return {
      level: 'high',
      title: 'Do not give this one',
      body: 'It contains at least one ingredient that can harm dogs. Choose a plain peanut butter for treats instead.',
    }
  }
  if (findings.some(f => f.rule.tier === 'check')) {
    return {
      level: 'moderate',
      title: 'Check with the maker first',
      body: 'Nothing here is known to be toxic on its own, but the label does not rule out xylitol. Ask the company whether the product contains xylitol (also called birch sugar) before you share it.',
    }
  }
  return {
    level: 'none',
    title: 'Looks safe for your dog',
    body: 'None of the ingredients we check for are a problem. Peanut butter is still rich, so keep portions small.',
  }
}

function fmtSpoons(tbsp: number): string {
  const tsp = tbsp * 3
  if (tsp < 0.5) return 'under 1/2 tsp'
  if (tsp < 3) return `${Math.round(tsp * 2) / 2} tsp`
  return `${Math.round(tbsp * 4) / 4} tbsp`
}

export default function Calculator() {
  const [text, setText] = useState('')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('lb')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const hasText = text.trim().length >= 3
  const hasWeight = weight.trim() !== ''
  const w = hasWeight ? parsePositive(weight) : null

  let error: string | null = null
  if (!hasText) error = 'Paste or type the ingredient list from the jar.'
  else if (hasWeight && w === null) error = 'Enter a valid weight, or leave it blank.'

  const findings = submitted && !error ? analyze(text) : null
  const v = findings ? verdict(findings) : null
  const hasXylitol = findings?.some(f => f.rule.id === 'xylitol') ?? false

  let allowance: null | { kg: number; daily: number; treat: number; tbsp: number } = null
  if (findings && w !== null) {
    const kg = toKg(w, weightUnit)
    const daily = DAILY_FACTOR * restingKcal(kg)
    const treat = TREAT_SHARE * daily
    allowance = { kg, daily, treat, tbsp: treat / KCAL_PER_TBSP }
  }

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Check this peanut butter →">
        <FieldGrid>
          <Field label="Ingredient list" htmlFor="pb-ingredients" full hint="Copy it from the back of the jar. Capitals, commas and brackets do not matter.">
            <TextArea
              id="pb-ingredients"
              value={text}
              onChange={val => { setText(val); reset() }}
              placeholder="e.g. Ingredients: Roasted peanuts, sugar, palm oil, salt."
              rows={4}
            />
            <div className={c.samples}>
              <span className={c.samplesLabel}>Try an example:</span>
              {SAMPLES.map(sample => (
                <button
                  key={sample.label}
                  type="button"
                  className={c.sample}
                  onClick={() => { setText(sample.text); setSubmitted(true) }}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Dog's weight (optional)" htmlFor="pb-weight" hint="Adds a sensible daily maximum.">
            <NumberWithUnit
              id="pb-weight"
              value={weight}
              onChange={val => { setWeight(val); reset() }}
              unit={weightUnit}
              units={['lb', 'kg'] as const}
              onUnitChange={u => { setWeightUnit(u); reset() }}
              placeholder={weightUnit === 'kg' ? 'e.g. 12' : 'e.g. 25'}
              unitLabel="Weight unit"
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && error && <ErrorText>{error}</ErrorText>}

      {findings && v && (
        <Result title="Peanut butter check">
          <RiskBanner level={v.level} title={v.title}>{v.body}</RiskBanner>

          {hasXylitol && (
            <Callout tone="danger">
              <strong>Has your dog already eaten some?</strong> Call your vet now, even if your dog seems fine: blood sugar can drop within an hour. Estimate the dose with the{' '}
              <Link href="/tools/dog-xylitol-toxicity-calculator">xylitol toxicity calculator</Link>.
            </Callout>
          )}

          {findings.length > 0 && (
            <ul className={c.chips} aria-label="Ingredients found">
              {findings.map(f => {
                const pill = TIER_PILL[f.rule.tier]
                const showMatch = f.match !== f.rule.name.toLowerCase()
                return (
                  <li key={f.rule.id} className={`${c.chip} ${pill.className}`}>
                    <div>
                      <div>
                        <Pill tone={pill.tone}>{pill.label}</Pill>{' '}
                        <span className={c.chipName}>{f.rule.name}</span>
                        {showMatch && <span className={c.chipMatch}>listed as &ldquo;{f.match}&rdquo;</span>}
                      </div>
                      <div className={c.chipReason}>
                        {f.rule.reason}
                        {f.rule.link && (
                          <>
                            {' '}
                            <Link href={f.rule.link.href}>{f.rule.link.label} →</Link>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {allowance && (
            <>
              <Stats
                items={[
                  { label: 'Daily calories', value: `${Math.round(allowance.daily)} kcal`, sub: 'typical adult dog (estimate)' },
                  { label: 'Treat budget', value: `${Math.round(allowance.treat)} kcal`, sub: '10% of daily calories' },
                  { label: 'Peanut butter max', value: fmtSpoons(allowance.tbsp), sub: 'a day, if no other treats' },
                ]}
              />
              <Advice>
                <p>
                  <strong>Daily maximum for a {formatWeight(allowance.kg, weightUnit)} dog.</strong>{' '}
                  {v.level === 'none' || v.level === 'low'
                    ? 'This is the most to give in a day, and only if your dog gets no other treats. Share the budget if it does.'
                    : 'This applies to a plain, dog-safe peanut butter, not the jar above.'}{' '}
                  Puppies, very active dogs and dogs on a diet need different amounts, so ask your vet.
                </p>
              </Advice>
            </>
          )}

          <Disclaimer>
            The checker reads words, not amounts, and can miss an ingredient written in an unusual way. If a label is unclear, ask the maker or your vet. This tool does not replace advice from your vet.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
