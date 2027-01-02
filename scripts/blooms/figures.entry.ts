/** Runs in the page that figures.mjs opens: toy people, animals, cells and papers for the evidence on the terpene pages. */
import {
  CircleGeometry, Color, CylinderGeometry, DoubleSide, Euler, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  NeutralToneMapping, PerspectiveCamera, Quaternion, Scene, type BufferGeometry, Vector2, Vector3, WebGLRenderer, CanvasTexture, Box3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { type Figure, figureFor, paperFigure, SUBJECT_FIGURE } from '@/components/research/crowds'
import { findingsFor } from '@/components/terpenes/findings'
import { papers, terpenes } from '@/lib/data'
import type { LibraryPaper } from '@/lib/paperFilters'
import { ball, Kit, mix, press, rod, smooth, spun, type Triple } from '@/components/three/smells/kit'
import { createRng } from '@/components/three/random'
import { lightStudio } from '@/components/three/studio'

const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setClearColor(0x000000, 0)
renderer.toneMapping = NeutralToneMapping
const scene = new Scene()
lightStudio(renderer, scene)
const skin = new MeshStandardMaterial({ roughness: 0.42, vertexColors: true, side: DoubleSide })

// A soft round shadow to stand on.
const spot = document.createElement('canvas')
spot.width = spot.height = 128
const ink = spot.getContext('2d')!
const fade = ink.createRadialGradient(64, 64, 0, 64, 64, 64)
fade.addColorStop(0, 'rgba(3,24,12,.55)')
fade.addColorStop(0.5, 'rgba(3,24,12,.3)')
fade.addColorStop(1, 'rgba(3,24,12,0)')
ink.fillStyle = fade
ink.fillRect(0, 0, 128, 128)
const shade = new MeshBasicMaterial({ map: new CanvasTexture(spot), transparent: true, depthWrite: false, toneMapped: false })
const flat = new CircleGeometry(1, 24).rotateX(-Math.PI / 2)

/** Looks at everything in the group and fits it into the square. */
function shoot(group: Group, size: number, from: Triple): string {
  renderer.setSize(size, size, false)
  const camera = new PerspectiveCamera(18, 1, 0.1, 400)
  const middle = new Box3().setFromObject(group).getCenter(new Vector3())
  const radius = new Box3().setFromObject(group).getSize(new Vector3()).length() / 2
  camera.position.set(...from).normalize().multiplyScalar(radius * 7.4).add(middle)
  camera.lookAt(middle)
  scene.add(group)
  renderer.render(scene, camera)
  scene.remove(group)
  return renderer.domElement.toDataURL()
}

/** One unit tall, standing on the ground. White, so that the instance gives the colour. */
function person(eyes: boolean): BufferGeometry {
  const kit = new Kit()
  const fine = eyes ? 32 : 12
  kit.add(spun([[0, 0], [0.2, 0.005], [0.245, 0.05], [0.25, 0.2], [0.235, 0.36], [0.17, 0.5], [0.07, 0.57], [0, 0.575]], fine), '#ffffff')
  kit.add(ball(fine, eyes ? 24 : 9), '#ffffff', { at: [0, 0.76, 0], scale: 0.215 })
  if (eyes) for (const side of [-1, 1]) kit.add(ball(12, 8), '#082c18', { at: [side * 0.075, 0.785, 0.197], scale: [0.022, 0.03, 0.014] })
  const body = kit.done()
  body.computeBoundingBox()
  const { min, max } = body.boundingBox!
  body.translate(0, -min.y, 0).scale(1 / (max.y - min.y), 1 / (max.y - min.y), 1 / (max.y - min.y))
  return body
}

/** Every crowd the site shows, once. */
const library = papers as LibraryPaper[]
const shown: Figure[] = [
  ...terpenes.flatMap((terpene) => findingsFor(terpene, library).map((finding) => figureFor(finding, terpene.id))),
  ...library.map(paperFigure),
]
const crowds = [...new Map(shown.flatMap(({ file, people }) => (file && people ? [[file, { file, ...people }] as const] : []))).values()]
if (!crowds.some(({ file }) => file === SUBJECT_FIGURE.people)) crowds.push({ file: SUBJECT_FIGURE.people, figures: 1, marked: 0, tone: 'dark' })

const COLOURS = { light: ['#f2f8ea', '#06361c'], dark: ['#0e6a3a', '#fbfff4'], pale: ['#0e6a3a', '#ff5a24'] }

/** Everybody who took part, standing in a circle that grows from its middle. */
function crowd({ figures: n, marked, tone }: (typeof crowds)[number], size: number): string {
  const colours = COLOURS[tone]
  const group = new Group()
  const people = new InstancedMesh(person(n < 400), skin, n)
  const shadows = new InstancedMesh(flat, shade, n)
  // The marked ones stand spread out among the others, as they would.
  const places = Array.from({ length: n }, (_, i) => i)
  const random = createRng(n)
  for (let i = places.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[places[i], places[j]] = [places[j]!, places[i]!]
  }
  const chosen = new Set(places.slice(0, marked))
  const [matrix, turn] = [new Matrix4(), new Quaternion()]
  const gap = n > 400 ? 0.37 : 0.43
  for (let i = 0; i < n; i++) {
    const r = gap * Math.sqrt(i + (n < 4 ? 0.35 : 0.5)) * (n < 60 ? 1.12 : 1)
    const a = i * 2.399963 + 0.6
    const noise = Math.sin(i * 12.9898) * 43758.5453
    const wobble = noise - Math.floor(noise)
    // Steps out of the pattern, so that a large crowd looks like one.
    const stray = n > 400 ? 0.3 : n > 60 ? 0.15 : 0.05
    const at = new Vector3(Math.cos(a) * r + (random() - 0.5) * 2 * stray, 0, Math.sin(a) * r + (random() - 0.5) * 2 * stray)
    const height = (0.9 + wobble * 0.2) * (1)
    people.setMatrixAt(i, matrix.compose(at, turn.setFromEuler(new Euler(0, (wobble - 0.5) * 0.9, 0)), new Vector3(1, height, 1).multiplyScalar(0.98)))
    people.setColorAt(i, new Color(colours[chosen.has(i) ? 1 : 0]).multiplyScalar(1 - 0.12 * random()))
    shadows.setMatrixAt(i, matrix.compose(at.setY(0.004), turn.identity(), new Vector3(0.38, 1, 0.38)))
  }
  group.add(shadows, people)
  const high = n > 400 ? 1.05 : n > 60 ? 0.72 : 0.42
  return shoot(group, size, [0, high, 1])
}

const FUR = { mouse: ['#fbfaf6', '#e9e4dc'], rat: ['#8d8379', '#5f564f'] } as const

function rodent(kind: 'mouse' | 'rat'): BufferGeometry {
  const [light, dark] = FUR[kind]
  const kit = new Kit()
  const rat = kind === 'rat'
  const long = rat ? 1.3 : 1
  const coat = (p: Vector3) => mix(dark, light, smooth(-0.9, 0.5, p.y))
  // Body, highest behind the middle, and a head that runs out into the nose.
  kit.add(press(ball(48, 32), (p) => void (p.y = p.y < 0 ? p.y * 0.86 : p.y * (1 + 0.1 * Math.sin((p.x + 1) * 1.3)))), coat, { at: [-0.25, 0.62, 0], scale: [0.98 * long, 0.64, 0.6] })
  const headAt = rat ? 1.02 : 0.72
  kit.add(press(ball(40, 28), (p) => { const t = smooth(0, 1, p.x); p.y = p.y * (1 - 0.66 * t) - 0.22 * t; p.z *= 1 - 0.66 * t; p.x *= 1 + 0.34 * t }), coat, { at: [headAt, 0.62, 0], scale: [0.52, 0.44, 0.41] })
  kit.add(ball(20, 14), '#f48fa4', { at: [headAt + 0.69, 0.51, 0], scale: [0.075, 0.065, 0.08] })
  const ear = rat ? 0.2 : 0.31
  for (const side of [-1, 1]) {
    const at: Triple = [headAt - 0.13, 0.95 + ear * 0.45, side * (rat ? 0.27 : 0.33)]
    kit.add(ball(28, 18), coat, { at, turn: [0, side * 0.5 + Math.PI / 2, 0], scale: [ear, ear * 1.05, 0.06] })
    kit.add(ball(28, 18), '#f7a9b8', { at: [at[0] + 0.045, at[1], at[2]! + side * 0.012], turn: [0, side * 0.5 + Math.PI / 2, 0], scale: [ear * 0.72, ear * 0.76, 0.05] })
    kit.add(ball(18, 12), '#1a1210', { at: [headAt + 0.24, 0.7, side * 0.29], scale: 0.064 })
    kit.add(ball(10, 8), '#ffffff', { at: [headAt + 0.27, 0.73, side * 0.335], scale: 0.018 })
    for (const lift of [-0.05, 0.06, 0.16]) {
      kit.add(rod([[headAt + 0.55, 0.52, side * 0.1], [headAt + 0.5, 0.52 + lift, side * 0.38], [headAt + 0.38, 0.5 + lift * 1.7, side * 0.64]], (t) => 0.0085 * (1 - t * 0.7), 8, 5), rat ? '#3f3833' : '#a89f92')
    }
    kit.add(ball(18, 12), '#f3a6b3', { at: [headAt - 0.34, 0.1, side * 0.25], scale: [0.2, 0.09, 0.1] })
    kit.add(ball(18, 12), '#f3a6b3', { at: [-0.52 * long, 0.085, side * 0.36], scale: [0.25, 0.08, 0.11] })
    kit.add(ball(20, 14), coat, { at: [headAt - 0.4, 0.27, side * 0.24], scale: [0.16, 0.24, 0.13] })
    kit.add(ball(24, 16), coat, { at: [-0.55 * long, 0.4, side * 0.37], scale: [0.43, 0.36, 0.24] })
  }
  const back = -1.15 * long
  kit.add(rod([[back + 0.05, 0.45, 0], [back - 0.5, 0.16, 0.12], [back - 0.95, 0.12, 0.42], [back - 1.0, 0.16, 0.85], [back - 0.55, 0.13, 1.08]], (t) => 0.085 * (1 - t * 0.78), 48, 10), rat ? '#d99a9a' : '#f3a6b3')
  return kit.done()
}

function animals(kinds: ('mouse' | 'rat')[], size: number): string {
  const group = new Group()
  kinds.forEach((kind, i) => {
    const body = rodent(kind)
    body.computeBoundingBox()
    const mesh = new Mesh(body, skin)
    const both = kinds.length > 1
    const scale = kind === 'rat' ? 1.18 : both ? 0.78 : 1
    mesh.scale.setScalar(scale)
    mesh.rotation.y = both ? (i === 0 ? -0.55 : -0.35) : -0.5
    mesh.position.set(both ? (i === 0 ? 0.52 : -0.2) : 0, -body.boundingBox!.min.y * scale, both ? (i === 0 ? 0.72 : -0.62) : 0)
    const shadow = new Mesh(flat, shade)
    shadow.scale.set(0.98 * scale, 1, 0.62 * scale)
    shadow.position.set(mesh.position.x + 0.12 * scale, 0.004, mesh.position.z)
    shadow.rotation.y = mesh.rotation.y
    group.add(shadow, mesh)
  })
  return shoot(group, size, [0.12, 0.42, 1])
}

const COAT = { dog: ['#e2ab63', '#a8682c', '#fff3dc'], cat: ['#7d8791', '#4b545e', '#fbfaf6'] } as const

/** A dog with hanging ears or a cat with standing ones. Both look over their shoulder at the reader. */
function pet(kind: 'dog' | 'cat'): BufferGeometry {
  const [light, dark, white] = COAT[kind]
  const kit = new Kit()
  const dog = kind === 'dog'
  const coat = (p: Vector3) => mix(dark, light, smooth(-0.9, 0.6, p.y))
  // The cat wears stripes.
  const back = (p: Vector3) => (dog || p.y < 0 ? coat(p) : mix(dark, light, smooth(-0.25, 0.25, Math.sin(p.x * 17))))
  const tall = dog ? 1.02 : 0.86
  kit.add(press(ball(64, 40), (p) => { const slim = 1 - 0.2 * smooth(0.3, -0.5, p.x) * smooth(-1, 0.2, p.x + 0.4); p.y *= p.y < 0 ? slim : 0.94; p.z *= slim }), back, { at: [-0.1, tall, 0], scale: [1.02, 0.46, 0.43] })
  kit.add(ball(32, 24), coat, { at: [0.55, tall + 0.03, 0], scale: [0.46, 0.5, 0.42] })
  kit.add(ball(28, 20), white, { at: [0.78, tall - 0.06, 0], scale: [0.3, 0.4, 0.3] })
  for (const side of [-1, 1]) {
    for (const [x, hip] of [[0.55, 0.2], [-0.72, 0.27]] as const) {
      kit.add(ball(28, 20), coat, { at: [x, tall - 0.16, side * 0.25], scale: [hip, 0.34, 0.18] })
      kit.add(rod([[x, tall - 0.3, side * 0.27], [x + (x < 0 ? -0.07 : 0), 0.42, side * 0.27], [x + 0.02, 0.1, side * 0.27]], (t) => 0.135 - 0.03 * t, 20, 18), coat)
      kit.add(ball(24, 16), white, { at: [x + 0.08, 0.095, side * 0.27], scale: [0.19, 0.11, 0.135] })
    }
  }
  const [hx, hy] = dog ? [1.0, tall + 0.72] : [0.92, tall + 0.6]
  kit.add(rod([[0.58, tall + 0.15, 0], [hx - 0.12, hy - 0.05, 0]], (t) => 0.31 - 0.06 * t, 12, 24), coat)
  // Everything on the head looks towards the reader.
  const look = 0.62
  const on = (x: number, y: number, z: number): Triple => [hx + x * Math.cos(look) - z * Math.sin(look), hy + y, x * Math.sin(look) + z * Math.cos(look)]
  const face = (x: number, y: number, z: number, scale: number | Triple, paint: string | typeof coat, turn: Triple = [0, 0, 0]) =>
    kit.add(ball(32, 24), paint, { at: on(x, y, z), turn: [turn[0], turn[1] - look, turn[2]], scale })
  face(0, 0, 0, dog ? [0.42, 0.4, 0.39] : [0.38, 0.36, 0.42], coat)
  if (dog) {
    face(0.38, -0.12, 0, [0.3, 0.19, 0.22], white)
    face(0.63, -0.02, 0, [0.09, 0.075, 0.1], '#241a15')
    face(0.45, -0.27, 0, [0.12, 0.05, 0.1], '#e8707f')
  } else {
    for (const side of [-1, 1]) face(0.31, -0.13, side * 0.09, [0.13, 0.1, 0.12], white)
    face(0.42, -0.06, 0, [0.04, 0.032, 0.045], '#f48fa4')
  }
  for (const side of [-1, 1]) {
    face(dog ? 0.33 : 0.3, dog ? 0.1 : 0.05, side * (dog ? 0.18 : 0.19), dog ? 0.06 : [0.05, 0.085, 0.075], dog ? '#1a1210' : '#a6e23a')
    if (!dog) face(0.335, 0.05, side * 0.2, [0.03, 0.07, 0.024], '#101a12')
    face(dog ? 0.375 : 0.36, dog ? 0.13 : 0.085, side * (dog ? 0.19 : 0.215), 0.017, '#ffffff')
    if (dog) face(-0.03, 0.02, side * 0.4, [0.17, 0.34, 0.07], dark, [side * -0.22, 0, 0])
    else {
      const ear = (size: number, paint: string, out: number) =>
        kit.add(press(ball(28, 20), (p) => { const t = smooth(-1, 1, p.y); p.x *= 1 - 0.75 * t * t; p.z *= 1 - 0.8 * t * t }), paint, { at: on(out, 0.36, side * 0.25), turn: [side * 0.22, -look, 0], scale: [0.09 * size, 0.24 * size, 0.18 * size] })
      ear(1, dark, 0)
      ear(0.72, '#f7a9b8', 0.045)
      for (const lift of [-0.05, 0.02, 0.09]) kit.add(rod([on(0.38, -0.12, side * 0.12), on(0.38, -0.11 + lift, side * 0.34), on(0.26, -0.13 + lift * 2, side * 0.58)], (t) => 0.008 * (1 - t * 0.7), 8, 5), '#f4f4ee')
    }
  }
  if (dog) {
    kit.add(rod([[-1.02, tall + 0.14, 0], [-1.3, tall + 0.34, 0], [-1.42, tall + 0.66, 0.02], [-1.3, tall + 0.92, 0.05]], (t) => 0.125 - 0.075 * t, 32, 18), (p) => mix(light, white, smooth(tall + 0.68, tall + 0.76, p.y)))
    kit.add(ball(20, 14), white, { at: [-1.3, tall + 0.92, 0.05], scale: 0.05 })
    // A lime collar with a tag.
    kit.add(new CylinderGeometry(0.32, 0.345, 0.1, 48, 1, true), '#32cd32', { at: [hx - 0.25, hy - 0.33, 0], turn: [0, 0, -0.5] })
    kit.add(ball(20, 14), '#f0be0e', { at: [hx + 0.06, hy - 0.5, 0.08], scale: [0.03, 0.075, 0.07] })
  } else {
    kit.add(rod([[-1.0, tall + 0.08, 0], [-1.42, tall + 0.08, 0], [-1.6, tall + 0.5, 0.03], [-1.42, tall + 0.88, 0.05], [-1.5, tall + 1.2, 0.06]], (t) => 0.105 - 0.035 * t, 48, 16), (p) => mix(dark, light, smooth(-0.3, 0.3, Math.sin(p.y * 22))))
    kit.add(ball(20, 14), dark, { at: [-1.5, tall + 1.2, 0.06], scale: 0.071 })
  }
  return kit.done()
}

function pets(kinds: ('dog' | 'cat')[], size: number): string {
  const group = new Group()
  kinds.forEach((kind, i) => {
    const both = kinds.length > 1
    const scale = both && kind === 'cat' ? 0.72 : 1
    const body = pet(kind)
    body.computeBoundingBox()
    const mesh = new Mesh(body, skin)
    mesh.scale.setScalar(scale)
    mesh.rotation.y = -0.45
    mesh.position.set(both ? (i === 0 ? -0.35 : 0.95) : 0, -body.boundingBox!.min.y * scale, both ? (i === 0 ? -0.5 : 0.95) : 0)
    const shadow = new Mesh(flat, shade)
    shadow.scale.set(1.25 * scale, 1, 0.62 * scale)
    shadow.position.set(mesh.position.x, 0.004, mesh.position.z)
    shadow.rotation.y = mesh.rotation.y
    group.add(shadow, mesh)
  })
  return shoot(group, size, [0.12, 0.32, 1])
}

function dish(): Kit {
  const kit = new Kit()
  const rim: [number, number][] = [[0.94, 0], [0.99, 0.02], [1, 0.1], [1, 0.24], [0.985, 0.27], [0.965, 0.24], [0.96, 0.1], [0.94, 0.05]]
  kit.add(spun(rim, 96), '#f6fbff')
  kit.add(new CylinderGeometry(0.955, 0.94, 0.05, 96), '#f3ecff', { at: [0, 0.075, 0] })
  // Cells of every size, flat on the ground, each with its nucleus.
  const placed: [number, number, number][] = []
  for (let i = 0; i < 900 && placed.length < 46; i++) {
    const random = (k: number) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
    const r = 0.1 + random(3) * 0.085
    const [d, a] = [Math.sqrt(random(1)) * (0.9 - r), random(2) * Math.PI * 2]
    const [x, z] = [Math.cos(a) * d, Math.sin(a) * d]
    if (placed.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < (pr + r) * 0.97)) continue
    placed.push([x, z, r])
    kit.add(press(ball(40, 20), (p) => { const a = Math.atan2(p.z, p.x); const out = 1 + 0.13 * Math.sin(a * 3 + i) + 0.09 * Math.sin(a * 5 + i * 2.3); p.x *= out; p.z *= out }), (p) => mix('#8f6ae0', '#c3adf5', smooth(0.35, 1.05, Math.hypot(p.x, p.z))), { at: [x, 0.1, z], turn: [0, i, 0], scale: [r, 0.045, r] })
    kit.add(ball(16, 12), '#3c1f8a', { at: [x + r * 0.14, 0.128, z - r * 0.1], scale: [r * 0.38, 0.03, r * 0.33] })
  }
  return kit
}

