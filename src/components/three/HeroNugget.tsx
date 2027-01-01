'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { animate, type MotionValue, useMotionValue } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import {
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  Color,
  type DirectionalLight,
  type Group,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  type PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Vector3,
} from 'three'
import { aimLamp, createLamp, type Lamp, stepLamp } from './lamp'
import { budBox, BUD_FRAME } from './budFrame'
import { nuggetConfig as cfg, type NuggetQuality } from './nuggetConfig'
import {
  createCalyxGeometry,
  createLeafGeometry,
  createPistilGeometry,
  createStemGeometry,
  createTrichomeGeometry,
} from './nuggetGeometry'
import { buildNuggetLayout, type InstanceSet } from './nuggetLayout'
import { type Growth, growing } from './nuggetGrowth'
import { createCalyxMaterial, createLeafMaterial, createTrichomeMaterial } from './nuggetMaterials'
import { createSpin, dragSpin, type SpinState, startSpin, stepSpin, stopSpin } from './spin'
import { drawnByProcessor, subscribeWebgl, useInView, useReducedMotion, webglAvailable } from './hooks'
import { startRenderer } from './startRenderer'

export interface HeroNuggetProps {
  className?: string
  /** Stops the auto-spin. Dragging still works. */
  paused?: boolean
  /** Out of sight although its box is on screen: nothing is drawn then. */
  hidden?: boolean
  /** 0 shows the whole bud, 1 the frost up close. */
  zoom?: MotionValue<number>
  /** False keeps the bud a bare stem; turning it true lets it grow. */
  grown?: boolean
  /** Called once the first frame is on screen, so a still image underneath can be removed. */
  onReady?: () => void
  /** The device cannot turn the bud at a bearable speed. Called again after each single turn it makes when asked to. */
  onStruggle?: () => void
}

function instanced(geometry: BufferGeometry, material: Material, set: InstanceSet, attributes: Record<string, [Float32Array, number]> = {}): InstancedMesh {
  for (const [name, [array, size]] of Object.entries(attributes)) {
    geometry.setAttribute(name, new InstancedBufferAttribute(array, size))
  }
  const mesh = new InstancedMesh(geometry, material, set.count)
  mesh.instanceMatrix = new InstancedBufferAttribute(set.matrices, 16)
  // The bud is always fully in frame, so per-mesh culling is wasted work.
  mesh.frustumCulled = false
  return mesh
}

function buildMeshes(quality: NuggetQuality, growth: Growth, glint: { value: Vector3 }): Mesh[] {
  const layout = buildNuggetLayout(cfg, quality)
  const shadows = quality.shadowMapSize > 0

  const calyxes = instanced(createCalyxGeometry(cfg.calyx.plumpness), createCalyxMaterial(cfg, growth), layout.calyxes, {
    aShade: [layout.calyxes.shade, 2],
    aTint: [layout.calyxes.tint, 2],
  })
  const leaves = instanced(createLeafGeometry(cfg.leaves), createLeafMaterial(cfg, growth), layout.leaves, {
    aShade: [layout.leaves.shade, 2],
    aTint: [layout.leaves.tint, 2],
  })
  const trichomes = instanced(createTrichomeGeometry(), createTrichomeMaterial(cfg, growth, glint), layout.trichomes, {
    aShade: [layout.trichomes.shade, 1],
    aTint: [layout.trichomes.tint, 1],
  })

  const coreMaterial = new MeshStandardMaterial({ color: '#1a2610', roughness: 1, envMapIntensity: 0.2 })
  const core = instanced(new SphereGeometry(1, 12, 8), growing(coreMaterial, 'core', growth, cfg.shape), layout.core)

  const palette = cfg.colors.pistils.map((hex) => new Color(hex))
  const hair = growing(new MeshStandardMaterial({ roughness: 0.55 }), 'pistil', growth, cfg.shape)
  const meanLength = (cfg.pistils.length[0] + cfg.pistils.length[1]) / 2
  const color = new Color()
  const pistils = layout.pistils.map((set, variant) => {
    const mesh = instanced(createPistilGeometry(variant, cfg.pistils.radius * quality.detailScale, meanLength), hair, set)
    for (let i = 0; i < set.count; i++) {
      const tint = (set.tint[i] ?? 0) * palette.length
      color.copy(palette[Math.floor(tint)] ?? palette[0] ?? color).multiplyScalar(0.8 + 0.4 * (tint % 1))
      mesh.setColorAt(i, color)
    }
    return mesh
  })

  const stem = new Mesh(createStemGeometry(cfg.shape), new MeshStandardMaterial({ color: cfg.colors.stem, roughness: 0.8 }))

  for (const mesh of [calyxes, leaves, stem, ...pistils]) {
    mesh.castShadow = shadows
    mesh.receiveShadow = shadows
  }
  trichomes.receiveShadow = shadows
  return [core, calyxes, leaves, trichomes, stem, ...pistils]
}

