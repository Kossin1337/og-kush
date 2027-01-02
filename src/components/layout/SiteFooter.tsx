'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CSSProperties } from 'react'
import { bloomSrc } from '@/components/history/Bloom'
import styles from './SiteFooter.module.scss'

const LINKS = [
  {
    title: 'Explore',
    links: [
      { href: '/strains', label: 'Strains' },
      { href: '/strains/galaxy', label: 'Strain galaxy' },
      { href: '/strains/yours', label: 'Your jar' },
      { href: '/compare', label: 'Compare strains' },
      { href: '/mix', label: 'Mix a bud' },
      { href: '/terpenes', label: 'Terpenes' },
      { href: '/chemistry', label: 'How the plant builds them' },
      { href: '/history', label: 'History' },
      { href: '/laws', label: 'Laws by country' },
    ],
  },
  {
    title: 'Evidence',
    links: [
      { href: '/research', label: 'Research library' },
      { href: '/learn', label: 'Guides' },
      { href: '/methodology', label: 'How we check facts' },
      { href: '/methodology#corrections', label: 'What we corrected' },
    ],
  },
]

/** A few that rolled off the pile on the home page. Places count in blooms, from the lower right corner. */
const LOOSE = [
  { id: 'og-kush', name: 'OG Kush', x: 0.05, y: 0, turn: -14 },
  { id: 'jack-herer', name: 'Jack Herer', x: 1, y: 0, turn: 22 },
  { id: 'granddaddy-purple', name: 'Granddaddy Purple', x: 1.94, y: 0, turn: -8 },
  { id: 'sour-diesel', name: 'Sour Diesel', x: 0.55, y: 0.8, turn: 31 },
  { id: 'blue-dream', name: 'Blue Dream', x: 1.5, y: 0.78, turn: -26 },
  { id: 'gelato', name: 'Gelato', x: 2.9, y: 0, turn: 12 },
  { id: 'white-widow', name: 'White Widow', x: 4.3, y: 0, turn: 64 },
]

/** The home page ends on the whole name. Every other page ends low, with a few strains next to it. */
export default function SiteFooter() {
  const home = usePathname() === '/'
  return (
    <footer className={styles.footer} data-low={!home || undefined}>
      <div className={styles.columns}>
        <div className={styles.about}>
          {home && <p className={styles.tagline}>What is in cannabis, and what research really shows</p>}
          <p className={styles.notice}>
            This site summarises published research. It is not medical advice, and it does not sell cannabis. Talk to a doctor before using cannabis
            for a health condition, and check the law where you live.
          </p>
        </div>
        {LINKS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={styles.end} aria-hidden="true">
        <span className={styles.wordmark}>
          {[...'OG Kush'].map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </span>
        {!home &&
          LOOSE.map(({ id, name, x, y, turn }) => (
            <Link
              key={id}
              href={`/strains/${id}`}
              className={styles.bloom}
              title={name}
              tabIndex={-1}
              prefetch={false}
              style={{ '--x': x, '--y': y, '--turn': `${turn}deg` } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- sized by Next's image route */}
              <img src={bloomSrc(id, 128)} srcSet={`${bloomSrc(id, 128)} 1x, ${bloomSrc(id, 256)} 2x`} alt="" width={440} height={440} loading="lazy" />
            </Link>
          ))}
      </div>
    </footer>
  )
}
