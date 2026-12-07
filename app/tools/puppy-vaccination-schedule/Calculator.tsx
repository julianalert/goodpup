'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, TextInput, Select, Choices, Checkboxes, Result, Stats,
  Advice, Callout, DataTable, Pill, Disclaimer, ErrorText,
} from '../_components/ui'
import { addDays, formatDate, parseDateInput } from '@/lib/tools-units'

/* -------------------------------------------------------------- guidelines */
// Sources: WSAVA 2024 Guidelines for the Vaccination of Dogs and Cats; AAHA 2022
// Canine Vaccination Guidelines; AVSAB Position Statement on Puppy Socialization.

// Core puppy series: first dose at 6–8 weeks, then every 2–4 weeks until the last
// dose falls at 16 weeks or older (WSAVA 2024, AAHA 2022). We show 8, 12 and 16 weeks.
const CORE_WEEKS = [8, 12, 16]
// WSAVA 2024: an extra core dose at 26 weeks (or an antibody test) for puppies whose
// maternal antibodies blocked the series. AAHA 2022 places the booster within a year instead.
const CORE_26_WEEKS = 26
// Leptospirosis: two doses 2–4 weeks apart from 8 weeks of age, then yearly (AAHA 2022, WSAVA 2024).
const LEPTO_WEEKS = [8, 12]
// Bordetella (kennel cough) for social dogs: from the first visit, then yearly (AAHA 2022).
const BORDETELLA_WEEK = 8
// Canine influenza (US) and Lyme (US/Canada tick areas): two doses 2–4 weeks apart, then yearly (AAHA 2022).
const FLU_WEEKS = [12, 16]
const LYME_WEEKS = [12, 16]
// Rabies: one dose at 12–16 weeks as local law requires, a booster 1 year later, then
// every 1 or 3 years by law and product (AAHA 2022). Shown at the 16-week visit.
const RABIES_WEEK = 16
// First-year boosters: one year after the last puppy dose (AAHA 2022; rabies 1 year after the first dose).
const BOOSTER_AFTER_DAYS = 365
// Adult with unknown history: two core doses 2–4 weeks apart (AAHA 2022); WSAVA 2024 notes one
// modified-live dose can be enough. The second visit is shown 3 weeks after the first.
const ADULT_SECOND_VISIT_DAYS = 21
// AVSAB: puppy classes can start once the first vaccine was given at least 7 days earlier.
const CLASS_AFTER_FIRST_DOSE_DAYS = 7
// Vets usually allow public places 1–2 weeks after the final puppy dose; we use the later end.
const PUBLIC_AFTER_FINAL_DAYS = 14
// Older than this, a puppy schedule is no longer useful: point to the adult option.
const MAX_PUPPY_AGE_DAYS = 730
// A visit within this many days is flagged as "coming up".
const SOON_DAYS = 14

/* ------------------------------------------------------------------- types */

type Mode = 'puppy' | 'adult'
type Country = 'us' | 'ca' | 'uk' | 'au' | 'eu'
type Lifestyle = 'social' | 'ticks' | 'rural' | 'travel'
type Tone = 'green' | 'amber' | 'red'

type Shot = { name: string; tag: string; tone?: Tone }
type Visit = { age: string; date: Date; shots: Shot[]; notes: string[] }
type Booster = { vaccine: string; often: string; note: string }

const COUNTRIES: Record<Country, {
  label: string
  /** Name of the core combination vaccine */
  core: string
  rabies: 'law' | 'some-areas' | 'varies' | 'travel'
  lepto: 'recommended' | 'core' | 'area'
  flu: boolean
  lyme: boolean
}> = {
  us: { label: 'United States', core: 'DHPP', rabies: 'law', lepto: 'recommended', flu: true, lyme: true },
  ca: { label: 'Canada', core: 'DHPP', rabies: 'some-areas', lepto: 'recommended', flu: false, lyme: true },
  uk: { label: 'United Kingdom', core: 'DHP', rabies: 'travel', lepto: 'core', flu: false, lyme: false },
  au: { label: 'Australia', core: 'C3', rabies: 'travel', lepto: 'area', flu: false, lyme: false },
  eu: { label: 'Europe or elsewhere', core: 'DHP', rabies: 'varies', lepto: 'core', flu: false, lyme: false },
}

