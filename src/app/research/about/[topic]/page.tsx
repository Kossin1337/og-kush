import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cite, { getPaper } from '@/components/learn/Cite'
import TopicCrowd from '@/components/research/about/TopicCrowd'
import TopicWords from '@/components/research/about/TopicWords'
import { LOOK } from '@/components/research/about/look'
import { inOrder, type Side, sideOf, SIDES } from '@/components/research/about/world'
import { bloomRadius, seedAt } from '@/components/research/bloom'
import { pubmedUrl, shortCite } from '@/components/research/paperInfo'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_NOTE } from '@/components/research/studyTypes'
import SubjectMark from '@/components/research/SubjectMark'
import { EVIDENCE_LABEL } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { isFaint, RESULT_LABEL, RESULT_VERB, verdictLabel, verdictOn } from '@/lib/paperResult'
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
  const entry = toLibraryEntry(paper)
  const verdict = verdictOn(entry, topic)
  const took = TOOK_PART[id]
  const review = /review/.test(paper.evidenceLevel)
  const size = took && `${took.count.toLocaleString('en-US')} ${UNIT[took.of][took.count === 1 ? 0 : 1]}`
  // A verdict on one outcome counts only the people in it. Where nobody says how many, the study is one sheet.
  const own = verdict.about ? verdict.participants : undefined
  const people = own ?? (verdict.about || took?.of !== 'people' ? undefined : took.count)
  const pooled = people === undefined ? verdict.studies : undefined
  const unknown = people === undefined && !pooled && (verdict.about !== undefined || !took)
  return {
    id,
    text,
    verdict,
    result: verdict.result,
    faint: isFaint(verdict),
    side: sideOf(entry.substance),
    substance: entry.substance,
    count: people ?? pooled ?? (unknown ? 1 : took!.count),
    sheets: people === undefined,
    size:
      people === 1
        ? 'One person'
        : people !== undefined
          ? `${people.toLocaleString('en-US')} people`
          : pooled
            ? `${pooled} studies`
            : unknown
              ? review
                ? 'One review'
                : 'One study'
              : size!,
    erratum: paper.unreadErratum,
    note: [
      unknown &&
        verdict.about &&
        `We draw one sheet, because we could not find out how many people the result on ${verdict.about} rests on.${took ? ` The whole paper covers ${size}.` : ''}`,
      unknown && !verdict.about && 'We draw one sheet, because we could not find out how many people took part.',
      people !== undefined && took && took.count !== people && `These are the people behind the result on ${verdict.about}. The whole paper covers ${size}.`,
      pooled && `Each sheet is one of the ${pooled} studies behind the result on ${verdict.about}, because our entry does not give the number of people.${took ? ` The whole paper covers ${size}.` : ''}`,
      people === undefined && !pooled && !unknown && 'Each sheet is a whole study, because our entry does not give the number of people.',
      entry.result !== verdict.result &&
        `The paper asked other questions too. Across all of them we file it under “${RESULT_LABEL[entry.result]}”.`,
    ].filter((line) => typeof line === 'string'),
    cite: shortCite(paper),
    type: EVIDENCE_LABEL[paper.evidenceLevel],
    review,
    checked: VERIFICATION_NOTE[paper.verification].title,
    subject: entry.subject,
  }
}
type Read = ReturnType<typeof readStudy>

function Verdict({ study }: { study: Read }) {
  return (
    <p className={styles.verdict} data-result={study.result} data-side={study.side}>
      <ResultMark result={study.result} faint={study.faint} size={22} />
      {verdictLabel(study.verdict)}
    </p>
  )
}

function Source({ study }: { study: Read }) {
  return (
    <div className={styles.source}>
      <Link href={`/research/${study.id}`}>{study.cite}</Link>
      <span>
        {study.type}. {study.checked}.
      </span>
      {study.erratum && (
        <p>
          The journal has published{' '}
          <a href={pubmedUrl(study.erratum.pmid)}>a correction to this paper</a> that we could not read. Its title is
          “{study.erratum.title}”.
        </p>
      )}
      {study.note.length > 0 && (
        <details>
          <summary>About this number</summary>
          <p>{study.note.join(' ')}</p>
        </details>
      )}
    </div>
  )
}

const SIDE_TITLE: Record<Side, string> = {
  cannabis: 'With cannabis or cannabinoids',
  terpene: 'With a terpene or plant oil, no cannabis',
}

