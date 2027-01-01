'use client'

import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import Link from 'next/link'
import { ageCheck } from '@/lib/ageCheck'
import { type Galaxy, strainTowards, upright } from '@/lib/galaxy'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { terpeneField } from '../strains/field'
import { createEngine, type Engine, type Insets, type Taken } from './engine'
import FindStrain from './FindStrain'
import styles from './GalaxyView.module.scss'
import GalaxyStill from './GalaxyStill'
import Panel from './Panel'
import Tray from './Tray'

const MAX_COMPARE = 3
const CHIPS = [0, 1, 2, 3, 4]
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
}

/** `waiting` until the picture runs, `open` once the blooms fly out, `plain` when the browser cannot draw it. */
type Phase = 'waiting' | 'open' | 'plain'

const never = () => () => {}

const TALL = '(max-aspect-ratio: 4/5)'
const isTall = () => window.matchMedia(TALL).matches
const watchShape = (onChange: () => void) => {
  const query = window.matchMedia(TALL)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** The words themselves. A paragraph is often wider than what it says. */
const wordsOf = (element: Element): Range => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range
}

const inWords = ({ kind, terpenes }: Galaxy['strains'][number]) => {
  const listed = terpenes.slice(0, 3).map(({ name, share }, index) => {
    const label = index || kind === 'ranking' ? name.toLowerCase() : name
    return share === null ? label : `${label} ${percentText(share)}`
  })
  return `${kind === 'ranking' ? 'Order only: ' : ''}${listed.join(', ')}`
}

