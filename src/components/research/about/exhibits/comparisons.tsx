import ResultMark from '@/components/research/ResultMark'
import { getPaper } from '@/components/learn/Cite'
import styles from './Comparisons.module.scss'
import {
  AGE,
  BOUGHT,
  CLASSMATES,
  EASED,
  FAILED,
  HALVED,
  ITCH,
  LAWS,
  MENOPAUSE,
  OPIOIDS,
  PATCHES,
  SEARCHED,
  SPIRALS,
  SUGAR,
  VAPOUR,
} from './data'
import shared from './Exhibits.module.scss'
import { Field, From, Head, Key, RangeRows, vars } from './parts'

/* ---------- Parkinson's disease, tremor and tics ---------- */

/** A spiral drawn by a shaking hand. Always the same one, because the trials found no clear difference. */
const SPIRAL = Array.from({ length: 721 }, (_, index) => {
  const turn = (index / 720) * 4 * 2 * Math.PI
  const shake = Math.sin(index * 0.83) * 0.75 + Math.sin(index * 0.31 + 1) * 0.6
  const radius = 2 + turn * 1.72 + shake * Math.min(1, index / 90)
  return `${index === 0 ? 'M' : 'L'}${(50 + radius * Math.cos(turn)).toFixed(2)} ${(50 + radius * Math.sin(turn)).toFixed(2)}`
}).join('')

export function Spirals() {
  return (
    <figure className={`${shared.exhibit} ${styles.spirals}`}>
      <Head title="Draw a spiral">
        Doctors ask people with tremor to draw one. In two small trials, shaking did not clearly differ between placebo and CBD, with or
        without THC. So we drew the same line twice. It is a picture, not the hand of a patient.
      </Head>
      <div className={styles.pair}>
        {['Placebo', 'CBD, or THC and CBD'].map((name) => (
          <div key={name}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <path d={SPIRAL} />
            </svg>
            <p>{name}</p>
          </div>
        ))}
      </div>
      <From ids={SPIRALS.paperIds} />
      <h3 className={shared.second}>How far complaints fell</h3>
      <ul className={styles.eased}>
        {EASED.map(({ paperId, name, placebo, given, text, result }) => (
          <li key={paperId} data-result={result}>
            <h4>{name}</h4>
            <div>
              {[
                ['Placebo', placebo],
                ['Cannabinoids', given],
              ].map(([who, drop]) => (
                <div key={who} style={vars({ '--drop': Number(drop) / given })}>
                  <i aria-hidden="true" />
                  <p>
                    <b>{drop}</b> {who}
                  </p>
                </div>
              ))}
            </div>
            <p>
              <ResultMark result={result} size={22} /> {text}
            </p>
            <From ids={[paperId]} />
          </li>
        ))}
      </ul>
      <p className={shared.note}>Each pair has its own scale, so compare only the two bars of one trial.</p>
    </figure>
  )
}

/* ---------- ADHD ---------- */

