import timeline from '@data/timeline.json'
import type { Metadata } from 'next'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import EvidenceLadder from '@/components/learn/EvidenceLadder'
import { getPaper } from '@/components/learn/Cite'
import { shortCite } from '@/components/research/paperInfo'
import { type Correction, CORRECTIONS, EXCERPT_CHECK, PUBMED_CHECK } from '@/components/research/corrections'
import ResultMark from '@/components/research/ResultMark'
import { VERIFICATION_ORDER } from '@/components/research/studyTypes'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { parseFinding, subjectOf } from '@/lib/paperFilters'
import type { Source, Verification } from '@/lib/types'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'How we check facts',
  description:
    'How this site grades medical evidence, strain chemistry and strain history, how far each source has been checked, and what we have corrected.',
}

type Checked = { verification: Verification }

/** Each page once, at the furthest level we reached with it. */
function distinct(sources: Source[]): Checked[] {
  const best = new Map<string, Checked>()
  for (const { url, verification } of sources) {
    const known = best.get(url)
    if (!known || VERIFICATION_ORDER.indexOf(verification) < VERIFICATION_ORDER.indexOf(known.verification)) {
      best.set(url, { verification })
    }
  }
  return [...best.values()]
}

const HISTORY = distinct(
  [...(timeline as unknown as { sources: Source[] }[]), ...lineage.nodes, ...lineage.edges].flatMap(
    ({ sources }) => sources,
  ),
)

const RECORDS: { label: string; items: Checked[] }[] = [
  { label: 'Papers', items: papers },
  { label: 'Strain profiles with amounts', items: strains.flatMap(({ terpeneProfile }) => terpeneProfile ?? []) },
  { label: 'Sources for strain rankings', items: strains.flatMap(({ dominantSources }) => dominantSources ?? []) },
  { label: 'Sources for terpene facts', items: terpenes.flatMap(({ sources }) => sources) },
  { label: 'Sources for history and family trees', items: HISTORY },
]

const LEVEL: Record<Verification, string> = {
  'full-text': 'opened and checked',
  dataset: 'computed from a dataset',
  abstract: 'compared with the abstract',
  'search-snippet': 'seen only in a search excerpt',
}

/** How far down each drawn page is filled. A picture of the level, not a measurement. */
const DEPTH: Record<Verification, number> = { 'full-text': 1, dataset: 1, abstract: 0.34, 'search-snippet': 0.12 }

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
  )
}

export default function MethodologyPage() {
  const count = (level: Verification, items: Checked[]) =>
    items.filter(({ verification }) => verification === level).length
  const opened = count('full-text', papers)
  const excerptOnly = count('search-snippet', papers)
  const people = papers.filter((paper) => subjectOf(paper) === 'people').length
  const tagged = (tag: 'null' | 'safety') =>
    papers.filter(({ finding }) => parseFinding(finding).tags.includes(tag)).length
  const abstracts = count('abstract', papers)
  const profiles = strains.flatMap(({ terpeneProfile }) => terpeneProfile ?? [])
  const profilesOpened = count('full-text', profiles)

  const documented = lineage.edges.filter(({ confidence }) => confidence === 'documented').length
  // The least checked papers come first, where they are easiest to see.
  const pages = [...papers].sort((a, b) => DEPTH[a.verification] - DEPTH[b.verification])

  return (
    <>
      <header className={styles.stage}>
        <h1>How we check facts</h1>
        <p className={styles.lead}>
          {opened === 0
            ? `We have not read any of our ${papers.length} papers in full yet.`
            : `We have opened ${opened} of our ${papers.length} papers to check what we cite.`}
        </p>
        <div className={styles.pages} aria-hidden="true">
          {pages.map(({ id, verification }) => (
            <i key={id} style={{ '--depth': `${DEPTH[verification] * 100}%` } as CSSProperties} />
          ))}
        </div>
        <p className={styles.caption}>
          Each page is one paper, dark as far down as we got. {number(abstracts)} were compared with the abstract their
          authors published. {excerptOnly > 0 && `${number(excerptOnly)} we have seen only in search excerpts.`}
        </p>
      </header>

      <section className={styles.section}>
        <div className={styles.head}>
          <h2>Where we stand today</h2>
          <div>
            <p>
              Every fact needs a source. When we cannot find one, we leave the space empty instead of guessing. An
              abstract confirms the main result in the authors’ own words. It can still leave out a caveat in the methods
              or a number in a table.
            </p>
            <p>So treat our entries as signposts, and read the original before you rely on one.</p>
          </div>
        </div>
        <ul className={styles.records}>
          {RECORDS.map(({ label, items }) => {
            const levels = VERIFICATION_ORDER.map((level) => ({ level, total: count(level, items) }))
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
          “Opened and checked” means that we opened the source itself and checked the tables or passages we cite, not
          every page. For a Leafly or Wikipedia page, that confirms what the page says, not that it is true. Counted from
          our data when this page was built. History sources are counted once each. Other sources are counted each time we
          use them.
        </p>
      </section>

      <section className={styles.how}>
        <h2>How an entry is made</h2>
        <ol>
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
              First we tried to disprove {EXCERPT_CHECK.papers} papers using search excerpts, and corrected{' '}
              {EXCERPT_CHECK.corrected} entries. Then we compared all {PUBMED_CHECK.papers} papers with PubMed, and
              corrected the wording or a number in {PUBMED_CHECK.corrected}. Both checks were finished on{' '}
              {longDate(PUBMED_CHECK.date)}.
            </p>
          </li>
          <li>
            <h3>Open the source</h3>
            <p>
              For {number(profilesOpened)} of {number(profiles.length)} measured strain profiles, we opened the paper and
              compared our numbers with its tables. We also opened {number(count('full-text', HISTORY))} of {number(HISTORY.length)} history sources.{' '}
              {opened === 0
                ? 'No paper finding has been through this step yet.'
                : `For findings, this is done for ${opened} papers.`}{' '}
              Human trials and safety reports come first, because mistakes there matter most.
            </p>
          </li>
        </ol>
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
        <div className={styles.head}>
          <h2>Medical evidence</h2>
          <p>
            Findings are labelled by study type. This is the order we use, from most to least useful for people. A review
            is only as good as what it collected, so we count a review as human evidence only when it covered studies in
            people.
          </p>
        </div>
        <EvidenceLadder />
        <ul className={styles.counts}>
          <li>
            <Link href="/research?who=people">
              <strong>{people}</strong> <span>papers in people</span>
            </Link>
          </li>
          <li>
            <Link href="/research?tag=null">
              <strong>{tagged('null')}</strong>{' '}
              <span>
                <ResultMark tags={['null']} size={18} />
                found no effect
              </span>
            </Link>
          </li>
          <li>
            <Link href="/research?tag=safety">
              <strong>{tagged('safety')}</strong>{' '}
              <span>
                <ResultMark tags={['safety']} size={18} />
                about safety
              </span>
            </Link>
          </li>
        </ul>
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

      <section id="corrections" className={styles.section}>
        <div className={styles.head}>
          <h2>What we got wrong</h2>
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
