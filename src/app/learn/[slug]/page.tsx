import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cite, { getPaper } from '@/components/learn/Cite'
import Figure from '@/components/learn/Figure'
import styles from '@/components/learn/Guide.module.scss'
import { citedIds, guides, isSourced } from '@/components/learn/guides'
import GuidePanel from '@/components/learn/GuidePanel'
import GuidePicture, { toneOf } from '@/components/learn/GuidePicture'
import Statements, { StatementText } from '@/components/learn/Statements'
import { type Block, type FigureId, sentencesOf, type Statement } from '@/components/learn/types'
import CheckBadge from '@/components/research/CheckBadge'
import { shortCite } from '@/components/research/paperInfo'
import { onDark, SUBJECT_FIGURE } from '@/components/research/crowds'
import { EVIDENCE_LABEL } from '@/lib/data'
import { sortEntries, subjectOf, toLibraryEntry } from '@/lib/paperFilters'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = guides.find((item) => item.slug === slug)
  if (!guide) return {}
  return {
    title: guide.title,
    description: guide.answer.map((item) => (isSourced(item) ? item.text : item.note)).join(' '),
  }
}

const textOf = (item: Statement) => (isSourced(item) ? item.text : item.note)

/** The answer opens with its first sentence, set large. */
function lead(item: Statement): [string, Statement | null] {
  const [first = '', ...others] = sentencesOf(textOf(item))
  const rest = others.join(' ')
  if (!rest) return [first, null]
  return [first, isSourced(item) ? { ...item, text: rest } : { note: rest }]
}

/** A statement in reading order, with one of its sentences (or all of it) set large. */
function Pull({ item, sentence }: { item: Statement; sentence?: number }) {
  const all = sentencesOf(textOf(item))
  const at = sentence ?? 0
  const parts = [
    all.slice(0, at).join(' '),
    sentence === undefined ? all.join(' ') : (all[at] ?? ''),
    sentence === undefined ? '' : all.slice(at + 1).join(' '),
  ]
  const last = parts[2] ? 2 : 1
  return parts.map(
    (part, index) =>
      part && (
        <p key={index} className={index === 1 ? styles.pull : undefined}>
          {part} {index === last && isSourced(item) && <Cite ids={item.cites} />}
        </p>
      ),
  )
}

/** One of our own rules: what it is stands large, what follows from it below. */
function Rule({ text }: { text: string }) {
  const [what, ...rest] = sentencesOf(text)
  return (
    <>
      <strong>{what}</strong>
      <p>{rest.join(' ')}</p>
    </>
  )
}

function GuideBlock({ block }: { block: Exclude<Block, { type: 'figure' }> }) {
  switch (block.type) {
    case 'text':
      return block.items.map((item, index) =>
        block.pull?.[0] === index ? (
          <Pull key={index} item={item} sentence={block.pull[1]} />
        ) : (
          <Statements key={index} items={[item]} />
        ),
      )
    case 'list':
      return (
        <ul className={styles.list}>
          {block.items.map((item, index) => (
            <li key={index}>
              {isSourced(item) && (
                <span className={styles.mark}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img src={`/figures/${SUBJECT_FIGURE[subjectOf(getPaper(item.cites[0]))]}.webp`} alt="" width={900} height={900} loading="lazy" />
                </span>
              )}
              {isSourced(item) ? (
                <p>
                  <StatementText item={item} />
                </p>
              ) : (
                <Rule text={item.note} />
              )}
            </li>
          ))}
        </ul>
      )
    case 'myth':
      return (
        <div className={styles.myth}>
          <blockquote>“{block.said}”</blockquote>
          <div>
            <Statements items={block.found} />
          </div>
        </div>
      )
  }
}

type Run = { figure: FigureId } | { blocks: Exclude<Block, { type: 'figure' }>[] }

/** Figures break out of the reading column, so text between them is grouped. */
function runsOf(blocks: Block[]): Run[] {
  const runs: Run[] = []
  for (const block of blocks) {
    const last = runs.at(-1)
    if (block.type === 'figure') runs.push({ figure: block.id })
    else if (last && 'blocks' in last) last.blocks.push(block)
    else runs.push({ blocks: [block] })
  }
  return runs
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const guide = guides.find((item) => item.slug === slug)
  if (!guide) notFound()

  const cited = citedIds(guide).map(getPaper)
  const sorted = sortEntries(cited.map(toLibraryEntry), 'evidence').map(({ id }) => getPaper(id))
  const next = guide.next.flatMap((id) => guides.find((item) => item.slug === id) ?? [])

  const [answer, ...more] = guide.answer
  const [verdict, rest] = answer ? lead(answer) : ['', null]

  return (
    <article>
      <header data-arrive="field" className={styles.stage} data-tone={toneOf(guide.slug)}>
        <div>
          <Link href="/learn">All guides</Link>
          <h1>{guide.title}</h1>
          <p>{guide.question}</p>
        </div>
        <div className={styles.picture}>
          <GuidePicture slug={guide.slug} />
        </div>
      </header>

      <div className={styles.answer}>
        <p className={styles.verdict} data-short={verdict.length < 30 || undefined}>
          {verdict}
        </p>
        <div>
          <Statements items={rest ? [rest, ...more] : more} />
        </div>
      </div>

      {guide.sections.map(({ heading, blocks }) => {
        const runs = runsOf(blocks)
        return (
          <section key={heading} className={styles.section}>
            {runs.map((run, index) => {
              const title = index === 0 && <h2>{heading}</h2>
              return 'figure' in run ? (
                <div key={index} className={styles.band} data-figure={run.figure}>
                  {title}
                  <Figure id={run.figure} />
                </div>
              ) : (
                <div key={index} className={styles.column}>
                  {title}
                  {run.blocks.map((block, at) => (
                    <GuideBlock key={at} block={block} />
                  ))}
                </div>
              )
            })}
          </section>
        )
      })}

      <section className={styles.papers}>
        <h2>{cited.length} papers behind this guide</h2>
        <CheckBadge papers={cited} />
        <ul>
          {sorted.map((paper) => (
            <li key={paper.id}>
              <span>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img src={`/figures/${onDark(subjectOf(paper))}.webp`} alt="" width={900} height={900} loading="lazy" />
              </span>
              <p>
                <Link href={`/research/${paper.id}`}>{paper.title}</Link>
                <span>
                  {EVIDENCE_LABEL[paper.evidenceLevel]}, {shortCite(paper)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.next}>
        <h2>Keep reading</h2>
        <ul>
          {next.map((item) => (
            <GuidePanel key={item.slug} guide={item} />
          ))}
        </ul>
      </section>
    </article>
  )
}
