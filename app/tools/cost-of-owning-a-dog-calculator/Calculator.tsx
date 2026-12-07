'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, NumberInput, Choices, Result, BigNumber, Stats,
  DataTable, Advice, Callout, Disclaimer, ErrorText,
} from '../_components/ui'
import { parseNonNegative } from '@/lib/tools-units'

type Size = 'small' | 'medium' | 'large' | 'giant'
type AgeGroup = 'puppy' | 'adult' | 'senior'
type FoodTier = 'budget' | 'mid' | 'premium'
type Grooming = 'home' | 'pro'
type YesNo = 'yes' | 'no'
type Care = 'none' | 'occasional' | 'regular'

// All money values are 2026 US estimates in USD (ranges from typical retail prices
// and vet fees, not quotes). Real prices vary a lot by city and provider.

const SIZES: Record<Size, { label: string; description: string }> = {
  small: { label: 'Small', description: 'Up to 20 lb (9 kg)' },
  medium: { label: 'Medium', description: '21–50 lb (10–23 kg)' },
  large: { label: 'Large', description: '51–100 lb (23–45 kg)' },
  giant: { label: 'Giant', description: 'Over 100 lb (45 kg)' },
}

// Typical lifespan in years by size (same figures as the dog age calculator).
const LIFESPAN: Record<Size, number> = { small: 15, medium: 13, large: 11, giant: 9 }

// Age at which a dog counts as senior: about the last quarter of the typical lifespan.
const SENIOR_AGE: Record<Size, number> = { small: 11, medium: 10, large: 8, giant: 7 }

// Age assumed for each group when counting the years left to plan for.
const ADULT_START_AGE = 4

function startAge(group: AgeGroup, size: Size): number {
  if (group === 'puppy') return 0
  if (group === 'adult') return ADULT_START_AGE
  return SENIOR_AGE[size]
}

function yearsLeft(group: AgeGroup, size: Size): number {
  return LIFESPAN[size] - startAge(group, size)
}

// Food per month. Kibble at roughly 100 g (small), 230 g (medium), 380 g (large) and
// 550 g (giant) a day: budget about $1.50/lb, mid-range about $3/lb (small bags cost more
// per lb). Premium = fresh-cooked delivery at about $2.50 to $11 a day by size.
const FOOD_MONTHLY: Record<Size, Record<FoodTier, number>> = {
  small: { budget: 15, mid: 25, premium: 75 },
  medium: { budget: 25, mid: 45, premium: 150 },
  large: { budget: 40, mid: 75, premium: 240 },
  giant: { budget: 55, mid: 110, premium: 330 },
}

const FOOD_TIERS: Record<FoodTier, { label: string; description: string }> = {
  budget: { label: 'Budget', description: 'Value kibble, about $1.50/lb' },
  mid: { label: 'Mid-range', description: 'Pet store kibble, about $3/lb' },
  premium: { label: 'Premium', description: 'Fresh-cooked delivery food' },
}

// Treats and chews per month, and toys, beds, leashes, bags and cleaning per year.
const TREATS_MONTHLY: Record<Size, number> = { small: 10, medium: 15, large: 20, giant: 25 }
const SUPPLIES_YEARLY: Record<Size, number> = { small: 100, medium: 120, large: 150, giant: 180 }
const LICENSE_YEARLY = 20

// Routine vet care per year (exam, vaccines, heartworm test, fecal test, share of a
// dental cleaning): within a $300–$700 range. Seniors add twice-yearly checks and bloodwork.
const VET_YEARLY: Record<Size, number> = { small: 400, medium: 450, large: 500, giant: 550 }
const SENIOR_VET_EXTRA = 300

// Flea, tick and heartworm prevention per year, priced by weight band: $200–$500.
const PREVENTION_YEARLY: Record<Size, number> = { small: 240, medium: 320, large: 400, giant: 480 }

// Accident and illness insurance per month, mid-range deductible: $30–$90 by size.
// Premiums rise with age, so senior years are multiplied.
const INSURANCE_MONTHLY: Record<Size, number> = { small: 35, medium: 50, large: 65, giant: 85 }
const SENIOR_INSURANCE_FACTOR = 1.5

// Professional grooming: $50–$120 a visit by size, every 6–8 weeks (about 7 visits a year).
const GROOM_VISIT: Record<Size, number> = { small: 55, medium: 75, large: 95, giant: 120 }
const GROOM_VISITS_PER_YEAR = 7
const HOME_GROOMING_YEARLY = 60 // shampoo, brushes, clippers, toothpaste

