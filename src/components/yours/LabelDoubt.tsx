import Link from 'next/link'
import type { JarViewProps } from './JarView'
import styles from './LabelDoubt.module.scss'

const firstAuthor = (authors: string | string[] | null) =>
  (Array.isArray(authors) ? authors[0] : authors?.split(',')[0])?.replace(/ [A-Z]+$/, '')

/** How far labels were off where someone checked. Both papers are about THC: nobody we know of checked terpenes. */
export default function LabelDoubt({ doubts }: Pick<JarViewProps, 'doubts'>) {
  return (
    <section className={styles.doubt} aria-labelledby="doubt">
      <h2 id="doubt">Labels can be wrong</h2>
      <p className={styles.lead}>
        Your bloom is only as good as the numbers on the jar. These two studies checked THC. We found none that checked
        terpenes on labels.
      </p>
      {doubts.map(({ figure, paper }) => (
        <article key={paper.id}>
          <strong aria-hidden="true">{figure}</strong>
          <p>{paper.finding}</p>
          <p className={styles.limits}>{paper.limitations}</p>
          <Link href={`/research/${paper.id}`}>
            {firstAuthor(paper.authors)} and colleagues, {paper.year}
          </Link>
        </article>
      ))}
    </section>
  )
}
