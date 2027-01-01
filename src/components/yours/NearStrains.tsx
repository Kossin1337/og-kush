import Link from 'next/link'
import { MIN_SHARED_TERPENES } from '@/lib/similarity'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import type { Near } from './jar'
import styles from './NearStrains.module.scss'

const SHOWN = 5
const listed = new Intl.ListFormat('en-GB')

interface NearStrainsProps {
  near: Near[]
  /** How much of the label's total is on terpenes it lists, 0 to 1. */
  listed: number
  /** How many terpenes were entered, those with a 0 included. */
  entered: number
  /** How many strains have amounts measured in flower. */
  total: number
  nameOf: (id: string) => string
}

/** The tested strains with the most overlap, each with the common part of both profiles as a bar. */
export default function NearStrains({ near, listed: part, entered, total, nameOf }: NearStrainsProps) {
  const [first, ...rest] = near.slice(0, SHOWN)
  const lower = (id: string) => nameOf(id).toLowerCase()
  if (!first) {
    const missing = MIN_SHARED_TERPENES - entered
    return (
      <section className={styles.waiting} aria-labelledby="near">
        <h2 id="near">{missing > 0 ? `${missing} more to compare` : 'Nothing to compare yet'}</h2>
        <p>
          {missing > 0
            ? `From ${MIN_SHARED_TERPENES} terpenes on, we can lay your jar next to up to ${total} strains measured in flower. Fewer would fit almost any of them. A 0 counts too, if the lab looked for it.`
            : 'No lab tested for enough of the same terpenes. Myrcene, limonene, beta-caryophyllene, humulene, linalool and both pinenes are tested most.'}
        </p>
        <ol aria-hidden="true">
          {Array.from({ length: MIN_SHARED_TERPENES }, (_, index) => (
            <li key={index} data-done={index < entered ? '' : undefined} />
          ))}
        </ol>
      </section>
    )
  }

  const entry = ({ strain, score, common, covered, leftOut }: Near, large: boolean) => (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src={`/blooms/${strain.id}.webp`} alt="" width={440} height={440} loading="lazy" />
      <div>
        <h3>
          <Link href={`/strains/${strain.id}`}>{strain.name}</Link>
        </h3>
        <b className={styles.score}>
          {percentText(score)} <small>overlap</small>
        </b>
        <div className={styles.bar} aria-hidden="true">
          {common.map(({ id, part }) => (
            <i
              key={id}
              title={`${nameOf(id)} ${percentText(part)}`}
              style={{ width: `${part * 100}%`, background: terpeneColor(id) }}
            />
          ))}
        </div>
        <p>
          {large
            ? `In both: ${listed.format(common.slice(0, 4).map(({ id, part }) => `${lower(id)} ${percentText(part)}`))}.`
            : `In both: ${listed.format(common.slice(0, 2).map(({ id, part }) => `${lower(id)} ${percentText(part)}`))}.`}
          {covered < 0.9995 &&
            ` Covers ${percentText(Math.min(covered, 0.99))} of what you entered, without ${listed.format(leftOut.map(lower))}.`}
        </p>
      </div>
    </>
  )

  return (
    <section className={styles.near} aria-labelledby="near">
      <header>
        <h2 id="near">Most overlap in our lab results</h2>
        <p>
          Overlap is the part of two terpene profiles that is the same. It does not tell you which strain is in your
          jar: one name can test very differently from grower to grower. Only terpenes you entered are compared, with{' '}
          {near.length === total ? `all ${total}` : `${near.length} of ${total}`} strains measured in flower.
          {part < 1 &&
            ` They are ${percentText(part)} of the total on your label. Nobody knows what the other ${percentText(1 - part)} would change.`}
        </p>
      </header>
      <div className={styles.first}>{entry(first, true)}</div>
      {rest.length > 0 && (
        <ol>
          {rest.map((one) => (
            <li key={one.strain.id}>{entry(one, false)}</li>
          ))}
        </ol>
      )}
    </section>
  )
}
