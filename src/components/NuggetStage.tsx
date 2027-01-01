'use client'

import type { MotionValue } from 'framer-motion'
import dynamic from 'next/dynamic'
import { useCallback, useState, useSyncExternalStore } from 'react'
import { ageCheck } from '@/lib/ageCheck'
import styles from './NuggetStage.module.scss'

const HeroNugget = dynamic(() => import('./three/HeroNugget'), { ssr: false })

interface NuggetStageProps {
  className?: string
  zoom?: MotionValue<number>
  /** Scrolled out of the story, although its box is still on screen. */
  hidden?: boolean
}

/** Shows a still of the bud at once, then swaps in the 3D one. The still stays when WebGL is unavailable. */
export default function NuggetStage({ className = '', zoom, hidden }: NuggetStageProps) {
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const stop = useCallback(() => setPaused(true), [])
  // On a first visit the bud waits behind the age question and grows once it is answered.
  const passed = useSyncExternalStore(ageCheck.subscribe, ageCheck.passed, () => true)
  return (
    <div className={`${styles.stage} ${className}`}>
      {!ready && passed && (
        // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed; must not wait for JavaScript
        <img src="/bud.webp" alt="A cannabis bud covered in frosty trichomes" className={styles.poster} fetchPriority="high" />
      )}
      <div className={styles.canvas}>
        <HeroNugget paused={paused} hidden={hidden} zoom={zoom} grown={passed} className={styles.fill} onReady={() => setReady(true)} onStruggle={stop} />
      </div>
      <button
        hidden={!ready}
        type="button"
        className={styles.toggle}
        aria-label={paused ? 'Spin the bud' : 'Stop the bud'}
        onClick={() => setPaused((value) => !value)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d={paused ? 'M4 2.500v11l9.500-5.500z' : 'M3.500 2.500h3v11h-3zM9.500 2.500h3v11h-3z'} />
        </svg>
      </button>
    </div>
  )
}
