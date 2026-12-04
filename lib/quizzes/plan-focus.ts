// What a focused quiz changes about the plan. The plan itself is the same product
// for every quiz (lib/plan-v2.ts: profile, four weeks, 30 days, toolkit); a focused
// quiz supplies what the owner told us and the rules that follow from it.
// Server-side: read by lib/plan-v2.ts only.

import type { SubmissionRow } from '../supabase'
import { quizIdOf } from './index'
import { leashAnswerLines, leashDailyMinutes, leashFlags, readLeashAnswers, type LeashAnswers } from './leash'
import {
  HARDEST_FOLLOW_UPS,
  puppyAlso,
  puppyAnswerLines,
  puppyDailyMinutes,
  puppyFlags,
  readPuppyAnswers,
  type PuppyAnswers,
} from './puppy'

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

// ── Puppy ──────────────────────────────────────────────────────────────────

const PUPPY_AGE_RULES: Record<string, (name: string) => string> = {
  under_10w: (name) =>
    `${name} is under 10 weeks old: a baby. Awake time is short and sleep is 18 to 20 hours a day, so the routine protects naps and every exercise is 1 or 2 minutes. There is no bladder control at night yet: potty trips are every 30 to 45 minutes when awake, after every sleep, meal and play, and at least once in the night. Nothing in Week 1 asks for holding still, for duration, or for being alone longer than a minute or two.`,
  w10_16: (name) =>
    `${name} is 10 to 16 weeks old: the socialization window is still open and closes at around 14 to 16 weeks. Every week includes short, calm first meetings with the world (kinds of people, surfaces, sounds, being handled, the car, the vet's table), at ${name}'s own pace, paired with food, never forced. Potty trips about every hour when awake. Vaccinations may not be complete: say once, in the safety section, that the vet decides where ${name} may walk, and write every outing so that it works either way (carried, from the car, a clean private garden, known vaccinated dogs).`,
  m4_6: (name) =>
    `${name} is 4 to 6 months old: teething. Chewing peaks and biting can flare up again, so things ${name} is allowed to chew are part of the daily routine. Bladder control is coming (roughly one hour per month of age by day), so the potty schedule can stretch. The socialization window has closed: new things are still introduced, but slowly, from a distance, with food.`,
  m6_12: (name) =>
    `${name} is 6 to 12 months old: adolescence is starting. Skills that worked can fall apart for a while. That is normal: say so, keep the rules the same and lower the difficulty rather than repeat a cue. There is more energy and more interest in the world, so impulse control and settling are part of every week.`,
  over_12: (name) =>
    `${name} is over a year old: a young dog rather than a puppy. Keep the shape of a puppy program (a routine, short sessions, management) but pitch difficulty and duration for an adolescent.`,
}

/** How each thing an owner can ask for is trained in this program */
const PUPPY_STRUGGLE_RULES: Record<string, { name: string; rule: string }> = {
  potty: {
    name: 'potty training',
    rule: 'Potty training is a schedule, never a punishment: out after every sleep, meal and play and at fixed intervals for the age, to the same spot, on leash, with the reward given outside within two seconds of finishing. Indoors the puppy is supervised or confined, never loose and unwatched, until a milestone says otherwise. Accidents are cleaned with an enzyme cleaner and never punished, pointed at or scolded. The owner keeps a simple count of accidents so each weekly check has a number.',
  },
  biting: {
    name: 'biting and nipping',
    rule: 'Biting is normal at this age and peaks when the puppy is overtired or overexcited, so enforced naps are the first tool. Then: a toy within reach for every interaction, play that pauses calmly for a few seconds when teeth touch skin, and calm behavior rewarded. No yelping as a method, no holding the muzzle shut, no "alpha" handling, no spraying or tapping.',
  },
  sleep: {
    name: 'nights and the crate',
    rule: 'The crate or bed starts next to the owner\'s bed and moves away in steps. Daytime crate games make it a good place before it is used for sleep. Night potty trips are quiet and boring. Crying is answered by checking what is needed (a potty trip, people too far away), not ignored for hours and never punished. No exercise shuts the puppy in to "cry it out".',
  },
  alone: {
    name: 'being left alone',
    rule: 'Alone time is built in seconds, then minutes, at a level where the puppy stays calm, starting with the owner in the same room behind a gate. Leaving and coming back are boring. A food toy goes with every absence. The program never asks for an absence longer than the last one the puppy handled calmly, and says what to do on days the owner has to be gone longer than that.',
  },
  jumping: {
    name: 'jumping up',
    rule: 'Four paws on the floor is what gets attention; jumping gets nothing, and nobody pushes or knees the puppy. Greetings are practiced with the family first, then with a helper, with a leash or a gate so the jump cannot be rehearsed. Everyone in the house does the same thing.',
  },
  basics: {
    name: 'listening (name, sit, come)',
    rule: 'Name, a marker word, a hand target, sit, coming when called indoors, and settling on a mat: each taught in the quietest room first, and only then taken to the garden and the street. One cue, said once.',
  },
  fear: {
    name: 'nerves around new things',
    rule: 'The puppy chooses the distance. New things appear far away and small, paired with food, and the session ends while the puppy is still relaxed. The puppy is never carried up to, held near or lured toward something it is backing away from. Progress is the distance shrinking, never the puppy being made to "get over it".',
  },
}

