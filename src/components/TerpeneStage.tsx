'use client'

import dynamic from 'next/dynamic'
import styles from './NuggetStage.module.scss'
import type { TerpeneWeights } from '@/lib/strainTerpenes'

const TerpeneForm = dynamic(() => import('./three/TerpeneForm'), { ssr: false })

export default function TerpeneStage({ className, seed, ...data }: TerpeneWeights & { className?: string; seed: string }) {
  return (
    <div className={className} role="img" aria-label="3D form generated from the terpene profile listed below">
      <TerpeneForm className={styles.fill} seed={seed} {...data} />
    </div>
  )
}
