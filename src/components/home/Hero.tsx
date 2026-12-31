'use client'

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useRef } from 'react'
import type { SearchableStrain } from '@/lib/search'
import type { TerpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import NuggetStage from '../NuggetStage'
import StrainSearch from '../StrainSearch'
import TerpeneStage from '../TerpeneStage'
import styles from './Hero.module.scss'

interface HeroProps {
  strains: SearchableStrain[]
  smells: string[]
  /** The strain whose bloom the story ends on. */
  example: { id: string; name: string; data: TerpeneWeights; legend: { id: string; name: string; share: number }[] }
}

/** The page opens on the whole bud. Scrolling moves into its frost, and one gland becomes a chart you can read. */
export default function Hero({ strains, smells, example }: HeroProps) {
  const section = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress: scroll } = useScroll({ target: section, offset: ['start start', 'end end'] })

  const zoom = useTransform(scroll, [0.04, 0.5], [0, 1])
  const left = useTransform(scroll, [0, 0.22], ['0vw', '-115vw'])
  const right = useTransform(scroll, [0, 0.22], ['0vw', '115vw'])
  const finder = useTransform(scroll, [0, 0.1], [1, 0])
  const finderOff = useTransform(scroll, (value) => (value > 0.1 ? 'hidden' : 'visible'))
  const frost = useTransform(scroll, [0.26, 0.36, 0.52, 0.58], [0, 1, 1, 0])
  const frostY = useTransform(scroll, [0.26, 0.36], [40, 0])
  const bud = useTransform(scroll, [0.54, 0.64], [1, 0])
  const budOff = useTransform(scroll, (value) => (value > 0.64 ? 'hidden' : 'visible'))
  const bloom = useTransform(scroll, [0.56, 0.7], [0, 1])
  const bloomScale = useTransform(scroll, [0.54, 0.76], [0.25, 1])
  const bloomOff = useTransform(scroll, (value) => (value < 0.56 ? 'hidden' : 'visible'))
  const legend = useTransform(scroll, [0.7, 0.8], [0, 1])

  const at = <T,>(value: T) => (still ? undefined : value)

  return (
    <section ref={section} className={`${styles.hero} ${still ? styles.still : ''}`}>
      <div className={styles.stage}>
        <h1 className={styles.title}>
          <motion.span style={{ x: at(left) }}>Know</motion.span> <motion.span style={{ x: at(right) }}>weed</motion.span>
        </h1>

        <motion.div className={styles.bud} style={{ opacity: at(bud), visibility: at(budOff) }}>
          <NuggetStage className={styles.fill} zoom={zoom} />
        </motion.div>

        <motion.div className={styles.finder} style={{ opacity: at(finder), visibility: at(finderOff) }}>
          <p>Strains, terpenes and the medical studies behind them. Every claim links to its source.</p>
          <StrainSearch strains={strains} />
          <ul aria-label="Find strains by smell">
            {smells.map((smell) => (
              <li key={smell}>
                <Link href={`/strains?aroma=${encodeURIComponent(smell)}`}>{smell.charAt(0).toUpperCase() + smell.slice(1)}</Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div className={styles.frost} style={{ opacity: at(frost), y: at(frostY) }}>
          <h2>The smell is made in the frost</h2>
          <p>
            Each white dot is a gland called a trichome. It makes the terpenes and the cannabinoids.{' '}
            <Link href="/research/livingston-2020-trichomes">Livingston 2020</Link>
          </p>
        </motion.div>

        <motion.div className={styles.reveal} style={{ opacity: at(bloom), visibility: at(bloomOff) }}>
          <motion.div className={styles.bloom} style={{ scale: at(bloomScale) }}>
            <TerpeneStage className={styles.fill} seed={example.id} {...example.data} />
          </motion.div>
          <motion.div className={styles.read} style={{ opacity: at(legend) }}>
            <h2>Now you can see it</h2>
            <p>
              This is {example.name}, drawn from lab results. Each colour is a terpene, and more of it grows more and
              longer petals.
            </p>
            <ul>
              {example.legend.map(({ id, name, share }) => (
                <li key={id}>
                  <Link href={`/terpenes/${id}`}>
                    <i style={{ background: terpeneColor(id) }} />
                    {name} <b>{share}%</b>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className={styles.more} href={`/strains/${example.id}`}>
              Open {example.name}
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
