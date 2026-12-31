import Link from 'next/link'
import SubjectMark from '@/components/research/SubjectMark'
import { papers, terpenes } from '@/lib/data'
import { type Subject, SUBJECT_LABEL, subjectOf } from '@/lib/paperFilters'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './static.module.scss'

const COLUMNS: Subject[] = ['people', 'animals', 'cells']

export default function TestedMatrix() {
  const rows = terpenes
    .map(({ id, name }) => ({
      id,
      name,
      counts: COLUMNS.map(
        (subject) => papers.filter((paper) => paper.terpenes.includes(id) && subjectOf(paper) === subject).length,
      ),
    }))
    .sort((a, b) => {
      const index = a.counts.findIndex((count, i) => count !== b.counts[i])
      return index < 0 ? a.name.localeCompare(b.name) : (b.counts[index] ?? 0) - (a.counts[index] ?? 0)
    })
  const untested = rows.filter(({ counts }) => counts[0] === 0).length

  return (
    <div className={styles.matrix}>
      <p className={styles.lead}>
        For {untested} of these {rows.length} terpenes, our library has no study in people.
      </p>
      <p>Each dot is one paper. Pick a cell to read them.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Terpene</th>
            {COLUMNS.map((subject) => (
              <th key={subject} scope="col">
                <SubjectMark subject={subject} size={20} />
                {SUBJECT_LABEL[subject]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, counts }) => (
            <tr key={id}>
              <th scope="row">
                <Link href={`/terpenes/${id}`}>{name}</Link>
              </th>
              {counts.map((count, index) => {
                const subject = COLUMNS[index] ?? 'people'
                return (
                  <td key={subject}>
                    {count === 0 ? (
                      <span className={styles.none}>none</span>
                    ) : (
                      <Link
                        href={`/research?terpene=${id}&who=${subject}`}
                        aria-label={`${count} ${count === 1 ? 'paper' : 'papers'} on ${name}, ${SUBJECT_LABEL[subject].toLowerCase()}`}
                      >
                        {Array.from({ length: count }, (_, dot) => (
                          <span key={dot} style={{ background: terpeneColor(id) }} />
                        ))}
                      </Link>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
