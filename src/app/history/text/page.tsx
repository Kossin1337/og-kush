import type { Metadata } from 'next'
import Link from 'next/link'
import Bloom from '@/components/history/Bloom'
import { CHECK_LABEL, CHECK_MEANING, checkOf, type Check } from '@/components/history/check'
import Checked from '@/components/history/Checked'
import { CONFIDENCE_LABEL, LINK_MEANING } from '@/components/history/confidence'
import Folds from '@/components/history/Folds'
import HistoryNav from '@/components/history/HistoryNav'
import PrintButton from '@/components/history/PrintButton'
import Sources from '@/components/history/Sources'
import { lineage } from '@/lib/data'
import type { TimelineEvent } from '@/lib/eras'
import { plainName, shortName } from '@/lib/genealogy'
import { childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import type { Confidence, LineageNode } from '@/lib/types'
import { claims, eras, slim } from '../data'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Strain history in writing',
  description: 'The timeline and every strain in the family tree as one text: place, date, story, parents, offspring and sources. Made to be read, searched and printed.',
}

const said = (confidence: Confidence) => CONFIDENCE_LABEL[confidence].toLowerCase()
/** Some places say where the pin on the map stands. There is no map here. */
const withoutPin = (place: string) => place.replace(/;? ?\bpin(: [^);]*| only)/, '').replace(/\s*\(\)/, '')
const slimOf = new Map(slim.nodes.map((node) => [node.id, node]))
const events = eras.reduce((sum, era) => sum + era.events.length, 0)

/** Strains by first letter, in the order of a dictionary. Names that start with a digit come first. */
const letters = [...lineage.nodes]
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
  .reduce((groups, node) => {
    const first = node.name.normalize('NFD').charAt(0).toUpperCase()
    const letter = /[A-Z]/.test(first) ? first : '1'
    return groups.set(letter, [...(groups.get(letter) ?? []), node])
  }, new Map<string, LineageNode[]>())

const FIRST = 3
/** What a closed chapter holds: its first names and how many more. */
const inside = (names: string[]) =>
  names.length > FIRST + 1 ? `${names.slice(0, FIRST).join(', ')} and ${names.length - FIRST} more` : names.join(', ')

function Links({ title, items }: { title: string; items: Relative[] }) {
  if (items.length === 0) return null
  return (
    <p>
      <b>{title}:</b>{' '}
      {items.map(({ node, edge }, i) => {
        const check = checkOf(edge.sources)
        return (
          <span key={node.id}>
            {i > 0 && ', '}
            <a href={`#${node.id}`}>{shortName(plainName(node.name))}</a> ({said(edge.confidence)}
            {check && check !== 'opened' && `, ${CHECK_LABEL[check].toLowerCase()}`})
          </span>
        )
      })}
      .
    </p>
  )
}

function Event({ event }: { event: TimelineEvent }) {
  return (
    <li id={event.id} className={styles.entry} data-faint={checkOf(event.sources) === 'excerpt' || undefined}>
      <div className={styles.margin}>
        <p className={styles.year}>{event.yearLabel}</p>
        {event.place && <p>{withoutPin(event.place.name)}</p>}
      </div>
      <div className={styles.story}>
        <h4>{event.title}</h4>
        <p>{event.text}</p>
      </div>
      <div className={styles.proof}>
        <p>
          {CONFIDENCE_LABEL[event.confidence]} <Checked sources={event.sources} />
        </p>
        <Sources sources={event.sources} />
      </div>
    </li>
  )
}

