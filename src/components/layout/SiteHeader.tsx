'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import SiteSearch from '../search/SiteSearch'
import styles from './SiteHeader.module.scss'

const NAV = [
  { href: '/strains', label: 'Strains' },
  { href: '/terpenes', label: 'Terpenes' },
  { href: '/history', label: 'History' },
  { href: '/research', label: 'Research' },
  { href: '/learn', label: 'Guides' },
]

export default function SiteHeader() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  // Remembering the path the menu was opened on closes it by itself after navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  const links = NAV.map(({ href, label }) => (
    <li key={href}>
      <Link href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}>
        {label}
      </Link>
    </li>
  ))

  return (
    <header className={styles.header} onKeyDown={(event) => event.key === 'Escape' && setOpenOn(null)}>
      <Link href="/" className={styles.brand}>
        OG Kush
      </Link>
      <nav aria-label="Main" className={styles.wide}>
        <ul>{links}</ul>
      </nav>
      <div className={styles.actions}>
        <SiteSearch />
        <button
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
            initial={reduceMotion ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={reduceMotion ? undefined : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <ul>{links}</ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
