'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import {
  CalcForm, FieldGrid, Field, Choices, Result, Stats, Callout, Pill, Disclaimer, toolStyles,
} from '../_components/ui'

type DogType = 'puppy' | 'adult'
type Size = 'small' | 'medium' | 'large' | 'giant'
type Home = 'apartment' | 'house'
type Budget = 'basic' | 'mid' | 'premium'
type Group = 'before' | 'week' | 'month' | 'nice'
type Scale = 'none' | 'mild' | 'strong'

const SIZES: Record<Size, { label: string; description: string }> = {
  small: { label: 'Small', description: 'Up to 20 lb (9 kg) as an adult' },
  medium: { label: 'Medium', description: '21–50 lb (10–23 kg)' },
  large: { label: 'Large', description: '51–100 lb (23–45 kg)' },
  giant: { label: 'Giant', description: 'Over 100 lb (45 kg)' },
}

const BUDGETS: Record<Budget, { label: string; description: string; index: 0 | 1 | 2 }> = {
  basic: { label: 'Basic', description: 'Big-box store basics', index: 0 },
  mid: { label: 'Mid-range', description: 'Good quality, built to last', index: 1 },
  premium: { label: 'Premium', description: 'Top brands and extras', index: 2 },
}

const GROUPS: { id: Group; label: string; blurb: string }[] = [
  { id: 'before', label: 'Before day one', blurb: 'Have these ready before your dog walks in the door.' },
  { id: 'week', label: 'First week', blurb: 'Book and buy in the first few days.' },
  { id: 'month', label: 'First month', blurb: 'Settle in, then build good habits.' },
  { id: 'nice', label: 'Nice to have', blurb: 'Helpful, not urgent. Buy as you go.' },
]

// Price multipliers by adult size. "strong": the size drives the price (crate, bed, food).
// "mild": gear that costs a little more in bigger sizes. Estimates, not quotes.
const SIZE_SCALE: Record<Scale, Record<Size, number>> = {
  none: { small: 1, medium: 1, large: 1, giant: 1 },
  mild: { small: 0.85, medium: 1, large: 1.15, giant: 1.3 },
  strong: { small: 0.6, medium: 1, large: 1.45, giant: 2.2 },
}

type Item = {
  id: string
  group: Group
  name: string
  adultName?: string
  note: string
  adultNote?: string
  /** USD estimate for a medium dog in 2026: [basic, mid-range, premium] */
  price: [number, number, number]
  adultPrice?: [number, number, number]
  scale: Scale
  essential: boolean
  only?: DogType
  home?: Home
  /** Pill that marks how the item differs between puppies and adult dogs */
  puppyTag?: string
  adultTag?: string
  link?: { href: string; label: string }
}