export function Classmates() {
  const { paperId, children, classmates, rows } = CLASSMATES
  return (
    <figure className={`${shared.exhibit} ${styles.classmates}`}>
      <Head title="The same class, years later">
        {children} children with ADHD and {classmates} classmates were followed until they were about 25. Each square is a hundred of them. White
        dots are as many as among the classmates. Orange ones come on top in the group with ADHD.
      </Head>
      <ul>
        {rows.map(({ name, adhd, others }) => (
          <li key={name}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              {Array.from({ length: 100 }, (_, index) => (
                <circle
                  key={index}
                  cx={(index % 10) * 10 + 5}
                  cy={95 - Math.floor(index / 10) * 10}
                  r="4.1"
                  data-on={index < Math.round(others) ? 'both' : index < Math.round(adhd) ? 'more' : undefined}
                />
              ))}
            </svg>
            <h3>{name}</h3>
            <p>
              <b>{adhd}</b> in 100 with ADHD
            </p>
            <p data-others="">
              <b>{others}</b> in 100 classmates
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>
        A link, not a cause. Once sex, ethnic group and home were taken into account, the gap in cannabis use at 25 was only borderline.
      </p>
      <From ids={[paperId]} />
    </figure>
  )
}

/* ---------- Opioids ---------- */

export function Laws() {
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.laws}`}>
      <Head title="One method, two answers">
        Did fewer people die of opioid overdoses in US states that allowed medical cannabis? The first study said yes. The second used the
        same method and seven more years, and the answer turned around. Its authors think that neither link is real.
      </Head>
      <ol>
        {LAWS.map(({ paperId, range, more, from, to }) => {
          const { value, low, high } = getPaper(paperId).ranges![range]!
          return (
            <li key={paperId} data-more={more || undefined} style={vars({ '--value': value, '--low': low, '--high': high })}>
              <div aria-hidden="true">
                <i />
                <i data-range="" />
              </div>
              <p>
                <b>{value}%</b> {more ? 'more' : 'fewer'} deaths than expected, {from} to {to}
                <small>
                  The range is {low.toFixed(1)}% to {high.toFixed(1)}%.
                </small>
              </p>
            </li>
          )
        })}
      </ol>
      <p className={shared.note}>
        The line in the middle is what would be expected without the law. Both studies compare states, not people, and do not know who used
        cannabis.
      </p>
      <From ids={LAWS.map(({ paperId }) => paperId)} />
      <h3 className={shared.second}>In people who take opioids</h3>
      <Key faint="No clear difference" />
      <RangeRows groups={OPIOIDS} ticks={[0.5, 1, 2, 4]} />
    </figure>
  )
}

/* ---------- The skin ---------- */

/** Every place in a patch of ten by ten, in an order that looks scattered and is always the same. */
const SCATTERED = Array.from({ length: 100 }, (_, index) => (index * 37 + 11) % 100)
const hexagon = (x: number, y: number) =>
  Array.from({ length: 6 }, (_, corner) => {
    const angle = ((corner * 60 + 30) * Math.PI) / 180
    return `${(x + 5.35 * Math.cos(angle)).toFixed(2)},${(y + 5.35 * Math.sin(angle)).toFixed(2)}`
  }).join(' ')

/** Two lines that fall from left to right. `top` is the score at the upper edge, `tall` how many points the drawing holds. */
function Slopes({ lines, top, tall }: { lines: { name: string; from: number; to: number }[]; top: number; tall: number }) {
  const at = (score: number) => ((top - score) / tall) * 170 + 10
  return (
    <div className={styles.slopes}>
      <svg viewBox="0 0 400 190" aria-hidden="true">
        {lines.map(({ name, from, to }, index) => (
          <g key={name} data-placebo={index === 0 || undefined}>
            <path d={`M14 ${at(from)} L386 ${at(to)}`} />
            <circle cx="14" cy={at(from)} r={index === 0 ? 11 : 7} />
            <circle cx="386" cy={at(to)} r={index === 0 ? 11 : 7} />
          </g>
        ))}
      </svg>
      <ul>
        {lines.map(({ name, from, to }, index) => (
          <li key={name} data-placebo={index === 0 || undefined}>
            <strong>{name}</strong>
            <span>
              from <b>{from}</b> to <b>{to}</b>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Patches() {
  return (
    <figure className={`${shared.exhibit} ${styles.patches}`}>
      <Head title="A hundred patches of skin">
        57 people with eczema put one of three products on their skin for two weeks. Pale tiles are people out of a hundred whose skin was
        clear or almost clear at the end. Red ones still had eczema.
      </Head>
      <ul>
        {PATCHES.rows.map(({ name, clear }) => (
          <li key={name}>
            <svg viewBox="0 0 103 92" aria-hidden="true">
              {SCATTERED.map((rank, index) => {
                const row = Math.floor(index / 10)
                return <polygon key={index} points={hexagon((index % 10) * 9.7 + 5 + (row % 2) * 4.85, row * 8.5 + 7)} data-clear={rank < clear || undefined} />
              })}
            </svg>
            <p>
              <b>{clear}</b> {name}
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>The authors report a clear difference only for the mix. CBD alone did hardly better than placebo.</p>
      <From ids={[PATCHES.paperId]} />
      <h3 className={shared.second}>How much it itched</h3>
      <div className={styles.beside}>
        <Slopes lines={ITCH.lines} top={7} tall={5} />
        <div>
          <p>
            60 people on dialysis rubbed in a cream for four weeks and rated their itch from 0 to 10. It eased a lot without cannabis too, and a little more with it. Compared
            from the start, the fall itself did not clearly differ.
          </p>
          <From ids={[ITCH.paperId]} />
        </div>
      </div>
    </figure>
  )
}

/* ---------- Vaping ---------- */

/** A thousand samples as one path, so they weigh little. The ones that failed come first. */
const samples = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, step) => {
    const index = from + step
    return `M${(index % 40) * 10 + 5} ${Math.floor(index / 40) * 10 + 5}h0`
  }).join('')

export function Clouds() {
  const { paperId, asked, informal, shops } = BOUGHT
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.clouds}`}>
      <Head title="Where did the THC come from?">
        In 2019 thousands of people in the US went to hospital with lungs injured by vaping. {asked} who had vaped THC said where they got it.
        Each puff is one in a hundred of them.
      </Head>
      <div className={styles.puffs}>
        <svg viewBox="0 0 200 52" aria-hidden="true">
          {Array.from({ length: 100 }, (_, index) => (
            <circle
              key={index}
              cx={Math.floor(index / 5) * 10 + 5 + ((index * 7) % 5) * 0.5 - 1}
              cy={(index % 5) * 10 + 6 + ((index * 3) % 5) * 0.5 - 1}
              r={4.1 + ((index * 13) % 7) * 0.17}
              data-from={index < informal ? 'informal' : index >= 100 - shops ? 'shop' : undefined}
            />
          ))}
        </svg>
        <ul>
          <li data-from="informal">
            <b>{informal}</b> only from friends, family, dealers or other informal sources
          </li>
          <li data-from="shop">
            <b>{shops}</b> only from shops
          </li>
        </ul>
      </div>
      <From ids={[paperId]} />
      <h3 className={shared.second}>Legal cannabis is tested, and some of it fails</h3>
      <ul className={styles.samples}>
        {FAILED.rows.map(({ name, share, tested }) => (
          <li key={name}>
            <svg viewBox="0 0 400 250" aria-hidden="true">
              <path d={samples(0, share * 10)} data-failed="" />
              <path d={samples(share * 10, 1000)} />
            </svg>
            <p>
              <b>{share}%</b> of {tested.toLocaleString('en-US')} {name}
            </p>
          </li>
        ))}
      </ul>
      <p className={shared.note}>
        A thousand dots each. Orange ones failed the limits of California for pesticides, metals, mould and the like. Such samples are not
        supposed to be sold. Cannabis from illegal sources was not tested.
      </p>
      <From ids={[FAILED.paperId]} />
      <h3 className={shared.second}>What goes with it</h3>
      <Key />
      <RangeRows groups={VAPOUR} ticks={[0.5, 1, 2, 4, 8]} />
      <p className={shared.note}>The odds compared with people who did not use cannabis this way. These are links, not causes.</p>
    </figure>
  )
}

