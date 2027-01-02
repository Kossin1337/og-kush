import styles from './Lives.module.scss'
import {
  ACTIVE,
  ALP,
  BIPOLAR,
  CARRIER,
  FALLS,
  FINISH,
  JOINTS,
  LATE,
  LIFTED,
  LIVER,
  LIVERS,
  MOUTH,
  OLDER,
  OVERSIZED,
  QUITTERS,
  type RangeGroup,
  SHRINKS,
  SIGNS,
  SORE,
  STRONG,
  TEETH,
  TOBACCO,
  TOOTHACHE,
  VISITS,
} from './data'
import shared from './Exhibits.module.scss'
import { Field, From, Head, Key, RangeRows, SCATTERED, vars } from './parts'

const many = (count: number) => count.toLocaleString('en-US')

export function Ranges({ title, groups, ticks, faint = true, children }: { title: string; groups: RangeGroup[]; ticks: number[]; faint?: boolean; children?: string }) {
  return (
    <div className={shared.ranges}>
      <h3 className={`${shared.second} ${styles.turn}`}>{title}</h3>
      <Key faint={faint ? 'No clear difference' : undefined} groups={groups} />
      <RangeRows groups={groups} ticks={ticks} />
      {children && <p className={shared.note}>{children}</p>}
    </div>
  )
}

/** Plain bars from the left. `most` is the value that fills the width. */
export function Bars({ rows, most, unit = '', line }: { rows: { name: string; value: number; plain?: boolean; text?: string }[]; most: number; unit?: string; line?: { at: number; name: string } }) {
  return (
    <div className={styles.bars} data-line={line ? '' : undefined} style={line && vars({ '--line': line.at / most })}>
      <ul>
        {rows.map(({ name, value, plain, text }) => (
          <li key={name} data-plain={plain || undefined} style={vars({ '--share': value / most })}>
            <p>
              <b>
                {text ?? value}
                {unit}
              </b>{' '}
              {name}
            </p>
            <i aria-hidden="true" />
          </li>
        ))}
      </ul>
      {line && (
        <p className={styles.line}>
          <span>{line.name}</span>
        </p>
      )}
    </div>
  )
}

/* ---------- Getting older ---------- */

/** Walking sticks, a hundred to a group. The fallen ones lie on the ground. */
const sticks = Array.from({ length: 100 }, (_, index) => ({ x: (index % 20) * 10 + 5, y: Math.floor(index / 20) * 22 + 2, rank: SCATTERED[index]! }))

