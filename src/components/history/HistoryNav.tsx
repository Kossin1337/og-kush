import Link from 'next/link'
import styles from './HistoryNav.module.scss'

const PAGES = [
  { href: '/history', label: 'Story' },
  { href: '/history/map', label: 'Map' },
  { href: '/history/family', label: 'Family tree' },
  { href: '/history/text', label: 'Text' },
]

/** Moves between the history pages. `strain` keeps the picked strain when going from the map to the tree and back. */
export default function HistoryNav({ current, strain }: { current: string; strain?: string }) {
  return (
    <nav className={styles.nav} aria-label="History pages">
      <ul>
        {PAGES.map(({ href, label }) => (
          <li key={href}>
            <Link href={strain && /map|family/.test(href) ? `${href}?strain=${strain}` : href} aria-current={href === current ? 'page' : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
