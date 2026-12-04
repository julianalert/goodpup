// The leash-pulling quiz (/start/leash-pulling): its questions, and everything
// read off its answers by the quiz page, the order page, the plan prompt, the
// emails and the admin report. Safe to import from client and server code: data
// and small pure helpers only.

import type { QuizAnswers, QuizBreakdownDef, QuizNote, QuizOption, QuizScreen } from './types'

// ── Options ────────────────────────────────────────────────────────────────

export const GOAL_OPTIONS: QuizOption[] = [
  { value: 'first_minutes', label: 'The first few minutes of a walk', full: 'Get through the first few minutes without being pulled', short: 'Calm first minutes' },
  { value: 'relaxed_leash', label: 'Walking with a relaxed leash', full: 'Walk down the street with a relaxed leash', short: 'Relaxed leash on the street' },
  { value: 'attention_back', label: 'Getting my dog’s attention back', full: 'Get my dog’s attention back when something catches their eye', short: 'Attention back' },
  { value: 'sniff_move_on', label: 'Moving on after a sniff', full: 'Let my dog sniff, and still move on together when it’s time', short: 'Sniff, then move on' },
  { value: 'pass_calmly', label: 'Passing dogs or people calmly', full: 'Pass other dogs or people more calmly', short: 'Pass dogs and people calmly' },
  { value: 'other', label: 'Something else', short: 'Something else', textKey: 'goalOther', textPlaceholder: 'What would you like to make easier?' },
]

export const LOOSE_WHERE_OPTIONS: QuizOption[] = [
  { value: 'home', label: 'At home or in the garden', full: 'Inside our home, hallway or garden', short: 'At home' },
  { value: 'quiet_route', label: 'On a quiet part of our route', full: 'On a quiet stretch of our usual route', short: 'Quiet stretch of the route' },
  { value: 'street', label: 'On an ordinary street', full: 'On a typical neighborhood street with things going on', short: 'Neighborhood street' },
  { value: 'until_trigger', label: 'Anywhere, until one thing sets them off', full: 'Even around distractions, until one particular thing catches their attention', short: 'Anywhere, until one trigger' },
  { value: 'nowhere', label: 'Nowhere yet', full: 'We haven’t found a place where this reliably happens yet', short: 'Nowhere yet' },
  { value: 'not_tried', label: 'I’m not sure', full: 'I haven’t tried or paid attention to this yet', short: 'Hasn’t tried' },
]

export const TRIGGER_OPTIONS: QuizOption[] = [
  { value: 'start', label: 'We’ve just set off', full: 'We had just stepped outside, or started walking again', short: 'Start of the walk' },
  { value: 'scent', label: 'A scent, or a spot my dog wants', full: 'My dog caught a scent or wanted to reach a particular spot', short: 'A scent or a spot' },
  { value: 'dog_person', label: 'Another dog or person appears', full: 'Another dog or person appeared', short: 'Another dog or person' },
  { value: 'motion', label: 'A bike, runner, car or animal goes by', full: 'A bike, runner, car or animal moved past us', short: 'Something moving past' },
  { value: 'destination', label: 'We head somewhere exciting', full: 'We turned toward somewhere my dog wanted to go, like the park or home', short: 'Heading somewhere exciting' },
  { value: 'gradual', label: 'Nothing obvious, my dog just speeds up', full: 'Nothing obvious. My dog gradually walked faster than me', short: 'Gradually speeds up' },
  { value: 'several', label: 'Several of these, no clear pattern', full: 'It happens in several situations, and I haven’t spotted a pattern', short: 'Several situations' },
]

export const TRIED_OPTIONS: QuizOption[] = [
  { value: 'stop', label: 'I stop', full: 'I stop walking', short: 'Stops walking' },
  { value: 'turn', label: 'I turn around', full: 'I turn and walk the other way', short: 'Turns around' },
  { value: 'treats', label: 'I use treats or call my dog back', full: 'I use treats or call my dog back to me', short: 'Treats or calling back' },
  { value: 'keep_walking', label: 'I keep walking', full: 'I usually keep walking', short: 'Keeps walking' },
  { value: 'other', label: 'Something else, or several things', full: 'I’ve tried something else, or several things', short: 'Something else / several' },
  { value: 'none', label: 'Nothing in particular', full: 'I haven’t tried a particular approach yet', short: 'Nothing yet' },
]

