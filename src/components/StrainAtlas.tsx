'use client'

import Link from 'next/link'
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import type { TimelineEra } from '@/lib/eras'
import { shortName, type GraphLayout } from '@/lib/genealogy'
import type { MapPoint } from '@/lib/spread'
import { terpeneColor } from '@/lib/terpeneColors'
import AtlasMap from './history/AtlasMap'
import Bloom from './history/Bloom'
import Combine from './history/Combine'
import { CONFIDENCE_LABEL } from './history/confidence'
import FamilyGraph from './history/FamilyGraph'
import FamilyView from './history/FamilyView'
import Journey from './history/Journey'
import PathFinder from './history/PathFinder'
import type { SlimLineage, SlimProfile, StrainDetail } from './history/slim'
import StrainPicker from './history/StrainPicker'
import TextTree from './history/TextTree'
import { useDetail } from './history/useDetail'
import { showSection, strainHref, useStrain } from './history/useStrain'
import SourceList from './SourceList'
import styles from './StrainAtlas.module.scss'

interface Props {
  lineage: SlimLineage
  /** Story and sources of the strain in the address. */
  firstDetail: StrainDetail
  eras: TimelineEra[]
  layout: GraphLayout
  points: MapPoint[]
  places: MapPoint[]
  /** Measured terpenes, by strain id. */
  profiles: Record<string, SlimProfile>
  terpeneNames: Record<string, string>
  children: ReactNode
}

const UNDATED = 'undated'

