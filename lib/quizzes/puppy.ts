// The puppy quiz (/start/puppy-training): its questions, and everything read off
// its answers by the quiz page, the order page, the plan prompt, the emails and
// the admin report. Same shape as leash.ts. Safe to import from client and server
// code: data and small pure helpers only.

import type { QuizAnswers, QuizBreakdownDef, QuizNote, QuizOption, QuizScreen } from './types'

// ── Options ────────────────────────────────────────────────────────────────

export const AGE_OPTIONS: QuizOption[] = [
  { value: 'under_10w', label: 'Under 10 weeks', short: 'Under 10 weeks' },
  { value: 'w10_16', label: '10 to 16 weeks', short: '10–16 weeks' },
  { value: 'm4_6', label: '4 to 6 months', short: '4–6 months' },
  { value: 'm6_12', label: '6 to 12 months', short: '6–12 months' },
  { value: 'over_12', label: 'Over a year', short: 'Over a year' },
]

/** The age bracket the rest of the site knows (submissions.dog_age) */
const AGE_BRACKETS: Record<string, string> = {
  under_10w: 'puppy_under6',
  w10_16: 'puppy_under6',
  m4_6: 'puppy_under6',
  m6_12: 'puppy_6to12',
  over_12: 'adolescent',
}

// What an owner can ask for help with. `problem` is the site-wide problem id it
// counts as (the training space rates each one every week).
interface Struggle extends QuizOption {
  problem: string
}

export const STRUGGLES: Struggle[] = [
  { value: 'potty', label: 'Potty accidents', full: 'Potty accidents in the house', short: 'Potty accidents', problem: 'potty' },
  { value: 'biting', label: 'Biting and nipping', full: 'Biting and nipping at people', short: 'Biting and nipping', problem: 'biting' },
  { value: 'sleep', label: 'Crying at night or in the crate', short: 'Night or crate crying', problem: 'crate_sleep' },
  { value: 'alone', label: 'Being left alone', full: 'Gets upset when left alone', short: 'Being left alone', problem: 'separation' },
  { value: 'jumping', label: 'Jumping up', full: 'Jumping up on people', short: 'Jumping up', problem: 'jumping' },
  { value: 'basics', label: 'Not listening yet', full: 'Does not respond yet to name, sit or come', short: 'Not listening yet', problem: 'basic_obedience' },
  { value: 'fear', label: 'Nervous about new things', full: 'Nervous about new people, places, sounds or handling', short: 'Nervous about new things', problem: 'fearful' },
]

export const HARDEST_OPTIONS: QuizOption[] = [
  ...STRUGGLES,
  { value: 'start', label: 'We’re just starting out', full: 'Nothing in particular yet: the puppy is new and they want to start right', short: 'Just starting out' },
]

/** "Anything else?": the same list without the one already picked, at most two */
export const ALSO_MAX = 2
const ALSO_NONE: QuizOption = { value: 'none', label: 'Nothing else', short: 'Nothing else', exclusive: true }

