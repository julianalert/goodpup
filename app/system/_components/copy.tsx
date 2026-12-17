'use client'

import { useState } from 'react'
import s from '../system.module.css'

/** Puts a text on the clipboard: a caption the owner pastes into TikTok, Instagram or X */
export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // No clipboard access (a page opened over plain http): the old way, through a hidden field
      const field = document.createElement('textarea')
      field.value = text
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button type="button" className={`${s.btn} ${s.btnSmall}`} onClick={copy} aria-live="polite">
      {copied ? 'Copied' : label}
    </button>
  )
}
