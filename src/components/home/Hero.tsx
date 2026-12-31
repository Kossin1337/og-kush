'use client'

import { motion, type MotionValue, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useRef, useSyncExternalStore } from 'react'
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

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
/** False on the server and while hydrating, so the first client render matches the HTML. */
const useStill = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )

/** The page opens on the whole bud. Scrolling moves into its frost, and one gland becomes a chart you can read. */
export default function Hero({ strains, smells, example }: HeroProps) {
  const section = useRef<HTMLElement>(null)
  const still = useStill()
  const { scrollYProgress: scroll } = useScroll({ target: section, offset: ['start start', 'end end'] })

  const zoom = useTransform(scroll, [0.04, 0.5], [0, 1])
  const left = useTransform(scroll, [0, 0.22], ['0vw', '-115vw'])
  const right = useTransform(scroll, [0, 0.22], ['0vw', '115vw'])
  const finder = useTransform(scroll, [0, 0.1], [1, 0])
  const finderOff = useTransform(scroll, (value) => (value > 0.1 ? 'hidden' : 'visible'))
  const frost = useTransform(scroll, [0.26, 0.36, 0.52, 0.58], [0, 1, 1, 0])
  const frostY = useTransform(scroll, [0.26, 0.36], [40, 0])
  const frostOff = useTransform(scroll, (value) => (value > 0.26 && value < 0.58 ? 'visible' : 'hidden'))
  const bud = useTransform(scroll, [0.54, 0.64], [1, 0])
  const budOff = useTransform(scroll, (value) => (value > 0.64 ? 'hidden' : 'visible'))
  const bloom = useTransform(scroll, [0.56, 0.7], [0, 1])
  const bloomScale = useTransform(scroll, [0.54, 0.76], [0.25, 1])
  const bloomOff = useTransform(scroll, (value) => (value < 0.56 ? 'hidden' : 'visible'))
  const legend = useTransform(scroll, [0.7, 0.8], [0, 1])

  // Without motion the three scenes simply follow each other, all visible.
  const at = <T extends string | number>(value: MotionValue<T>, resting: T) => (still ? resting : value)

  return (
    <section ref={section} className={`${styles.hero} ${still ? styles.still : ''}`}>
      <div className={styles.stage}>
        <h1 className={styles.title}>
          <motion.span style={{ x: at(left, '0vw') }}>Know</motion.span> <motion.span style={{ x: at(right, '0vw') }}>weed</motion.span>
        </h1>

        <motion.div className={styles.bud} style={{ opacity: at(bud, 1), visibility: at(budOff, 'visible') }}>
          <NuggetStage className={styles.fill} zoom={still ? undefined : zoom} />
        </motion.div>

        <motion.div className={styles.finder} style={{ opacity: at(finder, 1), visibility: at(finderOff, 'visible') }}>
          <p>Strains, terpenes and the medical studies behind them. Every claim links to its source.</p>
          <StrainSearch strains={strains} />
          <ul className={styles.smells} aria-label="Find strains by smell">
            {smells.map((smell) => (
              <li key={smell}>
                <Link href={`/strains?aroma=${encodeURIComponent(smell)}`}>{smell.charAt(0).toUpperCase() + smell.slice(1)}</Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div className={styles.frost} style={{ opacity: at(frost, 1), visibility: at(frostOff, 'visible'), y: at(frostY, 0) }}>
          <h2>The smell is made in the frost</h2>
          <p>
            Each white dot is a gland called a trichome. It makes the terpenes and the cannabinoids.{' '}
            <Link href="/research/livingston-2020-trichomes">Livingston 2020</Link>
          </p>
        </motion.div>

        <motion.div className={styles.reveal} style={{ opacity: at(bloom, 1), visibility: at(bloomOff, 'visible') }}>
          <motion.div className={styles.bloom} style={{ scale: at(bloomScale, 1) }}>
            <TerpeneStage className={styles.fill} seed={example.id} {...example.data} />
          </motion.div>
          <motion.div className={styles.read} style={{ opacity: at(legend, 1) }}>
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
