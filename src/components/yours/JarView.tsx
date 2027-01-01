'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { UNKNOWN_PINENE } from '@/lib/strainTerpenes'
import type { Paper } from '@/lib/types'
import Amounts from './Amounts'
import Bloom from './Bloom'
import type { BloomStage } from './bloomStage'
import type { JarTerpene, MapBloom } from './data'
import { drawnBloomSrc } from './drawnBloom'
import {
  cleanName,
  EMPTY_JAR,
  inUnit,
  type Jar,
  type LabStrain,
  nearest,
  profileOf,
  toAmount,
  type Unit,
  writeJar,
} from './jar'
import JarMap from './JarMap'
import Keep, { type JarPicture } from './Keep'
import LabelDoubt from './LabelDoubt'
import NearStrains from './NearStrains'
import PeopleFindings from './PeopleFindings'
import { UNLISTED, UNLISTED_NAME } from './profile'
import styles from './JarView.module.scss'

export interface JarViewProps {
  initial: Jar
  strains: LabStrain[]
  starters: string[]
  terpenes: JarTerpene[]
  map: { blooms: MapBloom[]; columns: number; rows: number }
  doubts: { figure: string; paper: Pick<Paper, 'id' | 'finding' | 'limitations' | 'authors' | 'year'> }[]
}

const PICTURE = 1200

/** A jar from a visitor's own label: entered here, kept in the address, compared in the browser. */
export default function JarView({ initial, strains, starters, terpenes, map, doubts }: JarViewProps) {
  const [jar, setJar] = useState(initial)
  const [focus, setFocus] = useState<string | null>(null)
  const [picture, setPicture] = useState<JarPicture | null>(null)
  const taken = useRef(false)
  const [stage, setStage] = useState<BloomStage | null | undefined>(undefined)
  const whole = useRef(true)

  const shares = useMemo(() => profileOf(jar), [jar])
  const near = useMemo(() => nearest(jar, strains), [jar, strains])
  const query = writeJar(jar)
  const nameOf = useCallback(
    (id: string) =>
      terpenes.find((terpene) => terpene.id === id)?.name ?? (id === UNLISTED ? UNLISTED_NAME : UNKNOWN_PINENE),
    [terpenes],
  )

  // The address follows with a short delay, because browsers limit how often it may change.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const timer = setTimeout(
      () => window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`),
      300,
    )
    return () => clearTimeout(timer)
  }, [query])

  // One picture of the finished bloom for the map and the poster, taken when the hands are still.
  const look = JSON.stringify(shares)
  useEffect(() => {
    if (stage === undefined) return
    let live = true
    const timer = setTimeout(
      async () => {
        const parts = JSON.parse(look) as typeof shares
        if (parts.length === 0) return setPicture(null)
        taken.current = true
        if (stage) return setPicture({ bloom: stage.picture(PICTURE), parts })
        const image = new Image()
        image.src = drawnBloomSrc(parts, PICTURE)
        await image.decode()
        const copy = document.createElement('canvas')
        copy.width = copy.height = PICTURE
        copy.getContext('2d')?.drawImage(image, 0, 0, PICTURE, PICTURE)
        if (live) setPicture({ bloom: copy, parts })
        // The first one waits for nobody.
      },
      taken.current ? 700 : 30,
    )
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [look, stage])

  /** `all` marks a change of every terpene at once. */
  const change = (next: Partial<Jar>, all = false) => {
    whole.current = all
    setJar((current) => ({ ...current, ...next }))
  }
  const setAmount = (id: string, value: number | null) => {
    whole.current = false
    setJar((current) => {
      const amounts = { ...current.amounts }
      if (value === null) delete amounts[id]
      else amounts[id] = value
      return { ...current, amounts }
    })
  }
  const startFrom = (id: string) => {
    const strain = strains.find((one) => one.id === id)!
    const percent: Jar = {
      ...EMPTY_JAR,
      amounts: Object.fromEntries([
        ...Object.entries(strain.percent).map(([terpene, value]) => [
          terpene,
          toAmount(value.toFixed(3), 'percent') ?? 0,
        ]),
        ...strain.zero.map((terpene) => [terpene, 0]),
      ]),
    }
    change({ amounts: inUnit(percent, jar.unit).amounts, total: null }, true)
  }

  const entered = Object.keys(jar.amounts).length
  const largest = Math.max(0, ...Object.values(jar.amounts))
  return (
    <div className={styles.page}>
      <section className={styles.make} aria-label="Make your bloom">
        <div className={styles.stage}>
          <Bloom
            name={jar.name.trim()}
            shares={shares}
            nameOf={nameOf}
            unit={jar.unit}
            amountOf={(id) => jar.amounts[id] ?? 0}
            reach={Math.max(largest, jar.unit === 'percent' ? 0.2 : 2)}
            focus={focus}
            onFocus={setFocus}
            onPull={(id, amount) => setAmount(id, toAmount(amount.toFixed(jar.unit === 'percent' ? 2 : 1), jar.unit))}
            ripple={() => whole.current}
            onStage={setStage}
          />
        </div>
        <Amounts
          jar={jar}
          terpenes={terpenes}
          nameOf={nameOf}
          starters={starters.flatMap((id) => strains.find((strain) => strain.id === id) ?? [])}
          strains={strains}
          onName={(name) => change({ name: cleanName(name) })}
          onUnit={(unit: Unit) => setJar((current) => inUnit(current, unit))}
          onAmount={setAmount}
          onTotal={(total) => change({ total })}
          onReplace={(amounts, unit, total) => change({ amounts, unit: unit ?? jar.unit, total }, true)}
          onStart={startFrom}
          onFocus={setFocus}
        />
      </section>

      {shares.length > 0 && (
        <>
          <NearStrains
            near={near}
            listed={shares.find(({ id }) => id === UNLISTED) ? 1 - shares.at(-1)!.share : 1}
            entered={entered}
            total={strains.length}
            nameOf={nameOf}
          />
          {near.length > 0 && <JarMap near={near} map={map} picture={picture?.bloom ?? null} name={jar.name.trim()} />}
          <PeopleFindings shares={shares} terpenes={terpenes} nameOf={nameOf} />
        </>
      )}
      <LabelDoubt doubts={doubts} />
      <Keep jar={jar} empty={shares.length === 0} query={query} picture={picture} nameOf={nameOf} />
    </div>
  )
}
