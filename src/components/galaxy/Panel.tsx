import Link from 'next/link'
import { shortName } from '@/lib/genealogy'
import type { CSSProperties, Ref } from 'react'
import type { GalaxyStrain } from '@/lib/galaxy'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './Panel.module.scss'

const LISTED = 5

interface PanelProps {
  ref: Ref<HTMLElement>
  strain: GalaxyStrain
  strains: GalaxyStrain[]
  picked: boolean
  /** No room for one more in the comparison. */
  full: boolean
  onPick: () => void
  onOpen: (index: number) => void
  onClose: () => void
}

const listed = new Intl.ListFormat('en-GB')

/** What is known about the open strain, and where to go from it. */
export default function Panel({ ref, strain, strains, picked, full, onPick, onOpen, onClose }: PanelProps) {
  const { id, kind, samples, aromas, terpenes, near } = strain
  const name = shortName(strain.name)
  const most = terpenes[0]?.share ?? 1
  const scored = near.some(({ score }) => score !== null)
  return (
    <aside ref={ref} className={styles.panel} aria-labelledby="galaxy-strain">
      <div className={styles.body}>
        <button type="button" className={styles.close} aria-label={`Close ${name}`} onClick={onClose}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3 3 10 10M13 3 3 13" />
          </svg>
        </button>
        <h2 id="galaxy-strain" tabIndex={-1}>
          {name}
        </h2>
        <p className={styles.smell}>
          {aromas.length > 0 ? `Described as ${listed.format(aromas)}.` : 'No source describes its smell yet.'}
        </p>

        <h3>{kind === 'measured' ? 'Terpenes' : 'Terpenes, order only'}</h3>
        <ol className={styles.terpenes} data-kind={kind}>
          {terpenes.slice(0, LISTED).map((terpene) => (
            <li
              key={terpene.id}
              style={
                {
                  '--color': terpeneColor(terpene.id),
                  '--share': (terpene.share ?? 0) / most,
                } as CSSProperties
              }
            >
              <span>{terpene.name}</span>
              {terpene.share !== null && <b>{percentText(terpene.share)}</b>}
            </li>
          ))}
        </ol>
        <p className={styles.note}>
          {kind === 'measured'
            ? `Shares of all terpenes the lab reported${samples ? `, from ${samples} ${samples === 1 ? 'sample' : 'samples'}` : ''}.`
            : 'The source gives the order of the terpenes, not the amounts.'}
        </p>

        <h3>{scored ? 'Nearest strains, by overlap' : 'Share top terpenes with'}</h3>
        <ul className={styles.near}>
          {near.map(({ index, label }) => {
            const other = strains[index]!
            return (
              <li key={other.id}>
                <button type="button" onClick={() => onOpen(index)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img src={`/blooms/${other.id}.webp`} alt="" width={44} height={44} />
                  <span>{shortName(other.name)}</span>
                  <b>{label}</b>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className={styles.actions}>
        <Link href={`/strains/${id}`}>Open {name}</Link>
        <button
          type="button"
          aria-pressed={picked}
          aria-label={`Compare ${name}`}
          disabled={full && !picked}
          onClick={onPick}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d={picked ? 'm2.5 8.5 4 4 7-9' : 'M8 2.5v11M2.5 8h11'} />
          </svg>
          Compare
        </button>
      </div>
    </aside>
  )
}
