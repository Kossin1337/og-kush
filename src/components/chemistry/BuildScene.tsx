'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { type PointerEvent, type RefObject, useEffect, useMemo, useRef } from 'react'
import { Color, CylinderGeometry, InstancedMesh, Matrix4, MeshPhysicalMaterial, NeutralToneMapping, type PerspectiveCamera, Quaternion, SphereGeometry, Vector3 } from 'three'
import { drawnByProcessor } from '@/components/three/hooks'
import { startRenderer } from '@/components/three/startRenderer'
import { arrange, type Change, changeBetween, type PathMolecule, type PathStep, planStep, type Spot } from '@/lib/pathway'
import { HYDROGEN, PIECE } from './colors'

const start = startRenderer(NeutralToneMapping, { alpha: true, antialias: true })
const FOV = 18
const RADIUS: Record<string, number> = { C: 0.46, O: 0.46, P: 0.58 }
const H_RADIUS = 0.25
const STICK = 0.13
const GAP = 0.34
const DRAG = 0.008
const UP = new Vector3(0, 1, 0)
const SIDE = new Vector3(1, 0, 0)

/** Where the molecules may stand, as shares of the canvas. */
export interface Room {
  left: number
  right: number
  top: number
  bottom: number
}

export interface BuildSceneProps {
  steps: PathStep[]
  molecules: PathMolecule[]
  /** The step the visitor is at. Between two whole numbers the atoms are on their way. */
  progressRef: RefObject<number>
  room: (width: number, height: number) => Room
  /** How much the title still needs the top of the picture: 1 at the very start, 0 from the first step on. */
  introRef: RefObject<number>
  still: boolean
  visible: boolean
  /** The names of the parts, which follow them. */
  labelsRef: RefObject<(HTMLElement | null)[]>
  onReady: () => void
  askRef: RefObject<() => void>
  className?: string
}

const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (value: number) => Math.min(1, Math.max(0, value))
/** A number between 0 and 1 that is always the same for a name. */
const fixed = (name: string) => {
  let hash = 7
  for (const letter of name) hash = (hash * 31 + letter.charCodeAt(0)) % 9973
  return (hash % 97) / 97
}

interface View {
  turn: Quaternion
  speed: [number, number]
  dragging: boolean
  at: number
  idle: number
}

function buildParts(steps: PathStep[], molecules: PathMolecule[]) {
  const plans = steps.map((step) => planStep(step, molecules))
  const changes: Change[] = plans.slice(1).map((plan, i) => changeBetween(plans[i]!, plan))
  const most = (count: (change: Change) => number) => Math.max(...changes.map(count))
  const material = new MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 })
  const atoms = new InstancedMesh(new SphereGeometry(1, 36, 24), material, most(({ atoms: a, hydrogens: h }) => a.length + h.length))
  const sticks = new InstancedMesh(new CylinderGeometry(1, 1, 1, 16, 1, true), material, most(({ bonds, hydrogens }) => bonds.length * 4 + hydrogens.length))
  for (const mesh of [atoms, sticks]) {
    mesh.frustumCulled = false
    mesh.castShadow = true
    mesh.receiveShadow = true
  }
  const tint = new Color()
  return {
    plans,
    changes,
    atoms,
    sticks,
    setAtom(index: number, matrix: Matrix4, color: string) {
      atoms.setMatrixAt(index, matrix)
      atoms.setColorAt(index, tint.set(color))
    },
    setStick(index: number, matrix: Matrix4, color: string) {
      sticks.setMatrixAt(index, matrix)
      sticks.setColorAt(index, tint.set(color))
    },
    finish(balls: number, lines: number) {
      atoms.count = balls
      sticks.count = lines
      for (const mesh of [atoms, sticks]) {
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }
    },
    dispose() {
      atoms.geometry.dispose()
      sticks.geometry.dispose()
      material.dispose()
    },
  }
}