// 2026 US retail and vet-fee estimates for a medium dog. They vary by brand, store and city.
const ITEMS: Item[] = [
  // Before day one
  {
    id: 'crate', group: 'before', name: 'Crate with divider panel', adultName: 'Crate',
    note: 'Sized for the adult dog. The divider keeps the space small while your puppy is house training.',
    adultNote: 'Big enough to stand, turn and lie flat. No divider needed.',
    price: [45, 70, 160], scale: 'strong', essential: true, puppyTag: 'Divider', adultTag: 'No divider',
    link: { href: '/tools/dog-crate-size-calculator', label: 'Find the right size' },
  },
  {
    id: 'bed', group: 'before', name: 'Bed or crate pad',
    note: 'Start with a cheap, washable pad. Puppies chew, so save the nice bed for later.',
    adultNote: 'A washable bed. Orthopedic foam helps large and older dogs.',
    price: [25, 50, 110], scale: 'strong', essential: true,
  },
  {
    id: 'bowls', group: 'before', name: 'Food and water bowls',
    note: 'Stainless steel or ceramic: easy to clean and hard to chew.',
    price: [10, 20, 40], scale: 'mild', essential: true,
  },
  {
    id: 'food', group: 'before', name: 'First bag of food',
    note: 'The same puppy food the breeder or shelter used. If you want to change it, switch slowly over 7–10 days.',
    adultNote: 'The same food the shelter or last home used. If you want to change it, switch slowly over 7–10 days.',
    price: [25, 45, 75], scale: 'strong', essential: true,
  },
  {
    id: 'collar', group: 'before', name: 'Collar',
    note: 'Flat and adjustable. Check the fit every week as your puppy grows: two fingers should slide under it.',
    adultNote: 'Flat and adjustable: two fingers should slide under it.',
    price: [8, 15, 35], scale: 'mild', essential: true,
  },
  {
    id: 'idtag', group: 'before', name: 'ID tag',
    note: 'Your phone number on it from the first walk. Add the rabies tag once your vet gives you one.',
    price: [6, 12, 25], scale: 'none', essential: true,
  },
  {
    id: 'leash', group: 'before', name: 'Leash',
    note: 'A 6 ft flat leash. Skip retractable leashes while you train.',
    price: [10, 18, 40], scale: 'mild', essential: true,
  },
  {
    id: 'harness', group: 'before', name: 'Harness',
    note: 'A front-clip harness helps with pulling and takes pressure off the neck.',
    price: [15, 28, 55], scale: 'mild', essential: true,
    link: { href: '/tools/dog-harness-size-calculator', label: 'Harness size' },
  },
  {
    id: 'bags', group: 'before', name: 'Poop bags and holder',
    note: 'A holder that clips to the leash, and bags in bulk.',
    price: [6, 12, 20], scale: 'none', essential: true,
  },
  {
    id: 'cleaner', group: 'before', name: 'Enzyme cleaner',
    note: 'Breaks down the smell of urine so your dog does not go back to the same spot. Regular cleaners do not.',
    price: [10, 15, 25], scale: 'none', essential: true,
  },
  {
    id: 'gate', group: 'before', name: 'Playpen or baby gate', adultName: 'Baby gate',
    note: 'A safe zone for the times you cannot watch your puppy.',
    adultNote: 'Blocks off stairs or rooms while your dog learns the house rules.',
    price: [35, 60, 120], adultPrice: [25, 40, 80], scale: 'mild', essential: true, puppyTag: 'Playpen', adultTag: 'Gate only',
  },
  {
    id: 'pads', group: 'before', name: 'Puppy pads or a grass patch',
    note: 'For nights and high floors. Move potty breaks outside as soon as you can.',
    price: [12, 20, 40], scale: 'none', essential: true, only: 'puppy', home: 'apartment', puppyTag: 'Puppy only',
  },
  {
    id: 'treats', group: 'before', name: 'Small training treats',
    note: 'Soft, pea-sized treats. You will use dozens a day while training.',
    price: [8, 12, 20], scale: 'none', essential: true,
  },
  {
    id: 'chews', group: 'before', name: 'Chew toys',
    note: 'Soft rubber teething toys. Chewing eases sore gums and saves your shoes.',
    adultNote: 'Tough rubber toys, too big to swallow.',
    price: [10, 20, 40], scale: 'mild', essential: true, puppyTag: 'Teething',
  },
  {
    id: 'car', group: 'before', name: 'Car restraint',
    note: 'A crash-tested harness or a secured crate, for the ride home and every trip after.',
    price: [20, 40, 100], scale: 'mild', essential: true,
  },
  {
    id: 'fence', group: 'before', name: 'Fence and gate check',
    note: 'Walk the fence line for gaps and dig spots, test the latches and remove toxic plants. Never leave a new dog alone in the yard.',
    price: [0, 0, 0], scale: 'none', essential: true, home: 'house',
  },

  // First week
  {
    id: 'vet', group: 'week', name: 'First vet visit',
    note: 'Within the first few days. Bring every record you were given.',
    price: [70, 90, 120], scale: 'none', essential: true,
  },
  {
    id: 'vaccines', group: 'week', name: 'Puppy vaccine series', adultName: 'Vaccine boosters',
    note: 'The rest of the puppy shots, usually every 3–4 weeks until about 16 weeks, then rabies.',
    adultNote: 'Catch up on rabies and core vaccines if the records are missing or out of date.',
    price: [80, 150, 250], adultPrice: [40, 80, 120], scale: 'none', essential: true, puppyTag: 'Full series', adultTag: 'Boosters only',
    link: { href: '/tools/puppy-vaccination-schedule', label: 'See the schedule' },
  },
  {
    id: 'chip', group: 'week', name: 'Microchip',
    note: 'Ask the breeder first: some puppies are already chipped. Register it in your name.',
    adultNote: 'Most shelter dogs are already chipped. Update the registration to your details.',
    price: [25, 45, 60], scale: 'none', essential: true,
  },
  {
    id: 'brush', group: 'week', name: 'Brush for the coat type',
    note: 'Slicker brush for long or curly coats, rubber curry brush for short coats, undercoat rake for double coats.',
    price: [8, 15, 30], scale: 'none', essential: true,
    link: { href: '/tools/dog-grooming-schedule', label: 'Grooming routine' },
  },
  {
    id: 'nails', group: 'week', name: 'Nail clippers',
    note: 'Start with one or two nails at a time, with treats. A grinder suits some dogs better.',
    price: [8, 15, 35], scale: 'none', essential: true,
  },
  {
    id: 'insurance', group: 'week', name: 'Pet insurance, first month',
    note: 'Cheapest and simplest to start young, before anything counts as a pre-existing condition.',
    adultNote: 'Enroll early: conditions found before you sign up are usually excluded.',
    price: [30, 45, 65], scale: 'mild', essential: false,
  },

  // First month
  {
    id: 'license', group: 'month', name: 'Dog license',
    note: 'Most US cities and counties require one, often by 4–6 months of age. Usually cheaper for spayed or neutered dogs.',
    adultNote: 'Most US cities and counties require one. Usually cheaper for spayed or neutered dogs.',
    price: [20, 20, 20], scale: 'none', essential: true,
  },
  {
    id: 'class', group: 'month', name: 'Puppy class', adultName: 'Training class',
    note: 'A group class once the first vaccines are in. The best value for social skills and basic manners.',
    adultNote: 'A basic manners class, or a few private sessions if your dog is nervous around other dogs.',
    price: [120, 200, 400], scale: 'none', essential: true, puppyTag: 'Puppy class', adultTag: 'Manners class',
  },
  {
    id: 'teeth', group: 'month', name: 'Toothbrush and dog toothpaste',
    note: 'Never use human toothpaste: some contain xylitol. A finger brush is an easy start.',
    price: [8, 14, 25], scale: 'none', essential: true,
  },
  {
    id: 'shampoo', group: 'month', name: 'Dog shampoo',
    note: 'A gentle shampoo made for dogs. Most only need a bath every month or two.',
    price: [8, 14, 25], scale: 'none', essential: true,
  },
  {
    id: 'firstaid', group: 'month', name: 'Pet first-aid kit',
    note: 'Gauze, vet wrap, saline, tweezers, a tick remover, and your vet\'s and the poison line\'s numbers.',
    price: [20, 35, 60], scale: 'none', essential: true,
  },
  {
    id: 'spay', group: 'month', name: 'Spay or neuter (later)', adultName: 'Spay or neuter (if not done)',
    note: 'Not urgent, but budget for it. Ask your vet about the right age for your breed and size.',
    adultNote: 'Check the records first: most shelter and rescue dogs are already done.',
    price: [200, 450, 800], scale: 'mild', essential: false, puppyTag: 'Later', adultTag: 'If not done',
  },

  // Nice to have
  {
    id: 'puzzle', group: 'nice', name: 'Puzzle toy or treat dispenser',
    note: 'Turns meals into a brain game and makes alone time easier.',
    price: [10, 20, 40], scale: 'none', essential: false,
  },
  {
    id: 'lickmat', group: 'nice', name: 'Lick mat or snuffle mat',
    note: 'Calms a busy dog and keeps it still for nail trims and baths.',
    price: [8, 15, 30], scale: 'none', essential: false,
  },
  {
    id: 'longline', group: 'nice', name: 'Long training line',
    note: 'A 15–30 ft line for safe recall practice in open spaces.',
    price: [12, 20, 35], scale: 'none', essential: false,
  },
  {
    id: 'pouch', group: 'nice', name: 'Treat pouch',
    note: 'Keeps rewards at hand on walks and in training.',
    price: [8, 15, 30], scale: 'none', essential: false,
  },
  {
    id: 'camera', group: 'nice', name: 'Pet camera',
    note: 'Shows how your dog copes when you leave, so you can spot separation stress early.',
    price: [30, 50, 150], scale: 'none', essential: false,
  },
]

