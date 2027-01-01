'use client'

import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import type { TerpeneWeights } from '@/lib/strainTerpenes'
import { hashString } from '../../three/random'
import { describeTerpenes, isSesquiterpene } from '../../three/terpeneMapping'
import TerpeneStage from '../../TerpeneStage'
import { shortPercent } from '../percent'
import { dragHandlers, type PetalFrame, usePetals } from './PetalFall'
import { fitBloom, READING_LIFT, READING_SCALE, ROOMY } from './fit'
import styles from './HeroBloom.module.scss'

interface Listed {
  id: string
  name: string
  share: number | null
}

interface Note {
  title: string
  text: string
  /** Petals this note may point at. */
  cells: number[]
}

const listFormat = new Intl.ListFormat('en-GB')

/** TerpeneForm shows this many gland radii across its box, from this many away. */
const FORM_SPAN = 3.78
const FORM_DISTANCE = 8.526

function notesFor(listed: Listed[], ranked: boolean, cellsOf: (id: string) => number[]): Note[] {
  const [first, last] = [listed[0], listed.at(-1)]
  if (!first || !last) return []
  const note = ({ id }: Listed, title: string, text: string): Note => ({
    title,
    text,
    cells: cellsOf(id),
  })
  if (ranked) {
    return [
      note(first, `${first.name} is first`, 'Its rings float highest. Order is all we know, so the rings are open.'),
      ...(listed.length > 1 ? [note(last, `${last.name} is last`, 'Its rings sit closest to the gland.')] : []),
      ...(listed.length > 2
        ? [note(listed[1]!, 'Same number of rings each', 'We have no amounts, so no terpene gets more.')]
        : []),
    ]
  }
  const amount = ({ name, share }: Listed) => `${name}, ${shortPercent(share ?? 0)}`
  const heavy = listed.slice(1, -1).find(({ id }) => isSesquiterpene(id))
  const light = listed.slice(1, -1).find(({ id }) => !isSesquiterpene(id))
  return [
    note(first, amount(first), 'The largest share: the most petals, and the longest.'),
    ...(light ? [note(light, amount(light), 'A flat, two-sided petal is a light terpene, a monoterpene.')] : []),
    ...(heavy ? [note(heavy, amount(heavy), 'Three sides mark the heavier ones, sesquiterpenes.')] : []),
    ...(last !== first ? [note(last, amount(last), 'The smallest share: few petals, and short.')] : []),
  ]
}

