'use client'

import Link from 'next/link'
import { type CSSProperties, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react'
import { ageCheck } from '@/lib/ageCheck'
import { anotherSeed, closestTo, isEmpty, matchText, type Mix, mixOf, mixScore, type MixStrain, sharesOfMix, SOLVED, testedForAll, writeMix } from '@/lib/mix'
import type { StrainChoice } from '@/lib/strainChoices'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import StrainField from '../StrainField'
import { useReducedMotion } from '../three/hooks'
import type { Pour } from './data'
import { reducer, start } from './game'
import type { MixBud } from './mixBud'
import styles from './MixView.module.scss'

interface Props {
  strains: MixStrain[]
  choices: StrainChoice[]
  pours: Pour[]
  initial: { mix: Mix; seed: number; picked: string | null }
}

const never = () => () => {}
const moves = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`

function Strip({ name, shares, pours }: { name: string; shares: number[]; pours: Pour[] }) {
  const parts = pours.map((pour, i) => ({ ...pour, share: shares[i] ?? 0 })).filter(({ share }) => share > 0)
  const text = [...parts].sort((a, b) => b.share - a.share).map((part) => `${part.name} ${percentText(part.share)}`)
  return (
    <div className={styles.strip}>
      <p>{name}</p>
      <div role="img" aria-label={`${name}: ${text.join(', ') || 'empty'}`}>
        {pours.map(({ id }, i) => (
          <i key={id} style={{ width: `${(shares[i] ?? 0) * 100}%`, background: terpeneColor(id) }} />
        ))}
      </div>
    </div>
  )
}

/** A bud to play with: pour terpenes in, see which tested strain is closest, or find out which one a colour bar belongs to. */
export default function MixView({ strains, choices, pours, initial }: Props) {
  const [state, act] = useReducer(reducer(strains), initial, ({ mix, seed, picked }) => start(mix, seed, picked))
  const { mix, seed, picked, mystery } = state
  const shares = useMemo(() => sharesOfMix(mix), [mix])
  const goal = mystery ? strains.find(({ id }) => id === mystery.id) : undefined
  const near = useMemo(() => (mystery ? [] : closestTo(mix, strains)), [mystery, mix, strains])
  const best = near[0]
  const riddles = useMemo(() => strains.filter(testedForAll), [strains])
  const empty = isEmpty(mix)
  // Until scripts run a slider would jump back as soon as they do, so it waits.
  const scripted = useSyncExternalStore(never, () => true, () => false)

  // The bud.
  const canvas = useRef<HTMLCanvasElement>(null)
  const [bud, setBud] = useState<MixBud | null>(null)
  const [refused, setRefused] = useState(false)
  const still = useReducedMotion()
  const passed = useSyncExternalStore(ageCheck.subscribe, ageCheck.passed, () => false)
  useEffect(() => {
    if (!passed) return
    let live = true
    let made: MixBud | null = null
    import('./mixBud')
      .then(({ createMixBud }) => {
        if (!live || !canvas.current) return
        made = createMixBud(canvas.current, still)
        setBud(made)
      })
      .catch(() => live && setRefused(true))
    return () => {
      live = false
      made?.dispose()
      setBud(null)
    }
  }, [passed, still])
  useEffect(() => bud?.grow(seed), [bud, seed])
  useEffect(() => bud?.paint(shares.flatMap((share, i) => (share > 0 ? [{ color: terpeneColor(pours[i]!.id), share }] : []))), [bud, shares, pours])
  const solved = mystery?.end === 'solved'
  useEffect(() => {
    if (solved) bud?.whirl()
  }, [solved, bud])

  // React calls every step of a slider a change. Only the browser's own event says that it was let go.
  const sliders = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const list = sliders.current
    const settle = () => act({ do: 'settle' })
    list?.addEventListener('change', settle)
    return () => list?.removeEventListener('change', settle)
  }, [])

  // The address always leads back to this mix.
  const link = writeMix(mix, seed)
  const first = useRef(link)
  const free = !mystery
  useEffect(() => {
    if (!free || link === first.current) return
    const timer = setTimeout(() => {
      first.current = ''
      window.history.replaceState(null, '', `/mix?${link}`)
    }, 400)
    return () => clearTimeout(timer)
  }, [link, free])
  const [said, setSaid] = useState<{ link: string; text: string } | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/mix?${link}`)
      setSaid({ link, text: 'Link copied.' })
    } catch {
      setSaid({ link, text: 'Your browser did not let us copy. The link is in the address bar.' })
    }
  }

  const any = (from: MixStrain[], not?: string) => {
    const others = from.filter(({ id }) => id !== not)
    return others[Math.floor(Math.random() * others.length)]!.id
  }
  const surprise = () => {
    act({ do: 'load', id: any(strains, picked ?? undefined) })
    bud?.whirl()
  }

  const score = goal ? mixScore(mix, goal) : null
  const shown = mystery ? (mystery.end ? goal : undefined) : best?.strain
  const headline = goal ? (mystery?.end ? goal.name : score === null ? 'Nothing in it' : `${matchText(score)} match`) : (best?.strain.name ?? (empty ? 'An empty bud' : 'Nothing like it'))
  const lead = mystery ? (solved ? `Solved in ${moves(mystery.moves)}. It was` : mystery.end ? 'It was' : 'So far') : best ? 'Closest tested strain' : ''
  const detail = mystery
    ? mystery.end
      ? state.solved > 0 && `${state.solved} solved so far`
      : moves(mystery.moves)
    : best
      ? `${matchText(best.score)} the same terpenes`
      : empty
        ? 'Pour something in'
        : 'No lab here tested enough of these terpenes'

  return (
    <div className={styles.mixer}>
      <section className={styles.stage} aria-label="Your bud">
        <h1>Mix a bud</h1>
        <p className={styles.intro}>
          {mystery ? `Copy the mystery bar. At ${percentText(SOLVED)} you learn the strain’s name.` : 'Pour in terpenes and see which tested strain comes closest.'}
        </p>
        <canvas
          ref={canvas}
          role="img"
          data-ready={bud ? '' : undefined}
          aria-label="A 3D cannabis bud you can turn. Its scales are coloured in layers, one colour for each terpene in your mix."
        />
        {refused && <p className={styles.refused}>This browser cannot draw the 3D bud. Everything else here still works.</p>}
        <div className={styles.found}>
          <p>{lead}</p>
          <p className={styles.name} aria-live="polite">
            {shown ? <Link href={`/strains/${shown.id}`}>{headline}</Link> : headline}
          </p>
          <p>{detail}</p>
          {shown?.study && (
            <p className={styles.study}>
              {shown.n !== null && `Tested on ${shown.n} ${shown.n === 1 ? 'sample' : 'samples'}. `}
              <a href={shown.study.url}>Read the study</a>
            </p>
          )}
        </div>
      </section>

      <section className={styles.panel} aria-label="Controls">
        <div className={styles.modes} role="group" aria-label="What to do">
          <button type="button" aria-pressed={free} onClick={() => act({ do: 'free' })}>
            Mix freely
          </button>
          <button type="button" aria-pressed={!free} onClick={() => free && act({ do: 'mystery', id: any(riddles) })}>
            Mystery strain
          </button>
        </div>

        <div className={styles.strips}>
          {goal && <Strip name={mystery?.end ? goal.name : 'Mystery strain'} shares={sharesOfMix(mixOf(goal))} pours={pours} />}
          <Strip name="Your mix" shares={shares} pours={pours} />
          {free && best && <Strip name={best.strain.name} shares={sharesOfMix(mixOf(best.strain))} pours={pours} />}
        </div>

        <div className={styles.tools}>
          {goal ? (
            <>
              <button type="button" className={styles.main} onClick={() => act({ do: 'mystery', id: any(riddles, goal.id) })}>
                New mystery
              </button>
              {!mystery?.end && (
                <button type="button" onClick={() => act({ do: 'tell' })}>
                  Tell me
                </button>
              )}
            </>
          ) : (
            <>
              <StrainField label="Start from a tested strain" quiet choices={choices} value={picked} placeholder="Start from a strain" onPick={(id) => act({ do: 'load', id })} className={styles.pick} />
              <button type="button" className={styles.main} onClick={surprise}>
                Surprise me
              </button>
            </>
          )}
        </div>

        <ul ref={sliders} className={styles.sliders}>
          {pours.map(({ id, name, smell }, index) => (
            <li key={id} style={{ '--tone': terpeneColor(id), '--level': (mix[index] ?? 0) / 100 } as CSSProperties}>
              <label htmlFor={`pour-${id}`}>
                {name} <small>{smell}</small>
              </label>
              <input
                id={`pour-${id}`}
                type="range"
                disabled={!scripted}
                min={0}
                max={100}
                // Strains set levels in between. Keys still go one by one.
                step="any"
                value={mix[index] ?? 0}
                aria-valuetext={`${percentText(shares[index] ?? 0)} of the mix`}
                onChange={(event) => act({ do: 'pour', index, level: Math.round(Number(event.target.value)) })}
              />
              <output htmlFor={`pour-${id}`}>{percentText(shares[index] ?? 0).replace('under 1%', '<1%')}</output>
            </li>
          ))}
        </ul>

        <div className={styles.tools}>
          {free && (
            <>
              <button type="button" onClick={() => act({ do: 'empty' })}>
                Empty it
              </button>
              <button type="button" onClick={copy}>
                Copy link
              </button>
            </>
          )}
          <button type="button" onClick={() => act({ do: 'regrow', seed: anotherSeed() })}>
            Grow a new bud
          </button>
          <p role="status">{said?.link === link && said.text}</p>
        </div>

        {near.length > 1 && (
          <p className={styles.next}>
            Next closest:{' '}
            {near.slice(1).map(({ strain, score: value }, i) => (
              <span key={strain.id}>
                {i > 0 && ', '}
                <Link href={`/strains/${strain.id}`}>{strain.name}</Link> {matchText(value)}
              </span>
            ))}
          </p>
        )}
        <p className={styles.note}>
          Real buds are mostly green. Here every colour is one terpene, and its layer is as thick as its share. The match
          counts only terpenes the lab tested for. Batches of one strain differ a lot, so a few points mean nothing, and
          the match says nothing about how a strain feels or what it might treat. {strains.length} strains have
          measurements that can be compared this way. <Link href="/methodology">How we check facts</Link>
        </p>
      </section>
    </div>
  )
}
