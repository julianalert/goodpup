// The focused quizzes as their page needs them (app/start/[quiz]): intro, screens,
// and what their answers put on the database row. Safe to import from client and
// server code.

import { QUIZZES, type QuizId } from './index'
import {
  LEASH_QUESTION_STEPS,
  LEASH_SCREENS,
  cleanLeashAnswers,
  goalSummary,
  leashAnswerLines,
  leashDailyMinutes,
  readLeashAnswers,
  startSummary,
  timePhrase,
} from './leash'
import type { QuizAnswers, QuizScreen } from './types'

export type FocusQuizId = Exclude<QuizId, 'general'>

export interface FocusQuiz {
  id: FocusQuizId
  /** The page is /start/<slug> */
  slug: string
  /** Browser tab title */
  pageTitle: string
  hero: {
    /** The h1 is `lead` followed by `emphasis` in italics */
    lead: string
    emphasis: string
    sub: string
    trust: string[]
  }
  /** Pill in the header */
  badge: string
  screens: QuizScreen[]
  /** How many funnel steps are questions: "Question n of …" */
  questionSteps: number
  /** Line under "Who is this plan for?" */
  dogSub: string
  /** Keeps only answers the quiz could have produced */
  cleanAnswers: (value: unknown) => QuizAnswers
  /** Columns of the row that are worked out from the answers */
  rowFields: (answers: QuizAnswers) => { problems: string[]; daily_time: number | null; problem_context: string | null }
  /** What the plan will be built on, shown above the email field */
  summary: (answers: QuizAnswers, dogName: string) => { key: string; value: string }[]
}

export const FOCUS_QUIZZES: Record<FocusQuizId, FocusQuiz> = {
  leash: {
    id: 'leash',
    slug: 'leash-pulling',
    pageTitle: 'Make walks with your dog easier in 30 days',
    hero: {
      lead: 'Make walks with your dog',
      emphasis: 'easier in 30 days.',
      sub: 'Tell us what happens when your dog pulls. Get a plan built around your walks, with short daily exercises that adjust as you go.',
      trust: ['Built around your walks', 'Short daily exercises', 'Adjusts as you go'],
    },
    badge: 'Takes 2 minutes',
    screens: LEASH_SCREENS,
    questionSteps: LEASH_QUESTION_STEPS,
    dogSub: 'Breed and age change which exercises we choose, and how fast the plan moves.',
    cleanAnswers: cleanLeashAnswers,
    rowFields: (raw) => {
      const answers = readLeashAnswers(raw)
      const lines = leashAnswerLines(answers)
      return {
        problems: ['leash_pulling'],
        daily_time: leashDailyMinutes(answers),
        problem_context: lines.length > 0 ? lines.join('\n') : null,
      }
    },
    summary: (raw, dogName) => {
      const answers = readLeashAnswers(raw)
      const practice = timePhrase(answers)
      return [
        { key: 'Goal', value: goalSummary(answers, dogName) },
        { key: 'Starting point', value: startSummary(answers, dogName) },
        { key: 'Daily practice', value: practice.charAt(0).toUpperCase() + practice.slice(1) },
      ]
    },
  },
}

export const FOCUS_QUIZ_IDS = Object.keys(FOCUS_QUIZZES) as FocusQuizId[]

export const isFocusQuizId = (value: unknown): value is FocusQuizId =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(FOCUS_QUIZZES, value)

export function focusQuizBySlug(slug: string): FocusQuiz | null {
  return FOCUS_QUIZ_IDS.map((id) => FOCUS_QUIZZES[id]).find((quiz) => quiz.slug === slug) ?? null
}

/** Funnel steps of a focused quiz: its questions, the dog's details, then the email */
export function focusSteps(id: FocusQuizId): { dog: number; email: number } {
  const dog = QUIZZES[id].steps.length
  return { dog, email: dog + 1 }
}
