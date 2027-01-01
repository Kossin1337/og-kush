'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { nameTags, plantOut, type NameTag } from '@/lib/garden'
import { shortName } from '@/lib/genealogy'
import { ancestorsOf } from '@/lib/lineage'
import { textWidth, type Box, type MapPoint } from '@/lib/spread'
import { crowds, firstYear, type YearStep } from '@/lib/years'
import type { SlimLineage, SlimNode } from './slim'
import { bloomSrc } from './Bloom'
import { boxAround, fit, type Size, type View } from './camera'
import styles from './AtlasMap.module.scss'
import map from './Map.module.scss'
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
  } | null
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
/** From here on strains with homes this close, in map units, are a crowd that opens when it is tapped. */
const CROWD = 5
const CROWD_REACH = 14
/** So many strains at once are not a year any more but the whole picture. */
const MANY = 12
const PLACE_SIZE = 13.5

const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value))

/** On an upright window the map shows half the world, as high as the window, and follows the years. */
const isTall = ({ width, height }: Size) => width < height

const openArea = (size: Size, card: boolean): Box => {
  const { width, height } = size
  if (!card) return { x: 0, y: 78, width, height: height - 78 - foot(size) * (width < LARGE ? 0.5 : 0.6) }
  if (width < LARGE) return { x: 0, y: TOP - 20, width, height: height * CARD - TOP + 10 }
  return { x: 0, y: TOP - 20, width: width - 380 - Math.min(64, width * 0.04), height: height - TOP + 20 - foot(size) }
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

/** The name of a crowd: the state in the United States, the town elsewhere. */
const areaOf = ({ place, country }: SlimNode) => {
  const parts = place?.replace(/\s*\([^)]*\)/g, '').split(', ') ?? []
  return (country === 'United States' ? parts.at(-1) : parts[0]) ?? country ?? ''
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
        onFocus={() => onPoint(id)}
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

export default function AtlasMap({ lineage, points, selectedId, onSelect, allowed, years }: Props) {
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

  /** Where many strains began, largest first. Seen whole they are a crowd with a name; a tap opens it, until each bloom stands alone. */
  const groups = useMemo(() => crowds(points, CROWD_REACH).filter(({ length }) => length >= CROWD).sort((a, b) => b.length - a.length), [points])

  /** What the map is about: one strain's family, or the whole world through the years. On a phone the camera follows them. */
  const scene = years ? `years ${years.step}` : selectedId
  /**
   * The camera of the years. It is close enough to tell blooms apart, rests while the new strains are in sight, and
   * otherwise moves just as far as it has to. The finished picture is the whole world, on a phone the busy half of it.
   */
  const follow = (size: Size, step: number, world: View): View => {
    const all = steps ?? []
    const upright = isTall(size)
    const k = Math.max(world.k, upright ? size.height / WORLD.height : Math.min(size.width / 690, size.height / 300))
    const stage = stageOf(size)
    const [wide, tall] = [(stage.right - stage.left) / k, (stage.bottom - stage.top) / k]
    const around = (ids: string[]) => boxAround(ids.flatMap((id) => pointOf.get(id) ?? []))
    const fits = (box: Box | null) => box && box.width <= wide && box.height <= tall
    // Strains that start at opposite ends of the earth are shown from further away. On a phone that would be a strip.
    const now = all[step]?.ids ?? []
    if (!upright && (now.length === 0 || now.length >= MANY || !fits(around(now)))) return world
    // At the end an upright window rests on the place where most strains began.
    const crowd = step >= all.length && upright ? around(groups[0] ?? []) : null
    if (crowd) return { k, x: size.width * 0.42 - (crowd.x + crowd.width / 2) * k, y: 20 }
    let at: { x: number; y: number } | null = null
    // Of all homes so far. They stay in the picture and right of the year, unless something new starts far from them.
    let [north, west] = [Infinity, Infinity]
    for (const { ids } of all.slice(0, step + 1)) {
      if (ids.length >= MANY) break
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
  const frame = (size: Size, scene: string): View => {
    const area = openArea(size, !scene.startsWith('years '))
    const phone = size.width < PHONE
    const world = fit(WORLD, { ...area, x: area.x + 12, width: area.width - 24 }, 6)
    if (scene.startsWith('years ')) return follow(size, Number(scene.slice(6)), world)
    const box = boxAround(ancestorsIn(scene).flatMap((id) => pointOf.get(id) ?? []))
    if (!box) return world
    const inset = size.width < LARGE ? 46 : 90
    // Names stand beside the blooms.
    const side = phone ? 62 : 130
    return fit(box, { x: area.x + side, y: area.y + inset, width: area.width - side * 2, height: Math.max(40, area.height - inset * 2 - 20) }, phone ? 2.4 : 3.2)
  }
  const { box, size, view, show, zoomBy, showAll, touchAction, handlers } = useViewport({
    content: WORLD,
    maxK: MAX_ZOOM,
    assumed: ASSUMED,
    scene,
    follow: step > 0,
    home: frame,
    open: (current) => openArea(current, !inYears),
    // The Pacific is empty, and the year stands there. A family and its names may need more room than the land.
    ...(inYears ? { slack: 480 } : { least: 0.6 }),
  })

  const phone = size.width < PHONE
  const target = frame(size, scene)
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
    const settle = (some: Map<string, { x: number; y: number }>) => some.forEach((spot, id) => spots.set(id, spot))
    if (!inYears) {
      // Only the family is kept in sight. A strain outside the picture must not be drawn at its edge.
      const area = openArea(size, true)
      const edge = { x: area.x + 8, y: area.y + 8, width: area.width - 16, height: area.height - 16 }
      settle(plantOut(plants.filter(({ id }) => !family.has(id)), { gap: 1 / k }))
      settle(plantOut(plants.filter(({ id }) => family.has(id)), { ...room, ...(phone && { walls: [] }), frame: toMap(edge) }))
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
      settle(plantOut(blooming.filter(inSight), { ...room, frame: toMap({ x: -400, y: TOP, width: size.width + 800, height: size.height - TOP - 6 }) }))
      const away = blooming.filter((plant) => !inSight(plant))
      const radiusOf = new Map(away.map(({ id, y, r }) => [id, { r, above: y * k + target.y <= 0, below: y * k + target.y >= size.height }]))
      plantOut(away, { gap: 1 / k }).forEach(({ x, y }, id) => {
        const { r, above, below } = radiusOf.get(id)!
        // Not half a bloom at the edge.
        spots.set(id, { x, y: above ? Math.min(y, -target.y / k - r) : below ? Math.max(y, (size.height - target.y) / k + r) : y })
      })
    }
    return new Map(plants.map(({ id, r }) => [id, { ...spots.get(id)!, r, hidden: hidden.has(id) }]))
  }, [shown, lit, fresh, family, selectedId, inYears, nodeOf, phone, size, target.k, target.x, target.y])

  /** The scale names are laid out for. It follows the zoom in a few steps, so that names rest while the map moves. */
  const zoomed = Math.round(Math.log(view.k / target.k) * 2.5) / 2.5
  /** The view of a crowd that was opened. Its names are laid out for that window. */
  const [crowdView, setCrowdView] = useState<View | null>(null)
  const opened = inYears && crowdView && Math.abs(view.k / crowdView.k - 1) < 0.02 ? crowdView : null
  const scale = opened?.k ?? target.k * Math.exp(zoomed)
  const finished = steps !== undefined && step >= steps.length
  // Not before the window has been measured: what the server draws is a guess.
  const measured = size !== ASSUMED
  const signs = useMemo(
    () =>
      finished && measured && zoomed <= 0
        ? groups.map((ids) => {
            const names = ids.map((id) => areaOf(nodeOf.get(id)!))
            const count = (name: string) => names.filter((one) => one === name).length
            const name = names.reduce((best, one) => (count(one) > count(best) ? one : best))
            const spots = ids.map((id) => garden.get(id)!)
            return { ids, name: count(name) === names.length ? name : `${name} and around`, x: spots.reduce((sum, { x }) => sum + x, 0) / spots.length, y: Math.max(...spots.map(({ y, r }) => y + r)) }
          })
        : [],
    [finished, measured, zoomed, groups, nodeOf, garden],
  )
  const tags = useMemo(() => {
    const all = steps !== undefined && step >= steps.length
    const wanted = inYears ? (all ? [] : fresh) : [...family]
    const must = wanted.length <= (phone ? 4 : 9) || zoomed > 0 || !inYears ? wanted : []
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
      return { ...plant, name, town, must, width: Math.max(textWidth(name, NAME_SIZE * 1.12), textWidth(town, PLACE_SIZE)) + 4, height: NAME_SIZE * 1.15 + (town ? PLACE_SIZE * 1.25 : 0) }
    }
    const rest = shown
      .map(({ id }) => id)
      .filter((id) => !must.includes(id) && (zoomed > 0 || (inYears && (all || fresh.includes(id)))))
      .sort((a, b) => (linksOf.get(b) ?? 0) - (linksOf.get(a) ?? 0))
    const requests = [...must.toSorted((a, b) => Number(b === selectedId) - Number(a === selectedId)).flatMap((id) => ask(id, true)), ...rest.flatMap((id) => ask(id, false))]
    // Only the resting scale has edges: a visitor who zooms in moves about.
    const free = openArea(size, !inYears)
    const at = opened ?? target
    const edge = { x: free.x + 8 - at.x, y: TOP - 20 - at.y, width: free.width - 16, height: inYears ? size.height - TOP + 14 : free.height }
    const walls = [
      ...wallsOf(size, !inYears).map((wall) => ({ ...wall, x: wall.x - at.x, y: wall.y - at.y })),
      // The buttons above the line of the years, and the round one that opens the search.
      ...(phone ? [{ x: size.width - 70 - at.x, y: 110 - at.y, width: 70, height: 70 }] : []),
      ...(inYears && size.width < LARGE ? [{ x: size.width - 90 - at.x, y: size.height - 340 - at.y, width: 90, height: 170 }] : []),
      ...signs.map(({ x, y }) => ({ x: x * scale - 100, y: y * scale + 2, width: 200, height: 52 })),
    ]
    const boxes = nameTags(requests, plants, opened || zoomed === 0 ? { frame: edge, walls } : {})
    return requests.flatMap(({ id, name, town, x, y, r }) => {
      const box = boxes.get(id)
      if (!box) return []
      const middle = box.x + box.width / 2 - x
      const side: 'start' | 'middle' | 'end' = Math.abs(middle) < box.width * 0.35 ? 'middle' : middle > 0 ? 'start' : 'end'
      return { id, name, town, r, side, box: { ...box, x: box.x - x, y: box.y - y } }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as above: the place of the view does not matter while it flies
  }, [garden, signs, shown, lit, fresh, family, inYears, steps, step, nodeOf, linksOf, selectedId, phone, size.width, size.height, scale, zoomed, scene, opened])
  const openCrowd = (ids: string[]) => {
    const spots = ids.flatMap((id) => garden.get(id) ?? [])
    const around = boxAround(spots.flatMap(({ x, y, r }) => [{ x: x - r, y: y - r }, { x: x + r, y: y + r }]))
    const room = openArea(size, false)
    const side = phone ? 14 : 130
    if (around) setCrowdView(show(fit(around, { x: room.x + side, y: TOP, width: room.width - side * 2, height: size.height - TOP - foot(size) - 20 }, MAX_ZOOM)))
  }
  const tagged = new Set(tags.map(({ id }) => id))

  const routes = (inYears ? crossings : lineage.edges).flatMap((edge) => {
    if (inYears ? !lit.has(edge.child) : !family.has(edge.parent) || !family.has(edge.child)) return []
    const from = garden.get(edge.parent)
    const to = garden.get(edge.child)
    return from && to ? [{ edge, from, to }] : []
  })

  /** A finger cannot tell the blooms of a crowd apart, so its first tap opens the crowd. */
  const pick = (id: string, event: MouseEvent) => {
    const touch = (event.nativeEvent as Partial<PointerEvent>).pointerType === 'touch'
    const crowd = groups.find((ids) => ids.includes(id))
    const spot = garden.get(id)
    if (inYears && touch && crowd && spot && spot.r * view.k < 21 && view.k < MAX_ZOOM * 0.95) openCrowd(crowd)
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
    const { left, top } = event.currentTarget.getBoundingClientRect()
    let best: { id: string; away: number } | null = null
    for (const [id, { x, y, r }] of garden) {
      if (inYears && !lit.has(id)) continue
      const away = Math.hypot(x * view.k + view.x - (event.clientX - left), y * view.k + view.y - (event.clientY - top)) - r * view.k
      if (away < NEAR && away < (best?.away ?? Infinity)) best = { id, away }
    }
    if (best) pick(best.id, event)
  }

  const nameOf = (id: string) => shortName(nodeOf.get(id)?.name ?? id)
  const hovered = pointed && !tagged.has(pointed) ? garden.get(pointed) : null
  const live = (years?.live ?? false) && !still
  /** Nothing hides once the reader has moved the map. */
  const resting = zoomed === 0 && Math.hypot(view.x - target.x, view.y - target.y) < 80

  return (
    <div className={styles.frame}>
      <div
        ref={box}
        className={styles.map}
        style={{ touchAction }}
        tabIndex={0}
        role="group"
        aria-label={`World map of strain origins. ${inYears ? 'Each bloom stands at the home of a strain, lines run from parent to offspring.' : `${nameOf(selectedId)} and its ancestors are highlighted.`} Arrow keys move the map, plus and minus zoom, zero shows the whole world.`}
        {...handlers}
        onClick={onTap}
      >
        <svg viewBox={`0 0 ${size.width} ${size.height}`} data-night-map="" data-live={live || undefined} data-family={inYears ? undefined : ''} style={{ '--inv': 1 / view.k } as CSSProperties}>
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
                  hidden={spot.hidden && resting}
                  fresh={fresh.includes(id)}
                  turn={Math.max(0, fresh.indexOf(id))}
                  inTabs={tagged.has(id)}
                  onSelect={onPick}
                  onPoint={setPointed}
                />
              )
            })}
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
            {hovered && pointed && (
              <g className={map.anchor} style={{ '--x': `${hovered.x}px`, '--y': `${hovered.y}px` } as CSSProperties}>
                <g className={styles.name} data-pointed="">
                  <text y={-hovered.r * view.k - 9} textAnchor="middle">
                    {nameOf(pointed)}
                  </text>
                </g>
              </g>
            )}
          </g>
        </svg>
      </div>
      {signs.map(({ ids, name, x, y }) => {
        const at = x * view.k + view.x
        const half = textWidth(`${name} ${ids.length}`, 17) / 2 + 26
        // A crowd outside the window waits at its foot.
        const away = at < 0 || at > size.width
        return (
        <button
          key={name}
          type="button"
          className={styles.sign}
          style={{
            left: away ? half + 12 : between(half, at, size.width - half),
            top: away ? size.height - 240 : between(TOP, y * view.k + view.y + 6, size.height - foot(size) - 50),
          }}
          onClick={() => openCrowd(ids)}
        >
          {name} <b>{ids.length}</b>
        </button>
        )
      })}
      <ZoomButtons
        all={
          <>
            <span>Whole world</span>
            <b>World</b>
          </>
        }
        onZoom={zoomBy} onAll={showAll} right={inYears} />
    </div>
  )
}
