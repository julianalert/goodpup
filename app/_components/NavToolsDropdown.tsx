'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { TOOLS as ALL_TOOLS } from '@/lib/tools'
import s from './NavToolsDropdown.module.css'

// The most-used tools; the last entry opens the /tools hub with all of them.
export const TOOLS = [
  { label: '🍫 Chocolate Toxicity Calculator', href: '/tools/dog-chocolate-toxicity-calculator' },
  { label: '🥣 Dog Food Calculator', href: '/dog-food-calculator' },
  { label: '🎂 Dog Age Calculator', href: '/tools/dog-age-calculator' },
  { label: '📏 Puppy Size Calculator', href: '/dog-size-calculator' },
  { label: '⚖️ Dog BMI Calculator', href: '/dog-bmi-calculator' },
  { label: '🩺 Dog Symptom Checker', href: '/tools/dog-symptom-checker' },
  { label: `→ All ${ALL_TOOLS.length} free tools`, href: '/tools' },
]

export default function NavToolsDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className={s.dropdown} ref={ref}>
      <button
        type="button"
        className={s.trigger}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        Tools
        <span className={`${s.chevron} ${open ? s.chevronOpen : ''}`} aria-hidden="true">▾</span>
      </button>

      {open && (
        <div className={s.menu} role="menu">
          {TOOLS.map(tool => (
            <Link
              key={tool.href}
              href={tool.href}
              className={s.item}
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              {tool.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
