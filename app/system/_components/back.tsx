'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import s from '../system.module.css'

/**
 * "Retour", at the top of a page reached from a list: goes back to wherever the owner
 * came from (the journal, the home page, an agent's page), with his place in the list.
 * Opened directly (a link in the meeting email, a new tab) there is nothing to go back
 * to, so it is a plain link to `href`.
 */
export function BackLink({ href, label = 'Retour' }: { href: string; label?: string }) {
  const router = useRouter()
  return (
    <Link
      href={href}
      className={`${s.btn} ${s.btnSmall} ${s.backLink}`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || window.history.length <= 1) return
        event.preventDefault()
        router.back()
      }}
    >
      <span aria-hidden="true">←</span> {label}
    </Link>
  )
}
