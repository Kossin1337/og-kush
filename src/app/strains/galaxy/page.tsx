import type { Metadata } from 'next'
import Link from 'next/link'
import { galaxy } from '@/components/galaxy/data'
import GalaxyView from '@/components/galaxy/GalaxyView'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Strain galaxy',
  description: `A map of ${galaxy.strains.length} cannabis strains. The closer two strains stand, the more alike their terpenes are.`,
  alternates: { canonical: '/strains/galaxy' },
}

/** Without scripts the picture, the words and the list follow each other like on any page. */
const PLAIN = `
[data-galaxy-stage]{height:auto!important;min-height:0!important;padding-top:4.5rem}
[data-galaxy-stage] img{position:static!important;height:auto!important}
[data-galaxy-ui]{position:relative!important;inset:auto!important;transform:none!important;opacity:1!important;visibility:visible!important;padding:3rem var(--gutter) 0}`

export default function GalaxyPage() {
  const { strains, regions } = galaxy
  return (
    <>
      <GalaxyView galaxy={galaxy}>
        <section className={styles.list} aria-labelledby="galaxy-all">
          <h2 id="galaxy-all">All strains by leading terpene</h2>
          <p>
            Strains with lab results are placed by how much of their terpene profiles overlaps, and the more samples
            they have, the nearer they float. Strains shown with open rings have a source for the order of their
            terpenes but not for the amounts, so they are placed by that order, further back. Groups with the same
            leading terpene stand a little apart. A flat map cannot keep every distance, so the exact overlap is on each
            strain. <Link href="/methodology">How we check facts</Link>
          </p>
          {regions.map(({ id, name, count }, region) => (
            <section key={id} className={styles.region} aria-labelledby={`galaxy-${id}`}>
              <h3 id={`galaxy-${id}`} style={{ borderColor: terpeneColor(id) }}>
                {name} <small>{count}</small>
              </h3>
              <ul>
                {strains
                  .filter((strain) => strain.region === region)
                  .sort((a, b) => a.name.localeCompare(b.name, 'en'))
                  .map((strain) => {
                    const closest = strain.near[0]
                    return (
                      <li key={strain.id}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                        <img src={`/blooms/${strain.id}.webp`} alt="" width={88} height={88} loading="lazy" />
                        <div>
                          <Link href={`/strains/${strain.id}`}>{strain.name}</Link>
                          <p>
                            {strain.terpenes
                              .slice(0, 3)
                              .map((terpene, index) => {
                                const label = index ? terpene.name.toLowerCase() : terpene.name
                                return terpene.share === null ? label : `${label} ${percentText(terpene.share)}`
                              })
                              .join(', ')}
                          </p>
                          {closest && (
                            <p>
                              Nearest: {strains[closest.index]!.name}, {closest.label}
                            </p>
                          )}
                        </div>
                      </li>
                    )
                  })}
              </ul>
            </section>
          ))}
        </section>
      </GalaxyView>
      <noscript>
        <style>{PLAIN}</style>
      </noscript>
    </>
  )
}
