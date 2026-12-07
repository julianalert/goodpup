'use client'

import { useEffect, useState } from 'react'

export interface TocLink {
  id: string
  text: string
}

/** The post's sections in a column that stays in view on wide screens; the section
 *  being read is highlighted. On narrow screens the page shows the inline list instead. */
export default function TocNav({ items }: { items: TocLink[] }) {
  const [active, setActive] = useState(items[0]?.id ?? '')

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (!headings.length) return

    let frame = 0
    const update = () => {
      frame = 0
      // The current section is the last heading that has passed the top quarter of the screen
      const line = window.innerHeight * 0.25
      let current = headings[0].id
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= line) current = h.id
        else break
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [items])

  return (
    <nav className="blog-side-toc" aria-label="On this page">
      <p className="blog-side-toc-title">On this page</p>
      <ol>
        {items.map((item) => {
          const isActive = item.id === active
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={isActive ? 'active' : undefined}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.text}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