/** The space and its controls. `children` is the list of all strains, which is the page when there is no picture. */
export default function GalaxyView({ galaxy: wide, children }: { galaxy: Galaxy; children: ReactNode }) {
  const tall = useSyncExternalStore(watchShape, isTall, () => false)
  const galaxy = useMemo(() => (tall ? upright(wide) : wide), [tall, wide])
  const { strains, regions } = galaxy
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const legend = useRef<HTMLUListElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const listButton = useRef<HTMLButtonElement>(null)
  const tray = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const chips = useRef<(HTMLDivElement | null)[]>([])
  const engine = useRef<Engine | null>(null)
  const latest = useRef<number | null>(null)

  const scripted = useSyncExternalStore(
    never,
    () => true,
    () => false,
  )
  const [phase, setPhase] = useState<Phase>('waiting')
  const [pointed, setPointed] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [region, setRegion] = useState<number | null>(null)
  const [away, setAway] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [picked, setPicked] = useState<number[]>([])

  useEffect(() => {
    // The first render does not know the shape of the screen yet.
    if (!scripted || !host.current || !tag.current) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const insets = (): Insets => {
      const box = stage.current!.getBoundingClientRect()
      const sheet = panel.current?.getBoundingClientRect()
      // The panel slides in, so its size counts and not where it is now.
      if (sheet) {
        return sheet.width > box.width * 0.7
          ? { top: tray.current ? 128 : 64, right: 0, bottom: sheet.height, left: 0 }
          : { top: 88, right: sheet.width + 24, bottom: 96, left: 0 }
      }
      // Offsets leave out the slide the controls come in with.
      const bottom = box.height - legend.current!.offsetTop + 8
      const { offsetTop, offsetHeight, offsetLeft, offsetWidth } = head.current!
      return box.width >= 1088
        ? { top: 84, right: 24, bottom, left: offsetLeft + offsetWidth * (box.width < 1320 ? 0.95 : 0.55) }
        : box.width > box.height * 1.3
          ? { top: 64, right: 18, bottom, left: Math.max(...[...head.current!.children].map((words) => wordsOf(words).getBoundingClientRect().right)) - box.left - 24 }
          : { top: offsetTop + offsetHeight + 8, right: 18, bottom, left: 18 }
    }
    const taken = (): Taken[] => {
      const box = stage.current!.getBoundingClientRect()
      const home = !root.current!.matches('[data-away], [data-open]')
      const controls = [
        ...legend.current!.querySelectorAll('button'),
        ...root.current!.querySelectorAll('[data-galaxy-control] > :not([data-off])'),
        ...(home ? [...head.current!.children].map(wordsOf) : []),
      ]
      // The first one is the menu of the site, over the whole width.
      return [{ left: 0, top: 0, right: box.width, bottom: 64 }].concat(
        controls.map((control) => {
          const { left, top, right, bottom } = control.getBoundingClientRect()
          return { left: left - box.left, top: top - box.top, right: right - box.left, bottom: bottom - box.top }
        }),
      )
    }
    const made = createEngine({
      host: host.current,
      galaxy,
      tag: tag.current,
      chips: chips.current,
      still: motion.matches,
      insets,
      taken,
      onPoint: setPointed,
      onSelect: setSelected,
      onRegion: (index) => setRegion((current) => (current === index ? null : index)),
      onOpen: () => setPhase('open'),
      onAway: setAway,
      onFail: () => setPhase('plain'),
    })
    engine.current = made
    made?.select(latest.current)
    if (!made) {
      setPhase('plain')
      return
    }
    const begin = () => {
      if (!ageCheck.passed()) return
      made.start()
      const wanted = new URLSearchParams(window.location.search).get('s')
      const index = strains.findIndex(({ id }) => id === wanted)
      if (index >= 0) setSelected(index)
    }
    begin()
    const unsubscribe = ageCheck.subscribe(begin)
    return () => {
      unsubscribe()
      made.dispose()
      engine.current = null
      setPointed(null)
    }
  }, [scripted, galaxy, strains])

  useEffect(() => {
    latest.current = selected
    engine.current?.select(selected)
    if (selected !== null) panel.current?.querySelector('h2')?.focus({ preventScroll: true })
  }, [selected])
  useEffect(() => engine.current?.filter(region), [region])
  // The tray takes some of the room on a phone.
  const comparing = picked.length > 0
  useEffect(() => engine.current?.resize(), [comparing])
  // Names on the picture keep clear of the controls, which come, go and slide in.
  useEffect(() => {
    engine.current?.refresh()
    const later = setTimeout(() => engine.current?.refresh(), 1000)
    return () => clearTimeout(later)
  }, [away, region, phase, selected])

  // The address names the open strain. The first render leaves it alone, because it may still have to be read.
  const named = useRef(false)
  useEffect(() => {
    if (selected === null && !named.current) return
    named.current = true
    const query = selected === null ? '' : `?s=${strains[selected]!.id}`
    window.history.replaceState(null, '', `${window.location.pathname}${query}`)
  }, [selected, strains])

  const point = (index: number | null) => {
    setPointed(index)
    engine.current?.point(index)
  }
  const close = useCallback(() => {
    setSelected(null)
    stage.current?.focus({ preventScroll: true })
  }, [])
  const closeList = () => {
    setListOpen(false)
    requestAnimationFrame(() => listButton.current?.focus())
  }
  const open = (index: number) => {
    setSelected(index)
  }
  const toggle = (index: number) =>
    setPicked((current) =>
      current.includes(index) ? current.filter((other) => other !== index) : [...current, index].slice(0, MAX_COMPARE),
    )

  const onStageKey = (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
    const direction = ARROWS[event.key]
    const allowed = (index: number) => region === null || strains[index]!.region === region
    if (direction) {
      const from = pointed ?? selected
      const next = from === null ? nearestToMiddle(galaxy, region) : strainTowards(strains, from, direction, allowed)
      if (selected !== null) setSelected(null)
      if (next !== null) point(next)
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (pointed !== null) setSelected(pointed)
    } else if (event.key === '+' || event.key === '=') engine.current?.zoom(1.5)
    else if (event.key === '-') engine.current?.zoom(1 / 1.5)
    else if (event.key === '0') engine.current?.home()
    else return
    event.preventDefault()
  }

  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    if (listOpen) closeList()
    else if (selected !== null) close()
    else if (pointed !== null) point(null)
    else if (region !== null) setRegion(null)
  }

  const live = scripted && phase !== 'plain'
  const current = selected === null ? null : strains[selected]!
  const shown = pointed === null ? null : strains[pointed]!
  const around = (current ?? shown)?.near ?? []

  const picture = <GalaxyStill className={styles.picture} />

  return (
    <div
      ref={root}
      className={`${styles.root} ${live ? styles.live : ''}`}
      data-night=""
      data-phase={phase}
      data-open={current ? '' : undefined}
      data-away={away ? '' : undefined}
      data-list={listOpen ? '' : undefined}
      onKeyDown={onEscape}
    >
      <div
        ref={stage}
        data-galaxy-stage
        className={styles.stage}
        {...(live && {
          role: 'application',
          tabIndex: 0,
          'aria-label': `Map of ${strains.length} strains`,
          'aria-describedby': 'galaxy-keys',
        })}
        onKeyDown={onStageKey}
        onBlur={() => selected === null && point(null)}
      >
        <div ref={host} className={styles.host} />
        {phase === 'plain' && picture}
        {!scripted && <noscript>{picture}</noscript>}
        <div className={styles.scrim} />
        <div aria-hidden="true">
          {CHIPS.map((i) => {
            const entry = around[i]
            return (
              <div
                key={i}
                ref={(node) => {
                  chips.current[i] = node
                }}
                className={styles.chip}
                data-rough={entry?.score === null ? '' : undefined}
                hidden={!entry}
              >
                <b>{entry?.label}</b>
                {current && <span>{entry && strains[entry.index]!.name}</span>}
              </div>
            )
          })}
          <div ref={tag} className={styles.tag} data-on={shown && !current ? '' : undefined}>
            <strong>{shown?.name}</strong>
            <span>{shown && inWords(shown)}</span>
          </div>
        </div>
      </div>
      {live && (
        <p id="galaxy-keys" className={styles.unseen}>
          Arrow keys move from strain to strain. Enter opens one, Escape closes it. Plus and minus zoom, zero shows
          everything. The list button shows the same strains as text.
        </p>
      )}
      <p className={styles.unseen} aria-live="polite">
        {shown &&
          !current &&
          `${shown.name}. ${inWords(shown)}. Nearest: ${shown.near.map(({ index, label }) => `${strains[index]!.name}, ${label}`).join('; ')}.`}
      </p>

      <div ref={head} className={styles.head} data-galaxy-ui>
        <h1>Strain galaxy</h1>
        <p>
          The closer two strains stand, the more alike their terpenes are. That says nothing about effects or ancestry.
        </p>
        {live && (
          <p className={styles.hint}>
            <span>Drag to move, scroll to zoom.</span>
            <span>Drag to move, pinch to zoom, tap a bloom.</span>
          </p>
        )}
        <Link href="/strains/yours" className={styles.yours}>
          Add your own jar
        </Link>
      </div>

      <ul ref={legend} className={styles.legend} aria-label="Show one leading terpene">
        {regions.map(({ id, name, count }, index) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={region === index}
              style={region === index ? terpeneField(id) : undefined}
              onClick={() => setRegion(region === index ? null : index)}
            >
              <i style={{ background: region === index ? 'currentColor' : terpeneColor(id) }} />
              {name} <small>{count}</small>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.find} data-galaxy-control>
        <FindStrain strains={strains} onPick={open} />
      </div>

      <div className={styles.tools} data-galaxy-control>
        <button
          type="button"
          className={styles.all}
          data-on={away || region !== null ? '' : undefined}
          data-off={away || region !== null ? undefined : ''}
          onClick={() => {
            setRegion(null)
            engine.current?.home()
          }}
        >
          Show all
        </button>
        <button type="button" className={styles.round} aria-label="Zoom in" onClick={() => engine.current?.zoom(1.6)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 2v12M2 8h12" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.round}
          aria-label="Zoom out"
          onClick={() => engine.current?.zoom(1 / 1.6)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 8h12" />
          </svg>
        </button>
        <button
          ref={listButton}
          type="button"
          className={styles.listButton}
          aria-expanded={listOpen}
          aria-controls="galaxy-list"
          onClick={() => {
            setListOpen(true)
            requestAnimationFrame(() => list.current?.focus())
          }}
        >
          List
        </button>
      </div>

      {current && (
        <Panel
          key={current.id}
          ref={panel}
          strain={current}
          strains={strains}
          picked={picked.includes(selected!)}
          full={picked.length >= MAX_COMPARE}
          onPick={() => toggle(selected!)}
          onOpen={open}
          onClose={close}
        />
      )}
      <Tray ref={tray} strains={picked.map((index) => strains[index]!)} onClear={() => setPicked([])} />

      <div id="galaxy-list" ref={list} className={styles.list} tabIndex={-1}>
        <button type="button" className={styles.back} onClick={closeList}>
          Back to the galaxy
        </button>
        {children}
      </div>
    </div>
  )
}

/** Where the arrow keys start: the bloom closest to the middle of what is shown. */
function nearestToMiddle({ strains, regions }: Galaxy, region: number | null): number {
  const [x, y] = region === null ? [0, 0] : regions[region]!.centre
  const far = strains.map(({ position, region: of }) =>
    region === null || of === region ? Math.hypot(position[0] - x, position[1] - y) : Infinity,
  )
  return far.indexOf(Math.min(...far))
}
