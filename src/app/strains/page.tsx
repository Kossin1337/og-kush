import type { Metadata } from 'next'
import Link from 'next/link'
import StrainExplorer from '@/components/StrainExplorer'
import LabelNote from '@/components/strains/LabelNote'
import NameNote from '@/components/strains/NameNote'
import { strains, terpenes } from '@/lib/data'
import { STRAIN_COUNTS, STRAIN_COUNTS_TEXT } from '@/lib/strainCounts'
import { toRow } from '@/lib/strainFilters'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Strains',
  description: 'Browse cannabis strains by name, terpene, aroma and type of data, with the source of every profile.',
  alternates: { canonical: '/strains' },
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function StrainsPage({ searchParams }: Props) {
  // Reading the query here renders filtered links on the server too, so a shared link shows its list at once.
  await searchParams
  return (
    <>
      <StrainExplorer rows={strains.map((strain) => toRow(strain, terpenes))} note={<NameNote />} />
      <aside id="shop-labels" className={styles.after} tabIndex={-1}>
        <h2>What a strain name tells you</h2>
        <p>
          Each entry describes samples sold under that name, not a fixed product. The same name can test differently
          from one grower to the next. If your jar has a lab label, <Link href="/strains/yours">draw the bloom of your own</Link>.
        </p>
        <LabelNote />
        <p>
          {STRAIN_COUNTS_TEXT} The other {STRAIN_COUNTS.names - STRAIN_COUNTS.profiles} names stand in the{' '}
          <Link href="/history/family">family tree</Link>.
        </p>
      </aside>
    </>
  )
}
