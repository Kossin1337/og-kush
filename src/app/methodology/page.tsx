import retractions from '@data/retractions.json'
import timeline from '@data/timeline.json'
import type { Metadata } from 'next'
import Link from 'next/link'
import { countClaims, countExcerpts } from '@/components/history/check'
import { getPaper } from '@/components/learn/Cite'
import { shortCite } from '@/components/research/paperInfo'
import { type Correction, CORRECTIONS, EXCERPT_CHECK, PUBMED_CHECK } from '@/components/research/corrections'
import PaperWall from '@/components/research/PaperWall'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_ORDER } from '@/components/research/studyTypes'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { subjectOf, toLibraryEntry } from '@/lib/paperFilters'
import type { Source, Verification } from '@/lib/types'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'How we check facts',
  description:
    'How this site grades medical evidence, strain chemistry and strain history, how far each source has been checked, and what we have corrected.',
}

type Checked = { verification: Verification }

/** Everything the history pages claim: events, origin stories and family links. */
const CLAIMS = [...(timeline as unknown as { sources: Source[] }[]), ...lineage.nodes, ...lineage.edges]
const HISTORY = countClaims(CLAIMS)
const EXCERPTS = countExcerpts(CLAIMS)

const countBy = (items: Checked[]) => (level: Verification) => items.filter(({ verification }) => verification === level).length

const RECORDS: { label: string; count: (level: Verification) => number }[] = [
  { label: 'Papers', count: countBy(papers) },
  { label: 'Strain profiles with amounts', count: countBy(strains.flatMap(({ terpeneProfile }) => terpeneProfile ?? [])) },
  { label: 'Sources for strain rankings', count: countBy(strains.flatMap(({ dominantSources }) => dominantSources ?? [])) },
  { label: 'Sources for terpene facts', count: countBy(terpenes.flatMap(({ sources }) => sources)) },
  {
    label: 'History: events, origin stories and family links',
    count: (level) => ({ 'full-text': HISTORY.opened, dataset: 0, abstract: HISTORY.abstract, 'search-snippet': HISTORY.excerpt })[level],
  },
]

const LEVEL: Record<Verification, string> = {
  'full-text': 'opened and checked',
  dataset: 'computed from a dataset',
  abstract: 'compared with the abstract',
  'search-snippet': 'seen only in a search excerpt',
}

const CORRECTED = new Set(retractions.corrections.map(({ id }) => id))

/** The day this site opened. */
const OPENED = '2027-01-01'

/** Corrections shown before the rest folds away. */
const RECENT = 6

const number = (value: number) => value.toLocaleString('en-US')
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

