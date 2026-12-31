import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPaper } from '@/components/learn/Cite'
import Figure from '@/components/learn/Figure'
import styles from '@/components/learn/Guide.module.scss'
import { citedIds, guides, isSourced } from '@/components/learn/guides'
import Statements, { StatementText } from '@/components/learn/Statements'
import type { Block } from '@/components/learn/types'
import { shortCite } from '@/components/research/paperInfo'
import SubjectMark from '@/components/research/SubjectMark'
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

function GuideBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return <Statements items={block.items} />
    case 'list':
      return (
        <ul className={styles.list}>
          {block.items.map((item, index) => (
            <li key={index}>
              <StatementText item={item} />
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
    case 'figure':
      return <Figure id={block.id} />
  }
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const guide = guides.find((item) => item.slug === slug)
  if (!guide) notFound()

  const cited = citedIds(guide).map(getPaper)
  const read = cited.filter(({ verification }) => verification === 'full-text').length
  const sorted = sortEntries(cited.map(toLibraryEntry), 'evidence').map(({ id }) => getPaper(id))
  const next = guide.next.flatMap((id) => guides.find((item) => item.slug === id) ?? [])

  return (
    <article>
      <header className={styles.intro}>
        <Link href="/learn">All guides</Link>
        <h1>{guide.title}</h1>
        <p className={styles.question}>{guide.question}</p>
        <div className={styles.answer}>
          <Statements items={guide.answer} />
        </div>
      </header>

      <div className={styles.body}>
        {guide.sections.map(({ heading, blocks }) => (
          <section key={heading} className={styles.section}>
            <h2>{heading}</h2>
            <div className={styles.content}>
              {blocks.map((block, index) => (
                <GuideBlock key={index} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className={styles.papers}>
        <h2>Papers behind this guide</h2>
        <p>
          {read === cited.length
            ? 'We have read all of them in full.'
            : `We have read ${read === 0 ? 'none' : read} of these ${cited.length} papers in full so far. ${read === 0 ? 'All' : 'The rest'} were checked from abstracts or search excerpts, so follow the links before you rely on a number.`}
        </p>
        <ul>
          {sorted.map((paper) => (
            <li key={paper.id}>
              <span>
                <SubjectMark subject={subjectOf(paper)} size={18} />
                {EVIDENCE_LABEL[paper.evidenceLevel]}
              </span>
              <Link href={`/research/${paper.id}`}>{paper.title}</Link>
              <span>{shortCite(paper)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.next}>
        <h2>Keep reading</h2>
        <ul>
          {next.map(({ slug: id, title, question }) => (
            <li key={id}>
              <Link href={`/learn/${id}`}>{title}</Link>
              <p>{question}</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
