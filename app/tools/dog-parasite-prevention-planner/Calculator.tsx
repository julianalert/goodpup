'use client'

import { useState } from 'react'
import {
  CalcForm, FieldGrid, Field, Choices, Checkboxes, Result, BigNumber, Stats,
  Advice, Callout, DataTable, Pill, Disclaimer, ErrorText,
} from '../_components/ui'

/* -------------------------------------------------------------- guidelines */
// Sources: CAPC (Companion Animal Parasite Council) general guidelines; ESCCAP
// guideline 1 (worm control in dogs and cats) and its vector-borne disease guidance;
// American Heartworm Society (AHS) canine guidelines; UK government pet travel rules.

// CAPC: puppies are dewormed every 2 weeks from 2 to 8 weeks old, then monthly until 6 months.
const PUPPY_WORMING = { everyWeeks: 2, fromWeeks: 2, toWeeks: 8, monthlyUntilMonths: 6 }
// ESCCAP: adult dogs are wormed at least 4 times a year; monthly when risk is high
// (scavenging, raw food, young children or someone with a weak immune system at home).
const ADULT_WORMING_PER_YEAR = 4
// CAPC: fecal tests 4 times in a puppy's first year, then 1–2 times a year in adults (up to 4 if high risk).
const FECAL_PUPPY_PER_YEAR = 4
const FECAL_ADULT_MIN = 1
const FECAL_ADULT_MAX = 2
const FECAL_HIGH_RISK = 4
// AHS: start heartworm prevention by 8 weeks of age, give it all year, test every year.
const HEARTWORM_START_WEEKS = 8
// AHS: puppies under 7 months can start prevention without a heartworm test.
const HEARTWORM_NO_TEST_UNDER_MONTHS = 7
// UK rule (also Ireland, Finland, Malta, Norway): a vet-given tapeworm treatment 1–5 days before arrival.
const TAPEWORM_ENTRY_DAYS = '1 to 5'

/* ------------------------------------------------------------------- types */

type Region = 'usSouth' | 'usNorth' | 'canada' | 'uk' | 'australia' | 'europe'
type Factor = 'woods' | 'swims' | 'scavenges' | 'raw' | 'vulnerable' | 'cats' | 'travel' | 'puppy'
type Level = 'none' | 'low' | 'moderate' | 'high'

type Row = {
  parasite: string
  level: Level
  levelNote?: string
  /** Replaces the risk pill (used for the stool test row, which is not a parasite) */
  badge?: { label: string; tone?: 'green' | 'amber' | 'red' }
  often: string
  notes: string[]
}

const REGIONS: Record<Region, { label: string; description: string }> = {
  usSouth: { label: 'US South', description: 'Or anywhere warm all year' },
  usNorth: { label: 'US North', description: 'Cold winters with frost or snow' },
  canada: { label: 'Canada', description: 'Southern Canada, where most dogs live' },
  uk: { label: 'United Kingdom', description: 'Including Ireland' },
  australia: { label: 'Australia', description: 'Or New Zealand' },
  europe: { label: 'Europe', description: 'Mainland Europe' },
}

const FACTOR_OPTIONS: { value: Factor; label: string }[] = [
  { value: 'woods', label: 'Hikes in woods or long grass' },
  { value: 'swims', label: 'Swims in lakes or ponds' },
  { value: 'scavenges', label: 'Eats slugs, snails, grass or poop, or hunts' },
  { value: 'raw', label: 'Eats raw food' },
  { value: 'vulnerable', label: 'Young children or someone with a weak immune system at home' },
  { value: 'cats', label: 'Lives with cats' },
  { value: 'travel', label: 'Travels to other countries or states' },
  { value: 'puppy', label: 'Puppy under 6 months' },
]

const LEVEL_LABEL: Record<Level, string> = { none: 'Not needed here', low: 'Low', moderate: 'Moderate', high: 'High' }
const LEVEL_TONE: Record<Level, 'green' | 'amber' | 'red' | undefined> = { none: undefined, low: 'green', moderate: 'amber', high: 'red' }
const LEVELS: Level[] = ['none', 'low', 'moderate', 'high']

