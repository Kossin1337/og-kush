import {
  CALMER,
  CENTERS,
  COUGH,
  COUGHING,
  DOCKS,
  FITS,
  GRAFTS,
  INFECTIONS,
  INJURY,
  KIDNEYS,
  LAST_TIME,
  LEVELS,
  MEASURES,
  NIGHTS,
  PENS,
  RECOVERED,
  RESTED,
  SHOTS,
  SPORES,
  STOPPED,
  TODDLERS,
} from './data'
import shared from './Exhibits.module.scss'
import { Bars, Ranges } from './lives'
import styles from './Newer.module.scss'
import { Field, From, Head, SCATTERED, vars } from './parts'

const many = (count: number) => count.toLocaleString('en-US')

/* ---------- Delta-8 and HHC ---------- */

export function Pens() {
  const { paperId, pens, hidden, off } = PENS
  return (
    <figure className={`${shared.exhibit} ${styles.pens}`}>
      <Head title={`${pens} vapes, not one right label`}>
        A laboratory tested {pens} vapes sold as delta-8-THC. None held the amount on its label, and some were as much as {off}% off. The {hidden}{' '}
        with a red tank also held cutting agents that the label did not mention.
      </Head>
      <svg viewBox="0 0 270 62" data-wide="" aria-hidden="true">
        {Array.from({ length: pens }, (_, index) => (
          <Pen key={index} x={index * 10} y={0} hidden={index < hidden} />
        ))}
      </svg>
      <svg viewBox="0 0 90 192" data-narrow="" aria-hidden="true">
        {Array.from({ length: pens }, (_, index) => (
          <Pen key={index} x={(index % 9) * 10} y={Math.floor(index / 9) * 65} hidden={index < hidden} />
        ))}
      </svg>
      <p className={shared.note}>The vapes were not picked at random. Nobody was studied for harm.</p>
      <From ids={[paperId]} />
      <h3 className={shared.second}>Who the poison centers hear about</h3>
      <div className={styles.calls}>
        {[
          ['were children under 6', CENTERS.children],
          ['had a serious outcome, at any age', CENTERS.serious],
        ].map(([name, share]) => (
          <div key={name}>
            <Field filled={Math.round(Number(share))} />
            <p>
              <b>{share}%</b> {name}
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>
        Out of {many(CENTERS.cases)} cases in the United States in 2021 and 2022, nearly all with delta-8-THC. Poison centers hear only of cases that
        someone reports.
      </p>
      <From ids={[CENTERS.paperId]} />
      <h3 className={shared.second}>Small children who needed critical care</h3>
      <Bars
        rows={[
          { name: 'after an edible with THC', value: TODDLERS.ordinary, plain: true },
          { name: 'after an edible with a cannabinoid from hemp, such as delta-8-THC', value: TODDLERS.hemp },
        ]}
        most={20}
        unit="%"
      />
      <p className={shared.note}>
        {many(TODDLERS.cases[1]!)} and {many(TODDLERS.cases[0]!)} children aged 5 or younger. No deaths were reported. Nobody knows how much each child
        had eaten.
      </p>
      <From ids={[TODDLERS.paperId]} />
    </figure>
  )
}

function Pen({ x, y, hidden }: { x: number; y: number; hidden: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M3.600 1.500a1.400 1.400 0 0 1 2.800 0L7.200 8H2.800Z" data-mouth="" />
      <rect x="2" y="9" width="6" height="15" rx="1.200" data-tank="" data-hidden={hidden || undefined} />
      <rect x="2" y="25" width="6" height="35" rx="1.800" data-body="" />
      <circle cx="5" cy="31" r="1.100" data-light="" />
    </g>
  )
}

/* ---------- CBN and CBG ---------- */

/** A difference on a plain scale, with zero in the middle. */
function Difference({ name, value, low, high, unit, ends }: (typeof NIGHTS)[number]) {
  const at = (number: number) => ((number - ends[0]!) / (ends[1]! - ends[0]!)) * 100
  const said = (number: number) => `${Math.abs(number)} in favour of ${number < 0 ? 'the cannabinoid' : 'placebo'}`
  return (
    <li>
      <p>{name}</p>
      <div aria-hidden="true" style={vars({ '--low': at(low), '--high': at(high), '--at': at(value), '--zero': at(0) })}>
        <i data-range="" />
        <i data-moon="" />
      </div>
      <p>
        <b>{Math.abs(value)}</b> {unit} in favour of {value < 0 ? 'the cannabinoid' : 'placebo'}. The range goes from {said(low)} to {said(high)}.
      </p>
    </li>
  )
}

export function Nights() {
  return (
    <figure className={`${shared.exhibit} ${styles.nights}`}>
      <Head title="Two trials, no clear winner">
        The moon is the best figure, and the cloud behind it is the range the authors give. Where the cloud covers the line in the middle, the
        difference may be chance.
      </Head>
      <div className={styles.sides} aria-hidden="true">
        <span>CBN or CBG better</span>
        <span>Placebo better</span>
      </div>
      <ul>
        {NIGHTS.map((night) => (
          <Difference key={night.paperId} {...night} />
        ))}
      </ul>
      <From ids={NIGHTS.map(({ paperId }) => paperId)} />
      <Ranges title="A third trial, over a week" groups={RESTED} ticks={[0.5, 1, 2, 4, 8]}>
        People rated their own sleep. They woke up less often with CBN, but did not fall asleep faster.
      </Ranges>
      <h3 className={shared.second}>How far anxiety fell after one dose of CBG</h3>
      <Bars
        rows={[
          { name: 'points out of 10 with placebo', value: CALMER.placebo, plain: true },
          { name: 'points out of 10 with CBG', value: CALMER.given },
        ]}
        most={2}
      />
      <p className={shared.note}>
        {CALMER.people} healthy adults rated their own anxiety. A standard questionnaire showed no clear difference, and many things were measured, so this
        may be chance.
      </p>
      <From ids={[CALMER.paperId]} />
      <h3 className={shared.second}>CBDV against seizures</h3>
      <div className={styles.pair}>
        <div>
          <h4>How far seizures fell</h4>
          <Bars
            rows={[
              { name: 'with placebo', value: FITS.placebo, plain: true },
              { name: 'with CBDV', value: FITS.given },
            ]}
            most={100}
            unit="%"
          />
        </div>
        <div>
          <h4>Who had a side effect</h4>
          <Bars
            rows={[
              { name: 'with placebo', value: FITS.sick.placebo, plain: true },
              { name: 'with CBDV', value: FITS.sick.given },
            ]}
            most={100}
            unit="%"
          />
        </div>
      </div>
      <From ids={[FITS.paperId]} />
    </figure>
  )
}

/* ---------- The kidneys ---------- */

const KIDNEY = 'M3.600 1C6.600.4 8.800 3 8.800 6.200S6.700 12 3.900 11.400C1.600 10.900 1.500 8.700 3 7.700 4.200 6.900 4.200 5.500 3 4.700 1.400 3.700 1.500 1.400 3.600 1Z'

export function Grafts() {
  return (
    <figure className={`${shared.exhibit} ${styles.grafts}`}>
      <Head title="A hundred new kidneys">
        Each shape is one person in a hundred who got a kidney from someone else. Pale ones had lost it {GRAFTS.years} years on.
      </Head>
      <ul>
        {GRAFTS.rows.map(({ name, share }) => (
          <li key={name}>
            <svg viewBox="0 0 200 64" aria-hidden="true">
              {SCATTERED.map((rank, index) => (
                <path key={index} d={KIDNEY} transform={`translate(${(index % 20) * 10} ${Math.floor(index / 20) * 13})`} data-lost={rank < Math.round(share) || undefined} />
              ))}
            </svg>
            <p>
              <b>{share}%</b> {name}
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>
        Problem use means a diagnosis from a doctor, and it rests on 163 people. Some of them also used other drugs or missed treatment. The link with a
        lost kidney held with that counted in.
      </p>
      <From ids={[GRAFTS.paperId]} />
      <h3 className={shared.second}>What CBD does to a transplant medicine</h3>
      <Bars
        rows={[
          { name: 'the usual amount of tacrolimus in the blood', value: 1, plain: true },
          { name: 'after two weeks on a high dose of CBD', value: LEVELS.total, text: `${LEVELS.total} times` },
        ]}
        most={LEVELS.total}
      />
      <p className={shared.note}>In {LEVELS.people} healthy people. Small amounts of CBD were not tested.</p>
      <From ids={[LEVELS.paperId]} />
      <Ranges title="All the links we hold" groups={KIDNEYS} ticks={[0.5, 1, 2, 4, 8]}>
        Only the last group comes from a study that gave people something. The first one compares people who use cannabis with people who do not.
      </Ranges>
    </figure>
  )
}

/* ---------- Infections and immunity ---------- */

const SPOTS = [[34, 30], [66, 62], [60, 26], [28, 60], [47, 78], [76, 42], [47, 47], [20, 44]] as const

export function Dishes() {
  return (
    <figure className={`${shared.exhibit} ${styles.dishes}`}>
      <Head title="Out of ten thousand people">
        Each dish stands for 10,000 people in US health insurance records. A spot of mould is one person with a fungal infection.
      </Head>
      <ul>
        {SPORES.rows.map(({ name, share }) => {
          const spots = Math.round(share * 100)
          return (
            <li key={name}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="49" data-rim="" />
                <circle cx="50" cy="50" r="45" data-dish="" />
                {SPOTS.slice(0, spots).map(([x, y], index) => (
                  <g key={index} transform={`translate(${x} ${y}) rotate(${index * 47}) scale(${1 - (index % 3) * 0.14})`}>
                    {[0, 60, 120, 180, 240, 300].map((turn) => (
                      <circle key={turn} cx="4.400" cy="0" r="3.100" transform={`rotate(${turn})`} data-fuzz="" />
                    ))}
                    <circle r="5" data-fuzz="" />
                    <circle r="2.600" data-core="" />
                  </g>
                ))}
              </svg>
              <p>
                <b>{spots}</b> {name}
              </p>
            </li>
          )
        })}
      </ul>
      <p className={shared.note}>
        The records do not say whether the cannabis was the source. Of the 40 people with cannabis use and an infection, 17 had a weak immune system.
      </p>
      <From ids={[SPORES.paperId]} />
      <h3 className={shared.second}>Free of COVID-19 symptoms by day {RECOVERED.day}</h3>
      <Bars
        rows={[
          { name: 'with placebo', value: RECOVERED.placebo, plain: true },
          { name: 'with CBD', value: RECOVERED.given },
        ]}
        most={100}
        unit="%"
      />
      <p className={shared.note}>{RECOVERED.people} people with mild or moderate illness. The difference could be chance. CBD did not help.</p>
      <From ids={[RECOVERED.paperId]} />
      <h3 className={shared.second}>Did a vaccine work?</h3>
      <div className={styles.shots}>
        {[
          ['people who did not smoke cannabis were protected', SHOTS.without],
          ['cannabis smokers were protected', SHOTS.given],
        ].map(([name, count]) => (
          <div key={name}>
            <svg viewBox={`0 0 ${SHOTS.each * 12} 14`} aria-hidden="true">
              {Array.from({ length: SHOTS.each }, (_, index) => (
                <path key={index} d="M6 .8C7.700 2 9.300 2.500 11 2.600 11.200 7.600 9.800 11.200 6 13.200 2.200 11.200.8 7.600 1 2.600 2.700 2.500 4.300 2 6 .8Z" transform={`translate(${index * 12})`} data-on={index < Number(count) || undefined} />
              ))}
            </svg>
            <p>
              <b>
                {count} of {SHOTS.each}
              </b>{' '}
              {name}
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>A vaccine against hepatitis B. With so few people, the gap could be chance, and a real loss could be missed.</p>
      <From ids={[SHOTS.paperId]} />
      <Ranges title="What goes with it" groups={INFECTIONS} ticks={[0.5, 1, 2, 4]}>
        Records often say only yes or no to cannabis. People who use a lot may be asked and noted more often when they are ill.
      </Ranges>
    </figure>
  )
}

/* ---------- The brain ---------- */

const COLUMNS = 93
/** Places for the measures that differ, spread over the field and always the same. */
const differing = (count: number, rows: number) =>
  Array.from({ length: count }, (_, index) => ({ x: Math.floor((SCATTERED[index]! / 100) * COLUMNS), y: Math.floor((SCATTERED[index + 50]! / 100) * rows) }))

export function Measures() {
  const { all, differ, people } = MEASURES
  const rows = Math.floor(all / COLUMNS)
  const left = all - rows * COLUMNS
  return (
    <figure className={`${shared.exhibit} ${styles.measures}`}>
      <Head title={`${many(all)} measures, ${differ} differed`}>
        Brain scans of {many(people)} older adults in the UK. Every dot is one thing that was measured. The bright ones were not the same in people who had
        ever used cannabis as in people who never had.
      </Head>
      <svg viewBox={`0 0 ${COLUMNS} ${rows + 1}`} aria-hidden="true">
        <pattern id="measure" width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx=".5" cy=".5" r=".29" />
        </pattern>
        <rect width={COLUMNS} height={rows} fill="url(#measure)" />
        <rect y={rows} width={left} height="1" fill="url(#measure)" />
        {differing(differ, rows).map(({ x, y }, index) => (
          <circle key={index} cx={x + 0.5} cy={y + 0.5} r=".95" data-differs="" />
        ))}
      </svg>
      <p className={shared.note}>
        Few of them used a lot. An analysis of genes gave no support for cannabis as the cause. Where the bright dots stand here has no meaning.
      </p>
      <From ids={[MEASURES.paperId]} />
      <h3 className={shared.second}>Where THC docks</h3>
      <div className={styles.calls}>
        {[
          ['Hardly ever used cannabis', 100],
          ['Smoked it every day', 100 - DOCKS.fewer],
        ].map(([name, filled]) => (
          <div key={name}>
            <Field filled={Number(filled)} />
            <p>{name}</p>
          </div>
        ))}
      </div>
      <p className={shared.note}>
        The docking sites of THC in the outer parts of the brain were about {DOCKS.fewer}% fewer in {DOCKS.daily} daily smokers than in {DOCKS.others} other men.
        In the {DOCKS.again} men who were scanned again after about {DOCKS.days} days without cannabis they had risen again, except in the hippocampus.
      </p>
      <From ids={[DOCKS.paperId]} />
      <h3 className={shared.second}>A poor outcome after a severe head injury</h3>
      <Bars
        rows={[
          { name: 'with placebo', value: INJURY.placebo, plain: true },
          { name: 'with a synthetic cannabinoid, dexanabinol', value: INJURY.given },
        ]}
        most={100}
        unit="%"
      />
      <p className={shared.note}>{INJURY.people} people, 6 months after the injury. The medicine is neither THC nor CBD.</p>
      <From ids={[INJURY.paperId]} />
    </figure>
  )
}

/* ---------- Tolerance and breaks ---------- */

export function Days() {
  const { people, begins, worst, over } = STOPPED
  const last = over[1]!
  return (
    <figure className={`${shared.exhibit} ${styles.days}`}>
      <Head title="The days after stopping">
        {people} heavy users stopped for 45 days and wrote down how they felt. These are the usual times. Some people felt it for longer.
      </Head>
      <div className={styles.calendar} style={vars({ '--days': last })}>
        <ol aria-hidden="true">
          {Array.from({ length: last }, (_, day) => (
            <li key={day}>{day + 1}</li>
          ))}
        </ol>
        {[
          { name: 'It began', from: begins[0]!, to: begins[1]!, text: `on days ${begins[0]} to ${begins[1]}` },
          { name: 'It was worst', from: worst[0]!, to: worst[1]!, text: `between days ${worst[0]} and ${worst[1]}` },
          { name: 'It mostly lasted', from: 1, to: last, sure: over[0]!, text: `${over[0]} to ${over[1]} days` },
        ].map(({ name, from, to, sure, text }) => (
          <div key={name}>
            <div aria-hidden="true">
              <i data-maybe={sure ? '' : undefined} style={vars({ '--from': from, '--to': to })} />
              {sure && <i style={vars({ '--from': from, '--to': sure })} />}
            </div>
            <p>
              <b>{name}</b> {text}.
            </p>
          </div>
        ))}
      </div>
      <From ids={[STOPPED.paperId]} />
      <h3 className={shared.second}>The last time they went without</h3>
      <div className={styles.split} aria-hidden="true">
        {LAST_TIME.rows.map(({ name, share }) => (
          <i key={name} style={vars({ '--share': share })} />
        ))}
      </div>
      <ul className={styles.parts}>
        {LAST_TIME.rows.map(({ name, share }) => (
          <li key={name} style={vars({ '--share': share })}>
            <b>{share}%</b> {name}
          </li>
        ))}
      </ul>
      <p className={shared.note}>
        How bad withdrawal was for {LAST_TIME.people} adults with lasting pain, from memory. Pain and poor sleep can look like withdrawal.
      </p>
      <From ids={[LAST_TIME.paperId]} />
      <h3 className={shared.second}>Lungs, before and after quitting or cutting down</h3>
      <div className={styles.lungs}>
        {COUGH.rows.map(({ name, before, after }) => (
          <div key={name}>
            <h4>{name}</h4>
            <Bars
              rows={[
                { name: 'before', value: before, plain: true },
                { name: 'at the next visit', value: after },
              ]}
              most={60}
              unit="%"
            />
          </div>
        ))}
      </div>
      <p className={shared.note}>
        {COUGH.people} frequent users in New Zealand. The visits were years apart, so this does not show how fast a cough fades.
      </p>
      <From ids={[COUGH.paperId]} />
      <Ranges title="How much more often frequent users cough" groups={COUGHING} ticks={[0.5, 1, 2, 4]} faint={false}>
        Compared with people who used less or nothing, with tobacco allowed for.
      </Ranges>
    </figure>
  )
}
