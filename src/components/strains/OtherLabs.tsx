import type { CSSProperties } from 'react'
import Cite from '@/components/learn/Cite'
import { terpenes } from '@/lib/data'
import { percentText, terpeneLabel } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import type { Strain, TerpeneProfile } from '@/lib/types'
import styles from './OtherLabs.module.scss'

const sharesOf = ({ values }: TerpeneProfile) => {
  const found = Object.entries(values).filter(([, value]) => value > 0)
  const total = found.reduce((sum, [, value]) => sum + value, 0)
  return found.map(([id, value]) => ({ id, share: value / total })).sort((a, b) => b.share - a.share)
}

/** One name, measured by several labs: the quickest way to see that a name is not a recipe. */
export default function OtherLabs({ strain }: { strain: Strain }) {
  const { terpeneProfile: own, otherProfiles } = strain
  if (!own || !otherProfiles) return null
  const rows = [{ ...own, note: 'The measurement this page is built on.' }, ...otherProfiles]
  return (
    <section className={styles.section}>
      <h2>Same name, other labs</h2>
      <p>
        {rows.length === 2 ? 'Two' : 'Three'} labs tested flower called {strain.name}, and their pictures differ. Plants and growers vary,
        and the labs did not look for the same compounds. A name on a jar does not fix what is in it. Each bar is one lab.
      </p>
      <ol>
        {rows.map((row) => {
          const shares = sharesOf(row)
          return (
            <li key={row.sourceIds[0]}>
              <div className={styles.bar} aria-hidden="true">
                {shares.map(({ id, share }) => (
                  <i key={id} style={{ flexGrow: share, '--terpene': terpeneColor(id) } as CSSProperties} />
                ))}
              </div>
              <div className={styles.words}>
                <ul>
                  {shares.slice(0, 3).map(({ id, share }) => (
                    <li key={id} style={{ '--terpene': terpeneColor(id) } as CSSProperties}>
                      {terpeneLabel(terpenes, id)} <b>{percentText(share)}</b>
                    </li>
                  ))}
                </ul>
                <p>
                  {row.note} <Cite ids={row.sourceIds} />
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
