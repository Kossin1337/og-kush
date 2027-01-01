'use client'

import Link from 'next/link'
import { type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { bloomSrc } from '@/components/history/Bloom'
import { useStill } from '@/components/history/useStill'
import { litProps } from '@/components/terpenes/lit'
import styles from './Nose.module.scss'

export interface Smell {
  /** Terpene. */
  id: string
  name: string
  word: string
  also: string[]
  /** Measured in flower, largest share first. Shares are whole percentages. */
  strains: {
    id: string
    name: string
    share: number
    /** How many flowers the share is an average of. */
    samples: number
    /** How the strain itself is said to smell. Often not like the terpene. */
    aromas: string[]
  }[]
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
  complete: number
  /** The terpene whose strain shows that a terpene is not a smell. */
  example: string
}

type Strain = Smell['strains'][number]
const samplesOf = ({ samples }: Strain) => (samples === 1 ? '1 sample' : `${samples} samples`)
const smellOf = ({ aromas }: Strain) => `Smells ${aromas.join(', ')}`
const list = new Intl.ListFormat('en-GB')

/**
 * One smell at a time. The word nearest the middle, or under the pointer, fills the whole section with the colour of
 * its terpene, draws the molecule behind the words and calls up the strains that hold most of it.
 */
export default function Nose({ smells, complete, example }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLUListElement>(null)
  const current = useRef(0)
  const [floods, setFloods] = useState<Flood[]>([{ smell: 0, key: 0, x: 0, y: 0 }])
  const [begun, setBegun] = useState(false)
  const still = useStill()
  const active = floods.at(-1)!.smell

  const turnOn = (index: number, x?: number, y?: number) => {
    if (index === current.current) return
    current.current = index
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

  const shown = smells.find(({ id }) => id === example)!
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
        {smells.map(({ id, name, strains }, index) => (
          <ul key={id} className={styles.blooms} data-on={index === active || undefined}>
            {strains.map((strain, place) => (
              <li key={strain.id} style={{ '--i': place } as CSSProperties}>
                <Link href={`/strains/${strain.id}`} tabIndex={-1} prefetch={false} draggable={false}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- sized by Next's image route */}
                  <img src={place === 0 ? `/blooms/${strain.id}.webp` : bloomSrc(strain.id, 256)} alt="" width={440} height={440} loading="lazy" draggable={false} />
                  <span>
                    <strong>{strain.name}</strong> {strain.share}% {name.toLowerCase()}, {samplesOf(strain)}
                    <em>{smellOf(strain)}</em>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>

      <div className={styles.front}>
        <h2 id="nose-title">Follow your nose</h2>
        <div className={styles.intro}>
          <p>
            Terpenes are part of the smell of cannabis. The skunk in it was traced to sulfur compounds.{' '}
            <Link href="/learn/what-are-terpenes">What terpenes are</Link>
          </p>
          <p>
            Each smell brings up the strains with the most of its terpene, as a share of all terpenes measured. We compare
            the {complete} strains whose smell and number of samples we know. They need not smell of it: {shown.strains[0]!.name} has the most {shown.name.toLowerCase()}, which smells{' '}
            {shown.word}, and is said to smell {list.format(shown.strains[0]!.aromas)}.
          </p>
        </div>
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
                  Strains with the most {name.toLowerCase()}, as a share of all terpenes measured:{' '}
                  {strains.map((strain) => `${strain.name}, ${strain.share}%, ${samplesOf(strain)}, ${smellOf(strain).toLowerCase()}`).join('; ')}.
                </span>
              </p>
            </li>
          ))}
        </ul>
        <Link className={styles.all} href="/terpenes">
          See all the terpenes
        </Link>
      </div>

      {/* Where there is no room for labels on the blooms or for the terpene beside its word. */}
      <p className={styles.caption} aria-hidden="true">
        <strong>{smells[active]!.name}</strong>
        {smells[active]!.also.length > 0 && `, also in ${smells[active]!.also.join(' and ')}`}
        {smells[active]!.strains.slice(0, 2).map((strain) => (
          <span key={strain.id}>
            <strong>{strain.name}</strong> {strain.share}%, {samplesOf(strain)}. {smellOf(strain)}
          </span>
        ))}
      </p>
    </section>
  )
}
