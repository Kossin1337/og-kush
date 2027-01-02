import Cite from '@/components/learn/Cite'
import ResultMark from '@/components/research/ResultMark'
import { ASKED, ATTACKS, BREATHING, CALLS, CROHN, EXAMINED, RECORDS, VAPING } from './data'
import shared from './Exhibits.module.scss'
import { Field, From, Head, Key, RangeRows, vars } from './parts'
import styles from './Stories.module.scss'

/** One attack at a time, a hundred of each kind. */
export function Attacks() {
  return (
    <figure className={`${shared.exhibit} ${styles.attacks}`}>
      <Head title="Out of a hundred attacks">
        73 people treated migraine attacks with vaporized cannabis or with placebo, one attack with each kind. What eased more attacks also made
        more people feel high, so some may have guessed what they got.
      </Head>
      {ATTACKS.rows.map(({ name, shares, result }) => (
        <section key={name} data-result={result}>
          <h3>{name}</h3>
          <ul>
            {shares.map((share, index) => (
              <li key={ATTACKS.columns[index]}>
                <Field filled={Math.round(share)} />
                <p>
                  <b>{share}</b> {ATTACKS.columns[index]}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className={shared.note}>Cannabis rich in CBD alone did not beat placebo after two hours.</p>
      <From ids={[ATTACKS.paperId]} />
    </figure>
  )
}

/** The same question put to the patient and to the muscle. */
export function Spasms() {
  return (
    <figure className={`${shared.exhibit} ${styles.spasms}`}>
      <Head title="It depends on whom you ask">
        People with multiple sclerosis often say that their muscles feel looser. An examiner who moves the leg and scores it often
        finds no difference. These are two trials, and both had a placebo group.
      </Head>
      <div className={styles.sides}>
        <section>
          <h3>Ask the patient</h3>
          <p>Out of a hundred, this many felt less stiff after 15 weeks.</p>
          <ul>
            {ASKED.rows.map(({ name, share }) => (
              <li key={name} data-placebo={name === 'Placebo' || undefined}>
                <Field filled={share} />
                <p>
                  <b>{share}</b> {name}
                </p>
              </li>
            ))}
          </ul>
          <From ids={[ASKED.paperId]} />
        </section>
        <section>
          <h3>Examine the leg</h3>
          <p>How far the score for muscle tone fell after three weeks. Lower is looser.</p>
          <ul className={styles.springs}>
            {EXAMINED.rows.map(({ name, drop }) => (
              <li key={name} data-placebo={name === 'Placebo' || undefined} style={vars({ '--drop': drop / 0.26 })}>
                <i aria-hidden="true" />
                <p>
                  <b>{drop}</b> {name}
                </p>
              </li>
            ))}
          </ul>
          <p className={styles.verdict}>
            <ResultMark result="null" size={24} /> No real difference
          </p>
          <From ids={[EXAMINED.paperId]} />
        </section>
      </div>
    </figure>
  )
}

/** The height of a symptom score in the drawing, which starts at 300. */
const depth = (score: number) => 300 - score

/** Symptoms went down, the bowel stayed as it was. */
export function Crohn() {
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.crohn}`}>
      <Head title="Feeling better, same bowel">
        56 people with Crohn’s disease got an oil with CBD and THC or placebo for eight weeks. The lines are their symptom score. The
        doctors also looked at the bowel itself.
      </Head>
      <div className={styles.slopes}>
        <div>
          <svg viewBox="0 0 400 190" aria-hidden="true">
            {CROHN.lines.map(({ name, from, to }) => (
              <g key={name} data-placebo={name === 'Placebo' || undefined}>
                <path d={`M14 ${depth(from) + 10} L386 ${depth(to) + 10}`} />
                <circle cx="14" cy={depth(from) + 10} r="9" />
                <circle cx="386" cy={depth(to) + 10} r="9" />
              </g>
            ))}
          </svg>
          <ul>
            {CROHN.lines.map(({ name, from, to }) => (
              <li key={name} data-placebo={name === 'Placebo' || undefined}>
                <strong>{name}</strong>
                <span>
                  from <b>{from}</b> to <b>{to}</b>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.same}>
          <ResultMark result="null" size={72} />
          <p>The bowel looked no better than with placebo, and signs of inflammation did not change.</p>
          <From ids={[CROHN.paperId]} />
        </div>
      </div>
      <h3 className={shared.second}>Hospital records do not agree either</h3>
      <Key groups={RECORDS} />
      <RangeRows groups={RECORDS} ticks={[0.25, 0.5, 1, 2, 4, 8]} />
      <p className={shared.note}>
        People who use cannabis, compared with similar patients who do not. People who feel worse may turn to cannabis, and not
        everyone tells a hospital that they use it. These are links, not causes.
      </p>
    </figure>
  )
}

/** Everyone whose lungs were tested, one mark each. */
function Tested({ count, oil, name, text }: { count: number; oil: number; name: string; text: string }) {
  return (
    <section>
      <div className={styles.people} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <i key={index} data-oil={index < oil || undefined} />
        ))}
      </div>
      <h3>
        <b>{oil}</b> of {count} {name}
      </h3>
      <p>{text}</p>
    </section>
  )
}

export function Vaping() {
  const { paperId, patients, oil, healthy } = VAPING
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.vaping}`}>
      <Head title="What was in their lungs">
        In the 2019 outbreak of vaping injury in the US, researchers washed out a little fluid from the lungs of patients and of
        healthy people. Each mark is one person. Filled ones had vitamin E acetate, an oil, in that fluid.
      </Head>
      <div className={styles.tested}>
        <Tested count={patients} oil={oil} name="patients" text="Most of them had vaped THC." />
        <Tested count={healthy} oil={0} name="healthy people" text="Not one of them had it." />
      </div>
      <p className={shared.note}>The oil was there. That does not prove that it alone caused the injury.</p>
      <From ids={[paperId]} />
      <h3 className={shared.second}>Daily users, asked about their lungs</h3>
      <Key faint="No clear difference" groups={BREATHING} />
      <RangeRows groups={BREATHING} ticks={[0.25, 0.5, 1, 2, 4]} />
      <p className={shared.note}>
        The odds compared with adults who had not inhaled cannabis in the past month. A survey cannot show which came first, the
        cannabis or the illness.
      </p>
    </figure>
  )
}

/** Full rows and the rest, for a wide and a narrow pile. The dots are one repeated background, so thousands weigh nothing. */
const pile = (count: number) =>
  vars({ '--wide': Math.floor(count / 54), '--wide-rest': count % 54, '--slim': Math.floor(count / 28), '--slim-rest': count % 28 })

export function Children() {
  const { paperId, years } = CALLS
  return (
    <figure className={`${shared.exhibit} ${styles.calls}`}>
      <Head title="Every dot is a child">
        Calls to US poison centers about children under 6 who had swallowed cannabis edibles. Nearly all of it happened in a home.
        The last years fell in the pandemic, when children were at home more, and people may also have become quicker to call.
      </Head>
      <ol>
        {years.map(({ year, children }) => (
          <li key={year}>
            <div className={styles.pile} style={pile(children)} aria-hidden="true">
              <i />
              <i />
            </div>
            <p>
              <b>{children.toLocaleString('en-US')}</b> children in {year}
            </p>
          </li>
        ))}
      </ol>
      <Cite ids={[paperId]} />
    </figure>
  )
}