const PUPPY_DAY_PLACE_RULES: Record<string, (name: string) => string> = {
  crate: () => 'They use a crate: it is the rest and management tool of this program. Include crate games so it stays a place the puppy chooses.',
  pen: () => 'They use a pen or a gated room: that is the safe zone for rest, chewing and time out of reach, and the program uses it by name.',
  free: (name) =>
    `${name} is loose in the house when no one is watching, which is where accidents, chewing and bad habits get rehearsed. Week 1 sets up one puppy-proof zone (a pen, a gated room or a crate) and says why in a sentence, without lecturing.`,
  never_alone: (name) =>
    `Someone is always with ${name}. That is good supervision, but ${name} has never practiced being alone: include very short, easy alone-time from Week 1 even though they did not ask for it.`,
}

/** For a puppy under 6 months */
const PUPPY_ALONE_RULES: Record<string, string> = {
  h1_3: 'The puppy is alone for 1 to 3 hours on a normal day: the routine puts a potty trip and some play before that stretch, and a food toy into it.',
  h4_6: 'The puppy is alone for 4 to 6 hours on a normal day, which is longer than a young puppy can hold or cope with. Say so plainly and kindly in Week 1 and give the realistic options: someone coming in at midday, a pen with a potty area instead of a closed crate, a neighbor or a walker. Never write a day that depends on the owner being home at midday.',
  h6_plus: 'The puppy is alone for more than 6 hours on a normal day, which is far longer than a young puppy can hold or cope with. Say so plainly and kindly in Week 1 and give the realistic options: someone coming in at midday, a pen with a potty area instead of a closed crate, a neighbor, a walker or daycare. Never write a day that depends on the owner being home during working hours: every exercise belongs to the morning, the evening or the weekend.',
}

/** From 6 months, when a few hours alone are within reach */
const OLDER_PUPPY_ALONE_RULES: Record<string, string> = {
  h1_3: 'The puppy is alone for 1 to 3 hours on a normal day: the routine puts a potty trip and some play before that stretch, and a food toy into it.',
  h4_6: 'The puppy is alone for 4 to 6 hours on a normal day. That is within reach at this age if it is built up to: the routine puts a potty trip, exercise and a little training before that stretch and a food toy into it. Never write a day that depends on the owner being home at midday.',
  h6_plus: 'The puppy is alone for more than 6 hours on a normal day, which is a long stretch even at this age. Say so plainly and kindly in Week 1 and give the realistic options (someone coming in at midday, a neighbor, a walker or daycare). Never write a day that depends on the owner being home during working hours: every exercise belongs to the morning, the evening or the weekend.',
}

const PUPPY_TIME_RULES: Record<string, TimeRule> = {
  m5: {
    maxExercises: 2,
    exercises: 'exercises: 1 or 2 per day, 5 minutes in total, each one 2 or 3 minutes. Never one long session.',
  },
  m10: {
    maxExercises: 3,
    exercises: 'exercises: 2 or 3 per day, 10 minutes in total, each one 2 to 4 minutes, meant for different moments of the day.',
    week: 'The exercises of a day belong to different moments of the day: the first step of each says which.',
  },
  m15: {
    maxExercises: 3,
    exercises: 'exercises: 3 per day, 12 to 15 minutes in total, none longer than 5 minutes, meant for different moments of the day.',
    week: 'The exercises of a day belong to different moments of the day: the first step of each says which.',
  },
  bursts: {
    maxExercises: 3,
    exercises: 'exercises: exactly 3 per day of 2 minutes each, each tied to a moment that already happens (after a nap, before a meal, during play). There is no sit-down training session in this program, ever.',
    week: 'Each exercise is 2 minutes inside a moment of the day that already happens: its first step names that moment.',
  },
  varies: {
    maxExercises: 2,
    exercises: 'exercises: 1 or 2 per day, about 5 minutes in total. The owner\'s days are unpredictable and they asked for a short version every day, so each exercise must still be worth doing when cut down to 1 minute.',
    week: 'The owner asked for a short version each day. End each exercise with one extra step that begins "Short on time today:" and gives the 1-minute version (which steps to do, how many repetitions).',
  },
}

