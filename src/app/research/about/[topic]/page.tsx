import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cite, { getPaper } from '@/components/learn/Cite'
import TopicCrowd from '@/components/research/about/TopicCrowd'
import TopicWords from '@/components/research/about/TopicWords'
import { EXHIBITS } from '@/components/research/about/exhibits'
import FirstTime from '@/components/research/about/FirstTime'
import { LOOK } from '@/components/research/about/look'
import { inOrder, ORDER, type Side, sideOf, SIDES } from '@/components/research/about/world'
import { bloomRadius, seedAt } from '@/components/research/bloom'
import { pubmedUrl, shortCite } from '@/components/research/paperInfo'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_NOTE } from '@/components/research/studyTypes'
import SubjectMark from '@/components/research/SubjectMark'
import Asked from '@/components/search/Asked'
import { EVIDENCE_LABEL } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { isFaint, type PaperResult, RESULT_LABEL, RESULT_VERB, verdictLabel, verdictOn } from '@/lib/paperResult'
import { wholeSentences } from '@/lib/paperSentence'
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
    description: wholeSentences(page.answer.map(textOf).join(' '), 300),
    alternates: { canonical: topicHref(page.slug) },
  }
}

const UNIT = {
  people: ['person', 'people'],
  studies: ['study', 'studies'],
  reports: ['report', 'reports'],
  reviews: ['pooled analysis', 'pooled analyses'],
} as const

/** With more people than this, one seed each would make every other study on the page invisible. */
const DRAWABLE = 50_000