function bump(level: Level, by = 1): Level {
  return LEVELS[Math.min(LEVELS.length - 1, LEVELS.indexOf(level) + by)]
}

const WARM: Region[] = ['usSouth', 'australia']
const NORTH_AMERICA: Region[] = ['usSouth', 'usNorth', 'canada']

/* -------------------------------------------------------------------- plan */

function buildPlan(region: Region, f: Set<Factor>): Row[] {
  const rows: Row[] = []
  const warm = WARM.includes(region)
  const highWormRisk = f.has('scavenges') || f.has('raw') || f.has('vulnerable')

  // Fleas
  {
    const notes = ['Treat every dog and cat in the home at the same time, each with a product made for its species.']
    if (f.has('cats')) notes.push('Never use a dog flea product on a cat. Some contain permethrin, which can kill cats.')
    if (f.has('swims')) notes.push('Swimming can wash off spot-on treatments. Ask your vet about a chewable or a water-resistant option.')
    if (f.has('puppy')) notes.push('Check the minimum age and weight on the label before treating a puppy.')
    notes.push('Fleas also pass on tapeworm, so flea control protects against both.')
    rows.push({
      parasite: 'Fleas',
      level: f.has('cats') ? 'high' : warm ? 'high' : 'moderate',
      often: warm ? 'Monthly, all year' : 'Monthly, all year: heated homes let fleas breed through the winter',
      notes,
    })
  }

  // Ticks
  {
    const base: Level = region === 'usSouth' || region === 'australia' ? 'high' : 'moderate'
    const notes: string[] = []
    if (f.has('woods')) notes.push('Check your dog after every walk in grass or woods: ears, armpits, groin, between the toes and under the collar.')
    notes.push('Remove ticks with a tick tool, twisting slowly. Do not squeeze, burn or smother them.')
    if (region === 'australia') notes.push('Paralysis ticks on the east coast can kill. Search your dog every day and see a vet straight away if it wobbles, gags, coughs or its bark changes.')
    else if (region === 'usSouth') notes.push('Ticks are active all year here and spread ehrlichiosis, anaplasmosis and other infections.')
    else notes.push('Ticks spread Lyme disease and other infections. Adult ticks stay active on mild winter days.')
    rows.push({
      parasite: 'Ticks',
      level: f.has('woods') ? bump(base) : base,
      often: warm
        ? 'Monthly, or a longer-acting product as your vet directs, all year'
        : 'Monthly, or a longer-acting product as your vet directs. All year is safest; at least from early spring to late fall',
      notes,
    })
  }

  // Heartworm
  {
    const notes: string[] = []
    let level: Level
    let often: string
    let levelNote: string | undefined
    if (region === 'uk') {
      level = f.has('travel') ? 'moderate' : 'none'
      levelNote = f.has('travel') ? 'when you travel' : undefined
      often = f.has('travel')
        ? 'Only for trips to places where it is found, such as southern Europe or the US: monthly while away and for one month after you return'
        : 'Not needed at home: heartworm is not established in the UK'
      if (!f.has('travel')) notes.push('If you ever take your dog to southern Europe or the US, ask your vet about prevention before you go.')
    } else if (region === 'europe') {
      level = f.has('travel') || f.has('swims') ? 'high' : 'moderate'
      levelNote = 'depends where you live'
      often = 'Southern and eastern Europe: monthly through mosquito season and for a month after, or all year (ESCCAP). Northern Europe: for trips south'
      notes.push('Mosquitoes spread heartworm and it is moving north. Ask your vet how common it is where you live.')
    } else {
      level = region === 'usSouth' ? 'high' : region === 'canada' ? 'low' : 'moderate'
      if (f.has('swims') || f.has('travel')) level = bump(level)
      if (region === 'canada') {
        often = 'Monthly. All year is the simplest way to avoid gaps, as the American Heartworm Society advises in the US; in colder parts of Canada many vets give it from June to November. Test as your vet advises'
      } else if (region === 'australia') {
        often = 'Monthly, or a long-acting injection from your vet, all year, plus a test as your vet advises'
      } else {
        often = 'Monthly, all year, as the American Heartworm Society advises, plus a test every year'
      }
      if (region === 'usNorth') notes.push('Heartworm has been found in all 50 states, including the cold ones.')
      if (f.has('swims')) notes.push('Mosquitoes breed near still water, so dogs that spend time at lakes and ponds get bitten more.')
      if (f.has('travel') && NORTH_AMERICA.includes(region)) notes.push('Trips to the South raise the risk: the southern states have the most cases.')
      notes.push('Test every year, even on prevention: one late dose can let an infection through.')
    }
    if (f.has('puppy') && level !== 'none') {
      notes.push(`Start by ${HEARTWORM_START_WEEKS} weeks of age. Puppies under ${HEARTWORM_NO_TEST_UNDER_MONTHS} months can start without a test; your vet tests later.`)
    }
    if (level !== 'none') notes.push('Treating an infected dog takes months and is hard on the dog. Prevention is far easier.')
    rows.push({ parasite: 'Heartworm', level, levelNote, often, notes })
  }

  // Intestinal worms
  {
    const notes: string[] = []
    let often: string
    if (f.has('puppy')) {
      often = `Every ${PUPPY_WORMING.everyWeeks} weeks from ${PUPPY_WORMING.fromWeeks} to ${PUPPY_WORMING.toWeeks} weeks old, then monthly until ${PUPPY_WORMING.monthlyUntilMonths} months (CAPC). After that, as for adults`
      notes.push('Many puppies are born with roundworms passed on by the mother, which is why worming starts so early. Ask the breeder what was given.')
    } else if (highWormRisk) {
      often = 'Monthly'
    } else if (NORTH_AMERICA.includes(region) || region === 'australia') {
      often = 'Monthly if your heartworm product also covers worms (most do; check yours). Otherwise at least 4 times a year'
    } else {
      often = `At least ${ADULT_WORMING_PER_YEAR} times a year (ESCCAP), or monthly with a combination product`
    }
    if (f.has('vulnerable')) notes.push('With young children or someone with a weak immune system at home, ESCCAP advises monthly worming.')
    if (f.has('scavenges') || f.has('raw')) notes.push('Scavenging, hunting and raw food all raise the worm risk, so monthly treatment makes sense.')
    notes.push('Roundworm eggs in dog poop can infect people, especially children who play in soil. Pick up poop straight away.')
    rows.push({
      parasite: 'Roundworms, hookworms and whipworms',
      level: f.has('puppy') || highWormRisk ? 'high' : 'moderate',
      often,
      notes,
    })
  }

  // Tapeworm
  {
    const notes = ['Dogs catch the flea tapeworm by swallowing fleas while grooming, so flea control comes first.']
    const hunter = f.has('scavenges') || f.has('raw')
    let level: Level = hunter ? 'moderate' : 'low'
    if (f.has('scavenges') && f.has('raw')) level = 'high'
    if (region === 'europe' && f.has('scavenges')) level = 'high'
    if (hunter) notes.push('Not every wormer covers tapeworm. Check the label or ask your vet.')
    if (region === 'europe' && f.has('scavenges')) notes.push('Fox tapeworm, found in parts of central Europe, can cause serious liver disease in people.')
    if (f.has('travel')) {
      notes.push(`Traveling into the UK, Ireland, Finland, Malta or Norway, even coming home? Most dogs need a vet-given tapeworm treatment ${TAPEWORM_ENTRY_DAYS} days before arrival.`)
    }
    rows.push({
      parasite: 'Tapeworm',
      level,
      often: hunter
        ? 'Regular tapeworm treatment for dogs that hunt, scavenge or eat raw meat: ESCCAP advises monthly for the highest-risk dogs. Your vet sets the interval'
        : 'Usually covered by flea control. Treat if you see rice-like segments near the tail or in the poop',
      notes,
    })
  }

  // Lungworm (UK and Europe)
  if (region === 'uk' || region === 'europe') {
    rows.push({
      parasite: 'Lungworm',
      level: f.has('scavenges') ? 'high' : 'moderate',
      often: f.has('scavenges')
        ? 'Monthly, with a product that covers lungworm'
        : 'Monthly in areas where it is common. Ask your vet how common it is near you',
      notes: [
        'Dogs catch it by eating slugs and snails, or by licking their slime off toys, bowls and grass.',
        'It can cause coughing, tiredness and bleeding problems. Not every wormer covers it.',
        'Bring toys and water bowls inside at night, when slugs are out.',
      ],
    })
  }

  // Sandflies and mosquitoes: southern Europe
  if (region === 'europe' || f.has('travel')) {
    const local = region === 'europe'
    rows.push({
      parasite: 'Sandflies and mosquitoes (southern Europe)',
      level: local || region === 'uk' ? 'moderate' : 'low',
      levelNote: local ? 'high in the south' : 'only for trips there',
      often: 'A collar or spot-on that repels sandflies and mosquitoes, from spring to late fall. Start before you travel',
      notes: [
        'Sandflies spread leishmaniasis, a lifelong disease in dogs that can be managed but rarely cured.',
        'Keep your dog indoors from dusk to dawn, when sandflies bite.',
        'Ask your vet about a leishmaniasis vaccine if you live in or spend long stays in southern Europe.',
        'Ticks there also carry babesiosis and ehrlichiosis, so keep tick protection up.',
      ],
    })
  }

  // Fecal tests
  {
    const notes = ['A stool test finds worms you cannot see and shows whether your routine is working. Bring a fresh sample.']
    if (f.has('swims')) notes.push('Drinking from lakes and ponds can pass on Giardia. Ask for a Giardia test if your dog gets loose stools.')
    if (f.has('raw')) notes.push('Raw meat and organs can carry parasites that wormers miss, which a stool test can pick up.')
    const frequent = f.has('puppy') || highWormRisk
    rows.push({
      parasite: 'Stool (fecal) test at the vet',
      level: 'low',
      badge: frequent ? { label: 'More often', tone: 'amber' } : { label: 'Routine', tone: 'green' },
      often: f.has('puppy')
        ? `${FECAL_PUPPY_PER_YEAR} times in the first year (CAPC)`
        : highWormRisk
          ? `Up to ${FECAL_HIGH_RISK} times a year (CAPC)`
          : `${FECAL_ADULT_MIN}–${FECAL_ADULT_MAX} times a year (CAPC)`,
      notes,
    })
  }

  return rows
}