function puppyFocus(row: SubmissionRow, name: string): PlanFocus {
  const answers: PuppyAnswers = readPuppyAnswers(row.quiz_answers)
  const flags = puppyFlags(answers)
  const time = PUPPY_TIME_RULES[answers.time] ?? PUPPY_TIME_RULES.m5
  const dailyTime = puppyDailyMinutes(answers) ?? 5

  const answerLines = puppyAnswerLines(answers)
  const profileLines = [
    'What the owner wants: a puppy program. This whole program is about the first months of living with a puppy.',
    ...(answerLines.length > 0 ? answerLines : ['The owner gave no further detail.']),
    `Training time available: ${dailyTime} minutes a day`,
    'Not asked, so do not assume any of them: whether there is a garden, the owner\'s experience with dogs, earlier training.',
  ]

  const hardest = PUPPY_STRUGGLE_RULES[answers.hardest]
  const also = puppyAlso(answers).map((value) => PUPPY_STRUGGLE_RULES[value]).filter(Boolean)
  const detailAsked = HARDEST_FOLLOW_UPS[answers.hardest]?.title
  const ageRule = PUPPY_AGE_RULES[answers.age]?.(name)
  const placeRule = PUPPY_DAY_PLACE_RULES[answers.dayPlace]?.(name)
  const olderPuppy = answers.age === 'm6_12' || answers.age === 'over_12'
  const aloneRule = (olderPuppy ? OLDER_PUPPY_ALONE_RULES : PUPPY_ALONE_RULES)[answers.aloneHours]

  const first = hardest
    ? `What comes first: ${hardest.name}. ${hardest.rule} It has work from Day 1, an exercise on most days of Weeks 1 and 2, and one milestone in every week.${
        detailAsked && answers.hardestDetail
          ? ` The owner's answer to "${detailAsked}" decides where its exercises start and which situation they are set in.`
          : ''
      }`
    : `What comes first: getting started. The owner named no problem yet. Week 1 is the routine and the house rules (where ${name} sleeps, eats, goes potty and rests) plus name and marker; skills come in from the second half of Week 1.`

  const blueprintRules = [
    `This is a puppy program. It is built around the puppy's day, not only around training sessions. Day 1's focus text sets out a daily routine for this age in plain words (when to sleep, go out, eat, play, train and rest alone), the toolkit's house rules repeat its fixed points, and each exercise hangs off a moment of that routine.`,
    ...(ageRule ? [`Age. ${ageRule}`] : []),
    first,
    ...also.map((item) => `Also asked for: ${item.name}. ${item.rule} It has work in every week, days of its own from Week 2 at the latest, and at least one milestone.`),
    `Foundations. Whatever was asked, the program also lays, lightly, what every puppy needs: name and marker, a hand target or sit, settling on a mat, being handled (paws, ears, mouth, collar), and a few calm minutes alone. One short exercise at a time, never crowding out what the owner asked for.`,
    ...(placeRule ? [`Where the puppy is kept. ${placeRule}`] : []),
    ...(aloneRule ? [`Time alone. ${aloneRule}`] : []),
    ...(flags.youngKids
      ? [`Children under 6 live with ${name}. An adult is present for every moment a child and the puppy share, and the safety section and the house rules both say so. Children do not carry, hug, chase or wake the puppy. Give them one safe job (scattering treats, calling the puppy back and forth between two adults).`]
      : []),
    ...(flags.kids
      ? [`Children of 6 or older live with ${name}. Give them a real, supervised part in the training (one named game a week), and write the house rules so a child can follow them.`]
      : []),
    ...(flags.otherDog
      ? [`Another dog lives there. The puppy trains alone, away from the other dog, and spends time away from it every day so that it bonds with people too. Meals and chews are given apart.`]
      : []),
    ...(flags.cat
      ? [`A cat lives there. The cat always has an escape route and a puppy-free zone, and chasing is prevented with a gate or a leash indoors, never corrected after the fact.`]
      : []),
    `How it adjusts. Puppies have bad days: each exercise says what ready-for-more looks like and gives an easier version to drop back to. Days 7, 14 and 21 are for looking at what worked and going back over whatever did not.`,
    `Method and equipment. Reward-based only. Nothing in this program punishes an accident, a bite or a cry: no scolding, no nose-rubbing, no scruffing, no pinning. The kit is ordinary: a flat collar or harness, a light leash, soft pea-sized treats, things to chew, a food toy, an enzyme cleaner, and a crate, a pen or a baby gate.`,
  ].map((rule) => `- ${rule}`).join('\n')

  const rootCausesRule = [
    'rootCauses: two or three entries. problem is a short label (2–5 words); explanation is 3–5 sentences.',
    hardest
      ? `The first explains why ${hardest.name} is what it is at this age, in a puppy of this breed: what is normal development, and what ${name} gets out of it.`
      : `The first explains what a puppy of this age and breed needs from a day, and what goes wrong when it does not get it.`,
    `The second explains, kindly and concretely, what in an ordinary day keeps it going (sleep, supervision, timing, mixed messages), and what this program changes.`,
    'A third only if something else they asked for needs an explanation of its own.',
  ].join(' ')

  const weekRules = [
    'This is a puppy program. Every exercise is 1 to 3 minutes of actual work, says at which moment of the day to do it (after a nap, before a meal, when the puppy is calm, never when overtired), and ends on a success.',
    `"success" is what ready-for-more looks like today; "ifStuck" gives the easier version to drop back to and when to try the harder one again.`,
    ...(time.week ? [time.week] : []),
    ...(flags.youngKids || flags.kids
      ? ['Where a step can safely be done by a child with an adult next to them, say so in that step. Where it cannot, do not mention children.']
      : []),
  ].map((rule) => `- ${rule}`).join('\n')

  const safetyRules: string[] = []
  if ([answers.hardest, ...puppyAlso(answers)].includes('biting') && !flags.hardBite) {
    safetyRules.push(
      `The biting the owner describes is puppy mouthing: treat it as normal development. In the first week, in a place the owner will read it, name the signs that are NOT normal mouthing and need a professional (a stiff body, a hard stare, growling over food or objects, bites with no play in them).`,
    )
  }
  if (flags.guarding) {
    safetyRules.push(
      `${name} growls or snaps over food or toys. Never take things by force, never put a hand in the bowl, never punish the growl. Teach a trade from Week 1, feed ${name} in peace, and keep children away from ${name} whenever there is food or a chew. The safety section says a certified behavior consultant should look at this${flags.youngKids || flags.kids ? ', soon, because children live in the home' : ''}.`,
    )
  }
  if (flags.handling) {
    safetyRules.push(
      `${name} growls when picked up or handled. A vet check for pain comes first, and the safety section says so. Handling is rebuilt in tiny steps with food and with ${name} free to move away, and nobody picks ${name} up against their will, children least of all.`,
    )
  }
  if (flags.hardBite) {
    safetyRules.push(
      `${name} has bitten hard enough to break skin outside of play. The safety section says plainly that a certified behavior consultant or veterinary behaviorist should assess ${name} now, and that this program covers routine, management and foundations, not treatment of aggression. It names the difference between that and ordinary puppy mouthing.`,
    )
  }
  if (flags.veryFearful) {
    safetyRules.push(
      `${name} hides, shakes or freezes often. Everything new is optional for ${name}: distance, food, and the freedom to leave. Nothing is pushed through. If it is not easing within two weeks, the safety section points to the vet and to a behavior professional.`,
    )
  }
  if (flags.tummy) {
    safetyRules.push(
      `${name} has diarrhea or strains to pee. That is a matter for the vet before it is one for training: the safety section's vet paragraph asks for a check before starting, and accidents are not treated as a training failure until the vet has cleared it.`,
    )
  }
  if (flags.youngKids) {
    safetyRules.push(
      `Children under 6 live with ${name}: no exercise, on any day, leaves a young child alone with the puppy or asks a young child to handle, hold or restrain the puppy.`,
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
    // Only a real bite and a very fearful puppy switch on the general "keep distance
    // from what the dog reacts to" rules. Guarding and handling have rules of their own
    // above: the general ones would keep a puppy away from the family it lives with.
    // Nothing here asks for muzzle work in a puppy, hence bite: false.
    risk: { reactive: flags.hardBite, bite: false, fear: flags.veryFearful },
    safetyRules,
    safetyBlockRequired: flags.guarding || flags.handling || flags.hardBite || flags.veryFearful || flags.tummy || flags.youngKids,
  }
}

// ── Entry point ────────────────────────────────────────────────────────────

/**
 * What this row's quiz adds to its plan; null for the general quiz, and for a
 * focused row whose answers were never stored (the general plan then covers it).
 */
export function planFocus(row: SubmissionRow, name: string): PlanFocus | null {
  if (!row.quiz_answers || typeof row.quiz_answers !== 'object') return null
  switch (quizIdOf(row)) {
    case 'leash': return leashFocus(row, name)
    case 'puppy': return puppyFocus(row, name)
    default: return null
  }
}
