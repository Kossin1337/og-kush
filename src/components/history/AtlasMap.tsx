'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { nameTags, plantOut, plantTowards, type NameTag } from '@/lib/garden'
import { shortName } from '@/lib/genealogy'
import { ancestorsOf } from '@/lib/lineage'
import { textWidth, type Box, type MapPoint } from '@/lib/spread'
import { firstYear, type YearStep } from '@/lib/years'
import type { SlimLineage, SlimNode } from './slim'
import { bloomSrc } from './Bloom'
import { boxAround, fit, type Size, type View } from './camera'
import styles from './AtlasMap.module.scss'
import map from './Map.module.scss'
import { nameLines, type Place, spreadOut } from './places'
import Route from './Route'
import { strainHref } from './strainHref'
import { plainClick } from './useStrain'
import { useStill } from './useStill'
import { useViewport } from './useViewport'
import ZoomButtons from './ZoomButtons'

interface Props {
  lineage: SlimLineage
  points: MapPoint[]
  selectedId: string
  onSelect: (id: string) => void
  /** Strains that pass the era filter. The selected strain and its ancestors always show. */
  allowed: Set<string>
  /** Set while the map shows the years instead of one family. */
  years: {
    steps: YearStep[]
    /** Strains of steps 0 to `step` are in bloom; those of `step` itself are the newest. */
    step: number
    /** Lines and blooms grow, instead of being there. */
    live: boolean
    /** Called when the strains of a step are lit and in the picture. */
    onArrive: (step: number) => void
  } | null
  places: Place[]
  /** The place that is open: its strains stand side by side, each with its name. */
  place: Place | null
  onPlace: (place: Place) => void
  /** Back to the whole world. */
  onWorld: () => void
  /** A strain that is pointed at somewhere else on the page. */
  marked: string | null
}

/** The part of the drawing that holds land. */
const WORLD: Box = { x: 68, y: 0, width: 845, height: 445 }
const ASSUMED: Size = { width: 1440, height: 516 }
const MAX_ZOOM = 9
const PHONE = 700
/** From here on the strain's card lies over the right side of the map. On smaller windows it lies over the lower half. */
const LARGE = 1088
/** How much larger a strain is in the year it starts. */
const NEW = 1.8
/** A finger that lands this close to a bloom meant it, in px. */
const NEAR = 30
const NAME_SIZE = 18
/** What lies over the map: the site's header and one line of controls above, the time line below, in px. */
const TOP = 148
const foot = ({ width }: Size) => (width < LARGE ? 196 : 112)
/** How far a bloom may be moved out from behind the year, in px. On small screens the land is small too. */
const LIFT = { small: 80, large: 150 }
/** The part of a small window that a strain's card leaves free. */
const CARD = 0.5
/** So many strains at once are not a year any more but the whole picture. */
const MANY = 12
const PLACE_SIZE = 13.5
/** A family that spans the earth would be a thin strip on a phone. From this scale on, its farthest members stay outside. */
const CLOSE = 0.95
const WHOLE = 'all of '

const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value))

/** On an upright window the map shows half the world, as high as the window, and follows the years. */
const isTall = ({ width, height }: Size) => width < height

const openArea = (size: Size, card: boolean): Box => {
  const { width, height } = size
  if (!card) return { x: 0, y: 78, width, height: height - 78 - foot(size) * (width < LARGE ? 0.5 : 0.6) }
  if (width < LARGE) return { x: 0, y: TOP - 20, width, height: height * CARD - TOP + 10 }
  return { x: 0, y: TOP - 20, width: width - 380 - Math.min(64, width * 0.04), height: height - TOP + 20 - foot(size) }
}

/** The world, as large as the open part of the window allows. */
const worldIn = (area: Box) => fit(WORLD, { ...area, x: area.x + 12, width: area.width - 24 }, 6)
/** The scale of the years: close enough to tell blooms apart. */
const closeUp = (size: Size) => Math.max(worldIn(openArea(size, false)).k, isTall(size) ? size.height / WORLD.height : Math.min(size.width / 690, size.height / 300))

/** Whether homes fit in the picture together while the years run. An upright window shows only a part of the world. */
export const fitsYears = (size: Size) => (homes: { x: number; y: number }[]) => {
  if (!isTall(size)) return true
  const [stage, k, box] = [stageOf(size), closeUp(size), boxAround(homes)!]
  return box.width * k <= stage.right - stage.left && box.height * k <= stage.bottom - stage.top
}

/** The big year of large screens: its height, and where it ends. */
const yearOf = (width: number) => {
  const year = between(88, width * 0.08, 176)
  return { year, right: width * 0.04 + year * 2.45 }
}

/** What lies over the map, in px: the running year and its slider. Blooms and names keep out. */
const wallsOf = (size: Size, card: boolean): Box[] => {
  const { width, height } = size
  const low = (wide: number, tall: number): Box => ({ x: -500, y: height - tall, width: wide + 500, height: tall + 500 })
  if (card) return width < LARGE ? [] : [low(width + 500, foot(size))]
  if (width < LARGE) return [low(width + 500, foot(size))]
  const { year, right } = yearOf(width)
  return [low(width + 500, foot(size) - 10), low(width * 0.04 + 420, foot(size) + 64), low(right, foot(size) + 64 + year)]
}

