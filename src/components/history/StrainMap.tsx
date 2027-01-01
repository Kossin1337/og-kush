'use client'

import Link from 'next/link'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import SourceList from '@/components/SourceList'
import { shortName, splitStory } from '@/lib/genealogy'
import type { MapPoint } from '@/lib/spread'
import { terpeneColor } from '@/lib/terpeneColors'
import { yearSteps } from '@/lib/years'
import AtlasMap from './AtlasMap'
import Bloom from './Bloom'
import Checked from './Checked'
import { CONFIDENCE_LABEL } from './confidence'
import HistoryNav from './HistoryNav'
import Meaning from './Meaning'
import type { SlimLineage, StrainDetail } from './slim'
import styles from './StrainMap.module.scss'
import StrainPicker from './StrainPicker'
import { useDetail } from './useDetail'
import { strainHref } from './strainHref'
import { useStill } from './useStill'
import { useStrain } from './useStrain'
import Years from './Years'
import { useYears } from './useYears'

interface Props {
  lineage: SlimLineage
  /** Story and sources of the strain in the address. */
  firstDetail: StrainDetail
  eras: { id: string; name: string }[]
  points: MapPoint[]
  /** The page heading. */
  children: ReactNode
}

const UNDATED = 'undated'

export default function StrainMap({ lineage, firstDetail, eras, points, children }: Props) {
  const ids = useMemo(() => lineage.nodes.map(({ id }) => id), [lineage])
  const [selectedId, select, named] = useStrain(ids)
  const still = useStill()
  /** The strain that was open when the years were started. Opening another one ends them, also with the back button. */
  const [leftAt, setLeftAt] = useState<string | null>(null)
  /** The map shows the years until a strain is opened. */
  const inYears = !named || leftAt === selectedId
  const [filter, setFilter] = useState<string | null>(null)
  /** Only these have a pin, so only these are counted. */
  const located = useMemo(() => new Set(points.map(({ id }) => id)), [points])
  const detail = useDetail(selectedId, firstDetail)

  const inFilter = useCallback(
    (by: string | null) => lineage.nodes.filter(({ eras: own }) => by === null || (by === UNDATED ? own.length === 0 : own.includes(by))),
    [lineage],
  )
  const { allowed, steps } = useMemo(() => {
    const members = inFilter(filter)
    return { allowed: new Set(members.map(({ id }) => id)), steps: yearSteps(members.filter(({ id }) => located.has(id))) }
  }, [inFilter, filter, located])
  const years = useYears(steps)

  const play = (era: string | null) => {
    setFilter(era)
    setLeftAt(selectedId)
    if (still) years.go()
    else years.restart()
  }
  // Once, when the map is first seen and nobody has touched it.
  const map = useRef<HTMLDivElement>(null)
  const begin = useEffectEvent(() => {
    if (inYears && !still && !years.live) years.restart()
  })
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        begin()
      },
      { threshold: 0.5 },
    )
    if (map.current) observer.observe(map.current)
    return () => observer.disconnect()
  }, [])
  const offMap = lineage.nodes.filter(({ id }) => allowed.has(id) && !located.has(id))
  const choose = (id: string) => {
    setLeftAt(null)
    years.pause()
    if (!named || id !== selectedId) select(id)
  }

  const selected = lineage.nodes.find(({ id }) => id === selectedId)
  if (!selected) return null

  const filters = [
    { id: null, name: 'All eras' },
    ...eras,
    { id: UNDATED, name: 'No known date' },
  ].map((item) => ({ ...item, count: inFilter(item.id).filter(({ id }) => located.has(id)).length }))
  const [opening, rest] = typeof detail === 'string' ? ['', ''] : splitStory(detail.story ?? '')

  return (
    <>
      <div className={styles.atlas} data-night="">
        <HistoryNav current="/history/map" strain={selectedId} />
        <div className={styles.head}>
          {children}
          <StrainPicker label="Find a strain" page="map" nodes={lineage.nodes} value={inYears ? null : selectedId} onChange={choose} />
        </div>
        <fieldset className={styles.filters}>
          <legend>Show one era</legend>
          <div>
            {filters
              .filter(({ count }) => count > 0)
              .map(({ id, name, count }) => (
                <label key={name}>
                  <input type="radio" name="era" checked={filter === id} onChange={() => play(id)} />
                  <span>
                    {name} <b>{count}</b>
                  </span>
                </label>
              ))}
          </div>
        </fieldset>
        <div className={styles.split}>
          <div className={styles.map} ref={map} data-years={inYears || undefined}>
            <AtlasMap
              lineage={lineage}
              points={points}
              selectedId={selectedId}
              onSelect={choose}
              allowed={allowed}
              years={inYears ? { steps, step: years.step, live: years.live } : null}
            />
          </div>
          <div className={styles.years}>
            {inYears ? (
              <Years years={years} steps={steps} title={filters.find(({ id }) => id === filter)?.name ?? ''} nameOf={(id) => shortName(lineage.nodes.find((node) => node.id === id)!.name)} />
            ) : (
              <button type="button" onClick={() => play(filter)}>
                Play the years
              </button>
            )}
          </div>
          {!inYears && <article className={styles.card} style={{ '--lead': terpeneColor(selected.lead ?? '') } as CSSProperties}>
            <div className={styles.scroll} tabIndex={0} role="group" aria-label={`About ${shortName(selected.name)}`}>
              {selected.lead && (
                <div className={styles.art}>
                  <Bloom key={selectedId} strain={selected} width="full" />
                </div>
              )}
              <div className={styles.facts} aria-live="polite">
                <h2>{selected.name}</h2>
                {detail === 'loading' && <p>Loading its story and sources</p>}
                {detail === 'failed' && (
                  <p>
                    Its story and sources could not be loaded. <a href={strainHref(selectedId)}>Reload the page to try again</a>
                  </p>
                )}
                {opening && <p>{opening}</p>}
                {rest && (
                  <details key={selectedId}>
                    <summary>More of its story</summary>
                    <p>{rest}</p>
                  </details>
                )}
                <dl>
                  <dt>Place</dt>
                  <dd>{[selected.place, selected.country].filter(Boolean).join(', ') || 'Not known, so it is not on the map'}</dd>
                  <dt>Date</dt>
                  <dd>{selected.era ?? 'Unknown'}</dd>
                  {typeof detail !== 'string' && detail.breeder && (
                    <>
                      <dt>Credited to</dt>
                      <dd>{detail.breeder}</dd>
                    </>
                  )}
                  <dt>Origin story</dt>
                  <dd>
                    {CONFIDENCE_LABEL[selected.confidence]}{' '}
                    {typeof detail !== 'string' && <Checked sources={detail.sources} />}
                  </dd>
                </dl>
                {typeof detail !== 'string' && detail.sources.length > 0 && (
                  <details key={`${selectedId}-sources`}>
                    <summary>
                      {detail.sources.length} {detail.sources.length === 1 ? 'source' : 'sources'}
                    </summary>
                    <SourceList sources={detail.sources} />
                  </details>
                )}
              </div>
            </div>
            <p className={styles.links}>
              <Link href={strainHref(selectedId, 'family')}>Its family</Link>
              {selected.lead && <Link href={`/strains/${selectedId}`}>Its terpenes</Link>}
            </p>
          </article>}
        </div>
      </div>

      <section className={styles.below} aria-labelledby="reading-title">
        <h2 id="reading-title">How to read the map</h2>
        <ul className={styles.keys}>
          <li data-mark="light">A light is the home of a strain, and its bloom stands beside it. It opens in the earliest year its sources give (“by 2016” counts as 2016); strains without a date come last.</li>
          <li data-mark="ancestor">A ring marks an ancestor of the strain you picked.</li>
          <li data-mark="line">A line runs from parent to offspring. Dashed means disputed.</li>
          <li data-mark="bare">A plain light has no bloom, because we have no terpene data for that strain.</li>
        </ul>
        <p>To zoom, use the buttons, pinch, or hold Ctrl or Cmd while you scroll.</p>
        <Meaning />
        {offMap.length > 0 && (
          <details id="not-on-the-map" className={styles.off}>
            <summary>
              {offMap.length} {offMap.length === 1 ? 'strain is' : 'strains are'} not on the map, because we could not find out where {offMap.length === 1 ? 'it' : 'they'} began
            </summary>
            <ul>
              {offMap.map(({ id, name }) => (
                <li key={id}>
                  <button type="button" aria-pressed={id === selectedId} onClick={() => choose(id)}>
                    {shortName(name)}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </>
  )
}