/** The follow-up to "what's hardest": its question and answers, per struggle */
export const HARDEST_FOLLOW_UPS: Record<string, { title: string; options: QuizOption[] }> = {
  potty: {
    title: 'How often are the accidents?',
    options: [
      { value: 'several_day', label: 'Several a day', short: 'Several a day' },
      { value: 'daily', label: 'About one a day', short: 'About one a day' },
      { value: 'weekly', label: 'A few a week', short: 'A few a week' },
      { value: 'night', label: 'Mostly at night', short: 'Mostly at night' },
      { value: 'in_crate', label: 'In the crate or bed', full: 'In the crate or in the puppy’s own bed', short: 'In the crate or bed' },
    ],
  },
  biting: {
    title: 'When is the biting worst?',
    options: [
      { value: 'play', label: 'During play', short: 'During play' },
      { value: 'evening', label: 'In the evening, when wound up', full: 'In the evening, or when overtired and wound up', short: 'Evening / overtired' },
      { value: 'handling', label: 'When petted or picked up', short: 'When petted or picked up' },
      { value: 'kids', label: 'With the children', short: 'With the children' },
      { value: 'all_day', label: 'Hands, feet and clothes, all day', full: 'Goes for hands, feet and clothes through the whole day', short: 'All day' },
    ],
  },
  sleep: {
    title: 'What happens at night?',
    options: [
      { value: 'cries_bedtime', label: 'Cries when put to bed', short: 'Cries at bedtime' },
      { value: 'wakes', label: 'Wakes up several times', short: 'Wakes several times' },
      { value: 'needs_me', label: 'Only settles next to me', short: 'Only settles next to owner' },
      { value: 'early', label: 'Wakes far too early', short: 'Wakes too early' },
      { value: 'no_crate', label: 'Won’t go in the crate', full: 'Refuses to go into the crate, day or night', short: 'Refuses the crate' },
    ],
  },
  alone: {
    title: 'How soon does your puppy get upset?',
    options: [
      { value: 'instant', label: 'Right away', full: 'As soon as I leave the room', short: 'Right away' },
      { value: 'minutes', label: 'After a few minutes', short: 'After a few minutes' },
      { value: 'half_hour', label: 'After about 30 minutes', short: 'After about 30 min' },
      { value: 'untested', label: 'I haven’t tried yet', full: 'The puppy has not been left alone yet', short: 'Not tried yet' },
    ],
  },
  jumping: {
    title: 'Who gets jumped on most?',
    options: [
      { value: 'family', label: 'Us, at home', short: 'The family' },
      { value: 'guests', label: 'Guests', short: 'Guests' },
      { value: 'kids', label: 'The children', short: 'The children' },
      { value: 'strangers', label: 'People on walks', short: 'People on walks' },
    ],
  },
  basics: {
    title: 'What does your puppy know so far?',
    options: [
      { value: 'nothing', label: 'Nothing yet', short: 'Nothing yet' },
      { value: 'name', label: 'Their name', short: 'Their name' },
      { value: 'sit', label: 'Sit, sometimes', short: 'Sit, sometimes' },
      { value: 'home_only', label: 'A few things, at home only', full: 'A few things at home, nothing once outside', short: 'At home only' },
    ],
  },
  fear: {
    title: 'What worries your puppy most?',
    options: [
      { value: 'people', label: 'New people', short: 'New people' },
      { value: 'dogs', label: 'Other dogs', short: 'Other dogs' },
      { value: 'noises', label: 'Noises', short: 'Noises' },
      { value: 'places', label: 'New places', short: 'New places' },
      { value: 'handling', label: 'Being handled', full: 'Being handled, groomed or examined', short: 'Being handled' },
    ],
  },
}

export const DAY_PLACE_OPTIONS: QuizOption[] = [
  { value: 'crate', label: 'In a crate', short: 'Crate' },
  { value: 'pen', label: 'In a pen or gated room', short: 'Pen or gated room' },
  { value: 'free', label: 'Loose in the house', short: 'Loose in the house' },
  { value: 'never_alone', label: 'Someone’s always watching', full: 'Never unsupervised: someone is always with the puppy', short: 'Always supervised' },
]

export const ALONE_HOURS_OPTIONS: QuizOption[] = [
  { value: 'rarely', label: 'Almost never', short: 'Almost never' },
  { value: 'h1_3', label: '1 to 3 hours', short: '1–3 hours' },
  { value: 'h4_6', label: '4 to 6 hours', short: '4–6 hours' },
  { value: 'h6_plus', label: 'More than 6 hours', short: 'More than 6 hours' },
]

export const HOUSEHOLD_OPTIONS: QuizOption[] = [
  { value: 'young_kids', label: 'Children under 6', short: 'Children under 6' },
  { value: 'kids', label: 'Children 6 or older', short: 'Children 6+' },
  { value: 'dog', label: 'Another dog', short: 'Another dog' },
  { value: 'cat', label: 'A cat', short: 'A cat' },
  { value: 'none', label: 'Adults only', short: 'Adults only', exclusive: true },
]

