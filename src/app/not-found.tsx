import Link from 'next/link'
import styles from './not-found.module.scss'

export default function NotFound() {
  return (
    <div className={styles.page}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src="/bud.webp" alt="" />
      <h1>Nothing grows here</h1>
      <p>This page does not exist. The strain or paper may have been renamed, so try the search at the top.</p>
      <Link href="/strains">Browse all strains</Link>
    </div>
  )
}
