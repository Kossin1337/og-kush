'use client'

import dynamic from 'next/dynamic'
import styles from './NuggetStage.module.scss'
import type { TerpeneWeights } from '@/lib/strainTerpenes'

const TerpeneForm = dynamic(() => import('./three/TerpeneForm'), { ssr: false })

export default function TerpeneStage({ className, seed, ...data }: TerpeneWeights & { className?: string; seed: string; hidden?: boolean }) {
  return (
    <div className={className}>
      <TerpeneForm className={styles.fill} seed={seed} {...data} />
    </div>
  )
}
