/**
 * One hidden WebGL renderer shared by every TerpeneForm on the page. Each form is
 * a plain 2D canvas that receives a copy of the finished picture. Browsers limit a
 * page to a handful of WebGL contexts, so one context per strain card would fail.
 */
import {
  type BufferGeometry,
  Color,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  type Object3D,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Texture,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { terpeneColor } from '@/lib/terpeneColors'
import { drawnByProcessor } from './hooks'
import { lightStudio } from './studio'
import { createPetalGeometry } from './terpeneGeometry'
import type { Smells } from './smells/cage'
import { ringSize } from './smells/opening'
import type { CellShape, TerpeneCell } from './terpeneMapping'

const UP = new Vector3(0, 1, 0)
const FORWARD = new Vector3(0, 0, 1)
const SPIN = 0.25
const MAX_DPR = 2
/** Seconds per frame from which the picture gets softer, and from which turning costs more than it gives. */
const SMOOTH = 1 / 40
const HOPELESS = 0.12

export interface FormHandle {
  setVisible: (visible: boolean) => void
  setSpinning: (spinning: boolean) => void
  dispose: () => void
}

interface Cage {
  rings: InstancedMesh
  cells: readonly TerpeneCell[]
  smells: Smells
}

interface Form {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  group: Group
  /** Rings that make way for the smells inside, and the smells. */
  cage: Cage | null
  camera: PerspectiveCamera
  yaw: number
  visible: boolean
  spinning: boolean
  dirty: boolean
  /** Its shaders are compiled, so drawing will not freeze the page. */
  compiled: boolean
}

interface Shared {
  renderer: WebGLRenderer
  scene: Scene
  environment: Texture
  geometries: Record<CellShape, BufferGeometry>
  petalMaterial: MeshStandardMaterial
  ringMaterial: MeshStandardMaterial
  core: Mesh
  /** Pixels per CSS pixel. Goes down on a device that cannot keep up, never up again, so it cannot flicker. */
  sharpness: number
  /** The device is far too slow: forms are drawn once and do not turn. */
  resting: boolean
}

let shared: Shared | null = null
const forms = new Set<Form>()
let frame = 0
let lastTime = 0
let counted = 0
let spent = 0

function createShared(): Shared {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  // Reading shader logs waits for the compiler.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  const scene = new Scene()
  const environment = lightStudio(renderer, scene)

  return {
    renderer,
    scene,
    environment,
    geometries: { mono: createPetalGeometry(2), sesqui: createPetalGeometry(3), ring: new TorusGeometry(1, 0.24, 6, 16) },
    petalMaterial: new MeshStandardMaterial({ roughness: 0.34, vertexColors: true }),
    ringMaterial: new MeshStandardMaterial({ roughness: 0.4 }),
    core: new Mesh(new IcosahedronGeometry(0.97, 4), new MeshStandardMaterial({ color: '#0b3b1e', roughness: 0.6 })),
    sharpness: MAX_DPR,
    resting: drawnByProcessor(renderer),
  }
}

function buildGroup(s: Shared, cells: readonly TerpeneCell[], inside: Object3D): Group {
  const group = new Group()
  group.add(inside)
  const matrix = new Matrix4()
  const q = new Quaternion()
  const color = new Color()
  const position = new Vector3()
  const direction = new Vector3()
  const scale = new Vector3()
  for (const shape of ['mono', 'sesqui', 'ring'] as const) {
    const list = cells.filter((c) => c.shape === shape)
    if (list.length === 0) continue
    const mesh = new InstancedMesh(s.geometries[shape], shape === 'ring' ? s.ringMaterial : s.petalMaterial, list.length)
    mesh.frustumCulled = false
    list.forEach((cell, i) => {
      direction.set(...cell.direction)
      if (shape === 'ring') {
        // Rings float at their step height and are all the same size: no body, no volume to misread.
        position.copy(direction).multiplyScalar(1 + cell.length)
        q.setFromUnitVectors(FORWARD, direction)
        scale.setScalar(cell.width)
      } else {
        position.copy(direction).multiplyScalar(0.93)
        q.setFromUnitVectors(UP, direction)
        scale.set(cell.width, cell.length, cell.width)
      }
      mesh.setMatrixAt(i, matrix.compose(position, q, scale))
      mesh.setColorAt(i, color.set(terpeneColor(cell.id)))
    })
    group.add(mesh)
  }
  return group
}

const ringPlace = new Vector3()
const ringTurn = new Quaternion()
const ringScale = new Vector3()
const ringMatrix = new Matrix4()
const towardsCamera = new Vector3()

/** Rings that now stand in front of the smells shrink away. */
function openCage({ rings, cells }: Cage, yaw: number, camera: PerspectiveCamera): void {
  towardsCamera.copy(camera.position).normalize().applyAxisAngle(UP, -yaw)
  cells.forEach((cell, i) => {
    ringPlace.set(...cell.direction)
    const size = Math.max(0.001, ringSize(ringPlace.dot(towardsCamera)))
    ringTurn.setFromUnitVectors(FORWARD, ringPlace)
    ringPlace.multiplyScalar(1 + cell.length)
    rings.setMatrixAt(i, ringMatrix.compose(ringPlace, ringTurn, ringScale.setScalar(cell.width * size)))
  })
  rings.instanceMatrix.needsUpdate = true
}

function draw(form: Form): void {
  if (!shared) return
  const ratio = Math.min(window.devicePixelRatio || 1, shared.sharpness)
  const width = Math.round(form.canvas.clientWidth * ratio)
  const height = Math.round(form.canvas.clientHeight * ratio)
  if (width === 0 || height === 0) return
  if (form.canvas.width !== width || form.canvas.height !== height) {
    form.canvas.width = width
    form.canvas.height = height
  }
  const { renderer, scene } = shared
  const canvas = renderer.domElement
  // Only ever grows, so forms of different sizes do not reallocate the buffer each frame.
  if (canvas.width < width || canvas.height < height) {
    renderer.setSize(Math.max(canvas.width, width), Math.max(canvas.height, height), false)
  }
  renderer.setViewport(0, 0, width, height)
  renderer.setScissor(0, 0, width, height)
  renderer.setScissorTest(true)

  form.group.rotation.y = form.yaw
  form.camera.aspect = width / height
  // Every form uses the same distance, so sizes can be compared between strains.
  form.camera.position.set(0, 1.95, 8.3).multiplyScalar(Math.max(1, height / width))
  form.camera.lookAt(0, 0, 0)
  form.camera.updateProjectionMatrix()
  if (form.cage) openCage(form.cage, form.yaw, form.camera)

  scene.add(form.group)
  renderer.render(scene, form.camera)
  scene.remove(form.group)
  form.context.clearRect(0, 0, width, height)
  form.context.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height)
  form.dirty = false
}

