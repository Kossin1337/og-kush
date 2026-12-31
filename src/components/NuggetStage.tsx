'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import styles from './NuggetStage.module.scss'

const HeroNugget = dynamic(() => import('./three/HeroNugget'), { ssr: false })

/** Loads the WebGL bud after the page text, so the hero copy never waits for three.js. */
export default function NuggetStage({ className = '' }: { className?: string }) {
  const [paused, setPaused] = useState(false)
  return (
    <div className={`${styles.stage} ${className}`}>
      <div className={styles.canvas} role="img" aria-label="A slowly spinning cannabis bud">
        <HeroNugget paused={paused} className={styles.fill} />
      </div>
      <button type="button" className={styles.toggle} onClick={() => setPaused((value) => !value)}>
        {paused ? 'Spin' : 'Pause'}
      </button>
    </div>
  )
}
