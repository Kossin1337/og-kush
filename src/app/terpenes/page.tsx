import type { Metadata } from 'next'
import Link from 'next/link'
import SourceList from '@/components/SourceList'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers, terpenes } from '@/lib/data'
import { terpeneColor } from '@/lib/terpeneColors'
import page from '@/styles/page.module.scss'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Terpenes',
  description: 'What research says about cannabis terpenes, with human trials separated from animal and cell studies.',
}

export default function TerpenesPage() {
  return (
    <>
      <header className={page.intro}>
        <h1>Terpenes</h1>
        <p>
          The label in front of each finding tells you what kind of study it came from. Results in animals or cells do not
          show that the same thing happens in people.
        </p>
      </header>
      <div className={page.body}>
        {terpenes.map((terpene) => (
          <article key={terpene.id} id={terpene.id} className={styles.terpene}>
            <div>
              <h2>
                <span className={styles.swatch} style={{ background: terpeneColor(terpene.id) }} />
                {terpene.name}
              </h2>
              {terpene.aroma.length > 0 && <p>Aroma: {terpene.aroma.join(', ')}</p>}
              {terpene.alsoFoundIn.length > 0 && (
                <p className={page.muted}>Also found in {terpene.alsoFoundIn.join(', ')}</p>
              )}
            </div>
            <div>
              {terpene.evidence.length === 0 && <p>No sourced findings yet.</p>}
              <ul className={styles.evidence}>
                {[...terpene.evidence]
                  .sort((a, b) => EVIDENCE_ORDER.indexOf(a.evidenceLevel) - EVIDENCE_ORDER.indexOf(b.evidenceLevel))
                  .map((item) => (
                    <li key={item.claim}>
                      <strong>{EVIDENCE_LABEL[item.evidenceLevel]}</strong>
                      <p>{item.claim}</p>
                      <p className={styles.papers}>
                        {item.paperIds.map((id) => (
                          <Link key={id} href={`/research#${id}`}>
                            {papers.find((paper) => paper.id === id)?.title ?? id}
                          </Link>
                        ))}
                      </p>
                    </li>
                  ))}
              </ul>
              <SourceList sources={terpene.sources} />
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