export const SAFETY_OPTIONS: QuizOption[] = [
  { value: 'guarding', label: 'Growls or snaps over food or toys', short: 'Guards food or toys' },
  { value: 'handling', label: 'Growls when picked up or handled', short: 'Growls when handled' },
  { value: 'hard_bite', label: 'A bite that broke skin, not in play', full: 'Has bitten hard enough to break skin, outside of play', short: 'Bite that broke skin' },
  { value: 'very_fearful', label: 'Hides, shakes or freezes often', short: 'Hides, shakes or freezes' },
  { value: 'tummy', label: 'Diarrhea, or straining to pee', full: 'Has diarrhea, or strains or struggles to pee', short: 'Diarrhea / straining' },
  { value: 'none', label: 'None of these', short: 'None of these', exclusive: true },
]

export const TIME_OPTIONS: QuizOption[] = [
  { value: 'm5', label: 'About 5 minutes', short: 'About 5 min' },
  { value: 'm10', label: 'About 10 minutes', short: 'About 10 min' },
  { value: 'm15', label: '15 minutes or more', short: '15 min or more' },
  { value: 'bursts', label: 'A minute here and there', full: 'Short bursts of a minute or two through the day, no sit-down session', short: 'A minute here and there' },
  { value: 'varies', label: 'It varies, give me a short version', full: 'My schedule changes. Give me a short version each day', short: 'Varies, short version' },
]

// ── Screens, in order ──────────────────────────────────────────────────────

const str = (answers: QuizAnswers, key: string): string => {
  const value = answers[key]
  return typeof value === 'string' ? value : ''
}
const list = (answers: QuizAnswers, key: string): string[] => {
  const value = answers[key]
  return Array.isArray(value) ? value : []
}

/** "Anything else?" offers every struggle but the one picked as hardest */
const alsoOptions = (hardest: string): QuizOption[] => [...STRUGGLES.filter((s) => s.value !== hardest), ALSO_NONE]

function safetyNotes(answers: QuizAnswers): QuizNote[] {
  const picked = list(answers, 'safety')
  const notes: QuizNote[] = []
  if (picked.includes('tummy')) {
    notes.push({ tone: 'care', text: 'Tummy or bladder trouble is a vet matter first. Please get it checked before you start.' })
  }
  if (picked.includes('hard_bite')) {
    notes.push({
      tone: 'care',
      text: 'A bite that breaks skin outside of play is worth a certified behavior consultant alongside this plan. Your plan includes safety steps for it.',
    })
  } else if (picked.some((v) => v === 'guarding' || v === 'handling' || v === 'very_fearful')) {
    notes.push({ tone: 'info', text: 'Noted. Your plan will go gently here and include safety steps for it.' })
  }
  return notes
}

export const PUPPY_SCREENS: QuizScreen[] = [
  {
    key: 'age',
    step: 1,
    kind: 'single',
    title: () => 'How old is your puppy?',
    options: () => AGE_OPTIONS,
  },
  {
    key: 'hardest',
    step: 2,
    kind: 'single',
    title: () => 'What’s hardest right now?',
    sub: 'Pick the one that matters most.',
    options: () => HARDEST_OPTIONS,
    clears: ['hardestDetail', 'also'],
  },
  {
    key: 'hardestDetail',
    step: 2,
    kind: 'single',
    showIf: (a) => str(a, 'hardest') in HARDEST_FOLLOW_UPS,
    title: (a) => HARDEST_FOLLOW_UPS[str(a, 'hardest')]?.title ?? 'Tell us a bit more',
    options: (a) => HARDEST_FOLLOW_UPS[str(a, 'hardest')]?.options ?? [],
  },
  {
    key: 'also',
    step: 3,
    kind: 'multi',
    max: ALSO_MAX,
    title: () => 'Anything else?',
    sub: `Pick up to ${ALSO_MAX}.`,
    options: (a) => alsoOptions(str(a, 'hardest')),
  },
  {
    key: 'dayPlace',
    step: 4,
    kind: 'single',
    title: () => 'Where is your puppy when no one’s watching?',
    options: () => DAY_PLACE_OPTIONS,
  },
  {
    key: 'aloneHours',
    step: 5,
    kind: 'single',
    title: () => 'How long is your puppy alone on a normal day?',
    options: () => ALONE_HOURS_OPTIONS,
  },
  {
    key: 'household',
    step: 6,
    kind: 'multi',
    title: () => 'Who else lives with your puppy?',
    sub: 'Select all that apply.',
    options: () => HOUSEHOLD_OPTIONS,
  },
  {
    key: 'safety',
    step: 7,
    kind: 'multi',
    title: () => 'Have any of these happened?',
    sub: 'Select all that apply.',
    options: () => SAFETY_OPTIONS,
    notes: safetyNotes,
  },
  {
    key: 'time',
    step: 8,
    kind: 'single',
    title: () => 'How much time do you have each day?',
    sub: 'Puppies learn best in very short sessions.',
    options: () => TIME_OPTIONS,
  },
]