/** Watches how long turning frames take. The first ones include uploads, and one long gap only means a hidden tab. */
function watch(seconds: number): void {
  if (!shared || seconds > 1) return
  counted++
  if (counted <= 10) return
  spent += seconds
  if (counted < 40 && spent < 0.8) return
  const average = spent / (counted - 10)
  const ratio = Math.min(window.devicePixelRatio || 1, shared.sharpness)
  if (average > SMOOTH && ratio > 1) shared.sharpness = average > HOPELESS ? 1 : Math.max(1, ratio * 0.75)
  else if (average > HOPELESS) shared.resting = true
  counted = 0
  spent = 0
}

function tick(time: number): void {
  frame = 0
  if (lastTime) watch((time - lastTime) / 1000)
  const delta = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 0
  lastTime = time
  let moving = false
  for (const form of forms) {
    if (!form.visible || !form.compiled) continue
    const turning = form.spinning && !shared?.resting
    if (turning) {
      form.yaw += SPIN * delta
      moving = true
    }
    if (turning || form.dirty) draw(form)
  }
  if (moving) schedule()
  else lastTime = 0
}

function schedule(): void {
  if (frame === 0) frame = requestAnimationFrame(tick)
}

export function mountForm(
  canvas: HTMLCanvasElement,
  cells: readonly TerpeneCell[],
  startYaw: number,
  /** Lies in the middle instead of the dark gland. Belongs to the form, which disposes of it. */
  smells: Smells | null = null,
): FormHandle | null {
  const context = canvas.getContext('2d')
  if (!context) return null
  try {
    shared ??= createShared()
  } catch {
    // No WebGL: the caller keeps its text label.
    return null
  }
  const group = buildGroup(shared, cells, smells?.group ?? shared.core.clone())
  const rings = group.children.find((child) => child instanceof InstancedMesh)
  const form: Form = {
    canvas,
    context,
    group,
    cage: smells && rings ? { rings, cells, smells } : null,
    camera: new PerspectiveCamera(25, 1, 1, 60),
    yaw: startYaw,
    visible: false,
    spinning: false,
    dirty: true,
    compiled: false,
  }
  forms.add(form)
  const show = () => {
    form.compiled = true
    if (forms.has(form)) schedule()
  }
  shared.renderer.compileAsync(form.group, form.camera, shared.scene).then(show, show)
  const resize = new ResizeObserver(() => {
    form.dirty = true
    schedule()
  })
  resize.observe(canvas)

  return {
    setVisible: (visible) => {
      form.visible = visible
      form.dirty = true
      schedule()
    },
    setSpinning: (spinning) => {
      form.spinning = spinning
      form.dirty = true
      schedule()
    },
    dispose: () => {
      resize.disconnect()
      forms.delete(form)
      form.group.children.forEach((child) => child instanceof InstancedMesh && child.dispose())
      smells?.dispose()
      if (forms.size === 0) releaseShared()
    },
  }
}

function releaseShared(): void {
  if (!shared) return
  cancelAnimationFrame(frame)
  frame = 0
  lastTime = 0
  counted = 0
  spent = 0
  Object.values(shared.geometries).forEach((g) => g.dispose())
  shared.core.geometry.dispose()
  shared.petalMaterial.dispose()
  shared.ringMaterial.dispose()
  shared.environment.dispose()
  shared.renderer.dispose()
  shared.renderer.forceContextLoss()
  shared = null
}