/** Vet tests a year: stool tests (CAPC) plus a yearly heartworm test where heartworm prevention is given all year (AHS). */
function vetTestsPerYear(region: Region, f: Set<Factor>, heartworm: Row | undefined): { value: string; sub: string } {
  const high = f.has('puppy') || f.has('scavenges') || f.has('raw') || f.has('vulnerable')
  const [lo, hi] = high ? [FECAL_HIGH_RISK, FECAL_HIGH_RISK] : [FECAL_ADULT_MIN, FECAL_ADULT_MAX]
  const hw = heartworm && heartworm.level !== 'none' && (NORTH_AMERICA.includes(region) || region === 'australia') ? 1 : 0
  return {
    value: lo === hi ? `${lo + hw}` : `${lo + hw}–${hi + hw}`,
    sub: hw ? 'stool tests plus a heartworm test' : 'stool tests',
  }
}

function wormingSummary(region: Region, f: Set<Factor>): { value: string; sub: string } {
  if (f.has('puppy')) return { value: 'Every 2 weeks', sub: 'to 8 weeks old, then monthly' }
  if (f.has('scavenges') || f.has('raw') || f.has('vulnerable')) return { value: 'Monthly', sub: 'because of your dog\'s higher risk' }
  if (NORTH_AMERICA.includes(region) || region === 'australia') return { value: 'Monthly', sub: 'usually with the heartworm dose' }
  return { value: `${ADULT_WORMING_PER_YEAR} times a year`, sub: 'at least (ESCCAP)' }
}

