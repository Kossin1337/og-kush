import type { CSSProperties } from 'react'
import { shortName } from '@/lib/genealogy'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './Bloom.module.scss'
import type { SlimNode } from './slim'

/** The stills are 440px wide. Small ones go through Next's image route, which makes them about ten times lighter. */
export const bloomSrc = (id: string, width: 64 | 128 | 256 | 'full') =>
  width === 'full' ? `/blooms/${id}.webp` : `/_next/image?url=${encodeURIComponent(`/blooms/${id}.webp`)}&w=${width}&q=75`

interface Props {
  strain: Pick<SlimNode, 'id' | 'name' | 'lead'>
  width?: 64 | 128 | 256 | 'full'
  eager?: boolean
  className?: string
}

/** A strain's bloom on a disc in the colour of its leading terpene, or its first letter when there is no terpene data. */
export default function Bloom({ strain, width = 256, eager, className = '' }: Props) {
  const { id, name, lead } = strain
  return (
    <span className={`${styles.bloom} ${className}`} data-empty={!lead || undefined} style={{ '--lead': terpeneColor(lead ?? '') } as CSSProperties}>
      {lead ? (
        // eslint-disable-next-line @next/next/no-img-element -- drawn at many sizes, picked by the caller
        <img src={bloomSrc(id, width)} alt="" width={440} height={440} loading={eager ? 'eager' : 'lazy'} draggable={false} />
      ) : (
        <span aria-hidden="true">{shortName(name).charAt(0)}</span>
      )}
    </span>
  )
}
