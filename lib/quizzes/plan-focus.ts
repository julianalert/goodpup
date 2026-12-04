// What a focused quiz changes about the plan. The plan itself is the same product
// for every quiz (lib/plan-v2.ts: profile, four weeks, 30 days, toolkit); a focused
// quiz supplies what the owner told us and the rules that follow from it.
// Server-side: read by lib/plan-v2.ts only.

import type { SubmissionRow } from '../supabase'
import { quizIdOf } from './index'
import { leashAnswerLines, leashDailyMinutes, leashFlags, readLeashAnswers, type LeashAnswers } from './leash'

export interface PlanFocus {
  /** Lines of the dog's profile after name, breed and age */
  profileLines: string[]
  /** Minutes of practice a day (may be far below the general quiz's 10-minute floor) */
  dailyTime: number
  /** Most exercises a day */
  maxExercises: number
  /** Design rules added to the blueprint prompt */
  blueprintRules: string
  /** Replaces the blueprint's line on root causes */
  rootCausesRule: string
  /** Replaces the blueprint's line on how many exercises and minutes a day has */
  exercisesRule: string
  /** Added to the prompt that writes each week's exercises */
  weekRules: string
  /** Risks the answers revealed: they switch on the same safety rules the general quiz uses */
  risk: { reactive: boolean; bite: boolean; fear: boolean }
  /** Further safety rules of this quiz's own */
  safetyRules: string[]
  safetyBlockRequired: boolean
}

// ── Leash pulling ──────────────────────────────────────────────────────────

const START_RULES: Record<string, (name: string) => string> = {
  home: (name) =>
    `${name} can already do this at home. Day 1 starts there, in the home, hallway or garden, and makes it reliable (more steps between rewards) before moving one notch out: the doorway, then the first quiet meters outside.`,
  quiet_route: (name) =>
    `${name} can already do this on a quiet stretch of the usual route. Day 1 starts on that stretch. Days 1 to 3 make it reliable there (more steps between rewards, a few easy distractions) before any busier place.`,
  street: (name) =>
    `${name} can already do this on an ordinary street. Keep the foundations to Days 1 and 2 as a check, then spend the program on duration and on the moment the leash goes tight.`,
  until_trigger: (name) =>
    `The skill exists: ${name} walks well until one particular thing appears. Days 1 and 2 confirm the skill, and from Day 3 the program is about that one thing, worked at a distance where ${name} can still respond, with the distance closed gradually.`,
  nowhere: () =>
    `Nowhere works reliably yet, so start from zero in the least distracting place the owner has: teach where rewards happen (beside the owner's leg), then one step, then two. Outdoor practice on a real walk only begins once a Week 1 milestone says the indoor version is solid.`,
  not_tried: (name) =>
    `The owner does not know yet what ${name} can do. Day 1 is a short, guided try in the least distracting place they have, and its "success" and "if stuck" lines tell them how to read what they see. Days 2 and 3 build from the easy end.`,
}

const PLACE_RULES: Record<string, (name: string) => string> = {
  indoors: () =>
    'They practice indoors (home, hallway, stairwell, lobby). Teach every new step there. What happens on real walks is written as "on your next walk, try…" add-ons, never as a session that needs a quiet outdoor place.',
  private_outdoor: () =>
    'They have a private garden, driveway or courtyard: that is the training ground for every new step. The street is where a skill is tried once it is solid there, from Week 2.',
  quiet_street: () =>
    'They have a quiet street or path: use it for most sessions, and say which part of a walk to use (the first quiet stretch, the way home).',
  busy_route: (name) =>
    `Their usual route is busy from the first step, and that is where they practice. Design for it: use the calmest pockets it offers (the first meters outside the door, a doorway or gateway, a gap between parked cars, a quieter time of day), keep distance from whatever is going on, keep repetitions very short and reward heavily. Never send them to a quiet place they told us they do not have. Anything ${name} cannot yet do out there gets its first repetitions just inside the door.`,
  varies: () =>
    'Where they can practice changes from day to day, and they asked for an indoor option. Every exercise set outdoors needs an indoor version (see the exercise rules).',
}

