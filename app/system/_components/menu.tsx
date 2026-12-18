'use client'

import { useEffect, useId, useRef, useState } from 'react'
import s from '../system.module.css'

/**
 * A menu in the header: a button that opens a panel of links under it ("Tasks", the
 * owner's menu). The panel closes on a click outside, on Escape, and when one of its
 * links or buttons is used. The links themselves are rendered on the server and
 * passed as children.
 */
export function HeaderMenu({
  trigger,
  label,
  triggerClass,
  align = 'left',
  children,
}: {
  trigger: React.ReactNode
  /** Name of the button for a screen reader when the trigger is a picture */
  label?: string
  triggerClass: string
  align?: 'left' | 'right'
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={root} className={s.menu}>
      <button
        type="button"
        className={triggerClass}
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((value) => !value)}
      >
        {trigger}
      </button>
      <div
        id={id}
        hidden={!open}
        className={`${s.menuPanel} ${align === 'right' ? s.menuRight : ''}`}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a, button')) setOpen(false)
        }}
      >
        {children}
      </div>
    </div>
  )
}