function pile(): Kit {
  const kit = new Kit()
  const sheets = 7
  for (let i = 0; i < sheets; i++) {
    const turn: Triple = [0, 0.16 * Math.sin(i * 2.4) - (i === sheets - 1 ? 0.1 : 0), 0]
    const at: Triple = [0.05 * Math.sin(i * 3.1), i * 0.075, 0.05 * Math.cos(i * 1.9)]
    kit.add(new RoundedBoxGeometry(1.42, 0.05, 1.9, 3, 0.02), i % 2 ? '#e4eed9' : '#fbfef6', { at, turn })
    if (i < sheets - 1) continue
    const euler = new Euler(...turn, 'YXZ')
    const line = (x: number, z: number, long: number, wide: number, paint: string) => {
      const place = new Vector3(x + long / 2, 0.028, z).applyEuler(euler).add(new Vector3(...at))
      kit.add(new RoundedBoxGeometry(long, 0.02, wide, 2, 0.01), paint, { at: place.toArray() as Triple, turn })
    }
    line(-0.56, -0.74, 1.0, 0.1, '#0b4d29')
    line(-0.56, -0.58, 0.62, 0.1, '#0b4d29')
    for (let row = 0; row < 5; row++) for (const column of [0, 1]) line(-0.56 + column * 0.59, -0.34 + row * 0.09, row === 4 && column === 0 ? 0.3 : 0.52, 0.035, '#9db49a')
    // A small chart, so it reads as research.
    ;[0.16, 0.3, 0.22, 0.42].forEach((tall, bar) => line(-0.5 + bar * 0.15, 0.72 - tall / 2, 0.1, tall, ['#32cd32', '#1f7a4c', '#f0be0e', '#c2412d'][bar]!))
    for (let row = 0; row < 5; row++) line(0.17, 0.34 + row * 0.09, 0.39, 0.035, '#9db49a')
  }
  return kit
}

