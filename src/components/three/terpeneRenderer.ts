/**
 * One hidden WebGL renderer shared by every TerpeneForm on the page. Each form is
 * a plain 2D canvas that receives a copy of the finished picture. Browsers limit a
 * page to a handful of WebGL contexts, so one context per strain card would fail.
 */
import {
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Texture,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { terpeneColor } from '@/lib/terpeneColors'
import { createPetalGeometry } from './terpeneGeometry'
import type { CellShape, TerpeneCell } from './terpeneMapping'

const UP = new Vector3(0, 1, 0)
const FORWARD = new Vector3(0, 0, 1)
const SPIN = 0.25
const MAX_DPR = 2

export interface FormHandle {
  setVisible: (visible: boolean) => void
  setSpinning: (spinning: boolean) => void
  dispose: () => void
}

interface Form {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
  group: Group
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
}

let shared: Shared | null = null
const forms = new Set<Form>()
let frame = 0
let lastTime = 0

function createShared(): Shared {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  // Reading shader logs waits for the compiler.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  const scene = new Scene()

  const studio = new Scene()
  const box = new BoxGeometry()
  const panel = (value: number, position: [number, number, number], scale: [number, number, number]) => {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(value, value, value) }))
    mesh.position.set(...position)
    mesh.scale.set(...scale)
    studio.add(mesh)
    return mesh
  }
  panel(0.75, [0, 0, 0], [20, 20, 20]).material.side = BackSide
  panel(7, [-3, 8, 4], [7, 0.2, 6])
  panel(5, [8, 1, -2], [0.2, 9, 4])
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(studio, 0.04).texture
  pmrem.dispose()
  scene.environment = environment
  scene.environmentIntensity = 0.75

  const key = new DirectionalLight('#fff8ee', 2)
  key.position.set(-3, 5, 5)
  const rim = new DirectionalLight('#ffffff', 2.2)
  rim.position.set(4, 1, -4)
  scene.add(key, rim)

  return {
    renderer,
    scene,
    environment,
    geometries: { mono: createPetalGeometry(2), sesqui: createPetalGeometry(3), ring: new TorusGeometry(1, 0.24, 6, 16) },
    petalMaterial: new MeshStandardMaterial({ roughness: 0.34, vertexColors: true }),
    ringMaterial: new MeshStandardMaterial({ roughness: 0.4 }),
    core: new Mesh(new IcosahedronGeometry(0.97, 4), new MeshStandardMaterial({ color: '#0b3b1e', roughness: 0.6 })),
  }
}

function buildGroup(s: Shared, cells: readonly TerpeneCell[]): Group {
  const group = new Group()
  group.add(s.core.clone())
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

function draw(form: Form): void {
  if (!shared) return
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR)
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

  scene.add(form.group)
  renderer.render(scene, form.camera)
  scene.remove(form.group)
  form.context.clearRect(0, 0, width, height)
  form.context.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height)
  form.dirty = false
}

function tick(time: number): void {
  frame = 0
  const delta = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 0
  lastTime = time
  let moving = false
  for (const form of forms) {
    if (!form.visible || !form.compiled) continue
    if (form.spinning) {
      form.yaw += SPIN * delta
      moving = true
    }
    if (form.spinning || form.dirty) draw(form)
  }
  if (moving) schedule()
  else lastTime = 0
}

function schedule(): void {
  if (frame === 0) frame = requestAnimationFrame(tick)
}

export function mountForm(canvas: HTMLCanvasElement, cells: readonly TerpeneCell[], startYaw: number): FormHandle | null {
  const context = canvas.getContext('2d')
  if (!context) return null
  try {
    shared ??= createShared()
  } catch {
    // No WebGL: the caller keeps its text label.
    return null
  }
  const form: Form = {
    canvas,
    context,
    group: buildGroup(shared, cells),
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
      if (forms.size === 0) releaseShared()
    },
  }
}

function releaseShared(): void {
  if (!shared) return
  cancelAnimationFrame(frame)
  frame = 0
  lastTime = 0
  Object.values(shared.geometries).forEach((g) => g.dispose())
  shared.core.geometry.dispose()
  shared.petalMaterial.dispose()
  shared.ringMaterial.dispose()
  shared.environment.dispose()
  shared.renderer.dispose()
  shared.renderer.forceContextLoss()
  shared = null
}
