import type { ReactNode } from 'react'
import Cite, { getPaper } from '@/components/learn/Cite'
import ResultMark from '@/components/research/ResultMark'
import { papers } from '@/lib/data'
import { CAPSULE, DIALS, HEART, KNOWN, MISSING, MODEL, ODDS, ROAD, ROAD_TEXT, SEIZURES, SHARES } from './data'
import styles from './Exhibits.module.scss'

/** The papers behind a drawing, and who has a stake in them. */
function From({ ids }: { ids: readonly string[] }) {
  const ties = ids.flatMap((id) => getPaper(id).interests ?? [])
  return (
    <div className={styles.from}>
      <Cite ids={ids} />
      {ties.length > 0 && <p>{ties.join(' ')}</p>}
    </div>
  )
}

function Head({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figcaption className={styles.head}>
      <h2>{title}</h2>
      <p>{children}</p>
    </figcaption>
  )
}

const vars = (values: Record<string, number | string>) => values as React.CSSProperties
const unique = (ids: string[]) => [...new Set(ids)]
const SAID = { safety: 'worse', mixed: 'borderline', null: 'no clear difference', effect: 'better', measured: '' } as const

/** A road that runs down the page, one stretch per hour. */
function Road() {
  const hours = [0, 1, 2, 3, 4, 5, 6, 7]
  return (
    <figure className={`${styles.exhibit} ${styles.road}`}>
      <Head title="Hours after inhaling">
        A triangle is worse driving than with placebo, a half disc is borderline, a ring is no clear difference. The simulator
        tested 191 people who use cannabis regularly, the car 26 who use it now and then. The third lane is a model.
      </Head>
      <div className={styles.lanes}>
        <ol className={styles.hours} aria-hidden="true">
          {hours.map((hour) => (
            <li key={hour} style={vars({ '--at': hour })}>
              {hour === 0 ? 'Now' : hour}
            </li>
          ))}
        </ol>
        {ROAD.map(({ name, moments }) => (
          <div key={name} className={styles.lane}>
            <strong>{name}</strong>
            <ul>
              {moments.map(({ from, to = from, result }) => (
                <li key={from} data-result={result} style={vars({ '--at': from, '--long': to - from })}>
                  <ResultMark result={result} size={30} />
                  <span className={styles.spoken}>
                    After{' '}
                    {from < 1 || to < 2
                      ? `${Math.round(from * 60)}${to > from ? ` to ${Math.round(to * 60)}` : ''} minutes`
                      : `${from}${to > from ? ` to ${to}` : ''} hours`}
                    : {SAID[result]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className={styles.lane} data-model="" style={vars({ '--most': MODEL.most, '--all': MODEL.almostAll })}>
          <strong>Model</strong>
          <i aria-hidden="true" />
        </div>
        <ul className={styles.signs}>
          {ROAD_TEXT.map(({ at, text }) => (
            <li key={at} style={vars({ '--at': at })}>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <From ids={unique([...ROAD.map(({ paperId }) => paperId), MODEL.paperId])} />
    </figure>
  )
}

/** The slice of a disc of radius 50 that starts at the top. */
function slice(share: number) {
  const angle = share * 2 * Math.PI
  return `M0 0V-50A50 50 0 ${share > 0.5 ? 1 : 0} 1 ${(50 * Math.sin(angle)).toFixed(2)} ${(-50 * Math.cos(angle)).toFixed(2)}Z`
}

/** Moons: the lit part is what changed. */
function Dials() {
  return (
    <figure className={`${styles.exhibit} ${styles.dials}`}>
      <Head title="How much is a little?">Each slice is drawn to size. Nothing here is a promise for a night of yours.</Head>
      <ul>
        {DIALS.map(({ whole, part, figure, unit, text, paperId, result }) => (
          <li key={unit} data-result={result}>
            <svg viewBox="-51 -51 102 102" aria-hidden="true">
              <circle r="50" />
              <path d={slice(part / whole)} />
            </svg>
            <div>
              <h3>
                <b>{figure}</b> {unit}
              </h3>
              <p>{text}</p>
              <From ids={[paperId]} />
            </div>
          </li>
        ))}
      </ul>
    </figure>
  )
}

/** Where a ratio stands between 0.5 and 10, in percent of the width. */
const SCALE = [0.5, 10] as const
const along = (ratio: number) => (Math.log(ratio / SCALE[0]) / Math.log(SCALE[1] / SCALE[0])) * 100

/** Two decimals, as in the abstracts, but 4.8 stays 4.8. */
const shown = (ratio: number) => (ratio < 4 && ratio !== 2.4 ? ratio.toFixed(2) : String(ratio))

/** Every range the library holds on the heart, on one scale. */
function Ranges() {
  return (
    <figure className={`${styles.exhibit} ${styles.ranges}`}>
      <Head title="How much higher, and how sure?">
        At the line, people who use cannabis fare like those who do not. Each bar is the range the authors give, and the dot is
        their best figure. Orange bars stay clear of the line. Pale ones touch it, so there may be no difference. These are links,
        not causes.
      </Head>
      <div className={styles.scale} aria-hidden="true">
        {[0.5, 1, 2, 5, 10].map((tick) => (
          <span key={tick} style={vars({ '--x': along(tick) })}>
            <span>{tick === 1 ? 'No difference' : tick === 0.5 ? 'Half' : `${tick} times`}</span>
            <span data-short>{tick === 1 ? 'Same' : tick === 0.5 ? 'Half' : `${tick}×`}</span>
          </span>
        ))}
      </div>
      {HEART.map(({ name, rows }) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul>
            {rows.map(({ paperId, range, who }) => {
              const { value, low, high } = getPaper(paperId).ranges![range]!
              return (
                <li key={paperId} data-clear={low > 1 || high < 1 || undefined}>
                  <div className={styles.who}>
                    <p>{who}</p>
                    <Cite ids={[paperId]} />
                  </div>
                  <div className={styles.track} style={vars({ '--one': along(1) })}>
                    <i style={vars({ '--x': along(low), '--w': along(high) - along(low) })} />
                    <i data-dot="" style={vars({ '--x': along(value) })} />
                    <span data-before={high > 5 || undefined} style={vars({ '--x': along(high > 5 ? low : high) })}>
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
      <p className={styles.note}>
        The authors use three measures that are close but not the same: risk, odds and hazard ratios. A study that followed 5,113
        young adults for more than 25 years found no link either, but its abstract gives no figure to draw.{' '}
        <Cite ids={['reis-2017-cardia-heart']} />
      </p>
    </figure>
  )
}

const HUNDRED = Array.from({ length: 100 }, (_, index) => index)

/** A hundred seeds in rows of ten, the first ones filled. */
function Field({ filled, unsure = filled, faint }: { filled: number; unsure?: number; faint?: number }) {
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

/** Two halves of the page: the same hundred people with placebo and with the capsule. */
function Versus() {
  return (
    <figure className={`${styles.exhibit} ${styles.versus}`}>
      <Head title="Two groups, counted in hundreds">
        147 people still got sick from chemotherapy despite standard drugs. Chance gave some of them placebo on top, the others a capsule with
        THC and CBD. Each seed is one in a hundred people of its group.
      </Head>
      <div className={styles.halves}>
        <p>Placebo</p>
        <p>THC and CBD</p>
        {CAPSULE.rows.map(({ name, placebo, given, result }) => (
          <section key={name} data-result={result}>
            <h3>{name}</h3>
            {[placebo, given].map((count, side) => (
              <div key={side}>
                <b>
                  {count}
                  <span className={styles.spoken}> in 100 with {side === 0 ? 'placebo' : 'the capsule'}</span>
                </b>
                <Field filled={count} />
              </div>
            ))}
          </section>
        ))}
      </div>
      <From ids={[CAPSULE.paperId]} />
    </figure>
  )
}

/** A month as a line with one spike per seizure. The last one is as high as its fraction. */
function spikes(count: number) {
  const whole = Math.ceil(count)
  const step = 300 / (whole + 1)
  const marks = Array.from({ length: whole }, (_, index) => {
    const x = step * (index + 1)
    const high = 40 * Math.min(1, count - index)
    return `H${(x - 5).toFixed(1)}l2.5 ${(high * 0.3).toFixed(1)}L${(x + 0.5).toFixed(1)} ${(50 - high).toFixed(1)}L${(x + 3).toFixed(1)} ${(50 + high * 0.45).toFixed(1)}L${(x + 5).toFixed(1)} 50`
  })
  return `M0 50${marks.join('')}H300`
}

/** A month before and a month during the trial, seizure by seizure. */
function Spikes() {
  return (
    <figure className={`${styles.exhibit} ${styles.spikes}`}>
      <Head title="One month, one line">
        Every spike is a convulsive seizure. Each line shows the median: half of the children and young adults had more, half had
        fewer. We know only how many there were, so we spread them evenly.
      </Head>
      {SEIZURES.groups.map(({ name, before, during }, index) => (
        <section key={name} data-given={index === 0 || undefined}>
          <h3>{name}</h3>
          {[
            ['before the trial', before],
            ['during it', during],
          ].map(([when, count]) => (
            <div key={when}>
              <svg viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true">
                <path d={spikes(Number(count))} vectorEffect="non-scaling-stroke" />
              </svg>
              <p>
                <b>{count}</b> a month {when}
              </p>
            </div>
          ))}
        </section>
      ))}
      <From ids={[SEIZURES.paperId]} />
    </figure>
  )
}

/** Pillars as high as the odds. */
function Pillars() {
  const ranges = getPaper(ODDS.paperId).ranges!
  const pillars = [
    { name: 'Never used', value: 1, low: 1, high: 1 },
    ...ODDS.names.map((name, index) => ({ name, ...ranges[index]! })),
  ]
  return (
    <figure className={`${styles.exhibit} ${styles.pillars}`}>
      <Head title="The odds, side by side">
        How many times the odds of a first psychosis, compared with people who never used cannabis. A pillar is full up to the
        lower end of the range the authors give, and striped up to the higher one. The edge is their best figure. Strong means 10%
        THC or more.
      </Head>
      <ol>
        {pillars.map(({ name, value, low, high }) => (
          <li key={name} style={vars({ '--value': value, '--low': low, '--high': high })}>
            <div aria-hidden="true">
              <i />
              <i />
            </div>
            <p>
              <b>{value}</b> {name}
              {high > low && (
                <small>
                  somewhere from {low} to {high}
                </small>
              )}
            </p>
          </li>
        ))}
      </ol>
      <From ids={[ODDS.paperId]} />
    </figure>
  )
}

/** Out of a hundred: filled is the lower end of the range, striped goes up to the higher one. */
function Shares() {
  const ranges = getPaper(SHARES.paperId).ranges!
  return (
    <figure className={`${styles.exhibit} ${styles.shares}`}>
      <Head title="Out of a hundred">
        Full seeds are the least the authors expect. Open ones may come on top, because nobody knows the number exactly.
      </Head>
      <ul>
        {SHARES.groups.map(({ range, who, what }) => {
          const { value, low, high } = ranges[range]!
          return (
            <li key={range}>
              <Field filled={low} unsure={high} />
              <p>
                <b>{value}</b> in 100 {who} {what}.{' '}
                <small>
                  It could be {low} to {high}.
                </small>
              </p>
            </li>
          )
        })}
      </ul>
      <From ids={[SHARES.paperId]} />
    </figure>
  )
}

/** Medicine by medicine: what is known, then what is not. */
function Medicines() {
  return (
    <figure className={`${styles.exhibit} ${styles.medicines}`}>
      <Head title="Medicine by medicine">
        The short bar is the usual amount in the blood. The long one is the amount once people also took CBD, where somebody
        measured it.
      </Head>
      {KNOWN.map(({ name, medicines }) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul>
            {medicines.map(({ name: medicine, text, times, paperIds, result }) => (
              <li key={medicine} data-result={result}>
                <h4>
                  <ResultMark result={result} size={26} /> {medicine}
                </h4>
                <div>
                  <p>{text}</p>
                  {times && (
                    <div className={styles.amounts} aria-hidden="true">
                      <i style={vars({ '--times': 1 })} />
                      {times.map((many) => (
                        <i key={many} data-with="" style={vars({ '--times': many })}>
                          {many}×
                        </i>
                      ))}
                    </div>
                  )}
                  <From ids={paperIds} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className={styles.missing} id="nothing-on">
        <h3>Nothing in our library</h3>
        <p>
          We hold {papers.length} papers. None tested cannabis together with any of these. That does not mean that they are safe
          together. Ask a doctor or pharmacist.
        </p>
        <ul>
          {MISSING.map(({ name }) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
    </figure>
  )
}

/** Topics whose data is best seen in a drawing of its own. `beside` stands next to the opening, `below` crosses the page under it. */
export const EXHIBITS: Record<string, { Drawing: () => ReactNode; place: 'beside' | 'below' }> = {
  driving: { Drawing: Road, place: 'beside' },
  sleep: { Drawing: Dials, place: 'below' },
  heart: { Drawing: Ranges, place: 'below' },
  nausea: { Drawing: Versus, place: 'below' },
  epilepsy: { Drawing: Spikes, place: 'below' },
  psychosis: { Drawing: Pillars, place: 'beside' },
  dependence: { Drawing: Shares, place: 'below' },
  'other-medicines': { Drawing: Medicines, place: 'below' },
}
