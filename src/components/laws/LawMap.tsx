'use client'

import { type CSSProperties, type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { isState, type LawPlace, type LawStatus, lawHref, legalSince, MEDICAL, MEDICALS, type MedicalStatus, type SlimPlace, STATUS, STATUSES } from '@/lib/laws'
import { fit, type Size, type View } from '../history/camera'
import { useStill } from '../history/useStill'
import { useViewport } from '../history/useViewport'
import ZoomButtons from '../history/ZoomButtons'
import styles from './LawMap.module.scss'
import { createPainter, type Look, type Outline, type Painter, type Shapes, type SmallShapes } from './painter'
import PlaceFacts, { tidy } from './PlaceFacts'
import PlaceField from './PlaceField'

interface Props {
  places: SlimPlace[]
  checked: string
}

type Mode = 'adults' | 'patients' | 'years'
const MODES: { id: Mode; label: string }[] = [
  { id: 'adults', label: 'Adults' },
  { id: 'patients', label: 'Patients' },
  { id: 'years', label: 'Year by year' },
]

/** The land, without the empty far south. */
const WORLD = { x: 62, y: 8, width: 876, height: 424 }
const ASSUMED: Size = { width: 1440, height: 900 }
const LARGE = 1088
const PANEL = 448
const STEP = 1100
const QUIET = '#3a4d6e'
const MAX_ZOOM = 320
/** Closer than this the coast of an ordinary country shows its corners. Small ones have a finer coast. */
const CLOSE = 60
const CLOSEST = 260

const openArea = (size: Size, panel: boolean) => {
  const large = size.width >= LARGE
  const top = large ? 124 : 196
  const foot = large ? 104 : 132
  if (!panel) return { x: 0, y: top, width: size.width, height: size.height - top - foot }
  return large ? { x: 24, y: top, width: size.width - PANEL - 72, height: size.height - top - foot } : { x: 12, y: 150, width: size.width - 24, height: size.height * 0.44 - 150 }
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const get = <T,>(address: string): Promise<T> =>
  fetch(address).then((answer) => {
    if (!answer.ok) throw new Error(`${address}: ${answer.status}`)
    return answer.json() as Promise<T>
  })
let whole: Promise<Record<string, LawPlace>> | null = null
const loadWhole = () =>
  (whole ??= get<Record<string, LawPlace>>('/laws/places.json').catch((error: unknown) => {
    whole = null
    throw error
  }))

/** The law in every country, in colours. A place that is picked rises from the map, and its law opens beside it. */
export default function LawMap({ places, checked }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const painter = useRef<Painter | null>(null)
  const panel = useRef<HTMLElement>(null)
  const tools = useRef<HTMLDivElement>(null)
  /** Whether the open place added a step to the browser's history. */
  const stepped = useRef(false)
  const fromField = useRef(false)
  const still = useStill()
  const [outline, setOutline] = useState<Outline | null>(null)
  const [states, setStates] = useState<Shapes | null>(null)
  const [failed, setFailed] = useState(false)
  const [mode, setMode] = useState<Mode>('adults')
  const [only, setOnly] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [details, setDetails] = useState<Record<string, LawPlace> | null>(null)
  const [hinted, setHinted] = useState<'no' | 'now' | 'done'>('no')
  const [pointed, setPointed] = useState<{ id: string; x: number; y: number } | null>(null)
  const byId = useMemo(() => new Map(places.map((place) => [place.id, place])), [places])
  const countries = useMemo(() => places.filter(({ id }) => !isState(id)), [places])

  const years = useMemo(() => legalSince(places), [places])
  const [year, setYear] = useState(years.length - 1)
  const [playing, setPlaying] = useState(false)

  const home = (size: Size, id: string | null): View => {
    const area = openArea(size, id !== null)
    const box = id && ((id.startsWith('us-') ? states?.boxes?.[id] : outline?.boxes[id]) as [number, number, number, number] | undefined)
    if (box) {
      const inset = Math.min(area.width, area.height) * 0.14
      return fit({ x: box[0], y: box[1], width: box[2] - box[0], height: box[3] - box[1] }, { x: area.x + inset, y: area.y + inset, width: area.width - inset * 2, height: area.height - inset * 2 }, Math.max(box[2] - box[0], box[3] - box[1]) < 3 ? CLOSEST : CLOSE)
    }
    const view = fit(WORLD, { ...openArea(size, false), x: 16, width: size.width - 32 }, 6)
    // On a phone the whole world would be a strip: it opens on the Atlantic, and a finger brings the rest.
    const k = size.width < 768 ? Math.max(view.k, Math.min(1.25, (size.height * 0.5) / WORLD.height)) : view.k
    return k === view.k ? view : { k, x: size.width / 2 - 470 * k, y: area.y + area.height / 2 - (WORLD.y + WORLD.height * 0.46) * k }
  }
  const { box, size, view, zoomBy, showAll, touchAction, handlers } = useViewport<string | null>({
    content: WORLD,
    maxK: MAX_ZOOM,
    assumed: ASSUMED,
    scene: selected && (isState(selected) ? states : outline) ? selected : null,
    home,
    open: (current) => openArea(current, selected !== null),
    slack: 500,
    least: 0.9,
  })

  const names = useMemo(() => new Map(places.map(({ id, name }) => [id, name])), [places])
  useEffect(() => {
    let gone = false
    const load = async () => {
      const coarse = await get<Outline>('/laws/outline.json')
      if (gone || !canvas.current) return
      painter.current = createPainter(canvas.current, coarse, names, still)
      setOutline(coarse)
      const [world, us, small] = await Promise.all([get<Shapes>('/laws/world.json'), get<Shapes>('/laws/states.json'), get<SmallShapes>('/laws/small.json')])
      if (gone) return
      painter.current.refine(world, us, small)
      setStates(us)
    }
    load().catch(() => !gone && !painter.current && setFailed(true))
    return () => {
      gone = true
      painter.current?.stop()
      painter.current = null
    }
  }, [names, still])

  // The address keeps the picked place, so that it can be shared.
  useEffect(() => {
    const read = () => {
      const wanted = new URLSearchParams(window.location.search).get('place')
      stepped.current = false
      setSelected(wanted && byId.has(wanted) ? wanted : null)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [byId])

  const looks = useMemo(() => {
    const lit = new Set(years.slice(0, year + 1).flatMap(({ places: list }) => list.map(({ id }) => id)))
    return new Map(
      places.map(({ id, status, medical }): [string, Look] => {
        if (mode === 'years') return [id, { color: lit.has(id) ? STATUS.legal.color : QUIET, dim: false }]
        const key = mode === 'adults' ? status : medical
        return [id, { color: mode === 'adults' ? STATUS[status].color : MEDICAL[medical].color, dim: only !== null && only !== key }]
      }),
    )
  }, [places, mode, only, years, year])

  useEffect(() => painter.current?.look(looks, mode === 'years' ? null : 'uy'), [looks, mode, outline])
  useEffect(() => painter.current?.choose(selected), [selected, outline, states])
  useEffect(() => painter.current?.camera(view, size), [view, size, outline])
  useEffect(() => painter.current?.hover(pointed?.id ?? null), [pointed])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => (year >= years.length - 1 ? setPlaying(false) : setYear(year + 1)), STEP)
    return () => clearTimeout(timer)
  }, [playing, year, years])

  /** Opening a place is one step in the history, so that Back closes it. Going on to the next place is none. */
  const pick = (id: string | null) => {
    const back = !id && stepped.current
    setSelected(id)
    setPointed(null)
    if (back) {
      stepped.current = false
      return window.history.back()
    }
    const address = new URL(window.location.href)
    if (id) address.searchParams.set('place', id)
    else address.searchParams.delete('place')
    if (id && !selected) {
      stepped.current = true
      window.history.pushState(null, '', address)
    } else window.history.replaceState(window.history.state, '', address)
  }
  const close = () => {
    const inside = panel.current?.contains(document.activeElement)
    pick(null)
    if (inside && window.matchMedia('(pointer: fine)').matches) tools.current?.querySelector('input')?.focus({ preventScroll: true })
  }
  useEffect(() => {
    if (!selected) return
    panel.current?.scrollTo({ top: 0 })
    if (!details) loadWhole().then(setDetails, () => {})
  }, [selected, details])
  useEffect(() => {
    if (!selected) return
    const leave = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  })
  // Whoever searched with the keyboard goes on reading in the panel, and comes back to the field after it.
  useEffect(() => {
    if (!selected || !fromField.current) return
    fromField.current = false
    panel.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [selected])

  const under = (event: { clientX: number; clientY: number }, reach: number) => {
    const { left, top } = canvas.current!.getBoundingClientRect()
    const [x, y] = [event.clientX - left, event.clientY - top]
    return { id: painter.current?.at(x, y, reach) ?? null, x, y }
  }
  const onPointerMove = (event: PointerEvent) => {
    handlers.onPointerMove(event)
    if (event.pointerType !== 'mouse') return
    const { id, x, y } = event.buttons ? { id: null, x: 0, y: 0 } : under(event, 9)
    setPointed(id ? { id, x, y } : null)
  }

  const changeMode = (next: Mode) => {
    setMode(next)
    setOnly(null)
    setYear(next === 'years' && !still ? 0 : years.length - 1)
    setPlaying(next === 'years' && !still)
    if (next === 'years') pick(null)
  }

  const current = selected ? byId.get(selected) : undefined
  const patients = mode === 'patients'
  const look = current && (patients ? MEDICAL[current.medical] : STATUS[current.status])
  const start = home(size, null)
  /** The reader has moved the map away from the whole world. */
  const away = !current && (Math.abs(view.k / start.k - 1) > 0.04 || Math.hypot(view.x - start.x, view.y - start.y) > 40)
  const hint = pointed && byId.get(pointed.id)
  const hintLook = hint && (mode === 'patients' ? MEDICAL[hint.medical] : STATUS[hint.status])
  const legend = mode === 'adults' ? STATUSES.map((id) => ({ id, ...STATUS[id], count: countries.filter(({ status }) => status === id).length })) : MEDICALS.map((id) => ({ id, ...MEDICAL[id], count: countries.filter(({ medical }) => medical === id).length }))
  const now = years[year]
  const soFar = years.slice(0, year + 1).flatMap(({ places: list }) => list)

  return (
    <section className={styles.map} data-night="" data-open={current ? '' : undefined} data-away={away || undefined}>
      <div
        ref={box}
        className={styles.sheet}
        style={{ touchAction }}
        tabIndex={0}
        role="group"
        aria-label="Map of cannabis laws. Arrow keys move it, plus and minus zoom. The search field and the list under the map lead to every country."
        {...handlers}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setPointed(null)}
        onClick={(event) => {
          const { id } = under(event, 22)
          pick(id)
        }}
        onWheel={(event) => {
          if (event.ctrlKey || event.metaKey || hinted !== 'no') return
          setHinted('now')
          setTimeout(() => setHinted('done'), 2200)
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the same map as a drawing, until the canvas takes over */}
        <img src="/laws/world.svg" alt="World map. The list under it has the law of every country." className={styles.poster} data-gone={outline ? '' : undefined} draggable={false} />
        <canvas ref={canvas} aria-hidden data-pointing={pointed ? '' : undefined} />
        {hint && pointed && hintLook && (
          <p
            className={styles.hint}
            data-left={pointed.x > size.width - 360 || undefined}
            style={{ '--x': `${pointed.x}px`, '--y': `${pointed.y}px`, '--color': hintLook.color, '--ink': hintLook.ink } as CSSProperties}
          >
            <strong>{hint.name}</strong> <b>{hintLook.label}</b> {mode === 'patients' ? hintLook.means : hint.summary}
          </p>
        )}
      </div>
      {hinted === 'now' && <p className={styles.wheel}>Hold {/Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl'} and scroll to zoom</p>}
      {mode !== 'years' && !failed && (
        <p className={styles.more} aria-hidden>
          Drag to see the rest of the world
        </p>
      )}
      <p className={styles.failed} role="status">
        {failed && 'The map could not be loaded. Every country is in the list below.'}
      </p>

      <header className={styles.title}>
        <h1>Where is cannabis legal?</h1>
      </header>
      <div ref={tools} className={styles.tools}>
        <PlaceField
          places={places}
          onPick={(id) => {
            fromField.current = true
            pick(id)
          }}
        />
        <div className={styles.modes} role="group" aria-label="What the colours show">
          {MODES.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => changeMode(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'years' ? (
        <div className={styles.years}>
          <p aria-live="polite">
            <strong>{now?.year}</strong>
            <span>{now?.places.map(({ name }) => name).join(', ')}</span>
          </p>
          <div>
            <button
              type="button"
              onClick={() => {
                if (!playing && year >= years.length - 1) setYear(0)
                setPlaying(!playing)
              }}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <input
              type="range"
              min={0}
              max={years.length - 1}
              value={year}
              aria-label="Year"
              aria-valuetext={String(now?.year)}
              style={{ '--way': `${(year / (years.length - 1)) * 100}%` } as CSSProperties}
              onChange={(event) => {
                setPlaying(false)
                setYear(Number(event.target.value))
              }}
            />
            <small>
              {count(soFar.filter(({ id }) => !isState(id)).length, 'country', 'countries')} and {count(soFar.filter(({ id }) => isState(id) && id !== 'us-dc').length, 'US state', 'US states')}
              {soFar.some(({ id }) => id === 'us-dc') && ' and Washington, D.C.,'} where adults may have it today, by the year it became legal
            </small>
          </div>
        </div>
      ) : (
        <div className={styles.legend} role="group" aria-label="Colours. Press one to see only these countries.">
          {legend.map(({ id, label, short, color, ink, count, means }) =>
            count === 0 ? null : (
              <button
                key={id}
                type="button"
                data-kind={id}
                title={means}
                aria-pressed={only === id}
                data-off={(only !== null && only !== id) || undefined}
                style={{ '--share': count, '--color': color, '--ink': ink } as CSSProperties}
                onClick={() => setOnly(only === id ? null : (id as LawStatus | MedicalStatus))}
              >
                <strong>{count}</strong> <span>{label}</span>
                {short && <span aria-hidden>{short}</span>}
              </button>
            ),
          )}
        </div>
      )}
      <div className={styles.zoom}>
        <ZoomButtons
          below
          all="World"
          onZoom={zoomBy}
          onAll={() => {
            pick(null)
            showAll()
          }}
        />
      </div>

      <aside ref={panel} className={styles.panel} hidden={!current} aria-label={current?.name} style={look && ({ '--color': look.color, '--ink': look.ink } as CSSProperties)}>
        {current && (
          <div key={current.id}>
            <button type="button" className={styles.close} onClick={close} aria-label={`Close ${current.name}`}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
            <p className={styles.verdict}>{look!.label}</p>
            <h2 data-long={current.name.length > 11 || undefined}>{current.name}</h2>
            <p className={styles.summary}>{tidy(patients ? (details?.[current.id]?.medicalNote ?? look!.means) : current.summary)}</p>
            {current.id === 'us' && <p className={styles.summary}>The colours on the map are the states’ own laws. Press a state to open it.</p>}
            {details?.[current.id] ? <PlaceFacts place={details[current.id]!} checked={checked} patients={patients} /> : <p>Loading the details…</p>}
            <Link href={lawHref(current.id)} className={styles.page}>
              {current.name} on its own page
            </Link>
          </div>
        )}
      </aside>
    </section>
  )
}
