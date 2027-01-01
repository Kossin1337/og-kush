'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { shortName, splitStory } from '@/lib/genealogy'
import type { MapPoint } from '@/lib/spread'
import { terpeneColor } from '@/lib/terpeneColors'
import { splitSteps, yearSteps } from '@/lib/years'
import AtlasMap, { fitsYears } from './AtlasMap'
import Bloom from './Bloom'
import Checked from './Checked'
import { CONFIDENCE_LABEL } from './confidence'
import HistoryNav from './HistoryNav'
import Meaning from './Meaning'
import { placesOf, splitPin, type Place } from './places'
import type { SlimLineage, StrainDetail } from './slim'
import Sources from './Sources'
import styles from './StrainMap.module.scss'
import StrainPicker from './StrainPicker'
import { useDetail } from './useDetail'
import { strainHref } from './strainHref'
import { useSize } from './useSize'
import { useStill } from './useStill'
import { useStrain } from './useStrain'
import Years from './Years'
import { useYears } from './useYears'

interface Props {
  lineage: SlimLineage
  /** Story and sources of the strain in the address. */
  firstDetail: StrainDetail
  points: MapPoint[]
  /** The page heading. */
  children: ReactNode
}

export default function StrainMap({ lineage, firstDetail, points, children }: Props) {
  const ids = useMemo(() => lineage.nodes.map(({ id }) => id), [lineage])
  const [selectedId, select, named] = useStrain(ids)
  const still = useStill()
  /** The strain that is being left. The address follows a moment later, and then this is done with. */
  const [leftAt, setLeftAt] = useState<string | null>(null)
  if (!named && leftAt !== null) setLeftAt(null)
  // Someone who goes back at once wants the strain again, even if the address was never done changing.
  useEffect(() => {
    const again = () => setLeftAt(null)
    window.addEventListener('popstate', again)
    return () => window.removeEventListener('popstate', again)
  }, [])
  /** The map shows the years until a strain is opened. */
  const inYears = !named || leftAt === selectedId
  const [finding, setFinding] = useState(false)
  const places = useMemo(() => placesOf(points, lineage.nodes), [points, lineage])
  /** A place where many strains began, opened so that each of them can be told apart. */
  const [place, setPlace] = useState<Place | null>(null)
  /** On a small window the list of the place opens from a button. */
  const [listed, setListed] = useState(false)
  const [marked, setMarked] = useState<string | null>(null)
  const { dated, allowed, offMap } = useMemo(() => {
    const located = new Set(points.map(({ id }) => id))
    return {
      dated: yearSteps(lineage.nodes.filter(({ id }) => located.has(id))),
      allowed: new Set(lineage.nodes.map(({ id }) => id)),
      offMap: lineage.nodes.filter(({ id }) => !located.has(id)),
    }
  }, [lineage, points])
  const atlas = useRef<HTMLDivElement>(null)
  const size = useSize(atlas)
  const steps = useMemo(() => (size ? splitSteps(dated, new Map(points.map((point) => [point.id, point])), fitsYears(size)) : dated), [dated, points, size])
  const detail = useDetail(selectedId, firstDetail)
  const years = useYears(steps)

  /** Out of the open strain, and out of the address, so that a reload shows what is on the screen. */
  const leave = () => {
    if (inYears) return
    setLeftAt(selectedId)
    select(null)
  }
  const play = () => {
    setPlace(null)
    leave()
    if (still) years.go()
    else years.restart()
  }
  /** From a strain back to the whole map. */
  const close = () => {
    leave()
    years.go()
  }
  const choose = (id: string) => {
    setLeftAt(null)
    setFinding(false)
    setMarked(null)
    if (!place?.ids.includes(id)) setPlace(null)
    years.pause()
    if (inYears || id !== selectedId) select(id)
  }
  /** Moving the time line also leads out of a strain. */
  const line = { ...years, go: (to?: number) => (leave(), setPlace(null), years.go(to)) }
  const openPlace = (next: Place | null) => {
    leave()
    setPlace(next)
    setListed(false)
    setMarked(null)
    years.go()
  }
  const inPlace = inYears ? place : null

  const finder = useRef<HTMLButtonElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  /** The field has to be there and get the focus within the tap, or a phone does not open its keyboard. */
  const find = () => {
    flushSync(() => setFinding(!finding))
    if (!finding) picker.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus()
  }
  /** Escape goes one step back, wherever the focus is. */
  const onEscape = (target: EventTarget | null) => {
    if (finding) {
      setFinding(false)
      finder.current?.focus()
    } else if (target instanceof Element && target.matches('input:not([type="range"]), select, textarea')) return
    else if (!inYears) close()
    else if (place) openPlace(null)
  }
  const escape = useRef(onEscape)
  useEffect(() => {
    escape.current = onEscape
  })
  useEffect(() => {
    // What lies over the map closes first: the site's menu, its search, the age check.
    let covered = false
    const before = () => {
      covered = document.querySelector('dialog[open], header [aria-expanded="true"]') !== null
    }
    const after = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !covered) escape.current(event.target)
    }
    window.addEventListener('keydown', before, { capture: true })
    window.addEventListener('keydown', after)
    return () => {
      window.removeEventListener('keydown', before, { capture: true })
      window.removeEventListener('keydown', after)
    }
  }, [])

  const selected = lineage.nodes.find(({ id }) => id === selectedId)
  if (!selected) return null

  const home = splitPin(selected.place ?? '')
  const [opening, rest] = typeof detail === 'string' ? ['', ''] : splitStory(detail.story ?? '')

  return (
    <>
      <div ref={atlas} className={styles.atlas} data-night="">
        <div className={styles.top} data-finding={finding || undefined}>
          <HistoryNav current="/history/map" strain={inYears ? undefined : selectedId} />
          {children}
          <button ref={finder} type="button" className={styles.find} aria-expanded={finding} onClick={find} aria-label="Find a strain">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {finding ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M16 16l5 5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" />}
            </svg>
          </button>
          <div ref={picker} className={styles.picker}>
            <StrainPicker label="Find a strain" quiet page="map" nodes={lineage.nodes} value={inYears ? null : selectedId} onChange={choose} />
          </div>
        </div>
        <div className={styles.map}>
          <AtlasMap
            lineage={lineage}
            points={points}
            selectedId={selectedId}
            onSelect={choose}
            allowed={allowed}
            years={inYears ? { steps, step: years.step, live: years.live, onArrive: years.arrive } : null}
            places={places}
            place={place}
            onPlace={openPlace}
            onWorld={() => place && openPlace(null)}
            marked={marked}
          />
        </div>
        {!inYears && (
          <article className={styles.card} style={{ '--lead': terpeneColor(selected.lead ?? '') } as CSSProperties}>
            <button type="button" className={styles.close} onClick={close} aria-label="Close">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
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
                  <dd>{[home.place, selected.country].filter(Boolean).join(', ') || 'Not known, so it is not on the map'}</dd>
                  {home.pin && (
                    <>
                      <dt>Pin on the map</dt>
                      <dd>{home.pin}</dd>
                    </>
                  )}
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
                    <summary>Read the sources</summary>
                    <Sources sources={detail.sources} />
                  </details>
                )}
              </div>
            </div>
            <p className={styles.links}>
              <Link href={strainHref(selectedId, 'family')}>Its family</Link>
              {selected.lead && <Link href={`/strains/${selectedId}`}>Its terpenes</Link>}
            </p>
          </article>
        )}
        {inPlace && (
          <>
            <div className={styles.foot}>
              <button type="button" aria-expanded={listed} onClick={() => setListed(!listed)}>
                List of {inPlace.ids.length} strains
              </button>
              <button type="button" onClick={() => openPlace(null)}>
                Whole world
              </button>
            </div>
            <section className={`${styles.card} ${styles.list}`} aria-labelledby="place-title" data-listed={listed || undefined}>
              <button type="button" className={styles.close} onClick={() => (listed ? setListed(false) : openPlace(null))} aria-label="Close">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
              <header>
                <h2 id="place-title">{inPlace.name}</h2>
                <p>{inPlace.ids.length} strains</p>
              </header>
              <ul>
                {lineage.nodes
                  .filter(({ id }) => inPlace.ids.includes(id))
                  .sort((a, b) => shortName(a.name).localeCompare(shortName(b.name), 'en'))
                  .map((node) => (
                    <li key={node.id}>
                      <button type="button" onClick={() => choose(node.id)} onPointerEnter={() => setMarked(node.id)} onPointerLeave={() => setMarked(null)} onFocus={() => setMarked(node.id)} onBlur={() => setMarked(null)}>
                        <Bloom strain={node} width={64} />
                        <span>
                          <b>{shortName(node.name)}</b> {[node.place?.replace(/\s*\([^)]*\)/g, '').split(',')[0], node.era].filter(Boolean).join(', ')}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          </>
        )}
        <Years years={line} steps={steps} nameOf={(id) => shortName(lineage.nodes.find((node) => node.id === id)!.name)} away={!inYears || place !== null} onPlay={play} />
      </div>

      <section className={styles.below} aria-labelledby="reading-title">
        <h2 id="reading-title">How to read the map</h2>
        <ul className={styles.keys}>
          <li data-mark="light">A light is the home of a strain, and its bloom stands beside it. It opens in the earliest year its sources give (“by 2016” counts as 2016); strains whose beginning has no date come last.</li>
          <li data-mark="ancestor">A ring marks an ancestor of the strain you picked.</li>
          <li data-mark="line">A line runs from parent to offspring. Dashed means disputed, and faint that we have not opened a source for it yet.</li>
          <li data-mark="bare">A plain light has no bloom, because we have no terpene data for that strain.</li>
        </ul>
        <p>Where many strains began close together, press the name of the place to open it. To zoom, use the buttons, pinch, or hold Ctrl or Cmd while you scroll.</p>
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
