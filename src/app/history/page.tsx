import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Bloom from '@/components/history/Bloom'
import Entries from '@/components/history/Entries'
import Journey from '@/components/history/Journey'
import Meaning from '@/components/history/Meaning'
import { strainHref } from '@/components/history/strainHref'
import { shortName } from '@/lib/genealogy'
import { eastAsia } from '@/lib/worldMap'
import { claims, eras, places, points, slim, type StrainQuery } from './data'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Strain history',
  description: 'How cannabis travelled from its first farmers to today’s strains, told era by era on a moving world map, with sources.',
  alternates: { canonical: '/history' },
}

const { box: region } = eastAsia()

/** Strains the story has just told about, to go on with. */
const GO_ON = ['thai', 'skunk-1', 'chemdog', 'og-kush', 'girl-scout-cookies', 'runtz']

export default async function HistoryPage({ searchParams }: { searchParams: StrainQuery }) {
  // Before the map had a page of its own, strains were linked as /history?strain=x.
  const { strain } = await searchParams
  if (typeof strain === 'string') redirect(strainHref(strain))

  const entries = <Entries lineage={slim} located={points.length} />
  return (
    <>
      <Journey eras={eras} lineage={slim} points={points} places={places} region={region}>
        <h1>
          <span>Where strains</span> <span>come from</span>
        </h1>
        <div>
          <p>Scroll to follow the plant from its first farmers to today, or go straight to a strain.</p>
          {entries}
        </div>
      </Journey>

      <section className={styles.on} aria-labelledby="on-title">
        <h2 id="on-title">Now pick a strain</h2>
        <ul className={styles.blooms}>
          {GO_ON.flatMap((id) => slim.nodes.find((node) => node.id === id) ?? []).map((node) => (
            <li key={node.id}>
              <Link href={strainHref(node.id, 'family')}>
                <Bloom strain={node} width="full" />
                {shortName(node.name)}
              </Link>
            </li>
          ))}
        </ul>
        {entries}
        <div className={styles.fine}>
          <p className={styles.count}>
            For {claims.all.opened} of the {claims.all.total} events, origin stories and family links told here, we opened a source
            and read it. The others are marked.
          </p>
          <Meaning of="events" />
          <p>
            <Link href="/history/text">Read every strain’s history as text</Link>
          </p>
        </div>
      </section>
    </>
  )
}
