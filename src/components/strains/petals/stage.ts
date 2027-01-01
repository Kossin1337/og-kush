/** One canvas full of petals, each of which can be put anywhere. Same light and materials as the blooms in components/three. */
import {
  type BufferGeometry,
  Color,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  type Quaternion,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from 'three'
import { terpeneColor } from '@/lib/terpeneColors'
import { lightStudio } from '../../three/studio'
import { createPetalGeometry } from '../../three/terpeneGeometry'
import type { Smells } from '../../three/smells/cage'
import type { CellShape } from '../../three/terpeneMapping'
import type { Pose } from './pose'

/** Distance of the camera in canvas heights. Far away, so a petal at the edge looks like one in the middle. */
const DISTANCE = 3.4
const MAX_PIXELS = 4.5e6
const SHADE = new Color('#dff5d2')

export interface PetalStage {
  /** CSS size of the canvas. */
  resize: (width: number, height: number) => void
  /** `light` above 1 makes a petal glow; `pale` from 0 to 1 takes its colour away. */
  place: (index: number, pose: Pose, light?: number, pale?: number) => void
  core: (index: number, x: number, y: number, radius: number, turn?: Quaternion) => void
  /** `left` and `top` say which part of the page the canvas covers. */
  render: (left: number, top: number) => void
  /** Distance of the camera in pixels, for putting labels on petals. */
  distance: () => number
  ready: Promise<unknown>
  dispose: () => void
}

export function createPetalStage(
  canvas: HTMLCanvasElement,
  petals: readonly { id: string; shape: CellShape }[],
  cores = 1,
  /** What lies in the middle instead of the dark gland, by core. */
  inside: readonly (Smells | null)[] = [],
): PetalStage {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  const scene = new Scene()
  const environment = lightStudio(renderer, scene)

  const geometries: Record<CellShape, () => BufferGeometry> = {
    mono: () => createPetalGeometry(2, 20, 9),
    sesqui: () => createPetalGeometry(3, 20, 9),
    ring: () => new TorusGeometry(1, 0.24, 8, 20),
  }
  const solid = new MeshStandardMaterial({
    roughness: 0.34,
    vertexColors: true,
    side: DoubleSide,
  })
  const hollow = new MeshStandardMaterial({ roughness: 0.4 })
  const meshes: InstancedMesh[] = []
  const slots: { mesh: InstancedMesh; slot: number }[] = []
  for (const shape of ['mono', 'sesqui', 'ring'] as const) {
    const count = petals.filter((petal) => petal.shape === shape).length
    if (count === 0) continue
    const mesh = new InstancedMesh(geometries[shape](), shape === 'ring' ? hollow : solid, count)
    mesh.frustumCulled = false
    meshes.push(mesh)
    scene.add(mesh)
    let slot = 0
    petals.forEach((petal, index) => {
      if (petal.shape === shape) slots[index] = { mesh, slot: slot++ }
    })
  }
  const colors = petals.map(({ id }) => new Color(terpeneColor(id)))
  const coreGeometry = new IcosahedronGeometry(0.97, 4)
  const coreMaterial = new MeshStandardMaterial({
    color: '#0b3b1e',
    roughness: 0.6,
  })
  const balls = Array.from({ length: cores }, (_, index) => {
    // A group inside a group: the outer one is turned with the bloom.
    const ball = inside[index] ? new Group().add(inside[index].group) : new Mesh(coreGeometry, coreMaterial)
    ball.scale.setScalar(0.0001)
    scene.add(ball)
    return ball
  })

  const camera = new PerspectiveCamera((2 * Math.atan(0.5 / DISTANCE) * 180) / Math.PI, 1, 1, 10)
  let [width, height] = [1, 1]
  const matrix = new Matrix4()
  const color = new Color()
  petals.forEach((_, index) => slots[index]!.mesh.setColorAt(slots[index]!.slot, colors[index]!))

  return {
    resize(nextWidth, nextHeight) {
      if (nextWidth === width && nextHeight === height) return
      width = nextWidth
      height = nextHeight
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(MAX_PIXELS / (width * height)))),
      )
      renderer.setSize(width, height, false)
      const distance = height * DISTANCE
      camera.aspect = width / height
      camera.near = distance * 0.4
      camera.far = distance * 1.6
      camera.updateProjectionMatrix()
    },
    place(index, pose, light = 1, pale = 0) {
      const { mesh, slot } = slots[index]!
      mesh.setMatrixAt(slot, matrix.compose(pose.position, pose.turn, pose.scale))
      mesh.setColorAt(slot, color.copy(colors[index]!).lerp(SHADE, pale).multiplyScalar(light))
    },
    core(index, x, y, radius, turn) {
      const ball = balls[index]!
      ball.position.set(x, y, 0)
      ball.scale.setScalar(Math.max(0.0001, radius))
      if (turn) ball.quaternion.copy(turn)
    },
    render(left, top) {
      for (const mesh of meshes) {
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }
      camera.position.set(left + width / 2, -(top + height / 2), height * DISTANCE)
      renderer.render(scene, camera)
    },
    distance: () => height * DISTANCE,
    ready: renderer.compileAsync(scene, camera).catch(() => undefined),
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.dispose()
      }
      coreGeometry.dispose()
      coreMaterial.dispose()
      inside.forEach((smells) => smells?.dispose())
      solid.dispose()
      hollow.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
