import Link from 'next/link'
import { terpenes } from '@/lib/data'
import { amountFormat, terpeneLabel, type Measurement } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { shortPercent } from './percent'
import styles from './TerpeneAmounts.module.scss'

/** Unspecified pinene has no page of its own. */
function TerpeneName({ id }: { id: string }) {
  const name = terpeneLabel(terpenes, id)
  return terpenes.some((t) => t.id === id) ? <Link href={`/terpenes/${id}`}>{name}</Link> : name
}

function Missing({ title, ids }: { title: string; ids: string[] }) {
  if (ids.length === 0) return null
  return (
    <p className={styles.missing}>
      <strong>{title}</strong>
      {ids.map((id) =>
        terpenes.some((t) => t.id === id) ? (
          <TerpeneName key={id} id={id} />
        ) : (
          <span key={id}>{terpeneLabel(terpenes, id)}</span>
        ),
      )}
    </p>
  )
}

/** A table whose middle column is a bar chart on one shared scale. The thin line is the spread the source reports. */
export function MeasuredAmounts({ data, name }: { data: Measurement; name: string }) {
  const { readings, unit, n, trace, absent } = data
  const top = Math.max(...readings.map(({ value, sd }) => value + (sd ?? 0)))
  const format = amountFormat(readings)
  const hasSpread = readings.some(({ sd }) => sd !== null)
  return (
    <>
      <table className={styles.table}>
        <caption>Terpenes in {name}, highest first</caption>
        <thead>
          <tr>
            <th scope="col">Terpene</th>
            <td />
            <th scope="col">{hasSpread ? `${unit}, average ± spread` : `${unit}, average`}</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {readings.map(({ id, value, share, sd }) => (
            <tr key={id}>
              <th scope="row">
                <TerpeneName id={id} />
              </th>
              <td className={styles.plot}>
                <div>
                  <span
                    data-petals-to={id}
                    style={{ width: `${(value / top) * 100}%`, background: terpeneColor(id) }}
                  />
                  {sd !== null && (
                    <i
                      style={{
                        left: `${(Math.max(0, value - sd) / top) * 100}%`,
                        right: `${100 - ((value + sd) / top) * 100}%`,
                      }}
                    />
                  )}
                </div>
              </td>
              <td>
                {format(value)}
                {sd !== null && <small> ± {format(sd)}</small>}
              </td>
              <td>{shortPercent(share)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Missing title="Tested for and not found:" ids={absent} />
      <Missing title="Found, but too little to count:" ids={trace} />
      {hasSpread && (
        <p className={styles.key}>
          The light line on each bar is the spread the source reports, either side of the average.
          {n !== 1 && ' Where it is long, the results differed a lot from each other.'}
        </p>
      )}
    </>
  )
}

/** Same terpenes, no amounts: open rings and words, never a bar. */
export function RankedOrder({ order }: { order: string[] }) {
  return (
    <ol className={styles.order}>
      {order.map((id) => (
        <li key={id}>
          <span data-petals-to={id} style={{ borderColor: terpeneColor(id) }} aria-hidden="true" />
          <strong>
            <TerpeneName id={id} />
          </strong>
        </li>
      ))}
    </ol>
  )
}
