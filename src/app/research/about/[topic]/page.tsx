import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cite, { getPaper } from '@/components/learn/Cite'
import TopicCrowd from '@/components/research/about/TopicCrowd'
import TopicWords from '@/components/research/about/TopicWords'
import { inOrder } from '@/components/research/about/world'
import { bloomRadius, seedAt } from '@/components/research/bloom'
import { shortCite } from '@/components/research/paperInfo'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_NOTE } from '@/components/research/studyTypes'
import SubjectMark from '@/components/research/SubjectMark'
import { EVIDENCE_LABEL } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { RESULT_LABEL, RESULT_VERB, verdictLabel, verdictOn } from '@/lib/paperResult'
import { isCited, type Line, TOOK_PART, topicHref, TOPIC_PAGES, topicPage, type TopicStudy } from '@/lib/topicPages'
import styles from './page.module.scss'

type Props = { params: Promise<{ topic: string }> }

export const dynamicParams = false
export const generateStaticParams = () => TOPIC_PAGES.map(({ slug }) => ({ topic: slug }))

const textOf = (line: Line) => (isCited(line) ? line.text : line.note)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = topicPage((await params).topic)
  if (!page) return {}
  return {
    title: `What do we know about cannabis and ${page.name}?`,
    description: page.answer.map(textOf).join(' ').slice(0, 300),
    alternates: { canonical: topicHref(page.slug) },
  }
}

const UNIT = {
  people: ['person', 'people'],
  studies: ['study', 'studies'],
  reports: ['report', 'reports'],
  reviews: ['pooled analysis', 'pooled analyses'],
} as const

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const word = (count: number) => NUMBERS[count] ?? String(count)

/** Everything a page shows about one paper. */
function readStudy({ id, text }: TopicStudy, topic: string) {
  const paper = getPaper(id)
  const { result: whole } = toLibraryEntry(paper)
  const verdict = verdictOn({ id, result: whole }, topic)
  const took = TOOK_PART[id]
  return {
    id,
    text,
    verdict,
    result: verdict.result,
    /** Said as well when this page is about one outcome of a paper that got another verdict. */
    whole: whole === verdict.result ? null : whole,
    count: took?.count ?? 1,
    sheets: took?.of !== 'people',
    size: took ? `${took.count.toLocaleString('en-US')} ${UNIT[took.of][took.count === 1 ? 0 : 1]}` : 'Size not in our entry',
    cite: shortCite(paper),
    type: EVIDENCE_LABEL[paper.evidenceLevel],
    checked: VERIFICATION_NOTE[paper.verification].title,
    subject: toLibraryEntry(paper).subject,
  }
}
type Read = ReturnType<typeof readStudy>

function Verdict({ study }: { study: Read }) {
  return (
    <p className={styles.verdict} data-result={study.result}>
      <ResultMark result={study.result} size={22} />
      {verdictLabel(study.verdict)}
    </p>
  )
}

function Source({ study }: { study: Read }) {
  return (
    <p className={styles.source}>
      <Link href={`/research/${study.id}`}>{study.cite}</Link>
      <span>
        {study.type}. {study.checked}.{study.verdict.about && ' Its size is for the whole paper, not for this outcome alone.'}
        {study.whole && ` The paper as a whole: ${RESULT_LABEL[study.whole].toLowerCase()}.`}
      </span>
    </p>
  )
}

/** A flower head whose middle is empty: the seeds that would hold an answer are missing. */
const EMPTY_FROM = 190
const EMPTY_TO = 330
const EMPTY = Array.from({ length: EMPTY_TO - EMPTY_FROM }, (_, index) => seedAt(EMPTY_FROM + index))
const rim = bloomRadius(EMPTY_TO)
const EMPTY_PATH = EMPTY.map(([x, y]) => `M${(x - 0.33).toFixed(2)} ${y.toFixed(2)}a.33.33 0 1 0 .66 0a.33.33 0 1 0-.66 0`).join('')

