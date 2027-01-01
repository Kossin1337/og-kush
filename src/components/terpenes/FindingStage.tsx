'use client'

import { type ReactNode, useRef } from 'react'
import type { Figure } from '@/components/research/crowds'
import ResultMark from '@/components/research/ResultMark'
import { useCrossing } from '@/components/research/useCrossing'
import { type Subject } from '@/lib/paperFilters'
import type { PaperResult } from '@/lib/paperResult'
import styles from './FindingStage.module.scss'

export interface StageFinding {
  id: string
  subject: Subject
  result: PaperResult
  /** "Mixed result", or empty for an ordinary effect. */
  label: string
  figure: Figure
}

interface Props {
  findings: StageFinding[]
  /** "In people", "In animals". Groups without findings are left out, except people. */
  headings: Record<Subject, string>
  /** The flat drawing of the molecule. */
  sketch: ReactNode
  /** The findings in full, drawn on the server. Each carries the id used here. */
  children: ReactNode
}

const NOBODY = 'nobody'
const MOLECULE = 'molecule'

/**
 * Beside each finding stands what it rests on: one toy for every person who took part, or the animals, the cells, the papers.
 * The further the studies get from people, the closer the view comes, until only the molecule is left. The panel takes the
 * sign of each result: the terpene's colour for an effect, half of it for a mixed result, dark for "no effect", red for harm.
 */
export default function FindingStage({ findings, headings, sketch, children }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const crossed = useCrossing(root, '[data-finding]')
  const noPeople = findings[0]?.subject !== 'people'
  // Before the first finding the panel stands at people, even when nobody studied them.
  const now = findings.find(({ id }) => id === crossed) ?? (noPeople ? undefined : findings[0])
  const subject: Subject = now?.subject ?? 'people'
  const result = now?.result ?? 'none'
  const label = now?.label ?? 'No study yet'

  // Each picture once, in the order in which the findings call them.
  const nameOf = ({ figure }: StageFinding) => figure.file ?? MOLECULE
  const scenes = [...new Set([...(noPeople ? [NOBODY] : []), ...findings.map(nameOf)])]
  const at = scenes.indexOf(now ? nameOf(now) : NOBODY)

  return (
    <div ref={root} className={styles.run}>
      <div className={styles.panel} data-result={result} aria-hidden="true">
        <div className={styles.view}>
          {scenes.map((scene, place) => (
            <span key={scene} className={styles.scene} data-at={place < at ? 'past' : place > at ? 'next' : 'now'}>
              {scene === MOLECULE ? (
                sketch
              ) : scene === NOBODY ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1.1 1.1" strokeLinecap="round">
                  <circle cx="12" cy="7" r="4.6" />
                  <path d="M3 22c0-5.8 3.8-9 9-9s9 3.2 9 9z" />
                </svg>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
                <img src={`/figures/${scene}.webp`} alt="" width={900} height={900} loading="lazy" />
              )}
            </span>
          ))}
        </div>
        <p className={styles.where}>
          <strong>{headings[subject]}</strong>
          {now?.figure.caption && <span className={styles.who}>{now.figure.caption}</span>}
          <span>
            {result !== 'none' && <ResultMark result={result} size={18} />}
            {label}
          </span>
        </p>
        <ol className={styles.marks}>
          {findings.map((finding) => (
            <li key={finding.id} data-now={finding.id === now?.id || undefined}>
              <ResultMark result={finding.result} size={22} />
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.list}>{children}</div>
    </div>
  )
}
