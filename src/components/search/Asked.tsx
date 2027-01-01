'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { askedFor } from '@/lib/asked'
import styles from './Asked.module.scss'

const never = () => () => {}

/** Repeats the question someone searched for, and says what this page can and cannot answer. Empty for everyone else. */
export default function Asked({ href }: { href: string }) {
  const asked = useSyncExternalStore(never, () => askedFor(href), () => null)
  if (!asked) return null
  const { question, word, papers, strain, gap } = asked
  return (
    <p className={styles.asked}>
      You asked &ldquo;{question}&rdquo;. {strain ? 'We do not recommend strains for health. ' : ''}
      {gap ? (
        gap
      ) : word ? (
        <Link href={`/research?q=${encodeURIComponent(word)}`}>{papers === 1 ? `One paper mentions ${word}` : `${papers} papers mention ${word}`}</Link>
      ) : (
        'This is what we hold on the topic. It may not answer exactly that.'
      )}
    </p>
  )
}