/** Where the newest strains should stand, in px: clear of the year, with room for their names. */
const stageOf = (size: Size) => {
  const { width, height } = size
  return width < LARGE
    ? { left: 50, right: width - 90, top: TOP + 30, bottom: height - foot(size) - 20 }
    : { left: yearOf(width).right + 140, right: width - 190, top: TOP + 30, bottom: height - foot(size) - 30 }
}

const townOf = ({ place, country }: SlimNode) => {
  const town = place?.replace(/\s*\([^)]*\)/g, '').split(',')[0]!.trim() ?? ''
  return town && town.length <= 24 ? town : (country ?? '')
}

const ARROWS: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** What an open place has to itself. Its list stands on the right of a large window, its buttons at the foot of a small one. */
const roomOf = (size: Size): Box => {
  const { width, height } = size
  // Above it stands the button that finds, or the help for the keyboard.
  if (width < LARGE) return { x: 10, y: 178, width: width - 20, height: height - 178 - 84 }
  return { ...openArea(size, true), x: width * 0.04, width: width - 400 - width * 0.08, y: TOP - 8, height: height - TOP - foot(size) + 14 }
}

interface PlantProps {
  node: SlimNode
  home: { x: number; y: number }
  x: number
  y: number
  r: number
  state: 'selected' | 'ancestor' | 'other' | 'plain'
  on: boolean
  /** Its home is right behind the year now. */
  hidden: boolean
  fresh: boolean
  /** Place in the row of strains that start together. */
  turn: number
  inTabs: boolean
  onSelect: (id: string, event: MouseEvent) => void
  onPoint: (id: string | null) => void
}

/** One strain: a light at its home, a stem and its bloom. Without terpene data it has no bloom and stays a light. */
const Plant = memo(function Plant({ node, home, x, y, r, state, on, hidden, fresh, turn, inTabs, onSelect, onPoint }: PlantProps) {
  const { id } = node
  // One family is the subject: the rest of the world is lights.
  const lead = node.lead && state !== 'other'
  const name = shortName(node.name)
  const style = { '--x': `${x}px`, '--y': `${y}px`, '--hx': `${home.x}px`, '--hy': `${home.y}px`, '--turn': turn } as CSSProperties
  return (
    <g className={styles.plant} style={style} data-state={state} data-off={on ? undefined : ''} data-fresh={fresh || undefined} data-hidden={hidden || undefined}>
      <circle className={styles.home} cx={home.x} cy={home.y} />
      {lead && <line className={styles.stem} x1={home.x} y1={home.y} x2={x} y2={y} pathLength={1} />}
      <a
        className={styles.head}
        href={strainHref(id)}
        tabIndex={inTabs ? 0 : -1}
        aria-label={[name, townOf(node)].filter(Boolean).join(', ')}
        aria-current={state === 'selected' || undefined}
        onPointerEnter={() => onPoint(id)}
        onPointerLeave={() => onPoint(null)}
        // A press brings the focus too, and it would stay after the finger has gone.
        onFocus={({ currentTarget }) => currentTarget.matches(':focus-visible') && onPoint(id)}
        onBlur={() => onPoint(null)}
        onClick={(event) => {
          if (!plainClick(event)) return
          event.preventDefault()
          onSelect(id, event)
        }}
      >
        <circle className={styles.halo} r={lead ? r * 1.7 : r * 3.4} />
        <circle className={styles.ring} r={r} />
        {lead ? <image href={bloomSrc(id, state === 'selected' || state === 'ancestor' ? 256 : 128)} x={-r} y={-r} width={r * 2} height={r * 2} /> : <circle className={styles.light} r={r * 0.75} />}
      </a>
    </g>
  )
})