/** A lab flask with something green in it. */
function flask(): Kit {
  const kit = new Kit()
  const glass = (p: Vector3) => (p.y < 0.62 ? mix('#1f9e3a', '#7be04a', smooth(0, 0.62, p.y)) : p.y < 0.655 ? mix('#c9ff8a', '#c9ff8a', 0) : mix('#d8eef0', '#f7fdff', smooth(0.62, 1.6, p.y)))
  const outline: [number, number][] = [[0, 0], [0.7, 0.005], [0.8, 0.06], [0.79, 0.14], [0.24, 1.18], [0.215, 1.3], [0.215, 1.62], [0.27, 1.66], [0.27, 1.71], [0.2, 1.72], [0.17, 1.6]]
  const curve = spun(outline, 96)
  curve.dispose()
  // Many rings, so that the line of the liquid is sharp.
  const fine: [number, number][] = []
  for (let i = 1; i < outline.length; i++) for (let k = 0; k < 14; k++) fine.push([outline[i - 1]![0] + ((outline[i]![0] - outline[i - 1]![0]) * k) / 14, outline[i - 1]![1] + ((outline[i]![1] - outline[i - 1]![1]) * k) / 14])
  kit.add(new LatheGeometry(fine.map(([r, y]) => new Vector2(r, y)), 96), glass)
  for (const [x, y, r] of [[0.1, 0.25, 0.05], [-0.16, 0.38, 0.035], [0.22, 0.45, 0.028], [-0.02, 0.5, 0.04]] as Triple[]) {
    const front = 0.79 - ((y - 0.14) / 1.04) * 0.55
    kit.add(ball(16, 12), '#d6ffae', { at: [x, y, Math.sqrt(front * front - x * x) - r * 0.3], scale: r })
  }
  for (let i = 0; i < 4; i++) kit.add(new RoundedBoxGeometry(i % 2 ? 0.1 : 0.17, 0.018, 0.02, 2, 0.008), '#ffffff', { at: [-0.3 + (i % 2 ? -0.035 : 0), 0.28 + i * 0.12, Math.sqrt(Math.max(0, (0.79 - ((0.14 + i * 0.12) / 1.04) * 0.55) ** 2 - 0.09)) + 0.004], turn: [-0.35, -0.45, 0] })
  return kit
}