const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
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
  const crowded = people !== undefined && people > DRAWABLE
  const unknown = people === undefined && !pooled && (verdict.about !== undefined || !took)
  return {
    id,
    text,
    verdict,
    result: verdict.result,
    faint: isFaint(verdict),
    side: sideOf(entry.substance),
    substance: entry.substance,
    count: crowded ? 1 : (people ?? pooled ?? (unknown ? 1 : took!.count)),
    sheets: people === undefined || crowded,
    known: people !== undefined || Boolean(pooled) || !unknown,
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
    interests: paper.interests,
    note: [
      crowded && 'We draw one sheet, because one seed for each of them would make the other studies too small to see.',
      unknown &&
        verdict.about &&
        `We draw one sheet, because we could not find out how many people the result on ${verdict.about} rests on.${took ? ` The whole paper covers ${size}.` : ''}`,
      unknown && !verdict.about && 'We draw one sheet, because we could not find out how many people took part.',
      people !== undefined &&
        took &&
        took.count !== people &&
        `These are the people behind the result on ${verdict.about}. The whole paper covers ${size}.`,
      pooled &&
        `Each sheet is one of the ${pooled} studies behind the result on ${verdict.about}, because our entry does not give the number of people.${took ? ` The whole paper covers ${size}.` : ''}`,
      people === undefined &&
        !pooled &&
        !unknown &&
        'Each sheet is a whole study, because our entry does not give the number of people.',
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

/** The only study with its verdict has a screen of its own. */
function Alone({ study }: { study: Read }) {
  return (
    <section className={styles.study} data-step={study.id} data-sheets={study.sheets || undefined}>
      <h3>{study.size}</h3>
      <Verdict study={study} />
      <p className={styles.finding}>{study.text}</p>
      {study.substance === 'both' && <p className={styles.given}>People got terpenes together with cannabinoids.</p>}
      <Source study={study} />
    </section>
  )
}

function Source({ study }: { study: Read }) {
  return (
    <div className={styles.source}>
      {study.interests && <p>{study.interests}</p>}
      <Link href={`/research/${study.id}`}>{study.cite}</Link>
      <span>
        {study.type}. {study.checked}.
      </span>
      {study.erratum && (
        <p>
          The journal has published <a href={pubmedUrl(study.erratum.pmid)}>a correction to this paper</a> that we could not read.
          Its title is “{study.erratum.title}”.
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
  terpene: 'Terpenes, plant oils and mixtures, no cannabis',
}

/** "Four …" above the studies with the same verdict. */
const FOUND: Record<PaperResult, string> = {
  null: 'found no clear effect',
  mixed: 'had mixed results',
  effect: 'found an effect',
  measured: 'measure or describe',
  safety: 'found harm, or a sign of it',
}

const plural = (count: number, one: string, many: string) => `${word(count)} ${count === 1 ? one : many}`
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** How many average letters wide a word is, so the longest one fills its column without breaking. */
const wide = (text: string) =>
  [...text].reduce((sum, letter) => sum + (/[mw]/.test(letter) ? 1.55 : /[dnp]/.test(letter) ? 1.1 : /[ilt]/.test(letter) ? 0.72 : 1), 0)

/** A flower head whose middle is empty: the seeds that would hold an answer are missing. */
const EMPTY_FROM = 236
const EMPTY_TO = 330
/** How large the words in a ring can be, in percent of its width. A cited paper takes the room of a few words. */
const ringSize = (line: Line) => {
  const letters = textOf(line).length + (isCited(line) ? line.cites.length * 22 : 0)
  return Math.min(5.2, Math.round(620 / Math.sqrt(letters)) / 10).toFixed(1)
}
const EMPTY = Array.from({ length: EMPTY_TO - EMPTY_FROM }, (_, index) => seedAt(EMPTY_FROM + index))
const rim = bloomRadius(EMPTY_TO)
const EMPTY_PATH = EMPTY.map(([x, y]) => `M${(x - 0.33).toFixed(2)} ${y.toFixed(2)}a.33.33 0 1 0 .66 0a.33.33 0 1 0-.66 0`).join(
  '',
)

export default async function TopicRoute({ params }: Props) {
  const page = topicPage((await params).topic)
  if (!page) notFound()

  const people = inOrder(page.people.map((study) => readStudy(study, page.slug)))
  const lab = page.lab.map((study) => readStudy(study, page.slug))
  const counted = people.filter(({ sheets }) => !sheets).map(({ count }) => count)
  const sheets = people.filter((study) => study.sheets)
  const pooled = sheets.some(({ count }) => count > 1)
  const faint = people.some((study) => study.faint)
  // A short name stays on one line.
  const longest = Math.max(...(page.name.length < 11 ? [page.name] : page.name.split(' ')).map(wide))
  const reviews = people.filter(({ review }) => review).length
  const { arrangement, night } = LOOK[page.slug] ?? { arrangement: 'right' }
  const quiet = arrangement === 'quiet'

  const sides = SIDES.map((side) => ({ side, studies: people.filter((study) => study.side === side) })).filter(
    ({ studies }) => studies.length > 0,
  )
  const mixed = sides.length > 1
  const papersOn = (side: Side) => people.filter((study) => study.side === side).length
  const verdictsOf = (studies: Read[]) =>
    [...new Set(studies.map(({ result }) => result))].map((result) => {
      const same = studies.filter((study) => study.result === result)
      return {
        result,
        count: same.length,
        pale: same.filter((study) => study.faint).length,
        small: same.filter(({ verdict }) => verdict.effectSize).length,
      }
    })

  const opening = (
    <>
      <Asked href={topicHref(page.slug)} />
      <h1 style={{ '--longest': longest } as React.CSSProperties}>
        What do we know about cannabis and <span>{page.name.length < 11 ? page.name.replace(' ', '\u00a0') : page.name}?</span>
      </h1>
      <div className={styles.answer}>
        {page.answer.map((line) => (
          <p key={textOf(line)}>
            {textOf(line)} {isCited(line) && <Cite ids={line.cites} />}
          </p>
        ))}
      </div>
      <section className={styles.safety} aria-labelledby="safety">
        <h2 id="safety">Safety</h2>
        <ul>
          {page.safety.map((line) => (
            <li key={line.text}>
              <ResultMark result="safety" size={22} />
              <p>
                {line.text} <Cite ids={line.cites} />
              </p>
            </li>
          ))}
        </ul>
        <p>
          This page reports studies and is not medical advice. Talk to a doctor or pharmacist before you use cannabis for your
          health, above all if you take other medicines.
        </p>
      </section>
      <ul className={styles.split}>
        <li data-side="cannabis">
          {papersOn('cannabis') === 0
            ? 'No paper in people on cannabis here'
            : `${upper(plural(papersOn('cannabis'), 'paper', 'papers'))} in people on cannabis or cannabinoids`}
        </li>
        {papersOn('terpene') > 0 && (
          <li data-side="terpene">
            {upper(plural(papersOn('terpene'), 'paper', 'papers'))} on a terpene, plant oil or mixture, with no cannabis
          </li>
        )}
      </ul>
    </>
  )
  const exhibit = EXHIBITS[page.slug]

  return (
    <article
      className={styles.page}
      data-topic={page.slug}
      data-arrange={arrangement}
      data-place={exhibit?.place}
      {...(night && { 'data-night': '' })}
    >
      {exhibit && (
        <>
          <div className={styles.front}>
            <div className={styles.words}>{opening}</div>
            <exhibit.Drawing />
          </div>
          <section className={styles.papers}>
            <h2>{upper(plural(people.length, 'paper', 'papers'))} in people</h2>
            {sides.map(({ side, studies }) => (
              <div key={side} data-side={side}>
                {side === 'terpene' && (
                  <p className={styles.lead}>
                    {upper(plural(studies.length, 'paper', 'papers'))} on a terpene, plant oil or mixture. Nobody here got
                    cannabis, so {studies.length === 1 ? 'it says' : 'they say'} nothing about what cannabis does.
                  </p>
                )}
                {ORDER.map((result) => studies.filter((study) => study.result === result))
                  .filter((same) => same.length > 0)
                  .map((same) => (
                    <section key={same[0]!.result} data-result={same[0]!.result} data-few={same.length < 2 || undefined}>
                      <h3>
                        <ResultMark result={same[0]!.result} faint={same.every((study) => study.faint)} size={72} />
                        {upper(word(same.length))}{' '}
                        {same.length === 1 && same[0]!.result === 'measured' ? 'measures or describes' : FOUND[same[0]!.result]}
                      </h3>
                      <ul>
                        {same.map((study) => (
                          <li key={study.id}>
                            <h4>{study.size}</h4>
                            {verdictLabel(study.verdict) !== RESULT_LABEL[study.result] && <Verdict study={study} />}
                            <p className={styles.finding}>{study.text}</p>
                            {study.substance === 'both' && (
                              <p className={styles.given}>People got terpenes together with cannabinoids.</p>
                            )}
                            <Source
                              study={{ ...study, note: study.note.filter((line) => !/^(We draw|Each sheet)/.test(line)) }}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
              </div>
            ))}
          </section>
        </>
      )}
      {arrangement !== 'own' && (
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
          opening={opening}
        >
          <section className={styles.people}>
            {!quiet && (
              <div className={styles.intro} data-step="all">
                <FirstTime
                  path={page.slug}
                  full={
                    <>
                      <h2>{counted.length > 0 ? 'Every seed is one person' : 'Every sheet is one study'}</h2>
                      <p>
                        Our library holds {people.length === 1 ? 'one paper' : `${word(people.length)} papers`} in people on this
                        question.
                        {sheets.length > 0 &&
                          counted.length > 0 &&
                          (pooled
                            ? ' A sheet is a whole study, where we cannot draw the people behind a result.'
                            : ' A sheet is a whole paper, where we cannot draw the people behind a result.')}
                        {counted.length === 0 && ' Our entries do not say how many people took part.'}
                        {faint && ' Faint means that the authors themselves have little certainty in the result.'}
                      </p>
                    </>
                  }
                  short={
                    <>
                      <h2>{upper(plural(people.length, 'paper', 'papers'))} in people</h2>
                      <p>
                        {counted.length > 0 ? 'A seed is a person, a sheet a whole study.' : 'A sheet is a whole study.'} Size is
                        not proof.
                        {faint && ' Faint means little certainty.'}
                      </p>
                    </>
                  }
                />
                <div className={styles.tallies}>
                  {sides.map(({ side, studies }) => (
                    <div key={side} className={styles.tally} data-side={side}>
                      {(mixed || side === 'terpene') && <h3>{SIDE_TITLE[side]}</h3>}
                      <ul>
                        {verdictsOf(studies).map(({ result, pale, small, count }) => (
                          <li key={result} data-result={result}>
                            <ResultMark result={result} faint={pale === count} size={24} />
                            <span>
                              <b>{count}</b> {RESULT_VERB[result][count === 1 ? 0 : 1]}
                              {small > 0 &&
                                (small < count
                                  ? `, ${word(small)} of them small`
                                  : count === 1
                                    ? ', a small one'
                                    : ', all small')}
                              {pale > 0 && (pale === count ? ', with low certainty' : `, ${word(pale)} with low certainty`)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <FirstTime
                  path={page.slug}
                  full={
                    <p>
                      Size is not proof. A large survey can mislead, and a small careful trial can be right.
                      {reviews > 1 &&
                        ' Reviews can count the same studies twice, so the people here do not add up to one number.'}
                    </p>
                  }
                  short={null}
                />
              </div>
            )}

            {sides.map(({ side, studies }) => {
              const sheetIds = studies.filter((study) => study.sheets).map(({ id }) => id)
              return (
                <div key={side} className={styles.side} data-side={side}>
                  {side === 'terpene' && (
                    <div className={styles.aside} data-step={side}>
                      <h2>{SIDE_TITLE[side]}</h2>
                      <p>
                        {upper(plural(studies.length, 'paper', 'papers'))}. Cannabis holds some of these substances too, but
                        nobody here got cannabis. So {studies.length === 1 ? 'it says' : 'they say'} nothing about what cannabis
                        does.
                      </p>
                    </div>
                  )}
                  {ORDER.map((result) => studies.filter((study) => study.result === result)).map((same) => {
                    if (same.length < 2) return same.map((study) => <Alone key={study.id} study={study} />)
                    const ids = same.map(({ id }) => id)
                    // Sheets lie together, away from the people, and are too small to read from there.
                    const stepOf = ({ sheets: asSheets }: Read) =>
                      ids.filter((id) => sheetIds.includes(id) === asSheets).join(' ')
                    return (
                      <section
                        key={same[0]!.result}
                        className={styles.same}
                        data-result={same[0]!.result}
                        data-step={stepOf(same[0]!)}
                      >
                        <h3>
                          {upper(word(same.length))} {FOUND[same[0]!.result]}
                        </h3>
                        <ul>
                          {same.map((study) => (
                            <li key={study.id} data-step={stepOf(study)} data-only={study.id}>
                              <h4>{study.size}</h4>
                              {/* The heading says it already, unless there is more to say. */}
                              {verdictLabel(study.verdict) !== RESULT_LABEL[study.result] && <Verdict study={study} />}
                              <p className={styles.finding}>{study.text}</p>
                              {study.substance === 'both' && (
                                <p className={styles.given}>People got terpenes together with cannabinoids.</p>
                              )}
                              <Source study={study} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    )
                  })}
                </div>
              )
            })}
          </section>
        </TopicCrowd>
      )}

      {lab.length > 0 && (
        <section className={styles.lab}>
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
        </section>
      )}

      <section className={styles.gaps}>
        <h2>What our library cannot answer</h2>
        <ul>
          {page.gaps.filter((line) => isCited(line) || !line.drawn).map((line) => (
            <li key={textOf(line)} style={{ '--size': ringSize(line) } as React.CSSProperties}>
              <svg viewBox={`${-rim} ${-rim} ${rim * 2} ${rim * 2}`} aria-hidden="true">
                <path d={EMPTY_PATH} fill="none" stroke="currentColor" strokeWidth="0.15" />
              </svg>
              <p>
                {textOf(line)} {isCited(line) && <Cite ids={line.cites} />}
              </p>
            </li>
          ))}
        </ul>
        {lab.length === 0 && <p className={styles.none}>Our library holds no animal or cell studies on {page.name}.</p>}
      </section>

      <nav className={styles.next} aria-labelledby="next-topics">
        <h2 id="next-topics">What do we know about…</h2>
        <TopicWords topics={page.next.flatMap((slug) => topicPage(slug) ?? [])} />
        <p>
          <Link href="/research#topics">All topics and papers</Link>{' '}
          <Link href="/methodology#selection">How we choose and check papers</Link>
        </p>
      </nav>
    </article>
  )
}
