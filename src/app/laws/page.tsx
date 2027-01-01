import type { Metadata } from 'next'
import Link from 'next/link'
import LawMap from '@/components/laws/LawMap'
import StatusBands from '@/components/laws/StatusBands'
import { lawPlaces, lawsChecked } from '@/lib/lawData'
import { isState, slimPlace, STATUS } from '@/lib/laws'
import styles from './page.module.scss'

const countries = lawPlaces.filter(({ id }) => !isState(id))
const states = lawPlaces.filter(({ id }) => isState(id))
const legal = countries.filter(({ status }) => status === 'legal')

export const metadata: Metadata = {
  title: 'Where is cannabis legal? The law in every country',
  description: `A map of cannabis laws in ${countries.length} countries and territories and all US states: what is legal, what you can have, the fines, the jail time and the official page.`,
}

const date = new Date(lawsChecked).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function LawsPage() {
  const official = lawPlaces.filter((place) => place.official).length
  const unsure = lawPlaces.filter(({ confidence }) => confidence === 'low').length
  return (
    <>
      <LawMap places={lawPlaces.map(slimPlace)} checked={date} />
      <section className={styles.words}>
        <h2>Six countries have made it legal for adults</h2>
        <p>
          {legal.map(({ id, name }, i) => (
            <span key={id}>
              {i > 0 && (i === legal.length - 1 ? ' and ' : ', ')}
              <Link href={`/laws/${id}`}>{name}</Link>
            </span>
          ))}
          . Everywhere else a few grams can mean anything from a shrug to years in prison. What counts on this map is what the law does to an adult who is caught with a small amount for themselves.
        </p>
      </section>
      <StatusBands places={countries} />
      <section className={styles.words} id="united-states">
        <h2>In the United States it depends on the state</h2>
        <p>
          <Link href="/laws/us">Federal law</Link> still bans it everywhere, also where a state allows it. That matters at borders, in airports and on federal land.
        </p>
      </section>
      <StatusBands places={states} small />
      <section className={styles.checked}>
        <h2>How sure we are</h2>
        <p>
          We looked at every place in {date}. For {official} of {lawPlaces.length} we link an official page. Most laws we could only read through search results and not in full, and for {unsure} places our sources are old, thin or contradict each other. Each page says which.
        </p>
        <p>
          “{STATUS.severe.label}” goes by what the law allows, not by what happens to somebody with a little. Borders come from Natural Earth, corrected to follow the maps of the United Nations, and for small islands and states from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. Disputed areas are hatched on the map. This is not legal advice, and it can be out of date tomorrow: check the official page before you rely on it.
        </p>
      </section>
    </>
  )
}
