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
import {
  PUPPY_QUESTION_STEPS,
  PUPPY_SCREENS,
  agePhrase,
  alsoSummary,
  cleanPuppyAnswers,
  hardestSummary,
  puppyAgeBracket,
  puppyAnswerLines,
  puppyDailyMinutes,
  puppyProblems,
  readPuppyAnswers,
  timePhrase as puppyTimePhrase,
} from './puppy'
import type { QuizAnswers, QuizScreen } from './types'

export type FocusQuizId = Exclude<QuizId, 'general'>

export interface FocusQuiz {
  id: FocusQuizId
  /** The page is /start/<slug> */
  slug: string
  /** Browser tab title */
  pageTitle: string
  hero: {
    title: string
    sub: string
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
  /**
   * Set when the quiz asks the dog's age itself: the age bracket (submissions.dog_age)
   * its answers give, or null before that question is answered. The dog's-details
   * screen then asks for name and breed only.
   */
  dogAge?: (answers: QuizAnswers) => string | null
  /** Columns of the row that are worked out from the answers */
  rowFields: (answers: QuizAnswers) => {
    problems: string[]
    daily_time: number | null
    problem_context: string | null
    /** Only from a quiz with `dogAge`, once the age is known */
    dog_age?: string
  }
  /** What the plan will be built on, shown above the email field */
  summary: (answers: QuizAnswers, dogName: string) => { key: string; value: string }[]
}

export const FOCUS_QUIZZES: Record<FocusQuizId, FocusQuiz> = {
  leash: {
    id: 'leash',
    slug: 'leash-pulling',
    pageTitle: 'Make walks with your dog easier in 30 days',
    hero: {
      title: 'Make walks with your dog easier in 30 days.',
      sub: 'Tell us what happens when your dog pulls. Get a plan built around your walks, with short daily exercises that adjust as you go.',
    },
    badge: 'Takes 2 minutes',
    screens: LEASH_SCREENS,
    questionSteps: LEASH_QUESTION_STEPS,
    dogSub: 'Breed and age shape the exercises.',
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
  puppy: {
    id: 'puppy',
    slug: 'puppy-training',
    pageTitle: 'Get your puppy off to a great start in 30 days',
    hero: {
      title: 'What’s the hardest part of life with your puppy right now?',
      sub: 'Tell us what life with your puppy is like. Get a plan built around your days, with short daily exercises that adjust as you go.',
    },
    badge: 'Takes 2 minutes',
    screens: PUPPY_SCREENS,
    questionSteps: PUPPY_QUESTION_STEPS,
    dogSub: 'Breed shapes the exercises.',
    cleanAnswers: cleanPuppyAnswers,
    dogAge: (raw) => puppyAgeBracket(readPuppyAnswers(raw)),
    rowFields: (raw) => {
      const answers = readPuppyAnswers(raw)
      const lines = puppyAnswerLines(answers)
      const age = puppyAgeBracket(answers)
      return {
        problems: puppyProblems(answers),
        daily_time: puppyDailyMinutes(answers),
        problem_context: lines.length > 0 ? lines.join('\n') : null,
        ...(age ? { dog_age: age } : {}),
      }
    },
    summary: (raw) => {
      const answers = readPuppyAnswers(raw)
      const also = alsoSummary(answers)
      const practice = puppyTimePhrase(answers)
      return [
        ...(agePhrase(answers) ? [{ key: 'Age', value: agePhrase(answers).charAt(0).toUpperCase() + agePhrase(answers).slice(1) }] : []),
        { key: 'First', value: hardestSummary(answers) },
        ...(also ? [{ key: 'Then', value: also }] : []),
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
