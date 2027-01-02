import {
  Color,
  DirectionalLight,
  Group,
  InstancedBufferAttribute,
  type Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { drawnByProcessor } from '../three/hooks'
import { nuggetConfig as base } from '../three/nuggetConfig'
import type { NuggetLayout } from '../three/nuggetLayout'
import { paintable } from '../three/nuggetMaterials'
import { bakeStudio, buildMeshes, disposeMeshes } from '../three/nuggetMeshes'
import { createSpin, dragSpin, startSpin, stepSpin, stopSpin } from '../three/spin'

export type Layers = { color: string; share: number }[]

export interface MixBud {
  /** Builds the bud with this number and lets it grow. */
  grow: (seed: number) => void
  /** Colours the calyxes in layers from the stem up. Each layer holds its share of them. */
  paint: (layers: Layers) => void
  whirl: () => void
  dispose: () => void
}

const GROW_SECONDS = 3.6
const SMOOTH = 1 / 32
const HOPELESS = 0.12
const LOWEST_DPR = 0.75
const STEM_END = -base.shape.height / 2 - base.shape.stemLength

/** Places from 0 to 1 for every calyx, from the stem up and a little ragged, so the layers grow into each other. */
export function places({ count, matrices, tint }: NuggetLayout['calyxes']): Float32Array<ArrayBuffer> {
  const height = (i: number) => {
    const [x, y, z] = [matrices[i * 16 + 12]!, matrices[i * 16 + 13]!, matrices[i * 16 + 14]!]
    return y + 0.16 * Math.sin(5 * Math.atan2(z, x)) + 0.22 * (tint[i * 2]! - 0.5)
  }
  const line = Array.from({ length: count }, (_, i) => ({ i, at: height(i) })).sort((a, b) => a.at - b.at)
  const result = new Float32Array(count)
  line.forEach(({ i }, place) => (result[i] = (place + 0.5) / count))
  return result
}

/** Which layer a place belongs to, or -1 when nothing was poured. */
export function layerAt(layers: Layers, place: number): number {
  let left = place
  for (let i = 0; i < layers.length; i++) {
    left -= layers[i]!.share
    if (left <= 0) return i
  }
  return layers.length - 1
}

/** `still`: no movement the visitor did not ask for. Throws when the browser refuses to draw in 3D. */
export function createMixBud(canvas: HTMLCanvasElement, still: boolean): MixBud {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  const calm = still || drawnByProcessor(gl)
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
  gl.toneMapping = NeutralToneMapping
  gl.toneMappingExposure = base.light.exposure
  const quality = canvas.clientWidth < base.reducedBelowWidth ? base.quality.reduced : base.quality.full
  gl.shadowMap.enabled = quality.shadowMapSize > 0
  gl.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const studio = bakeStudio(gl)
  scene.environment = studio.texture
  scene.environmentIntensity = base.light.environment
  const lamp = ({ color, intensity, position }: typeof base.light.key) => {
    const light = new DirectionalLight(color, intensity)
    light.position.set(...position)
    scene.add(light)
    return light
  }
  const sun = lamp(base.light.key)
  lamp(base.light.rimLeft)
  lamp(base.light.rimRight)
  if (quality.shadowMapSize > 0) {
    sun.castShadow = true
    sun.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize)
    Object.assign(sun.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: 2, far: 11 })
    Object.assign(sun.shadow, { bias: -0.0006, normalBias: 0.012, radius: 3 })
  }

  const camera = new PerspectiveCamera(base.camera.fov, 1, 1, 30)
  const lean = new Group()
  lean.rotation.z = base.motion.lean
  lean.position.y = 0.04
  const group = new Group()
  lean.add(group)
  scene.add(lean)

  const growth = { value: 1 }
  const glint = { value: new Vector3(-0.42, 0.5, 0) }
  const spin = createSpin(0.4)
  let meshes: Mesh[] = []
  let layers: Layers = []
  let place = new Float32Array(0)
  let coat = new InstancedBufferAttribute(new Float32Array(0), 4)
  let wanted = new Float32Array(0)
  let fading = false
  let grown = 1

  const paint = (next: Layers, now = calm) => {
    layers = next
    const tones = next.map(({ color }) => new Color(color))
    for (let i = 0; i < place.length; i++) {
      const tone = tones[layerAt(next, place[i]!)]
      if (tone) wanted.set([tone.r, tone.g, tone.b, 1], i * 4)
      else wanted[i * 4 + 3] = 0
    }
    if (now) {
      coat.array.set(wanted)
      coat.needsUpdate = true
    } else fading = true
    wake()
  }

  const grow = (seed: number) => {
    group.remove(...meshes)
    disposeMeshes(meshes)
    meshes = buildMeshes({ ...base, seed }, quality, growth, glint, {
      attribute: ({ calyxes }) => {
        place = places(calyxes)
        coat = new InstancedBufferAttribute(new Float32Array(calyxes.count * 4), 4)
        wanted = new Float32Array(calyxes.count * 4)
        // No purple of its own: every colour on this bud was poured in.
        for (let i = 0; i < calyxes.count; i++) calyxes.tint[i * 2 + 1] = 0
        return coat
      },
      material: paintable,
    })
    group.add(...meshes)
    grown = calm ? 1 : 0
    growth.value = grown
    paint(layers, true)
    if (!calm) startSpin(spin, 3.2)
  }

  let dpr = Math.min(window.devicePixelRatio, quality.maxDpr)
  const fit = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (width === 0 || height === 0) return
    gl.setPixelRatio(dpr)
    gl.setSize(width, height, false)
    camera.aspect = width / height
    // The whole bud fits, whichever side is shorter.
    camera.position.z = Math.max(4.15, 2.9 / camera.aspect) / (2 * Math.tan((base.camera.fov * Math.PI) / 360))
    camera.near = Math.max(0.1, camera.position.z - 4)
    camera.far = camera.position.z + 4
    camera.updateProjectionMatrix()
    wake()
  }

  let frame = 0
  let last = 0
  let seen = true
  let resting = calm
  const pace = { frames: 0, time: 0 }

  /** Fewer pixels first. When that is not enough either, the bud only moves when asked to. */
  const measure = (dt: number) => {
    pace.frames++
    if (pace.frames <= 10) return
    pace.time += dt
    if (pace.frames < 50 && !(pace.time > 0.8 && pace.frames >= 13)) return
    const average = pace.time / (pace.frames - 10)
    if (average > HOPELESS && dpr <= LOWEST_DPR) {
      resting = true
      stopSpin(spin)
    } else if (average > SMOOTH && dpr > LOWEST_DPR) {
      dpr = average > HOPELESS ? LOWEST_DPR : Math.max(LOWEST_DPR, dpr * 0.75)
      fit()
    }
    pace.frames = 0
    pace.time = 0
  }

  function draw(time: number) {
    frame = 0
    const gap = last ? (time - last) / 1000 : 0.016
    const dt = Math.min(gap, 0.25)
    last = time
    if (grown < 1) {
      grown = Math.min(1, grown + dt / GROW_SECONDS)
      growth.value = Math.min(1, grown * (1.35 - 0.35 * grown))
    }
    const size = 1 - (1 - growth.value) ** 3
    group.scale.set(0.16 + 0.84 * size, 0.1 + 0.9 * size, 0.16 + 0.84 * size)
    group.position.y = STEM_END * 0.9 * (1 - size)
    sun.shadow.intensity = Math.max(0, growth.value * 2.5 - 1.5)
    if (fading) {
      const now = coat.array
      const step = 1 - Math.exp(-dt * 6)
      let farthest = 0
      for (let i = 0; i < now.length; i++) {
        const way = wanted[i]! - now[i]!
        now[i]! += way * step
        farthest = Math.max(farthest, Math.abs(way))
      }
      coat.needsUpdate = true
      fading = farthest > 0.01
    }
    const turning = stepSpin(spin, dt, { autoSpin: resting ? 0 : 0.3, inertia: base.motion.inertia, maxTilt: base.motion.maxTilt })
    group.rotation.set(spin.pitch, spin.yaw, 0)
    gl.render(scene, camera)
    if (gap < 1 && !resting) measure(gap)
    if (turning || fading || grown < 1) wake()
    else last = 0
  }
  function wake() {
    if (frame === 0 && seen && !document.hidden) frame = requestAnimationFrame(draw)
  }

  const listeners = new AbortController()
  const { signal } = listeners
  let from = { x: 0, y: 0, time: 0 }
  canvas.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return
      spin.dragging = true
      from = { x: event.clientX, y: event.clientY, time: event.timeStamp }
      canvas.setPointerCapture(event.pointerId)
      wake()
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (!spin.dragging) return
      const { dragSpeed, maxTilt } = base.motion
      dragSpin(spin, (event.clientX - from.x) * dragSpeed, (event.clientY - from.y) * dragSpeed, (event.timeStamp - from.time) / 1000, maxTilt)
      from = { x: event.clientX, y: event.clientY, time: event.timeStamp }
      wake()
    },
    { signal },
  )
  const release = () => {
    spin.dragging = false
    wake()
  }
  canvas.addEventListener('pointerup', release, { signal })
  canvas.addEventListener('pointercancel', release, { signal })
  document.addEventListener('visibilitychange', wake, { signal })
  const sizes = new ResizeObserver(fit)
  sizes.observe(canvas)
  const sight = new IntersectionObserver((entries) => {
    seen = entries.at(-1)?.isIntersecting ?? true
    wake()
  })
  sight.observe(canvas)

  return {
    grow,
    paint: (next) => paint(next),
    whirl: () => {
      if (resting) return
      startSpin(spin, 8)
      wake()
    },
    dispose: () => {
      listeners.abort()
      sizes.disconnect()
      sight.disconnect()
      cancelAnimationFrame(frame)
      frame = -1
      disposeMeshes(meshes)
      studio.dispose()
      gl.dispose()
    },
  }
}