function Strain({ node }: { node: LineageNode }) {
  const slimNode = slimOf.get(node.id)!
  return (
    <li id={node.id} className={styles.entry} data-faint={checkOf(node.sources) === 'excerpt' || undefined}>
      <div className={styles.margin}>
        {slimNode.lead && <Bloom strain={slimNode} width={256} className={styles.bloom} />}
        <p>{[node.origin?.place && withoutPin(node.origin.place), node.origin?.country].filter(Boolean).join(', ') || 'Place unknown'}</p>
        <p>{node.era ?? 'Date unknown'}</p>
      </div>
      <div className={styles.story}>
        <h4>{slimNode.lead ? <Link href={`/strains/${node.id}`}>{plainName(node.name)}</Link> : plainName(node.name)}</h4>
        {node.story && <p>{node.story}</p>}
        <p>
          {node.kind === 'landrace' ? 'A landrace. ' : ''}
          {node.breeder && `Breeder: ${node.breeder}.`}
        </p>
        <Links title="Parents" items={parentsOf(lineage, node.id)} />
        <Links title="Offspring" items={childrenOf(lineage, node.id)} />
      </div>
      <div className={styles.proof}>
        <p>
          Origin story {said(node.confidence)} <Checked sources={node.sources} />
        </p>
        <Sources sources={node.sources} />
      </div>
    </li>
  )
}

/** Everything the story, the map and the family tree show, as a book: for reading, searching and printing. */
export default function HistoryTextPage() {
  return (
    <div className={styles.record}>
      <header className={styles.intro}>
        <HistoryNav current="/history/text" />
        <div>
          <h1>Strain history in writing</h1>
          <div className={styles.about}>
            <p>
              {events} events, {lineage.nodes.length} strains and {lineage.edges.length} family links on one page, each with its
              sources. Made to be read, searched and printed.
            </p>
            <PrintButton className={styles.print} />
          </div>
        </div>
      </header>

      <nav className={styles.index} aria-label="On this page">
        <ul>
          <li>
            <a href="#timeline">Timeline</a>
          </li>
          {[...letters.keys()].map((letter) => (
            <li key={letter}>
              <a href={`#letter-${letter}`} aria-label={letter === '1' ? 'Strains that start with a digit' : `Strains with ${letter}`}>
                {letter === '1' ? '0–9' : letter}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section className={styles.words} aria-labelledby="words">
        <h2 id="words">What the labels mean</h2>
        <div>
          <p>
            We opened a source and checked it for {claims.events.opened} of the {claims.events.total} events, {claims.strains.opened} of
            the {claims.strains.total} origin stories and {claims.links.opened} of the {claims.links.total} family links. The others are
            marked, and their stories are set in lighter type.
          </p>
          <p>{LINK_MEANING}</p>
        </div>
        <dl>
          {(Object.keys(CHECK_MEANING) as Check[]).map((check) => (
            <div key={check}>
              <dt>{CHECK_LABEL[check]}</dt>
              <dd>{CHECK_MEANING[check]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="timeline" className={styles.part} aria-labelledby="timeline-title">
        <h2 id="timeline-title">Timeline</h2>
        {eras.map((era) => (
          <section key={era.id} className={styles.chapter} aria-labelledby={`${era.id}-title`}>
            <details data-fold="" open suppressHydrationWarning>
              <summary>
                <h3 id={`${era.id}-title`}>{era.name}</h3>
                <span>{era.events.length} events</span>
              </summary>
              <ol>
                {era.events.map((event) => (
                  <Event key={event.id} event={event} />
                ))}
              </ol>
            </details>
          </section>
        ))}
      </section>

      <section className={styles.part} aria-labelledby="strains-title">
        <h2 id="strains-title">Strains from A to Z</h2>
        {[...letters].map(([letter, nodes]) => (
          <section key={letter} id={`letter-${letter}`} className={styles.chapter} aria-labelledby={`title-${letter}`}>
            <details data-fold="" open suppressHydrationWarning>
              <summary>
                <h3 id={`title-${letter}`} className={styles.letter}>
                  {letter === '1' ? '0–9' : letter}
                </h3>
                <span>{inside(nodes.map(({ name }) => shortName(plainName(name))))}</span>
              </summary>
              <ol>
                {nodes.map((node) => (
                  <Strain key={node.id} node={node} />
                ))}
              </ol>
            </details>
          </section>
        ))}
      </section>
      <Folds />
    </div>
  )
}
