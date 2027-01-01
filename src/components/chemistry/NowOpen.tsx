import Link from 'next/link'
import { litProps } from '@/components/terpenes/lit'
import { occurrence } from '@/components/terpenes/occurrence'
import { strains, terpenes } from '@/lib/data'
import type { PathStep } from '@/lib/pathway'
import styles from './NowOpen.module.scss'

/** A record set by a single jar says little. */
const SAMPLES = 3

/** Where the film leads: the terpenes it has built, each with the flower that held most of it. */
export default function NowOpen({ steps }: { steps: PathStep[] }) {
  const built = steps.flatMap(({ terpene }) => {
    const found = terpenes.find(({ id }) => id === terpene)
    if (!found) return []
    const [most] = occurrence(found.id, strains)
      .measured.filter(({ basis, samples }) => basis === 'flower' && samples !== null && samples >= SAMPLES)
      .sort((a, b) => b.share - a.share)
    return [{ ...found, most }]
  })
  return (
    <section className={styles.open} aria-labelledby="open-title">
      <h2 id="open-title">Now open one</h2>
      <ul>
        {built.map(({ id, name, aroma, most }) => (
          <li key={id} {...litProps(id)}>
            <Link href={`/terpenes/${id}`}>{name}</Link>
            <p>
              Smell: {aroma.slice(0, 2).join(', ')}.
              {most && (
                <>
                  {' '}
                  Of the strains tested {SAMPLES} times or more, <Link href={`/strains/${most.strain.id}`}>{most.strain.name}</Link> has the largest part:{' '}
                  {Math.round(most.share * 100)}% of its terpenes.
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className={styles.on}>
        <Link href="/learn/entourage-effect">Do terpenes change what THC does?</Link>
        <Link href="/strains">Every strain and its terpenes</Link>
      </p>
    </section>
  )
}
