import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import MoleculeViewer from '@/components/molecule/MoleculeViewer'
import SourceList from '@/components/SourceList'
import FindingList, { FindingItem } from '@/components/terpenes/FindingList'
import { findingsFor } from '@/components/terpenes/findings'
import { inkOn } from '@/components/terpenes/ink'
import { leadsIn, occurrence } from '@/components/terpenes/occurrence'
import StrainOccurrence from '@/components/terpenes/StrainOccurrence'
import { papers, strains, terpenes } from '@/lib/data'
import { describeMolecule, stereoNote, subscript } from '@/lib/moleculeGeometry'
import { moleculeFor, moleculesAbout } from '@/lib/molecules'
import { terpeneColor } from '@/lib/terpeneColors'
import type { Terpene } from '@/lib/types'
import styles from './page.module.scss'

type Props = { params: Promise<{ id: string }> }

export const generateStaticParams = () => terpenes.map(({ id }) => ({ id }))

const find = async (params: Props['params']) => {
  const { id } = await params
  return terpenes.find((terpene) => terpene.id === id)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const terpene = await find(params)
  if (!terpene) return { title: 'Terpene not found' }
  const human = findingsFor(terpene, papers).filter(({ subject }) => subject === 'people').length
  return {
    title: terpene.name,
    description: `${terpene.name}: 3D molecule, aroma, strains and research. ${
      human > 0 ? `${human} ${human === 1 ? 'finding' : 'findings'} from studies in people, shown first.` : 'No study in people in our library.'
    }`,
  }
}

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** Longest unbreakable part of a name. The heading shrinks to fit it on small screens. */
const longestPart = (name: string) => Math.max(...name.split(/(?<=-)|\s/).map((part) => part.length))

function Neighbour({ terpene, label }: { terpene: Terpene; label: string }) {
  const color = terpeneColor(terpene.id)
  const molecule = moleculeFor(terpene.id)
  return (
    <Link href={`/terpenes/${terpene.id}`} style={{ background: color, color: inkOn(color) }}>
      {molecule && <MoleculeSketch molecule={molecule} />}
      <span className={styles.plate}>
        {label} <strong>{terpene.name}</strong>
      </span>
    </Link>
  )
}

export default async function TerpenePage({ params }: Props) {
  const terpene = await find(params)
  if (!terpene) notFound()

  const molecule = moleculeFor(terpene.id)
  const color = terpeneColor(terpene.id)
  const findings = findingsFor(terpene, papers)
  const safety = findings.filter(({ outcome }) => outcome === 'safety')
  const others = findings.filter(({ outcome }) => outcome !== 'safety')
  const nulls = others.filter(({ outcome }) => outcome === 'null').length
  const inPeople = findings.filter(({ subject }) => subject === 'people')
  const human = inPeople.filter(({ mixture }) => !mixture).length
  const unread = findings.some((finding) => finding.papers.some((paper) => paper.verification === 'search-snippet'))
  const where = occurrence(terpene.id, strains)
  const leads = leadsIn(where)
  const listed = where.measured.length + where.ranked.length
  const index = terpenes.indexOf(terpene)
  const previous = terpenes[(index - 1 + terpenes.length) % terpenes.length]!
  const next = terpenes[(index + 1) % terpenes.length]!
  const stereo = molecule && stereoNote(molecule)

  return (
    <>
      <header className={styles.intro}>
        <div className={styles.title}>
          <p className={styles.back}>
            <Link href="/terpenes">All terpenes</Link>
          </p>
          <h1 style={{ '--longest': longestPart(terpene.name) } as React.CSSProperties}>{terpene.name}</h1>
        </div>
        <dl className={styles.facts}>
          {terpene.aroma.length > 0 && (
            <div>
              <dt>Smells of</dt>
              <dd>{terpene.aroma.join(', ')}</dd>
            </div>
          )}
          <div>
            <dt>Also found in</dt>
            <dd>{terpene.alsoFoundIn.length > 0 ? terpene.alsoFoundIn.join(', ') : 'No sourced list yet'}</dd>
          </div>
          <div>
            <dt>Boils at</dt>
            <dd>
              {terpene.boilingPointC === null
                ? 'No single value in our sources'
                : `${terpene.boilingPointC} °C. This is a lab value at normal pressure, not a vaporizer setting.`}
            </dd>
          </div>
          {(terpene.class || terpene.formula) && (
            <div>
              <dt>Chemistry</dt>
              <dd>{[terpene.class, terpene.formula && subscript(terpene.formula)].filter(Boolean).join(', ')}</dd>
            </div>
          )}
          <div>
            <dt>Studied in people</dt>
            <dd>{human > 0 ? plural(human, 'finding') : inPeople.length > 0 ? 'Only as part of a mixture' : 'Not in our library'}</dd>
          </div>
        </dl>
        {molecule ? (
          <MoleculeViewer className={styles.model} molecule={molecule} name={terpene.name} color={color} />
        ) : (
          <p className={styles.model}>We have no structure for this terpene yet.</p>
        )}
      </header>

      {safety.length > 0 && (
        <section className={styles.safety}>
          <h2>Safety findings</h2>
          <ul>
            {safety.map((finding) => (
              <FindingItem key={finding.text} finding={finding} tagged={false} />
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section}>
        <h2>What the research found</h2>
        {findings.length === 0 ? (
          <p>We have no sourced findings on this terpene yet.</p>
        ) : (
          <p className={styles.summary}>
            {plural(others.length, 'finding')}
            {safety.length > 0 && ', besides the safety findings above'}.{' '}
            {nulls > 0 && `${nulls} of them looked for an effect and found none. `}
            {safety.length === 0 && 'Our library holds no safety finding on this terpene, which does not show that it is safe. '}
            These findings are about the terpene, not about any strain that contains it.
            {unread && ' Unless marked otherwise, we checked the papers on this page from search excerpts and have not read them in full yet.'}
          </p>
        )}
        {findings.length > 0 && <FindingList findings={others} />}
      </section>

      <section className={`${styles.section} ${styles.strains}`}>
        <h2>Strains with {terpene.name.toLowerCase()}</h2>
        {listed > 0 && (
          <p className={styles.summary}>
            Reported in {listed} of the {strains.length} strains in our data,{' '}
            {leads > 0 ? `and the largest terpene in ${leads}` : 'but never as the largest terpene'}.
          </p>
        )}
        <StrainOccurrence name={terpene.name.toLowerCase()} color={color} data={where} />
      </section>

      <section className={`${styles.section} ${styles.closing}`}>
        {molecule && (
          <div>
            <h2>About the model</h2>
            <p>{describeMolecule(molecule)}</p>
            <p>
              The 3D shape is computed, not measured. A program tried many shapes and kept the one with the lowest
              energy. A real molecule keeps bending and turning.
            </p>
            {stereo && <p>{stereo}</p>}
            <p className={styles.fine}>
              SMILES: <code>{molecule.smiles}</code>
            </p>
            <p className={styles.fine}>{moleculesAbout.method}</p>
          </div>
        )}
        <div>
          <h2>Sources for the basics</h2>
          <p>Aroma, occurrence, boiling point and structure come from these pages.</p>
          {terpene.sources.length > 0 ? <SourceList sources={terpene.sources} /> : <p>No sources recorded yet.</p>}
        </div>
      </section>

      {terpenes.length > 1 && (
        <nav className={styles.neighbours} aria-label="More terpenes">
          <Neighbour terpene={previous} label="Previous:" />
          <Neighbour terpene={next} label="Next:" />
        </nav>
      )}
    </>
  )
}
