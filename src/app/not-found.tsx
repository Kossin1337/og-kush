import Link from 'next/link'
import Closest from '@/components/layout/Closest'
import styles from './not-found.module.scss'

export default function NotFound() {
  return (
    <div className={styles.page}>
      {/* Lazy, because Next sends this page along with every other one and would preload the picture there. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src="/bud.webp" alt="" loading="lazy" />
      <h1>Nothing grows here</h1>
      <Closest className={styles.closest} />
      <p>This page does not exist. The strain or paper may have been renamed, so try the search at the top.</p>
      <Link href="/strains">Browse all strains</Link>
    </div>
  )
}