export default async function TopicRoute({ params }: Props) {
  const page = topicPage((await params).topic)
  if (!page) notFound()

  const people = inOrder(page.people.map((study) => readStudy(study, page.slug)))
  const lab = page.lab.map((study) => readStudy(study, page.slug))
  const counted = people.filter(({ sheets }) => !sheets).map(({ count }) => count)
  const sheets = people.filter((study) => study.sheets).length
  const longest = Math.max(...page.name.split(' ').map(({ length }) => length))
  const tally = [...new Set(people.map(({ result }) => result))].map((result) => ({
    result,
    count: people.filter((study) => study.result === result).length,
  }))
  const reviews = people.filter(({ type }) => /review/i.test(type)).length

  return (
    <article className={styles.page}>
      <TopicCrowd
        studies={people.map(({ id, result, count, sheets: asSheets }) => ({ id, result, count, sheets: asSheets }))}
        opening={
          <>
            <h1 style={{ '--longest': longest } as React.CSSProperties}>
              What do we know about cannabis and <span>{page.name}?</span>
            </h1>
            <div className={styles.answer}>
              {page.answer.map((line) => (
                <p key={textOf(line)}>
                  {textOf(line)} {isCited(line) && <Cite ids={line.cites} />}
                </p>
              ))}
            </div>
          </>
        }
      >
        <section className={styles.people}>
          <div className={styles.intro} data-step="all">
            <h2>{counted.length > 0 ? 'Every seed is one person' : 'Every sheet is one study'}</h2>
            <p>
              {counted.length > 1 && (
                <>
                  Our library holds {word(people.length)} papers in people on this question. The smallest had{' '}
                  {Math.min(...counted).toLocaleString('en-US')} people, the largest {Math.max(...counted).toLocaleString('en-US')}.
                </>
              )}
              {counted.length === 1 &&
                (people.length === 1
                  ? `Our library holds one paper in people on this question, with ${counted[0]} people.`
                  : `Our library holds ${word(people.length)} papers in people on this question. Only one gives us a number of people, ${counted[0]!.toLocaleString('en-US')}.`)}
              {counted.length === 0 && <>Our library holds {word(people.length)} papers in people on this question.</>}
              {counted.length > 0 && sheets > 0 && ' A sheet is a whole study or pooled analysis, where our entry does not say how many people took part.'}
              {counted.length === 0 && ' Our entries do not say how many people took part.'} Numbers are for the whole paper, which
              may have asked other things too.
            </p>
          </div>

          {people.map((study) => (
            <section key={study.id} className={styles.study} data-step={study.id}>
              <h3>{study.size}</h3>
              <Verdict study={study} />
              <p className={styles.finding}>{study.text}</p>
              <Source study={study} />
            </section>
          ))}

          {people.length > 1 && (
            <div className={styles.intro} data-step="all">
              <h2>All of it at once</h2>
              <ul className={styles.tally}>
                {tally.map(({ result, count }) => (
                  <li key={result} data-result={result}>
                    <ResultMark result={result} size={26} />
                    <span>
                      <b>{count}</b> {RESULT_VERB[result][count === 1 ? 0 : 1]}
                    </span>
                  </li>
                ))}
              </ul>
              <p>
                Size is not proof. A large survey can mislead, and a small careful trial can be right.
                {reviews > 1 && ' Reviews can count the same studies twice, so the people here do not add up to one number.'}
              </p>
            </div>
          )}
        </section>
      </TopicCrowd>

      <section className={styles.lab}>
        {lab.length > 0 ? (
          <>
            <h2>In animals and cells</h2>
            <p className={styles.lead}>These show what might be worth testing. They do not show what happens in people.</p>
            <ul>
              {lab.map((study) => (
                <li key={study.id}>
                  <SubjectMark subject={study.subject} size={88} />
                  <div>
                    <Verdict study={study} />
                    <p className={styles.finding}>{study.text}</p>
                    <Source study={study} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <h2>We hold no animal or cell studies on {page.name}</h2>
        )}
      </section>

      <section className={styles.gaps}>
        <h2>What our library cannot answer</h2>
        <ul>
          {page.gaps.map((line) => (
            <li key={textOf(line)}>
              <svg viewBox={`${-rim} ${-rim} ${rim * 2} ${rim * 2}`} aria-hidden="true">
                <path d={EMPTY_PATH} fill="none" stroke="currentColor" strokeWidth="0.15" />
              </svg>
              <p>
                {textOf(line)} {isCited(line) && <Cite ids={line.cites} />}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.safety}>
        <h2>Safety</h2>
        <ul>
          {page.safety.map((line) => (
            <li key={line.text}>
              <ResultMark result="safety" size={40} />
              <p>
                {line.text} <Cite ids={line.cites} />
              </p>
            </li>
          ))}
        </ul>
        <p className={styles.doctor}>
          This page reports studies. It is not medical advice, and no study here tells you what to take. Talk to a doctor or
          pharmacist before you use cannabis for your health, above all if you take other medicines.
        </p>
      </section>

      <nav className={styles.next} aria-labelledby="next-topics">
        <h2 id="next-topics">What do we know about…</h2>
        <TopicWords topics={page.next.flatMap((slug) => topicPage(slug) ?? [])} />
        <p>
          <Link href="/research#topics">All topics and papers</Link> <Link href="/methodology">How we choose and check papers</Link>
        </p>
      </nav>
    </article>
  )
}
