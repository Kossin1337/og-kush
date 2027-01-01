import Link from 'next/link'
import { papers } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { isFaint, nobodyCompared, verdictOn } from '@/lib/paperResult'
import { type TopicPage, topicHref } from '@/lib/topicPages'
import { bloomRadius, seedAt } from '../bloom'
import { FAINT_SHAPE, RESULT_SHAPE } from '../ResultMark'
import styles from './TopicWords.module.scss'
import { inOrder, sideOf } from './world'

const entries = new Map(papers.map((paper) => [paper.id, { ...toLibraryEntry(paper), alone: nobodyCompared(paper) }]))

/** The verdicts on a topic as a small flower head, one seed per paper on people that asked about it. Violet: no cannabis in it. */
function Head({ topic }: { topic: TopicPage }) {
  const seeds = inOrder(
    topic.people.flatMap(({ id, beside }) => {
      const entry = entries.get(id)
      if (!entry || beside) return []
      const verdict = verdictOn(entry, topic.slug)
      return { id, result: verdict.result, faint: isFaint(verdict) || entry.alone, side: sideOf(entry.substance), count: 0, sheets: false }
    }),
  )
  const size = Math.max(bloomRadius(seeds.length), 1.4)
  return (
    <svg viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`} style={{ width: `${size * 0.48}em` }} aria-hidden="true" fill="currentColor">
      {seeds.map(({ id, result, faint, side }, index) => (
        <g key={id} data-side={side} transform={`translate(${seedAt(index).join(' ')})`}>
          {(faint ? FAINT_SHAPE : RESULT_SHAPE)[result]}
        </g>
      ))}
    </svg>
  )
}

/** Topics as large words in running lines. Each leads to its page. */
export default function TopicWords({ topics }: { topics: TopicPage[] }) {
  return (
    <ul className={styles.words}>
      {topics.map((topic) => (
        <li key={topic.slug}>
          <Link href={topicHref(topic.slug)}>
            {topic.name}
            <Head topic={topic} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