function priceFor(item: Item, dog: DogType, size: Size, budget: Budget): number {
  const base = (dog === 'adult' && item.adultPrice ? item.adultPrice : item.price)[BUDGETS[budget].index]
  const n = base * SIZE_SCALE[item.scale][size]
  return n >= 20 ? Math.round(n / 5) * 5 : Math.round(n)
}

const usd = (n: number) => `$${n.toLocaleString('en-US')}`

/* ----------------------------------------------------------- tick store */
// Ticks live in localStorage so the list survives a reload. Read through
// useSyncExternalStore so the server render and the first client render agree.

const STORAGE_KEY = 'pawcraft-tools-new-puppy-checklist'
let memory: string | null = null
const listeners = new Set<() => void>()

function readTicks(): string {
  if (memory === null) {
    try {
      memory = window.localStorage.getItem(STORAGE_KEY) ?? '[]'
    } catch {
      memory = '[]'
    }
  }
  return memory
}

function writeTicks(ids: string[]) {
  memory = JSON.stringify(ids)
  try {
    window.localStorage.setItem(STORAGE_KEY, memory)
  } catch {
    /* private mode: keep the ticks in memory for this visit */
  }
  listeners.forEach(l => l())
}

function subscribeTicks(callback: () => void) {
  listeners.add(callback)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      memory = null
      callback()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', onStorage)
  }
}