function thing(kit: Kit, size: number, from: Triple, wide: number, turn = 0): string {
  const body = kit.done()
  body.computeBoundingBox()
  const mesh = new Mesh(body, skin)
  mesh.position.y = -body.boundingBox!.min.y
  mesh.rotation.y = turn
  const shadow = new Mesh(flat, shade)
  shadow.scale.set(wide, 1, wide)
  shadow.position.y = -0.002
  return shoot(new Group().add(shadow, mesh), size, from)
}

const figures = {
  crowds,
  crowd,
  things: {
    mouse: (size: number) => animals(['mouse'], size),
    rat: (size: number) => animals(['rat'], size),
    'mouse-rat': (size: number) => animals(['mouse', 'rat'], size),
    dog: (size: number) => pets(['dog'], size),
    cat: (size: number) => pets(['cat'], size),
    'dog-cat': (size: number) => pets(['dog', 'cat'], size),
    flask: (size: number) => thing(flask(), size, [0, 0.32, 1], 0.95),
    dish: (size: number) => thing(dish(), size, [0, 1.15, 1], 1.12),
    papers: (size: number) => thing(pile(), size, [0.15, 1.5, 1], 1.0, 0.42),
  } as Record<string, (size: number) => string>,
}
declare global {
  interface Window {
    figures: typeof figures
  }
}
window.figures = figures
