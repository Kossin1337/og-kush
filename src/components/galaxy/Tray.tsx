import Link from 'next/link'
import type { Ref } from 'react'
import type { GalaxyStrain } from '@/lib/galaxy'
import styles from './Tray.module.scss'

interface TrayProps {
  ref: Ref<HTMLDivElement>
  strains: GalaxyStrain[]
  onClear: () => void
}

/** Strains picked for the comparison page. */
export default function Tray({ ref, strains, onClear }: TrayProps) {
  if (strains.length === 0) return null
  const query = strains.map(({ id }, index) => `${'abc'[index]}=${id}`).join('&')
  return (
    <div ref={ref} className={styles.tray} role="region" aria-label="Strains to compare">
      <span className={styles.blooms}>
        {strains.map(({ id, name }) => (
          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
          <img key={id} src={`/blooms/${id}.webp`} alt={name} title={name} width={44} height={44} />
        ))}
      </span>
      <Link href={`/compare?${query}`}>{strains.length === 1 ? 'Pick one more' : `Compare ${strains.length}`}</Link>
      <button type="button" aria-label="Clear the comparison" onClick={onClear}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3 3 10 10M13 3 3 13" />
        </svg>
      </button>
    </div>
  )
}