/* -------------------------------------------------------------- component */

export default function Calculator() {
  const [region, setRegion] = useState<Region | ''>('')
  const [factors, setFactors] = useState<Factor[]>([])
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)
  const valid = region !== ''

  const set = new Set(factors)
  const rows = submitted && region !== '' ? buildPlan(region, set) : null
  const count = (level: Level) => (rows ? rows.filter(r => r.level === level && !r.badge).length : 0)
  const tests = rows && region !== '' ? vetTestsPerYear(region, set, rows.find(r => r.parasite === 'Heartworm')) : null
  const worming = region !== '' ? wormingSummary(region, set) : null

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Build my parasite plan →">
        <FieldGrid>
          <Field label="Where you live" full>
            <Choices
              value={region}
              onChange={v => { setRegion(v); reset() }}
              cols={3}
              options={(Object.keys(REGIONS) as Region[]).map(k => ({ value: k, label: REGIONS[k].label, description: REGIONS[k].description }))}
            />
          </Field>
          <Field label="Your dog's life (tick all that apply)" full>
            <Checkboxes values={factors} onChange={v => { setFactors(v); reset() }} options={FACTOR_OPTIONS} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && <ErrorText>Choose where you live to build the plan.</ErrorText>}

      {rows && (
        <Result title="Your dog's parasite plan">
          <BigNumber
            value={count('high')}
            unit={count('high') === 1 ? 'high-risk parasite' : 'high-risk parasites'}
            sub={`plus ${count('moderate')} moderate for your dog's region and lifestyle`}
            color={count('high') > 0 ? '#B84034' : undefined}
          />
          {tests && worming && (
            <Stats
              items={[
                { label: 'Flea and tick', value: 'Every month', sub: 'all year is safest' },
                { label: 'Worming', value: worming.value, sub: worming.sub },
                { label: 'Vet tests a year', value: tests.value, sub: tests.sub },
              ]}
            />
          )}

          <DataTable
            columns={['Parasite', 'Risk for your dog', 'How often', 'Notes']}
            rows={rows.map(r => [
              r.parasite,
              <span key="level" style={{ whiteSpace: 'nowrap' }}>
                {r.badge
                  ? <Pill tone={r.badge.tone}>{r.badge.label}</Pill>
                  : <Pill tone={LEVEL_TONE[r.level]}>{LEVEL_LABEL[r.level]}</Pill>}
                {r.levelNote && <span style={{ display: 'block', fontSize: 12, marginTop: 4 }}>{r.levelNote}</span>}
              </span>,
              <span key="often" style={{ display: 'block', minWidth: 180 }}>{r.often}</span>,
              <span key="notes" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, minWidth: 220 }}>
                {r.notes.map(n => <span key={n}>{n}</span>)}
              </span>,
            ])}
          />

          <Callout tone={factors.includes('cats') ? 'danger' : 'warn'}>
            <strong>Never use dog flea or tick products on cats.</strong> Some dog products contain permethrin, which is highly toxic to cats, even from close contact with a freshly treated dog. Treat cats only with products made for cats.
          </Callout>

          <Advice>
            <p><strong>Keep it simple</strong></p>
            <ul>
              <li>One combination product can often cover several rows of this table. Your vet picks the mix that fits your dog&apos;s weight, age, breed and health.</li>
              <li>Give treatments on the same date every month and set a phone reminder.</li>
              <li>Weigh your dog before each new pack: doses go by weight band.</li>
              <li>When you treat fleas, wash bedding on hot and vacuum often. Most of a flea problem lives in the home, not on the dog.</li>
            </ul>
          </Advice>

          <Disclaimer>
            Based on CAPC, ESCCAP and American Heartworm Society guidance. Products differ in what they cover, some breeds such as collies react badly to certain parasite drugs, and local risk changes from town to town. Let your vet pick the products and tailor the final plan to your dog.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