// Dog walker about $20–$30 a walk, daycare about $30–$45 a day.
const WALK_PRICE = 25
const DAYCARE_DAY = 38
const CARE: Record<Care, { label: string; description: string; yearly: number }> = {
  none: { label: 'None', description: 'You and your family cover it', yearly: 0 },
  occasional: { label: 'Occasional', description: 'About one daycare day a week', yearly: DAYCARE_DAY * 52 },
  regular: { label: 'Regular', description: 'A walker every workday', yearly: WALK_PRICE * 5 * 52 },
}

// Boarding kennel or pet sitter per night: $40–$75 by size.
const BOARDING_NIGHT: Record<Size, number> = { small: 45, medium: 55, large: 65, giant: 75 }

// One-off costs in the first year. Setup matches the mid-range "before day one"
// essentials of the new puppy checklist (without food).
const SETUP: Record<Size, number> = { small: 300, medium: 375, large: 460, giant: 575 }
const PUPPY_VET_EXTRA = 250 // the puppy vaccine series and extra visits, on top of routine care
const MICROCHIP = 50
const SPAY_NEUTER: Record<Size, number> = { small: 385, medium: 450, large: 520, giant: 585 }
const NEW_ADULT_VET = 150 // first exam and catch-up boosters for an adopted adult
const TRAINING_CLASS = 200

type Category =
  | 'food' | 'extras' | 'vet' | 'prevention' | 'insurance' | 'grooming' | 'care' | 'boarding'
  | 'price' | 'setup' | 'firstVet' | 'training'

const CATEGORY_LABEL: Record<Category, string> = {
  food: 'Food',
  extras: 'Treats, toys and supplies',
  vet: 'Routine vet care',
  prevention: 'Parasite prevention',
  insurance: 'Pet insurance',
  grooming: 'Grooming',
  care: 'Dog walker or daycare',
  boarding: 'Boarding or pet sitter',
  price: 'Adoption or purchase price',
  setup: 'Setup supplies (one-off)',
  firstVet: 'First-year vet extras (one-off)',
  training: 'Training class (one-off)',
}

const DRIVER_TIP: Record<Category, string> = {
  food: 'Mixing a little fresh food into a good kibble gives variety for a fraction of the cost of a fully fresh diet.',
  extras: 'Rotating a few durable toys and buying treats and bags in bulk keep this line in check.',
  vet: 'Keeping your dog lean and brushing its teeth are the cheapest ways to keep vet bills down over the years.',
  prevention: 'Multi-month packs and combination products are often cheaper per dose. Ask your vet which ones fit your area.',
  insurance: 'A higher deductible lowers the monthly premium. Compare two or three insurers before you sign up, and do it while your dog is young.',
  grooming: 'Brushing a few times a week and trimming nails at home can stretch the time between groomer visits.',
  care: 'A neighbor or friend swap, a midday visit only on your longest days, or a long morning walk plus a puzzle feeder can bring this down.',
  boarding: 'Pet-sitting swaps with friends, or trips that include your dog, can cut boarding costs a lot.',
  price: 'Shelters and rescues often charge $50 to $500, and the fee usually includes vaccines, a microchip and spay or neuter.',
  setup: 'A secondhand crate and a cheap first bed are easy savings.',
  firstVet: 'Shelter adoptions often include the first vaccines, microchip and spay or neuter.',
  training: 'A group class is the best-value way to start. Private sessions cost more.',
}

type Inputs = {
  size: Size
  group: AgeGroup
  food: FoodTier
  grooming: Grooming
  insurance: YesNo
  care: Care
  nights: number
  price: number
}

type Costs = Record<Category, number>

function emptyCosts(): Costs {
  return { food: 0, extras: 0, vet: 0, prevention: 0, insurance: 0, grooming: 0, care: 0, boarding: 0, price: 0, setup: 0, firstVet: 0, training: 0 }
}

function recurringYear(i: Inputs, senior: boolean): Costs {
  const c = emptyCosts()
  c.food = FOOD_MONTHLY[i.size][i.food] * 12
  c.extras = TREATS_MONTHLY[i.size] * 12 + SUPPLIES_YEARLY[i.size] + LICENSE_YEARLY
  c.vet = VET_YEARLY[i.size] + (senior ? SENIOR_VET_EXTRA : 0)
  c.prevention = PREVENTION_YEARLY[i.size]
  c.insurance = i.insurance === 'yes' ? INSURANCE_MONTHLY[i.size] * 12 * (senior ? SENIOR_INSURANCE_FACTOR : 1) : 0
  c.grooming = i.grooming === 'pro' ? GROOM_VISIT[i.size] * GROOM_VISITS_PER_YEAR : HOME_GROOMING_YEARLY
  c.care = CARE[i.care].yearly
  c.boarding = BOARDING_NIGHT[i.size] * i.nights
  return c
}

