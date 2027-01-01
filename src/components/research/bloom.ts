/** Turning by the golden angle packs marks evenly, the way a flower head packs its seeds. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** Distance between neighbouring marks, with a mark 1 wide. */
export const SPACING = 0.62

/** Centre of the mark at `index`, counted from the middle outwards. Rounded, so server and browser agree. */
export function seedAt(index: number): [number, number] {
  const radius = SPACING * Math.sqrt(index + 0.35)
  const angle = index * GOLDEN
  return [Math.cos(angle) * radius, Math.sin(angle) * radius].map((n) => Math.round(n * 1000) / 1000) as [number, number]
}

/** Radius of a bloom with `count` marks. */
export const bloomRadius = (count: number): number => SPACING * Math.sqrt(Math.max(count, 1)) + 0.55

/* ---------- Arranging the whole library ---------- */

/** The field every arrangement fits into, measured in marks. */
export const FIELD: Field = { width: 28, height: 20 }
/** For a low window: all blooms in one row on one ground, names in one line. */
export const ROW: Field = { width: 48, height: 15 }
export interface Field {
  width: number
  height: number
}
/** In a row, no column is narrower than its count and name, here from the letters in it. */
const nameWidth = (letters: number) => letters * 0.74 + 2.3
/** Room under a bloom for its count and name. */
const LABEL = 2.9
const GAP = 1.4

export interface Heap {
  key: string
  ids: string[]
}

export interface Arrangement {
  /** Centre of every mark. */
  spots: Map<string, [x: number, y: number]>
  /** Where each heap's label starts, below its marks. */
  labels: { key: string; x: number; y: number }[]
  /** Size of a mark. */
  scale: number
}

const round = (value: number) => Math.round(value * 100) / 100

/** One flower head per heap. The largest stands on the left, the others share two columns beside it. */
export function arrangeBlooms(heaps: Heap[]): Arrangement {
  const filled = heaps.filter(({ ids }) => ids.length > 0)
  const largest = filled.reduce<Heap | undefined>((best, heap) => (best && best.ids.length >= heap.ids.length ? best : heap), undefined)
  if (!largest) return { spots: new Map(), labels: [], scale: 1 }
  const size = (heap: Heap) => bloomRadius(heap.ids.length) * 2
  const rest = filled.filter((heap) => heap !== largest)
  const columns = [[largest], rest.filter((_, index) => index % 2 === 0), rest.filter((_, index) => index % 2 === 1)].filter(
    (column) => column.length > 0,
  )
  const widths = columns.map((column) => Math.max(...column.map(size)))
  const heights = columns.map((column) => column.reduce((sum, heap) => sum + size(heap) + LABEL, 0) + GAP * (column.length - 1))
  const width = widths.reduce((sum, value) => sum + value, 0) + GAP * 2 * (columns.length - 1)
  const scale = Math.min(FIELD.width / width, FIELD.height / Math.max(...heights), 1.25)

  const spots: Arrangement['spots'] = new Map()
  const labels: Arrangement['labels'] = []
  // Spare width goes between the columns.
  const gap = columns.length > 1 ? (FIELD.width - scale * widths.reduce((sum, value) => sum + value, 0)) / (columns.length - 1) : 0
  let left = 0
  columns.forEach((column, index) => {
    const spare = (FIELD.height - heights[index]! * scale) / column.length
    let top = spare / 2
    for (const heap of column) {
      const radius = bloomRadius(heap.ids.length) * scale
      const x = left + (widths[index]! * scale) / 2
      heap.ids.forEach((id, place) => {
        const [dx, dy] = seedAt(place)
        spots.set(id, [round(x + dx * scale), round(top + radius + dy * scale)])
      })
      labels.push({ key: heap.key, x: round(x), y: round(top + radius * 2) })
      top += radius * 2 + (LABEL + GAP) * scale + spare
    }
    left += widths[index]! * scale + gap
  })
  return { spots, labels, scale: round(scale) }
}

