import Link from 'next/link'
import HeroCopy from '@/components/home/HeroCopy'
import Specimens from '@/components/home/Specimens'
import NuggetStage from '@/components/NuggetStage'
import { EVIDENCE_LABEL, lineage, papers, strains, terpenes } from '@/lib/data'
import { spreadPoints } from '@/lib/spread'
import { terpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { landPath, MAP_HEIGHT, MAP_WIDTH, project, thinPath } from '@/lib/worldMap'
import styles from './page.module.scss'

/** Four well-known names whose measured profiles lead with different terpenes. */
const SPECIMENS = ['jack-herer', 'og-kush', 'girl-scout-cookies', 'sour-diesel']

const land = thinPath(landPath, 2.5, MAP_HEIGHT)

const plainFinding = (finding: string) => finding.replace(/^(NULL RESULT|SAFETY|SUPPORTS ENTOURAGE)\s*[:.-]\s*/i, '')

export default function Home() {
  const specimens = SPECIMENS.flatMap((id) => {
    const strain = strains.find((s) => s.id === id)
    const data = strain && terpeneWeights(strain)
    if (!strain?.terpeneProfile || !data || data.ranked) return []
    const { unit, n } = strain.terpeneProfile
    return [
      {
        id,
        name: strain.name,
        unit,
        n,
        weights: data.weights,
        names: Object.fromEntries(data.weights.map((w) => [w.id, terpenes.find((t) => t.id === w.id)?.name ?? w.id])),
      },
    ]
  })

  const humanFindings = terpenes.flatMap((terpene) =>
    terpene.evidence
      .filter(({ evidenceLevel }) => evidenceLevel === 'rct')
      .slice(0, 1)
      .map(({ claim, paperIds }) => ({ terpene, claim, paperId: paperIds[0] })),
  )
  const animalOrCell = papers.filter(({ evidenceLevel }) => evidenceLevel === 'animal' || evidenceLevel === 'in-vitro')

  const pins = spreadPoints(
    lineage.nodes.flatMap((node) => {
      const { lat, lon } = node.origin ?? {}
      const position = lat != null && lon != null ? project(lon, lat) : null
      return position ? [{ id: node.id, x: position[0], y: position[1] }] : []
    }),
  )
  const landraces = new Set(lineage.nodes.filter(({ kind }) => kind === 'landrace').map(({ id }) => id))
  const disputed = lineage.edges.filter(({ confidence }) => confidence === 'disputed').length

  return (
    <>
      <section className={styles.hero}>
        <HeroCopy strains={strains.map(({ id, name, aliases }) => ({ id, name, aliases }))} />
        <NuggetStage className={styles.nugget} />
      </section>

      <section className={styles.specimens} aria-labelledby="specimens-title">
        <div className={styles.lead}>
          <h2 id="specimens-title">Every strain has a shape</h2>
          <p>
            Each form is built from terpene measurements and nothing else. More of a terpene means more of its colour, so
            two strains only look alike when their chemistry is alike.
          </p>
        </div>
        <Specimens items={specimens} />
      </section>

      <section className={styles.evidence} aria-labelledby="evidence-title">
        <div className={styles.lead}>
          <h2 id="evidence-title">What trials in people have found</h2>
          <p>
            One trial per terpene, including those that found no benefit. Most have not been tested in people at all:{' '}
            {animalOrCell.length} papers in our library used animals or cells, and those results may not carry over.
          </p>
          <p>
            <Link href="/research">Browse all {papers.length} papers</Link>
          </p>
        </div>
        <ul>
          {humanFindings.map(({ terpene, claim, paperId }) => (
            <li key={claim}>
              <h3>
                <Link href={`/terpenes/${terpene.id}`}>{terpene.name}</Link>
              </h3>
              <p>{plainFinding(claim)}</p>
              {paperId && (
                <p>
                  <Link href={`/research/${paperId}`}>{EVIDENCE_LABEL.rct}: read the summary</Link>
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.history} aria-labelledby="history-title">
        <div className={styles.lead}>
          <h2 id="history-title">From mountain valleys to modern crosses</h2>
          <p>
            {landraces.size} landraces, {lineage.nodes.length - landraces.size} cultivars and {lineage.edges.length}{' '}
            recorded crosses. {disputed} of those links are disputed, and we show which.
          </p>
          <Link href="/history" className={styles.button}>
            Explore the history
          </Link>
        </div>
        <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label="World map of strain origins">
          <path d={land} />
          {pins.map(({ id, x, y }) => (
            <circle key={id} className={landraces.has(id) ? styles.landrace : undefined} cx={x} cy={y} r={landraces.has(id) ? 7 : 4} />
          ))}
        </svg>
      </section>

      <section className={styles.aromas} aria-labelledby="aromas-title">
        <h2 id="aromas-title">Start with a smell you know</h2>
        <ul>
          {terpenes
            .filter(({ aroma }) => aroma.length > 0)
            .map(({ id, name, aroma }) => (
              <li key={id}>
                <Link href={`/terpenes/${id}`}>
                  <span style={{ background: terpeneColor(id) }} />
                  <strong>{aroma.slice(0, 2).join(', ')}</strong>
                  {name}
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </>
  )
}