function Molecules({ steps, molecules, progressRef, introRef, room, still, visible, labelsRef, onReady, viewRef }: Omit<BuildSceneProps, 'askRef' | 'className'> & { viewRef: RefObject<View> }) {
  const { invalidate, gl } = useThree()
  const built = useMemo(() => buildParts(steps, molecules), [steps, molecules])
  const slow = useMemo(() => drawnByProcessor(gl), [gl])
  const ready = useRef(false)
  const work = useMemo(
    () => ({
      matrix: new Matrix4(), none: new Quaternion(), turn: new Quaternion(), size: new Vector3(), a: new Vector3(), b: new Vector3(), middle: new Vector3(), axis: new Vector3(),
      side: new Vector3(), half: new Vector3(), turned: new Quaternion(), where: new Map<string, Vector3>(),
    }),
    [],
  )

  useEffect(() => {
    invalidate()
    return built.dispose
  }, [built, invalidate])
  useEffect(() => invalidate(), [visible, still, invalidate])

  useFrame(({ camera: any_, size }, delta) => {
    const camera = any_ as PerspectiveCamera
    const state = viewRef.current
    const dt = Math.min(delta, 0.05)
    const goal = Math.min(steps.length - 1, Math.max(0, progressRef.current))
    let moving = false
    if (still) state.at = Math.round(goal)
    else {
      const away = goal - state.at
      // A jump over several steps lands on the one before, so the last change can still be seen.
      if (Math.abs(away) > 1.6) state.at = goal - Math.sign(away)
      state.at += (goal - state.at) * (1 - Math.exp(-dt * 7))
      if (Math.abs(goal - state.at) < 0.0005) state.at = goal
      else moving = true
    }
    if (!state.dragging) {
      const [yaw, pitch] = state.speed
      if (Math.abs(yaw) + Math.abs(pitch) > 0.02) {
        turnBy(state.turn, yaw * dt, pitch * dt)
        const drag = Math.exp(-dt * 3)
        state.speed = [yaw * drag, pitch * drag]
        moving = true
      }
      if (!still && !slow && visible) {
        state.idle += dt
        moving = true
      }
    }

    const index = Math.min(steps.length - 2, Math.floor(state.at))
    const t = state.at - index
    const [before, after] = [built.plans[index]!, built.plans[index + 1]!]
    const change = built.changes[index]!
    const k = ease(t)

    // The camera holds both the picture that leaves and the one that comes.
    const box = room(size.width, size.height)
    const fit = (wide: number, high: number) => Math.max(wide / (size.width * (box.right - box.left)), high / (size.height * (box.bottom - box.top)))
    /** Two molecules stand side by side or one above the other, whichever shows them larger. */
    const settle = (parts: typeof before.parts) => {
      const [row, column] = [arrange(parts, false), arrange(parts, true, 1.7)]
      return fit(row.wide, row.high) < fit(column.wide, column.high) ? row : column
    }
    const [here, there] = [settle(before.parts), settle(after.parts)]
    const unit = Math.max(0.0001, fit(here.wide, here.high) * (1 - k) + fit(there.wide, there.high) * k) * (1 + 0.08 * Math.sin(Math.PI * t))
    const distance = (unit * size.height) / 2 / Math.tan((FOV * Math.PI) / 360)
    camera.position.set(0, 0, distance)
    camera.near = distance / 6
    camera.far = distance * 4
    camera.setViewOffset(size.width, size.height, size.width * (0.5 - (box.left + box.right) / 2), size.height * (0.5 - (box.top + box.bottom) / 2), size.width, size.height)

    const { matrix, none, turn, size: scale, a, b, middle, axis, side, half, turned, where } = work
    turned.setFromAxisAngle(UP, Math.sin(state.idle * 0.45) * 0.55).multiply(state.turn)
    const place = (spot: Spot, parts: typeof here, out: Vector3) => {
      const mid = parts.middles[spot.part]!
      return out.set(...spot.at).applyQuaternion(turned).add(half.set(...mid))
    }
    where.clear()
    const shown = new Map<string, number>()
    /** Each atom leaves a little earlier or later than its neighbours, and swings out on the way. */
    const fly = (key: string, from: Spot | null, to: Spot | null): { at: Vector3; size: number } => {
      const own = ease(clamp(t * 1.35 - fixed(key) * 0.35))
      const at = new Vector3()
      if (from && to) {
        place(from, here, a)
        place(to, there, b)
        const far = a.distanceTo(b)
        at.lerpVectors(a, b, own)
        const out = Math.sin(Math.PI * own) * Math.min(1.1, far * 0.22)
        at.x += (fixed(`${key}x`) - 0.5) * 2 * out
        at.y += (fixed(`${key}y`) - 0.5) * 2 * out
        at.z += out
        return { at, size: 1 }
      }
      // What breaks off drifts away and gets smaller, what joins comes in from outside.
      const gone = to ? 1 - own : own
      place((to ?? from)!, to ? there : here, at)
      a.set(...(to ? there : here).middles[(to ?? from)!.part]!)
      b.subVectors(at, a)
      at.addScaledVector(b, gone * 0.9)
      at.y += gone * gone * (to ? -1.5 : 3)
      return { at, size: clamp(1.15 - gone * 1.15) }
    }

    let count = 0
    const ball = (at: Vector3, radius: number, color: string) => {
      built.setAtom(count++, matrix.compose(at, none, scale.setScalar(Math.max(radius, 1e-4))), color)
    }
    const colorOf = new Map<string, string>()
    for (const { key, element, origin, from, to } of change.atoms) {
      const { at, size: full } = fly(key, from, to)
      where.set(key, at)
      shown.set(key, full)
      colorOf.set(key, PIECE[origin])
      ball(at, (RADIUS[element] ?? 0.46) * full, PIECE[origin])
    }
    let lines = 0
    const stick = (from: Vector3, to: Vector3, radius: number, first: string, second: string) => {
      axis.subVectors(to, from)
      const length = axis.length()
      if (length < 1e-4) return
      turn.setFromUnitVectors(UP, axis.divideScalar(length))
      scale.set(Math.max(radius, 1e-4), length / 2, Math.max(radius, 1e-4))
      for (const [share, color] of [
        [0.25, first],
        [0.75, second],
      ] as const) {
        middle.lerpVectors(from, to, share)
        built.setStick(lines++, matrix.compose(middle, turn, scale), color)
      }
    }
    for (const { a: one, b: other, from, to } of change.bonds) {
      const [p, q] = [where.get(one)!, where.get(other)!]
      const there_ = Math.min(shown.get(one)!, shown.get(other)!)
      // Old bonds let go at once, new ones close when the atoms have arrived.
      const firm = from > 0 && to > 0 ? 1 : to > 0 ? ease(clamp((t - 0.72) / 0.28)) : 1 - ease(clamp(t / 0.22))
      const radius = STICK * firm * there_
      const double = clamp((from > 0 ? from : to) - 1) * (1 - k) + clamp((to > 0 ? to : from) - 1) * k
      axis.subVectors(q, p)
      side.set(0, 0, 1).applyQuaternion(turned).cross(axis)
      if (side.lengthSq() < 1e-4) side.copy(SIDE)
      side.normalize().multiplyScalar((GAP / 2) * double)
      const [u, v] = [new Vector3().addVectors(p, side), new Vector3().addVectors(q, side)]
      const slim = radius * (1 - 0.18 * double)
      stick(u, v, slim, colorOf.get(one)!, colorOf.get(other)!)
      if (double > 0.02) stick(u.subVectors(p, side), v.subVectors(q, side), slim, colorOf.get(one)!, colorOf.get(other)!)
    }
    for (const { parent, from, to } of change.hydrogens) {
      const { at, size: full } = fly(parent, from, to)
      const home = where.get(parent)
      const grown = from && to ? full : to ? ease(clamp((t - 0.6) / 0.4)) : 1 - ease(clamp(t / 0.3))
      // A hydrogen that comes or goes slides in and out of its atom.
      if (home && !(from && to)) at.lerpVectors(home, at, grown)
      ball(at, H_RADIUS * grown * (shown.get(parent) ?? 1), HYDROGEN)
      if (home) {
        axis.subVectors(at, home)
        const length = axis.length()
        if (length > 1e-3) {
          turn.setFromUnitVectors(UP, axis.divideScalar(length))
          const slim = Math.max(0.085 * grown, 1e-4)
          built.setStick(lines++, matrix.compose(middle.addVectors(at, home).multiplyScalar(0.5), turn, scale.set(slim, length, slim)), colorOf.get(parent) ?? HYDROGEN)
        }
      }
    }
    built.finish(count, lines)

    // Names stand under their molecules while these rest.
    camera.updateMatrixWorld()
    const near = Math.round(state.at)
    const rest = near === index ? here : there
    const plan = built.plans[near]!
    const calm = clamp(1 - Math.abs(state.at - near) * 5)
    labelsRef.current.forEach((label, i) => {
      if (!label) return
      const mid = rest.middles[i]
      label.style.opacity = mid ? String(calm * (1 - introRef.current)) : '0'
      if (!mid) return
      a.set(mid[0], mid[1] - plan.parts[i]!.high, mid[2]).project(camera)
      label.style.transform = `translate(${((a.x + 1) / 2) * size.width}px, ${((1 - a.y) / 2) * size.height}px) translate(-50%, 0.2rem)`
    })

    if (!ready.current) {
      ready.current = true
      requestAnimationFrame(onReady)
    }
    if (moving) invalidate()
  })

  return (
    <>
      <primitive object={built.atoms} />
      <primitive object={built.sticks} />
    </>
  )
}

