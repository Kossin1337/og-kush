import Link from 'next/link'
import Hero from '@/components/home/Hero'
import Shelf from '@/components/home/Shelf'
import SpreadMap from '@/components/home/SpreadMap'
import { guides } from '@/components/learn/guides'
import { fieldOf } from '@/components/terpenes/ink'
import OutcomeTag from '@/components/terpenes/OutcomeTag'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { type StrainCardData, toCard } from '@/lib/strainCards'
import { terpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { landPath, MAP_HEIGHT, project, thinPath } from '@/lib/worldMap'
import styles from './page.module.scss'

const EXAMPLE = 'og-kush'
/** Well-known names, picked by hand. Not a ranking. */
const FAMOUS = [
  'og-kush', 'sour-diesel', 'jack-herer', 'girl-scout-cookies', 'gelato', 'blue-dream', 'northern-lights',
  'white-widow', 'granddaddy-purple', 'super-lemon-haze', 'gorilla-glue-4', 'chemdog', 'wedding-cake', 'ak-47',
]
const SMELLS = ['citrus', 'pine', 'earthy', 'sweet', 'diesel', 'skunky']

const land = thinPath(landPath, 2.5, MAP_HEIGHT)
const cards = strains.flatMap((strain) => toCard(strain, terpenes) ?? [])
const pick = (test: (card: StrainCardData) => boolean) => cards.filter(test).slice(0, 14)
/** The first smell of each terpene that no terpene before it has used, so the wall does not repeat itself. */
const used = new Set<string>()
const smellWall = terpenes.map(({ id, name, aroma }) => {
  const smell = aroma.find((word) => !used.has(word)) ?? aroma[0]
  if (smell) used.add(smell)
  return { id, name, smell }
})
const plainClaim = (claim: string) => claim.replace(/^safety signal[^:]*:\s*/i, '')

export default function Home() {
  const example = strains.find(({ id }) => id === EXAMPLE)!
  const data = terpeneWeights(example)!
  const total = data.weights.reduce((sum, { weight }) => sum + weight, 0)
  const legend = data.weights.slice(0, 6).map(({ id, weight }) => ({
    id,
    name: terpenes.find((terpene) => terpene.id === id)?.name ?? id,
    share: Math.round((weight / total) * 100),
  }))

  const trials = terpenes
    .flatMap((terpene) => {
      const claim = terpene.evidence.find(({ evidenceLevel, mixture }) => evidenceLevel === 'rct' && !mixture)
      return claim ? [{ terpene, ...claim }] : []
    })
    .slice(0, 6)

  // One arc per cross between two places on the map.
  const places = new Map(
    lineage.nodes.flatMap(({ id, origin }) => {
      const at = origin?.lat != null && origin.lon != null ? project(origin.lon, origin.lat) : null
      return at ? [[id, at] as const] : []
    }),
  )
  const arcs = lineage.edges.flatMap(({ parent, child }) => {
    const [a, b] = [places.get(parent), places.get(child)]
    return a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) > 40 ? [[...a, ...b].map(Math.round) as [number, number, number, number]] : []
  })
  const landraces = lineage.nodes.filter(({ kind }) => kind === 'landrace')

  return (
    <>
      <Hero
        strains={strains.map(({ id, name, aliases }) => ({ id, name, aliases }))}
        smells={SMELLS}
        example={{ id: example.id, name: example.name, data, legend }}
      />

      <div className={styles.browse}>
        <Shelf
          title="Names you know"
          note="Every bloom is drawn from that strain’s own terpene data."
          more={{ href: '/strains', label: `All ${strains.length} strains` }}
          strains={FAMOUS.flatMap((id) => cards.find((card) => card.id === id) ?? [])}
        />
        <Shelf
          title="Smells like citrus"
          more={{ href: '/strains?aroma=citrus', label: 'All citrus strains' }}
          strains={pick(({ aromas }) => aromas.some((aroma) => /citrus|lemon|orange/.test(aroma)))}
        />
      </div>

      <section className={styles.smells} aria-labelledby="smells-title">
        <h2 id="smells-title">Follow your nose</h2>
        <ul>
          {smellWall.map(({ id, name, smell }) => {
            const { background, ink } = fieldOf(terpeneColor(id))
            return (
              <li key={id}>
                <Link href={`/terpenes/${id}`} style={{ background, color: ink }}>
                  <strong>{smell}</strong>
                  <span>{name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={styles.history} aria-labelledby="history-title">
        <SpreadMap land={land} arcs={arcs} origins={landraces.flatMap(({ id }) => (places.has(id) ? [places.get(id)!] : []))} />
        <div>
          <h2 id="history-title">How weed crossed the world</h2>
          <p>
            {landraces.length} old local varieties, {lineage.nodes.length - landraces.length} bred strains and{' '}
            {lineage.edges.length} crosses between them, from mountain valleys to modern labs.
          </p>
          <Link href="/history">Trace the family tree</Link>
        </div>
      </section>

      <section className={styles.trials} aria-labelledby="trials-title">
        <header>
          <h2 id="trials-title">What happened when people took part</h2>
          <p>
            One human trial per terpene, including the ones that found nothing.{' '}
            <Link href="/research">Browse all {papers.length} papers</Link>
          </p>
        </header>
        <ul>
          {trials.map(({ terpene, claim, outcome, paperIds }) => (
            <li key={terpene.id}>
              <h3>
                <Link href={`/terpenes/${terpene.id}`}>{terpene.name}</Link>
              </h3>
              <OutcomeTag outcome={outcome ?? 'untested'} />
              <p>{plainClaim(claim)}</p>
              {paperIds[0] && <Link href={`/research/${paperIds[0]}`}>Read the summary</Link>}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.guides} aria-labelledby="guides-title">
        <h2 id="guides-title">Good questions</h2>
        <ul>
          {guides.map(({ slug, title, question }) => (
            <li key={slug}>
              <Link href={`/learn/${slug}`}>
                <strong>{question}</strong>
                <span>{title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
