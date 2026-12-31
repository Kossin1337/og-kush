'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import styles from './NuggetStage.module.scss'

const HeroNugget = dynamic(() => import('./three/HeroNugget'), { ssr: false })

/** Shows a still of the bud at once, then swaps in the 3D one. The still stays when WebGL is unavailable. */
export default function NuggetStage({ className = '' }: { className?: string }) {
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  return (
    <div className={`${styles.stage} ${className}`}>
      {!ready && (
        // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed; must not wait for JavaScript
        <img src="/bud.webp" alt="A cannabis bud covered in frosty trichomes" className={styles.poster} fetchPriority="high" />
      )}
      <div className={styles.canvas}>
        <HeroNugget paused={paused} className={styles.fill} onReady={() => setReady(true)} />
      </div>
      <button hidden={!ready} type="button" className={styles.toggle} onClick={() => setPaused((value) => !value)}>
        {paused ? 'Spin' : 'Pause'}
      </button>
    </div>
  )
}
