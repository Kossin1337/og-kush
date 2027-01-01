import Link from 'next/link'
import SubjectMark from '@/components/research/SubjectMark'
import { findingsFor, humanReach, type HumanReach } from '@/components/terpenes/findings'
import { papers, terpenes } from '@/lib/data'
import { type Subject, SUBJECT_LABEL, subjectOf } from '@/lib/paperFilters'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './static.module.scss'

const COLUMNS: Subject[] = ['people', 'animals', 'cells']
const REACH: HumanReach[] = ['alone', 'mixture', 'none']

export default function TestedMatrix() {
  const rows = terpenes
    .map((terpene) => ({ ...terpene, human: humanReach(findingsFor(terpene, papers)) }))
    .map(({ id, name, human }) => ({
      id,
      name,
      human,
      counts: COLUMNS.map(
        (subject) => papers.filter((paper) => paper.terpenes.includes(id) && subjectOf(paper) === subject).length,
      ),
    }))
    .sort((a, b) => {
      if (a.human !== b.human) return REACH.indexOf(a.human) - REACH.indexOf(b.human)
      const index = a.counts.findIndex((count, i) => count !== b.counts[i])
      return index < 0 ? a.name.localeCompare(b.name) : (b.counts[index] ?? 0) - (a.counts[index] ?? 0)
    })
  const count = (reach: HumanReach) => rows.filter(({ human }) => human === reach).length
  const mixed = rows.filter(({ human }) => human === 'mixture').map(({ name }) => name.toLowerCase())

  return (
    <div className={styles.matrix}>
      <p className={styles.lead}>
        {count('alone')} of these {rows.length} terpenes were studied in people on their own. {count('none')} were not
        studied in people at all.
      </p>
      <p>
        {mixed.length > 0 && `People got ${mixed.join(' and ')} only as part of a mixture, drawn as a ring. `}Each dot is
        one paper. Pick a cell to read them.
      </p>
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
          {rows.map(({ id, name, human, counts }) => (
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
                        aria-label={`${count} ${count === 1 ? 'paper' : 'papers'} on ${name}, ${SUBJECT_LABEL[subject].toLowerCase()}${subject === 'people' && human === 'mixture' ? ', as part of a mixture' : ''}`}
                      >
                        {Array.from({ length: count }, (_, dot) => (
                          <span
                            key={dot}
                            style={
                              subject === 'people' && human === 'mixture'
                                ? { border: `4px solid ${terpeneColor(id)}` }
                                : { background: terpeneColor(id) }
                            }
                          />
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
