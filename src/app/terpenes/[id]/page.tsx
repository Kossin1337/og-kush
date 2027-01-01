import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import CheckBadge from '@/components/research/CheckBadge'
import SourceList from '@/components/SourceList'
import { displayWidth, widestPart } from '@/components/terpenes/displayWidth'
import FindingList from '@/components/terpenes/FindingList'
import { findingsFor, humanReach } from '@/components/terpenes/findings'
import { litProps } from '@/components/terpenes/lit'
import MoleculeHero from '@/components/terpenes/MoleculeHero'
import { leadsIn, occurrence } from '@/components/terpenes/occurrence'
import RichStrains from '@/components/terpenes/RichStrains'
import StrainOccurrence from '@/components/terpenes/StrainOccurrence'
import { papers, strains, terpenes } from '@/lib/data'
import { describeMolecule, stereoNote, subscript } from '@/lib/moleculeGeometry'
import { moleculeFor, moleculesAbout } from '@/lib/molecules'
import { pathSteps } from '@/lib/chemistry'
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

/** "citrus, orange and lemon" */
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`)

/** A share of this size or more makes a strain "rich" in a terpene. Below it, we only say which strains have the most. */
const RICH = 0.2

/** Lets the heading fill the line exactly, on one line where there is room and split at its hyphens where there is not. */
const fit = (name: string) =>
  ({ '--name': displayWidth(name).toFixed(2), '--part': widestPart(name).toFixed(2) }) as React.CSSProperties

function Neighbour({ terpene, label }: { terpene: Terpene; label: string }) {
  const molecule = moleculeFor(terpene.id)
  return (
    <Link href={`/terpenes/${terpene.id}`} {...litProps(terpene.id)}>
      <span>{label}</span>
      {molecule && <MoleculeSketch molecule={molecule} />}
      <strong style={fit(terpene.name)}>{terpene.name}</strong>
    </Link>
  )
}

export default async function TerpenePage({ params }: Props) {
  const terpene = await find(params)
  if (!terpene) notFound()

  const molecule = moleculeFor(terpene.id)
  const built = pathSteps.find((step) => step.terpene === terpene.id)
  const color = terpeneColor(terpene.id)
  const findings = findingsFor(terpene, papers)
  const count = (outcome: string) => findings.filter((finding) => finding.outcome === outcome).length
  const inPeople = findings.filter(({ subject }) => subject === 'people')
  const mixed = inPeople.filter(({ mixture }) => mixture).length
  const reach = humanReach(findings)
  const cited = [...new Map(findings.flatMap((finding) => finding.papers).map((paper) => [paper.id, paper])).values()]
  const where = occurrence(terpene.id, strains)
  const leads = leadsIn(where)
  const listed = where.measured.length + where.ranked.length
  const index = terpenes.indexOf(terpene)
  const previous = terpenes[(index - 1 + terpenes.length) % terpenes.length]!
  const next = terpenes[(index + 1) % terpenes.length]!
  const stereo = molecule && stereoNote(molecule)
  const lower = terpene.name.toLowerCase()
  const stage = litProps(terpene.id)
  const top = where.measured.find(({ basis }) => basis === 'flower')?.share ?? 0

  return (
    <article className={styles.page} style={stage.style}>
      <header className={styles.stage} {...stage} data-arrive="field">
        <nav className={styles.steps} aria-label="Terpenes">
          <Link href="/terpenes">All terpenes</Link>
          <Link href={`/terpenes/${previous.id}`} {...litProps(previous.id)}>
            Previous<span>: {previous.name}</span>
          </Link>
          <Link href={`/terpenes/${next.id}`} {...litProps(next.id)}>
            Next<span>: {next.name}</span>
          </Link>
        </nav>
        <h1 style={fit(terpene.name)}>{terpene.name}</h1>
        {terpene.aroma.length > 0 && (
          <ul className={styles.smell} aria-label="Smells">
            {terpene.aroma.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        )}
        {molecule ? (
          <MoleculeHero molecule={molecule} name={terpene.name} color={color} />
        ) : (
          <p>We have no structure for this terpene yet.</p>
        )}
      </header>

      <section>
        <div className={styles.summary}>
          <h2>What was found</h2>
          {findings.length === 0 ? (
            <p className={styles.nothing}>
              We have no sourced findings on this terpene yet. That is a gap in the research we hold, not a sign that it
              does nothing or that it is safe.
            </p>
          ) : (
            <div>
              <p>
                {plural(findings.length, 'finding')},{' '}
                {reach === 'none' ? 'none from studies in people' : `${inPeople.length} from studies in people`}
                {reach === 'mixture'
                  ? ', who got it only as part of a mixture'
                  : mixed > 0 && `, ${mixed} of them with a mixture`}
                . {count('null') > 0 && `${count('null')} looked for an effect and found none. `}
                {count('safety') > 0
                  ? `${count('safety')} ${count('safety') === 1 ? 'is' : 'are'} about safety. `
                  : 'Our library holds no safety finding on this terpene, which does not show that it is safe. '}
                These findings are about the terpene, not about any strain that contains it.
              </p>
              <CheckBadge papers={cited} />
            </div>
          )}
        </div>
        {findings.length > 0 && <FindingList terpene={terpene.id} findings={findings} molecule={molecule} />}
      </section>

      <section className={styles.strains}>
        <div className={styles.lead}>
          <h2>{top >= RICH ? `Strains rich in ${lower}` : top > 0 ? `Strains with the most ${lower}` : `Strains with ${lower}`}</h2>
          {listed > 0 && (
            <p>
              {top > 0 && `The large number is ${lower} as a share of all terpenes the lab reported in that flower. `}
              Our data reports it in {listed} of the {strains.length} strains with a terpene profile,{' '}
              {leads > 0 ? `and as the largest terpene in ${leads}` : 'but never as the largest terpene'}. That says
              nothing about how a strain will feel.
            </p>
          )}
        </div>
        <RichStrains measured={where.measured} terpene={terpene} terpenes={terpenes} />
        <StrainOccurrence name={lower} color={color} data={where} />
      </section>

      <section className={styles.basics}>
        <h2>The molecule itself</h2>
        <dl>
          <div className={styles.nature}>
            <dt>Also found in</dt>
            <dd>{terpene.alsoFoundIn.length > 0 ? list(terpene.alsoFoundIn) : 'No sourced list yet'}</dd>
          </div>
          <div>
            <dt>Boils at</dt>
            <dd>{terpene.boilingPointC === null ? 'Not settled' : `${terpene.boilingPointC} °C`}</dd>
            <dd>
              {terpene.boilingPointC === null
                ? 'Our sources give no single value.'
                : 'A lab value at normal pressure, not a vaporizer setting.'}
            </dd>
          </div>
          {(terpene.class || terpene.formula) && (
            <div>
              <dt>Chemistry</dt>
              <dd>{terpene.formula ? subscript(terpene.formula) : terpene.class}</dd>
              {terpene.formula && terpene.class && <dd>{terpene.class.replace(/^./, (c) => c.toUpperCase())}</dd>}
            </div>
          )}
        </dl>
        <div className={styles.about}>
          {molecule && (
            <div>
              <h3>About the model</h3>
              <p>{describeMolecule(molecule)}</p>
              {built && (
                <p>
                  <Link href={`/chemistry#${built.id}`}>Watch the plant build it</Link>, atom by atom.
                </p>
              )}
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
            <h3>Sources for the basics</h3>
            <p>Aroma, occurrence, boiling point and structure come from these pages.</p>
            {terpene.sources.length > 0 ? <SourceList sources={terpene.sources} /> : <p>No sources recorded yet.</p>}
          </div>
        </div>
      </section>

      <nav className={styles.neighbours} aria-label="More terpenes">
        <Neighbour terpene={previous} label="Previous" />
        <Neighbour terpene={next} label="Next" />
      </nav>
    </article>
  )
}