/** Questions before the dog's details: the "Question n of 8" count */
export const PUPPY_QUESTION_STEPS = 8

// ── Reading the answers ────────────────────────────────────────────────────

/** The answers with their keys spelled out, every field optional */
export interface PuppyAnswers {
  age: string
  hardest: string
  hardestDetail: string
  also: string[]
  dayPlace: string
  aloneHours: string
  household: string[]
  safety: string[]
  time: string
}

const CHOICE_KEYS: Record<string, QuizOption[]> = {
  age: AGE_OPTIONS,
  hardest: HARDEST_OPTIONS,
  dayPlace: DAY_PLACE_OPTIONS,
  aloneHours: ALONE_HOURS_OPTIONS,
  time: TIME_OPTIONS,
}

/**
 * Keeps what the quiz could really have produced: known answers to known
 * questions. Used on what the browser sends, on what localStorage holds and on
 * whatever comes back out of the database.
 */
export function readPuppyAnswers(value: unknown): PuppyAnswers {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const choice = (key: string): string => {
    const v = raw[key]
    return typeof v === 'string' && CHOICE_KEYS[key].some((o) => o.value === v) ? v : ''
  }
  const multi = (key: string, options: QuizOption[]): string[] => {
    const v = raw[key]
    return Array.isArray(v) ? options.map((o) => o.value).filter((o) => v.includes(o)) : []
  }

  const hardest = choice('hardest')
  const followUp = HARDEST_FOLLOW_UPS[hardest]
  const hardestDetail = typeof raw.hardestDetail === 'string' && followUp?.options.some((o) => o.value === raw.hardestDetail)
    ? (raw.hardestDetail as string)
    : ''

  let also = multi('also', alsoOptions(hardest))
  if (also.includes('none')) also = ['none']
  else also = also.slice(0, ALSO_MAX)

  return {
    age: choice('age'),
    hardest,
    hardestDetail,
    also,
    dayPlace: choice('dayPlace'),
    aloneHours: choice('aloneHours'),
    household: multi('household', HOUSEHOLD_OPTIONS),
    safety: multi('safety', SAFETY_OPTIONS),
    time: choice('time'),
  }
}

/** The same, with empty answers left out: what is stored in quiz_answers */
export function cleanPuppyAnswers(value: unknown): QuizAnswers {
  const answers = readPuppyAnswers(value)
  const out: QuizAnswers = {}
  for (const [key, v] of Object.entries(answers)) {
    if (Array.isArray(v) ? v.length > 0 : v !== '') out[key] = v
  }
  return out
}

// The answer as a full sentence: what the plan's writer reads, not the short label on screen
const labelOf = (options: QuizOption[], value: string): string => {
  const option = options.find((o) => o.value === value)
  return option ? option.full ?? option.label : ''
}

/** The other things the owner asked for, in the quiz's order ("Nothing else" left out) */
export const puppyAlso = (answers: PuppyAnswers): string[] => answers.also.filter((v) => v !== 'none')

/** submissions.dog_age for this puppy, or null before the age question is answered */
export function puppyAgeBracket(answers: PuppyAnswers): string | null {
  return AGE_BRACKETS[answers.age] ?? null
}

/**
 * The site-wide problem ids this puppy's plan is about (submissions.problems):
 * the hardest thing first, then the others, three at most.
 */
