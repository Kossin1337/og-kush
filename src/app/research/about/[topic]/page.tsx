import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cite, { getPaper } from '@/components/learn/Cite'
import TopicCrowd from '@/components/research/about/TopicCrowd'
import TopicWords from '@/components/research/about/TopicWords'
import { EXHIBITS } from '@/components/research/about/exhibits'
import FirstTime from '@/components/research/about/FirstTime'
import { LOOK } from '@/components/research/about/look'
import { WHO } from '@/components/research/about/who'
import { inOrder, ORDER, type Side, sideOf, SIDES } from '@/components/research/about/world'
import { pubmedUrl, shortCite } from '@/components/research/paperInfo'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_NOTE } from '@/components/research/studyTypes'
import { paperFigure } from '@/components/research/crowds'
import Asked from '@/components/search/Asked'
import { EVIDENCE_LABEL } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { isFaint, nobodyCompared, type PaperResult, RESULT_LABEL, RESULT_VERB, verdictLabel, verdictOn } from '@/lib/paperResult'
import { wholeSentences } from '@/lib/paperSentence'
import {
  isCited,
  type Line,
  TOOK_PART,
  topicHref,
  TOPIC_PAGES,
  topicPage,
  type TopicStudy,
  UNTREATED,
  USERS_UNKNOWN,
} from '@/lib/topicPages'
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
function readStudy({ id, text, beside, alone }: TopicStudy, topic: string) {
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
  const sheets = people === undefined || crowded
  const count = crowded ? 1 : (people ?? pooled ?? (unknown ? 1 : took!.count))
  const untreated = UNTREATED[id]
  return {
    id,
    text,
    beside: Boolean(beside),
    verdict,
    result: verdict.result,
    faint: isFaint(verdict) || nobodyCompared(paper),
    side: alone ? ('terpene' as const) : sideOf(entry.substance),
    substance: entry.substance,
    count,
    sheets,
    // Where nobody says how many got placebo, nobody may look treated.
    hollow: sheets || untreated === undefined ? 0 : (untreated?.count ?? count),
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
      crowded && 'We draw one sheet, because one mark for each of them would make the other studies too small to see.',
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

function Source({ study }: { study: Read }) {
  const notes = study.note.filter((line) => !/^(We draw|Each sheet)/.test(line))
  return (
    <div className={styles.source}>
      <p>
        {study.type}
        {study.verdict.certainty && `, ${CERTAINTY[study.verdict.certainty]} certainty`}. {study.checked}.
      </p>
      <Link href={`/research/${study.id}`}>{study.cite}</Link>
      {study.interests && <p>{study.interests}</p>}
      {study.erratum && (
        <p>
          The journal has published <a href={pubmedUrl(study.erratum.pmid)}>a correction to this paper</a> that we could not read.
          Its title is “{study.erratum.title}”.
        </p>
      )}
      {notes.length > 0 && (
        <details>
          <summary>About this number</summary>
          <p>{notes.join(' ')}</p>
        </details>
      )}
    </div>
  )
}

/** As the authors rate their own result. */
const CERTAINTY = { high: 'high', moderate: 'moderate', low: 'low', 'very-low': 'very low' } as const

/** What was found first, in one sentence, then the rest of it. */
function Finding({ text }: { text: string }) {
  const end = text.search(/\.\s+(?=[A-Z0-9])/)
  return (
    <>
      <p className={styles.found}>{end < 0 ? text : text.slice(0, end + 1)}</p>
      {end >= 0 && <p>{text.slice(end + 1).trim()}</p>}
    </>
  )
}

/** One paper to a row: what was found, in whom and how many, how sure. */
function Paper({ study, named }: { study: Read; named: boolean }) {
  return (
    <li>
      <div>
        {named && <Verdict study={study} />}
        <Finding text={study.text} />
        {study.substance === 'both' && <p>People got terpenes together with cannabinoids.</p>}
      </div>
      <p className={styles.whom}>
        <b>{study.size}</b> {WHO[study.id]}
      </p>
      <Source study={study} />
    </li>
  )
}

function Papers({ studies, order }: { studies: Read[]; order: PaperResult[] }) {
  return order
    .map((result) => studies.filter((study) => study.result === result))
    .filter((same) => same.length > 0)
    .map((same) => {
      const { result, side } = same[0]!
      return (
        <section key={result} className={styles.band} data-result={result} data-side={side}>
          <h3>
            <ResultMark result={result} faint={same.every((study) => study.faint)} size={44} />
            {upper(word(same.length))} {same.length === 1 && result === 'measured' ? 'measures or describes' : FOUND[result]}
          </h3>
          <ul>
            {same.map((study) => (
              // The heading says the verdict already, unless there is more to say.
              <Paper key={study.id} study={study} named={verdictLabel(study.verdict) !== RESULT_LABEL[study.result]} />
            ))}
          </ul>
        </section>
      )
    })
}

/** What papers counted that are only close to the topic. Without a verdict in the heading, since it would be one on the topic. */
function Near({ studies, topic }: { studies: Read[]; topic: string }) {
  if (studies.length === 0) return null
  return (
    <section className={styles.band} data-near="" data-side={studies[0]!.side}>
      <h3>
        {upper(word(studies.length))} counted something other than {topic}
      </h3>
      <ul>
        {studies.map((study) => (
          <Paper key={study.id} study={study} named />
        ))}
      </ul>
    </section>
  )
}

/** What the thin outlines in the picture mean on this page. */
const outlineNote = (studies: Read[]) => {
  const sure = studies.filter(({ id }) => UNTREATED[id])
  const watched = sure.some(({ type }) => /observational/i.test(type))
  return [
    sure.length > 0 && `Thin outlines got placebo${watched ? ' or used no cannabis' : ''}.`,
    sure.length < studies.length &&
      `Where we do not know how many got placebo, everyone ${sure.length > 0 ? 'is a thin outline' : 'is drawn as a thin outline'}.`,
  ]
    .filter(Boolean)
    .join(' ')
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
  [...text].reduce(
    (sum, letter) => sum + (/[mw]/.test(letter) ? 1.55 : /[dnp]/.test(letter) ? 1.1 : /[ilt]/.test(letter) ? 0.72 : 1),
    0,
  )

export default async function TopicRoute({ params }: Props) {
  const page = topicPage((await params).topic)
  if (!page) notFound()

  const read = page.people.map((study) => readStudy(study, page.slug))
  // Where harm comes first, the gravest does too, in the order we wrote them down. Elsewhere the largest study leads.
  const people = page.harmsFirst ? read : inOrder(read)
  // What counted something else than the topic is told, but never drawn or tallied as a result on it.
  const asked = people.filter(({ beside }) => !beside)
  const near = people.length - asked.length
  const lab = page.lab.map((study) => readStudy(study, page.slug))
  const counted = asked.filter(({ sheets }) => !sheets).map(({ count }) => count)
  const sheets = asked.filter((study) => study.sheets)
  const pooled = sheets.some(({ count }) => count > 1)
  const faint = asked.some((study) => study.faint)
  const outlined = asked.filter(({ hollow }) => hollow > 0)
  // A short name stays on one line.
  const longest = Math.max(...(page.name.length < 11 ? [page.name] : page.name.split(' ')).map(wide))
  const reviews = asked.filter(({ review }) => review).length
  const { arrangement, night } = LOOK[page.slug] ?? { arrangement: 'right' }
  const order = page.harmsFirst ? [...new Set<PaperResult>(['safety', ...ORDER])] : ORDER

  const sides = SIDES.map((side) => ({ side, studies: people.filter((study) => study.side === side) })).filter(
    ({ studies }) => studies.length > 0,
  )
  const tallied = sides.flatMap(({ side, studies }) => {
    const own = studies.filter(({ beside }) => !beside)
    return own.length > 0 ? { side, studies: own } : []
  })
  const papersOn = (side: Side) => people.filter((study) => study.side === side).length
  const verdictsOf = (studies: Read[]) =>
    order
      .filter((result) => studies.some((study) => study.result === result))
      .map((result) => {
        const same = studies.filter((study) => study.result === result)
        return {
          result,
          count: same.length,
          pale: same.filter((study) => study.faint).length,
          small: same.filter(({ verdict }) => verdict.effectSize).length,
        }
      })

  const exhibit = EXHIBITS[page.slug]
  const split = page.patients ? (
    <ul className={styles.split}>
      <li data-side="cannabis">
        {upper(plural(lab.length, 'paper', 'papers'))} on {page.patients}
      </li>
    </ul>
  ) : (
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
  )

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
      {exhibit && split}
      <section className={styles.safety} aria-labelledby="safety">
        <h2 id="safety">Safety</h2>
        {page.urgent && <p className={styles.urgent}>{page.urgent}</p>}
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
          {page.patients
            ? 'This page reports studies and is not advice on treating your animal. Talk to a vet before you give it anything with cannabis or CBD.'
            : 'This page reports studies and is not medical advice. Talk to a doctor or pharmacist before you use cannabis for your health, above all if you take other medicines.'}
        </p>
      </section>
      {!exhibit && split}
    </>
  )

  return (
    <article
      className={styles.page}
      data-topic={page.slug}
      data-arrange={arrangement}
      data-place={exhibit?.place}
      {...(night && { 'data-night': '' })}
    >
      {exhibit ? (
        <div className={styles.front}>
          <div className={styles.words}>{opening}</div>
          <exhibit.Drawing />
        </div>
      ) : (
        <TopicCrowd
          arrangement={arrangement === 'own' ? 'right' : arrangement}
          studies={asked.map(({ id, result, count, sheets: asSheets, side, faint: pale, hollow, verdict }) => ({
            id,
            result,
            count,
            sheets: asSheets,
            side,
            faint: pale,
            hollow,
            about: verdict.about,
          }))}
          opening={opening}
        >
          <section className={styles.people}>
            <div className={styles.intro} data-step="all">
              <FirstTime
                path={page.slug}
                full={
                  <>
                    <h2>Every mark is one person</h2>
                    <p>
                      Our library holds {asked.length === 1 ? 'one paper' : `${word(asked.length)} papers`} in people on this
                      question.
                      {sheets.length > 0 &&
                        (pooled
                          ? ' A sheet is a whole study, where we cannot draw the people behind a result.'
                          : ' A sheet is a whole paper, where we cannot draw the people behind a result.')}
                      {outlined.length > 0 && ` ${outlineNote(outlined)}`}
                      {asked.some(({ id, sheets: asSheets }) => !asSheets && USERS_UNKNOWN.includes(id)) &&
                        ' In studies that only watched people, those who used cannabis and those who did not look alike, because we do not know how many used it.'}
                      {faint && ' Faint means little certainty: the authors say so, or nobody was compared with these people.'}
                    </p>
                    {near > 0 && (
                      <p>
                        {upper(word(near))} more counted something other than {page.name}. {near === 1 ? 'It is' : 'They are'} in
                        the list below, not in the picture.
                      </p>
                    )}
                  </>
                }
                short={
                  <>
                    <h2>{upper(plural(asked.length, 'paper', 'papers'))} in people</h2>
                    <p>
                      A mark is a person{sheets.length > 0 && ', a sheet a whole study'}. Size is not proof.
                      {outlined.length > 0 && ` ${outlineNote(outlined)}`}
                      {faint && ' Faint means little certainty.'}
                    </p>
                  </>
                }
              />
              <div className={styles.tallies}>
                {tallied.map(({ side, studies }) => (
                  <div key={side} className={styles.tally} data-side={side}>
                    {(tallied.length > 1 || side === 'terpene') && <h3>{SIDE_TITLE[side]}</h3>}
                    <ul>
                      {verdictsOf(studies).map(({ result, pale, small, count }) => (
                        <li key={result} data-result={result}>
                          <ResultMark result={result} faint={pale === count} size={24} />
                          <span>
                            <b>{count}</b> {RESULT_VERB[result][count === 1 ? 0 : 1]}
                            {small > 0 &&
                              (small < count ? `, ${word(small)} of them small` : count === 1 ? ', a small one' : ', all small')}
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
                    {reviews > 1 && ' Reviews can count the same studies twice, so the people here do not add up to one number.'}
                  </p>
                }
                short={null}
              />
            </div>
          </section>
        </TopicCrowd>
      )}

      {people.length > 0 && (
        <section className={styles.papers}>
          <h2>{exhibit ? `${upper(plural(people.length, 'paper', 'papers'))} in people` : 'What each paper found'}</h2>
          {sides.map(({ side, studies }) => (
            <div key={side}>
              {side === 'terpene' && (
                <p className={styles.lead}>
                  {upper(plural(studies.length, 'paper', 'papers'))} on a terpene, plant oil or mixture. Nobody here got cannabis,
                  so {studies.length === 1 ? 'it says' : 'they say'} nothing about what cannabis does.
                </p>
              )}
              <Papers studies={studies.filter(({ beside }) => !beside)} order={order} />
              <Near studies={studies.filter(({ beside }) => beside)} topic={page.name} />
            </div>
          ))}
        </section>
      )}

      {lab.length > 0 && (
        <section className={styles.lab}>
          <h2>{page.patients ? `${upper(plural(lab.length, 'paper', 'papers'))} on ${page.patients}` : 'In animals and cells'}</h2>
          <p className={styles.lead}>
            {page.patients
              ? 'Here the animals are the patients. None of this shows what happens in people.'
              : 'These show what might be worth testing. They do not show what happens in people.'}
          </p>
          {SIDES.map((side) => ({ side, studies: lab.filter((study) => study.side === side) }))
            .filter(({ studies }) => studies.length > 0)
            .map(({ side, studies }) => (
              <section key={side} data-side={side}>
                {!page.patients && <h3>{SIDE_TITLE[side]}</h3>}
                <ul>
                  {studies.map((study) => (
                    <li key={study.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                      <img
                        src={`/figures/${paperFigure(getPaper(study.id)).file}.webp`}
                        alt=""
                        width={900}
                        height={900}
                        loading="lazy"
                      />
                      <div>
                        <Verdict study={study} />
                        <Finding text={study.text} />
                      </div>
                      <Source study={{ ...study, note: [] }} />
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
          {page.gaps
            .filter((line) => isCited(line) || !line.drawn)
            .map((line) => (
              <li key={textOf(line)}>
                <Finding text={textOf(line)} />
                {isCited(line) && <Cite ids={line.cites} />}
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
