import type { ReactNode } from 'react'
import Cite, { getPaper } from '@/components/learn/Cite'
import { shortCite } from '@/components/research/paperInfo'
import type { RangeGroup } from './data'
import styles from './Exhibits.module.scss'

/** What the drawings of several topics share. */

/** The papers behind a drawing, and who has a stake in them. `cited` means that the drawing names them itself. */
export function From({ ids, cited }: { ids: readonly string[]; cited?: boolean }) {
  const ties = ids.map(getPaper).filter(({ interests }) => interests)
  if (cited && ties.length === 0) return null
  return (
    <div className={styles.from}>
      {!cited && <Cite ids={ids} />}
      {ties.map((paper) => (
        <p key={paper.id}>
          {ids.length > 1 && <strong>{shortCite(paper)}: </strong>}
          {paper.interests}
        </p>
      ))}
    </div>
  )
}

export function Head({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figcaption className={styles.head}>
      <h2>{title}</h2>
      <p>{children}</p>
    </figcaption>
  )
}

export const vars = (values: Record<string, number | string>) => values as React.CSSProperties

/** Where a ratio stands between the two ends of a scale, in percent of the width. */
export type Scale = readonly [number, number]
export const SCALE: Scale = [0.5, 10]
export const along = (ratio: number, [from, to]: Scale = SCALE) => (Math.log(ratio / from) / Math.log(to / from)) * 100

/** Two decimals, as in the abstracts, but 4.8 stays 4.8. */
export const shown = (ratio: number) => (ratio < 4 && ratio !== 2.4 ? ratio.toFixed(2) : String(ratio))

/** Which side of the line a range stands on as a whole. Undefined where it holds the line, so that the difference may be chance. */
const sideOf = (low: number, high: number, lessIsWorse?: boolean) =>
  low > 1 ? (lessIsWorse ? 'less' : 'more') : high < 1 ? (lessIsWorse ? 'more' : 'less') : undefined

/** What the marks of a range mean, drawn with the marks themselves. With `groups`, green gets a line where one of them is green. */
export function Key({ faint, groups = [] }: { faint?: string; groups?: RangeGroup[] }) {
  const sides = groups.flatMap(({ lessIsWorse, rows }) =>
    rows.map(({ paperId, range }) => {
      const { low, high } = getPaper(paperId).ranges![range]!
      return sideOf(low, high, lessIsWorse)
    }),
  )
  const green = sides.includes('less')
  const orange = !green || sides.includes('more')
  return (
    <ul className={styles.key}>
      <li>
        <i data-line="" /> No difference
      </li>
      <li>
        <i data-dot="" /> Best figure
      </li>
      {orange && (
        <li>
          <i data-bar="" /> {green ? 'Range on the worse side' : 'Range the authors give'}
        </li>
      )}
      {green && (
        <li>
          <i data-green="" /> Range on the better side
        </li>
      )}
      {faint && (
        <li>
          <i data-faint="" /> {faint}
        </li>
      )}
    </ul>
  )
}

const tickName = (tick: number) => (tick === 1 ? 'No difference' : tick === 0.5 ? 'Half' : tick === 0.25 ? 'A quarter' : `${tick} times`)
const tickShort = (tick: number) => (tick === 1 ? 'Same' : tick < 1 ? (tick === 0.5 ? '½' : '¼') : `${tick}×`)

/** Ranges of several studies under each other. The scale runs from the first tick to the last. */
export function RangeRows({ groups, ticks }: { groups: RangeGroup[]; ticks: number[] }) {
  const scale: Scale = [ticks[0]!, ticks.at(-1)!]
  /** Past this the figure stands left of its bar, because a phone has no room on the right. One below the line stands behind the line. */
  const late = Math.min(scale[1] / 2, scale[0] * (scale[1] / scale[0]) ** 0.7)
  /** A bar so long that a phone has room on neither side has its figure underneath. */
  const long = (low: number, high: number) => high > late && along(low, scale) < 30
  return (
    <>
      <div className={styles.scale} aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} style={vars({ '--x': along(tick, scale) })}>
            <span>{tickName(tick)}</span>
            <span data-short>{tickShort(tick)}</span>
          </span>
        ))}
      </div>
      {groups.map(({ name, lessIsWorse, rows }) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul>
            {rows.map(({ paperId, range, who }, index) => {
              const { value, low, high } = getPaper(paperId).ranges![range]!
              return (
                <li key={`${paperId}-${range}`} data-clear={sideOf(low, high, lessIsWorse)}>
                  <div className={styles.who}>
                    <p>{who}</p>
                    {rows[index - 1]?.paperId !== paperId && <Cite ids={[paperId]} />}
                  </div>
                  <div className={styles.track} style={vars({ '--one': along(1, scale) })}>
                    <i style={vars({ '--x': along(low, scale), '--w': along(high, scale) - along(low, scale) })} />
                    <i data-dot="" style={vars({ '--x': along(value, scale) })} />
                    <span
                      data-before={high > scale[1] * 0.6 ? 'always' : high > late ? 'narrow' : undefined}
                      data-under={long(low, high) || undefined}
                      style={vars({ '--mid': (along(low, scale) + along(high, scale)) / 2, '--x': along(high > late ? low : high < 1 ? 1 : high, scale), '--end': along(high, scale) })}
                    >
                      <b>{shown(value)}</b>{' '}
                      <small>
                        ({shown(low)} to {shown(high)})
                      </small>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}

/** The ranks 0 to 99, shuffled the same way every time, so that the marked ones of a hundred look scattered and stand in no row. */
export const SCATTERED = (() => {
  const ranks = Array.from({ length: 100 }, (_, index) => index)
  let seed = 7
  for (let last = 99; last > 0; last--) {
    seed = (seed * 16807) % 2147483647
    const other = seed % (last + 1)
    ;[ranks[last], ranks[other]] = [ranks[other]!, ranks[last]!]
  }
  return ranks
})()

const HUNDRED = Array.from({ length: 100 }, (_, index) => index)

/** A hundred seeds in rows of ten, the first ones filled. */
export function Field({ filled, unsure = filled, faint }: { filled: number; unsure?: number; faint?: number }) {
  return (
    <svg className={styles.field} viewBox="0 0 100 100" aria-hidden="true">
      {HUNDRED.map((index) => (
        <circle
          key={index}
          cx={(index % 10) * 10 + 5}
          cy={95 - Math.floor(index / 10) * 10}
          r="3.9"
          data-on={index < filled ? '' : index < unsure ? 'unsure' : undefined}
          data-best={faint !== undefined && index === faint - 1 ? '' : undefined}
        />
      ))}
    </svg>
  )
}
