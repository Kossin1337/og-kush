import type { Metadata } from 'next'
import Link from 'next/link'
import EvidenceLadder from '@/components/learn/EvidenceLadder'
import { getPaper } from '@/components/learn/Cite'
import { shortCite } from '@/components/research/paperInfo'
import { CORRECTIONS, SECOND_CHECK } from '@/components/research/corrections'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_ORDER } from '@/components/research/studyTypes'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { parseFinding, subjectOf } from '@/lib/paperFilters'
import type { Verification } from '@/lib/types'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'How we check facts',
  description:
    'How this site grades medical evidence, strain chemistry and strain history, how far each source has been checked, and what we have corrected.',
}

type Checked = { verification: Verification }

const RECORDS: { label: string; items: Checked[] }[] = [
  { label: 'Papers', items: papers },
  { label: 'Strain profiles with amounts', items: strains.flatMap(({ terpeneProfile }) => terpeneProfile ?? []) },
  { label: 'Sources for strain rankings', items: strains.flatMap(({ dominantSources }) => dominantSources ?? []) },
  { label: 'Sources for terpene facts', items: terpenes.flatMap(({ sources }) => sources) },
  {
    label: 'Sources for family trees',
    items: [...lineage.nodes, ...lineage.edges].flatMap(({ sources }) => sources),
  },
]

/** Short headings, so the whole table fits on a phone. */
const COLUMN: Record<Verification, string> = {
  'full-text': 'Read in full',
  dataset: 'From dataset',
  abstract: 'Abstract only',
  'search-snippet': 'Search excerpt',
}

const number = (value: number) => value.toLocaleString('en-US')
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

