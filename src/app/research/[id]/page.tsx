import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CitationBox from '@/components/research/CitationBox'
import FindingTags from '@/components/research/FindingTags'
import MentionText from '@/components/research/MentionText'
import { authorNames, citation, doiUrl, paperJsonLd, pubmedUrl, relatedPapers } from '@/components/research/paperInfo'
import { glossaryFor, STUDY_TYPES, VERIFICATION_NOTE } from '@/components/research/studyTypes'
import StudyScale from '@/components/research/StudyScale'
import SubjectMark from '@/components/research/SubjectMark'
import { guidesCiting } from '@/components/learn/guides'
import { EVIDENCE_LABEL, papers, strains, terpeneName, terpenes } from '@/lib/data'
import { parseFinding, subjectOf, topicLabel } from '@/lib/paperFilters'
import { terpeneColor } from '@/lib/terpeneColors'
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
    description: `${EVIDENCE_LABEL[paper.evidenceLevel]}. ${text}`.slice(0, 300),
  }
}

const isReview = (paper: Paper) => paper.evidenceLevel === 'review' || paper.evidenceLevel === 'systematic-review'

export default async function PaperPage({ params }: Props) {
  const paper = findPaper((await params).id)
  if (!paper) notFound()

  const { text, tags } = parseFinding(paper.finding)
  const subject = subjectOf(paper)
  const type = STUDY_TYPES[paper.evidenceLevel]
  const checked = VERIFICATION_NOTE[paper.verification]
  const { names, more } = authorNames(paper.authors)
  const words = glossaryFor(`${text} ${paper.limitations ?? ''}`)
  const related = relatedPapers(paper, papers, terpenes)
  const claims = terpenes.flatMap((terpene) =>
    terpene.evidence.filter(({ paperIds }) => paperIds.includes(paper.id)).map(({ claim }) => ({ terpene, claim })),
  )
  const profiles = strains.filter(({ terpeneProfile }) => terpeneProfile?.sourceIds.includes(paper.id))
  const guides = guidesCiting(paper.id)
  const topics = paper.topics ?? []

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: paperJsonLd(paper) }} />
      <header className={styles.intro}>
        <Link href="/research">All papers</Link>
        <h1 data-long={paper.title.length > 110 || undefined}>{paper.title}</h1>
        <p>
          {names.length > 0 ? `${names.join(', ')}${more ? ' and others' : ''}` : 'Author names not recorded yet'}
        </p>
        <p>{[paper.journal, paper.year].filter(Boolean).join(', ')}</p>
      </header>

      <div className={styles.body}>
        <div className={styles.main}>
          <section>
            <h2>What it found</h2>
            <FindingTags tags={tags} />
            <p className={styles.finding}>
              <MentionText text={text} ownId={paper.id} />
            </p>
          </section>

          <section>
            <h2>What it cannot tell you</h2>
            {paper.limitations ? (
              <p>
                <MentionText text={paper.limitations} ownId={paper.id} />
              </p>
            ) : (
              <p>We have not recorded any limits for this paper yet. That does not mean there are none.</p>
            )}
          </section>

          <section>
            <h2>What kind of study this is</h2>
            <StudyScale subject={subject} />
            <p>
              <strong>{EVIDENCE_LABEL[paper.evidenceLevel]}.</strong> {type.what}
              {isReview(paper) &&
                (subject === 'people'
                  ? ' This one collected studies in people.'
                  : ' We do not count this one as evidence in people.')}
            </p>
            <dl className={styles.canCannot}>
              <div>
                <dt>This type can</dt>
                <dd>{type.can}</dd>
              </div>
              <div>
                <dt>It cannot</dt>
                <dd>{type.cannot}</dd>
              </div>
            </dl>
            <p>
              <Link href="/learn/how-solid-is-a-study">How to judge a study</Link>
            </p>
          </section>

          {words.length > 0 && (
            <section>
              <h2>Terms in this entry</h2>
              <dl className={styles.words}>
                {words.map(({ term, meaning }) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{meaning}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section>
            <h2>Cite this paper</h2>
            <CitationBox text={citation(paper)} />
            {more && <p className={styles.small}>We have only the first authors on record. Check the full list at the source.</p>}
          </section>
        </div>

        <aside className={styles.side}>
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
            <h2>How we checked it</h2>
            <p>
              <strong>{checked.title}.</strong> {checked.text}
            </p>
            <Link href="/methodology">Our checking process</Link>
          </section>
          <section>
            <h2>Terpenes studied</h2>
            {paper.terpenes.length > 0 ? (
              <ul className={styles.terpenes}>
                {paper.terpenes.map((id) => (
                  <li key={id}>
                    <Link href={`/terpenes/${id}`}>
                      <span style={{ background: terpeneColor(id) }} />
                      {terpeneName(id)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No single terpene is recorded for this paper.</p>
            )}
          </section>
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
        </aside>
      </div>

      {(claims.length > 0 || profiles.length > 0 || guides.length > 0) && (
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
              const finding = parseFinding(other.finding)
              return (
                <li key={other.id}>
                  <p className={styles.reason}>{reason}</p>
                  <div>
                    <h3>
                      <Link href={`/research/${other.id}`}>{other.title}</Link>
                    </h3>
                    <div className={styles.meta}>
                      <span>
                        <SubjectMark subject={subjectOf(other)} size={16} />
                        {EVIDENCE_LABEL[other.evidenceLevel]}
                        {isReview(other) && subjectOf(other) === 'people' && ' of studies in people'}
                        {other.year && `, ${other.year}`}
                      </span>
                      <FindingTags tags={finding.tags} />
                    </div>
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
