import type { Metadata } from 'next'
import { VERIFICATION_LABEL } from '@/components/SourceList'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers } from '@/lib/data'
import page from '@/styles/page.module.scss'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Research',
  description: 'The papers behind this site, grouped by strength of evidence, with their limitations.',
}

export default function ResearchPage() {
  return (
    <>
      <header className={page.intro}>
        <h1>Research</h1>
        <p>{papers.length} papers, grouped by study type. Each entry says what was found and what the study cannot tell you.</p>
      </header>
      <div className={page.body}>
        {EVIDENCE_ORDER.map((level) => {
          const group = papers
            .filter((paper) => paper.evidenceLevel === level)
            .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
          if (group.length === 0) return null
          return (
            <section key={level} className={styles.group}>
              <h2>{EVIDENCE_LABEL[level]}</h2>
              <ul>
                {group.map((paper) => (
                  <li key={paper.id} id={paper.id}>
                    <h3>{paper.url ? <a href={paper.url}>{paper.title}</a> : paper.title}</h3>
                    <p className={page.muted}>
                      {[
                        Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors,
                        paper.journal,
                        paper.year,
                      ]
                        .filter(Boolean)
                        .join('. ')}
                    </p>
                    <p>{paper.finding}</p>
                    {paper.limitations && <p>Limits: {paper.limitations}</p>}
                    <p className={page.muted}>Source status: {VERIFICATION_LABEL[paper.verification]}.</p>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}