const LIFESTYLE_OPTIONS: { value: Lifestyle; label: string; description: string }[] = [
  { value: 'social', label: 'Boarding, daycare, groomers or dog parks', description: 'Adds kennel cough, and canine flu in the US' },
  { value: 'ticks', label: 'Hiking, woods or ticks', description: 'Adds Lyme disease in the US and Canada' },
  { value: 'rural', label: 'Lakes, farms, rural areas or wildlife', description: 'Raises the leptospirosis risk' },
  { value: 'travel', label: 'Travel abroad', description: 'Rabies and pet travel rules' },
]

/* ----------------------------------------------------------------- helpers */

const DAY_MS = 86_400_000

function startOfToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

function ageLabel(days: number): string {
  if (days < 7) return `${days} day${days === 1 ? '' : 's'}`
  if (days < 26 * 7) return `${Math.floor(days / 7)} weeks`
  return `${Math.floor(days / 30.44)} months`
}

function coreName(country: Country, social: boolean): string {
  return country === 'au' && social ? 'C5' : COUNTRIES[country].core
}

function coreNote(country: Country, social: boolean): string {
  if (country === 'us' || country === 'ca') return 'DHPP covers distemper, adenovirus (hepatitis), parvovirus and parainfluenza.'
  if (country === 'au') {
    return social
      ? 'C5 is C3 (distemper, adenovirus, parvovirus) plus parainfluenza and Bordetella, the two main kennel cough germs. Some clinics give C3 first and C5 from the next visit.'
      : 'C3 covers distemper, adenovirus (hepatitis) and parvovirus. If your dog will ever board, ask for C5, which adds kennel cough.'
  }
  return 'DHP covers distemper, adenovirus (hepatitis) and parvovirus. Many vets add parainfluenza (DHPPi).'
}

function kennelCoughName(country: Country): string {
  return country === 'us' || country === 'ca' ? 'Bordetella (kennel cough)' : 'Kennel cough'
}

function leptoShot(country: Country, life: Lifestyle[], name: string): Shot {
  const mode = COUNTRIES[country].lepto
  if (mode === 'area') return life.includes('rural') ? { name, tag: 'Recommended', tone: 'green' } : { name, tag: 'Ask your vet' }
  if (mode === 'core') return { name, tag: 'Core here', tone: 'green' }
  return { name, tag: 'Recommended', tone: 'green' }
}

function leptoNote(country: Country, life: Lifestyle[]): string {
  const rural = life.includes('rural')
  const mode = COUNTRIES[country].lepto
  if (mode === 'recommended') {
    return 'AAHA 2022 recommends leptospirosis vaccination for every dog in North America: rats and raccoons spread it in cities too.'
      + (rural ? ' Farms, lakes and wildlife raise the risk further, so do not skip it.' : '')
  }
  if (mode === 'core') {
    return 'Vets in your region treat leptospirosis as a core vaccine. It spreads through the urine of rats and wildlife.'
      + (rural ? ' Farms, lakes and wildlife raise the risk further.' : '')
  }
  return 'Leptospirosis vaccination depends on local risk, so ask your vet whether there have been cases near you.'
    + (rural ? ' Farms, floodwater, lakes and rats all raise the risk.' : '')
}

function includesRabies(country: Country, life: Lifestyle[]): boolean {
  return COUNTRIES[country].rabies !== 'travel' || life.includes('travel')
}

function rabiesShot(country: Country, name: string): Shot {
  switch (COUNTRIES[country].rabies) {
    case 'law': return { name, tag: 'Required by law', tone: 'red' }
    case 'some-areas': return { name, tag: 'Required in many areas', tone: 'red' }
    case 'varies': return { name, tag: 'Often required', tone: 'amber' }
    default: return { name, tag: 'For travel' }
  }
}

