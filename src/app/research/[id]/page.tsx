import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CitationBox from '@/components/research/CitationBox'
import { CROWDS, isWide, paperFigure } from '@/components/research/crowds'
import FindingTags from '@/components/research/FindingTags'
import MentionText from '@/components/research/MentionText'
import { authorNames, citation, doiUrl, paperJsonLd, pubmedUrl, relatedPapers } from '@/components/research/paperInfo'
import ResultMark from '@/components/research/ResultMark'
import { glossaryFor, studyTypeOf, VERIFICATION_NOTE } from '@/components/research/studyTypes'
import StudyScale from '@/components/research/StudyScale'
import { litProps } from '@/components/terpenes/lit'
import { guidesCiting } from '@/components/learn/guides'
import { paragraphsOf, sentencesOf } from '@/components/learn/types'
import { EVIDENCE_LABEL, papers, strains, terpeneName, terpenes } from '@/lib/data'
import { parseFinding, type Subject, subjectOf, toLibraryEntry, topicLabel } from '@/lib/paperFilters'
import { isFaint, resultLabel, verdictLabel } from '@/lib/paperResult'
import { wholeSentences } from '@/lib/paperSentence'
import { SUBSTANCE_LABEL } from '@/lib/paperSubstance'
import { topicHref, TOPIC_PAGES } from '@/lib/topicPages'
import type { Paper } from '@/lib/types'
import styles from './page.module.scss'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => papers.map(({ id }) => ({ id }))

const findPaper = (id: string): Paper | undefined => papers.find((paper) => paper.id === id)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const paper = findPaper((await params).id)
  if (!paper) return {}
  const { text } = parseFinding(paper.finding)
  return {
    title: paper.title,
    description: wholeSentences(`${EVIDENCE_LABEL[paper.evidenceLevel]}. ${paper.plain ?? text}`, 300),
  }
}

const isReview = (paper: Paper) => paper.evidenceLevel === 'review' || paper.evidenceLevel === 'systematic-review'

