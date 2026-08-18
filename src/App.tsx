import { useEffect, useRef, useState } from 'react'
import { Tag } from '@zendesk-ui/react-components'
import { UnderstandSection } from './sections/UnderstandSection'
import { ExploreSection } from './sections/ExploreSection'
import { TryItSection } from './sections/TryItSection'
import { FrameworkSection } from './sections/FrameworkSection'

const NAV = [
  { id: 'understand', label: 'Understand' },
  { id: 'explore', label: 'Explore' },
  { id: 'try-it', label: 'Try it' },
  { id: 'framework', label: 'Framework' },
] as const

/** Ignore IntersectionObserver updates briefly after a nav click (smooth scroll). */
const NAV_CLICK_LOCK_MS = 900

export default function App() {
  const [active, setActive] = useState<string>('understand')
  const clickLockUntil = useRef(0)

  useEffect(() => {
    const sections = NAV.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    )

    const pickActiveFromGeometry = () => {
      if (Date.now() < clickLockUntil.current) return

      // Prefer the last section whose top has crossed ~25% down the viewport.
      // Avoids tall sections losing to a smaller neighbor on intersectionRatio.
      const marker = window.innerHeight * 0.25
      let next: (typeof NAV)[number]['id'] = NAV[0].id
      for (const item of NAV) {
        const el = document.getElementById(item.id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= marker) next = item.id
      }
      setActive(next)
    }

    const observer = new IntersectionObserver(pickActiveFromGeometry, {
      // Top band + dense thresholds so scroll-spy updates as sections cross the marker.
      rootMargin: '-15% 0px -60% 0px',
      threshold: [0, 0.05, 0.2, 0.4, 0.6, 1],
    })
    sections.forEach((el) => observer.observe(el))

    // Re-evaluate on scroll so hash jumps / smooth scrolling stay in sync with the marker.
    window.addEventListener('scroll', pickActiveFromGeometry, { passive: true })
    pickActiveFromGeometry()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', pickActiveFromGeometry)
    }
  }, [])

  const onNavClick = (id: string) => {
    setActive(id)
    clickLockUntil.current = Date.now() + NAV_CLICK_LOCK_MS
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Guidance navigation">
        <div className="brand">
          <Tag hue="grey" size="small" style={{ width: 'fit-content' }}>
            Exploratory
          </Tag>
          <p className="brand-title">Semantic tags</p>
          <p className="brand-sub">
            A gentle guide to choosing Flora tags from product meaning
          </p>
        </div>
        <nav aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={active === item.id ? 'is-active' : undefined}
              aria-current={active === item.id ? 'location' : undefined}
              onClick={() => onNavClick(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <p className="sidebar-foot">
          An exploratory prototype for workshop use — not a finalized Zendesk standard.
        </p>
      </aside>

      <main id="main-content" className="content">
        <UnderstandSection />
        <ExploreSection />
        <TryItSection />
        <FrameworkSection />
      </main>
    </div>
  )
}