function rabiesNote(country: Country): string {
  switch (country) {
    case 'us': return 'Rabies vaccination is required by law almost everywhere in the US. Some states require it from 12 weeks; your vet follows local rules.'
    case 'ca': return 'Rabies vaccination is required by law in some provinces and many cities, and advised for every dog.'
    case 'uk': return 'The UK is rabies-free, so this is for travel only. It can be given from 12 weeks. A microchip must go in first, and your puppy must wait 21 days after this shot before traveling.'
    case 'au': return 'Australia is rabies-free, so this is only for dogs leaving the country. Plan with your vet months ahead: bringing a dog back into Australia has strict rules.'
    default: return 'Rules vary by country, and rabies vaccination is required to cross most borders. A microchip must go in first, and the first trip can be 21 days after this shot.'
  }
}

/** The yearly visit: core booster, rabies booster and every yearly vaccine that applies. */
function yearlyShots(country: Country, life: Lifestyle[], kind: Mode): Shot[] {
  const c = COUNTRIES[country]
  const shots: Shot[] = [
    { name: `${c.core} booster`, tag: kind === 'puppy' ? 'If not given at 6 months' : 'Core', tone: 'green' },
  ]
  if (includesRabies(country, life)) shots.push(rabiesShot(country, 'Rabies booster'))
  shots.push(leptoShot(country, life, 'Leptospirosis (yearly)'))
  if (life.includes('social')) {
    shots.push(country === 'au'
      ? { name: 'Kennel cough part of C5 (yearly)', tag: 'Lifestyle', tone: 'amber' }
      : { name: `${kennelCoughName(country)} (yearly)`, tag: 'Lifestyle', tone: 'amber' })
  }
  if (life.includes('social') && c.flu) shots.push({ name: 'Canine influenza (yearly)', tag: 'Lifestyle', tone: 'amber' })
  if (life.includes('ticks') && c.lyme) shots.push({ name: 'Lyme disease (yearly)', tag: 'Lifestyle', tone: 'amber' })
  return shots
}

function yearlyNotes(country: Country, life: Lifestyle[]): string[] {
  const notes: string[] = []
  const r = COUNTRIES[country].rabies
  if (includesRabies(country, life) && r !== 'travel') notes.push('Book on or a little before this date so rabies stays valid.')
  notes.push('After this visit, the core vaccine is due every 3 years. The others stay yearly.')
  return notes
}

/* ----------------------------------------------------------- the schedules */