const WHO: Record<Subject, string> = {
  people: 'This study was done in people.',
  reviews: 'This paper reviews other studies. We do not count it as evidence in people.',
  animals: 'This study was done in animals. People may respond differently, or not at all.',
  cells: 'This study was done in cells, outside a living body.',
  chemistry: 'This study measured plants, products or vapour. It tested no effect on anyone.',
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

export default async function PaperPage({ params }: Props) {
  const paper = findPaper((await params).id)
  if (!paper) notFound()

  const { text, tags } = parseFinding(paper.finding)
  const entry = toLibraryEntry(paper)
  const { subject, result } = entry
  const type = studyTypeOf(paper)
  const figure = paperFigure(paper)
  const checked = VERIFICATION_NOTE[paper.verification]
  const { names, more } = authorNames(paper.authors)
  const words = glossaryFor(`${text} ${paper.limitations ?? ''}`)
  const related = relatedPapers(
    paper,
    papers,
    terpenes,
    TOPIC_PAGES.map(({ name, people, lab }) => ({ name, ids: [...people, ...lab].map(({ id }) => id) })),
  )
  const claims = terpenes.flatMap((terpene) =>
    terpene.evidence.filter(({ paperIds }) => paperIds.includes(paper.id)).map(({ claim }) => ({ terpene, claim })),
  )
  const profiles = strains.filter(({ terpeneProfile }) => terpeneProfile?.sourceIds.includes(paper.id))
  const guides = guidesCiting(paper.id)
  const topics = paper.topics ?? []
  const questions = TOPIC_PAGES.filter(({ people, lab }) => [...people, ...lab].some(({ id }) => id === paper.id))

  const source = paper.doi ? doiUrl(paper.doi) : paper.pmid ? pubmedUrl(paper.pmid) : paper.url
  // The plain sentence leads, the finding in the words of the field follows.
  const lead = paper.plain ?? text
  const size = lead.length < 90 ? 'short' : lead.length < 150 ? 'medium' : 'long'

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: paperJsonLd(paper) }} />
      <header className={styles.stage} data-arrive="field">
        <span className={styles.who} data-wide={isWide(figure) ? '' : undefined} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
          <img src={`/figures/${figure.file}.webp`} alt="" width={900} height={900} />
          {figure.caption && <span>{figure.caption}</span>}
        </span>
        <div className={styles.top}>
          <Link href="/research">All papers</Link>
          <span>{EVIDENCE_LABEL[paper.evidenceLevel]}</span>
          <span data-result={result}>
            <ResultMark result={result} faint={isFaint(entry)} size={18} />
            {verdictLabel(entry)}
          </span>
          <span>{SUBSTANCE_LABEL[entry.substance]}</span>
          <FindingTags tags={tags.filter((tag) => tag === 'entourage')} />
        </div>
        <div className={styles.finding}>
          <p data-size={size}>
            <MentionText text={lead} ownId={paper.id} />
          </p>
          {paper.plain && (
            <div>
              {paragraphsOf(text).map((paragraph) => (
                <p key={paragraph}>
                  <MentionText text={paragraph} ownId={paper.id} />
                </p>
              ))}
            </div>
          )}
        </div>
        <div className={styles.paper}>
          <div>
            <h1>{paper.title}</h1>
            <p>
              {names.length > 0 ? `${names.join(', ')}${more ? ' and others' : ''}` : 'Author names not recorded yet'}.{' '}
              {[paper.journal, paper.year].filter(Boolean).join(', ')}
            </p>
          </div>
          {source && <a href={source}>Read the paper</a>}
        </div>
      </header>

      <section className={styles.limits}>
        <div>
          <h2>What it cannot tell you</h2>
          {paper.interests && (
            <aside aria-labelledby="money">
              <h3 id="money">Money and interests</h3>
              <p>{paper.interests}</p>
            </aside>
          )}
        </div>
        {paper.limitations ? (
          <ul>
            {sentencesOf(paper.limitations).map((sentence) => (
              <li key={sentence}>
                <MentionText text={sentence} ownId={paper.id} />
              </li>
            ))}
          </ul>
        ) : (
          <p>We have not recorded any limits for this paper yet. That does not mean there are none.</p>
        )}
      </section>

      <section className={styles.studied}>
        <StudyScale subject={subject} uncounted={CROWDS[paper.id]?.n === null && !CROWDS[paper.id]!.counted} />
        <div>
          <h2>{subject === 'people' && isReview(paper) ? 'This paper collects studies in people.' : WHO[subject]}</h2>
          <div>
            <p>
              <strong>{EVIDENCE_LABEL[paper.evidenceLevel]}.</strong> {type.what} This kind of study can {lowerFirst(type.can)} It
              cannot {lowerFirst(type.cannot)}
            </p>
            <Link href="/learn/how-solid-is-a-study">How to judge a study</Link>
          </div>
        </div>
      </section>

      <section className={styles.details}>
        {paper.terpenes.length > 0 && (
          <ul className={styles.terpenes} aria-label="Terpenes studied">
            {paper.terpenes.map((id) => (
              <li key={id}>
                <Link href={`/terpenes/${id}`} {...litProps(id)}>
                  {terpeneName(id)}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.columns}>
          <section>
            <h2>How we checked it</h2>
            <p>
              <strong>{checked.title}.</strong> {checked.text}
              {paper.checkNote && ` ${paper.checkNote}`}
            </p>
            {paper.unreadErratum && (
              <p>
                The journal has published <a href={pubmedUrl(paper.unreadErratum.pmid)}>a correction to this paper</a> that we could
                not read. Its title is “{paper.unreadErratum.title}”. It may change something on this page.
              </p>
            )}
            <p>
              <Link href="/methodology">Our checking process</Link>
            </p>
          </section>
          <section>
            <h2>At the source</h2>
            <dl>
              {paper.doi && (
                <div>
                  <dt>DOI</dt>
                  <dd>
                    <a href={doiUrl(paper.doi)}>{paper.doi}</a>
                  </dd>
                </div>
              )}
              {paper.pmid && (
                <div>
                  <dt>PubMed</dt>
                  <dd>
                    <a href={pubmedUrl(paper.pmid)}>{paper.pmid}</a>
                  </dd>
                </div>
              )}
              {paper.url && !(paper.pmid && paper.url === pubmedUrl(paper.pmid)) && (
                <div>
                  <dt>Page we used</dt>
                  <dd>
                    <a href={paper.url}>{new URL(paper.url).hostname.replace(/^www\./, '')}</a>
                  </dd>
                </div>
              )}
            </dl>
          </section>
          <section>
            <h2>Cite this paper</h2>
            <CitationBox text={citation(paper)} />
            {more && <p className={styles.small}>We have only the first authors on record. Check the full list at the source.</p>}
          </section>
          {words.length > 0 && (
            <section className={styles.words}>
              <h2>Terms in this entry</h2>
              <dl>
                {words.map(({ term, meaning }) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{meaning}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {topics.length > 0 && (
            <section>
              <h2>Topics</h2>
              <ul className={styles.topics}>
                {topics.map((topic) => (
                  <li key={topic}>
                    <Link href={`/research?topic=${encodeURIComponent(topic)}`}>{topicLabel(topic)}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </section>

      {(claims.length > 0 || profiles.length > 0 || guides.length > 0 || questions.length > 0) && (
        <section className={styles.used}>
          <h2>Where we rely on it</h2>
          <ul>
            {claims.map(({ terpene, claim }) => (
              <li key={terpene.id + claim}>
                <Link href={`/terpenes/${terpene.id}`}>{terpene.name}</Link>
                <span>{claim}</span>
              </li>
            ))}
            {profiles.length > 0 && (
              <li>
                <span className={styles.usedLabel}>Strain profiles</span>
                <span>
                  {profiles.map(({ id, name }, index) => (
                    <span key={id}>
                      {index > 0 && ', '}
                      <Link href={`/strains/${id}`}>{name}</Link>
                    </span>
                  ))}
                </span>
              </li>
            )}
            {questions.length > 0 && (
              <li>
                <span className={styles.usedLabel}>What we know about</span>
                <span>
                  {questions.map(({ slug, name }, index) => (
                    <span key={slug}>
                      {index > 0 && ', '}
                      <Link href={topicHref(slug)}>{name}</Link>
                    </span>
                  ))}
                </span>
              </li>
            )}
            {guides.length > 0 && (
              <li>
                <span className={styles.usedLabel}>Guides</span>
                <span>
                  {guides.map(({ slug, title }, index) => (
                    <span key={slug}>
                      {index > 0 && ', '}
                      <Link href={`/learn/${slug}`}>{title}</Link>
                    </span>
                  ))}
                </span>
              </li>
            )}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className={styles.related}>
          <h2>Read next</h2>
          <ul>
            {related.map(({ paper: other, reason }) => {
              const entry = toLibraryEntry(other)
              return (
                <li key={other.id} data-morph="field" data-result={entry.result}>
                  <span aria-hidden="true">
                    <ResultMark result={entry.result} faint={isFaint(entry)} size={56} />
                  </span>
                  <div>
                    <h3>
                      <Link href={`/research/${other.id}`}>{other.title}</Link>
                    </h3>
                    <p>
                      <strong>{resultLabel(entry)}.</strong> {EVIDENCE_LABEL[other.evidenceLevel]}
                      {isReview(other) && entry.subject === 'people' && ' of studies in people'}
                      {other.year && `, ${other.year}`}. {reason}.
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </article>
  )
}
