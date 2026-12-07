import Link from 'next/link'
import { QUIZZES, type QuizId } from '@/lib/quizzes'

// The call to action inside a post: it leads to the quiz that fits the topic.
const COPY: Record<QuizId, { label: string; title: string; body: string; button: string }> = {
  general: {
    label: 'Personalized plan',
    title: 'Get a 30-day training plan built for your dog',
    body: 'Answer a few questions about your dog and the problem you are working on. You get a day-by-day plan with short sessions, made for your dog’s breed, age and situation.',
    button: 'Start the quiz →',
  },
  leash: {
    label: 'Walking plan',
    title: 'Stop the pulling with a 30-day walking plan',
    body: 'Answer a few questions about your walks: what sets the pulling off, what you have tried, where you can practice. You get 30 short daily sessions built for your dog.',
    button: 'Start the leash quiz →',
  },
  puppy: {
    label: 'Puppy plan',
    title: 'Get a 30-day plan for your puppy',
    body: 'Biting, potty, crate, sleep: answer a few questions and get a daily routine for your puppy’s age, plus 30 days of short sessions with step-by-step exercises.',
    button: 'Start the puppy quiz →',
  },
}

export default function QuizCta({ quiz, variant = 'inline' }: { quiz: QuizId; variant?: 'inline' | 'end' }) {
  const c = COPY[quiz]
  return (
    <aside className={`blog-cta ${variant === 'end' ? 'blog-cta-end' : ''}`}>
      <span className="blog-cta-label">{c.label}</span>
      <p className="blog-cta-title">{c.title}</p>
      <p className="blog-cta-body">{c.body}</p>
      <Link href={QUIZZES[quiz].path} className="blog-cta-button">
        {c.button}
      </Link>
    </aside>
  )
}