function puppyVisits(country: Country, life: Lifestyle[], dob: Date): Visit[] {
  const c = COUNTRIES[country]
  const social = life.includes('social')
  const ticks = life.includes('ticks')
  const core = coreName(country, social)
  const byWeek = new Map<number, Visit>()
  const at = (week: number): Visit => {
    let v = byWeek.get(week)
    if (!v) {
      v = { age: `${week} weeks`, date: addDays(dob, week * 7), shots: [], notes: [] }
      byWeek.set(week, v)
    }
    return v
  }

  const lastWeek = CORE_WEEKS[CORE_WEEKS.length - 1]
  CORE_WEEKS.forEach((week, i) => {
    at(week).shots.push({ name: `${core} #${i + 1}${week === lastWeek ? ' (last puppy dose)' : ''}`, tag: 'Core', tone: 'green' })
  })
  at(CORE_WEEKS[0]).notes.push(
    coreNote(country, social),
    'Bring any vaccine record from the breeder or shelter. If your puppy already had a dose at 6 weeks, your vet will space the rest 2–4 weeks apart.',
  )
  at(lastWeek).notes.push('This dose must be given at 16 weeks or older, because antibodies from the mother can block earlier doses.')

  LEPTO_WEEKS.forEach((week, i) => at(week).shots.push(leptoShot(country, life, `Leptospirosis #${i + 1}`)))
  at(LEPTO_WEEKS[0]).notes.push(leptoNote(country, life))

  if (social && country !== 'au') {
    at(BORDETELLA_WEEK).shots.push({ name: kennelCoughName(country), tag: 'Lifestyle', tone: 'amber' })
    at(BORDETELLA_WEEK).notes.push('Kennel cough vaccine is often given as nose drops or by mouth. Many kennels want it done at least a week before a stay.')
  }
  if (social && c.flu) {
    FLU_WEEKS.forEach((week, i) => at(week).shots.push({ name: `Canine influenza #${i + 1}`, tag: 'Lifestyle', tone: 'amber' }))
    at(FLU_WEEKS[0]).notes.push('Canine flu needs two doses 2–4 weeks apart. Many US daycares and kennels ask for it.')
  }
  if (ticks && c.lyme) {
    LYME_WEEKS.forEach((week, i) => at(week).shots.push({ name: `Lyme disease #${i + 1}`, tag: 'Lifestyle', tone: 'amber' }))
    at(LYME_WEEKS[0]).notes.push('The Lyme vaccine needs two doses 2–4 weeks apart. It does not replace tick prevention.')
  }
  if (includesRabies(country, life)) {
    at(RABIES_WEEK).shots.push(rabiesShot(country, 'Rabies'))
    at(RABIES_WEEK).notes.push(rabiesNote(country))
  }
  const final = at(lastWeek)
  if (final.shots.length >= 3) final.notes.push('Several shots are due at once. Your vet may split them over two visits a week or two apart.')

  const booster = at(CORE_26_WEEKS)
  booster.age = '26 weeks (6 months)'
  booster.shots.push({ name: `${c.core} booster`, tag: 'Core', tone: 'green' })
  booster.notes.push('WSAVA 2024 advises this extra dose, or a blood antibody test, for the few puppies whose mother\'s antibodies blocked every earlier dose. Some vets follow AAHA 2022 and give the booster at the 1-year visit instead.')

  const year: Visit = {
    age: 'About 16 months',
    date: addDays(final.date, BOOSTER_AFTER_DAYS),
    shots: yearlyShots(country, life, 'puppy'),
    notes: yearlyNotes(country, life),
  }

  return [...byWeek.values()].sort((a, b) => a.date.getTime() - b.date.getTime()).concat(year)
}

function adultVisits(country: Country, life: Lifestyle[], today: Date): Visit[] {
  const c = COUNTRIES[country]
  const social = life.includes('social')
  const ticks = life.includes('ticks')
  const core = coreName(country, social)

  const first: Visit = { age: 'First visit', date: today, shots: [], notes: [] }
  const second: Visit = { age: '3 weeks later', date: addDays(today, ADULT_SECOND_VISIT_DAYS), shots: [], notes: [] }

  first.shots.push({ name: `${core} #1`, tag: 'Core', tone: 'green' })
  first.notes.push(coreNote(country, social))
  second.shots.push({ name: `${core} #2`, tag: 'If your vet advises', tone: 'green' })
  second.notes.push('WSAVA 2024 says one dose of a modified-live core vaccine can protect an adult dog. Your vet decides whether this second dose is needed, and may check with a blood antibody test.')

  if (includesRabies(country, life)) {
    first.shots.push(rabiesShot(country, 'Rabies'))
    const r = c.rabies
    first.notes.push(r === 'law' || r === 'some-areas'
      ? 'With no proof of past rabies vaccination, your dog counts as unvaccinated, so it gets a dose now and a booster in a year.'
      : rabiesNote(country))
  }

  first.shots.push(leptoShot(country, life, 'Leptospirosis #1'))
  second.shots.push(leptoShot(country, life, 'Leptospirosis #2'))
  first.notes.push(leptoNote(country, life))
  second.notes.push('The first time, leptospirosis always needs two doses 2–4 weeks apart.')

  if (social && country !== 'au') {
    first.shots.push({ name: kennelCoughName(country), tag: 'Lifestyle', tone: 'amber' })
  }
  if (social && c.flu) {
    first.shots.push({ name: 'Canine influenza #1', tag: 'Lifestyle', tone: 'amber' })
    second.shots.push({ name: 'Canine influenza #2', tag: 'Lifestyle', tone: 'amber' })
  }
  if (ticks && c.lyme) {
    first.shots.push({ name: 'Lyme disease #1', tag: 'Lifestyle', tone: 'amber' })
    second.shots.push({ name: 'Lyme disease #2', tag: 'Lifestyle', tone: 'amber' })
  }
  if (first.shots.length >= 4) first.notes.push('That is a lot for one day. Your vet may spread these over two visits.')

  const year: Visit = {
    age: '1 year later',
    date: addDays(today, BOOSTER_AFTER_DAYS),
    shots: yearlyShots(country, life, 'adult'),
    notes: yearlyNotes(country, life),
  }
  return [first, second, year]
}