function disposeMeshes(meshes: Mesh[]): void {
  for (const mesh of meshes) {
    mesh.geometry.dispose()
    ;(mesh.material as Material).dispose()
    if (mesh instanceof InstancedMesh) mesh.dispose()
  }
}

/** A small photo studio: soft boxes in a dark room, baked once into a reflection map. */
function StudioLight() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const { gl, scene } = get()
    const studio = new Scene()
    const box = new BoxGeometry()
    const materials: MeshBasicMaterial[] = []
    const panel = (hex: string, strength: number, position: [number, number, number], scale: [number, number, number]) => {
      const material = new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(strength) })
      materials.push(material)
      const mesh = new Mesh(box, material)
      mesh.position.set(...position)
      mesh.scale.set(...scale)
      studio.add(mesh)
      return material
    }
    panel('#5f6b58', 1, [0, 0, 0], [20, 20, 20]).side = BackSide
    panel('#fff8ec', 9, [-4, 7, 5], [6, 0.2, 5])
    panel('#ffffff', 7, [-8, 1, -4], [0.2, 9, 3])
    panel('#f4fbff', 9, [8, 2, -3], [0.2, 9, 3])
    panel('#bff0b0', 1.4, [0, -8, 2], [12, 0.2, 12])
    const pmrem = new PMREMGenerator(gl)
    const target = pmrem.fromScene(studio, 0.03)
    scene.environment = target.texture
    scene.environmentIntensity = cfg.light.environment
    pmrem.dispose()
    box.dispose()
    materials.forEach((m) => m.dispose())
    return () => {
      scene.environment = null
      target.dispose()
    }
  }, [get])
  return null
}

const SMOOTH = 1 / 40
/** Seconds per frame from which turning by itself costs more than it gives: links would wait for the bud. */
const HOPELESS = 0.12
const LOWEST_DPR = 0.75
/** Milliseconds the page has to itself before the 3D starts. */
const START_AFTER = 300

const startNugget = startRenderer(NeutralToneMapping, { alpha: true, antialias: true, powerPreference: 'high-performance' })

/**
 * Lowers the resolution one step at a time when the GPU cannot keep up. Never raises it again, so it cannot flicker.
 * When even the lowest is far too slow, it says so, and the bud comes to rest.
 */
function AdaptiveResolution({ maxDpr, onStruggle }: { maxDpr: number; onStruggle?: () => void }) {
  const setDpr = useThree((s) => s.setDpr)
  const state = useRef({ frames: 0, counted: 0, time: 0, dpr: 0, gaps: 0 })
  useFrame((_, delta) => {
    const s = state.current
    // One long gap means drawing was paused; several in a row mean it is slow.
    s.gaps = delta > 1 ? s.gaps + 1 : 0
    if (s.gaps === 1) return
    s.frames++
    // The first frames include shader compilation.
    if (s.frames <= (delta > HOPELESS ? 2 : 10)) return
    s.counted++
    s.time += delta
    if (s.counted < 40 && !(s.time > 0.8 && s.counted >= 3)) return
    const average = s.time / s.counted
    const dpr = s.dpr || Math.min(window.devicePixelRatio, maxDpr)
    // What a frame would cost at the lowest resolution, if every pixel less made it faster.
    const atBest = average * Math.min(1, LOWEST_DPR / dpr) ** 2
    if (atBest > HOPELESS) onStruggle?.()
    else if (average > SMOOTH && dpr > LOWEST_DPR) {
      s.dpr = average > HOPELESS ? LOWEST_DPR : Math.max(LOWEST_DPR, dpr * 0.75)
      setDpr(s.dpr)
    }
    s.frames = 0
    s.counted = 0
    s.time = 0
  })
  return null
}

