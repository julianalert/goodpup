import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FOCUS_QUIZ_IDS, FOCUS_QUIZZES, focusQuizBySlug } from '@/lib/quizzes/focus'
import FocusQuizForm from './FocusQuizForm'

// The focused quizzes: /start/leash-pulling, and any other registered in
// lib/quizzes/focus.ts. The general quiz stays at /start.

type Props = { params: Promise<{ quiz: string }> }

export function generateStaticParams() {
  return FOCUS_QUIZ_IDS.map((id) => ({ quiz: FOCUS_QUIZZES[id].slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = focusQuizBySlug((await params).quiz)
  // Not indexed, like /start (app/start/layout.tsx)
  return quiz ? { title: `${quiz.pageTitle} · PawCraft` } : {}
}

export default async function FocusQuizPage({ params }: Props) {
  const quiz = focusQuizBySlug((await params).quiz)
  if (!quiz) notFound()

  // The quiz is looked up again in the browser from its id: its questions carry
  // functions, which can't be handed from the server to a client component.
  return <FocusQuizForm quizId={quiz.id} />
}