export default function MethodologyPage() {
  const count = (level: Verification, items: Checked[]) =>
    items.filter(({ verification }) => verification === level).length
  const read = count('full-text', papers)
  const excerptOnly = count('search-snippet', papers)
  const people = papers.filter((paper) => subjectOf(paper) === 'people').length
  const tagged = (tag: 'null' | 'safety') =>
    papers.filter(({ finding }) => parseFinding(finding).tags.includes(tag)).length
  const later = papers.length - SECOND_CHECK.papers

  return (
    <>
      <header className={styles.intro}>
        <h1>How we check facts</h1>
        <p>
          Every fact needs a source. When we cannot find one, we leave the space empty instead of guessing. This page
          also says what we have not done yet.
        </p>
      </header>

      <div className={styles.body}>
        <section>
          <h2>Where we stand today</h2>
          <div>
            <p className={styles.lead}>
              {read === 0
                ? `We have not read any of our ${papers.length} papers in full yet.`
                : `We have read ${read} of our ${papers.length} papers in full.`}{' '}
              {excerptOnly === papers.length
                ? 'All of them were checked from excerpts shown in search results.'
                : excerptOnly > 0 && `${excerptOnly} were checked only from excerpts shown in search results.`}
            </p>
            <p>
              An excerpt can confirm that a paper exists and what its abstract says. It can miss a caveat in the methods
              or a number in a table. So treat our entries as signposts, and read the original before you rely on one.
            </p>
            <div className={styles.tableWrap}>
              <table>
                <caption>How far each kind of record has been checked</caption>
                <thead>
                  <tr>
                    <th scope="col">Record</th>
                    {VERIFICATION_ORDER.map((level) => (
                      <th key={level} scope="col">
                        {COLUMN[level]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RECORDS.map(({ label, items }) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {VERIFICATION_ORDER.map((level) => {
                        const total = count(level, items)
                        return (
                          <td key={level} data-zero={total === 0 || undefined}>
                            {number(total)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={styles.small}>
              Counted from our data when this page was built. A source used for several facts is counted each time.
            </p>
          </div>
        </section>

        <section>
          <h2>How an entry is made</h2>
          <ol className={styles.steps}>
            <li>
              <h3>Find it</h3>
              <p>
                Titles, authors, numbers and identifiers must appear in a page, a search result or a dataset that was
                opened during the research. Nothing is written from memory.
              </p>
            </li>
            <li>
              <h3>Label it</h3>
              <p>
                Each paper gets a study type, its limits, and a note on how closely we checked it. A result in animals or
                cells is never worded as an effect in people.
              </p>
            </li>
            <li>
              <h3>Check it again</h3>
              <p>
                A separate pass on {longDate(SECOND_CHECK.date)} tried to disprove {SECOND_CHECK.papers} papers and
                corrected {SECOND_CHECK.corrected} entries.
                {later > 0 && ` The ${later} papers added since have been checked once.`} Strain measurements, the
                timeline and family links went through the same kind of pass.
              </p>
            </li>
            <li>
              <h3>Read it in full</h3>
              <p>
                {read === 0 ? 'This step has not started.' : `This is done for ${read} papers.`} Human trials and safety
                reports come first, because mistakes there matter most.
              </p>
            </li>
          </ol>
        </section>

        <section>
          <h2>Medical evidence</h2>
          <div>
            <p>
              Findings are labelled by study type. This is the order we use, from most to least useful for people. A
              review is only as good as what it collected, so we count a review as human evidence only when it covered
              studies in people.
            </p>
            <EvidenceLadder />
            <ul className={styles.counts}>
              <li>
                <Link href="/research?who=people">{people} papers in people</Link>
              </li>
              <li>
                <Link href="/research?tag=null">
                  <ResultMark tags={['null']} size={14} />
                  {tagged('null')} that found no effect
                </Link>
              </li>
              <li>
                <Link href="/research?tag=safety">
                  <ResultMark tags={['safety']} size={14} />
                  {tagged('safety')} about safety
                </Link>
              </li>
            </ul>
          </div>
        </section>

        <section>
          <h2>What we never do</h2>
          <ul className={styles.rules}>
            <li>Say that a strain treats, helps or causes anything. Findings belong to a substance or a paper.</li>
            <li>Turn a terpene profile into a predicted effect.</li>
            <li>Suggest a dose.</li>
            <li>Use shops, breeders or community sites as medical evidence.</li>
            <li>Leave out a null result or a safety finding because it spoils a good story.</li>
          </ul>
        </section>

        <section>
          <h2>Strain chemistry</h2>
          <div>
            <p>
              A strain name does not guarantee what is inside. We show amounts only when a source printed them, and only
              the order when that is all the source gave. Results from different studies are never averaged together.
            </p>
            <p>
              <Link href="/learn/read-a-terpene-profile">How to read a terpene profile</Link>
            </p>
          </div>
        </section>

        <section>
          <h2>Strain history</h2>
          <p>
            Many family trees rest on breeders’ own accounts. Each link is marked documented, widely reported or disputed,
            and competing versions are shown side by side. Breeder and community sources are allowed here, and labelled.
          </p>
        </section>

        <section id="corrections">
          <h2>Corrections</h2>
          <div>
            <p>
              When an entry is wrong, we change it, and we change every claim that rests on it. Each paper’s page lists
              where we use it, so nothing is missed. If the meaning changed, the old and new versions are listed here and
              stay here. Spelling fixes and missing identifiers are not listed.
            </p>
            <p>
              We do not have a public address for reporting mistakes yet. Until we do, the link to the original on every
              paper page is the best way to check us.
            </p>
            <ul className={styles.corrections}>
              {CORRECTIONS.map(({ date, what, before, after, paperIds = [], link }) => (
                <li key={what}>
                  <h3>{what}</h3>
                  <dl>
                    <div>
                      <dt>Before</dt>
                      <dd>{before}</dd>
                    </div>
                    <div>
                      <dt>Now</dt>
                      <dd>{after}</dd>
                    </div>
                  </dl>
                  <p>
                    <time dateTime={date}>{longDate(date)}</time>
                    {paperIds.map((id) => (
                      <Link key={id} href={`/research/${id}`}>
                        {shortCite(getPaper(id))}
                      </Link>
                    ))}
                    {link && <Link href={link.href}>{link.label}</Link>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  )
}