function oneOffs(i: Inputs): Costs {
  const c = emptyCosts()
  c.price = i.price
  c.setup = SETUP[i.size]
  c.firstVet = i.group === 'puppy' ? PUPPY_VET_EXTRA + MICROCHIP + SPAY_NEUTER[i.size] : NEW_ADULT_VET
  c.training = TRAINING_CLASS
  return c
}

const sum = (c: Costs) => (Object.values(c) as number[]).reduce((a, b) => a + b, 0)

function add(a: Costs, b: Costs): Costs {
  const out = emptyCosts()
  for (const k of Object.keys(out) as Category[]) out[k] = a[k] + b[k]
  return out
}

function estimate(i: Inputs) {
  const years = yearsLeft(i.group, i.size)
  const age0 = startAge(i.group, i.size)
  const isSenior = (age: number) => age >= SENIOR_AGE[i.size]

  const firstYear = add(oneOffs(i), recurringYear(i, isSenior(age0)))
  let lifetime = emptyCosts()
  for (let y = 0; y < years; y++) {
    lifetime = add(lifetime, recurringYear(i, isSenior(age0 + y)))
  }
  lifetime = add(lifetime, oneOffs(i))

  // "Each year after": the next year's stage (puppies become adults; seniors stay senior).
  const ongoing = recurringYear(i, isSenior(age0 + 1))
  const seniorYear = recurringYear(i, true)

  let driver: Category = 'food'
  for (const k of Object.keys(lifetime) as Category[]) {
    if (lifetime[k] > lifetime[driver]) driver = k
  }

  return { years, firstYear, ongoing, seniorYear, lifetime, driver }
}

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