interface TimeRule {
  maxExercises: number
  exercises: string
  week?: string
}

const TIME_RULES: Record<string, TimeRule> = {
  walk_2: {
    maxExercises: 1,
    exercises:
      'exercises: exactly 1 per day, of 2 minutes, done during a walk the owner is already taking. There is no separate training session in this program, ever. Each day names the moment of the walk to use (the first minute outside the door, the stretch to the corner, the way home).',
    week: 'Each exercise is 2 minutes inside a walk the owner is already on: its first step says at which moment of the walk to begin. Keep it to 3 or 4 steps.',
  },
  walk_5: {
    maxExercises: 1,
    exercises:
      'exercises: exactly 1 per day, of 4 or 5 minutes, done as one block during a walk the owner is already taking. Each day names the part of the walk to use.',
    week: 'Each exercise is one block of a few minutes inside a walk the owner is already on: its first step says at which moment of the walk to begin.',
  },
  two_short: {
    maxExercises: 2,
    exercises:
      'exercises: exactly 2 per day, two separate short sessions of 3 to 5 minutes each, meant for different times of the day (10 minutes a day at most). The second one is not a repeat of the first: it takes the same skill somewhere slightly different.',
    week: 'The two exercises of a day are done at different times of the day: the first step of the second one says so.',
  },
  focused_10: {
    maxExercises: 2,
    exercises: 'exercises: 1 or 2 per day, 8 to 10 minutes in total. Never more than 10.',
  },
  varies: {
    maxExercises: 1,
    exercises:
      'exercises: exactly 1 per day, of about 5 minutes. The owner\'s days are unpredictable and they asked for a short version every day, so each exercise must still be worth doing when cut down to 2 minutes.',
    week: 'The owner asked for a short version each day. End each exercise with one extra step that begins "Short on time today:" and gives the 2-minute version (which steps to do, how many repetitions).',
  },
}