function CorrectionList({ items }: { items: Correction[] }) {
  return (
    <ul className={styles.corrections}>
      {items.map(({ date, what, before, after, paperIds = [], link }) => (
        <li key={what}>
          <h3>{what}</h3>
          <dl className={styles.change}>
            <div>
              <dt>Before</dt>
              <dd>
                <del>{before}</del>
              </dd>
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
  )
}

export default function MethodologyPage() {
  const count = countBy(papers)
  const opened = count('full-text')
  const excerptOnly = count('search-snippet')
  const entries = papers.map(toLibraryEntry)
  const found = (result: 'null' | 'safety') => entries.filter((entry) => entry.result === result).length
  const people = entries.filter(({ subject }) => subject === 'people').length
  const abstracts = count('abstract')
  const profiles = strains.flatMap(({ terpeneProfile }) => terpeneProfile ?? [])
  const documented = lineage.edges.filter(({ confidence }) => confidence === 'documented').length

  const steps = [
    {
      title: 'Find it',
      text: 'Titles, authors and numbers must appear in a page, a search result or a dataset that was opened during the research. Nothing is written from memory.',
    },
    {
      title: 'Say who was studied',
      text: 'Each paper gets a study type and its limits. A result in animals or cells is never worded as an effect in people.',
    },
    {
      title: 'Compare the abstract',
      text: `First we tried to disprove ${EXCERPT_CHECK.papers} papers with search excerpts, and corrected ${EXCERPT_CHECK.corrected} entries. Then we compared ${PUBMED_CHECK.papers} with PubMed, and corrected the wording or a number in ${PUBMED_CHECK.corrected}. A script fetched the 177 papers we added last a second time, and compared titles, years, authors and numbers.`,
    },
    {
      title: 'Open the full text',
      text: `An abstract can leave out a caveat or a number in a table. ${opened === 0 ? 'No paper has been through this step yet.' : `So far we have opened ${opened} papers.`} Human trials and safety reports come first, because mistakes there matter most.`,
    },
    {
      title: 'Ask again later',
      text: `A paper can be withdrawn after we read it. On ${longDate(retractions.checked)} we asked PubMed about all ${retractions.papers} papers it lists. ${retractions.retracted.length + retractions.doubted.length === 0 ? 'None had been retracted or put in doubt.' : `${retractions.retracted.length + retractions.doubted.length} had been retracted or put in doubt.`} Journals had published a correction to ${retractions.corrections.length}. Where one touches what we say, or could not be read, the page of the paper tells you.`,
    },
    ...(opened < papers.length
      ? [
          {
            title: `${papers.length - opened} to go`,
            text: `${number(abstracts)} are compared with their abstract only.${excerptOnly > 0 ? ` ${number(excerptOnly)} we have seen only in search excerpts.` : ''} Many of them are not free to read. Follow the link to the original before you rely on one.`,
          },
        ]
      : []),
  ]

  return (
    <>
      <PaperWall
        papers={entries.map(({ id, subject }, index) => ({ id, subject, verification: papers[index]!.verification, corrected: CORRECTED.has(id) }))}
        steps={steps}
      >
        <h1>
          {opened === 0 ? (
            `${number(papers.length)} papers, each compared with its abstract`
          ) : (
            <>
              Full text opened for <mark>{number(opened)}</mark> of {number(papers.length)} papers
            </>
          )}
        </h1>
        <p>How we check facts, and how far we have come</p>
      </PaperWall>

      <section className={styles.section}>
        <div className={styles.head}>
          <h2>Where we stand today</h2>
          <p>
            Every fact needs a source. When we cannot find one, we leave the space empty instead of guessing. This is how
            far the checking has come, for papers and for everything else.
          </p>
        </div>
        <ul className={styles.records}>
          {RECORDS.map(({ label, count: of }) => {
            const levels = VERIFICATION_ORDER.map((level) => ({ level, total: of(level) }))
            return (
              <li key={label}>
                <h3>{label}</h3>
                <div className={styles.bar} aria-hidden="true">
                  {levels.map(
                    ({ level, total }) =>
                      total > 0 && <span key={level} data-level={level} style={{ flexGrow: total }} />,
                  )}
                </div>
                <p>
                  {levels.map(
                    ({ level, total }) =>
                      // Zero opened is worth saying. Other empty levels are not.
                      (total > 0 || level === 'full-text') && (
                        <span key={level}>
                          <i data-level={level} />
                          <strong>{number(total)}</strong> {LEVEL[level]}
                        </span>
                      ),
                  )}
                </p>
              </li>
            )
          })}
        </ul>
        <p className={styles.small}>
          “Opened and checked” means that we opened the source itself. Papers we then read in full, without the extra files
          that some have. For other pages we checked the passages we cite. For a Leafly or Wikipedia page, that confirms what the page says, not that it is true. Counted from
          our data when this page was built. A source is counted each time we use it.
        </p>
        <p className={styles.small}>
          For history we count claims, not pages: {number(HISTORY.opened)} of {number(HISTORY.total)} have at least one source
          that we opened and that says so itself. Another {number(EXCERPTS.beside)} pages stand beside them as further reading. We have
          seen those only in search excerpts.
        </p>
        <p className={styles.small}>
          How a terpene smells, when it boils and where else it is found comes mostly from supplier and reference pages. We
          have seen most of those only in search excerpts, so treat them as common descriptions.
        </p>
      </section>

      <section id="selection" className={styles.selection}>
        <h2>We did not choose our papers systematically</h2>
        <div>
          <div>
            <h3>What we did</h3>
            <p>
              We looked for studies on terpenes in cannabis, and on the questions people ask about it: sleep, pain, driving,
              pregnancy and others. We used web search results and PubMed, from 31 December 2026 to 2 January 2027, and followed
              what we found. Some papers came later, to check or balance a claim that was already here.
            </p>
            <p>
              We did not write down our search words, set rules in advance for what counts, or keep a list of what we left out.
              So nobody can repeat our search.
            </p>
            <p>
              A few choices are on record. Fenchol and valencene have no page, because we had found only one lab or animal study
              for each. One study on immunotherapy is missing, because{' '}
              <a href="https://pubmed.ncbi.nlm.nih.gov/40940851/">a published comment</a> lists serious errors in its statistics.
            </p>
          </div>
          <div>
            <h3>What follows from that</h3>
            <ul>
              <li>An important paper can be missing.</li>
              <li>Ten papers that agree do not settle a question. The number only counts what we found.</li>
              <li>An empty place means that our library has nothing. It does not mean that nobody studied it.</li>
            </ul>
            <p>
              Systematic reviews search by fixed rules, and say which papers they left out. Trust them more than our choice.
            </p>
            <Link href="/research?type=systematic-review">See the systematic reviews we hold</Link>
          </div>
        </div>
      </section>

      <section className={styles.never}>
        <h2>What we never do</h2>
        <ul>
          <li>Say that a strain treats, helps or causes anything. Findings belong to a substance or a paper.</li>
          <li>Turn a terpene profile into a predicted effect.</li>
          <li>Suggest a dose.</li>
          <li>Use shops, breeders or community sites as medical evidence.</li>
          <li>Leave out a null result or a safety finding because it spoils a good story.</li>
        </ul>
      </section>

      <section className={styles.evidence}>
        <h2 className={styles.tally}>
          Of all {number(papers.length)} papers, <Link href="/research?who=people">{people}</Link> studied people,{' '}
          <Link href="/research?tag=null">
            <ResultMark result="null" />
            {found('null')}
          </Link>{' '}
          found no clear effect and{' '}
          <Link href="/research?tag=safety">
            <ResultMark result="safety" />
            {found('safety')}
          </Link>{' '}
          are about safety.
        </h2>
        <div>
          <p>
            Every finding carries its study type, and studies in people come first. A review is only as good as what it
            collected, so we count one as human evidence only when it covered studies in people.
          </p>
          <Link href="/learn/how-solid-is-a-study">What each kind of study can show</Link>
        </div>
      </section>

      <div className={styles.pair}>
        <section>
          <h2>Strain chemistry</h2>
          <p>
            A strain name does not guarantee what is inside. We show amounts only when a source printed them, and only
            the order when that is all the source gave. Results from different studies are never averaged together.
          </p>
          <Link href="/learn/read-a-terpene-profile">How to read a terpene profile</Link>
        </section>
        <section>
          <h2>Strain history</h2>
          <p>
            Many family trees rest on breeders’ own accounts. Each link is marked documented, widely reported or
            disputed, and competing versions are shown side by side. Only {documented} of {lineage.edges.length} links are
            documented, and some of those rest on what the breeder said in an interview. Breeder and community sources
            are allowed here, and labelled.
          </p>
          <Link href="/history">See the history</Link>
        </section>
      </div>

      <section id="who" className={styles.who}>
        <h2>No doctor or pharmacist has reviewed these pages yet</h2>
        <div>
          <p>
            We do not say here yet who runs this site. So do not take our word for anything: every finding links to its paper,
            and the paper counts, not our summary of it.
          </p>
          <p>
            We do not have a public address for reporting mistakes yet either. Until we do, the link to the original on every
            paper page is the best way to check us.
          </p>
          <p>If a decision about your health depends on it, ask a doctor or pharmacist.</p>
        </div>
      </section>

      <section id="corrections" className={styles.section}>
        <div className={styles.head}>
          <h2>What we got wrong</h2>
          <div>
            <p>
              When an entry is wrong, we change it, and we change every claim that rests on it. Each paper’s page lists
              where we use it, so nothing is missed. If the meaning changed, the old and new versions are listed here and
              stay here. Spelling fixes and missing identifiers are not listed.
            </p>
            {CORRECTIONS.every(({ date }) => date <= OPENED) && (
              <p>All corrections so far date from the last two days before this site opened.</p>
            )}
          </div>
        </div>
        <CorrectionList items={CORRECTIONS.slice(0, RECENT)} />
        {CORRECTIONS.length > RECENT && (
          <details className={styles.older}>
            <summary>{CORRECTIONS.length - RECENT} more corrections</summary>
            <CorrectionList items={CORRECTIONS.slice(RECENT)} />
          </details>
        )}
      </section>
    </>
  )
}