/**
 * Frames the bud: `BUD_FRAME` world units fill the same box the still image has in CSS (see budFrame.ts), so the
 * swap from still to 3D does not jump. `zoom` goes from 0 (whole bud) to 1 (close enough to see the frost).
 */
function FitCamera({ zoom }: { zoom?: MotionValue<number> }) {
  const get = useThree((s) => s.get)
  const size = useThree((s) => s.size)
  const place = useCallback(() => {
    const { invalidate } = get()
    const camera = get().camera as PerspectiveCamera
    const amount = zoom?.get() ?? 0
    const scale = 1 + amount * (cfg.camera.closest - 1)
    const box = budBox(size.width, size.height)
    const pixelsPerUnit = box.height / BUD_FRAME
    const distance = size.height / pixelsPerUnit / (2 * Math.tan((cfg.camera.fov * Math.PI) / 360))
    // Zooming moves the camera in and changes the lens a little, so the frost fills the screen without clipping.
    const near = distance / scale
    camera.zoom = near < cfg.camera.minDistance ? cfg.camera.minDistance / near : 1
    camera.position.set(cfg.camera.target[0] * amount, cfg.camera.target[1] * amount, Math.max(near, cfg.camera.minDistance))
    camera.near = Math.max(0.1, camera.position.z - 3)
    camera.far = camera.position.z + 3
    const shift = (0.5 - box.center) * (1 - amount)
    camera.setViewOffset(size.width, size.height, 0, shift * size.height, size.width, size.height)
    camera.updateProjectionMatrix()
    invalidate()
  }, [get, size, zoom])
  useLayoutEffect(place, [place])
  useEffect(() => zoom?.on('change', place), [place, zoom])
  return null
}

interface BudProps {
  quality: NuggetQuality
  spin: RefObject<SpinState>
  lamp: RefObject<Lamp>
  autoSpin: number
  /** Called after one full turn. Without it the bud turns until it is stopped. */
  onTurned?: () => void
  grown: boolean
  onReady?: () => void
}

/** Radians per second of the single turn on a slow device: a full circle in about seven seconds. */
const SINGLE_TURN = 0.9
const STEM_END = -cfg.shape.height / 2 - cfg.shape.stemLength
const GROW_SECONDS = 4.2
/** Direction of the hard glint on every resin head, before the pointer moves it. */
const GLINT = [-0.42, 0.5, 0] as const
const { key, rimLeft, rimRight } = cfg.light

