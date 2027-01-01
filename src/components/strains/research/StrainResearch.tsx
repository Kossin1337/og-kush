import Link from 'next/link'
import ResultMark from '@/components/research/ResultMark'
import { terpeneField } from '../field'
import SeedDisc from './SeedDisc'
import type { Band, Study, StudyPaper, Warning } from './studies'
import styles from './StrainResearch.module.scss'

const listed = new Intl.ListFormat('en-GB')
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** A maker that paid, a patent, an employer: the page of the paper says which. */
const Cite = ({ paper: { id, cite, ties } }: { paper: StudyPaper }) => (
  <Link href={`/research/${id}`}>
    <span>{cite}</span>
    {ties && <small>, financial ties</small>}
  </Link>
)

function Papers({ papers }: { papers: StudyPaper[] }) {
  return (
    <p className={styles.papers}>
      {papers.map((paper) => (
        <Cite key={paper.id} paper={paper} />
      ))}
    </p>
  )
}

/** "Case report and systematic review". */
const typesOf = (papers: StudyPaper[]) =>
  capital(listed.format([...new Set(papers.map(({ type }) => type.toLowerCase()))]))

/** The facts of one study: verdict first, then who, what and where it was published. */
function Result({ study, title }: { study: Study; title?: string }) {
  return (
    <div>
      <p className={styles.verdict}>
        {!title && study.outcome !== 'untested' && <ResultMark result={study.outcome} faint={study.faint} size={20} />}
        {title ?? study.verdict}
      </p>
      <p className={styles.size}>
        {study.size && study.subject === 'people' && `${study.size}. `}
        {typesOf(study.papers)}
      </p>
      <p>{study.text}</p>
      {/* Some claims say it in their own words. */}
      {study.mixture && study.outcome !== 'untested' && !/not evidence/.test(study.text) && <p className={styles.mixture}>A mixture, not this terpene alone.</p>}
      <Papers papers={study.papers} />
    </div>
  )
}

const Empty = () => <span className={styles.empty} aria-hidden="true" />

function Terpene({ band }: { band: Band }) {
  const { id, name, links, reach, inPeople, people, measured, elsewhere, closest } = band
  const unnamed = id === 'pinene'
  const shown = people.length > 0
  return (
    <section className={styles.band}>
      <header>
        <h3>{links.length === 1 ? <Link href={`/terpenes/${links[0]!.id}`}>{name}</Link> : name}</h3>
        {unnamed && <p>The source does not say which pinene. We show what was tested with either form.</p>}
        <p>
          {listed.format([
            reach === 'none'
              ? 'No study in people'
              : `${inPeople} ${inPeople === 1 ? 'study' : 'studies'} in people${reach === 'mixture' ? ' (only of a mixture that holds it)' : ''}`,
            ...elsewhere,
          ])}
          .
        </p>
        {links.length > 1 &&
          links.map((link) => (
            <Link key={link.id} href={`/terpenes/${link.id}`}>
              Everything on {link.name.toLowerCase()}
            </Link>
          ))}
      </header>
      <ul data-count={Math.max(1, people.length)}>
        {people.map((study) => (
          <li key={study.key}>
            {study.outcome === 'untested' ? (
              <Empty />
            ) : (
              <span className={styles.disc} style={terpeneField(id)}>
                <SeedDisc count={study.count} of={study.of} result={study.outcome} faint={study.faint} />
              </span>
            )}
            <Result study={study} />
          </li>
        ))}
        {!shown && (
          <li>
            <Empty />
            <div>
              <p className={styles.verdict}>{measured.length > 0 ? 'No result in people' : 'Not tested in people'}</p>
              {closest ? (
                <>
                  <p className={styles.size}>{typesOf(closest.papers)}</p>
                  <p>The closest we have: {closest.text.charAt(0).toLowerCase() + closest.text.slice(1)}</p>
                  <Papers papers={closest.papers} />
                </>
              ) : (
                <p>{elsewhere.length > 0 ? 'What we have is from animals or the lab.' : 'We have no study of it at all.'}</p>
              )}
            </div>
          </li>
        )}
      </ul>
      {measured.map(({ key, text, papers }) => (
        <p key={key} className={styles.measured}>
          Also measured in people: {text.charAt(0).toLowerCase() + text.slice(1)}{' '}
          {papers.map((paper) => (
            <Cite key={paper.id} paper={paper} />
          ))}
        </p>
      ))}
    </section>
  )
}

/**
 * The evidence on a strain's main terpenes. It says once that none of it is about the strain, and then only speaks of
 * terpenes and papers.
 */
export default function StrainResearch({ name, bands, warnings }: { name: string; bands: Band[]; warnings: Warning[] }) {
  const nameOf = new Map(bands.flatMap(({ links }) => links.map((link) => [link.id, link.name.toLowerCase()] as const)))
  const studies = bands.flatMap(({ people }) => people)
  const counted = studies.some(({ count, of }) => count && of === 'people')
  const empty = bands.some(({ reach }) => reach === 'none') || studies.some(({ outcome }) => outcome === 'untested')
  const pooled = studies.some(({ of }) => of === 'studies')
  return (
    <section id="tested" className={styles.research}>
      <header className={styles.intro}>
        <h2>What was tested in people</h2>
        <div>
          <p>
            <strong>
              None of these studies looked at {name}. They tested one of its main terpenes, or an oil or product that holds it.
            </strong>{' '}
            The amounts in a trial are not the amounts in a flower, so no result here says what {name} does.
          </p>
          <p>
            {counted && 'Each seed is one person, in the shape of the verdict. '}
            {pooled && 'A sheet is a whole study. '}
            {empty && 'An empty circle means not tested in people, or not proven.'}
          </p>
        </div>
      </header>
      {bands.map((band) => (
        <Terpene key={band.id} band={band} />
      ))}
      {warnings.length > 0 && (
        <section className={styles.warnings}>
          <h3>Safety findings in animals and the lab</h3>
          <ul>
            {warnings.map((warning) => (
              <li key={warning.key}>
                <span className={styles.disc} style={terpeneField(warning.terpenes[0]!)}>
                  <ResultMark result="safety" size={40} />
                </span>
                <Result
                  study={{ ...warning, mixture: false }}
                  title={capital(listed.format(warning.terpenes.map((id) => nameOf.get(id) ?? id)))}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
