'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef } from 'react'
import { useInView } from '../three/hooks'
import type { MapBloom } from './data'
import { type Near, placeBetween } from './jar'
import styles from './JarMap.module.scss'

interface JarMapProps {
  near: Near[]
  map: { blooms: MapBloom[]; columns: number; rows: number }
  picture: HTMLCanvasElement | null
  name: string
}

const MARGIN = 2.4
/** The jar's bloom next to those of the strains, which are 1 unit in radius. */
const OWN = 2.5

/** The strain galaxy from afar, with the jar hanging between the strains it overlaps with most. */
export default function JarMap({ near, map, picture, name }: JarMapProps) {
  const own = useRef<HTMLCanvasElement>(null)
  const section = useRef<HTMLElement>(null)
  const close = useInView(section, '600px')
  const { blooms, columns, rows } = map

  const frame = useMemo(() => {
    const [left, right, top, bottom] = [
      Math.min(...blooms.map(({ x, size }) => x - size)) - MARGIN,
      Math.max(...blooms.map(({ x, size }) => x + size)) + MARGIN,
      Math.min(...blooms.map(({ y, size }) => y - size)) - MARGIN,
      Math.max(...blooms.map(({ y, size }) => y + size)) + MARGIN,
    ]
    return { left, top, width: right - left, height: bottom - top }
  }, [blooms])
  const spot = placeBetween(near, Object.fromEntries(blooms.map(({ id, x, y }) => [id, [x, y] as const])))

  useEffect(() => {
    const context = own.current?.getContext('2d')
    if (!context || !picture) return
    const { width, height } = context.canvas
    context.clearRect(0, 0, width, height)
    context.imageSmoothingQuality = 'high'
    context.drawImage(picture, 0, 0, width, height)
  }, [picture])

  if (!spot) return null
  const ids = near.slice(0, 5).map(({ strain }) => strain.id)
  const across = (x: number) => ((x - frame.left) / frame.width) * 100
  const down = (y: number) => ((y - frame.top) / frame.height) * 100
  return (
    <section
      ref={section}
      className={styles.map}
      aria-labelledby="map"
      style={{ '--x': across(spot[0]), '--y': down(spot[1]) } as React.CSSProperties}
    >
      <div className={styles.words}>
        <h2 id="map">Its place in the galaxy</h2>
        <p>
          {name || 'Your jar'} hangs between the strains it overlaps with most. In the galaxy, strains with alike
          terpenes stand close together.
        </p>
        <Link href={`/strains/galaxy?s=${ids[0]}`}>Fly to {near[0]!.strain.name}</Link>
      </div>
      <div className={styles.window} aria-hidden="true">
        <div className={styles.space} style={{ aspectRatio: frame.width / frame.height }}>
          {close &&
            blooms.map(({ id, x, y, size, cell }) => (
              <span
                key={id}
                data-near={ids.includes(id) ? '' : undefined}
                style={{
                  left: `${across(x)}%`,
                  top: `${down(y)}%`,
                  width: `${((2 * size) / frame.width) * 100}%`,
                  backgroundSize: `${columns * 100}% ${rows * 100}%`,
                  backgroundPosition: `${((cell % columns) / (columns - 1)) * 100}% ${(Math.floor(cell / columns) / (rows - 1)) * 100}%`,
                }}
              />
            ))}
          <svg viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`}>
            {blooms
              .filter(({ id }) => ids.includes(id))
              .map(({ id, x, y }) => (
                <line key={id} x1={spot[0]} y1={spot[1]} x2={x} y2={y} />
              ))}
          </svg>
          <div className={styles.own} style={{ width: `${((2 * OWN) / frame.width) * 100}%` }}>
            <canvas ref={own} width={320} height={320} />
            <b>{name || 'Your jar'}</b>
          </div>
        </div>
      </div>
    </section>
  )
}
