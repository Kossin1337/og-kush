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
  /** The journal has published a correction to it. */
  corrected: boolean
}

interface Props {
  papers: WallPaper[]
  /** The page's title and lead. The wall behind it already shows where we stand. */
  children: ReactNode
  steps: { title: string; text: string }[]
}

/** How much taller than wide the place of one page is. The same number stands in the styles. */
const TALL = 1.3

/**
 * Columns that fill a space of this shape (its width divided by its height), however many papers there are. Among the sizes
 * close to that, the one that leaves the last row fullest, so no few pages hang below the wall.
 */
const columns = (count: number, shape: number) => {
  const ideal = Math.round(Math.sqrt(count * shape * TALL))
  const spare = (size: number) => Math.ceil(count / size) * size - count
  return [0, 1, -1, 2, -2, 3, -3].map((step) => ideal + step).reduce((best, next) => (spare(next) < spare(best) ? next : best))
}

/** What a page looks like at each step of the work. */
function stateOf({ verification, corrected }: WallPaper, step: number): string {
  const opened = verification === 'full-text' || verification === 'dataset'
  if (step === 1) return 'blank'
  if (step === 2) return 'labelled'
  if (step === 5 && corrected) return 'corrected'
  if (verification === 'search-snippet') return 'excerpt'
  return opened && step !== 3 ? 'opened' : 'abstract'
}

/**
 * All papers as pages on a wall that keeps its place while the work is explained: found, labelled, compared with the
 * abstract, opened, and asked about again, where the corrected ones light up. At the end the pages that are still to be opened step forward.
 */
export default function PaperWall({ papers, children, steps }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const wide = columns(papers.length, 3.3)
  const narrow = columns(papers.length, 1.05)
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
            const place = step === 0 || step > 5 ? sorted.get(paper.id)! : index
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
