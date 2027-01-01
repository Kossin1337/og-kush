import Link from 'next/link'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneField } from '../strains/field'
import type { JarTerpene } from './data'
import styles from './PeopleFindings.module.scss'

interface PeopleFindingsProps {
  shares: { id: string; share: number }[]
  terpenes: JarTerpene[]
  nameOf: (id: string) => string
}

const REACH = {
  alone: 'At least one study gave people this terpene by itself.',
  mixture: 'People only ever got it inside a mix, such as an oil.',
  none: 'Our library holds no study of it in people.',
}

/** The way from each terpene to what studies in people found. Chemistry stays here, findings stay there. */
export default function PeopleFindings({ shares, terpenes, nameOf }: PeopleFindingsProps) {
  const known = shares.flatMap(({ id, share }) => {
    const terpene = terpenes.find((one) => one.id === id)
    return terpene ? [{ ...terpene, share }] : []
  })
  if (known.length === 0) return null
  return (
    <section className={styles.people} aria-labelledby="people">
      <header>
        <h2 id="people">What was studied in people</h2>
        <p>Each finding is about one terpene in one study. None of them says what your jar will do.</p>
      </header>
      <ul>
        {known.map(({ id, people, reach, share }) => (
          <li key={id} style={{ ...terpeneField(id), flexGrow: 1 + share * 6 }}>
            <h3>
              <Link href={`/terpenes/${id}`}>{nameOf(id)}</Link>
            </h3>
            <b>{percentText(share)}</b>
            <p>
              {people > 0 && (
                <strong>
                  {people} {people === 1 ? 'finding' : 'findings'} in people.{' '}
                </strong>
              )}
              {REACH[reach]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