export default function AtlasMap({ lineage, points, selectedId, onSelect, allowed, years, places, place, onPlace, onWorld, marked }: Props) {
  const still = useStill()
  const nodeOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])
  const pointOf = useMemo(() => new Map(points.map((point) => [point.id, point])), [points])
  const linksOf = useMemo(() => {
    const count = new Map<string, number>()
    for (const { parent, child } of lineage.edges) for (const id of [parent, child]) count.set(id, (count.get(id) ?? 0) + 1)
    return count
  }, [lineage])
  const ancestorsIn = useCallback((id: string) => [id, ...ancestorsOf(lineage, id)].filter((member) => pointOf.has(member)), [lineage, pointOf])

  const inYears = years !== null
  const steps = years?.steps
  const step = years?.step ?? 0
  const fresh = useMemo(() => steps?.[step]?.ids ?? [], [steps, step])
  const lit = useMemo(() => new Set(steps?.slice(0, step + 1).flatMap(({ ids }) => ids)), [steps, step])
  const family = useMemo(() => new Set(inYears ? [] : ancestorsIn(selectedId)), [inYears, ancestorsIn, selectedId])
  const [pointed, setPointed] = useState<string | null>(null)

  /** Lines of the years: into every strain of the era, also from an older parent, which then shows as well. */
  const crossings = useMemo(
    () => (inYears ? lineage.edges.filter(({ parent, child }) => allowed.has(child) && pointOf.has(parent) && pointOf.has(child)) : []),
    [inYears, lineage, allowed, pointOf],
  )
  const shown = useMemo(() => {
    const older = new Set(crossings.map(({ parent }) => parent))
    return points
      .filter(({ id }) => allowed.has(id) || family.has(id) || older.has(id))
      .map((point) => ({ ...point, year: firstYear(nodeOf.get(point.id)!.era) ?? Infinity }))
      .sort((a, b) => Number(family.has(a.id)) - Number(family.has(b.id)) || Number(a.id === selectedId) - Number(b.id === selectedId) || a.year - b.year)
  }, [allowed, crossings, family, nodeOf, points, selectedId])

  /** What the map is about: one strain's family, or the whole world through the years. On a phone the camera follows them. */
  const [widened, setWidened] = useState<string | null>(null)
  /** On a phone, after the reader has asked for the ancestors beyond the edge. */
  const whole = widened === selectedId
  const scene = !years ? (whole ? `${WHOLE}${selectedId}` : selectedId) : place ? `place ${place.name}` : `years ${years.step}`
  /**
   * The camera of the years. It is close enough to tell blooms apart, rests while the new strains are in sight, and
   * otherwise moves just as far as it has to. The finished picture is the whole world, on a phone the busy half of it.
   */
  const follow = (size: Size, step: number, world: View): View => {
    const all = steps ?? []
    const upright = isTall(size)
    const k = closeUp(size)
    const stage = stageOf(size)
    const [wide, tall] = [(stage.right - stage.left) / k, (stage.bottom - stage.top) / k]
    const around = (ids: string[]) => boxAround(ids.flatMap((id) => pointOf.get(id) ?? []))
    const fits = (box: Box | null) => box && box.width <= wide && box.height <= tall
    // Strains that start at opposite ends of the earth are shown from further away. On a phone that would be a strip.
    const now = all[step]?.ids ?? []
    if (!upright && (now.length === 0 || now.length >= MANY || !fits(around(now)))) return world
    // At the end an upright window rests on the place where most strains began.
    const crowd = step >= all.length && upright ? around(places[0]?.ids ?? []) : null
    if (crowd) return { k, x: size.width * 0.42 - (crowd.x + crowd.width / 2) * k, y: 20 }
    let at: { x: number; y: number } | null = null
    // Of all homes so far. They stay in the picture and right of the year, unless something new starts far from them.
    let [north, west] = [Infinity, Infinity]
    for (const { ids } of all.slice(0, step + 1)) {
      if (!upright && ids.length >= MANY) break
      const family = around([...ids, ...crossings.filter(({ child }) => ids.includes(child)).map(({ parent }) => parent)])
      const box = fits(family) ? family : fits(around(ids)) ? around(ids) : around(ids.slice(0, 1))
      if (!box) continue
      const homes = around(ids)!
      north = Math.min(north, homes.y)
      west = size.width < LARGE ? Infinity : Math.min(west, homes.x)
      const before: { x: number; y: number } = at ?? { x: (stage.left + stage.right) / 2 - (box.x + box.width / 2) * k, y: (stage.top + stage.bottom) / 2 - (box.y + box.height / 2) * k }
      at = {
        x: between(stage.left - box.x * k, Math.max(before.x, yearOf(size.width).right + 45 - west * k), stage.right - (box.x + box.width) * k),
        y: between(stage.top - box.y * k, Math.max(before.y, stage.top + 30 - north * k), stage.bottom - (box.y + box.height) * k),
      }
    }
    return at ? { k, ...at } : world
  }
  const spread = useMemo(() => place && ((size: Size) => spreadOut(points.filter(({ id }) => place.ids.includes(id)), roomOf(size), MAX_ZOOM)), [place, points])
  const frameFamily = (size: Size, ids: string[]): View | null => {
    const area = openArea(size, true)
    const phone = size.width < PHONE
    const box = boxAround(ids.flatMap((id) => pointOf.get(id) ?? []))
    const inset = size.width < LARGE ? 46 : 90
    // Names stand beside the blooms.
    const side = phone ? 62 : 130
    return box && fit(box, { x: area.x + side, y: area.y + inset, width: area.width - side * 2, height: Math.max(40, area.height - inset * 2 - 20) }, phone ? 2.4 : 3.2)
  }
  /** On a phone: the strain, and of its ancestors those next to it, as far as the picture stays a picture. */
  const closeFamily = (size: Size, scene: string): string[] => {
    const all = ancestorsIn(scene)
    if (size.width >= PHONE) return all
    const from = pointOf.get(scene)
    const away = (id: string) => Math.hypot(pointOf.get(id)!.x - (from?.x ?? 0), pointOf.get(id)!.y - (from?.y ?? 0))
    return all
      .toSorted((a, b) => (from ? away(a) - away(b) : 0))
      .reduce<string[]>((kept, id) => (kept.length === 0 || frameFamily(size, [...kept, id])!.k >= CLOSE ? [...kept, id] : kept), [])
  }
  const frame = (size: Size, scene: string): View => {
    if (spread && scene.startsWith('place ')) return spread(size).view
    const area = openArea(size, !scene.startsWith('years '))
    const phone = size.width < PHONE
    const world = worldIn(area)
    if (scene.startsWith('years ')) return follow(size, Number(scene.slice(6)), world)
    return frameFamily(size, scene.startsWith(WHOLE) ? ancestorsIn(scene.slice(WHOLE.length)) : closeFamily(size, scene)) ?? world
  }
  const { box, size, ready, view, arrived, show, zoomBy, showAll, touchAction, handlers } = useViewport({
    content: WORLD,
    maxK: MAX_ZOOM,
    assumed: ASSUMED,
    scene,
    follow: step > 0 && step < (steps?.length ?? 0) && !place,
    home: frame,
    open: (current) => openArea(current, !inYears || (place !== null && current.width >= LARGE)),
    // The Pacific is empty, and the year stands there. A family and its names may need more room than the land.
    ...(inYears ? { slack: 480 } : { least: 0.6 }),
  })

  const phone = size.width < PHONE
  const target = frame(size, scene)
  const opened = useMemo(() => (inYears && spread ? spread(size) : null), [inYears, spread, size])
  /** The part of the family the picture opens on. */
  const inFrame = useMemo(() => new Set(inYears ? [] : whole ? family : closeFamily(size, selectedId)), [inYears, size, selectedId, whole, family]) // eslint-disable-line react-hooks/exhaustive-deps -- the rest comes from the same points
  /** Where everything stands, for the scale this scene is meant to be seen at. Blooms grow with the land. */
  const garden = useMemo(() => {
    const count = shown.length
    const k = target.k
    const close = inYears && !isTall(size) && k > (size.height / WORLD.height) * 1.1
    const small = (isTall(size) && inYears ? between(13, size.width * 0.028, 26) : phone ? 13 : close ? between(15, size.width * 0.0155, 28) : between(12, size.width * 0.0108, 20)) * between(1, Math.sqrt(50 / count), 1.4)
    const plants = shown.map(({ id, x, y }) => {
      const bare = !nodeOf.get(id)?.lead || (family.size > 0 && !family.has(id))
      const r = id === selectedId && family.has(id) ? (phone ? 28 : 46) : family.has(id) ? (phone ? 17 : 27) : family.size > 0 ? small * 0.7 : small
      return { id, x, y, r: (bare ? Math.min(r, small) * 0.5 : r) / k }
    })
    const toMap = (box: Box): Box => ({ x: (box.x - target.x) / k, y: (box.y - target.y) / k, width: box.width / k, height: box.height / k })
    const walls = wallsOf(size, !inYears)
    const room = { gap: 1 / k, walls: walls.map(toMap) }
    const hidden = new Set<string>()
    const spots = new Map<string, { x: number; y: number }>(plants.map(({ id, x, y }) => [id, { x, y }]))
    if (opened) {
      const inside = new Map([...opened.spots].map(([id, { x, y }]) => [id, { x: (x - target.x) / k, y: (y - target.y) / k }]))
      return new Map(plants.map(({ id, x, y }) => [id, { ...(inside.get(id) ?? { x, y }), r: (opened.r * (nodeOf.get(id)?.lead ? 1 : 0.55)) / k, hidden: !inside.has(id) }]))
    }
    const settle = (some: Map<string, { x: number; y: number }>) => some.forEach((spot, id) => spots.set(id, spot))
    if (!inYears) {
      // Only the family is kept in sight. A strain outside the picture must not be drawn at its edge.
      const area = openArea(size, true)
      const edge = { x: area.x + 8, y: area.y + 8, width: area.width - 16, height: area.height - 16 }
      settle(plantOut(plants.filter(({ id }) => !family.has(id)), { gap: 1 / k }))
      settle(plantOut(plants.filter(({ id }) => family.has(id) && !inFrame.has(id)), { gap: 1 / k }))
      settle(plantOut(plants.filter(({ id }) => inFrame.has(id)), { ...room, ...(phone && { walls: [] }), frame: toMap(edge) }))
    } else {
      // What has its home in the picture stands clear of the year and of the eras above, and the newest get more room.
      // What has its home outside stays there, and deep behind the year it waits until the camera moves on.
      const inSight = ({ id, x, y }: { id: string; x: number; y: number }) => {
        if (fresh.includes(id)) return true
        const [left, top] = [x * k + target.x, y * k + target.y]
        if (left <= 0 || left >= size.width || top <= 0 || top >= size.height) return false
        if (walls.some((wall) => Math.min(top - wall.y, wall.x + wall.width - left) > (size.width < LARGE ? LIFT.small : LIFT.large))) hidden.add(id)
        return !hidden.has(id)
      }
      const blooming = plants.filter(({ id }) => lit.has(id)).map((plant) => (fresh.includes(plant.id) ? { ...plant, r: plant.r * NEW } : plant))
      settle(plantOut(blooming.filter(inSight), { ...room, frame: toMap({ x: 16, y: TOP, width: size.width - 32, height: size.height - TOP - 6 }) }))
      const away = blooming.filter((plant) => !inSight(plant))
      const radiusOf = new Map(away.map(({ id, y, r }) => [id, { r, above: y * k + target.y <= 0, below: y * k + target.y >= size.height }]))
      plantOut(away, { gap: 1 / k }).forEach(({ x, y }, id) => {
        const { r, above, below } = radiusOf.get(id)!
        // Not half a bloom at the edge.
        spots.set(id, { x, y: above ? Math.min(y, -target.y / k - r) : below ? Math.max(y, (size.height - target.y) / k + r) : y })
      })
    }
    return new Map(plants.map(({ id, r }) => [id, { ...spots.get(id)!, r, hidden: hidden.has(id) }]))
  }, [opened, shown, lit, fresh, family, inFrame, selectedId, inYears, nodeOf, phone, size, target.k, target.x, target.y])

  /** The scale names are laid out for. It follows the zoom in a few steps, so that names rest while the map moves. */
  const zoomed = Math.round(Math.log(view.k / target.k) * 2.5) / 2.5
  const scale = target.k * Math.exp(zoomed)
  const finished = steps !== undefined && step >= steps.length
  // Not before the window has been measured: what the server draws is a guess.
  const measured = size !== ASSUMED
  const signs = useMemo(() => {
    /** At the right edge, as near to `wanted` as no bloom lies under it. */
    const freeTop = (wanted: number) => {
      const near = [...garden.values()].flatMap(({ x, y, r }) => (x * target.k + target.x + r * target.k > size.width - 180 && x * target.k + target.x < size.width ? [{ y: y * target.k + target.y, r: r * target.k }] : []))
      const [low, high] = [TOP + 30, size.height - foot(size) - 230]
      const tops = Array.from({ length: 40 }, (_, i) => low + i * 20).filter((top) => top <= high && near.every(({ y, r }) => y + r < top - 4 || y - r > top + 48))
      return tops.reduce((best, top) => (Math.abs(top - wanted) < Math.abs(best - wanted) ? top : best), tops[0] ?? low)
    }
    return finished && measured && !place && zoomed <= 0
        ? places.map((one) => {
            const spots = one.ids.map((id) => garden.get(id)!)
            const at = { x: spots.reduce((sum, { x }) => sum + x, 0) / spots.length, y: Math.max(...spots.map(({ y, r }) => y + r)) }
            return { ...one, place: one, ...at, top: freeTop(at.y * target.k + target.y) }
          })
        : []
  }, [finished, measured, place, zoomed, places, garden, target.k, target.x, target.y, size])
  /** Members of the family beyond the edge of a phone: on which side, how many, and where that is said. */
  const beyond = (view: View) =>
    (['left', 'right'] as const).flatMap((side) => {
      if (inYears || !measured || !phone) return []
      const heights = [...family].flatMap((id) => {
        const { x, y } = garden.get(id)!
        const left = x * view.k + view.x
        return (side === 'left' ? left < 0 : left > size.width) ? [y * view.k + view.y] : []
      })
      const free = openArea(size, true)
      return heights.length === 0 ? [] : [{ side, count: heights.length, top: between(TOP + 30, heights.reduce((a, b) => a + b, 0) / heights.length - 22, free.y + free.height - 50) }]
    })
  const tags = useMemo(() => {
    // An open place writes its names itself.
    if (opened) return []
    const all = steps !== undefined && step >= steps.length
    const wanted = inYears ? (all ? [] : fresh) : [...family].filter((id) => zoomed !== 0 || inFrame.has(id))
    // On a phone a large family has no room for every name: the strain and its parents come first, a tap tells the others.
    const close = new Set([selectedId, ...lineage.edges.filter(({ child }) => child === selectedId).map(({ parent }) => parent)])
    const must = !inYears ? (phone && wanted.length > 6 ? wanted.filter((id) => close.has(id)) : wanted) : wanted.length <= (phone ? 4 : 9) || zoomed > 0 ? wanted : []
    const big = new Set(inYears ? fresh : [])
    const plants = shown.flatMap(({ id }) => {
      const spot = garden.get(id)!
      if (inYears && !lit.has(id)) return []
      return [{ id, x: spot.x * scale, y: spot.y * scale, r: spot.r * scale * (big.has(id) ? NEW : 1) }]
    })
    const plantOf = new Map(plants.map((plant) => [plant.id, plant]))
    const ask = (id: string, must: boolean): (NameTag & { name: string; town: string }) | [] => {
      const plant = plantOf.get(id)
      if (!plant) return []
      const node = nodeOf.get(id)!
      const name = shortName(node.name)
      const town = inYears || id === selectedId ? townOf(node) : ''
      // The open strain has a wide ring of its own, and one more while it is pointed at.
      return { ...plant, r: plant.r + (!inYears && id === selectedId ? 6 : 0), name, town, must, width: Math.max(textWidth(name, NAME_SIZE * 1.12), textWidth(town, PLACE_SIZE)) + 4, height: NAME_SIZE * 1.15 + (town ? PLACE_SIZE * 1.25 : 0) }
    }
    const rest = shown
      .map(({ id }) => id)
      .filter((id) => !must.includes(id) && (zoomed > 0 || (family.has(id) && (zoomed !== 0 || inFrame.has(id))) || (inYears && (all || fresh.includes(id)))))
      .sort((a, b) => (linksOf.get(b) ?? 0) - (linksOf.get(a) ?? 0))
    const requests = [...must.toSorted((a, b) => Number(b === selectedId) - Number(a === selectedId)).flatMap((id) => ask(id, true)), ...rest.flatMap((id) => ask(id, false))]
    // Only the resting scale has edges: a visitor who zooms in moves about.
    const free = openArea(size, !inYears)
    const edge = { x: free.x + 8 - target.x, y: TOP - 20 - target.y, width: free.width - 16, height: inYears ? size.height - TOP + 14 : free.height }
    const walls = [
      ...wallsOf(size, !inYears).map((wall) => ({ ...wall, x: wall.x - target.x, y: wall.y - target.y })),
      // The buttons above the line of the years, and the round one that opens the search.
      ...(phone ? [{ x: size.width - 70 - target.x, y: 110 - target.y, width: 70, height: 70 }] : []),
      ...(inYears && size.width < LARGE ? [{ x: size.width - 90 - target.x, y: size.height - 340 - target.y, width: 90, height: 170 }] : []),
      ...beyond(target).map(({ side, top }) => ({ x: (side === 'left' ? 0 : size.width - 160) - target.x, y: top - 4 - target.y, width: 160, height: 52 })),
      ...signs.map(({ x, y, top }) => {
        const right = x * scale + target.x > size.width
        // A place beyond the edge is written there.
        return right ? { x: size.width - 190 - target.x, y: top - 4 - target.y, width: 190, height: 52 } : { x: x * scale - 100, y: y * scale + 2, width: 200, height: 52 }
      }),
    ]
    const boxes = nameTags(requests, plants, zoomed === 0 ? { frame: edge, walls } : {})
    return requests.flatMap(({ id, name, town, x, y, r }) => {
      const box = boxes.get(id)
      if (!box) return []
      const middle = box.x + box.width / 2 - x
      const side: 'start' | 'middle' | 'end' = Math.abs(middle) < box.width * 0.35 ? 'middle' : middle > 0 ? 'start' : 'end'
      return { id, name, town, r, side, box: { ...box, x: box.x - x, y: box.y - y } }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as above: the place of the view does not matter while it flies
  }, [garden, signs, shown, lit, fresh, family, inFrame, lineage, inYears, steps, step, nodeOf, linksOf, selectedId, phone, size.width, size.height, scale, zoomed, scene, opened])
  const tagged = new Set(opened?.letters ? opened.spots.keys() : tags.map(({ id }) => id))

  const routes = (inYears ? crossings : lineage.edges).flatMap((edge) => {
    if (place && inYears && !(place.ids.includes(edge.parent) && place.ids.includes(edge.child))) return []
    if (inYears ? !lit.has(edge.child) : !family.has(edge.parent) || !family.has(edge.child)) return []
    const from = garden.get(edge.parent)
    const to = garden.get(edge.child)
    return from && to ? [{ edge, from, to }] : []
  })

  /** What a finger has touched once. It holds until the map shows something else. */
  const [tapped, setTapped] = useState<{ id: string; scene: string } | null>(null)
  const touched = tapped?.scene === scene ? tapped.id : null
  /** A finger cannot tell the blooms of a crowd apart, so there its first tap opens the place. Elsewhere it tells the name, if that is not written yet. */
  const pick = (id: string, event: MouseEvent) => {
    const touch = (event.nativeEvent as Partial<PointerEvent>).pointerType === 'touch'
    const crowd = inYears && !place ? places.find(({ ids }) => ids.includes(id)) : undefined
    const spot = garden.get(id)
    if (touch && crowd && spot && spot.r * view.k < 21) onPlace(crowd)
    else if (touch && !tagged.has(id) && touched !== id) setTapped({ id, scene })
    else onSelect(id)
  }
  const picks = useRef(pick)
  useEffect(() => {
    picks.current = pick
  })
  const onPick = useCallback((id: string, event: MouseEvent) => picks.current(id, event), [])

  /** Blooms are small on a phone, so a tap takes the nearest one. */
  const onTap = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('a')) return
    setTapped(null)
    const { left, top } = event.currentTarget.getBoundingClientRect()
    let best: { id: string; away: number } | null = null
    for (const [id, { x, y, r }] of garden) {
      if ((inYears && !lit.has(id)) || (opened && !opened.spots.has(id))) continue
      const away = Math.hypot(x * view.k + view.x - (event.clientX - left), y * view.k + view.y - (event.clientY - top)) - r * view.k
      if (away < NEAR && away < (best?.away ?? Infinity)) best = { id, away }
    }
    if (best) pick(best.id, event)
  }

  /** The map is one stop for the keyboard: arrow keys go from strain to strain, Enter opens one. */
  const onKeyDown = (event: KeyboardEvent) => {
    const plain = event.target === event.currentTarget && !event.altKey && !event.ctrlKey && !event.metaKey
    const direction = ARROWS[event.key]
    if (!plain || event.shiftKey || !(direction || event.key === 'Enter' || event.key === ' ' || (event.key === 'Escape' && pointed && inYears && !place))) {
      if (event.key === '0') onWorld()
      return handlers.onKeyDown(event)
    }
    event.preventDefault()
    if (event.key === 'Escape') return setPointed(null)
    if (!direction && pointed) {
      onSelect(pointed)
      return setPointed(null)
    }
    const standing = [...garden].flatMap(([id, { x, y }]) => ((inYears && !lit.has(id)) || (opened && !opened.spots.has(id)) ? [] : [{ id, x, y }]))
    const middle = { x: (size.width / 2 - view.x) / view.k, y: (size.height / 2 - view.y) / view.k }
    const from = pointed ?? (inYears ? null : selectedId)
    const next = direction && from
      ? plantTowards(standing, garden.get(from) ?? middle, direction)
      : standing.reduce<(typeof standing)[number] | null>((best, one) => (!best || Math.hypot(one.x - middle.x, one.y - middle.y) < Math.hypot(best.x - middle.x, best.y - middle.y) ? one : best), null)?.id
    if (!next) return
    setPointed(next)
    // What is pointed at comes into sight.
    const at = { x: garden.get(next)!.x * view.k + view.x, y: garden.get(next)!.y * view.k + view.y }
    const free = openArea(size, !inYears)
    const [x, y] = [between(free.x + 60, at.x, free.x + free.width - 60), between(TOP, at.y, Math.min(free.y + free.height, size.height - foot(size)) - 40)]
    if (x !== at.x || y !== at.y) show({ ...view, x: view.x + x - at.x, y: view.y + y - at.y })
  }

  const nameOf = (id: string) => shortName(nodeOf.get(id)?.name ?? id)
  const shownNow = pointed ?? marked ?? touched
  const hovered = shownNow && (!tagged.has(shownNow) || shownNow === (pointed ?? marked)) ? garden.get(shownNow) : null
  const hoverAt = hovered ? hovered.x * view.k + view.x : 0
  const hoverWidth = shownNow ? Math.max(textWidth(nameOf(shownNow), NAME_SIZE * 1.15), touched === shownNow ? 118 : 0) + 20 : 0
  const hoverSide = hoverAt < 80 ? 'start' : hoverAt > size.width - 80 ? 'end' : 'middle'
  // The button that changed the picture may be gone with it: then the keyboard goes on from the map.
  const before = useRef(scene)
  const pressed = useRef<EventTarget | null>(null)
  useEffect(() => {
    const note = ({ target }: FocusEvent) => {
      pressed.current = target
    }
    document.addEventListener('focusin', note)
    return () => document.removeEventListener('focusin', note)
  }, [])
  useEffect(() => {
    if (before.current === scene) return
    before.current = scene
    if (pressed.current instanceof Element && !pressed.current.isConnected) box.current?.focus({ preventScroll: true })
  }, [box, scene])
  const live = (years?.live ?? false) && !still
  // The year may name its strains when the camera has come to rest and their blooms have opened.
  const onArrive = years?.onArrive
  const started = useRef(0)
  useEffect(() => {
    started.current = performance.now()
  }, [scene])
  useEffect(() => {
    if (!onArrive || !arrived) return
    const open = live ? 650 + Math.min(fresh.length - 1, 8) * 100 : 0
    const timer = setTimeout(() => onArrive(step), Math.max(0, started.current + open - performance.now()))
    return () => clearTimeout(timer)
  }, [onArrive, arrived, live, fresh, step])
  /** Nothing hides once the reader has moved the map. */
  const resting = zoomed === 0 && Math.hypot(view.x - target.x, view.y - target.y) < 80

  return (
    <div className={styles.frame}>
      <div
        ref={box}
        className={styles.map}
        style={{ touchAction }}
        tabIndex={0}
        role="application"
        aria-label={`World map of strain origins. ${!inYears ? `${nameOf(selectedId)} and its ancestors are highlighted.` : place ? `${place.name}, ${place.ids.length} strains.` : 'Each bloom stands at the home of a strain, lines run from parent to offspring.'}`}
        aria-describedby="map-keys"
        {...handlers}
        onKeyDown={onKeyDown}
        onBlur={() => setPointed(null)}
        onClick={onTap}
      >
        <svg viewBox={`0 0 ${size.width} ${size.height}`} data-night-map="" data-live={live || undefined} data-family={inYears ? undefined : ''} data-placed={opened ? '' : undefined} style={{ '--inv': 1 / view.k } as CSSProperties}>
          <defs>
            <radialGradient id="glow">
              <stop offset="0.3" stopColor="#c4ff78" stopOpacity="0.5" />
              <stop offset="0.6" stopColor="#32cd32" stopOpacity="0.2" />
              <stop offset="1" stopColor="#32cd32" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <use href="/history/land.svg#land" className={styles.land} />
            <use href="/history/land.svg#grid" className={styles.grid} />
            <g className={styles.routes}>
            {routes.map(({ edge, from, to }) => (
              <Route
                key={`${inYears ? 'years' : scene}:${edge.parent}>${edge.child}`}
                from={from}
                to={to}
                confidence={edge.confidence}
                tone={inYears ? 'night' : 'lead'}
                delay={live ? 0 : null}
                faint={edge.check === 'excerpt'}
              />
            ))}
            </g>
            {shown.map(({ id, x, y }) => {
              const spot = garden.get(id)!
              const on = !inYears || lit.has(id)
              return (
                <Plant
                  key={id}
                  node={nodeOf.get(id)!}
                  home={pointOf.get(id) ?? { x, y }}
                  x={spot.x}
                  y={spot.y}
                  r={spot.r}
                  state={inYears ? 'plain' : id === selectedId ? 'selected' : family.has(id) ? 'ancestor' : 'other'}
                  on={on}
                  hidden={spot.hidden && (resting || opened !== null)}
                  fresh={fresh.includes(id)}
                  turn={Math.max(0, fresh.indexOf(id))}
                  inTabs={!ready && tagged.has(id)}
                  onSelect={onPick}
                  onPoint={setPointed}
                />
              )
            })}
            {/* Under the names, so that it covers none of them. */}
            {hovered && shownNow && (
              <g className={map.anchor} style={{ '--x': `${hovered.x}px`, '--y': `${hovered.y}px` } as CSSProperties}>
                <g className={styles.name} data-pointed="">
                  <circle r={hovered.r * view.k + 5} />
                  <circle r={hovered.r * view.k + 5} />
                </g>
              </g>
            )}
            {tags.map(({ id, name, town, r, side, box }, i) => {
              const spot = garden.get(id)!
              const x = side === 'start' ? box.x : side === 'end' ? box.x + box.width : box.x + box.width / 2
              // Far from its bloom a name gets a line to it.
              const nearest = { x: between(box.x, 0, box.x + box.width), y: between(box.y, 0, box.y + box.height) }
              const away = Math.hypot(nearest.x, nearest.y)
              return (
                <g key={`${step}-${id}`} className={map.anchor} style={{ '--x': `${spot.x}px`, '--y': `${spot.y}px` } as CSSProperties}>
                  <g className={styles.name} style={{ '--turn': i } as CSSProperties} data-titled={(!inYears && id === selectedId) || undefined}>
                    {away > r + 14 && <line x1={(nearest.x / away) * r} y1={(nearest.y / away) * r} x2={nearest.x} y2={nearest.y} />}
                    <text x={x} y={box.y + NAME_SIZE * 0.9} textAnchor={side}>
                      {name}
                    </text>
                    {town && (
                      <text x={x} y={box.y + NAME_SIZE * 1.15 + PLACE_SIZE * 0.9} textAnchor={side} data-place="">
                        {town}
                      </text>
                    )}
                  </g>
                </g>
              )
            })}
            {hovered && shownNow && !tagged.has(shownNow) && (
              <g className={map.anchor} style={{ '--x': `${hovered.x}px`, '--y': `${hovered.y}px` } as CSSProperties}>
                <g className={styles.name} data-pointed="">
                  <g transform={`translate(0 ${-hovered.r * view.k - 15})`}>
                    <rect
                      x={hoverSide === 'middle' ? -hoverWidth / 2 : hoverSide === 'start' ? -10 : 10 - hoverWidth}
                      y={touched === shownNow ? -38 : -20}
                      width={hoverWidth}
                      height={touched === shownNow ? 46 : 28}
                      rx={14}
                    />
                    <text y={touched === shownNow ? -18 : 0} textAnchor={hoverSide}>
                      {nameOf(shownNow)}
                    </text>
                    {touched === shownNow && (
                      <text y={0} textAnchor={hoverSide} data-place="">
                        Tap again to open
                      </text>
                    )}
                  </g>
                </g>
              </g>
            )}
            {opened?.letters &&
              [...opened.spots.keys()].map((id) => {
                const { x, y, r } = garden.get(id)!
                const letters = opened.letters!
                return (
                  <g key={`${scene}-${id}`} className={map.anchor} style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
                    <g className={styles.name}>
                      {nameLines(nodeOf.get(id)!.name, opened.cell.width, letters).map((line, i) => (
                        <text key={line} y={Math.max(r * view.k, opened.r * (view.k / target.k) * 0.9) + letters * (1 + i * 0.98)} textAnchor="middle" style={{ fontSize: letters, strokeWidth: 4 }}>
                          {line}
                        </text>
                      ))}
                    </g>
                  </g>
                )
              })}
          </g>
        </svg>
      </div>
      <p id="map-keys" className={styles.keys}>
        <span>
          <b>Arrow keys</b> go from strain to strain. <b>Enter</b> opens {pointed ? nameOf(pointed) : 'one'}. <b>Escape</b> goes back.
        </span>{' '}
        <span className={styles.unseen}>Plus and minus zoom, zero shows the whole world. The same strains stand as text on the text page.</span>
      </p>
      <p className={styles.unseen} aria-live="polite">
        {pointed && [nameOf(pointed), townOf(nodeOf.get(pointed)!)].filter(Boolean).join(', ')}
      </p>
      {signs.map(({ place: one, ids, name, x, y, top: edge }) => {
        const at = { x: x * view.k + view.x, y: y * view.k + view.y }
        const half = textWidth(`${name} ${ids.length}`, 17) / 2 + 26
        const top = between(TOP + 40, at.y + 6, size.height - foot(size) - 50)
        // A place outside the window is not on this part of the map: a pointer at the edge says where it lies.
        const side = at.x < 0 ? 'left' : at.x > size.width ? 'right' : undefined
        const turn = side && (Math.atan2(at.y - edge - 22, side === 'left' ? at.x : at.x - size.width) * 180) / Math.PI
        const shown = side ? name.replace(' and around', '') : name
        return (
          <button
            key={name}
            type="button"
            className={styles.sign}
            data-side={side}
            style={side ? { [side]: 0, top: edge } : { left: between(half, at.x, size.width - half), top }}
            onClick={() => onPlace(one)}
            aria-label={side && `${shown} ${ids.length} strains, further ${side === 'left' ? 'west' : 'east'}`}
          >
            <span>{shown}</span> <b>{ids.length}</b>
            {side && (
              <svg viewBox="0 0 24 24" aria-hidden="true" style={{ rotate: `${turn}deg` }}>
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            )}
          </button>
        )
      })}
      {beyond(view).map(({ side, count, top }) => (
        <button key={side} type="button" className={styles.sign} data-side={side} style={{ [side]: 0, top }} onClick={() => setWidened(selectedId)}>
          <span>
            {count} {count === 1 ? 'ancestor' : 'ancestors'}
          </span>
          <span className={styles.unseen}> further {side === 'left' ? 'west' : 'east'}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true" style={{ rotate: side === 'left' ? '180deg' : undefined }}>
            <path d="M4 12h15M13 6l6 6-6 6" />
          </svg>
        </button>
      ))}
      {!(place && inYears) && (
        <ZoomButtons
          all={
            <>
              <span>Whole world</span>
              <b>World</b>
            </>
          }
          onZoom={zoomBy}
          onAll={() => (onWorld(), showAll())}
          right={inYears}
        />
      )}
    </div>
  )
}
