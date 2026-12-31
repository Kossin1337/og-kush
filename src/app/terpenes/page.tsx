import type { Metadata } from 'next'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { familiesOf } from '@/components/terpenes/aromaFamilies'
import { findingsFor, leadFinding, studiedInPeople } from '@/components/terpenes/findings'
import { reach } from '@/components/terpenes/indexFilters'
import { inkOn } from '@/components/terpenes/ink'
import TerpeneIndex, { type TerpeneRow } from '@/components/terpenes/TerpeneIndex'
import { papers, terpenes } from '@/lib/data'
import { moleculeFor } from '@/lib/molecules'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Terpenes',
  description: 'Cannabis terpenes by smell and by evidence, with studies in people kept apart from animal and cell studies.',
}

const rows: TerpeneRow[] = terpenes.map((terpene) => {
  const findings = findingsFor(terpene, papers)
  const lead = leadFinding(findings)
  const molecule = moleculeFor(terpene.id)
  const color = terpeneColor(terpene.id)
  return {
    id: terpene.id,
    name: terpene.name,
    aroma: terpene.aroma,
    families: familiesOf(terpene.aroma),
    people: studiedInPeople(findings),
    reach: reach(findings),
    lead: lead ? { text: lead.text, outcome: lead.outcome } : null,
    safety: findings.find(({ outcome }) => outcome === 'safety')?.text ?? null,
    color,
    ink: inkOn(color),
    sketch: molecule && <MoleculeSketch molecule={molecule} />,
  }
})

export default function TerpenesPage() {
  return (
    <>
      <header className={styles.intro}>
        <h1>Terpenes</h1>
        <p>The molecules behind the smell. Open one to turn its shape around and see what has been tested, and in whom.</p>
      </header>
      <TerpeneIndex rows={rows} />
      <p className={styles.note}>
        The drawings show carbon as corners and line ends, and leave out most hydrogen. Within each group they share one scale.
      </p>
    </>
  )
}
