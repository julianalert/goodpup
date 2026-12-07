'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export interface BreedTabPanel {
  id: string
  label: string
  content: ReactNode
}

// Every panel is rendered into the HTML on the server: the tabs only choose which one
// is on screen, so search engines read the whole breed guide without clicking anything.
export default function BreedTabs({
  panels,
  sidebar,
  after,
}: {
  panels: BreedTabPanel[]
  sidebar: ReactNode
  /** Shown under whichever panel is open (the breed FAQ), next to the sidebar. */
  after?: ReactNode
}) {
  const [active, setActive] = useState(panels[0]?.id)
  const contentRef = useRef<HTMLDivElement>(null)

  // Show the panel holding `targetId` (a panel id, or any element inside one, like a
  // problem section) and bring it into view. Returns false when the id isn't on this page.
  const reveal = useCallback(
    (targetId: string, scroll: 'target' | 'panel-top' | 'none') => {
      const root = contentRef.current
      if (!root) return false
      const target = document.getElementById(targetId)
      const panel = target?.closest<HTMLElement>('[role="tabpanel"]')
      if (!target || !panel || !root.contains(panel)) return false
      setActive(panel.id)
      if (scroll === 'none') return true
      // Wait for the panel to be displayed before measuring where to scroll.
      requestAnimationFrame(() => {
        if (scroll === 'target' && target !== panel) {
          target.scrollIntoView({ block: 'start' })
        } else if (root.getBoundingClientRect().top < 0) {
          root.scrollIntoView({ block: 'start' })
        }
      })
      return true
    },
    []
  )

  // Deep links (/dogs/pug#barking, #training…) open the right tab on arrival and on hash changes.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (id) reveal(id, 'target')
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [reveal])

  // In-page links (tabs, the problem index, the sidebar) switch tabs without a page jump.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return
      const id = decodeURIComponent(link.getAttribute('href')!.slice(1))
      const isTab = link.getAttribute('role') === 'tab'
      if (!reveal(id, isTab ? 'panel-top' : 'target')) return
      e.preventDefault()
      const url = isTab && id === panels[0]?.id ? window.location.pathname : `#${id}`
      window.history.replaceState(null, '', url)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [reveal, panels])

  return (
    <>
      <div className="tabs-wrap">
        <nav className="tabs-nav" role="tablist" aria-label="Breed guide sections">
          {panels.map((panel) => (
            <a
              key={panel.id}
              id={`tab-${panel.id}`}
              href={`#${panel.id}`}
              role="tab"
              aria-selected={active === panel.id}
              aria-controls={panel.id}
              className={`tab-btn${active === panel.id ? ' active' : ''}`}
            >
              {panel.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="tab-content" ref={contentRef}>
        <div className="content-grid">
          <div>
            {panels.map((panel) => (
              <section
                key={panel.id}
                id={panel.id}
                role="tabpanel"
                aria-labelledby={`tab-${panel.id}`}
                className={`tab-panel${active === panel.id ? ' active' : ''}`}
              >
                {panel.content}
              </section>
            ))}
            {after}
          </div>
          {sidebar}
        </div>
      </div>
    </>
  )
}