export function puppyProblems(answers: PuppyAnswers): string[] {
  const problemOf = (value: string) => STRUGGLES.find((s) => s.value === value)?.problem
  const ids = [answers.hardest, ...puppyAlso(answers)].map(problemOf).filter((id): id is string => Boolean(id))
  const unique = [...new Set(ids)]
  // Someone just starting out, with nothing else picked: the plan is the basics
  return unique.length > 0 ? unique.slice(0, 3) : ['basic_obedience']
}

/** Minutes of practice a day the owner signed up for */
const PRACTICE_MINUTES: Record<string, number> = {
  m5: 5,
  m10: 10,
  m15: 15,
  bursts: 6,
  varies: 5,
}

export function puppyDailyMinutes(answers: PuppyAnswers): number | null {
  return PRACTICE_MINUTES[answers.time] ?? null
}

/** Answers that change what the plan may ask for */
export function puppyFlags(answers: PuppyAnswers) {
  const safety = (v: string) => answers.safety.includes(v)
  const home = (v: string) => answers.household.includes(v)
  return {
    guarding: safety('guarding'),
    handling: safety('handling'),
    hardBite: safety('hard_bite'),
    veryFearful: safety('very_fearful'),
    tummy: safety('tummy'),
    youngKids: home('young_kids'),
    kids: home('kids'),
    otherDog: home('dog'),
    cat: home('cat'),
  }
}

/**
 * The answers as sentences, one per line, in the owner's own chosen words.
 * Read by the plan prompt, and stored as the row's problem_context so the
 * answers are never lost, even where quiz_answers can't be saved.
 */
export function puppyAnswerLines(answers: PuppyAnswers): string[] {
  const lines: string[] = []
  const quoted = (text: string) => `"${text}"`

  if (answers.age) lines.push(`The puppy's age: ${quoted(labelOf(AGE_OPTIONS, answers.age))}`)

  if (answers.hardest) {
    const followUp = HARDEST_FOLLOW_UPS[answers.hardest]
    const detail = followUp && answers.hardestDetail
      ? `. Asked ${quoted(followUp.title)}, they answered ${quoted(labelOf(followUp.options, answers.hardestDetail))}`
      : ''
    lines.push(`What is hardest right now: ${quoted(labelOf(HARDEST_OPTIONS, answers.hardest))}${detail}`)
  }

  const also = puppyAlso(answers)
  if (also.length > 0) {
    lines.push(`What else they want help with: ${also.map((v) => quoted(labelOf(STRUGGLES, v))).join('; ')}`)
  } else if (answers.also.includes('none')) {
    lines.push('What else they want help with: nothing else')
  }

  if (answers.dayPlace) lines.push(`Where the puppy is when no one is watching: ${quoted(labelOf(DAY_PLACE_OPTIONS, answers.dayPlace))}`)
  if (answers.aloneHours) lines.push(`How long the puppy is alone on a normal day: ${quoted(labelOf(ALONE_HOURS_OPTIONS, answers.aloneHours))}`)

  const others = answers.household.filter((v) => v !== 'none')
  if (others.length > 0) {
    lines.push(`Who else lives with the puppy: ${others.map((v) => quoted(labelOf(HOUSEHOLD_OPTIONS, v))).join('; ')}`)
  } else if (answers.household.includes('none')) {
    lines.push('Who else lives with the puppy: adults only, no children and no other pets')
  }

  const happened = answers.safety.filter((v) => v !== 'none')
  if (happened.length > 0) {
    lines.push(`Has happened: ${happened.map((v) => quoted(labelOf(SAFETY_OPTIONS, v))).join('; ')}`)
  } else if (answers.safety.includes('none')) {
    lines.push('Has happened: none of the safety concerns we asked about')
  }

  if (answers.time) lines.push(`Time they have each day: ${quoted(labelOf(TIME_OPTIONS, answers.time))}`)
  return lines
}

// ── Phrases for the order page and the emails ──────────────────────────────
// How each answer reads mid-sentence.