function longTerm(country: Country, life: Lifestyle[]): Booster[] {
  const c = COUNTRIES[country]
  const rows: Booster[] = [
    { vaccine: `Core (${c.core})`, often: 'Every 3 years', note: 'Protection lasts for years. Your vet may offer a blood antibody test instead of a shot.' },
  ]
  if (includesRabies(country, life)) {
    rows.push(c.rabies === 'travel'
      ? { vaccine: 'Rabies', often: 'Before the certificate runs out', note: 'Keep it valid while you travel. If it lapses, travel paperwork usually has to start over.' }
      : { vaccine: 'Rabies', often: c.rabies === 'varies' ? 'Every 1–3 years' : 'Every 1 or 3 years', note: 'Set by the vaccine used and local law. Keep the certificate somewhere safe.' })
  }
  rows.push({ vaccine: 'Leptospirosis', often: 'Every year', note: 'Protection fades within about a year, so this one cannot be stretched.' })
  if (life.includes('social')) {
    rows.push({
      vaccine: country === 'au' ? 'Kennel cough (part of C5)' : kennelCoughName(country),
      often: 'Every year',
      note: 'Kennels, daycares and groomers will ask for proof.',
    })
  }
  if (life.includes('social') && c.flu) rows.push({ vaccine: 'Canine influenza', often: 'Every year', note: 'Keeps protection up for dogs that mix with many others.' })
  if (life.includes('ticks') && c.lyme) rows.push({ vaccine: 'Lyme disease', often: 'Every year', note: 'Best given before ticks get busy in spring.' })
  rows.push({ vaccine: 'Health check', often: 'Every year (every 6 months for seniors)', note: 'Even in years with no core vaccine due, an exam catches problems early.' })
  return rows
}

function statusOf(date: Date, today: Date): { label: string; tone: Tone } | null {
  const d = daysBetween(today, date)
  if (d < 0) return { label: 'Should be done', tone: 'amber' }
  if (d <= SOON_DAYS) return { label: d === 0 ? 'Due today' : 'Coming up', tone: 'green' }
  return null
}

/* -------------------------------------------------------------- component */

