import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import Bloom from '@/components/history/Bloom'
import Entries from '@/components/history/Entries'
import GlobeStory from '@/components/history/GlobeStory'
import Meaning from '@/components/history/Meaning'
import { strainHref } from '@/components/history/strainHref'
import { shortName } from '@/lib/genealogy'
import { claims, eras, points, slim, type StrainQuery } from './data'
import { crosses, globe } from './globe'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Strain history',
  description: 'How cannabis travelled from its first farmers to today’s strains, told era by era around a turning globe, with the crossings that made them and the sources.',
  alternates: { canonical: '/history' },
}

/** Strains the story has just told about, to go on with. */
const GO_ON = ['thai', 'skunk-1', 'chemdog', 'og-kush', 'girl-scout-cookies', 'runtz']

export default async function HistoryPage({ searchParams }: { searchParams: StrainQuery }) {
  // Before the map had a page of its own, strains were linked as /history?strain=x.
  const { strain } = await searchParams
  if (typeof strain === 'string') redirect(strainHref(strain))

  return (
    <>
      <GlobeStory eras={eras} globe={globe} crosses={crosses}>
        <h1 data-measure="">
          <span>Where strains</span> <span>come from</span>
        </h1>
        <div>
          <p data-measure="">Each bloom stands where sources say a strain began. Scroll to watch them travel, meet and cross.</p>
          <Entries lineage={slim} located={points.length} />
        </div>
      </GlobeStory>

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
        <div className={styles.fine}>
          <p className={styles.count}>
            For {claims.all.opened} of the {claims.all.total} events, origin stories and family links told here, we opened a source
            and read it. The others are marked. On the globe, a seed without a bloom is a strain we have no terpene data for.
          </p>
          <Meaning of="events" />
          <p>
            <Link href="/history/map">See the strains on a map</Link>
          </p>
          <p>
            <Link href="/history/text">Read every strain’s history as text</Link>
          </p>
        </div>
      </section>
    </>
  )
}