/** After "what to do about": "…what to do about the biting" */
export function hardestPhrase(answers: PuppyAnswers): string {
  switch (answers.hardest) {
    case 'potty': return 'the accidents'
    case 'biting': return 'the biting'
    case 'sleep': return 'the nights'
    case 'alone': return 'being left alone'
    case 'jumping': return 'the jumping'
    case 'basics': return 'the listening'
    case 'fear': return 'the nerves around new things'
    case 'start': return 'the first weeks together'
    default: return 'what is hardest right now'
  }
}

/** As a summary value: "Biting and nipping" */
export function hardestSummary(answers: PuppyAnswers): string {
  return HARDEST_OPTIONS.find((o) => o.value === answers.hardest)?.short ?? 'A good start'
}

/** The other things asked for, as a summary value: "Potty accidents, Jumping up" (empty when none) */
export function alsoSummary(answers: PuppyAnswers): string {
  return puppyAlso(answers).map((v) => STRUGGLES.find((s) => s.value === v)?.short ?? '').filter(Boolean).join(', ')
}

/** The same, mid-sentence: "potty accidents and jumping up" (empty when none) */
export function alsoPhrase(answers: PuppyAnswers): string {
  const parts = puppyAlso(answers).map((v) => (STRUGGLES.find((s) => s.value === v)?.short ?? '').toLowerCase()).filter(Boolean)
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] ?? ''
}

/** A whole clause: "the biting is wearing everyone out" */
export function hardestClause(answers: PuppyAnswers): string {
  switch (answers.hardest) {
    case 'potty': return 'the accidents keep coming'
    case 'biting': return 'the biting is wearing everyone out'
    case 'sleep': return 'the nights are short'
    case 'alone': return 'leaving the room is still a drama'
    case 'jumping': return 'the jumping is getting out of hand'
    case 'basics': return 'the listening isn’t there yet'
    case 'fear': return 'new things are still scary'
    case 'start': return 'you are right at the beginning and want to get it right'
    default: return 'some days are harder than you expected'
  }
}

/** After "a puppy of" / as a summary value: "10 to 16 weeks" (empty when not answered) */
export function agePhrase(answers: PuppyAnswers): string {
  switch (answers.age) {
    case 'under_10w': return 'under 10 weeks'
    case 'w10_16': return '10 to 16 weeks'
    case 'm4_6': return '4 to 6 months'
    case 'm6_12': return '6 to 12 months'
    case 'over_12': return 'over a year'
    default: return ''
  }
}

/** After "fits" / "sized to": "…fits about 5 minutes a day" */
export function timePhrase(answers: PuppyAnswers): string {
  switch (answers.time) {
    case 'm5': return 'about 5 minutes a day'
    case 'm10': return 'about 10 minutes a day'
    case 'm15': return '15 minutes a day'
    case 'bursts': return 'a minute here and there through the day'
    case 'varies': return 'a short session, whatever the day looks like'
    default: return 'the time you have'
  }
}

// ── Admin report ───────────────────────────────────────────────────────────

const shortOptions = (options: QuizOption[]) => options.map((o) => ({ value: o.value, short: o.short }))

export const PUPPY_BREAKDOWNS: QuizBreakdownDef[] = [
  { title: 'Puppy age', key: 'age', options: shortOptions(AGE_OPTIONS) },
  { title: 'Hardest right now', key: 'hardest', options: shortOptions(HARDEST_OPTIONS) },
  { title: 'Also wants help with', key: 'also', options: shortOptions([...STRUGGLES, ALSO_NONE]) },
  { title: 'When no one is watching', key: 'dayPlace', options: shortOptions(DAY_PLACE_OPTIONS) },
  { title: 'Alone on a normal day', key: 'aloneHours', options: shortOptions(ALONE_HOURS_OPTIONS) },
  { title: 'Household', key: 'household', options: shortOptions(HOUSEHOLD_OPTIONS) },
  { title: 'Safety', key: 'safety', options: shortOptions(SAFETY_OPTIONS) },
  { title: 'Practice time', key: 'time', options: shortOptions(TIME_OPTIONS) },
]