export default function Calculator() {
  const [mode, setMode] = useState<Mode>('puppy')
  const [dob, setDob] = useState('')
  const [country, setCountry] = useState<Country>('us')
  const [life, setLife] = useState<Lifestyle[]>([])
  // "Today" is read on submit, in the browser, so the server and client render the same thing.
  const [today, setToday] = useState<Date | null>(null)

  const reset = () => setToday(null)

  let error: string | null = null
  let result: null | {
    visits: Visit[]
    boosters: Booster[]
    birth: Date | null
    ageDays: number
    next: number
  } = null

  if (today) {
    if (mode === 'puppy') {
      const birth = parseDateInput(dob)
      if (!birth) error = 'Enter your puppy\'s date of birth. An estimate is fine.'
      else if (birth > today) error = 'That date is in the future. Check your puppy\'s date of birth.'
      else if (daysBetween(birth, today) > MAX_PUPPY_AGE_DAYS) error = 'Your dog is over 2 years old. Choose "Adult dog" above, or ask your vet which boosters are due.'
      else {
        const visits = puppyVisits(country, life, birth)
        result = {
          visits,
          boosters: longTerm(country, life),
          birth,
          ageDays: daysBetween(birth, today),
          next: visits.findIndex(v => v.date >= today),
        }
      }
    } else {
      result = { visits: adultVisits(country, life, today), boosters: longTerm(country, life), birth: null, ageDays: 0, next: 0 }
    }
  }

  const finalVisit = result?.birth ? result.visits.find(v => v.age === `${CORE_WEEKS[CORE_WEEKS.length - 1]} weeks`) : undefined
  const pastDue = result && today ? result.visits.some(v => v.date < today) : false
  const classFrom = result?.birth ? addDays(result.visits[0].date, CLASS_AFTER_FIRST_DOSE_DAYS) : null
  const publicFrom = finalVisit ? addDays(finalVisit.date, PUBLIC_AFTER_FINAL_DAYS) : null

  return (
    <>
      <CalcForm onSubmit={() => setToday(startOfToday())} submitLabel="Build my vaccine schedule →">
        <FieldGrid>
          <Field label="Your dog" full>
            <Choices
              value={mode}
              onChange={v => { setMode(v); reset() }}
              options={[
                { value: 'puppy', label: 'Puppy', description: 'I know (roughly) when it was born' },
                { value: 'adult', label: 'Adult dog', description: 'Unknown vaccine history' },
              ]}
            />
          </Field>
          {mode === 'puppy' && (
            <Field label="Date of birth" htmlFor="vax-dob" hint="Shelters and breeders can give you an estimate.">
              <TextInput id="vax-dob" type="date" value={dob} onChange={v => { setDob(v); reset() }} />
            </Field>
          )}
          <Field label="Where you live" htmlFor="vax-country" full={mode === 'adult'}>
            <Select
              id="vax-country"
              value={country}
              onChange={v => { setCountry(v); reset() }}
              options={(Object.keys(COUNTRIES) as Country[]).map(k => ({ value: k, label: COUNTRIES[k].label }))}
            />
          </Field>
          <Field label="Your dog's life (tick all that apply)" full>
            <Checkboxes values={life} onChange={v => { setLife(v); reset() }} options={LIFESTYLE_OPTIONS} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {error && <ErrorText>{error}</ErrorText>}

      {result && today && (
        <Result title={mode === 'puppy' ? 'Your puppy\'s vaccine schedule' : 'Catch-up vaccine plan'}>
          {mode === 'puppy' && result.birth ? (
            <Stats
              items={[
                { label: 'Age today', value: ageLabel(result.ageDays), sub: `born ${formatDate(result.birth)}` },
                result.next >= 0
                  ? {
                      label: 'Next visit',
                      value: formatDate(result.visits[result.next].date),
                      sub: daysBetween(today, result.visits[result.next].date) === 0
                        ? 'today'
                        : `in ${daysBetween(today, result.visits[result.next].date)} days`,
                    }
                  : { label: 'Next visit', value: 'Yearly boosters', sub: 'see the long-term plan below' },
                ...(publicFrom
                  ? [{
                      label: 'Public places from',
                      value: publicFrom <= today ? 'Now' : formatDate(publicFrom),
                      sub: publicFrom <= today ? 'if the puppy course is done' : 'about 2 weeks after the last puppy dose',
                    }]
                  : []),
              ]}
            />
          ) : (
            <Stats
              items={[
                { label: 'First visit', value: 'As soon as you can', sub: 'book it this week' },
                { label: 'Second visit', value: formatDate(result.visits[1].date), sub: 'about 3 weeks later' },
                { label: 'First boosters', value: formatDate(result.visits[2].date), sub: 'then the long-term plan' },
              ]}
            />
          )}

          <DataTable
            columns={['Age', 'Date', 'Vaccines', 'Notes']}
            activeRow={result.next >= 0 ? result.next : undefined}
            rows={result.visits.map((v, i) => {
              const status = mode === 'adult' && i === 0 ? { label: 'Book now', tone: 'red' as Tone } : statusOf(v.date, today)
              return [
                v.age,
                <span key="date" style={{ whiteSpace: 'nowrap' }}>
                  {mode === 'adult' && i === 0 ? 'Now' : formatDate(v.date)}
                  {status && <><br /><Pill tone={status.tone}>{status.label}</Pill></>}
                </span>,
                <span key="shots" style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 170 }}>
                  {v.shots.map(shot => (
                    <span key={shot.name}>
                      {shot.name} <Pill tone={shot.tone}>{shot.tag}</Pill>
                    </span>
                  ))}
                </span>,
                <span key="notes" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, minWidth: 220 }}>
                  {v.notes.map(n => <span key={n}>{n}</span>)}
                </span>,
              ]
            })}
          />

          {pastDue && mode === 'puppy' && (
            <Callout tone="warn">
              <strong>Some dates have already passed.</strong>{' '}
              {'If your puppy had those shots, you are on track. If not, book a visit now: your vet will plan a catch-up, and you rarely need to restart the whole course.'}
              {result.ageDays >= 16 * 7 && ' Past 16 weeks, one or two core doses usually do the job.'}
            </Callout>
          )}

          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', margin: '18px 0 0' }}>After the first year</p>
          <DataTable
            columns={['Vaccine', 'How often', 'Why']}
            rows={result.boosters.map(b => [b.vaccine, b.often, b.note])}
          />

          {mode === 'puppy' && publicFrom && publicFrom <= today && (
            <Advice>
              <p><strong>Keep socializing</strong></p>
              <ul>
                <li>Socialization does not stop at 16 weeks. Keep meeting new people, calm dogs and new places through the first year, at your puppy&apos;s pace.</li>
                <li>Many dogs go through a more fearful phase in adolescence. Short, positive outings help them through it.</li>
                <li>A puppy or adolescent training class is a good way to practice around other dogs.</li>
              </ul>
            </Advice>
          )}
          {mode === 'puppy' && result.birth && !(publicFrom && publicFrom <= today) && (
            <Advice>
              <p><strong>Socialize safely before the course is done</strong></p>
              <ul>
                <li>Puppies learn what is safe mostly in their first 3 months. Waiting for the last shot means missing much of that window.</li>
                <li>
                  Puppy classes that check vaccine records are a safe start. AVSAB says puppies can join 7 days after their first vaccine
                  {classFrom && classFrom > today
                    ? `: for your puppy, from about ${formatDate(classFrom)}.`
                    : '. If the first shot is done, that can be now.'}
                </li>
                <li>Carry your puppy to watch busy streets, store entrances and school pickups, with its paws off the ground.</li>
                <li>Invite healthy, fully vaccinated dogs you know to your home or yard.</li>
                <li>Skip dog parks, pet store floors, rest stops and grass where unknown dogs go until about 2 weeks after the last puppy dose. Parvovirus can survive in soil for months.</li>
              </ul>
            </Advice>
          )}
          {mode === 'adult' && (
            <Advice>
              <p><strong>Before the first visit</strong></p>
              <ul>
                <li>Gather any paperwork. Shelter, rescue or old vet records often show more than you expect.</li>
                <li>Ask about a blood antibody (titer) test for distemper and parvovirus. Good levels can mean fewer shots.</li>
                <li>Keep your dog away from dog parks and kennels until your vet says it is protected.</li>
                <li>Mention any past reaction to a vaccine, and any illness or medicine your dog has.</li>
              </ul>
            </Advice>
          )}

          {life.includes('ticks') && (country === 'uk' || country === 'eu') && (
            <Callout>
              Lyme vaccines are not routine where you live, so tick prevention does most of the work. Build that routine with our{' '}
              <Link href="/tools/dog-parasite-prevention-planner">parasite prevention planner</Link>.
            </Callout>
          )}
          {life.includes('ticks') && country === 'au' && (
            <Callout tone="warn">
              No vaccine protects against the paralysis tick found along Australia&apos;s east coast. Year-round tick prevention and daily tick checks do. See our{' '}
              <Link href="/tools/dog-parasite-prevention-planner">parasite prevention planner</Link>.
            </Callout>
          )}
          {!(life.includes('ticks') && country !== 'us' && country !== 'ca') && (
            <Callout>
              Vaccines do not cover fleas, ticks, heartworm or worms. Build that routine with our{' '}
              <Link href="/tools/dog-parasite-prevention-planner">parasite prevention planner</Link>.
            </Callout>
          )}

          <Disclaimer>
            Based on the WSAVA 2024 and AAHA 2022 vaccination guidelines. Vaccine products, local disease risk and the law all vary, so your vet tailors the final plan to your dog and may space or combine doses differently. A few days either side of a date is fine.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