/** The follow-up to "what do you do": its question and answers, per approach */
export const TRIED_FOLLOW_UPS: Record<string, { title: string; options: QuizOption[] }> = {
  stop: {
    title: 'When you stop, what does your dog do?',
    options: [
      { value: 'leans', label: 'Keeps leaning into the leash', short: 'Keeps leaning' },
      { value: 'back_then_pulls', label: 'Comes back, then pulls again', full: 'Comes back, then pulls again as soon as I move', short: 'Comes back, pulls again' },
      { value: 'back_walks', label: 'Comes back and walks with me', full: 'Comes back and walks with me for a while', short: 'Comes back and walks' },
      { value: 'sniffs', label: 'Sniffs or circles', full: 'Sniffs or circles around me', short: 'Sniffs or circles' },
      { value: 'varies', label: 'It varies', short: 'Varies' },
    ],
  },
  turn: {
    title: 'What happens after the turn?',
    options: [
      { value: 'follows_settles', label: 'Follows and settles', full: 'Follows and settles beside me', short: 'Follows and settles' },
      { value: 'follows_rushes', label: 'Follows, then rushes ahead', full: 'Follows, then rushes ahead again', short: 'Follows, rushes ahead' },
      { value: 'excited', label: 'Gets more excited', full: 'Gets more excited and bounces around', short: 'Gets more excited' },
      { value: 'plants', label: 'Stops, or keeps looking back', full: 'Plants their feet or keeps looking back', short: 'Plants feet / looks back' },
      { value: 'varies', label: 'It varies', short: 'Varies' },
    ],
  },
  treats: {
    title: 'What does your dog do then?',
    options: [
      { value: 'checks_in', label: 'Stays with me for a few steps', full: 'Checks in and stays with me for a few steps', short: 'Checks in for a few steps' },
      { value: 'takes_pulls', label: 'Takes the treat, then pulls again', full: 'Takes the treat and immediately pulls again', short: 'Takes treat, pulls again' },
      { value: 'quiet_only', label: 'Listens in quiet places only', full: 'Responds in quiet places but ignores me around distractions', short: 'Only in quiet places' },
      { value: 'rarely', label: 'Rarely listens outside', full: 'Rarely responds outside', short: 'Rarely responds outside' },
      { value: 'varies', label: 'It varies', short: 'Varies' },
    ],
  },
  keep_walking: {
    title: 'If you keep going, what happens?',
    options: [
      { value: 'settles', label: 'Settles after a few minutes', full: 'My dog settles after the first few minutes', short: 'Settles after a few minutes' },
      { value: 'tight', label: 'The leash stays tight', full: 'The leash stays tight most of the walk', short: 'Tight most of the walk' },
      { value: 'loosens', label: 'Loosens once we pass something', full: 'It loosens once we pass or reach a particular thing', short: 'Loosens past the trigger' },
      { value: 'unsure', label: 'I’m not sure', short: 'Not sure' },
    ],
  },
}

export const SAFETY_OPTIONS: QuizOption[] = [
  { value: 'manageable', label: 'My dog pulls, but I stay in control', full: 'My dog pulls, and I can hold the leash and move away when I need to', short: 'Pulls, but manageable' },
  { value: 'lunges', label: 'My dog barks or lunges, and it’s hard to get away', full: 'My dog barks or lunges, and I struggle to get us away', short: 'Barks or lunges' },
  { value: 'bolts', label: 'My dog freezes, bolts or slips the harness', full: 'My dog freezes, tries to bolt, or tries to slip out of their equipment', short: 'Freezes, bolts or slips out' },
  { value: 'pulled_over', label: 'I’ve been pulled over or lost the leash', full: 'I’ve been pulled over, dragged, or lost hold of the leash', short: 'Owner pulled over / lost leash' },
  { value: 'bitten', label: 'My dog has snapped at or bitten someone', full: 'My dog has snapped at or bitten a person or another dog on a walk', short: 'Snapped or bitten' },
  { value: 'sudden_change', label: 'My dog suddenly walks differently', full: 'My dog has suddenly started walking differently or seems uncomfortable', short: 'Sudden change / discomfort' },
  { value: 'none', label: 'None of these', short: 'None of these', exclusive: true },
]