function Bud({ quality, spin, lamp, autoSpin, onTurned, grown, onReady }: BudProps) {
  const group = useRef<Group>(null)
  const light = useRef<DirectionalLight>(null)
  const growth = useMotionValue(grown ? 1 : 0)
  const glint = useMemo(() => ({ value: new Vector3(...GLINT) }), [])
  const get = useThree((s) => s.get)
  const [compiled, setCompiled] = useState(false)
  const invalidate = useThree((s) => s.invalidate)
  const meshes = useMemo(
    () =>
      buildMeshes(
        quality,
        {
          get value() {
            return growth.get()
          },
        },
        glint,
      ),
    [quality, growth, glint],
  )
  useEffect(() => () => disposeMeshes(meshes), [meshes])
  useEffect(() => invalidate(), [autoSpin, compiled, invalidate])

  // Where the single turn ends, once one has begun.
  const end = useRef<number | null>(null)
  useEffect(() => {
    end.current = null
  }, [autoSpin, onTurned])

  // Shaders compile in the background first. Drawing right away would freeze the page while they do.
  useEffect(() => {
    const { gl, scene, camera } = get()
    let current = true
    const show = () => current && setCompiled(true)
    gl.compileAsync(scene, camera).then(show, show)
    return () => {
      current = false
    }
  }, [get, meshes])

  useEffect(() => {
    if (!compiled) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => onReady?.())
    })
    return () => cancelAnimationFrame(frame)
  }, [compiled, onReady])

  useEffect(() => {
    if (!compiled || !grown || growth.get() === 1) return
    if (autoSpin === 0) {
      growth.set(1)
      invalidate()
      return
    }
    // Turns as it opens, like a time-lapse, and slows down to its usual spin.
    startSpin(spin.current, 3.2)
    const run = animate(growth, 1, {
      duration: GROW_SECONDS,
      ease: [0.35, 0.12, 0.45, 0.95],
      onUpdate: () => invalidate(),
    })
    return () => run.stop()
  }, [autoSpin, compiled, grown, growth, invalidate, spin])

  useFrame((_, delta) => {
    const size = 1 - (1 - growth.get()) ** 3
    group.current?.scale.set(0.16 + 0.84 * size, 0.1 + 0.9 * size, 0.16 + 0.84 * size)
    group.current?.position.setY(STEM_END * 0.9 * (1 - size))
    // Shadows are drawn from full-size parts, so they only come in once the parts have opened.
    if (light.current) light.current.shadow.intensity = Math.max(0, growth.get() * 2.5 - 1.5)
    const following = stepLamp(lamp.current, Math.min(delta, 0.25))
    const { x, y } = lamp.current
    light.current?.position.set(key.position[0] + x * 3.4, key.position[1] + y * 2, key.position[2])
    glint.value.set(GLINT[0] + x * 0.55, GLINT[1] + y * 0.4, 0)
    const once = onTurned !== undefined && autoSpin > 0
    if (once) end.current ??= spin.current.yaw + Math.PI * 2
    // A slow device draws few frames, so each has to cover the time that really passed.
    const moving = stepSpin(spin.current, Math.min(delta, once ? 0.6 : 0.25), {
      autoSpin: once ? SINGLE_TURN : autoSpin,
      inertia: cfg.motion.inertia,
      maxTilt: cfg.motion.maxTilt,
    })
    if (once && end.current !== null && spin.current.yaw >= end.current) {
      stopSpin(spin.current)
      onTurned()
    }
    group.current?.rotation.set(spin.current.pitch, spin.current.yaw, 0)
    // The canvas only draws on demand: a still bud costs nothing.
    if (moving || following) invalidate()
  })

  return (
    <>
      <directionalLight
        ref={light}
        color={key.color}
        intensity={key.intensity}
        position={[...key.position]}
        castShadow={quality.shadowMapSize > 0}
        shadow-mapSize={[quality.shadowMapSize || 512, quality.shadowMapSize || 512]}
        shadow-camera-left={-2.1}
        shadow-camera-right={2.1}
        shadow-camera-top={2.1}
        shadow-camera-bottom={-2.1}
        shadow-camera-near={2}
        shadow-camera-far={11}
        shadow-bias={-0.0006}
        shadow-normalBias={0.012}
        shadow-radius={3}
      />
      <directionalLight color={rimLeft.color} intensity={rimLeft.intensity} position={[...rimLeft.position]} />
      <directionalLight color={rimRight.color} intensity={rimRight.intensity} position={[...rimRight.position]} />
      <group rotation={[0, 0, cfg.motion.lean]} position={[0, 0.1, 0]}>
        <group ref={group} visible={compiled}>
          {meshes.map((mesh) => (
            <primitive key={mesh.uuid} object={mesh} />
          ))}
        </group>
      </group>
    </>
  )
}