/** Every bloom beside the next, all standing on the same line. */
export function arrangeRow(heaps: (Heap & { name: string })[], { width, height }: Field = ROW): Arrangement {
  const filled = heaps.filter(({ ids }) => ids.length > 0)
  if (filled.length === 0) return { spots: new Map(), labels: [], scale: 1 }
  const size = (heap: Heap) => bloomRadius(heap.ids.length) * 2
  // Names keep their size when the blooms shrink, so only the blooms give way.
  const scale = [1.25, 1.15, 1.05, 0.95, 0.85, 0.75, 0.65, 0.55].find(
    (tried) => filled.reduce((sum, heap) => sum + Math.max(size(heap) * tried, nameWidth(heap.name.length)), 0) <= width && Math.max(...filled.map(size)) * tried <= height - LABEL,
  ) ?? 0.45
  const widths = filled.map((heap) => Math.max(size(heap) * scale, nameWidth(heap.name.length)))
  const gap = (width - widths.reduce((sum, value) => sum + value, 0)) / filled.length
  const ground = height - LABEL
  const spots: Arrangement['spots'] = new Map()
  let left = gap / 2
  const labels = filled.map((heap, index) => {
    const x = left + widths[index]! / 2
    left += widths[index]! + gap
    heap.ids.forEach((id, place) => {
      const [dx, dy] = seedAt(place)
      spots.set(id, [round(x + dx * scale), round(ground - (size(heap) * scale) / 2 + dy * scale)])
    })
    return { key: heap.key, x: round(x), y: ground }
  })
  return { spots, labels, scale: round(scale) }
}

/** One column per year, stacked from the ground. Everything before `first` shares two columns at the left. */
export function arrangeYears(papers: { id: string; year: number | null }[], first: number, last: number, field: Field = FIELD): Arrangement {
  const columns = last - first + 1
  const early = papers.filter(({ year }) => (year ?? 0) < first)
  const ofYear = (year: number) => papers.filter((paper) => paper.year === year)
  const years = Array.from({ length: columns }, (_, index) => first + index)
  const tallest = Math.max(Math.ceil(early.length / 2), ...years.map((year) => ofYear(year).length))
  const step = field.width / (columns + 2.5)
  const rise = Math.min(step, (field.height - LABEL) / tallest)
  const ground = field.height - LABEL
  const spots: Arrangement['spots'] = new Map()
  early.forEach(({ id }, index) => spots.set(id, [round(step * ((index % 2) + 0.5)), round(ground - rise * (Math.floor(index / 2) + 0.5))]))
  years.forEach((year, column) =>
    ofYear(year).forEach(({ id }, index) => spots.set(id, [round(step * (column + 3)), round(ground - rise * (index + 0.5))])),
  )
  return {
    spots,
    labels: [
      { key: 'early', x: round(step), y: ground },
      ...years.map((year, column) => ({ key: String(year), x: round(step * (column + 3)), y: ground })),
    ],
    scale: round(Math.min(step, rise) * 0.98),
  }
}

/** The closest mark in the direction of an arrow key, or nothing at the edge. */
export function nextSpot(spots: Arrangement['spots'], from: string, key: string): string | null {
  const start = spots.get(from)
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key]
  if (!start || !direction) return null
  let best: string | null = null
  let distance = Infinity
  for (const [id, [x, y]] of spots) {
    const dx = x - start[0]
    const dy = y - start[1]
    const along = dx * direction[0]! + dy * direction[1]!
    const aside = Math.abs(dx * direction[1]!) + Math.abs(dy * direction[0]!)
    if (along <= 0.05) continue
    const cost = along + aside * 2.5
    if (cost < distance) [best, distance] = [id, cost]
  }
  return best
}

/** The mark under a finger or pointer, if one is near enough. */
export function spotAt(spots: Arrangement['spots'], x: number, y: number, reach = 1.6): string | null {
  let best: string | null = null
  let distance = reach
  for (const [id, [sx, sy]] of spots) {
    const away = Math.hypot(sx - x, sy - y)
    if (away < distance) [best, distance] = [id, away]
  }
  return best
}
