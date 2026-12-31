import type { Metadata } from 'next'
import Link from 'next/link'
import StrainExplorer from '@/components/StrainExplorer'
import TerpeneBar from '@/components/TerpeneBar'
import LabelNote from '@/components/strains/LabelNote'
import { strains, terpenes } from '@/lib/data'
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
  const rows = strains.map((strain) => toRow(strain, terpenes))
  const measured = rows.filter(({ kind }) => kind === 'measured')
  const ranked = rows.filter(({ kind }) => kind === 'ranking')
  const example = measured.find(({ id }) => id === 'og-kush') ?? measured[0]
  const orderExample = ranked[0]

  const key = (
    <dl className={styles.key}>
      {example && (
        <div>
          <dt>
            <TerpeneBar segments={example.terpenes} />
          </dt>
          <dd>
            <strong>Measured in a lab, {measured.length} strains.</strong> Widths are shares of the reported terpenes.
          </dd>
        </div>
      )}
      {orderExample && (
        <div>
          <dt>
            <TerpeneBar segments={orderExample.terpenes} />
          </dt>
          <dd>
            <strong>Order only, {ranked.length} strains.</strong> We know which terpenes lead, not how much there is.
          </dd>
        </div>
      )}
    </dl>
  )

  return (
    <>
      <header className={styles.intro}>
        <h1>Strains</h1>
      </header>
      <StrainExplorer rows={rows} legend={key} />
      <aside id="shop-labels" className={styles.after}>
        <h2>What a strain name tells you</h2>
        <p>
          Each entry describes samples sold under that name, not a fixed product. The same name can test differently
          from one grower to the next. <Link href="/methodology">How we check facts</Link>
        </p>
        <LabelNote />
      </aside>
    </>
  )
}