export default function HeroNugget({ className, paused = false, hidden = false, zoom, grown = true, onReady, onStruggle }: HeroNuggetProps) {
  const wrapper = useRef<HTMLDivElement>(null)
  const spin = useRef<SpinState>(createSpin(0.4))
  const lamp = useRef<Lamp>(createLamp())
  const [struggling, setStruggling] = useState(false)
  const redraw = useRef<() => void>(() => {})
  const reducedMotion = useReducedMotion()
  const inView = useInView(wrapper, '80px')
  const visible = inView && !hidden
  // Back in sight: the canvas only draws on demand, so it has to be asked to go on.
  useEffect(() => {
    if (visible) redraw.current()
  }, [visible])
  const [quality, setQuality] = useState<NuggetQuality | null>(null)
  const drawable = useSyncExternalStore(subscribeWebgl, webglAvailable, () => false)

  // Starting 3D can hold up a slow device for seconds. Someone who is typing or has the menu open goes first.
  useEffect(() => {
    const start = () => {
      if (document.activeElement?.matches('input, textarea') || document.querySelector('header[data-open]')) return
      clearInterval(timer)
      const width = wrapper.current?.clientWidth ?? 0
      setQuality(width < cfg.reducedBelowWidth ? cfg.quality.reduced : cfg.quality.full)
    }
    const timer = window.setInterval(start, START_AFTER)
    return () => clearInterval(timer)
  }, [])

  // Listens on the window: text and controls lie over the bud and would swallow the pointer.
  useEffect(() => {
    if (reducedMotion || !visible || struggling) return
    const aim = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      aimLamp(lamp.current, (e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)
      redraw.current()
    }
    window.addEventListener('pointermove', aim, { passive: true })
    return () => window.removeEventListener('pointermove', aim)
  }, [reducedMotion, visible, struggling])

  const rest = () => {
    setStruggling(true)
    stopSpin(spin.current)
    onStruggle?.()
  }
  const turned = useCallback(() => onStruggle?.(), [onStruggle])

  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    let last = { x: 0, y: 0, time: 0 }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      spin.current.dragging = true
      last = { x: e.clientX, y: e.clientY, time: e.timeStamp }
      el.setPointerCapture(e.pointerId)
      el.style.cursor = 'grabbing'
      redraw.current()
    }
    const move = (e: PointerEvent) => {
      if (!spin.current.dragging) return
      const { dragSpeed, maxTilt } = cfg.motion
      dragSpin(spin.current, (e.clientX - last.x) * dragSpeed, (e.clientY - last.y) * dragSpeed, (e.timeStamp - last.time) / 1000, maxTilt)
      last = { x: e.clientX, y: e.clientY, time: e.timeStamp }
      redraw.current()
    }
    const up = () => {
      spin.current.dragging = false
      el.style.cursor = 'grab'
      redraw.current()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [])

  return (
    <div
      ref={wrapper}
      className={className}
      role="img"
      aria-label="Rotating 3D model of a cannabis bud covered in frosty trichomes and orange pistils"
      // pan-y keeps vertical page scrolling on touch screens.
      style={{ touchAction: 'pan-y', cursor: 'grab', userSelect: 'none' }}
    >
      {quality && drawable && (
        <Canvas
          frameloop={visible ? 'demand' : 'never'}
          dpr={[1, quality.maxDpr]}
          shadows={quality.shadowMapSize > 0 ? { type: PCFShadowMap } : false}
          camera={{ fov: cfg.camera.fov, position: [0, 0, 9] }}
          gl={startNugget}
          style={{ pointerEvents: 'none' }}
          onCreated={(state) => {
            // Reading shader logs waits for the compiler.
            state.gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
            state.gl.setClearColor(0x000000, 0)
            state.gl.toneMappingExposure = cfg.light.exposure
            redraw.current = () => state.invalidate()
            if (drawnByProcessor(state.gl)) rest()
          }}
        >
          <StudioLight />
          <FitCamera zoom={zoom} />
          <AdaptiveResolution maxDpr={quality.maxDpr} onStruggle={struggling ? undefined : rest} />
          <Bud quality={quality} spin={spin} lamp={lamp} autoSpin={reducedMotion || paused ? 0 : cfg.motion.autoSpin} onTurned={struggling ? turned : undefined} grown={grown || reducedMotion} onReady={onReady} />
        </Canvas>
      )}
    </div>
  )
}
