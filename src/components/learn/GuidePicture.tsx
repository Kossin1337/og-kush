import Image from 'next/image'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { bloomRadius, seedAt } from '@/components/research/bloom'
import { MixedMark } from '@/components/terpenes/OutcomeTag'
import { papers } from '@/lib/data'
import { moleculeFor } from '@/lib/molecules'
import { toLibraryEntry } from '@/lib/paperFilters'
import { pretendTrials, stackTrials } from './chance'
import { ENTOURAGE_TESTS, QUIZ_STRAINS, type Verdict } from './figureData'
import { readableProfiles } from './readable'
import styles from './GuidePicture.module.scss'

/** One mark per item, packed like the evidence chart in the research library. */
function Seeds<T>({ items, children }: { items: T[]; children: (item: T) => React.ReactNode }) {
  const radius = bloomRadius(items.length)
  return (
    <svg
      className={styles.seeds}
      viewBox={`${-radius} ${-radius} ${radius * 2} ${radius * 2}`}
      fill="currentColor"
      aria-hidden="true"
    >
      {items.map((item, index) => {
        const [x, y] = seedAt(index)
        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            {children(item)}
          </g>
        )
      })}
    </svg>
  )
}

const VERDICT_ORDER: Verdict[] = ['found', 'open', 'none']
const TESTS = [...ENTOURAGE_TESTS].sort((a, b) => VERDICT_ORDER.indexOf(a.verdict) - VERDICT_ORDER.indexOf(b.verdict))
const tests = (verdict: Verdict) => TESTS.filter((test) => test.verdict === verdict).length

function Entourage() {
  return (
    <figure className={styles.picture}>
      <Seeds items={TESTS}>
        {({ verdict }) =>
          verdict === 'found' ? (
            <circle r="0.42" className={styles.found} />
          ) : verdict === 'none' ? (
            <circle r="0.34" fill="none" stroke="currentColor" strokeWidth="0.15" />
          ) : (
            <>
              <circle r="0.35" fill="none" stroke="currentColor" strokeWidth="0.13" />
              <path d="M0-.42a.42.42 0 0 1 0 .84z" />
            </>
          )
        }
      </Seeds>
      <figcaption>
        <span>{TESTS.length} tests of the idea:</span>
        <span>
          <svg width="16" height="16" viewBox="0 0 16 16" className={styles.found} aria-hidden="true">
            <circle cx="8" cy="8" r="7" />
          </svg>
          {tests('found')} found an interaction
        </span>
        <span>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="5.7" fill="none" stroke="currentColor" strokeWidth="2.6" />
          </svg>
          {tests('none')} found none
        </span>
        <span>
          <MixedMark size={16} />
          {tests('open')} mixed or unable to settle it
        </span>
      </figcaption>
    </figure>
  )
}

function Labels() {
  return (
    <figure className={styles.picture}>
      <div className={styles.blooms}>
        {QUIZ_STRAINS.map((id) => (
          <Image key={id} src={`/blooms/${id}.webp`} alt="" width={720} height={720} sizes="(min-width: 68rem) 24vw, 45vw" />
        ))}
      </div>
      <figcaption>Two of these three are listed as indica.</figcaption>
    </figure>
  )
}

function Molecules() {
  return (
    <div className={`${styles.picture} ${styles.molecules}`} aria-hidden="true">
      {['beta-caryophyllene', 'limonene', 'linalool', 'alpha-pinene'].map((id) => {
        const molecule = moleculeFor(id)
        return molecule && <MoleculeSketch key={id} molecule={molecule} />
      })}
    </div>
  )
}

function Profile() {
  const [profile] = readableProfiles()
  if (!profile) return null
  const rows = profile.rows.slice(0, 5)
  const max = Math.max(...rows.map(({ mean, sd }) => mean + sd))
  const percent = (value: number) => `${(Math.max(value, 0) / max) * 100}%`
  return (
    <figure className={styles.picture}>
      <div className={styles.bars} aria-hidden="true">
        {rows.map(({ id, name, color, mean, sd }) => (
          <div key={id}>
            <span>{name}</span>
            <div>
              <i style={{ width: percent(mean), background: color }} />
              <b style={{ left: percent(mean - sd), right: `calc(100% - ${percent(mean + sd)})` }} />
            </div>
          </div>
        ))}
      </div>
      <figcaption>
        {profile.name}, average of {profile.n} samples. The lines show how much the samples differed.
      </figcaption>
    </figure>
  )
}

const PER_GROUP = 12

function Chance() {
  const dots = stackTrials(pretendTrials(PER_GROUP))
  const top = Math.max(...dots.map(({ level }) => level)) + 1
  const across = dots.map(({ left }) => (left / 100) * 30)
  const from = Math.min(...across) - 0.5
  return (
    <figure className={styles.picture}>
      <svg className={styles.dots} viewBox={`${from} ${-top} ${Math.max(...across) + 0.5 - from} ${top}`} fill="currentColor" aria-hidden="true">
        {dots.map(({ level, big }, index) => (
          <circle key={index} cx={across[index]} cy={-level - 0.5} r="0.46" data-big={big || undefined} />
        ))}
      </svg>
      <figcaption>
        {dots.length} simulated trials of something that does nothing, {PER_GROUP} people per group. The{' '}
        {dots.filter(({ big }) => big).length} light ones still show a clear gap, by chance.
      </figcaption>
    </figure>
  )
}

const SAFETY = papers.map(toLibraryEntry).filter(({ tags }) => tags.includes('safety'))

function Safety() {
  return (
    <figure className={styles.picture}>
      <Seeds items={SAFETY}>{() => <path d="M0-.44.45.36H-.45z" />}</Seeds>
      <figcaption>
        Each triangle is one of the {SAFETY.length} papers in our library with a safety finding.
      </figcaption>
    </figure>
  )
}

const LOOK: Record<string, { tone: string; Picture: () => React.ReactNode }> = {
  'entourage-effect': { tone: 'leaf', Picture: Entourage },
  'indica-versus-sativa': { tone: 'lime', Picture: Labels },
  'what-are-terpenes': { tone: 'lemon', Picture: Molecules },
  'read-a-terpene-profile': { tone: 'mist', Picture: Profile },
  'how-solid-is-a-study': { tone: 'lime', Picture: Chance },
  'safety-signals': { tone: 'peach', Picture: Safety },
}

export const toneOf = (slug: string) => LOOK[slug]?.tone ?? 'mist'

/** Every guide opens on a picture drawn from its own data. */
export default function GuidePicture({ slug }: { slug: string }) {
  const Picture = LOOK[slug]?.Picture
  return Picture ? <Picture /> : null
}
