import type { Metadata } from 'next'
import Link from 'next/link'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { familiesOf } from '@/components/terpenes/aromaFamilies'
import { inShort } from '@/components/terpenes/inShort'
import { litProps } from '@/components/terpenes/lit'
import TerpeneIndex, { type TerpeneRow } from '@/components/terpenes/TerpeneIndex'
import { terpenes } from '@/lib/data'
import { moleculeFor } from '@/lib/molecules'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Terpenes',
  description: 'Cannabis terpenes by smell and by evidence, with studies in people kept apart from animal and cell studies.',
}

const rows: TerpeneRow[] = terpenes.map((terpene) => {
  const { text: line, verdicts, human } = inShort(terpene.id)!
  const molecule = moleculeFor(terpene.id)
  return {
    id: terpene.id,
    name: terpene.name,
    aroma: terpene.aroma,
    families: familiesOf(terpene.aroma),
    human,
    line,
    verdicts,
    lit: litProps(terpene.id),
    sketch: molecule && <MoleculeSketch molecule={molecule} />,
  }
})

/** The drawing the page opens on. Beta-caryophyllene has the richest outline. */
const opener = moleculeFor('beta-caryophyllene')

export default function TerpenesPage() {
  return (
    <>
      <TerpeneIndex rows={rows}>
        <header className={styles.intro}>
          {opener && <MoleculeSketch molecule={opener} />}
          <h1>Molecules you can smell</h1>
          <p>
            Terpenes make up part of the smell of cannabis. <Link href="/learn/what-are-terpenes">Other compounds make the rest</Link>.
            Open a terpene to turn it around and see what was tested, and in whom. Or <Link href="/chemistry">watch the plant build them</Link>.
          </p>
        </header>
      </TerpeneIndex>
      <p className={styles.note}>
        The drawings show carbon as corners and line ends, and leave out most hydrogen. Within each group they share one
        scale.
      </p>
    </>
  )
}