const serverTicks = () => '[]'

function parseTicks(raw: string): Set<string> {
  try {
    const v: unknown = JSON.parse(raw)
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

/* ------------------------------------------------------------ checklist */

function Checklist({ dog, size, home, budget }: { dog: DogType; size: Size; home: Home; budget: Budget }) {
  const raw = useSyncExternalStore(subscribeTicks, readTicks, serverTicks)
  const ticked = useMemo(() => parseTicks(raw), [raw])

  const items = ITEMS
    .filter(i => (!i.only || i.only === dog) && (!i.home || i.home === home))
    .map(i => ({
      ...i,
      label: dog === 'adult' && i.adultName ? i.adultName : i.name,
      text: dog === 'adult' && i.adultNote ? i.adultNote : i.note,
      tag: dog === 'adult' ? i.adultTag : i.puppyTag,
      cost: priceFor(i, dog, size, budget),
      done: ticked.has(i.id),
    }))

  const essentials = items.filter(i => i.essential).reduce((sum, i) => sum + i.cost, 0)
  const everything = items.reduce((sum, i) => sum + i.cost, 0)
  const left = items.filter(i => !i.done).reduce((sum, i) => sum + i.cost, 0)
  const doneCount = items.filter(i => i.done).length

  const toggle = (id: string) => {
    const next = new Set(ticked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    writeTicks([...next])
  }

  return (
    <Result title={`Your ${dog === 'adult' ? 'new dog' : 'new puppy'} checklist`}>
      <Stats
        items={[
          { label: 'Essentials', value: usd(essentials), sub: 'what you need to start' },
          { label: 'Everything', value: usd(everything), sub: 'with optional and later items' },
          { label: 'Still to buy', value: usd(left), sub: `${doneCount} of ${items.length} ticked off` },
        ]}
      />

      <Callout>
        {dog === 'adult'
          ? <><strong>Adult dog list:</strong> no puppy pads or crate divider, a gate instead of a playpen, boosters instead of the puppy vaccine series, and a manners class instead of puppy class. Items that differ are marked.</>
          : <><strong>Puppy list:</strong> includes a crate divider, teething chews, the full vaccine series and a puppy class{home === 'apartment' ? ', plus pads for an apartment' : ''}. Spay or neuter comes later. Items that differ for adult dogs are marked.</>}
      </Callout>

      {GROUPS.map(g => {
        const groupItems = items.filter(i => i.group === g.id)
        if (groupItems.length === 0) return null
        const subtotal = groupItems.reduce((sum, i) => sum + i.cost, 0)
        const groupDone = groupItems.filter(i => i.done).length
        return (
          <div key={g.id} style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: 17, fontWeight: 600, color: 'var(--ink)', margin: 0 }}>{g.label}</h3>
              <span style={{ fontSize: 13, color: 'var(--ink-mid)' }}>{groupDone}/{groupItems.length} done · {usd(subtotal)}</span>
            </div>
            <p className={toolStyles.calcHint} style={{ margin: '2px 0 0' }}>{g.blurb}</p>
            <div className={toolStyles.checklist}>
              {groupItems.map(i => (
                <label key={i.id} className={`${toolStyles.checklistItem} ${i.done ? toolStyles.checklistItemDone : ''}`}>
                  <input type="checkbox" checked={i.done} onChange={() => toggle(i.id)} />
                  <span>
                    <span style={{ fontWeight: 500, color: 'var(--ink)' }}>{i.label}</span>
                    {i.tag && <> <Pill tone="amber">{i.tag}</Pill></>}
                    {!i.essential && <> <Pill>Optional</Pill></>}
                    <span style={{ display: 'block', fontSize: 13, color: 'var(--ink-mid)', marginTop: 2 }}>
                      {i.text}
                      {i.link && <> <Link href={i.link.href} style={{ color: 'var(--green)' }}>{i.link.label} →</Link></>}
                    </span>
                  </span>
                  <span className={toolStyles.checklistMeta}>{i.cost === 0 ? 'Free' : usd(i.cost)}</span>
                </label>
              ))}
            </div>
          </div>
        )
      })}

      {doneCount > 0 && (
        <button
          type="button"
          className={`${toolStyles.calcBtn} ${toolStyles.calcBtnSecondary}`}
          style={{ marginTop: 18 }}
          onClick={() => writeTicks([])}
        >
          Clear all ticks
        </button>
      )}

      <Callout>
        <strong>After the first month</strong> the spending turns monthly: food, treats, parasite prevention and insurance. See what that adds up to with the <Link href="/tools/cost-of-owning-a-dog-calculator">dog cost calculator</Link>.
      </Callout>

      <Disclaimer>
        Prices are 2026 US estimates for the size and budget you chose. They vary by brand, store and city, and vet fees vary the most. Ticks are saved in this browser only.
      </Disclaimer>
    </Result>
  )
}

export default function Calculator() {
  const [dog, setDog] = useState<DogType>('puppy')
  const [size, setSize] = useState<Size>('medium')
  const [home, setHome] = useState<Home>('house')
  const [budget, setBudget] = useState<Budget>('mid')
  const [submitted, setSubmitted] = useState(false)

  return (
    <>
      <CalcForm onSubmit={() => setSubmitted(true)} submitLabel={submitted ? 'Update my checklist ↓' : 'Build my checklist →'}>
        <FieldGrid>
          <Field label="You are bringing home">
            <Choices
              value={dog}
              onChange={setDog}
              options={[
                { value: 'puppy', label: 'A puppy', description: 'Under about 12 months' },
                { value: 'adult', label: 'An adult dog', description: 'Rescue or rehomed' },
              ]}
            />
          </Field>
          <Field label="Your home">
            <Choices
              value={home}
              onChange={setHome}
              options={[
                { value: 'apartment', label: 'Apartment', description: 'No private yard' },
                { value: 'house', label: 'House with yard', description: 'Fenced or not' },
              ]}
            />
          </Field>
          <Field label="Adult size" full>
            <Choices
              value={size}
              onChange={setSize}
              options={(Object.keys(SIZES) as Size[]).map(k => ({ value: k, label: SIZES[k].label, description: SIZES[k].description }))}
            />
          </Field>
          <Field label="Budget" full>
            <Choices
              value={budget}
              cols={3}
              onChange={setBudget}
              options={(Object.keys(BUDGETS) as Budget[]).map(k => ({ value: k, label: BUDGETS[k].label, description: BUDGETS[k].description }))}
            />
          </Field>
        </FieldGrid>
      </CalcForm>

      {submitted && <Checklist dog={dog} size={size} home={home} budget={budget} />}
    </>
  )
}