/* ---------- Diabetes ---------- */

export function Sugar() {
  const { paperId, before, after } = AGE
  return (
    <figure className={`${shared.exhibit} ${shared.ranges} ${styles.sugar}`}>
      <Head title="A gap that age explains">
        In Sweden, people who had ever used cannabis got type 2 diabetes less often. But they were also younger, and younger people get it
        less. Once age was allowed for, the gap was gone.
      </Head>
      <ol style={vars({ '--before': before, '--after': after })}>
        {[
          ['At first sight', before],
          ['With age allowed for', after],
        ].map(([name, odds]) => (
          <li key={name} style={vars({ '--odds': odds! })}>
            <p>
              <b>{odds}</b> {name}
            </p>
            <i aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p className={shared.note}>The odds of diabetes. The white line on the right is 1, the same odds as in people who never used cannabis.</p>
      <From ids={[paperId]} />
      <h3 className={shared.second}>All the links we hold</h3>
      <Key faint="No clear difference" />
      <RangeRows groups={SUGAR} ticks={[0.25, 0.5, 1, 2, 4, 8]} />
      <p className={shared.note}>
        People who use cannabis, compared with those who do not. Less diabetes in a survey does not show that cannabis prevents it: people
        with diabetes may also stop using it.
      </p>
    </figure>
  )
}

/* ---------- Periods, endometriosis and menopause ---------- */

export function Halves() {
  const { women, share } = HALVED
  return (
    <figure className={`${shared.exhibit} ${styles.halved}`}>
      <Head title="Spot the difference">
        {women} women with pain from endometriosis took CBD oil or placebo for ten weeks. Filled dots are women out of a hundred whose pain was
        at least halved.
      </Head>
      <div className={styles.pair}>
        {['Placebo', 'CBD oil'].map((name) => (
          <div key={name}>
            <Field filled={share} />
            <p>
              <b>{share}</b> {name}
            </p>
          </div>
        ))}
      </div>
      <p className={shared.note}>About 40% in both groups. The trial was stopped early, because the oil brought no gain and more side effects.</p>
      <From ids={[HALVED.paperId]} />
      <h3 className={shared.second}>Two lines, one on top of the other</h3>
      <div className={styles.beside}>
        <Slopes lines={MENOPAUSE.lines} top={28} tall={12} />
        <div>
          <p>
            72 women after menopause took lavender oil or placebo for 60 days. Their symptom score fell just as far with both. It was not
            cannabis, and we hold no placebo trial of cannabis for hot flashes.
          </p>
          <From ids={[MENOPAUSE.paperId]} />
        </div>
      </div>
      <h3 className={shared.second}>
        {SEARCHED.records} records, {SEARCHED.fit} studies
      </h3>
      <svg className={styles.records} viewBox="0 0 470 120" aria-hidden="true">
        <path d={Array.from({ length: SEARCHED.records }, (_, index) => `M${(index % 47) * 10 + 5} ${Math.floor(index / 47) * 10 + 5}h0`).join('')} />
        <path data-fit="" d="M235 65h0M245 65h0M225 65h0" />
      </svg>
      <p className={shared.note}>
        That is all a review of 2021 could find on cannabis and menopause. None of the three can show whether it helps.
      </p>
      <From ids={[SEARCHED.paperId]} />
    </figure>
  )
}