export default function StrainAtlas({ lineage, firstDetail, eras, layout, points, places, profiles, terpeneNames, children }: Props) {
  const ids = useMemo(() => lineage.nodes.map(({ id }) => id), [lineage])
  const [selectedId, select] = useStrain(ids)
  const [filter, setFilter] = useState<string | null>(null)
  const [path, setPath] = useState<Set<string> | null>(null)
  const located = useMemo(() => new Set(points.map(({ id }) => id)), [points])

  const detail = useDetail(selectedId, firstDetail)

  const inFilter = (by: string | null) =>
    lineage.nodes.filter(({ eras: own }) => by === null || (by === UNDATED ? own.length === 0 : own.includes(by)))
  const allowed = new Set(inFilter(filter).map(({ id }) => id))
  const offMap = lineage.nodes.filter(({ id }) => allowed.has(id) && !located.has(id))

  const choose = (id: string) => {
    setPath(null)
    if (id !== selectedId) select(id)
  }

  const selected = lineage.nodes.find(({ id }) => id === selectedId)
  if (!selected) return <p>No lineage data yet.</p>

  const filters = [
    { id: null, name: 'All eras' },
    ...eras.map(({ id, name }) => ({ id, name })),
    { id: UNDATED, name: 'No known date' },
  ].map((item) => ({ ...item, count: inFilter(item.id).length }))

  return (
    <>
      <Journey eras={eras} lineage={lineage} points={points} places={places} onSelect={choose}>
        {children}
      </Journey>

      <section id="atlas" className={styles.atlas} aria-labelledby="atlas-title">
        <div className={styles.head}>
          <h2 id="atlas-title">Every strain on the map</h2>
          <StrainPicker label="Find a strain" nodes={lineage.nodes} value={selectedId} onChange={choose} />
        </div>
        <fieldset className={styles.filters}>
          <legend>Show strains named in an era, or dated to it</legend>
          <div>
            {filters
              .filter(({ count }) => count > 0)
              .map(({ id, name, count }) => (
                <label key={name}>
                  <input type="radio" name="era" checked={filter === id} onChange={() => setFilter(id)} />
                  <span>
                    {name} <b>{count}</b>
                  </span>
                </label>
              ))}
          </div>
        </fieldset>
        <div className={styles.split}>
          <div className={styles.map}>
            <AtlasMap lineage={lineage} points={points} selectedId={selectedId} onSelect={choose} allowed={allowed} />
          </div>
          <article className={styles.detail} aria-live="polite" style={{ '--lead': terpeneColor(selected.lead ?? '') } as CSSProperties}>
            {selected.lead && (
              <div className={styles.art}>
                <Bloom key={selectedId} strain={selected} width="full" />
              </div>
            )}
            <div className={styles.facts}>
              <h3>{selected.name}</h3>
              <dl>
                <dt>Place</dt>
                <dd>{[selected.place, selected.country].filter(Boolean).join(', ') || 'Unknown, so it has no pin'}</dd>
                <dt>Date</dt>
                <dd>{selected.era ?? 'Unknown'}</dd>
                {typeof detail !== 'string' && detail.breeder && (
                  <>
                    <dt>Credited to</dt>
                    <dd>{detail.breeder}</dd>
                  </>
                )}
                <dt>Origin story</dt>
                <dd>{CONFIDENCE_LABEL[selected.confidence]}</dd>
              </dl>
              {typeof detail !== 'string' && detail.story && <p>{detail.story}</p>}
              {detail === 'loading' && <p>Loading its story and sources</p>}
              {detail === 'failed' && (
                <p>
                  Its story and sources could not be loaded. <a href={strainHref(selectedId)}>Reload the page to try again</a>
                </p>
              )}
              <p className={styles.links}>
                <a
                  href="#family"
                  onClick={(event) => {
                    event.preventDefault()
                    showSection('family')
                  }}
                >
                  Its family
                </a>
                {selected.lead && <Link href={`/strains/${selectedId}`}>Its terpenes</Link>}
              </p>
              {typeof detail !== 'string' && detail.sources.length > 0 && (
                <details>
                  <summary>
                    {detail.sources.length} {detail.sources.length === 1 ? 'source' : 'sources'}
                  </summary>
                  <SourceList sources={detail.sources} />
                </details>
              )}
            </div>
          </article>
        </div>
        <div className={styles.below}>
          <p>
            {selected.lead ? 'The largest bloom' : 'The orange pin'} is {shortName(selected.name)}, and pins with a green ring are its
            ancestors. Lines run from parent to
            offspring; dashed lines are disputed. A number is a group of strains: open it to see them. Hold Ctrl or Cmd while
            scrolling to zoom.
          </p>
          {offMap.length > 0 && (
            <details>
              <summary>
                {offMap.length} {offMap.length === 1 ? 'strain has' : 'strains have'} no place that a source supports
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
        </div>
      </section>

      <section id="family" className={styles.family} aria-labelledby="family-title">
        <div className={styles.head}>
          <div>
            <h2 id="family-title">Every cross in one tree</h2>
            <p>
              Pick a bloom to move through the family. Much of this history was passed on by word of mouth, so each link says
              how well it is supported.
            </p>
          </div>
          <StrainPicker label="Find a strain" nodes={lineage.nodes} value={selectedId} onChange={choose} />
        </div>
        <FamilyView lineage={lineage} selected={selected} detail={detail} onSelect={choose} />
        <div id="family-tree" className={styles.tree}>
          <h3>
            {shortName(selected.name)} among all {lineage.nodes.length} strains
          </h3>
          <ul className={styles.legend}>
            <li data-mark="ancestor">Ancestors</li>
            <li data-mark="descendant">Descendants</li>
            <li data-line="documented">Documented: the breeder’s own listing or interview</li>
            <li data-line="widely-reported">Widely reported</li>
            <li data-line="disputed">Disputed</li>
            <li data-mark="landrace">Landrace</li>
            <li data-mark="hollow">Hollow mark: origin story disputed</li>
          </ul>
          <FamilyGraph lineage={lineage} layout={layout} selectedId={selectedId} onSelect={choose} path={path} />
        </div>
      </section>

      <Combine lineage={lineage} selectedId={selectedId} profiles={profiles} terpeneNames={terpeneNames} />
      <PathFinder lineage={lineage} selectedId={selectedId} onSelect={choose} onShow={setPath} />
      <TextTree lineage={lineage} />
    </>
  )
}
