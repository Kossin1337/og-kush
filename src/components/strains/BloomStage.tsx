'use client'

import { useEffect, useRef, useState } from 'react'
import type { TerpeneWeights } from '@/lib/strainTerpenes'
import TerpeneStage from '../TerpeneStage'
import styles from './BloomStage.module.scss'

/** The turning bloom, with its still in the same place until the first 3D frame is there. Without WebGL the still stays. */
export default function BloomStage({
  id,
  data,
  className = '',
}: {
  id: string
  data: TerpeneWeights
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    if (!box.current) return
    // The renderer sizes the canvas right before it draws into it for the first time.
    const observer = new MutationObserver((changes) => {
      if (!changes.some(({ type }) => type === 'attributes')) return
      setDrawn(true)
      observer.disconnect()
    })
    observer.observe(box.current, { subtree: true, childList: true, attributes: true, attributeFilter: ['width'] })
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} data-arrive="bloom" className={`${styles.stage} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed; must not wait for JavaScript */}
      <img
        src={`/blooms/${id}.webp`}
        alt=""
        className={styles.still}
        data-drawn={drawn ? '' : undefined}
        fetchPriority="high"
      />
      <TerpeneStage className={styles.form} seed={id} {...data} />
    </div>
  )
}
