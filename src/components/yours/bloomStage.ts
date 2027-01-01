/** One bloom that changes while you look at it. Petals keep their place on the gland and change length and colour. */
import {
  Color,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { fitBloom } from '../strains/petals/fit'
import { type BloomView, bloomPose, bloomTurn, createPose } from '../strains/petals/pose'
import { createSpin, dragSpin, type SpinState, stepSpin } from '../three/spin'
import { lightStudio } from '../three/studio'
import { createPetalGeometry } from '../three/terpeneGeometry'
import { CELLS, spherePoint, type TerpeneCell } from '../three/terpeneMapping'
import { BARE, partColor, UNLISTED } from './profile'

/** Distance of the camera in canvas heights, as on the strain pages. */
const DISTANCE = 3.4
const MAX_PIXELS = 4e6
const SPIN = 0.25
const MAX_TILT = 0.55
/** Seconds from the first petal to the last when the whole bloom changes. */
const RIPPLE = 0.55
/** Petals before anything is entered: plump enough to cover the gland, in the colour of a young bud. */
const BUD = { length: 0.42, width: Math.sqrt((4 * Math.PI) / CELLS) * 0.74 }
const PALE = new Color(BARE)
/** Greens of a bud, mixed so that neighbours stand apart. */
const GREENS = ['#a9dd5c', '#c8f07f', '#8ccc4b', '#d9f79c', '#9ad653'].map((green) => new Color(green))
const greenOf = (index: number) => GREENS[(index * 7 + (index >> 3) * 3) % GREENS.length]!
/** The gland under the petals: fresh while it is a bud, dark once there are colours that need the contrast. */
const GLAND = { young: new Color('#3f8f2f'), grown: new Color('#0b3b1e') }
const SHADE = new Color('#dff5d2')

export interface BloomStage {
  /** Petals to grow into. An empty list goes back to the bud. */
  grow: (cells: readonly TerpeneCell[], ripple: boolean) => void
  /** Takes the colour out of every other terpene. */
  focus: (id: string | null) => void
  resize: (width: number, height: number, side: number, x: number, y: number) => void
  setVisible: (visible: boolean) => void
  setStill: (still: boolean) => void
  spin: SpinState
  turn: (dx: number, dy: number, seconds: number) => void
  /** Where the pointer is over the canvas, for petals that stretch towards it. */
  reach: (x: number | null, y: number) => void
  /** The terpene whose petal is under a point of the canvas. */
  at: (x: number, y: number) => string | null
  wake: () => void
  /** A square picture of the finished bloom. */
  picture: (size: number) => HTMLCanvasElement
  dispose: () => void
}

/** Null when the browser cannot draw it. */
export function createBloomStage(canvas: HTMLCanvasElement): BloomStage | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  const scene = new Scene()
  const environment = lightStudio(renderer, scene)

  const material = new MeshStandardMaterial({ roughness: 0.34, vertexColors: true })
  const shapes = ([2, 3] as const).map((sides) => {
    const mesh: InstancedMesh = new InstancedMesh(createPetalGeometry(sides, 20, 9), material, CELLS)
    mesh.frustumCulled = false
    for (let index = 0; index < CELLS; index++) mesh.setColorAt(index, PALE)
    scene.add(mesh)
    return mesh
  })
  const core = new Mesh(
    new IcosahedronGeometry(0.97, 4),
    new MeshStandardMaterial({ color: GLAND.young, roughness: 0.6 }),
  )
  scene.add(core)
  const camera = new PerspectiveCamera((2 * Math.atan(0.5 / DISTANCE) * 180) / Math.PI, 1, 1, 10)

  const bud = (index: number): TerpeneCell => ({ id: '', shape: 'mono', direction: spherePoint(index, CELLS), ...BUD })
  const buds = Array.from({ length: CELLS }, (_, index) => bud(index))
  let wanted: readonly TerpeneCell[] = buds
  /** What is drawn now, petal by petal. `turned` is 0 for a two-sided petal and 1 for a three-sided one. */
  const now = buds.map((cell, index) => ({ ...cell, color: greenOf(index).clone(), turned: 0, pale: 0, wait: 0 }))
  let fit = fitBloom(buds)
  const view: BloomView = { x: 0, y: 0, unit: 0, yaw: 0, pitch: 0 }
  const size = { width: 1, height: 1, side: 1, x: 0, y: 0 }
  const spin = createSpin(0.5)
  let focus: string | null = null
  const pointer = { x: 0, y: 0, pull: 0, on: false }
  let [visible, still, disposed, ready] = [false, true, false, false]
  let [frame, last, clock] = [0, 0, 0]

  const color = new Color()
  const matrix = new Matrix4()
  const pose = createPose()
  const none = new Vector3(0, 0, 0)
  const turn = new Quaternion()
  const tip = new Vector3()

  const budding = () => wanted === buds

  function place(at: BloomView): void {
    bloomTurn(at, turn)
    core.position.set(at.x, at.y, 0)
    core.scale.setScalar(Math.max(0.0001, at.unit))
    core.quaternion.copy(turn)
    now.forEach((petal, index) => {
      let length = petal.length
      if (budding() && !still) length *= 1 + 0.16 * Math.sin(clock * 1.5 + petal.direction[1] * 4 + petal.direction[0])
      if (pointer.pull > 0.01 && at === view) {
        tip
          .set(...petal.direction)
          .multiplyScalar(at.unit * 1.1)
          .applyQuaternion(turn)
        const far = Math.hypot(tip.x + at.x - pointer.x, tip.y + at.y - pointer.y) / at.unit
        if (tip.z > 0) length += pointer.pull * (budding() ? 0.34 : 0.1) * Math.exp(-far * far * 4)
      }
      bloomPose({ ...petal, length }, at, pose)
      const { x, y, z } = pose.scale
      color.copy(petal.color).lerp(SHADE, petal.pale)
      shapes.forEach((mesh, shape) => {
        // While a petal changes its shape, one shrinks into the gland as the other comes out.
        const part = shape === 0 ? Math.max(0, 1 - petal.turned * 2) : Math.max(0, petal.turned * 2 - 1)
        matrix.compose(pose.position, pose.turn, part > 0 ? pose.scale.set(x * part, y * part, z * part) : none)
        mesh.setMatrixAt(index, matrix)
        mesh.setColorAt(index, color)
      })
    })
    for (const mesh of shapes) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
  }

  /** Moves everything on. True while something still changes. */
  function advance(step: number): boolean {
    clock += step
    let busy = false
    const ease = (from: number, to: number, rate: number, close = 0.0008) => {
      if (still || Math.abs(to - from) < close) return to
      busy = true
      return to + (from - to) * Math.exp(-rate * step)
    }
    now.forEach((petal, index) => {
      const goal = wanted[index]!
      const pale = focus !== null && goal.id !== focus ? 0.72 : 0
      petal.pale = ease(petal.pale, pale, 12, 0.01)
      if (petal.wait > 0 && !still) {
        petal.wait -= step
        busy = true
        return
      }
      petal.id = goal.id
      petal.length = ease(petal.length, goal.length, 8)
      petal.width = ease(petal.width, goal.width, 8)
      petal.turned = ease(petal.turned, goal.shape === 'sesqui' ? 1 : 0, 10, 0.01)
      color.set(goal.id ? partColor(goal.id) : greenOf(index))
      const { r, g, b } = petal.color
      petal.color.setRGB(ease(r, color.r, 9, 0.004), ease(g, color.g, 9, 0.004), ease(b, color.b, 9, 0.004))
    })
    const gland = budding() ? GLAND.young : GLAND.grown
    const { r, g, b } = core.material.color
    core.material.color.setRGB(ease(r, gland.r, 3, 0.004), ease(g, gland.g, 3, 0.004), ease(b, gland.b, 3, 0.004))
    const unit = size.side * fit.unit * fit.grow
    view.unit = ease(view.unit, unit, 7, 0.05)
    view.x = size.x
    view.y = ease(view.y, -size.y - size.side * fit.drop * fit.grow, 7, 0.05)
    pointer.pull = ease(pointer.pull, pointer.on ? 1 : 0, 7, 0.01)
    if (stepSpin(spin, step, { autoSpin: still ? 0 : SPIN, inertia: 0.9, maxTilt: MAX_TILT })) busy = true
    view.yaw = spin.yaw
    view.pitch = spin.pitch
    return busy || (budding() && !still)
  }

  function look(width: number, height: number): void {
    const distance = height * DISTANCE
    camera.aspect = width / height
    camera.near = distance * 0.4
    camera.far = distance * 1.6
    camera.position.set(width / 2, -height / 2, distance)
    camera.updateProjectionMatrix()
  }

  function tick(time: number): void {
    frame = 0
    if (disposed || !visible || !ready || size.width < 2) return
    const step = last ? Math.min(0.05, (time - last) / 1000) : 1 / 60
    last = time
    const busy = advance(step)
    place(view)
    renderer.render(scene, camera)
    if (busy) wake()
    else last = 0
  }
  function wake(): void {
    if (frame === 0 && !disposed) frame = requestAnimationFrame(tick)
  }

  const sharpness = () =>
    Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(MAX_PIXELS / (size.width * size.height))))

  const begin = () => {
    ready = true
    wake()
  }
  renderer.compileAsync(scene, camera).then(begin, begin)

  return {
    spin,
    wake,
    grow(cells, ripple) {
      wanted = cells.length > 0 ? cells : buds
      fit = fitBloom(wanted)
      now.forEach((petal, index) => (petal.wait = ripple ? (index / CELLS) * RIPPLE : 0))
      wake()
    },
    focus(id) {
      focus = id
      wake()
    },
    resize(width, height, side, x, y) {
      const first = size.width === 1
      Object.assign(size, { width, height, side, x, y })
      renderer.setPixelRatio(sharpness())
      renderer.setSize(width, height, false)
      look(width, height)
      // Nothing to wait for: the bud is there from the first frame, at its size and in its place.
      if (first) {
        view.y = -y - side * fit.drop * fit.grow
        view.unit = side * fit.unit * fit.grow
      }
      wake()
    },
    setVisible(next) {
      visible = next
      last = 0
      wake()
    },
    setStill(next) {
      still = next
      wake()
    },
    turn(dx, dy, seconds) {
      dragSpin(spin, (dx / Math.max(1, view.unit)) * 0.7, (dy / Math.max(1, view.unit)) * 0.5, seconds, MAX_TILT)
      wake()
    },
    reach(x, y) {
      pointer.on = x !== null && !still
      if (x !== null) Object.assign(pointer, { x, y: -y })
      wake()
    },
    at(x, y) {
      bloomTurn(view, turn)
      let best: string | null = null
      let least = Infinity
      now.forEach((petal) => {
        if (!petal.id || petal.id === UNLISTED) return
        // Halfway up the petal. Those in front win over those behind.
        tip
          .set(...petal.direction)
          .multiplyScalar(view.unit * (0.93 + petal.length * 0.6))
          .applyQuaternion(turn)
        if (tip.z < view.unit * -0.2) return
        const far = Math.hypot(tip.x + view.x - x, tip.y + view.y + y) / view.unit
        const cost = far - (tip.z / view.unit) * 0.12
        if (far < 0.24 && cost < least) [best, least] = [petal.id, cost]
      })
      return best
    },
    picture(pixels) {
      // The finished state, seen from the same side, whatever is moving now.
      const before = now.map((petal) => ({ ...petal, color: petal.color.clone() }))
      const held = [still, focus, pointer.pull] as const
      now.forEach((petal, index) => {
        const goal = wanted[index]!
        Object.assign(petal, {
          id: goal.id,
          length: goal.length,
          width: goal.width,
          turned: goal.shape === 'sesqui' ? 1 : 0,
          pale: 0,
        })
        petal.color.set(goal.id ? partColor(goal.id) : greenOf(index))
      })
      const gland = core.material.color.clone()
      core.material.color.copy(budding() ? GLAND.young : GLAND.grown)
      still = true
      const unit = pixels * fit.unit * fit.grow
      renderer.setPixelRatio(1)
      renderer.setSize(pixels, pixels, false)
      look(pixels, pixels)
      place({ x: pixels / 2, y: -pixels / 2 - pixels * fit.drop * fit.grow, unit, yaw: view.yaw, pitch: 0 })
      renderer.render(scene, camera)
      const copy = document.createElement('canvas')
      copy.width = copy.height = pixels
      copy.getContext('2d')?.drawImage(canvas, 0, 0)
      now.forEach((petal, index) => Object.assign(petal, before[index]!))
      core.material.color.copy(gland)
      ;[still, focus, pointer.pull] = held
      renderer.setPixelRatio(sharpness())
      renderer.setSize(size.width, size.height, false)
      look(size.width, size.height)
      place(view)
      renderer.render(scene, camera)
      return copy
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      for (const mesh of shapes) {
        mesh.geometry.dispose()
        mesh.dispose()
      }
      core.geometry.dispose()
      core.material.dispose()
      material.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
