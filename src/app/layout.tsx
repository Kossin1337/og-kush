import type { Metadata } from 'next'
import { Anybody, Instrument_Sans } from 'next/font/google'
import Link from 'next/link'
import type { ReactNode } from 'react'
import AgeGate from '@/components/AgeGate'
import './globals.scss'
import styles from './layout.module.scss'

const display = Anybody({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-display' })
const body = Instrument_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-body' })

export const metadata: Metadata = {
  title: { default: 'OG Kush: cannabis strains, terpenes and the evidence', template: '%s | OG Kush' },
  description: 'Strain chemistry, terpene research and strain history, with a source for every claim.',
}

const NAV = [
  { href: '/strains', label: 'Strains' },
  { href: '/terpenes', label: 'Terpenes' },
  { href: '/history', label: 'History' },
  { href: '/research', label: 'Research' },
]

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className={styles.skip} href="#main">
          Skip to content
        </a>
        <header className={styles.header}>
          <Link href="/" className={styles.brand}>
            OG Kush
          </Link>
          <nav aria-label="Main">
            <ul className={styles.nav}>
              {NAV.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className={styles.footer}>
          <p>
            This site summarises published research. It is not medical advice, and it does not sell cannabis. Talk to a
            doctor before using cannabis for a health condition, and check the law where you live.
          </p>
          <p>
            <Link href="/methodology">How we check facts</Link>
          </p>
        </footer>
        <AgeGate />
      </body>
    </html>
  )
}