const plural = (count: number, one: string, many: string) => `${word(count)} ${count === 1 ? one : many}`
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** How many average letters wide a word is, so the longest one fills its column without breaking. */
const wide = (text: string) => [...text].reduce((sum, letter) => sum + (/[mw]/.test(letter) ? 1.55 : /[ilt]/.test(letter) ? 0.72 : 1), 0)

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
  const sheets = people.length - counted.length
  const faint = people.some((study) => study.faint)
  const longest = Math.max(...page.name.split(' ').map(wide))
  const reviews = people.filter(({ review }) => review).length
  const { arrangement, night } = LOOK[page.slug] ?? { arrangement: 'right' }
  const quiet = arrangement === 'quiet'

  const sides = SIDES.map((side) => ({ side, studies: people.filter((study) => study.side === side) })).filter(
    ({ studies }) => studies.length > 0,
  )
  const mixed = sides.length > 1
  const papersOn = (side: Side) => people.filter((study) => study.side === side).length
  const verdictsOf = (studies: Read[]) =>
    [...new Map(studies.map((study) => [study.result + study.faint, study])).values()].map(({ result, faint: pale }) => ({
      result,
      pale,
      count: studies.filter((study) => study.result === result && study.faint === pale).length,
    }))

  let step = 0
  /** On a swinging page every other step moves the words to the right. */
  const turn = () => (arrangement === 'swing' && step++ % 2 === 1 ? { 'data-turn': '' } : {})

  return (
    <article className={styles.page} data-topic={page.slug} data-arrange={arrangement} {...(night && { 'data-night': '' })}>
      <TopicCrowd
        arrangement={arrangement}
        studies={people.map(({ id, result, count, sheets: asSheets, side, faint: pale }) => ({
          id,
          result,
          count,
          sheets: asSheets,
          side,
          faint: pale,
        }))}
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
            <ul className={styles.split}>
              <li data-side="cannabis">
                {papersOn('cannabis') === 0
                  ? 'No paper in people on cannabis here'
                  : `${upper(plural(papersOn('cannabis'), 'paper', 'papers'))} in people on cannabis or cannabinoids`}
              </li>
              {papersOn('terpene') > 0 && (
                <li data-side="terpene">
                  {upper(plural(papersOn('terpene'), 'paper', 'papers'))} on a terpene or plant oil, with no cannabis
                </li>
              )}
            </ul>
          </>
        }
      >
        <section className={styles.people}>
          {!quiet && (
            <div className={styles.intro} data-step="all" {...turn()}>
              <h2>{counted.length > 0 ? 'Every seed is one person' : 'Every sheet is one study'}</h2>
              <p>
                {counted.length > 1 && (
                  <>
                    Our library holds {word(people.length)} papers in people on this question. The smallest had{' '}
                    {Math.min(...counted) === 1 ? 'one person' : `${Math.min(...counted).toLocaleString('en-US')} people`}, the largest {Math.max(...counted).toLocaleString('en-US')}.
                  </>
                )}
                {counted.length === 1 &&
                  (people.length === 1
                    ? `Our library holds one paper in people on this question, with ${counted[0]} people.`
                    : `Our library holds ${word(people.length)} papers in people on this question. Only one gives us a number of people, ${counted[0]!.toLocaleString('en-US')}.`)}
                {counted.length === 0 && <>Our library holds {word(people.length)} papers in people on this question.</>}
                {counted.length > 0 && sheets > 0 && ' A sheet is a whole study, where we do not know how many people are behind a result.'}
                {counted.length === 0 && ' Our entries do not say how many people took part.'}
                {faint && ' Faint seeds and sheets mean that the authors themselves have little certainty in the result.'}
              </p>
            </div>
          )}

          {sides.map(({ side, studies }) => (
            <div key={side} className={styles.side} data-side={side}>
              {(mixed || side === 'terpene') && (
                <div className={styles.intro} data-step={side} {...turn()}>
                  <h2>{SIDE_TITLE[side]}</h2>
                  <p>
                    {side === 'cannabis'
                      ? `${upper(plural(studies.length, 'paper', 'papers'))}. Here people got cannabis, THC, CBD or a medicine made from them, or used cannabis themselves.`
                      : `${upper(plural(studies.length, 'paper', 'papers'))}. Cannabis holds some of these substances too, but nobody here got cannabis. So ${studies.length === 1 ? 'it says' : 'they say'} nothing about what cannabis does.`}
                  </p>
                </div>
              )}
              {studies.map((study) => (
                <section key={study.id} className={styles.study} data-step={study.id} {...turn()}>
                  <h3>{study.size}</h3>
                  <Verdict study={study} />
                  <p className={styles.finding}>{study.text}</p>
                  {study.substance === 'both' && <p className={styles.given}>People got terpenes together with cannabinoids.</p>}
                  <Source study={study} />
                </section>
              ))}
            </div>
          ))}

          {people.length > 1 && !quiet && (
            <div className={styles.intro} data-step="all" {...turn()}>
              <h2>All of it at once</h2>
              {sides.map(({ side, studies }) => (
                <div key={side} className={styles.tally} data-side={side}>
                  {(mixed || side === 'terpene') && <h3>{SIDE_TITLE[side]}</h3>}
                  <ul>
                    {verdictsOf(studies).map(({ result, pale, count }) => (
                      <li key={result + pale} data-result={result}>
                        <ResultMark result={result} faint={pale} size={26} />
                        <span>
                          <b>{count}</b> {RESULT_VERB[result][count === 1 ? 0 : 1]}
                          {pale && ', with low certainty'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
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
            {SIDES.map((side) => ({ side, studies: lab.filter((study) => study.side === side) }))
              .filter(({ studies }) => studies.length > 0)
              .map(({ side, studies }) => (
                <section key={side} data-side={side}>
                  <h3>{SIDE_TITLE[side]}</h3>
                  <ul>
                    {studies.map((study) => (
                      <li key={study.id}>
                        <SubjectMark subject={study.subject} size={88} />
                        <div>
                          <Verdict study={study} />
                          <p className={styles.finding}>{study.text}</p>
                          <Source study={{ ...study, note: [] }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
          </>
        ) : (
          <h2>Our library holds no animal or cell studies on {page.name}</h2>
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
          <Link href="/research#topics">All topics and papers</Link> <Link href="/methodology#selection">How we choose and check papers</Link>
        </p>
      </nav>
    </article>
  )
}