/** The strain's bloom in the hero: turn it, stop it, or let it explain itself with labels on its own petals. */
export default function HeroBloom({
  id,
  name,
  data,
  listed,
  twins = [],
  className = '',
}: {
  id: string
  name: string
  data: TerpeneWeights
  listed: Listed[]
  /** Strains whose source gives the same order, so that their blooms look the same. */
  twins?: string[]
  className?: string
}) {
  const petals = usePetals()
  const { mode, cells, drawn, watch, hold } = petals
  const [paused, setPaused] = useState(false)
  const [reading, setReading] = useState(false)
  const [turned, setTurned] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLOListElement>(null)
  const lines = useRef<SVGSVGElement>(null)
  const drag = useRef<ReturnType<typeof dragHandlers> | null>(null)

  const notes = useMemo(
    () => notesFor(listed, data.ranked, (terpene) => cells.flatMap((cell, index) => (cell.id === terpene ? [index] : []))),
    [listed, data.ranked, cells],
  )
  const fit = useMemo(() => {
    const { unit, drop, grow } = fitBloom(cells)
    return { unit: unit * grow, drop: drop * grow, grow }
  }, [cells])

  useEffect(() => hold('paused', paused), [hold, paused])
  useEffect(() => hold('reading', reading), [hold, reading])

  // While the labels are open, each line follows a petal of its own terpene, also when the bloom is turned.
  useEffect(() => {
    if (!reading) return
    const chosen: number[] = []
    const follow = ({ tip, unit }: PetalFrame) => {
      const [place, list, svg] = [box.current, labels.current, lines.current]
      if (!place || !list || !svg) return
      const origin = place.getBoundingClientRect()
      const frame = svg.getBoundingClientRect()
      const [dx, dy] = [origin.left - frame.left, origin.top - frame.top]
      notes.forEach(({ cells: own }, index) => {
        const label = list.children[index]?.getBoundingClientRect()
        const [line, dot] = [svg.children[index * 2], svg.children[index * 2 + 1]]
        if (!label || !line || !dot) return
        const beside = label.top < origin.bottom - 20
        const toRight = label.left - origin.left > origin.width / 2
        const end = {
          x: (toRight ? label.left - 10 : label.right + 10) - origin.left,
          y: Math.min(Math.max(label.top + 22, origin.top), origin.bottom) - origin.top,
        }
        const now = chosen[index]
        if (now === undefined || tip(now).z < unit * 0.25) {
          const score = (cell: number) => {
            const { x, y, z } = tip(cell)
            const far = beside ? Math.hypot(x - end.x, y - end.y) : Math.abs(x - origin.width * (0.3 + 0.13 * index))
            return z < unit * 0.35 ? far + 1e5 - z : far - z * 0.25
          }
          chosen[index] = own.reduce((best, cell) => (score(cell) < score(best) ? cell : best), own[0]!)
        }
        const { x, y, z } = tip(chosen[index]!)
        // Petals just behind the edge still peek out from under the bloom.
        const hidden = z < unit * -0.6
        line.setAttribute('d', beside ? `M${end.x + dx} ${end.y + dy}L${x + dx} ${y + dy}` : '')
        dot.setAttribute('transform', `translate(${x + dx} ${y + dy})`)
        for (const part of [line, dot]) part.toggleAttribute('data-hidden', hidden)
      })
    }
    if (mode === 'live' && drawn) return watch(follow)

    // Without motion the picture stands still, so the lines are drawn once and after a change of size.
    let tipOf: typeof import('./pose').tipOf | undefined
    const draw = () => {
      const place = box.current
      if (!place || !tipOf) return
      const roomy = place.clientWidth >= ROOMY
      const whole = Math.min(place.clientWidth, place.clientHeight)
      const side = whole * (roomy ? READING_SCALE : 1)
      const unit = side * fit.unit
      const view = {
        x: place.clientWidth / 2,
        y: -place.clientHeight / 2 - side * fit.drop + (roomy ? whole * READING_LIFT : 0),
        unit,
        yaw: ((hashString(id) % 360) * Math.PI) / 180,
        pitch: 0,
      }
      follow({
        unit,
        tip: (index) => {
          const { x, y, z } = tipOf!(cells[index]!, view)
          const zoom = (FORM_DISTANCE * unit) / (FORM_DISTANCE * unit - z)
          return {
            x: view.x + (x - view.x) * zoom,
            y: -(view.y + (y - view.y) * zoom),
            z,
          }
        },
      })
    }
    const observer = new ResizeObserver(draw)
    if (box.current) observer.observe(box.current)
    void import('./pose').then((pose) => {
      tipOf = pose.tipOf
      draw()
    })
    return () => observer.disconnect()
  }, [reading, notes, mode, drawn, watch, fit, cells, id])

  const live = mode === 'live' && drawn
  const formSide = fit.unit * FORM_SPAN * 100

  const read = () => {
    setReading(!reading)
    // The labels are of no use when the bloom they point at is off the screen.
    if (!reading && (box.current?.getBoundingClientRect().top ?? 0) < 0)
      box.current?.scrollIntoView({ behavior: live ? 'smooth' : 'instant' })
  }

  const onDown = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = dragHandlers(petals, () => setTurned(true))
    drag.current.onPointerDown(event)
  }

  return (
    <div className={`${styles.hero} ${className}`}>
      <div
        ref={box}
        data-petals-from
        data-arrive="bloom"
        className={styles.box}
        data-live={live ? '' : undefined}
        onPointerDown={live ? onDown : undefined}
        onPointerMove={(event) => drag.current?.onPointerMove(event)}
        onPointerUp={() => drag.current?.onPointerUp()}
        onPointerCancel={() => drag.current?.onPointerCancel()}
      >
        {mode === 'still' ? (
          <div
            className={styles.form}
            data-reading={reading ? '' : undefined}
            style={
              {
                width: `${formSide}cqmin`,
                height: `${formSide}cqmin`,
                '--drop': `${fit.drop * 100}cqmin`,
              } as CSSProperties
            }
          >
            <TerpeneStage className={styles.fill} seed={id} {...data} />
          </div>
        ) : (
          <div role="img" aria-label={describeTerpenes(data.weights, data.ranked, data.smells)} className={styles.fill}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed; must not wait for JavaScript */}
            <img
              src={`/blooms/${id}.webp`}
              alt=""
              draggable={false}
              className={styles.still}
              style={{ '--grow': fit.grow } as CSSProperties}
              data-drawn={drawn ? '' : undefined}
              data-reading={reading && mode === 'picture' ? '' : undefined}
              fetchPriority="high"
            />
          </div>
        )}
      </div>

      {reading && (
        <>
          <svg ref={lines} className={styles.lines} aria-hidden="true">
            {notes.flatMap(({ title }, index) => [
              <path key={`${title} line`} />,
              <g key={title}>
                <circle r="13" />
                <text dy="0.36em">{index + 1}</text>
              </g>,
            ])}
          </svg>
          <ol ref={labels} id="bloom-notes" className={styles.notes} aria-label={`How to read the bloom of ${name}`}>
            {notes.map(({ title, text }) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
            <li className={styles.gland}>
              <span>
                {data.smells?.length
                  ? `Inside: ${listFormat.format(data.smells)}. That is how people describe the smell. Nobody measured it.`
                  : 'The round middle stands for one resin gland of the plant, far enlarged.'}
              </span>
              {twins.length > 0 && (
                <span>
                  {' '}
                  {twins.length > 3 ? `${twins.slice(0, 2).join(', ')} and ${twins.length - 2} more strains` : listFormat.format(twins)}{' '}
                  {twins.length > 1 ? 'have' : 'has'} the same order{data.smells?.length ? ', and so the same rings' : ', and so the same bloom'}.
                </span>
              )}
            </li>
          </ol>
        </>
      )}

      <div className={styles.controls}>
        <button
          type="button"
          aria-expanded={reading}
          aria-controls="bloom-notes"
          onClick={read}
          onKeyDown={(event) => event.key === 'Escape' && reading && read()}
        >
          {reading ? 'Close the labels' : 'How to read the bloom'}
        </button>
        {live && !reading && (
          <>
            <button
              type="button"
              className={styles.round}
              aria-label={paused ? 'Turn the bloom' : 'Stop the bloom'}
              onClick={() => setPaused(!paused)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={paused ? 'M4 2.5v11l9.5-5.5z' : 'M3.5 2.500h3v11h-3zM9.500 2.500h3v11h-3z'} />
              </svg>
            </button>
            {!turned && <span className={styles.hint}>Drag to turn it</span>}
          </>
        )}
      </div>
    </div>
  )
}
