'use client'

import Link from 'next/link'
import { useState } from 'react'
import styles from './LabelQuiz.module.scss'

export interface QuizProfile {
  id: string
  name: string
  type: string
  /** Shares of the measured terpenes, highest first. */
  shares: { id: string; name: string; share: number; color: string }[]
}

interface Props {
  profiles: QuizProfile[]
  /** Percent of the profile the first indica has in common with the other label, and with the other indica. */
  overlap: { withOther: number; withIndica: number }
}

const LETTERS = ['A', 'B', 'C']
const percent = (share: number) => `${Math.round(share * 100)}%`

export default function LabelQuiz({ profiles, overlap }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  const odd = profiles.find(({ type }) => type !== 'indica')
  const [first, second] = profiles.filter(({ type }) => type === 'indica')
  if (!odd || !first || !second) return null

  const explanation = (
    <p>
      {first.name}, listed as an indica, has {overlap.withOther}% of its terpene mix in common with {odd.name}, a{' '}
      {odd.type}. It has only {overlap.withIndica}% in common with {second.name}, the other indica. Three strains prove
      nothing by themselves, but they show how a label can mislead.
    </p>
  )

  return (
    <div className={styles.quiz}>
      <p className={styles.ask}>Two of these three flowers are listed as indica. Which one is not?</p>
      <ul>
        {profiles.map((profile, index) => (
          <li key={profile.id} data-picked={picked === profile.id || undefined}>
            <div className={styles.name}>
              <h3>{picked ? <Link href={`/strains/${profile.id}`}>{profile.name}</Link> : `Flower ${LETTERS[index]}`}</h3>
              {picked && <p>Listed as {profile.type}</p>}
            </div>
            <div>
              <div className={styles.bar} aria-hidden="true">
                {profile.shares.map(({ id, share, color }) => (
                  <span key={id} style={{ flexGrow: share, background: color }} />
                ))}
              </div>
              <p className={styles.legend}>
                {profile.shares.slice(0, 3).map(({ id, name, share, color }) => (
                  <span key={id}>
                    <i style={{ background: color }} />
                    {name} {percent(share)}
                  </span>
                ))}
              </p>
            </div>
            {!picked && (
              <button type="button" onClick={() => setPicked(profile.id)}>
                Pick {LETTERS[index]}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className={styles.answer} aria-live="polite">
        {picked ? (
          <>
            <h3>{picked === odd.id ? `Yes, it is ${odd.name}` : `It is ${odd.name}`}</h3>
            {explanation}
            <button type="button" onClick={() => setPicked(null)}>
              Hide the answer
            </button>
          </>
        ) : (
          <details>
            <summary>Show the answer without guessing</summary>
            {explanation}
          </details>
        )}
      </div>
    </div>
  )
}
