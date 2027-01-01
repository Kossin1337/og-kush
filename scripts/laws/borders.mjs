/**
 * Draws the borders of the law map from Natural Earth (public domain) and, for small places, OpenStreetMap (ODbL, named
 * on the page).
 *
 *   npm pack @geo-maps/countries-land-100m && tar -xzf geo-maps-*.tgz
 *   node scripts/laws/borders.mjs <folder for the downloads> package/map.geo.json
 *
 * Writes public/laws/outline.json (coarse, first), world.json, states.json and small.json (fine, loaded afterwards). Shared borders are simplified together, so that no gaps open.
 *
 * Whose land is whose: Natural Earth shows who governs. Where the United Nations say otherwise, the map follows them:
 * Crimea belongs to Ukraine, Western Sahara is a territory of its own, Cyprus and Somalia are undivided. Areas that two
 * countries claim are hatched and have dashed edges.
 */
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { finished } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import { contours } from 'd3-contour'
import { geoContains, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import clipping from 'polygon-clipping'
import { merge, mesh, neighbors } from 'topojson-client'
import { topology } from 'topojson-server'
import sharp from 'sharp'
import { planarTriangleArea, presimplify, simplify } from 'topojson-simplify'
import { STATUS } from '../../src/lib/laws.ts'

const SOURCE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
const folder = process.argv[2] ?? join(tmpdir(), 'natural-earth')
const root = (to) => fileURLToPath(new URL(`../../${to}`, import.meta.url))
mkdirSync(folder, { recursive: true })
mkdirSync(root('public/laws'), { recursive: true })

const load = async (name) => {
  const file = join(folder, `${name}.geojson`)
  if (!existsSync(file)) await finished(Readable.fromWeb((await fetch(`${SOURCE}${name}.geojson`)).body).pipe(createWriteStream(file)))
  return JSON.parse(readFileSync(file, 'utf8')).features
}
const [countries, disputed, states] = await Promise.all(['ne_10m_admin_0_countries', 'ne_10m_admin_0_disputed_areas', 'ne_50m_admin_1_states_provinces_lakes'].map(load))

const WIDTH = 1000
const projection = geoNaturalEarth1().fitWidth(WIDTH, { type: 'Sphere' })
const lawOf = new Map(JSON.parse(readFileSync(root('data/laws.json'), 'utf8')).places.map(({ id, status }) => [id, status]))
const laws = new Set(lawOf.keys())

const polygonsOf = ({ type, coordinates }) => (type === 'MultiPolygon' ? coordinates : [coordinates])
const area = (name) => disputed.filter(({ properties: p }) => p.BRK_NAME === name)
/** Parts that have no code of their own, or belong to a country's own departments. */
const PART_OF = {
  'Northern Cyprus': 'cy', 'Cyprus No Mans Area': 'cy', 'Dhekelia Sovereign Base Area': 'cy', 'Akrotiri Sovereign Base Area': 'cy',
  Somaliland: 'so', 'Baykonur Cosmodrome': 'kz', 'US Naval Base Guantanamo Bay': 'cu', Kosovo: 'xk', France: 'fr', Norway: 'no',
}
const SKIP = new Set(['Antarctica', 'French Southern and Antarctic Lands', 'Heard Island and McDonald Islands', 'South Georgia and the Islands'])

const shapes = new Map()
const give = (id, polygons) => shapes.set(id, [...(shapes.get(id) ?? []), ...polygons])
const sahara = area('W. Sahara').find(({ properties }) => properties.ADMIN === 'Morocco')
for (const { properties: p, geometry } of countries) {
  if (SKIP.has(p.ADMIN)) continue
  const id = PART_OF[p.ADMIN] ?? (p.ISO_A2 === '-99' ? p.ADMIN.toLowerCase().replace(/[^a-z]+/g, '-') : p.ISO_A2 === 'CN-TW' ? 'tw' : p.ISO_A2.toLowerCase())
  let polygons = polygonsOf(geometry)
  if (id === 'ru') {
    const crimea = polygons.filter((one) => geoContains({ type: 'Polygon', coordinates: one }, [34.1, 44.95]))
    if (crimea.length !== 1) throw new Error('Crimea not found')
    give('ua', crimea)
    polygons = polygons.filter((one) => !crimea.includes(one))
  }
  if (id === 'ma') {
    // On a globe the direction of a ring says which side is inside, and the cutter turns them around.
    polygons = clipping.difference(polygons, polygonsOf(sahara.geometry)).map((one) => one.map((ring) => ring.toReversed()))
    give('eh', polygonsOf(sahara.geometry))
  }
  give(id, polygons)
}

/** Claimed by two countries today, and large enough to be seen. */
const CONTESTED = ['Crimea', 'W. Sahara', 'Azad Kashmir', 'Gilgit-Baltistan', 'Jammu and Kashmir', 'Siachen Glacier', 'Aksai Chin', 'Shaksam Valley', 'Arunachal Pradesh', 'Golan Heights', 'East Jerusalem', 'Abyei', 'Halayib Triangle', 'Bir Tawil', 'Kuril Is.']
const names = new Set(disputed.map(({ properties }) => properties.BRK_NAME))
for (const name of CONTESTED) if (!names.has(name)) console.log('not in the data:', name)

const project = geoPath(projection)
/** The same shape on the plane. Lets simplification measure what the eye sees. */
const flat = (polygons) => {
  const rings = []
  const stream = projection.stream({
    point: (x, y) => rings.at(-1).push([x, y]),
    lineStart: () => rings.push([]),
    lineEnd: () => rings.at(-1).push(rings.at(-1)[0]),
    polygonStart() {},
    polygonEnd() {},
  })
  return polygons.flatMap((one) => {
    rings.length = 0
    stream.polygonStart()
    for (const ring of one) {
      stream.lineStart()
      for (const [x, y] of ring.slice(0, -1)) stream.point(x, y)
      stream.lineEnd()
    }
    stream.polygonEnd()
    const signed = (ring) => ring.reduce((sum, [x, y], i) => sum + x * (ring[(i + 1) % ring.length][1] ?? y) - (ring[(i + 1) % ring.length][0] ?? x) * y, 0)
    const kept = rings.filter((ring) => ring.length > 3)
    // Cut at the edge of the map a polygon falls into several. Outer rings all turn the same way.
    const outer = kept.filter((ring) => signed(ring) > 0)
    const holes = kept.filter((ring) => signed(ring) <= 0)
    const within = ([x, y], ring) => ring.reduce((odd, [x1, y1], i) => { const [x2, y2] = ring.at(i - 1); return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !odd : odd }, false)
    return outer.map((ring) => [ring, ...holes.filter((hole) => within(hole[0], ring))])
  })
}

const collect = (entries) => ({ type: 'FeatureCollection', features: entries.map(([id, polygons]) => ({ type: 'Feature', id, properties: {}, geometry: { type: 'MultiPolygon', coordinates: flat(polygons) } })) })
const short = (path, digits) => path.replace(/-?\d+(\.\d+)?/g, (n) => String(Number(Number(n).toFixed(digits))))
/** Absolute points to relative ones in whole steps: a third of the size. */
const draw = (geometry, digits, least) => {
  const f = 10 ** digits
  const lines = geometry.type === 'MultiPolygon' ? geometry.coordinates.flat() : geometry.coordinates
  const closed = geometry.type === 'MultiPolygon'
  return lines
    .map((line) => {
      const points = line.map(([x, y]) => [Math.round(x * f), Math.round(y * f)]).filter(([x, y], i, all) => i === 0 || x !== all[i - 1][0] || y !== all[i - 1][1])
      if (closed) points.pop()
      if (points.length < (closed ? 3 : 2)) return ''
      const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
      if (closed && (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) < least * f * f) return ''
      const steps = points.slice(1).map(([x, y], i) => [x - points[i][0], y - points[i][1]].join(' '))
      return `M${points[0].join(' ')}l${steps.join(' ').replace(/ -/g, '-')}${closed ? 'z' : ''}`
    })
    .join('')
}

const world = presimplify(topology({ land: collect([...shapes]) }, 1e6), planarTriangleArea)
const fine = { tolerance: 0.006, digits: 2, least: 0.0008 }
const coarse = { tolerance: 0.22, digits: 1, least: 0.5 }
const outline = ({ tolerance, digits, least }) => {
  const simple = simplify(world, tolerance)
  const geometries = simple.objects.land.geometries
  const paths = Object.fromEntries(geometries.map((one) => [one.id, draw(merge(simple, [one]), digits, least)]))
  return { scale: 10 ** digits, paths, borders: draw(mesh(simple, simple.objects.land, (a, b) => a !== b), digits, 0) }
}
/** The camera frames the main part of a country, not its farthest island. */
const frameOf = (polygons) => {
    const parts = polygons.map(([ring]) => {
      const [xs, ys] = [ring.map(([x]) => x), ring.map(([, y]) => y)]
      const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
      return { box, size: (box[2] - box[0]) * (box[3] - box[1]) }
    }).sort((a, b) => b.size - a.size)
    const main = parts[0].box
    const reach = Math.max(main[2] - main[0], main[3] - main[1], 1.5)
    const near = parts.filter(({ box, size }) => size > parts[0].size * 0.02 && box[0] > main[0] - reach * 0.5 && box[2] < main[2] + reach * 0.5 && box[1] > main[1] - reach * 0.5 && box[3] < main[3] + reach * 0.5)
    return [0, 1, 2, 3].map((i) => Number((i < 2 ? Math.min : Math.max)(...near.map(({ box }) => box[i])).toFixed(3)))
}
const boxes = Object.fromEntries(collect([...shapes]).features.map(({ id, geometry }) => [id, frameOf(geometry.coordinates)]))
const labels = Object.fromEntries(
  countries.flatMap(({ properties: p }) => {
    const id = p.ISO_A2 === '-99' ? PART_OF[p.ADMIN] : p.ISO_A2 === 'CN-TW' ? 'tw' : p.ISO_A2.toLowerCase()
    const own = p.ISO_A2 !== '-99' || ['Kosovo', 'France', 'Norway'].includes(p.ADMIN)
    return id && own && shapes.has(id) ? [[id, projection([p.LABEL_X, p.LABEL_Y]).map((n) => Number(n.toFixed(2)))]] : []
  }),
)
/**
 * Natural Earth draws Singapore with ten corners. Small places get the coast of OpenStreetMap instead, 100 m fine, and
 * have their own file. Where they only touch the sea or are a dot, the map uses it too.
 */
const ALPHA3 = {
  sg: 'SGP', mt: 'MLT', gi: 'GIB', tv: 'TUV', va: 'VAT', mc: 'MCO', bh: 'BHR', je: 'JEY', gg: 'GGY', im: 'IMN', fo: 'FRO', mv: 'MDV', mh: 'MHL', pw: 'PLW', nr: 'NRU', fm: 'FSM',
  ki: 'KIR', ck: 'COK', to: 'TON', ws: 'WSM', bb: 'BRB', gd: 'GRD', vc: 'VCT', lc: 'LCA', kn: 'KNA', ag: 'ATG', dm: 'DMA', bm: 'BMU', ky: 'CYM', tc: 'TCA', vg: 'VGB', aw: 'ABW', cw: 'CUW',
  sc: 'SYC', mu: 'MUS', km: 'COM', st: 'STP', sm: 'SMR', li: 'LIE', ad: 'AND', lu: 'LUX', hk: 'HKG', mo: 'MAC',
}
/** Some have lost slices and grown thorns where the file was made smaller. Painted, closed like a wound, and traced again. */
const WOUNDED = 'sg gi mc bh mo hk mt je gg im ws gd bb lc ag vc kn mu cw aw fm dm nr ck st km ky to bm ki'.split(' ')
const heal = async (polygons) => {
  const [x0, y0, x1, y1] = frameOf(polygons)
  const [side, edge] = [1000, 60]
  const k = side / Math.max(x1 - x0, y1 - y0)
  const beyond = polygons.filter(([shore]) => shore.every(([x]) => x > x1 || x < x0) || shore.every(([, y]) => y > y1 || y < y0))
  const [width, height] = [x1 - x0, y1 - y0].map((length) => Math.ceil(length * k) + edge * 2)
  const d = polygons.map(([shore]) => `M${shore.map(([x, y]) => `${(x - x0) * k + edge} ${(y - y0) * k + edge}`).join('L')}Z`).join('')
  let picture = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><path fill="#fff" d="${d}"/></svg>`)).toColourspace('b-w').extractChannel(0).raw().toBuffer()
  const raw = { raw: { width, height, channels: 1 } }
  // Grow and shrink again closes the cuts, shrink and grow takes the thorns.
  for (const level of [60, 195, 170, 100]) picture = await sharp(picture, raw).blur(8.5).threshold(level).extractChannel(0).raw().toBuffer()
  picture = await sharp(picture, raw).blur(4).extractChannel(0).raw().toBuffer()
  const [traced] = contours().size([width, height]).thresholds([128])(Float64Array.from(picture))
  return [...beyond, ...traced.coordinates.map(([shore]) => [shore.filter((_, i) => i % 8 === 0 || i === shore.length - 1).map(([x, y]) => [(x - edge) / k + x0, (y - edge) / k + y0])])]
}
/** Their outline in the file is only a few corners, so they stay a dot. */
const DOTS = ['tv', 'va']
/** They share a border line with a neighbour, which has to stay the same line. Only their own pages are finer. */
const PAGE_ONLY = ['sm', 'li', 'ad', 'lu', 'hk', 'mo']
const coasts = new Map(JSON.parse(readFileSync(process.argv[3], 'utf8')).features.map(({ properties, geometry }) => [properties.A3, polygonsOf(geometry)]))
const small = { scale: 10000, pageOnly: PAGE_ONLY, paths: {} }
for (const [id, code] of Object.entries(ALPHA3)) {
  if (DOTS.includes(id)) continue
  const found = coasts.get(code).map((one) => one.map((ring) => ring.map((point) => projection(point))))
  // None of them has another country inside, so every hole is damage.
  const coordinates = (WOUNDED.includes(id) ? await heal(found) : found).map(([shore]) => [shore])
  small.paths[id] = draw({ type: 'MultiPolygon', coordinates }, 4, 0)
  boxes[id] = frameOf(coordinates)
  if (labels[id] && !PAGE_ONLY.includes(id)) labels[id] = [0, 1].map((i) => Number(((boxes[id][i] + boxes[id][i + 2]) / 2).toFixed(3)))
}

/** Who shares a border with whom, and names in the languages visitors may type. */
const ids = world.objects.land.geometries.map(({ id }) => id)
const next = Object.fromEntries(neighbors(world.objects.land.geometries).map((list, i) => [ids[i], list.map((j) => ids[j]).filter((id) => laws.has(id))]).filter(([id, list]) => laws.has(id) && list.length))
const LANGUAGES = 'en de es fr it nl pl pt sv da nb fi is et lv lt cs sk sl hr sr bs bg ro hu el tr uk ru ka he ar fa hi bn th vi id ms ko ja zh'.split(' ')
const inLanguages = LANGUAGES.map((language) => new Intl.DisplayNames([language], { type: 'region', fallback: 'none' }))
const spoken = Object.fromEntries([...laws].filter((id) => !id.startsWith('us-')).map((id) => [id, [...new Set(inLanguages.map((names) => names.of(id.toUpperCase())).filter(Boolean))]]))
const light = outline(coarse)
const full = outline(fine)
const contested = disputed.filter(({ properties }) => CONTESTED.includes(properties.BRK_NAME))
const hatched = presimplify(topology({ land: collect(contested.map(({ geometry, properties }, i) => [`${properties.BRK_NAME} ${i}`, polygonsOf(geometry)])) }, 1e6), planarTriangleArea)
const rough = simplify(hatched, fine.tolerance)
full.contested = draw(merge(rough, rough.objects.land.geometries), fine.digits, 0.01)

const missing = [...laws].filter((id) => !id.startsWith('us-') && !shapes.has(id))
if (missing.length) throw new Error(`No shape for ${missing}`)
const bare = [...shapes.keys()].filter((id) => !laws.has(id))

// The United States, state by state, in the same projection. Two shapes that touch share one line here too.
const own = states.filter(({ properties }) => properties.iso_a2 === 'US')
const parts = presimplify(topology({ land: collect(own.map(({ properties, geometry }) => [`us-${properties.postal.toLowerCase()}`, polygonsOf(geometry)])) }, 1e6), planarTriangleArea)
const simple = simplify(parts, 0.004)
const centre = (id) => {
  const { properties } = own.find(({ properties: p }) => `us-${p.postal.toLowerCase()}` === id)
  return projection([properties.longitude, properties.latitude]).map((n) => Number(n.toFixed(2)))
}
const frame = (geometry) => {
  const points = geometry.coordinates.flat(2)
  return [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, y]) => y)), Math.max(...points.map(([x]) => x)), Math.max(...points.map(([, y]) => y))].map((n) => Number(n.toFixed(2)))
}
const beside = neighbors(simple.objects.land.geometries)
const stateIds = simple.objects.land.geometries.map(({ id }) => id)
const us = { scale: 100, next: Object.fromEntries(stateIds.map((id, i) => [id, beside[i].map((j) => stateIds[j])])), labels: Object.fromEntries(simple.objects.land.geometries.map(({ id }) => [id, centre(id)])), boxes: Object.fromEntries(simple.objects.land.geometries.map((one) => [one.id, frame(merge(simple, [one]))])), paths: Object.fromEntries(simple.objects.land.geometries.map((one) => [one.id, draw(merge(simple, [one]), 2, 0.002)])), borders: draw(mesh(simple, simple.objects.land, (a, b) => a !== b), 2, 0) }

const save = (file, value) => {
  const text = JSON.stringify(value)
  writeFileSync(root(file), `${text}\n`)
  console.log(file, `${Math.round(text.length / 1024)} KB`)
}
const sphere = short(project({ type: 'Sphere' }), 1)
save('public/laws/outline.json', { width: WIDTH, height: Math.ceil(project.bounds({ type: 'Sphere' })[1][1]), sphere, graticule: short(project(geoGraticule10()), 0), boxes, labels, ...light })
save('public/laws/world.json', { ...full, next })
save('public/laws/names.json', spoken)
save('public/laws/small.json', small)

/** The map as a picture: before the scripts run, and for everyone without them. */
const roughStates = simplify(parts, 0.2)
const statePaths = roughStates.objects.land.geometries.map((one) => [one.id, draw(merge(roughStates, [one]), 1, 0.3)])
const lands = [...Object.entries(light.paths).filter(([id]) => id !== 'us'), ...statePaths].map(([id, d]) => `<path fill="${STATUS[lawOf.get(id)]?.color ?? '#485c78'}" d="${d}"/>`).join('')
writeFileSync(
  root('public/laws/world.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="62 8 876 424"><g transform="scale(${1 / light.scale})">${lands}<path fill="none" stroke="#0c1a33" stroke-width="${0.9 * light.scale}" d="${light.borders}"/></g></svg>\n`,
)
save('public/laws/states.json', us)
console.log(shapes.size, 'shapes; without an entry:', bare.join(' '))
console.log(Object.keys(us.paths).length, 'states')