function leashFocus(row: SubmissionRow, name: string): PlanFocus {
  const answers: LeashAnswers = readLeashAnswers(row.quiz_answers)
  const flags = leashFlags(answers)
  const time = TIME_RULES[answers.practiceTime] ?? TIME_RULES.walk_5
  const dailyTime = leashDailyMinutes(answers) ?? 5

  const answerLines = leashAnswerLines(answers)
  const profileLines = [
    'What the owner wants solved: pulling on the leash. This whole program is about walks.',
    ...(answerLines.length > 0 ? answerLines : ['The owner gave no further detail about the walks.']),
    `Training time available: ${dailyTime} minutes a day`,
    'Not asked, so do not assume any of them: the home, the owner\'s experience with dogs, earlier training.',
  ]

  const start = (START_RULES[answers.looseWhere] ?? START_RULES.not_tried)(name)
  const place = PLACE_RULES[answers.practicePlace]?.(name)
  const hasTried = Boolean(answers.tried) && answers.tried !== 'none'

  const blueprintRules = [
    `This is a walking program. Every day works on walking with a loose leash, or on a skill that directly feeds it: attention on the owner outdoors, a reward position beside the owner, leaving a distraction, a calm start to the walk, a calm stop. Nothing else goes in it.`,
    `Where it starts. ${start}`,
    ...(place ? [`Where practice happens. ${place}`] : []),
    `Where it goes. The profile headline and the Week 4 milestones are about what the owner asked to make easier, in terms they could check on an ordinary walk. Each earlier week has one milestone that is a visible step toward it.`,
    `The moment the leash goes tight. The owner told us what usually happens just before. From Week 2 at the latest, that moment gets its own exercises, starting at a version ${name} can win and getting closer to the real thing. The toolkit's emergencies include it.`,
    hasTried
      ? `What they already do. Never present it as a new idea. Where part of it works (see how ${name} responds), build on that part and say so. Where it does not, the program replaces it with something that shows ${name} what earns the walk moving forward, not only what stops it.`
      : `They have no method yet, so the first week gives them one simple rule for what to do every time the leash goes tight, and the same rule is used for all 30 days.`,
    `How it adjusts. The owner should never be stuck on a day: each exercise says what ready-for-more looks like and gives an easier version to drop back to. Days 7, 14 and 21 are for looking at what worked and going back over whatever did not.`,
    `Equipment. Reward-based only. A well-fitted harness (front-clip where pulling is strong) and a fixed-length leash of about 2 meters. No retractable leash during this program.`,
  ].map((rule) => `- ${rule}`).join('\n')

  const rootCausesRule = [
    'rootCauses: two or three entries. problem is a short label (2–5 words); explanation is 3–5 sentences.',
    `The first explains why the leash goes tight in the moment the owner described: what ${name} gets out of it, and what breed and age add.`,
    hasTried
      ? `The second explains, kindly and concretely, why what they have tried has not stuck with ${name}, and what this program does differently.`
      : `The second explains what ${name} has been learning on walks so far, without anyone meaning to teach it.`,
    'A third only if breed or age adds something the first two do not cover.',
  ].join(' ')

  const weekRules = [
    'This is a walking program. Every exercise says where to do it, how to hold the leash (which hand, how much slack) and exactly where the reward is delivered: beside the owner\'s leg, never out in front.',
    `"success" is what ready-for-more looks like today; "ifStuck" gives the easier version to drop back to and when to try the harder one again.`,
    ...(time.week ? [time.week] : []),
    ...(answers.practicePlace === 'varies'
      ? ['Every exercise set outdoors ends with one extra step that begins "Indoors instead:" and gives the indoor version.']
      : []),
  ].map((rule) => `- ${rule}`).join('\n')

  const safetyRules: string[] = []
  if (flags.lunges) {
    safetyRules.push(
      `The owner struggles to get away when ${name} barks or lunges. Teach an emergency exit (a cheerful U-turn on a cue, with a treat scatter as a backup) in Week 1, in the calmest place the owner has (just inside the door counts), before any work near whatever sets ${name} off. Choosing routes and times that keep distance is part of the program, and is written into it.`,
    )
  }
  if (flags.bolts) {
    safetyRules.push(
      `${name} freezes, tries to bolt, or slips out of equipment. Day 1 includes checking the fit of a harness ${name} cannot back out of, with the leash also attached to the collar as a backup. Freezing is information, not stubbornness: never tell the owner to pull, drag or lure ${name} forward through it. Give distance and time, and write what to do in that moment into the toolkit.`,
    )
  }
  if (flags.pulledOver) {
    safetyRules.push(
      `The owner has been pulled over, dragged or has lost hold of the leash: their own safety comes first. Week 1 happens only in low-distraction places. Include how to hold the leash (loop over the thumb, hand closed around it, both hands, arms close to the body), recommend a front-clip harness, and never ask for one-handed handling or a busy place before a milestone about calm starts has been met.`,
    )
  }
  if (flags.bitten) {
    safetyRules.push(
      `${name} has snapped at or bitten a person or another dog on a walk. The safety section says plainly that a certified behavior consultant or veterinary behaviorist should assess ${name}, and that this program covers leash skills and keeping everyone safe, not treatment of aggression.`,
    )
  }
  if (flags.suddenChange) {
    safetyRules.push(
      `${name} has suddenly started walking differently or seems uncomfortable. That is a matter for the vet before it is one for training: the safety section's vet paragraph asks the owner to book a check before starting, and Week 1 holds nothing physically demanding.`,
    )
  }

  return {
    profileLines,
    dailyTime,
    maxExercises: time.maxExercises,
    blueprintRules,
    rootCausesRule,
    exercisesRule: time.exercises,
    weekRules,
    risk: { reactive: flags.lunges, bite: flags.bitten, fear: flags.bolts },
    safetyRules,
    safetyBlockRequired: flags.lunges || flags.bolts || flags.pulledOver || flags.bitten || flags.suddenChange,
  }
}

// ── Entry point ────────────────────────────────────────────────────────────

/**
 * What this row's quiz adds to its plan; null for the general quiz, and for a
 * focused row whose answers were never stored (the general plan then covers it).
 */
export function planFocus(row: SubmissionRow, name: string): PlanFocus | null {
  if (quizIdOf(row) === 'leash' && row.quiz_answers && typeof row.quiz_answers === 'object') {
    return leashFocus(row, name)
  }
  return null
}
