'use client'

import { motion, type MotionValue, useMotionTemplate, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ageCheck } from '@/lib/ageCheck'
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
  const passed = useSyncExternalStore(ageCheck.subscribe, ageCheck.passed, () => true)
  const { scrollYProgress: scroll } = useScroll({ target: section, offset: ['start start', 'end end'] })

  const zoom = useTransform(scroll, [0.04, 0.5, 0.72], [0, 0.94, 1])
  const left = useTransform(scroll, [0, 0.22], ['0vw', '-115vw'])
  const right = useTransform(scroll, [0, 0.22], ['0vw', '115vw'])
  const finder = useTransform(scroll, [0, 0.1], [1, 0])
  const finderOff = useTransform(scroll, (value) => (value > 0.1 ? 'hidden' : 'visible'))
  const frost = useTransform(scroll, [0.26, 0.36, 0.49, 0.54], [0, 1, 1, 0])
  const frostY = useTransform(scroll, [0.26, 0.36], [40, 0])
  const frostOff = useTransform(scroll, (value) => (value > 0.26 && value < 0.54 ? 'visible' : 'hidden'))
  const budOff = useTransform(scroll, (value) => (value > 0.78 ? 'hidden' : 'visible'))
  // Each 3D picture is only drawn while it can be seen. The bloom starts a little early, so it is there when the drop opens.
  const [hidden, setHidden] = useState({ bud: false, bloom: true })
  useMotionValueEvent(scroll, 'change', (value) => {
    const next = { bud: value > 0.78, bloom: value < 0.48 }
    if (next.bud !== hidden.bud || next.bloom !== hidden.bloom) setHidden(next)
  })
  // One drop of resin swells, holds for a moment, then the view falls into it. The world inside is the next scene.
  const drop = useTransform(scroll, [0.53, 0.6, 0.65, 0.77], [0, 17, 21, 80])
  const dropClip = useMotionTemplate`circle(${drop}vmax at 50% 50%)`
  const dropScale = useTransform(drop, (radius) => radius / 20)
  const glass = useTransform(scroll, [0.53, 0.55, 0.68, 0.76], [0, 1, 1, 0])
  // The bloom sits in the middle of the drop and moves to its own place on the page while the drop opens.
  const bloomBox = useRef<HTMLDivElement>(null)
  const middle = { x: useMotionValue(0), y: useMotionValue(0) }
  const settle = useTransform(scroll, [0.66, 0.8], [1, 0], { ease: (t) => t * t * (3 - 2 * t) })
  const bloomX = useTransform(() => settle.get() * middle.x.get())
  const bloomY = useTransform(() => settle.get() * middle.y.get())
  const bloomScale = useTransform(scroll, [0.53, 0.6, 0.65, 0.8], [0.05, 0.4, 0.46, 1])
  const bloomOff = useTransform(scroll, (value) => (value < 0.53 ? 'hidden' : 'visible'))
  const legend = useTransform(scroll, [0.76, 0.84], [0, 1])

  const { x: middleX, y: middleY } = middle
  useEffect(() => {
    const box = bloomBox.current
    const stage = box?.parentElement
    if (!box || !stage) return
    const observer = new ResizeObserver(() => {
      middleX.set(stage.clientWidth / 2 - box.offsetLeft - box.offsetWidth / 2)
      middleY.set(stage.clientHeight / 2 - box.offsetTop - box.offsetHeight / 2)
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [middleX, middleY])

  // Without motion the three scenes simply follow each other, all visible.
  const at = <T extends string | number>(value: MotionValue<T>, resting: T) => (still ? resting : value)

  return (
    <section ref={section} className={`${styles.hero} ${still ? styles.still : ''}`}>
      <div className={styles.stage}>
        <h1 className={`${styles.title} ${passed ? '' : styles.waiting}`}>
          <motion.span style={{ x: at(left, '0vw') }}><b>Know</b></motion.span> <motion.span style={{ x: at(right, '0vw') }}><b>weed</b></motion.span>
        </h1>

        <motion.div className={styles.bud} style={{ visibility: at(budOff, 'visible') }}>
          <NuggetStage className={styles.fill} zoom={still ? undefined : zoom} hidden={!still && hidden.bud} />
        </motion.div>

        <motion.div className={styles.finder} style={{ opacity: at(finder, 1), visibility: at(finderOff, 'visible') }}>
          <p>
            Strains, terpenes and the medical studies behind them. <span>Every claim names its source and says how well we checked it.</span>
          </p>
          <StrainSearch strains={strains} />
          <ul className={styles.smells} aria-label="Find strains by smell">
            {smells.map((smell) => (
              <li key={smell}>
                <Link href={`/strains?aroma=${encodeURIComponent(smell)}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img src={`/smells/${smell}.webp`} alt="" width={200} height={200} />
                  {smell.charAt(0).toUpperCase() + smell.slice(1)}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div className={styles.frost} style={{ opacity: at(frost, 1), visibility: at(frostOff, 'visible'), y: at(frostY, 0) }}>
          <h2>It happens in the frost</h2>
          <p>
            Each white dot is a gland called a trichome. It makes the cannabinoids, and the terpenes that are part of the smell.{' '}
            <Link href="/research/livingston-2020-trichomes">Livingston 2020</Link>
          </p>
        </motion.div>

        <motion.div className={styles.reveal} style={{ clipPath: at(dropClip, 'none'), visibility: at(bloomOff, 'visible') }}>
          <motion.div ref={bloomBox} className={styles.bloom} style={{ scale: at(bloomScale, 1), x: at(bloomX, 0), y: at(bloomY, 0) }}>
            <TerpeneStage className={styles.fill} seed={example.id} hidden={!still && hidden.bloom} {...example.data} />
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
            </Link>{' '}
            <Link className={styles.also} href="/mix">
              Mix your own
            </Link>
          </motion.div>
        </motion.div>
        {!still && <motion.div aria-hidden="true" className={styles.glass} style={{ scale: dropScale, opacity: glass }} />}
      </div>
    </section>
  )
}
