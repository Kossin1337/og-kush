'use client'

import Link from 'next/link'
import { type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { useStill } from '@/components/history/useStill'
import { litProps } from '@/components/terpenes/lit'
import type { NoseSmell, NoseStrain } from './noseData'
import styles from './Nose.module.scss'

export interface Smell extends NoseSmell {
  /** The molecule as a flat drawing, made on the server. */
  sketch: ReactNode
}

interface Flood {
  smell: number
  key: number
  /** Where the colour breaks out, in pixels of the stage. */
  x: number
  y: number
}

/** A word turns on when it crosses this part of the window's height. */
const READING_LINE = 0.46

interface Props {
  smells: Smell[]
  /** How many strains have amounts, a number of samples and a recorded smell, and so can appear here. */
  compared: number
}

const samplesOf = ({ samples }: NoseStrain) => (samples === 1 ? '1 sample' : `${samples} samples`)
/** Many a strain with much of a terpene is not said to smell like it, and then that comes first. */
const saidOf = ({ aromas, matches }: NoseStrain, word: string) => `${matches ? 'Said to smell' : `Not said to smell ${word}, but`} ${list.format(aromas)}`
const list = new Intl.ListFormat('en-GB')

/**
 * One smell at a time. The word nearest the middle, or under the pointer, fills the whole section with the colour of
 * its terpene, draws the molecule behind the words and calls up strains that hold much of it. Then all their other
 * petals turn pale. scripts/blooms/glow.mjs makes the pictures, turned so that the lit part is about as large as the share.
 */
export default function Nose({ smells, compared }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLUListElement>(null)
  const current = useRef(0)
  const [floods, setFloods] = useState<Flood[]>([{ smell: 0, key: 0, x: 0, y: 0 }])
  const [begun, setBegun] = useState(false)
  /** Smells whose pictures have been asked for: those seen, and their neighbours. */
  const [near, setNear] = useState<ReadonlySet<number>>(new Set([0]))
  const still = useStill()
  const active = floods.at(-1)!.smell

  const turnOn = (index: number, x?: number, y?: number) => {
    if (index === current.current) return
    current.current = index
    setNear((before) => new Set([...before, index - 1, index, index + 1]))
    const frame = stage.current!.getBoundingClientRect()
    const word = words.current!.children[index]!.getBoundingClientRect()
    setFloods((before) => [
      ...before.slice(-2),
      {
        smell: index,
        key: before.at(-1)!.key + 1,
        x: (x ?? word.left + Math.min(word.width, frame.width) * 0.25) - frame.left,
        y: (y ?? word.top + word.height / 2) - frame.top,
      },
    ])
  }

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const list = words.current
      if (!list) return
      const line = window.innerHeight * READING_LINE
      const box = list.getBoundingClientRect()
      if (box.bottom < -line || box.top > window.innerHeight + line) return
      setBegun(box.top < window.innerHeight * 0.6)
      const distance = (word: Element) => {
        const { top, height } = word.getBoundingClientRect()
        return Math.abs(top + height / 2 - line)
      }
      const all = [...list.children]
      turnOn(all.reduce((best, word, index) => (distance(word) < distance(all[best]!) ? index : best), 0))
    }
    const ask = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', ask, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', ask)
    }
  }, [])

  const point = (index: number) => (event: PointerEvent) => {
    // Words that slide under a resting pointer do not count, only a hand that moves.
    if (event.pointerType === 'mouse' && (event.movementX !== 0 || event.movementY !== 0)) turnOn(index, event.clientX, event.clientY)
  }
  /** On touch the first tap smells, the second opens. */
  const tap = (index: number) => (event: MouseEvent) => {
    const touch = (event.nativeEvent as globalThis.PointerEvent).pointerType !== 'mouse' && event.detail > 0
    if (!touch || index === current.current) return
    event.preventDefault()
    turnOn(index, event.clientX, event.clientY)
  }

  const { style: field, 'data-tone': tone } = litProps(smells[active]!.id)
  return (
    <section className={styles.nose} aria-labelledby="nose-title" style={field} data-tone={tone} data-begun={begun || undefined}>
      <div ref={stage} className={styles.stage} aria-hidden="true">
        {floods.map(({ smell, key, x, y }) => {
          const { id, sketch } = smells[smell]!
          const lit = litProps(id)
          return (
            <div
              key={key}
              className={styles.flood}
              data-first={key === 0 || still || undefined}
              data-tone={lit['data-tone']}
              style={{ ...lit.style, '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}
            >
              <div className={styles.molecule}>{sketch}</div>
            </div>
          )
        })}
        {smells.map(({ id, name, word, strains }, index) => (
          <ul key={id} className={styles.blooms} data-on={index === active || undefined}>
            {near.has(index) &&
              strains.map((strain, place) => (
                <li key={strain.id} style={{ '--i': place } as CSSProperties}>
                  <Link href={`/strains/${strain.id}`} tabIndex={-1} prefetch={false} draggable={false}>
                    <span className={styles.bloom}>
                      {['', '-calm'].map((state) => (
                        // eslint-disable-next-line @next/next/no-img-element -- already small
                        <img key={state} src={`/blooms/glow/${strain.id}-${id}${state}.webp`} alt="" width={560} height={560} loading="lazy" draggable={false} />
                      ))}
                    </span>
                    <span className={styles.label}>
                      <strong>{strain.name}</strong>
                      <b>
                        {strain.share}% <span>{name.toLowerCase()}</span>
                      </b>
                      <span>of the terpenes in {samplesOf(strain)}</span>
                      <span>{saidOf(strain, word)}</span>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        ))}
      </div>

      <div className={styles.front}>
        <h2 id="nose-title">Your nose gets part of the story</h2>
        <p className={styles.intro}>
          Each word lights the petals of one terpene, only part of a strain’s smell. So a strain can hold much of it and be
          said to smell of something else.{' '}
          <Link href="/learn/what-are-terpenes">What terpenes are</Link>
        </p>
        <ul ref={words} className={styles.words}>
          {smells.map(({ id, name, word, also, strains }, index) => (
            <li key={id} data-on={index === active || undefined}>
              <Link href={`/terpenes/${id}`} onPointerMove={point(index)} onClick={tap(index)} onFocus={(event) => event.currentTarget.matches(':focus-visible') && turnOn(index)}>
                {word}
              </Link>
              <p>
                <strong>{name}</strong>
                {also.length > 0 && <span>Also in {also.join(' and ')}</span>}
                <span className={styles.spoken}>
                  Strains with {name.toLowerCase()}, as a share of all terpenes measured:{' '}
                  {strains.map((strain) => `${strain.name}, ${strain.share}%, ${samplesOf(strain)}, ${saidOf(strain, word).toLowerCase()}`).join('; ')}.
                </span>
              </p>
            </li>
          ))}
        </ul>
        <Link className={styles.all} href="/terpenes">
          See all the terpenes
        </Link>
        <p className={styles.compared}>
          We compared the {compared} strains for which we know the amounts in the flower, the number of samples and the smell.
        </p>
      </div>

      {/* Where there is no room for labels on the blooms or for the terpene beside its word. */}
      <p className={styles.caption} aria-hidden="true">
        <strong>{smells[active]!.name}</strong>
        {smells[active]!.also.length > 0 && `, also in ${smells[active]!.also.join(' and ')}`}
        {smells[active]!.strains.slice(0, 2).map((strain) => (
          <span key={strain.id}>
            <strong>{strain.name}</strong> {strain.share}% of its terpenes, {samplesOf(strain)}. {saidOf(strain, smells[active]!.word)}
          </span>
        ))}
      </p>
    </section>
  )
}
