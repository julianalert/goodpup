// What a focused quiz (one problem, one question per screen) is made of.
// Safe to import from client and server code: types only.

/** Answers as the quiz holds them and as they are stored in submissions.quiz_answers */
export type QuizAnswers = Record<string, string | string[]>

export interface QuizOption {
  value: string
  /** The answer as the owner reads it: a few words */
  label: string
  /** The same answer spelled out, for whoever writes the plan. Defaults to the label. */
  full?: string
  /** Short form for the admin report and summaries */
  short: string
  /** Multi-select only: picking it clears the others, and picking another clears it */
  exclusive?: boolean
  /** Single-select only: picking it asks for a few words, stored under this answer key */
  textKey?: string
  textPlaceholder?: string
}

/** A line shown under the options once an answer calls for it */
export interface QuizNote {
  /** 'care' = something the owner should act on (a vet, a professional) */
  tone: 'info' | 'care'
  text: string
}

export interface QuizScreen {
  /** Answer key */
  key: string
  /** Funnel step this screen belongs to. A follow-up shares its question's step. */
  step: number
  kind: 'single' | 'multi' | 'text'
  title: (answers: QuizAnswers) => string
  sub?: string
  options?: (answers: QuizAnswers) => QuizOption[]
  /** Left out when false (a follow-up that doesn't apply) */
  showIf?: (answers: QuizAnswers) => boolean
  /** Answers that stop making sense when this one changes */
  clears?: string[]
  /** Multi-select only: the most answers that can be picked (an exclusive one aside) */
  max?: number
  /** Text screens */
  placeholder?: string
  /** Text screens: may be left empty */
  optional?: boolean
  notes?: (answers: QuizAnswers) => QuizNote[]
}

/** One distribution in the admin report */
export interface QuizBreakdownDef {
  title: string
  key: string
  options: { value: string; short: string }[]
}
