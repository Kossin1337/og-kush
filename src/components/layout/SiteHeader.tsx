'use client'

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { fieldOf } from '../terpenes/ink'
import { terpeneColor } from '@/lib/terpeneColors'
import SiteSearch from '../search/SiteSearch'
import styles from './SiteHeader.module.scss'

/** Each part of the site has a terpene's colour in the phone menu. */
const NAV = [
  { href: '/strains', label: 'Strains', field: fieldOf(terpeneColor('myrcene')) },
  { href: '/terpenes', label: 'Terpenes', field: fieldOf(terpeneColor('limonene')) },
  { href: '/history', label: 'History', field: fieldOf(terpeneColor('beta-caryophyllene')) },
  { href: '/laws', label: 'Laws', field: fieldOf(terpeneColor('alpha-pinene')) },
  { href: '/research', label: 'Research', field: fieldOf(terpeneColor('linalool')) },
  { href: '/learn', label: 'Guides', field: fieldOf(terpeneColor('terpinolene')) },
]

/** Two ways to look at the strains that deserve their own door. */
const TOOLS = [
  { href: '/strains/galaxy', label: 'Galaxy' },
  { href: '/compare', label: 'Compare' },
]
/** The film of how the plant builds them belongs to the terpenes. */
const CHEMISTRY = { href: '/chemistry', label: 'Chemistry' }
/** A toy. The bar has no room left, so it is in the menu and the footer, and next to the bud on the home page. */
const MIXER = { href: '/mix', label: 'Mix a bud' }
/** Beside the search, because it starts with what the visitor has and not with what we have. */
const JAR = { href: '/strains/yours', label: 'Your jar' }

export default function SiteHeader() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  // Remembering the path the menu was opened on closes it by itself after navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  // Further down a page the header comes back as soon as the visitor scrolls up.
  const [floating, setFloating] = useState(false)
  const turn = useRef({ at: 0, up: false })
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const last = scrollY.getPrevious() ?? 0
    const up = y < last
    if (up !== turn.current.up) turn.current = { at: last, up }
    if (y < 90) setFloating(false)
    else if (up && turn.current.at - y > 60 && y > window.innerHeight * 0.6) setFloating(true)
    else if (!up && y - turn.current.at > 12) setFloating(false)
  })

  useEffect(() => {
    if (!open) return
    document.documentElement.style.overflow = 'hidden'
    // The menu covers the page, so Tab must not wander off into what lies behind it.
    const behind = [...(header.current?.parentElement?.children ?? [])].filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== header.current && !element.inert,
    )
    behind.forEach((element) => (element.inert = true))
    return () => {
      document.documentElement.style.overflow = ''
      behind.forEach((element) => (element.inert = false))
    }
  }, [open])

  const tool = [...TOOLS, JAR, CHEMISTRY, MIXER].find(({ href }) => pathname.startsWith(href))
  const current = (href: string) => ((tool ? tool.href === href : pathname.startsWith(href)) ? 'page' : undefined)

  return (
    <header
      ref={header}
      className={styles.header}
      data-floating={floating || undefined}
      data-open={open || undefined}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        setOpenOn(null)
        menuButton.current?.focus()
      }}
    >
      <Link href="/" className={styles.brand}>
        OG Kush
      </Link>
      <nav aria-label="Main" className={styles.wide}>
        <ul>
          {NAV.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={current(href)}>
                {label}
              </Link>
            </li>
          ))}
          {[...TOOLS, CHEMISTRY].map(({ href, label }) => (
            <li key={href} data-roomy={href === CHEMISTRY.href || undefined}>
              <Link href={href} aria-current={current(href)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.actions}>
        <Link href={JAR.href} className={styles.jar} aria-current={current(JAR.href)} title="Draw the bloom of your own jar">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5.5 2.5h9v3h-9zM6 5.5C4.6 6.7 4 7.6 4 9.3V15a2.5 2.5 0 0 0 2.5 2.5h7A2.5 2.5 0 0 0 16 15V9.3c0-1.7-.6-2.6-2-3.800M4 11h12" />
          </svg>
          <span>{JAR.label}</span>
        </Link>
        <SiteSearch />
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            className={styles.sheet}
            initial={reduceMotion ? false : { clipPath: 'circle(0vmax at calc(100% - 3.5rem) 2.4rem)' }}
            animate={{ clipPath: 'circle(150vmax at calc(100% - 3.5rem) 2.4rem)' }}
            exit={reduceMotion ? undefined : { clipPath: 'circle(0vmax at calc(100% - 3.5rem) 2.4rem)' }}
            transition={{ duration: 0.55, ease: [0.5, 0, 0.1, 1] }}
          >
            <ul>
              {NAV.map(({ href, label, field }, i) => (
                <li key={href} style={{ background: field.background, color: field.ink, '--i': i } as CSSProperties}>
                  <Link href={href} aria-current={current(href)}>
                    <span>{label}</span>
                  </Link>
                  {(href === '/strains' || href === '/terpenes') && (
                    <div className={styles.tools}>
                      {(href === '/strains' ? [...TOOLS, JAR] : [CHEMISTRY, MIXER]).map((entry) => (
                        <Link key={entry.href} href={entry.href} aria-current={current(entry.href)}>
                          {entry.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
