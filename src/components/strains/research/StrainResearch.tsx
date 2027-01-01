import Link from 'next/link'
import ResultMark from '@/components/research/ResultMark'
import { type PaperResult, RESULTS } from '@/lib/paperResult'
import { terpeneField } from '../field'
import SeedDisc from './SeedDisc'
import type { Band, Study } from './studies'
import styles from './StrainResearch.module.scss'

const listed = new Intl.ListFormat('en-GB')
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

const WHERE: Partial<Record<Study['subject'], string>> = { animals: 'animals', cells: 'cells', chemistry: 'the lab' }

/** "20 people. Human trial, financial ties": one sentence that may break anywhere, like any other. */
function factsOf({ size, subject, papers, mixture, outcome }: Study): string {
  const types = capital(listed.format([...new Set(papers.map(({ type }) => type.toLowerCase()))]))
  return [
    subject === 'people' && size && `${size}. `,
    types,
    mixture && outcome !== 'untested' && ', of a mixture',
    // A maker that paid, a patent, an employer: the page of the paper says which.
    papers.some(({ ties }) => ties) && ', financial ties',
  ]
    .filter(Boolean)
    .join('')
}

/** One study: its verdict, what it asked and how many took part. The whole of it leads to the finding in full. */
function Result({ study, field }: { study: Study; field: string }) {
  const { outcome, verdict, topic, href, count, of, marked, faint } = study
  return (
    <li>
      {outcome === 'untested' ? (
        <span className={styles.empty} aria-hidden="true" />
      ) : (
        <span className={styles.disc} style={terpeneField(field)}>
          <SeedDisc count={count} of={of} marked={marked} result={outcome} faint={faint} />
        </span>
      )}
      <div>
        <p className={styles.verdict}>
          {outcome !== 'untested' && <ResultMark result={outcome} faint={faint} size={16} />}
          {verdict}
        </p>
        <p>
          <Link href={href} className={styles.cover}>
            {topic}
          </Link>
        </p>
        <p className={styles.size}>{factsOf(study)}</p>
      </div>
    </li>
  )
}

const warningsOf = (studies: Study[]) =>
  `${studies.length === 1 ? 'Safety finding' : `${studies.length} safety findings`} in ${listed.format([...new Set(studies.map(({ subject }) => WHERE[subject] ?? 'reviews'))])}`

/** Safety findings in animals and the lab share one disc, and each keeps its own words. */
function Warnings({ studies, field }: { studies: Study[]; field: string }) {
  return (
    <li>
      <span className={styles.disc} style={terpeneField(field)}>
        <ResultMark result="safety" size={30} />
      </span>
      <div>
        <p className={styles.verdict}>
          <ResultMark result="safety" size={16} />
          {warningsOf(studies)}
        </p>
        {studies.map(({ key, href, topic }) => (
          <p key={key}>
            <Link href={href} className={styles.warning}>
              {topic}
            </Link>
          </p>
        ))}
      </div>
    </li>
  )
}

/** Every verdict on a terpene at a glance: what a reader could miss comes first, and nothing is left out. */
function Verdicts({ people, warnings, measured }: Band) {
  const labels = [...new Set(people.map(({ label }) => label))].map((label) => people.filter((study) => study.label === label))
  const place = (outcome: Study['outcome']) => (outcome === 'untested' ? RESULTS.length : RESULTS.indexOf(outcome as PaperResult))
  labels.sort((a, b) => place(a[0]!.outcome) - place(b[0]!.outcome))
  return (
    <span className={styles.verdicts}>
      {people.length === 0 && (
        <span>
          <i /> {measured.length > 0 ? 'No result in people' : 'Not tested in people'}
        </span>
      )}
      {labels.map(([study, ...same]) => {
        const { label, outcome, faint } = study!
        return (
          <span key={label}>
            {outcome === 'untested' ? <i /> : <ResultMark result={outcome} faint={faint && same.every((one) => one.faint)} size={18} />}{' '}
            {label}
            {same.length > 0 && ` in ${same.length + 1} studies`}
          </span>
        )
      })}
      {warnings.length > 0 && (
        <span>
          <ResultMark result="safety" size={18} /> {warningsOf(warnings)}
        </span>
      )}
    </span>
  )
}

/** Closed, a terpene is one row with all its verdicts. The studies behind them open below it, and are in the page either way. */
function Terpene({ band }: { band: Band }) {
  const { id, name, links, reach, inPeople, people, warnings, measured, elsewhere, closest } = band
  return (
    <details className={styles.band}>
      <summary>
        <h3>{name}</h3>
        <Verdicts {...band} />
      </summary>
      <header>
        {id === 'pinene' && <p>The source does not say which pinene, so both forms are here.</p>}
        <p>
          {listed.format([
            reach === 'none'
              ? 'No study in people'
              : `${inPeople} ${inPeople === 1 ? 'study' : 'studies'} in people${reach === 'mixture' ? ' (only of a mixture that holds it)' : ''}${measured.length > 0 ? ` (${measured.length} of them only took measurements)` : ''}`,
            ...elsewhere,
          ])}
          .
        </p>
        {links.map((link) => (
          <Link key={link.id} href={`/terpenes/${link.id}`}>
            Every finding on {link.name.toLowerCase()}
          </Link>
        ))}
      </header>
      <ul>
        {people.length === 0 && (
          <li>
            <span className={styles.empty} aria-hidden="true" />
            <div>
              <p className={styles.verdict}>{measured.length > 0 ? 'No result in people' : 'Not tested in people'}</p>
              <p>
                {closest
                  ? `The closest we have: ${lower(closest.text)}`
                  : elsewhere.length > 0
                    ? 'What we have is from animals or the lab.'
                    : 'We have no study of it at all.'}
              </p>
            </div>
          </li>
        )}
        {people.map((study) => (
          <Result key={study.key} study={study} field={id} />
        ))}
        {warnings.length > 0 && <Warnings studies={warnings} field={id} />}
      </ul>
    </details>
  )
}

/**
 * The evidence on a strain's main terpenes, one row for each: every result in people and every safety finding, each with its
 * verdict, so the short form never looks better than the full one. It says once that none of it is about the strain, and
 * then only speaks of terpenes and papers. What each study found stands on the page of the terpene.
 */
export default function StrainResearch({ name, bands }: { name: string; bands: Band[] }) {
  const studies = bands.flatMap(({ people }) => people)
  const counted = studies.some(({ count, of }) => count && of === 'people')
  const empty = bands.some(({ reach }) => reach === 'none') || studies.some(({ outcome }) => outcome === 'untested')
  const pooled = studies.some(({ of }) => of === 'studies')
  const reacted = studies.some(({ marked }) => marked !== null)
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
            Open a terpene to see its studies. {counted && 'Each mark is one person, in the shape of the verdict. '}
            {reacted && 'Where only some people reacted, they have the shape and all others are dots. '}
            {pooled && 'A sheet is a whole study. '}
            {empty && 'An empty circle means not tested in people, or not proven.'}
          </p>
        </div>
      </header>
      {bands.map((band) => (
        <Terpene key={band.id} band={band} />
      ))}
    </section>
  )
}
