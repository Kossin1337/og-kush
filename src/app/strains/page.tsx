import type { Metadata } from 'next'
import StrainExplorer from '@/components/StrainExplorer'
import { strains } from '@/lib/data'
import page from '@/styles/page.module.scss'

export const metadata: Metadata = {
  title: 'Strains',
  description: 'Browse cannabis strains by name or leading terpene, with the source of every profile.',
}

export default function StrainsPage() {
  return (
    <>
      <header className={page.intro}>
        <h1>Strains</h1>
        <p>
          A bar shows measured amounts. Dots show only the order of the main terpenes, because the source gave no numbers.
          The same name can test differently from one grower to the next.
        </p>
      </header>
      <div className={page.body}>
        <StrainExplorer strains={strains} />
      </div>
    </>
  )
}
