import type { ReactNode } from 'react'
import Cite, { getPaper } from '@/components/learn/Cite'
import ResultMark from '@/components/research/ResultMark'
import { papers } from '@/lib/data'
import {
  type Bar,
  BIRTH,
  CAPSULE,
  FEWER,
  HEART,
  KNOWN,
  MINUTES,
  MISSING,
  MODEL,
  NIGHT,
  NO_TRIAL,
  NOTICED,
  ODDS,
  ROAD,
  ROAD_TEXT,
  SEIZURES,
  SHARES,
} from './data'
import styles from './Exhibits.module.scss'

/** The papers behind a drawing, and who has a stake in them. `cited` means that the drawing names them itself. */
function From({ ids, cited }: { ids: readonly string[]; cited?: boolean }) {
  const ties = ids.flatMap((id) => getPaper(id).interests ?? [])
  if (cited && ties.length === 0) return null
  return (
    <div className={styles.from}>
      {!cited && <Cite ids={ids} />}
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

/** Every trial a large review found, as sheets around the empty place of the one it did not find. */
function NoTrial() {
  const { paperId, trials, across, down, hole } = NO_TRIAL
  const [left, top] = [(across - hole) / 2, (down - hole) / 2]
  const inHole = (x: number, y: number) => x >= left && x < left + hole && y >= top && y < top + hole
  const sheets = Array.from({ length: across * down }, (_, index) => [index % across, Math.floor(index / across)] as const)
  return (
    <figure className={`${styles.exhibit} ${styles.missing}`}>
      <Head title={`${trials} trials, none on depression`}>
        A review from 2026 gathered trials of cannabinoids for mental health and addiction. Each sheet is one of them. The place
        in the middle stayed empty.
      </Head>
      <div className={styles.sheets}>
        <svg viewBox={`0 0 ${across * 10} ${down * 12}`} aria-hidden="true">
          {sheets
            .filter(([x, y]) => !inHole(x, y))
            .map(([x, y]) => (
              <rect key={`${x} ${y}`} x={x * 10 + 1} y={y * 12 + 1} width="8" height="10" rx="1.6" />
            ))}
          <rect data-empty="" x={left * 10 + 1.5} y={top * 12 + 1.5} width={hole * 10 - 3} height={hole * 12 - 3} rx="4" />
        </svg>
        <p>
          <b>0</b> trials on depression
        </p>
      </div>
      <From ids={[paperId]} />
    </figure>
  )
}

/** People out of a hundred as discs, minutes as bars of an hour, and a share of the night as a strip. */
function Night() {
  const ranges = getPaper(NOTICED[0]!.paperId).ranges!
  return (
    <figure className={`${styles.exhibit} ${styles.night}`}>
      <Head title="How much is a little?">
        A disc is a hundred people. It is full up to the lower end of the range the authors give, and striped up to the higher
        one. The white line is their best figure. Nothing here is a promise for a night of yours.
      </Head>
      <div className={styles.noticed}>
        <ul>
          {NOTICED.map(({ range, unit, text, result }) => {
            const { value, low, high } = ranges[range]!
            return (
              <li key={unit} data-result={result}>
                <svg viewBox="-51 -51 102 102" aria-hidden="true">
                  <defs>
                    <pattern
                      id={`stripe-${range}`}
                      width="5"
                      height="5"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <rect width="2.2" height="5" />
                    </pattern>
                  </defs>
                  <circle r="50" />
                  <path d={slice(high / 100)} fill={`url(#stripe-${range})`} />
                  <path d={slice(low / 100)} data-full="" />
                  <line y1="-4" y2="-50" transform={`rotate(${value * 3.6})`} />
                </svg>
                <div>
                  <h3>
                    <b>{value}</b> {unit}
                  </h3>
                  <p>
                    {text} The range is {low} to {high}.
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
        <From ids={[NOTICED[0]!.paperId]} />
      </div>
      <div className={styles.minutes}>
        <section>
          <p>{MINUTES.text} Each bar is an hour.</p>
          {MINUTES.rows.map(({ minutes, unit }) => (
            <div key={unit}>
              <h3>
                <b>{minutes}</b> {unit}
              </h3>
              <i style={vars({ '--part': minutes / 60 })} aria-hidden="true" />
            </div>
          ))}
          <From ids={[MINUTES.paperId]} />
        </section>
        <section data-result="effect">
          <p>{NIGHT.text}</p>
          <h3>
            <b>{NIGHT.points}</b> {NIGHT.unit}
          </h3>
          <i style={vars({ '--part': NIGHT.points / 100 })} aria-hidden="true" />
          <From ids={[NIGHT.paperId]} />
        </section>
      </div>
    </figure>
  )
}

/** Where a ratio stands between the two ends of a scale, in percent of the width. */
type Scale = readonly [number, number]
const SCALE: Scale = [0.5, 10]
const along = (ratio: number, [from, to]: Scale = SCALE) => (Math.log(ratio / from) / Math.log(to / from)) * 100

/** Two decimals, as in the abstracts, but 4.8 stays 4.8. */
const shown = (ratio: number) => (ratio < 4 && ratio !== 2.4 ? ratio.toFixed(2) : String(ratio))

/** What the marks of a range mean, drawn with the marks themselves. */
function Key({ faint }: { faint?: string }) {
  return (
    <ul className={styles.key}>
      <li>
        <i data-line="" /> No difference
      </li>
      <li>
        <i data-dot="" /> Best figure
      </li>
      <li>
        <i data-bar="" /> Range the authors give
      </li>
      {faint && (
        <li>
          <i data-faint="" /> {faint}
        </li>
      )}
    </ul>
  )
}

/** What goes with cannabis in pregnancy. The harms have the whole width, so nothing else can look larger. */
function Births() {
  const ranges = getPaper(BIRTH.paperId).ranges!
  const scale: Scale = [0.92, 2.3]
  return (
    <figure className={`${styles.exhibit} ${styles.births}`}>
      <Head title="Higher odds of four problems">
        The odds after cannabis use in pregnancy, compared with pregnancies without it. Tobacco was allowed for. These are links,
        not proven causes. The abstract does not say how common each problem is, so we cannot say how many more births that means.
      </Head>
      <Key faint="Low certainty, the authors say" />
      <div className={styles.ticks} aria-hidden="true">
        {[1, 1.5, 2].map((tick) => (
          <span key={tick} style={vars({ '--x': along(tick, scale) })}>
            {tick === 1 ? 'Same odds' : `${tick} times`}
          </span>
        ))}
      </div>
      <ul>
        {BIRTH.rows.map(({ range, name, studies, faint }) => {
          const { value, low, high } = ranges[range]!
          return (
            <li key={name} data-faint={faint}>
              <h3>{name}</h3>
              <p>
                <b>{shown(value)}</b> times the odds, somewhere from {shown(low)} to {shown(high)}. {studies} studies.
              </p>
              <div className={styles.beam} style={vars({ '--one': along(1, scale) })} aria-hidden="true">
                <i style={vars({ '--x': along(low, scale), '--w': along(high, scale) - along(low, scale) })} />
                <i data-dot="" style={vars({ '--x': along(value, scale) })} />
              </div>
            </li>
          )
        })}
      </ul>
      <From ids={[BIRTH.paperId]} />
    </figure>
  )
}

/** Every range the library holds on the heart, on one scale. */
function Ranges() {
  return (
    <figure className={`${styles.exhibit} ${styles.ranges}`}>
      <Head title="How much higher, and how sure?">
        People who use cannabis, compared with those who do not. Orange bars stay clear of the line. Pale ones touch it, so there
        may be no difference. These are links, not causes.
      </Head>
      <Key faint="No clear difference" />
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
        147 people still got sick from chemotherapy despite standard drugs. Chance gave some of them placebo on top, the others a
        capsule with THC and CBD. Each seed is one in a hundred people of its group.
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

/** One disc per seizure, in rows of five. The last one is filled by its fraction. */
function Seizures({ count }: { count: number }) {
  return (
    <svg className={styles.seizures} viewBox="0 0 50 30" aria-hidden="true">
      {Array.from({ length: Math.ceil(count) }, (_, index) => {
        const [x, y, part] = [(index % 5) * 10 + 5, Math.floor(index / 5) * 10 + 5, Math.min(1, count - index)]
        return (
          <g key={index}>
            <circle cx={x} cy={y} r="4.1" />
            <path d={slice(Math.min(part, 0.9999))} transform={`translate(${x} ${y}) scale(0.082)`} />
          </g>
        )
      })}
    </svg>
  )
}

/** A month before and a month during one trial, then the drop in every other trial. */
function Months() {
  return (
    <figure className={`${styles.exhibit} ${styles.calendars}`}>
      <Head title="Seizures in a month">
        Each dot is one convulsive seizure, at the median: half of the children and young adults had more, half had fewer.
      </Head>
      <div className={styles.months}>
        {SEIZURES.groups.map(({ name, before, during }, index) => (
          <section key={name} data-given={index === 0 || undefined}>
            <h3>{name}</h3>
            {[
              ['before the trial', before],
              ['during it', during],
            ].map(([when, count]) => (
              <div key={when}>
                <Seizures count={Number(count)} />
                <p>
                  <b>{count}</b> a month {when}
                </p>
              </div>
            ))}
          </section>
        ))}
      </div>
      <ul className={styles.sure}>
        {SEIZURES.sure.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <From ids={[SEIZURES.paperId]} />
      <div className={styles.fewer}>
        <h3>How far seizures fell in the other trials</h3>
        <p>
          In percent, compared with before the trial. They fell with placebo too, so compare each green column with the white one
          beside it.
        </p>
        <ul className={styles.key}>
          <li>
            <i data-cbd="" /> CBD, two doses where a trial had two, the lower one first
          </li>
          <li>
            <i data-placebo="" /> Placebo
          </li>
        </ul>
        <ol>
          {FEWER.map(({ name, paperId, cbd, placebo }) => (
            <li key={paperId}>
              <h4>{name}</h4>
              <div>
                {[...cbd, placebo].map((share, index) => (
                  <p key={index} data-cbd={index < cbd.length ? '' : undefined} style={vars({ '--fall': share })}>
                    <i aria-hidden="true" />
                    <span className={styles.spoken}>{index < cbd.length ? 'With CBD' : 'With placebo'}: </span>
                    <b>{share}</b>
                    <span className={styles.spoken}>% fewer</span>
                  </p>
                ))}
              </div>
              <Cite ids={[paperId]} />
            </li>
          ))}
        </ol>
        <p className={styles.note}>
          Not the same seizures everywhere: convulsive ones in Dravet syndrome, drop seizures in Lennox-Gastaut syndrome. GW, the
          maker of the medicine, paid for the two Lennox-Gastaut trials. In each of the other two, three authors worked at GW
          Research and Greenwich Biosciences.
        </p>
      </div>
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

/** Out of a hundred: three fields with the same seeds on the same line, so they can be compared by eye. */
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
              <h3>
                <b>{value}</b> {what}
              </h3>
              <p>
                {who} It could be {low} to {high}.
              </p>
            </li>
          )
        })}
      </ul>
      <From ids={[SHARES.paperId]} />
    </figure>
  )
}

/** The largest amount on the scale of the bars. */
const MOST = 7.1

/** One bar per study, pale between the ends of its range. */
function Amount({ times, who, paperId, range, unsure }: Bar) {
  const ends = range === undefined ? undefined : getPaper(paperId).ranges![range]!
  return (
    <li data-unsure={unsure}>
      <p>
        {who}. <Cite ids={[paperId]} />
      </p>
      <div
        data-open={ends ? undefined : ''}
        style={vars({ '--times': times / MOST, '--low': (ends?.low ?? times) / MOST, '--high': (ends?.high ?? times) / MOST })}
      >
        <i aria-hidden="true" />
        <i data-range="" aria-hidden="true" />
        <i data-dot="" aria-hidden="true" />
      </div>
      <strong>
        {times} times
        {ends && (
          <small>
            {' '}
            from {ends.low} to {ends.high}
          </small>
        )}
      </strong>
    </li>
  )
}

/** Medicine by medicine: what is known, then what is not. */
function Medicines() {
  return (
    <figure className={`${styles.exhibit} ${styles.medicines}`}>
      <Head title="Medicine by medicine">
        Where somebody measured it, a dot shows how much was in the blood once people also took CBD. The white line is the usual
        amount. A bar is full up to the least the authors expect and striped up to the most. A thin line means that we know no
        range.
      </Head>
      {KNOWN.map(({ name, medicines }) => (
        <section key={name}>
          <h3>{name}</h3>
          <ul>
            {medicines.map(({ name: medicine, text, bars, paperIds, result }) => (
              <li key={medicine} data-result={result}>
                <h4>
                  <ResultMark result={result} size={26} /> {medicine}
                </h4>
                <div>
                  <p>{text}</p>
                  {bars && (
                    <ul className={styles.amounts}>
                      {bars.map((bar) => (
                        <Amount key={bar.paperId} {...bar} />
                      ))}
                    </ul>
                  )}
                  <From ids={paperIds} cited={bars && paperIds.every((id) => bars.some((bar) => bar.paperId === id))} />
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
  sleep: { Drawing: Night, place: 'below' },
  heart: { Drawing: Ranges, place: 'below' },
  nausea: { Drawing: Versus, place: 'below' },
  epilepsy: { Drawing: Months, place: 'below' },
  pregnancy: { Drawing: Births, place: 'below' },
  depression: { Drawing: NoTrial, place: 'beside' },
  psychosis: { Drawing: Pillars, place: 'beside' },
  dependence: { Drawing: Shares, place: 'below' },
  'other-medicines': { Drawing: Medicines, place: 'below' },
}
