import Cite from '@/components/learn/Cite'
import { AFTERWARDS, COMPLICATIONS, CONCEIVING, DIAGNOSED, EYES, SPERM, SWERVES } from './data'
import styles from './Everyday.module.scss'
import shared from './Exhibits.module.scss'
import { From, Head, Key, RangeRows } from './parts'

const ROAD = { width: 720, height: 84 }
/** A line down the middle of a lane. It swings as far as the score, and starts and ends straight. */
const swerve = (score: number) =>
  Array.from({ length: 181 }, (_, index) => {
    const part = index / 180
    const swing = Math.sin(part * 11 * Math.PI) * 0.8 + Math.sin(part * 4.3 * Math.PI) * 0.2
    const y = ROAD.height / 2 + score * 13 * swing * Math.min(1, part * 8, (1 - part) * 8)
    return `${index === 0 ? 'M' : 'L'}${(part * ROAD.width).toFixed(1)} ${y.toFixed(1)}`
  }).join('')

/** The same people in the same simulator, one lane for each drive. */
export function Swerves() {
  return (
    <figure className={`${shared.exhibit} ${styles.swerves}`}>
      <Head title="Same people, five drives">
        25 people ate a brownie, had a drink and drove a simulator. Sometimes the brownie or the drink was placebo. The further the line
        swings, the worse the driving score. It is a picture of the score, not the path of a car.
      </Head>
      <ol>
        {SWERVES.drives.map(({ name, score, both }) => (
          <li key={name} data-both={both}>
            <p>
              <b>{score}</b> {name}
            </p>
            <svg viewBox={`0 0 ${ROAD.width} ${ROAD.height}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={swerve(score)} />
            </svg>
          </li>
        ))}
      </ol>
      <p className={shared.note}>
        With both, people drove worse than with alcohol alone at the legal limit, although they had less alcohol. They used cannabis
        about once a week, so others may react differently.
      </p>
      <From ids={[SWERVES.paperId]} />
    </figure>
  )
}

/** Open while it helps, shut when it is over. */
const Eye = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 100 60" data-open={open || undefined}>
    {open ? (
      <>
        <path d="M4 30C22 6 78 6 96 30C78 54 22 54 4 30Z" />
        <circle cx="50" cy="30" r="17" />
        <circle cx="50" cy="30" r="7.5" data-pupil="" />
      </>
    ) : (
      <path d="M4 26C24 48 76 48 96 26" />
    )}
  </svg>
)

export function Eyes() {
  const { paperId, people, moments } = EYES
  return (
    <figure className={`${shared.exhibit} ${styles.eyes}`}>
      <Head title="Nine people, one eye each">
        All nine had severe glaucoma that no treatment had stopped. They took THC or cannabis on top of their medicines. Nobody was
        compared with them, so this is a story of nine people, not a proof.
      </Head>
      <ol>
        {moments.map(({ count, name, text }) => (
          <li key={name}>
            <div aria-hidden="true">
              {Array.from({ length: people }, (_, index) => (
                <Eye key={index} open={index < count} />
              ))}
            </div>
            <h3>
              <b>{count}</b> {name}
            </h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <From ids={[paperId]} />
    </figure>
  )
}

export function Diagnosed() {
  return (
    <figure className={`${shared.exhibit} ${shared.ranges}`}>
      <Head title="It matters whom you ask">
        People who used cannabis, compared with others. The closer to a hospital bed, the clearer the link. People in the first stages
        of dementia may also use cannabis for their symptoms, so none of this shows a cause.
      </Head>
      <Key faint="No clear difference" groups={DIAGNOSED} />
      <RangeRows groups={DIAGNOSED} ticks={[0.5, 1, 2, 4]} />
    </figure>
  )
}

/** Swimmers in rows of ten. Each is turned a little, always the same way in the same place. */
function Swimmers({ count }: { count: number }) {
  const rows = Math.ceil(count / 10)
  return (
    <svg viewBox={`0 0 200 ${rows * 14}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <g
          key={index}
          transform={`translate(${(index % 10) * 20 + 6} ${(rows - 1 - Math.floor(index / 10)) * 14 + 7}) rotate(${((index * 37) % 31) - 15})`}
        >
          <ellipse rx="3.4" ry="2.5" />
          <path d="M3 0q2.5-3 5 0t5 0" />
        </g>
      ))}
    </svg>
  )
}

export function Fertility() {
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.fertility}`}>
      <Head title="Fewer here, more there">
        How many sperm two studies counted. For every hundred in men who did not use cannabis, this many were in the same amount from
        men who did. The two results point in opposite directions, and neither study can show why.
      </Head>
      <div className={styles.studies}>
        {SPERM.map(({ paperId, name, text, perHundred }) => (
          <section key={paperId}>
            <h3>{name}</h3>
            <div>
              <div data-without="">
                <Swimmers count={100} />
                <p>Without cannabis</p>
              </div>
              <div>
                <Swimmers count={perHundred} />
                <p>With cannabis</p>
              </div>
            </div>
            <p>{text}</p>
            <Cite ids={[paperId]} />
          </section>
        ))}
      </div>
      <h3 className={shared.second}>Couples who were trying for a baby</h3>
      <Key faint="No clear difference" groups={CONCEIVING} />
      <RangeRows groups={CONCEIVING} ticks={[0.25, 0.5, 1, 2, 4]} />
      <p className={shared.note}>Compared with couples in whom that person did not use cannabis. These are links, not causes.</p>
    </figure>
  )
}

export function Surgery() {
  const { paperId, studies, groups } = AFTERWARDS
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.surgery}`}>
      <Head title="Does it hurt more afterwards?">
        A review from 2026 read {studies} studies of people who had used cannabis before an operation. Each sheet is one study, sorted by
        what it found about pain.
      </Head>
      <ul className={styles.files}>
        {groups.map(({ count, name, result }) => (
          <li key={name} data-result={result}>
            <div aria-hidden="true">
              {Array.from({ length: count }, (_, index) => (
                <i key={index} />
              ))}
            </div>
            <p>
              <b>{count}</b> {name}
            </p>
          </li>
        ))}
      </ul>
      <From ids={[paperId]} />
      <h3 className={shared.second}>Complications, in hospital records</h3>
      <Key faint="No clear difference" groups={COMPLICATIONS} />
      <RangeRows groups={COMPLICATIONS} ticks={[0.5, 1, 2, 4]} />
      <p className={shared.note}>
        The odds compared with similar patients who do not use cannabis. A diagnosis of cannabis use disorder says nothing about how
        recently someone used it. These are links, not causes.
      </p>
    </figure>
  )
}
