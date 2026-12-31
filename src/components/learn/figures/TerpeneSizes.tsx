import Link from 'next/link'
import { terpenes } from '@/lib/data'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './static.module.scss'

const carbons = (formula: string | null) => Number(formula?.match(/^C(\d+)/)?.[1] ?? 0)
const GROUPS = [
  { size: 10, name: 'Monoterpenes' },
  { size: 15, name: 'Sesquiterpenes' },
]

export default function TerpeneSizes() {
  return (
    <div className={styles.sizes}>
      {GROUPS.map(({ size, name }) => (
        <section key={size}>
          <div className={styles.carbons} aria-hidden="true">
            {Array.from({ length: size }, (_, index) => (
              <span key={index} />
            ))}
          </div>
          <h3>{size} carbon atoms</h3>
          <p>{name} and close relatives.</p>
          <ul>
            {terpenes
              .filter(({ formula }) => carbons(formula) === size)
              .map(({ id, name: terpene, aroma, alsoFoundIn }) => (
                <li key={id}>
                  <Link href={`/terpenes/${id}`}>
                    <span style={{ background: terpeneColor(id) }} />
                    {terpene}
                  </Link>
                  <p>
                    Smells {aroma.slice(0, 3).join(', ')}.
                    {alsoFoundIn.length > 0 && ` Also in ${alsoFoundIn.slice(0, 3).join(', ')}.`}
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className={styles.note}>
        Aromas and plant sources come from chemistry references. Each terpene’s page lists them.
      </p>
    </div>
  )
}