export const PRACTICE_PLACE_OPTIONS: QuizOption[] = [
  { value: 'indoors', label: 'Indoors', full: 'Inside my home or building', short: 'Indoors' },
  { value: 'private_outdoor', label: 'A garden, driveway or courtyard', full: 'In a private garden, driveway or courtyard', short: 'Garden, driveway or courtyard' },
  { value: 'quiet_street', label: 'A quiet street or path', full: 'On a quiet street or outdoor path', short: 'Quiet street or path' },
  { value: 'busy_route', label: 'My usual route, busy from the start', full: 'On my usual route, which is busy from the start', short: 'Busy usual route' },
  { value: 'varies', label: 'It varies, so add an indoor option', full: 'It varies. I’d like an indoor option as well', short: 'Varies, wants an indoor option' },
]

export const PRACTICE_TIME_OPTIONS: QuizOption[] = [
  { value: 'walk_2', label: '2 minutes during a walk', full: '2 minutes during a walk I’m already taking', short: '2 min during a walk' },
  { value: 'walk_5', label: '5 minutes during a walk', full: '5 minutes during one walk', short: '5 min during a walk' },
  { value: 'two_short', label: 'Two short sessions a day', full: 'Two short sessions spread across the day', short: 'Two short sessions' },
  { value: 'focused_10', label: 'About 10 minutes in one go', full: 'About 10 minutes of focused practice', short: 'About 10 min focused' },
  { value: 'varies', label: 'It varies, give me a short version', full: 'My schedule changes. Give me a short version each day', short: 'Schedule varies, short version' },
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

function safetyNotes(answers: QuizAnswers): QuizNote[] {
  const picked = list(answers, 'safety')
  const notes: QuizNote[] = []
  if (picked.includes('sudden_change')) {
    notes.push({
      tone: 'care',
      text: 'A sudden change is often physical. Please see your vet before you start.',
    })
  }
  if (picked.includes('bitten')) {
    notes.push({
      tone: 'care',
      text: 'After a snap or a bite, we recommend a certified behavior consultant alongside this plan. Your plan keeps distance from dogs and people throughout.',
    })
  } else if (picked.some((v) => v === 'lunges' || v === 'bolts' || v === 'pulled_over')) {
    notes.push({
      tone: 'info',
      text: 'Noted. Your plan will start somewhere quiet and include safety steps for this.',
    })
  }
  return notes
}

export const LEASH_SCREENS: QuizScreen[] = [
  {
    key: 'goal',
    step: 1,
    kind: 'single',
    title: () => 'What would you most like to make easier?',
    sub: 'Think about your last few walks.',
    options: () => GOAL_OPTIONS,
    clears: ['goalOther'],
  },
  {
    key: 'looseWhere',
    step: 2,
    kind: 'single',
    title: () => 'Where does your dog already walk on a loose leash?',
    sub: 'A few steps count. Pick the hardest place where it works.',
    options: () => LOOSE_WHERE_OPTIONS,
  },
  {
    key: 'trigger',
    step: 3,
    kind: 'single',
    title: () => 'What happens just before the leash goes tight?',
    sub: 'Pick the most common one.',
    options: () => TRIGGER_OPTIONS,
  },
  {
    key: 'tried',
    step: 4,
    kind: 'single',
    title: () => 'What do you usually do when your dog pulls?',
    options: () => TRIED_OPTIONS,
    clears: ['triedResult', 'triedOther'],
  },
  {
    key: 'triedResult',
    step: 4,
    kind: 'single',
    showIf: (a) => str(a, 'tried') in TRIED_FOLLOW_UPS,
    title: (a) => TRIED_FOLLOW_UPS[str(a, 'tried')]?.title ?? 'What usually happens next?',
    options: (a) => TRIED_FOLLOW_UPS[str(a, 'tried')]?.options ?? [],
  },
  {
    key: 'triedOther',
    step: 4,
    kind: 'text',
    showIf: (a) => str(a, 'tried') === 'other',
    title: () => 'What have you tried, and what happened?',
    sub: 'A sentence or two is plenty.',
    placeholder: 'e.g. A front-clip harness helped for a week, then the pulling came back.',
    optional: true,
  },
  {
    key: 'safety',
    step: 5,
    kind: 'multi',
    title: () => 'Have any of these happened recently?',
    sub: 'Select all that apply.',
    options: () => SAFETY_OPTIONS,
    notes: safetyNotes,
  },
  {
    key: 'practicePlace',
    step: 6,
    kind: 'single',
    title: () => 'Where can you practice most days?',
    sub: 'Pick the easiest place you have.',
    options: () => PRACTICE_PLACE_OPTIONS,
  },
  {
    key: 'practiceTime',
    step: 7,
    kind: 'single',
    title: () => 'How much practice fits in a normal day?',
    options: () => PRACTICE_TIME_OPTIONS,
  },
]

/** Questions before the dog's details: the "Question n of 7" count */
export const LEASH_QUESTION_STEPS = 7

// ── Reading the answers ────────────────────────────────────────────────────

/** The answers with their keys spelled out, every field optional */
export interface LeashAnswers {
  goal: string
  goalOther: string
  looseWhere: string
  trigger: string
  tried: string
  triedResult: string
  triedOther: string
  safety: string[]
  practicePlace: string
  practiceTime: string
}

/** Longest typed answer kept (the "something else" fields) */
const MAX_TEXT = 300

const CHOICE_KEYS: Record<string, QuizOption[]> = {
  goal: GOAL_OPTIONS,
  looseWhere: LOOSE_WHERE_OPTIONS,
  trigger: TRIGGER_OPTIONS,
  tried: TRIED_OPTIONS,
  practicePlace: PRACTICE_PLACE_OPTIONS,
  practiceTime: PRACTICE_TIME_OPTIONS,
}

/**
 * Keeps what the quiz could really have produced: known answers to known
 * questions, free text cut to length. Used on whatever a browser sends and on
 * whatever comes back out of the database.
 */
export function readLeashAnswers(value: unknown): LeashAnswers {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const choice = (key: string): string => {
    const v = raw[key]
    return typeof v === 'string' && CHOICE_KEYS[key].some((o) => o.value === v) ? v : ''
  }
  const text = (key: string): string => {
    const v = raw[key]
    return typeof v === 'string' ? v.trim().slice(0, MAX_TEXT) : ''
  }

  const tried = choice('tried')
  const followUp = TRIED_FOLLOW_UPS[tried]
  const triedResult = typeof raw.triedResult === 'string' && followUp?.options.some((o) => o.value === raw.triedResult)
    ? (raw.triedResult as string)
    : ''

  const safety = Array.isArray(raw.safety)
    ? SAFETY_OPTIONS.map((o) => o.value).filter((v) => (raw.safety as unknown[]).includes(v))
    : []

  const goal = choice('goal')
  return {
    goal,
    goalOther: goal === 'other' ? text('goalOther') : '',
    looseWhere: choice('looseWhere'),
    trigger: choice('trigger'),
    tried,
    triedResult,
    triedOther: tried === 'other' ? text('triedOther') : '',
    safety,
    practicePlace: choice('practicePlace'),
    practiceTime: choice('practiceTime'),
  }
}

/** The same, with empty answers left out: what is stored in quiz_answers */
export function cleanLeashAnswers(value: unknown): QuizAnswers {
  const answers = readLeashAnswers(value)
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

/** Minutes of practice a day the owner signed up for */
const PRACTICE_MINUTES: Record<string, number> = {
  walk_2: 2,
  walk_5: 5,
  two_short: 10,
  focused_10: 10,
  varies: 5,
}

export function leashDailyMinutes(answers: LeashAnswers): number | null {
  return PRACTICE_MINUTES[answers.practiceTime] ?? null
}

/** Walk-safety answers that change what the plan may ask for */
export function leashFlags(answers: LeashAnswers) {
  const has = (v: string) => answers.safety.includes(v)
  return {
    lunges: has('lunges'),
    bolts: has('bolts'),
    pulledOver: has('pulled_over'),
    bitten: has('bitten'),
    suddenChange: has('sudden_change'),
  }
}

/**
 * The answers as sentences, one per line, in the owner's own chosen words.
 * Read by the plan prompt, and stored as the row's problem_context so the
 * answers are never lost, even where quiz_answers can't be saved.
 */
export function leashAnswerLines(answers: LeashAnswers): string[] {
  const lines: string[] = []
  const quoted = (text: string) => `"${text}"`

  if (answers.goal === 'other') {
    if (answers.goalOther) lines.push(`What they most want to make easier, in their words: ${quoted(answers.goalOther)}`)
  } else if (answers.goal) {
    lines.push(`What they most want to make easier: ${quoted(labelOf(GOAL_OPTIONS, answers.goal))}`)
  }

  if (answers.looseWhere) {
    lines.push(`Most distracting place where a few loose-leash steps already go well: ${quoted(labelOf(LOOSE_WHERE_OPTIONS, answers.looseWhere))}`)
  }
  if (answers.trigger) {
    lines.push(`What usually happens just before the leash goes tight: ${quoted(labelOf(TRIGGER_OPTIONS, answers.trigger))}`)
  }

  if (answers.tried === 'other') {
    lines.push(`What they have tried: several things${answers.triedOther ? `. In their words: ${quoted(answers.triedOther)}` : ' (no detail given)'}`)
  } else if (answers.tried) {
    const followUp = TRIED_FOLLOW_UPS[answers.tried]
    const result = followUp && answers.triedResult ? `. What the dog does then: ${quoted(labelOf(followUp.options, answers.triedResult))}` : ''
    lines.push(`What they do most often when the dog pulls: ${quoted(labelOf(TRIED_OPTIONS, answers.tried))}${result}`)
  }

  const happened = answers.safety.filter((v) => v !== 'none')
  if (happened.length > 0) {
    lines.push(`On recent walks: ${happened.map((v) => quoted(labelOf(SAFETY_OPTIONS, v))).join('; ')}`)
  } else if (answers.safety.includes('none')) {
    lines.push('On recent walks: none of the safety concerns we asked about')
  }

  if (answers.practicePlace) {
    lines.push(`Where they can realistically practice on most days: ${quoted(labelOf(PRACTICE_PLACE_OPTIONS, answers.practicePlace))}`)
  }
  if (answers.practiceTime) {
    lines.push(`Practice that fits a normal day: ${quoted(labelOf(PRACTICE_TIME_OPTIONS, answers.practiceTime))}`)
  }
  return lines
}

// ── Phrases for the order page and the emails ──────────────────────────────
// How each answer reads mid-sentence. `name` is the dog's name, or "your dog".

/** After "toward": "…toward a relaxed leash down the street" */
export function goalPhrase(answers: LeashAnswers, name: string): string {
  switch (answers.goal) {
    case 'first_minutes': return 'calm first minutes on every walk'
    case 'relaxed_leash': return 'a relaxed leash down the street'
    case 'attention_back': return `getting ${name}'s attention back when something catches their eye`
    case 'sniff_move_on': return 'sniffing, then moving on together'
    case 'pass_calmly': return 'passing other dogs and people calmly'
    case 'other': return 'the goal you described'
    default: return 'easier walks'
  }
}

/** As a summary value: "A relaxed leash down the street" */
export function goalSummary(answers: LeashAnswers, name: string): string {
  if (answers.goal === 'other' && answers.goalOther) return answers.goalOther
  const phrase = goalPhrase(answers, name)
  return phrase.charAt(0).toUpperCase() + phrase.slice(1)
}

/** After "starts": "…starts at home, where it already goes well" */
export function startPhrase(answers: LeashAnswers, name: string): string {
  switch (answers.looseWhere) {
    case 'home': return 'at home, where it already goes well'
    case 'quiet_route': return 'on the quiet stretch of your route, where it already goes well'
    case 'street': return 'on your own street, where it already goes well'
    case 'until_trigger': return `with the one thing that breaks ${name}'s focus`
    case 'nowhere': return 'from zero, in the easiest place you have'
    case 'not_tried': return `with a quick check of what ${name} can already do`
    default: return `where ${name} can already get it right`
  }
}

/** As a summary value: "At home, where it already goes well" */
export function startSummary(answers: LeashAnswers, name: string): string {
  const phrase = startPhrase(answers, name)
  return phrase.charAt(0).toUpperCase() + phrase.slice(1)
}

/** A whole clause: "the leash goes tight when another dog or person appears" */
export function triggerClause(answers: LeashAnswers): string {
  switch (answers.trigger) {
    case 'start': return 'the leash goes tight almost as soon as you step outside'
    case 'scent': return 'the leash goes tight the moment a scent or a favorite spot calls'
    case 'dog_person': return 'the leash goes tight when another dog or person appears'
    case 'motion': return 'the leash goes tight when a bike, a runner or an animal goes past'
    case 'destination': return 'the leash goes tight on the way to somewhere exciting'
    case 'gradual': return 'the pace creeps up until the leash is tight'
    case 'several': return 'the leash goes tight in more than one situation'
    default: return 'the leash goes tight more often than you would like'
  }
}

/** After "what to do": "…what to do when another dog or person appears" */
export function triggerMoment(answers: LeashAnswers): string {
  switch (answers.trigger) {
    case 'start': return 'in the first minutes of the walk'
    case 'scent': return 'when a scent or a favorite spot calls'
    case 'dog_person': return 'when another dog or person appears'
    case 'motion': return 'when something moves past you'
    case 'destination': return 'on the way to somewhere exciting'
    case 'gradual': return 'when the pace starts to creep up'
    default: return 'when the leash goes tight'
  }
}

/** As a summary value: "When another dog or person appears" */
export function triggerSummary(answers: LeashAnswers): string {
  const phrase = triggerMoment(answers)
  return phrase.charAt(0).toUpperCase() + phrase.slice(1)
}

/** After "fits" / "sized to": "…fits 2 minutes of a walk you already take" */
export function timePhrase(answers: LeashAnswers): string {
  switch (answers.practiceTime) {
    case 'walk_2': return '2 minutes of a walk you already take'
    case 'walk_5': return '5 minutes of one walk'
    case 'two_short': return 'two short sessions a day'
    case 'focused_10': return 'about 10 minutes a day'
    case 'varies': return 'a short session, whatever the day looks like'
    default: return 'the time you have'
  }
}

/** After "set up for": "…set up for your garden, driveway or courtyard" */
export function placePhrase(answers: LeashAnswers): string {
  switch (answers.practicePlace) {
    case 'indoors': return 'practice indoors'
    case 'private_outdoor': return 'your garden, driveway or courtyard'
    case 'quiet_street': return 'a quiet street or path'
    case 'busy_route': return 'a route that is busy from the first step'
    case 'varies': return 'wherever you are that day, with an indoor version'
    default: return ''
  }
}

// ── Admin report ───────────────────────────────────────────────────────────

const shortOptions = (options: QuizOption[]) => options.map((o) => ({ value: o.value, short: o.short }))

export const LEASH_BREAKDOWNS: QuizBreakdownDef[] = [
  { title: 'Main goal', key: 'goal', options: shortOptions(GOAL_OPTIONS) },
  { title: 'Loose leash already works…', key: 'looseWhere', options: shortOptions(LOOSE_WHERE_OPTIONS) },
  { title: 'Leash goes tight when…', key: 'trigger', options: shortOptions(TRIGGER_OPTIONS) },
  { title: 'What they have tried', key: 'tried', options: shortOptions(TRIED_OPTIONS) },
  { title: 'Walk safety', key: 'safety', options: shortOptions(SAFETY_OPTIONS) },
  { title: 'Practice place', key: 'practicePlace', options: shortOptions(PRACTICE_PLACE_OPTIONS) },
  { title: 'Practice time', key: 'practiceTime', options: shortOptions(PRACTICE_TIME_OPTIONS) },
]
