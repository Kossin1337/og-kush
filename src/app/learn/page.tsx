import type { Metadata } from 'next'
import GuidePanel from '@/components/learn/GuidePanel'
import { guides } from '@/components/learn/guides'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Guides',
  description:
    'Short guides to cannabis terpenes: the entourage effect, indica versus sativa, reading a profile, judging a study and safety signals. Every finding links to its paper.',
}

export default function LearnPage() {
  return (
    <>
      <header className={styles.intro}>
        <h1>Good questions</h1>
        <span aria-hidden="true">?</span>
        <p>Short answers to what people ask most. Every finding links to the paper it came from.</p>
      </header>
      <ul className={styles.guides}>
        {guides.map((guide, index) => (
          // First and last run the full width, the rest sit in pairs.
          <GuidePanel key={guide.slug} guide={guide} wide={index === 0 || index === guides.length - 1} />
        ))}
      </ul>
    </>
  )
}
