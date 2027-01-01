'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useInView, useReducedMotion } from './hooks'
import { hashString } from './random'
import { buildTerpeneCells, describeTerpenes, type TerpeneWeight } from './terpeneMapping'
import { type FormHandle, mountForm } from './terpeneRenderer'

export interface TerpeneFormProps {
  weights: TerpeneWeight[]
  /** The source gave only an order: array order is used, weights are ignored. */
  ranked?: boolean
  /** Only sets the starting angle, so cards on one page do not turn in lockstep. Never changes the form. */
  seed?: string
  /** Out of sight although its box is on screen: nothing is drawn then. */
  hidden?: boolean
  className?: string
}

/**
 * 3D signature of a terpene profile. terpeneMapping.ts explains how to read it.
 * Renders nothing when there is no usable data.
 */
export default function TerpeneForm({ weights, ranked = false, seed = '', hidden = false, className }: TerpeneFormProps) {
  const wrapper = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const handle = useRef<FormHandle | null>(null)
  const reducedMotion = useReducedMotion()
  const visible = useInView(wrapper) && !hidden

  // Callers often pass a new array each render; rebuild only when the data differs.
  const key = JSON.stringify(weights)
  const cells = useMemo(() => buildTerpeneCells(JSON.parse(key) as TerpeneWeight[], ranked), [key, ranked])

  useEffect(() => {
    if (!canvas.current || cells.length === 0) return
    const angle = ((hashString(seed) % 360) * Math.PI) / 180
    const mounted = mountForm(canvas.current, cells, angle)
    handle.current = mounted
    return () => {
      mounted?.dispose()
      handle.current = null
    }
  }, [cells, seed])

  useEffect(() => {
    handle.current?.setVisible(visible)
    handle.current?.setSpinning(!reducedMotion)
  }, [visible, reducedMotion, cells, seed])

  if (cells.length === 0) return null
  return (
    <div ref={wrapper} className={className} role="img" aria-label={describeTerpenes(weights, ranked)}>
      <canvas ref={canvas} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  )
}