export default function Calculator() {
  const [size, setSize] = useState<Size>('medium')
  const [group, setGroup] = useState<AgeGroup>('puppy')
  const [food, setFood] = useState<FoodTier>('mid')
  const [grooming, setGrooming] = useState<Grooming>('home')
  const [insurance, setInsurance] = useState<YesNo>('yes')
  const [care, setCare] = useState<Care>('none')
  const [nights, setNights] = useState('7')
  const [price, setPrice] = useState('0')
  const [submitted, setSubmitted] = useState(false)

  const reset = () => setSubmitted(false)

  const n = nights.trim() === '' ? 0 : parseNonNegative(nights)
  const p = price.trim() === '' ? 0 : parseNonNegative(price)
  const nightsOk = n !== null && n <= 365
  const priceOk = p !== null && p <= 100000
  const valid = nightsOk && priceOk

  const result = submitted && valid
    ? estimate({ size, group, food, grooming, insurance, care, nights: Math.round(n), price: p })
    : null

  const groupOptions = (['puppy', 'adult', 'senior'] as AgeGroup[]).map(g => ({
    value: g,
    label: g === 'puppy' ? 'Puppy' : g === 'adult' ? 'Adult' : 'Senior',
    description: `About ${yearsLeft(g, size)} years to plan for`,
  }))

  const categories = result
    ? (Object.keys(result.lifetime) as Category[]).filter(k => result.lifetime[k] > 0)
    : []

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel="Estimate the cost →">
        <FieldGrid>
          <Field label="Adult size" full>
            <Choices
              value={size}
              onChange={v => { setSize(v); reset() }}
              options={(Object.keys(SIZES) as Size[]).map(k => ({ value: k, label: SIZES[k].label, description: SIZES[k].description }))}
            />
          </Field>
          <Field label="Your dog is now a" full>
            <Choices value={group} cols={3} onChange={v => { setGroup(v); reset() }} options={groupOptions} />
          </Field>
          <Field label="Food" full>
            <Choices
              value={food}
              cols={3}
              onChange={v => { setFood(v); reset() }}
              options={(Object.keys(FOOD_TIERS) as FoodTier[]).map(k => ({ value: k, label: FOOD_TIERS[k].label, description: FOOD_TIERS[k].description }))}
            />
          </Field>
          <Field label="Grooming">
            <Choices
              value={grooming}
              cols={1}
              onChange={v => { setGrooming(v); reset() }}
              options={[
                { value: 'home', label: 'At home', description: 'You brush, bathe and trim nails' },
                { value: 'pro', label: 'Professional', description: 'A groomer every 6–8 weeks' },
              ]}
            />
          </Field>
          <Field label="Pet insurance">
            <Choices
              value={insurance}
              cols={1}
              onChange={v => { setInsurance(v); reset() }}
              options={[
                { value: 'yes', label: 'Yes', description: 'Accident and illness cover' },
                { value: 'no', label: 'No', description: 'You pay vet bills as they come' },
              ]}
            />
          </Field>
          <Field label="Dog walker or daycare" full>
            <Choices
              value={care}
              cols={3}
              onChange={v => { setCare(v); reset() }}
              options={(Object.keys(CARE) as Care[]).map(k => ({ value: k, label: CARE[k].label, description: CARE[k].description }))}
            />
          </Field>
          <Field label="Boarding or sitter nights a year" htmlFor="cost-nights" hint="Nights your dog stays in a kennel or with a paid sitter.">
            <NumberInput id="cost-nights" value={nights} onChange={v => { setNights(v); reset() }} placeholder="e.g. 7" min={0} max={365} step={1} />
          </Field>
          <Field label="Adoption or purchase price ($)" htmlFor="cost-price" hint="Shelters often charge $50–$500. Breeders often charge far more.">
            <NumberInput id="cost-price" value={price} onChange={v => { setPrice(v); reset() }} placeholder="e.g. 250" min={0} step={1} />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && !valid && (
        <ErrorText>
          {!nightsOk
            ? 'Enter the number of boarding nights a year, from 0 to 365.'
            : 'Enter the adoption or purchase price in dollars, or 0.'}
        </ErrorText>
      )}

      {result && (
        <Result title="What your dog will cost">
          <BigNumber
            value={usd(sum(result.lifetime))}
            unit="over its lifetime"
            sub={`about ${result.years} more years, in today's dollars`}
          />
          <Stats
            items={[
              { label: 'First year', value: usd(sum(result.firstYear)), sub: 'with one-off costs' },
              { label: 'Per month', value: usd(sum(result.ongoing) / 12), sub: 'after the first year' },
              { label: 'Per year', value: usd(sum(result.ongoing)), sub: 'after the first year' },
              ...(group !== 'senior'
                ? [{ label: 'Senior years', value: usd(sum(result.seniorYear)), sub: `a year from about age ${SENIOR_AGE[size]}` }]
                : []),
            ]}
          />

          <Callout>
            <strong>Biggest cost: {CATEGORY_LABEL[result.driver].replace(' (one-off)', '').toLowerCase()}</strong>, about {Math.round((result.lifetime[result.driver] / sum(result.lifetime)) * 100)}% of the lifetime total. {DRIVER_TIP[result.driver]}
          </Callout>

          <DataTable
            columns={['Cost', 'First year', 'Each year after', 'Lifetime']}
            rows={[
              ...categories.map(k => [
                CATEGORY_LABEL[k],
                usd(result.firstYear[k]),
                result.ongoing[k] > 0 ? usd(result.ongoing[k]) : '–',
                usd(result.lifetime[k]),
              ]),
              [
                <strong key="t">Total</strong>,
                <strong key="f">{usd(sum(result.firstYear))}</strong>,
                <strong key="o">{usd(sum(result.ongoing))}</strong>,
                <strong key="l">{usd(sum(result.lifetime))}</strong>,
              ],
            ]}
          />

          <Callout tone="warn">
            <strong>Keep an emergency fund.</strong> These totals leave out illness and accidents. A single emergency, such as surgery to remove something your dog swallowed, often costs $2,000 to $5,000 or more. Many owners keep $1,000 to $3,000 set aside, or pair insurance with enough savings to cover the deductible.
          </Callout>

          <Advice>
            <p><strong>Not included</strong></p>
            <ul>
              <li>Emergencies, long-term illness, dental extractions and end-of-life care.</li>
              <li>Pet rent or deposits, travel costs and replacing things your dog chews.</li>
              <li>Price rises: the lifetime figure is in today&apos;s dollars.</li>
            </ul>
            <p>
              Getting ready for day one? The <Link href="/tools/new-puppy-checklist">new puppy checklist</Link> prices every item you need. To budget food more closely, find your dog&apos;s daily amount with the <Link href="/dog-food-calculator">dog food calculator</Link>.
            </p>
          </Advice>

          <Disclaimer>
            All figures are 2026 US estimates built from typical price ranges, not quotes. Prices vary by city, clinic and provider, and are often higher in big cities. Lifespan is a typical figure for the size, and many dogs live longer or shorter lives.
          </Disclaimer>
        </Result>
      )}
    </>
  )
}
