'use client'

import { type CSSProperties, type ReactNode, useMemo, useRef } from 'react'
import type { Subject } from '@/lib/paperFilters'
import type { Verification } from '@/lib/types'
import styles from './PaperWall.module.scss'
import SubjectMark from './SubjectMark'
import { useCrossing } from './useCrossing'

export interface WallPaper {
  id: string
  subject: Subject
  verification: Verification
}

interface Props {
  papers: WallPaper[]
  /** The page's title and lead. The wall behind it already shows where we stand. */
  children: ReactNode
  steps: { title: string; text: string }[]
}

/** As many columns as leave the last row fullest, so no few pages hang below the wall. */
const columns = (count: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index).reduce((best, next) => {
    const spare = (size: number) => Math.ceil(count / size) * size - count
    return spare(next) < spare(best) ? next : best
  })

/** What a page looks like at each step of the work. */
function stateOf({ verification }: WallPaper, step: number): string {
  const opened = verification === 'full-text' || verification === 'dataset'
  if (step === 1) return 'blank'
  if (step === 2) return 'labelled'
  if (verification === 'search-snippet') return 'excerpt'
  return opened && step !== 3 ? 'opened' : 'abstract'
}

/**
 * All papers as pages on a wall that keeps its place while the work is explained: found, labelled, compared with the
 * abstract, opened. At the end the pages that are still to be opened step forward.
 */
export default function PaperWall({ papers, children, steps }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const wide = columns(papers.length, 24, 29)
  const narrow = columns(papers.length, 12, 15)
  const at = useCrossing(root, '[data-step]', '', 50)
  const step = at ? Number(at.replace('wall-', '')) : 0
  // As they came into the library at first, sorted by how far we got at the end.
  const sorted = useMemo(() => {
    const rank: Record<Verification, number> = { 'full-text': 0, dataset: 0, abstract: 1, 'search-snippet': 2 }
    return new Map([...papers].sort((a, b) => rank[a.verification] - rank[b.verification]).map(({ id }, index) => [id, index]))
  }, [papers])

  return (
    <div ref={root} className={styles.run} style={{ '--steps': steps.length + 1 } as CSSProperties}>
      <div className={styles.stage}>
        <div className={styles.words}>
          <header data-now={step === 0 || undefined}>{children}</header>
          <ol>
            {steps.map(({ title, text }, index) => (
              <li key={title} data-now={step === index + 1 || undefined}>
                <h2>{title}</h2>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div
          className={styles.wall}
          aria-hidden="true"
          style={
            {
              '--wide': wide,
              '--narrow': narrow,
              '--rows-wide': Math.ceil(papers.length / wide),
              '--rows-narrow': Math.ceil(papers.length / narrow),
            } as CSSProperties
          }
        >
          {papers.map((paper, index) => {
            const place = step === 0 || step > 4 ? sorted.get(paper.id)! : index
            return (
              <i
                key={paper.id}
                data-state={stateOf(paper, step)}
                style={
                  {
                    '--cw': place % wide,
                    '--rw': Math.floor(place / wide),
                    '--cn': place % narrow,
                    '--rn': Math.floor(place / narrow),
                    '--wait': `${(index * 37) % 500}ms`,
                  } as CSSProperties
                }
              >
                <SubjectMark subject={paper.subject} size={24} />
              </i>
            )
          })}
        </div>
      </div>
      {/* Where each step begins in the scroll. */}
      {Array.from({ length: steps.length + 1 }, (_, index) => (
        <span key={index} id={`wall-${index}`} data-step className={styles.mark} style={{ '--at': index } as CSSProperties} />
      ))}
    </div>
  )
}