export function Falls() {
  const { paperId, years, rows } = FALLS
  const { first, last } = VISITS
  const dots = Math.round(last.visits / first.visits)
  return (
    <figure className={`${shared.exhibit} ${styles.falls}`}>
      <Head title={`Who fell in the next ${years} years`}>
        A hundred walking sticks stand for a hundred people aged 50 or older who were seen in an emergency department in Ontario. One that lies
        down came back after a fall.
      </Head>
      <ul className={styles.sticks}>
        {rows.map(({ name, share, text }) => (
          <li key={name}>
            <svg viewBox="-4 0 204 112" aria-hidden="true">
              {sticks.map(({ x, y, rank }, index) => (
                <path
                  key={index}
                  d="M0 8V-4.5a2.6 2.6 0 0 0-5.2 0"
                  transform={`translate(${x + 2} ${y + 10})${rank < share ? ' translate(-1.5 8) rotate(90)' : ''}`}
                  data-down={rank < share || undefined}
                />
              ))}
            </svg>
            <p>
              <b>{text}%</b> of those who {name}
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>
        People who need emergency care because of cannabis may use a lot of it and be ill in other ways. This is a link, not proof that cannabis made
        them fall.
      </p>
      <From ids={[paperId]} />
      <h3 className={shared.second}>From one dot to {dots}</h3>
      <div className={styles.visits}>
        {[first, last].map(({ year, visits }, index) => (
          <div key={year}>
            <svg viewBox={index === 0 ? '0 0 10 30' : '0 0 110 30'} aria-hidden="true">
              {Array.from({ length: index === 0 ? 1 : dots }, (_, dot) => (
                <circle key={dot} cx={Math.floor(dot / 3) * 10 + 5} cy={25 - (dot % 3) * 10} r="4.2" />
              ))}
            </svg>
            <p>
              <b>{many(visits)}</b> in {year}
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>
        Emergency visits of people aged 65 or older in California with cannabis among the diagnoses. Cannabis need not have been the reason for the
        visit.
      </p>
      <From ids={[VISITS.paperId]} />
      <Ranges title="What goes with it" groups={OLDER} ticks={[0.5, 1, 2, 4, 8, 16]}>
        Only the first group comes from trials, where people were given a medicine. The others compare people who used cannabis with people who did
        not.
      </Ranges>
    </figure>
  )
}

/* ---------- The liver ---------- */

const LIVER_SHAPE = 'M6 34C8 14 34 4 66 6c30 1 62 6 76 12 7 3 6 10 0 14-16 11-34 15-46 26-9 9-18 26-38 32C36 96 20 92 12 78 5 66 4 48 6 34Z'
/** The liver shape is this tall, from its upper to its lower edge. */
const [TOP, TALL] = [5.5, 88]

export function Livers() {
  const { paperId, dose, rows } = LIVERS
  const most = Math.max(...rows.map(({ times }) => times))
  return (
    <figure className={`${shared.exhibit} ${styles.livers}`}>
      <Head title="The same amount, a weaker liver">
        The liver clears CBD from the blood. In one study, people took {dose} mg of it once. The fuller a liver is drawn here, the more CBD went
        round in the blood.
      </Head>
      <ul>
        {rows.map(({ name, times }, index) => (
          <li key={name}>
            <svg viewBox="0 0 150 98" aria-hidden="true">
              <clipPath id={`liver-${index}`}>
                <path d={LIVER_SHAPE} />
              </clipPath>
              <path d={LIVER_SHAPE} data-empty="" />
              <rect x="0" width="150" y={TOP + TALL * (1 - times / most)} height={TALL} clipPath={`url(#liver-${index})`} />
              <path d={LIVER_SHAPE} data-edge="" />
            </svg>
            <p>
              <b>{times === 1 ? '1' : `${times} times`}</b> {name}
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>It was one single dose, in 30 people. What daily use does to a damaged liver was not tested.</p>
      <From ids={[paperId]} />
      <Ranges title="All the links we hold" groups={LIVER} ticks={[0.5, 1, 2, 4, 8, 16]}>
        Only the first two groups come from studies that gave people something. The others watched people who used cannabis, and those people may
        drink, eat or live differently.
      </Ranges>
    </figure>
  )
}

/* ---------- Bipolar disorder ---------- */

export function Shrinks() {
  return (
    <figure className={`${shared.exhibit} ${styles.shrinks}`}>
      <Head title="A link that shrinks">
        Finnish teenagers who had used cannabis got a diagnosis of bipolar disorder more often as adults. They also drank, smoked and used other
        drugs more often. With that counted in, what is left may be chance.
      </Head>
      <Bars
        rows={SHRINKS.rows.map(({ name, times }, index) => ({ name, value: times, text: `${times === 1.7 ? '1.70' : times} times`, plain: index === 1 }))}
        most={SHRINKS.rows[0]!.times}
        line={{ at: 1, name: 'No difference' }}
      />
      <From ids={[SHRINKS.paperId]} />
      <h3 className={shared.second}>How far depression lifted</h3>
      <Bars
        rows={[
          { name: 'points less with placebo', value: LIFTED.placebo, plain: true },
          { name: 'points less with CBD', value: LIFTED.given },
        ]}
        most={LIFTED.given}
      />
      <p className={shared.note}>
        {LIFTED.people} people with bipolar disorder who were in a depression took CBD or placebo next to their usual treatment for 8 weeks. The
        difference is not a clear one.
      </p>
      <From ids={[LIFTED.paperId]} />
      <Ranges title="All the links we hold" groups={BIPOLAR} ticks={[0.5, 1, 2, 4, 8]}>
        People who used cannabis, compared with those who did not. Early signs of the illness may also lead people to cannabis.
      </Ranges>
    </figure>
  )
}

/* ---------- Teeth and gums ---------- */

const TOOTH = 'M1 3.2C1 1.2 2.6.6 4 1.2c.7.3 1.3.3 2 0C7.4.6 9 1.2 9 3.2c0 2-.9 2.9-1.1 4.5C7.7 9.300 7.500 10.800 6.700 10.800 5.800 10.800 6 7.800 5 7.800S4.200 10.800 3.300 10.800C2.500 10.800 2.300 9.300 2.100 7.700 1.900 6.100 1 5.200 1 3.200Z'

export function Teeth() {
  return (
    <figure className={`${shared.exhibit} ${styles.teeth}`}>
      <Head title="A hundred people, a hundred teeth">
        {TEETH.people} New Zealanders were asked about cannabis from age 18 and had their gums measured at 26 and 32. Each tooth is one person in a
        hundred. Red ones had newly lost some of the tissue that holds the teeth.
      </Head>
      <ul>
        {TEETH.rows.map(({ name, share }) => (
          <li key={name}>
            <svg viewBox="0 0 100 120" aria-hidden="true">
              {Array.from({ length: 100 }, (_, index) => (
                <path
                  key={index}
                  d={TOOTH}
                  transform={`translate(${(index % 10) * 10} ${Math.floor(index / 10) * 12})`}
                  data-lost={SCATTERED[index]! < Math.round(share) || undefined}
                />
              ))}
            </svg>
            <p>
              <b>{share}%</b> {name}
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>
        The link held with tobacco, dental plaque and visits to the dentist counted in. A study of genes did not find that cannabis is the cause.
      </p>
      <From ids={[TEETH.paperId, 'baumeister-2022-genes-gum-disease']} />
      <h3 className={shared.second}>Three hours with a toothache</h3>
      <div className={styles.ache}>
        {TOOTHACHE.lines.map(({ name, from, to }, index) => (
          <div key={name} data-plain={index === 0 || undefined} style={vars({ '--from': from, '--to': to })}>
            <div aria-hidden="true">
              <i />
              <i data-to="" />
            </div>
            <p>
              <span>
                <b>{from}</b> to <b>{to}</b>
              </span>
              {name}
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>
        Pain from 0 to 100, before and 3 hours after, in 61 adults. The pale part is the pain that went away. CBD was not compared with a usual
        painkiller.
      </p>
      <From ids={[TOOTHACHE.paperId]} />
      <Ranges title="What goes with it" groups={MOUTH} ticks={[0.5, 1, 2, 4, 8, 16]}>
        These compare people, they do not test cannabis. Smoking tobacco may explain much of the link with cancer.
      </Ranges>
    </figure>
  )
}

/* ---------- Dogs and cats ---------- */

/* eslint-disable @next/next/no-img-element -- already sized and compressed */
export function Pets() {
  const { paperId, dogs, rows } = SIGNS
  return (
    <figure className={`${shared.exhibit} ${styles.pets}`}>
      <Head title="What vets saw in poisoned dogs">
        From the records of {dogs} dogs poisoned by cannabis. All of them survived.
      </Head>
      <div className={styles.vet}>
        <img src="/figures/dog.webp" alt="" width={900} height={900} loading="lazy" />
        <div>
          <Bars rows={rows.map(({ name, share }) => ({ name, value: share }))} most={100} unit="%" />
          <From ids={[paperId]} />
        </div>
      </div>
      <h3 className={shared.second}>CBD and a dog’s liver</h3>
      <Bars rows={ALP.rows.map(({ name, value }, index) => ({ name, value, plain: index === 0 }))} most={400} line={{ at: ALP.normal, name: `Up to ${ALP.normal} is normal` }} />
      <p className={shared.note}>
        A liver value called ALP, on average over {ALP.weeks} weeks, in {ALP.dogs} healthy beagles. The authors saw no sign of damage, but nobody
        knows what such a rise means over years.
      </p>
      <From ids={[ALP.paperId]} />
      <div className={styles.vet} data-cat="">
        <img src="/figures/cat.webp" alt="" width={900} height={900} loading="lazy" />
        <div>
          <h3 className={shared.second}>A cat in a carrier</h3>
          <Bars
            rows={[
              { name: 'with placebo', value: CARRIER.placebo, plain: true },
              { name: 'with CBD', value: CARRIER.given },
            ]}
            most={CARRIER.given}
          />
          <p className={shared.note}>
            The stress hormone cortisol after a ride and a meeting with a stranger. In {CARRIER.cats} cats, one dose of CBD made no difference.
          </p>
          <From ids={[CARRIER.paperId]} />
        </div>
      </div>
    </figure>
  )
}
/* eslint-enable @next/next/no-img-element */

/* ---------- Sport and exercise ---------- */

export function Finish() {
  const { paperId, people, minutes, placebo, given } = FINISH
  return (
    <figure className={`${shared.exhibit} ${styles.finish}`}>
      <Head title="A photo finish">
        {people} people who train a lot and use cannabis cycled as hard as they could for {minutes} minutes, once after an edible with THC and once
        after placebo. The lanes show how much power they held.
      </Head>
      <ol>
        {[
          ['Placebo', placebo],
          ['THC edible', given],
        ].map(([name, watts], index) => (
          <li key={name} data-plain={index === 0 || undefined} style={vars({ '--share': Number(watts) / placebo })}>
            <p>
              <b>{watts}</b> watts, {name}
            </p>
            <i aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p className={shared.note}>
        With so few people a modest loss could be missed. In another small trial, without placebo, people who smoked or vaped THC did lose power.
      </p>
      <From ids={[paperId, 'cheung-2024-cycling-thc']} />
      <h3 className={shared.second}>Two days after a hard leg exercise</h3>
      <Bars
        rows={[
          { name: 'out of 100 with placebo', value: SORE.placebo, plain: true },
          { name: 'out of 100 with CBD', value: SORE.given },
        ]}
        most={100}
      />
      <p className={shared.note}>
        The worst pain in {SORE.people} people. The paper does not test whether this gap could be chance, and two other trials found no clear
        difference in recovery.
      </p>
      <From ids={[SORE.paperId, 'crossland-2022-cbd-women-athletes', 'sahinovic-2025-cbd-runners']} />
      <Ranges title="Away from the gym" groups={ACTIVE} ticks={[0.5, 1, 2]} />
    </figure>
  )
}

/* ---------- Taking too much ---------- */

const HOURS = [0, 1, 2, 3, 4, 5, 6]

export function Late() {
  const { paperId, people, rows } = LATE
  return (
    <figure className={`${shared.exhibit} ${styles.late}`}>
      <Head title="Eaten, it comes late">
        When {people} healthy people who rarely use cannabis felt it, in hours. The ring is the moment with the most THC in the blood. Eaten, that
        peak was far lower, but people felt it just as long.
      </Head>
      <div className={styles.clock}>
        <ol aria-hidden="true">
          {HOURS.map((hour) => (
            <li key={hour} style={vars({ '--at': hour })}>
              {hour === 0 ? 'Now' : hour}
            </li>
          ))}
        </ol>
        {rows.map(({ name, amount, from, to, peak, blood }) => (
          <div key={name}>
            <div aria-hidden="true">
              <i style={vars({ '--at': from, '--long': to - from })} />
              <i data-peak="" style={vars({ '--at': peak })} />
            </div>
            <p>
              <b>{name}</b> {amount} mg of THC. Felt from {from === 0 ? 'the start' : `hour ${from}`} to hour {to}. Most in the blood:{' '}
              {blood} ng/mL.
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>
        People were asked once an hour, so nobody knows the exact minute. With both amounts they did worse on tests of attention and reaction.
      </p>
      <From ids={[paperId]} />
      <h3 className={shared.second}>Few of the sales, many of the visits</h3>
      <Bars
        rows={[
          { name: 'of the THC sold in Colorado was in edibles', value: OVERSIZED.sold, plain: true },
          { name: 'of the emergency visits for cannabis came after edibles', value: OVERSIZED.visits },
        ]}
        most={OVERSIZED.visits}
        unit="%"
      />
      <p className={shared.note}>From 2014 to 2016, at one hospital. The share of sales is an estimate.</p>
      <From ids={[OVERSIZED.paperId]} />
      <Ranges title="What goes with a bad outcome" groups={STRONG} ticks={[0.5, 1, 2, 4]} faint={false}>
        Poison centers hear only of cases that someone reports. People who need hospital care because of cannabis differ from others in many ways, so
        this does not show that cannabis was the cause of death.
      </Ranges>
    </figure>
  )
}

/* ---------- Tobacco ---------- */

export function Joints() {
  const { paperId, asked, year, rows } = JOINTS
  return (
    <figure className={`${shared.exhibit} ${styles.joints}`}>
      <Head title="What is in the joint depends on the map">
        {many(asked)} people who use cannabis answered a survey in {year}. The brown part is the share who mostly mixed it with tobacco.
      </Head>
      <ul>
        {rows.map(({ name, low, high }) => (
          <li key={name} style={vars({ '--low': low, '--high': high ?? low })}>
            <p>
              {name} <b>{high ? `${low}% to ${high}%` : `${low.toFixed(1)}%`}</b>
            </p>
            <div aria-hidden="true">
              <i />
              {high && <i data-high="" />}
            </div>
          </li>
        ))}
      </ul>
      <p className={shared.note}>People chose to take part, and most were young, so these shares do not hold for whole countries.</p>
      <From ids={[paperId]} />
      <h3 className={shared.second}>Who had quit cigarettes after {QUITTERS.weeks} weeks</h3>
      <div className={styles.quit}>
        {[
          ['of people who used no cannabis', QUITTERS.without],
          ['of people who used cannabis', QUITTERS.given],
        ].map(([name, share]) => (
          <div key={name}>
            <Field filled={Number(share)} />
            <p>
              <b>{share}%</b> {name}
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>
        {QUITTERS.people} people got the same help to stop. They were not assigned to cannabis, so the two groups may differ in other ways.
      </p>
      <From ids={[QUITTERS.paperId]} />
      <Ranges title="All the links we hold" groups={TOBACCO} ticks={[0.25, 0.5, 1, 2, 4, 8]}>
        These are links between habits. What leads to both may be something else.
      </Ranges>
    </figure>
  )
}