const step = new Quaternion()
const turnBy = (turn: Quaternion, yaw: number, pitch: number) => turn.premultiply(step.setFromAxisAngle(UP, yaw)).premultiply(step.setFromAxisAngle(SIDE, pitch)).normalize()

/** The atoms of the whole route. Follows `progress`, turns when dragged. */
export default function BuildScene({ askRef, className, ...rest }: BuildSceneProps) {
  const viewRef = useRef<View>({ turn: new Quaternion(), speed: [0, 0], dragging: false, at: 0, idle: 0 })
  const pointer = useRef({ id: -1, x: 0, y: 0, time: 0 })

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || pointer.current.id !== -1) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp }
    viewRef.current.dragging = true
    viewRef.current.speed = [0, 0]
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const last = pointer.current
    if (last.id !== event.pointerId) return
    // A finger that goes up or down scrolls the page, so touch only turns sideways.
    const [yaw, pitch] = [(event.clientX - last.x) * DRAG, event.pointerType === 'touch' ? 0 : (event.clientY - last.y) * DRAG]
    const seconds = Math.max(0.008, (event.timeStamp - last.time) / 1000)
    pointer.current = { id: last.id, x: event.clientX, y: event.clientY, time: event.timeStamp }
    turnBy(viewRef.current.turn, yaw, pitch)
    viewRef.current.speed = [Math.max(-6, Math.min(6, yaw / seconds)), Math.max(-6, Math.min(6, pitch / seconds))]
    askRef.current()
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    if (pointer.current.id !== event.pointerId) return
    if (rest.still || event.timeStamp - pointer.current.time > 80) viewRef.current.speed = [0, 0]
    pointer.current.id = -1
    viewRef.current.dragging = false
    askRef.current()
  }

  return (
    <div className={className} aria-hidden onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <Canvas
        frameloop="demand"
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ fov: FOV, position: [0, 0, 40] }}
        gl={start}
        onCreated={(state) => {
          askRef.current = state.invalidate
        }}
      >
        <Environment resolution={128} frames={1} environmentIntensity={0.62}>
          <color attach="background" args={['#cfc8de']} />
          <Lightformer form="rect" intensity={6} position={[-3, 6, 4]} scale={[8, 4, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={3} position={[7, 1, -1]} scale={[3, 8, 1]} target={[0, 0, 0]} />
        </Environment>
        <directionalLight
          castShadow
          position={[-6, 11, 14]}
          intensity={2.5}
          color="#fff8ee"
          shadow-mapSize={[1536, 1536]}
          shadow-radius={4}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
          shadow-camera-left={-16}
          shadow-camera-right={16}
          shadow-camera-top={16}
          shadow-camera-bottom={-16}
          shadow-camera-far={50}
        />
        <directionalLight position={[10, 1, -10]} intensity={1.8} />
        <Molecules {...rest} viewRef={viewRef} />
      </Canvas>
    </div>
  )
}
