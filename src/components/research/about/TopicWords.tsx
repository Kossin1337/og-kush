import Link from 'next/link'
import { papers } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { verdictOn } from '@/lib/paperResult'
import { type TopicPage, topicHref } from '@/lib/topicPages'
import { bloomRadius, seedAt } from '../bloom'
import { RESULT_SHAPE } from '../ResultMark'
import styles from './TopicWords.module.scss'
import { inOrder } from './world'

const entries = new Map(papers.map((paper) => [paper.id, toLibraryEntry(paper)]))

/** The verdicts on a topic as a small flower head, one seed per paper on people. */
function Head({ topic }: { topic: TopicPage }) {
  const seeds = inOrder(
    topic.people.flatMap(({ id }) => {
      const entry = entries.get(id)
      return entry ? { id, result: verdictOn(entry, topic.slug).result, count: 0, sheets: false } : []
    }),
  )
  const size = Math.max(bloomRadius(seeds.length), 1.4)
  return (
    <svg viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`} style={{ width: `${size * 0.48}em` }} aria-hidden="true" fill="currentColor">
      {seeds.map(({ id, result }, index) => (
        <g key={id} transform={`translate(${seedAt(index).join(' ')})`}>
          {RESULT_SHAPE[result]}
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
