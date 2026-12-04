// Every quiz the site runs. The general one (/start) asks about any problem; a
// focused quiz takes on a single problem with its own questions. They all end the
// same way: a row in `submissions`, the order page, then the plan.
// Safe to import from client and server code: data and small pure helpers only.
//
// Adding a focused quiz:
//   1. add its id to QuizId and an entry to QUIZZES below
//   2. write its questions in lib/quizzes/<id>.ts (see leash.ts) and register them
//      in FOCUS_QUIZZES (lib/quizzes/focus.ts) — the page at /start/<slug> then exists
//   3. tell the plan what to do with its answers in lib/quizzes/plan-focus.ts
//   4. give it its abandoned-cart emails (see leash-emails.ts and the cron route)
// Storage, checkout, plan generation, the training space, reminders, add-ons and
// the admin report are shared by every quiz.

import { LEASH_BREAKDOWNS } from './leash'
import { PUPPY_BREAKDOWNS } from './puppy'
import type { QuizBreakdownDef } from './types'

export type QuizId = 'general' | 'leash' | 'puppy'

export interface QuizInfo {
  id: QuizId
  /** Name in the admin report */
  label: string
  /** The same in a word or two, for table cells */
  short: string
  /** Where the quiz lives */
  path: string
  /**
   * The steps before the email step, in order: submitting step n sets the row's
   * current_step to n. The email step comes right after the last one.
   */
  steps: string[]
  /** The product, as named on the order page and at checkout: "Max's 30-Day …" */
  planName: string
  /** The line the list price sits on, on the order page */
  orderLine: string
  /** What is in it, as Stripe's page says after "Built for Max, your Labrador:" */
  checkoutContents: string
  /** The six moments the success page shows while the plan is written */
  generationSteps: string[]
  /** Answer distributions of its own in the admin report (quiz_answers keys) */
  breakdowns: QuizBreakdownDef[]
}

export const QUIZZES: Record<QuizId, QuizInfo> = {
  general: {
    id: 'general',
    label: 'General quiz',
    short: 'General',
    path: '/start',
    steps: ['About the dog', 'Problems', 'Situation', 'Time & history'],
    planName: '30-Day Training Plan',
    orderLine: '30-day personalized plan',
    checkoutContents: 'temperament profile, 30 daily sessions with step-by-step exercises, progress tracking and a toolkit for the hard moments',
    generationSteps: [
      'Analysing breed profile & temperament',
      'Identifying root causes of issues',
      'Building week-by-week program',
      'Writing daily exercises & schedules',
      'Compiling mistakes to avoid',
      'Sending to your inbox ✓',
    ],
    breakdowns: [],
  },
  leash: {
    id: 'leash',
    label: 'Leash pulling quiz',
    short: 'Leash pulling',
    path: '/start/leash-pulling',
    steps: ['Goal', 'Loose-leash level', 'Trigger', 'What they tried', 'Walk safety', 'Practice place', 'Practice time', 'About the dog'],
    planName: '30-Day Walking Plan',
    orderLine: '30-day personalized walking plan',
    checkoutContents: 'why the leash goes tight, 30 short daily sessions with step-by-step exercises, progress tracking and a toolkit for the hard moments on a walk',
    generationSteps: [
      'Reading what happens on your walks',
      'Working out why the leash goes tight',
      'Choosing the starting exercise',
      'Writing 30 short daily sessions',
      'Preparing the toolkit for hard moments',
      'Sending to your inbox ✓',
    ],
    breakdowns: LEASH_BREAKDOWNS,
  },
  puppy: {
    id: 'puppy',
    label: 'Puppy quiz',
    short: 'Puppy',
    path: '/start/puppy-training',
    steps: ['Age', 'Hardest thing', 'Anything else', 'When unwatched', 'Alone time', 'Household', 'Safety', 'Practice time', 'About the dog'],
    planName: '30-Day Puppy Plan',
    orderLine: '30-day personalized puppy plan',
    checkoutContents: 'a daily routine for your puppy’s age, 30 days of short sessions with step-by-step exercises, progress tracking and a toolkit for the hard moments',
    generationSteps: [
      'Reading what your days look like',
      'Working out what is normal at this age',
      'Building your puppy’s daily routine',
      'Writing 30 days of short sessions',
      'Preparing the toolkit for hard moments',
      'Sending to your inbox ✓',
    ],
    breakdowns: PUPPY_BREAKDOWNS,
  },
}

export const QUIZ_IDS = Object.keys(QUIZZES) as QuizId[]

export const isQuizId = (value: unknown): value is QuizId =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(QUIZZES, value)

/** The quiz a row comes from. Rows from before there was more than one are general. */
export function quizIdOf(row: { quiz?: string | null } | null | undefined): QuizId {
  return isQuizId(row?.quiz) ? row.quiz : 'general'
}

/** current_step of a row whose email step has been submitted */
export const emailStepOf = (quiz: QuizId): number => QUIZZES[quiz].steps.length + 1
