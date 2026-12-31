import Link from 'next/link'
import { terpenes } from '@/lib/data'
import { amountFormat, percentText, terpeneLabel, type Measurement } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './TerpeneAmounts.module.scss'

/** Unspecified pinene has no page of its own. */
function TerpeneName({ id }: { id: string }) {
  const name = terpeneLabel(terpenes, id)
  return terpenes.some((t) => t.id === id) ? <Link href={`/terpenes/${id}`}>{name}</Link> : name
}

const list = (ids: string[]) => ids.map((id) => terpeneLabel(terpenes, id).toLowerCase()).join(', ')

/** A table whose middle column is a bar chart on one shared scale. The thin line is the spread the source reports. */
export function MeasuredAmounts({ data, name }: { data: Measurement; name: string }) {
  const { readings, unit, trace, absent } = data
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
                  <span style={{ width: `${(value / top) * 100}%`, background: terpeneColor(id) }} />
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
              <td>{percentText(share)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {(trace.length > 0 || absent.length > 0) && (
        <p>
          {trace.length > 0 && <>Tested for, but too little to count: {list(trace)}. </>}
          {absent.length > 0 && <>Tested for and not found: {list(absent)}.</>}
        </p>
      )}
      {hasSpread && (
        <p>
          The thin line on each bar is the spread the source reports, either side of the average. Where it is long, the
          results differed a lot from each other.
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
          <span style={{ borderColor: terpeneColor(id) }} />
          <strong>
            <TerpeneName id={id} />
          </strong>
        </li>
      ))}
    </ol>
  )
}
