'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, type RootState, useFrame, useThree } from '@react-three/fiber'
import { animate } from 'framer-motion'
import { type KeyboardEvent, type PointerEvent, type RefObject, useEffect, useMemo, useRef } from 'react'
import {
  Color,
  CylinderGeometry,
  type Group,
  InstancedMesh,
  Matrix4,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  type PerspectiveCamera,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three'
import { useReducedMotion } from '@/components/three/hooks'
import { startRenderer } from '@/components/three/startRenderer'
import { createSticks, flatPosition, mixVec, solidPosition, viewSize } from '@/lib/moleculeGeometry'
import type { Molecule } from '@/lib/molecules'
import { elementColor } from './colors'

const FOV = 20
const startMolecule = startRenderer(NeutralToneMapping, { alpha: true, antialias: true })
/** Radians per second. */
const SPIN = 0.32
const DRAG = 0.009
/** The canvas is this much larger than its stage (see .scene), so a tilted model is not cut off. */
const BLEED = 1.1
const KEY_STEP = Math.PI / 12
/** Atom radii in angstrom. The flat drawing uses one radius for sticks and joints, like a pen line. */
const PEN = 0.085
const STICK = 0.115
const RADIUS: Record<string, number> = { H: 0.27, C: 0.42 }
const OTHER_RADIUS = 0.45

const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)

/** Changed by pointers, keys and animations; read once per frame. Kept out of React state on purpose. */
interface Motion {
  turn: Quaternion
  /** Leftover speed after a drag, around the screen's Y and X axes. */
  speed: [number, number]
  dragging: boolean
  /** 0 is the flat drawing, 1 the 3D shape. */
  solid: number
  hydrogens: number
}

export interface MoleculeSceneProps {
  molecule: Molecule
  color: string
  flat: boolean
  hydrogens: boolean
  /** The pause button. Dragging still works. */
  paused: boolean
  visible: boolean
  label: string
  className?: string
  onReady: () => void
}

function buildParts(molecule: Molecule, color: string) {
  const material = new MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18 })
  const sticksAt = createSticks(molecule)
  const flat = molecule.atoms.map((_, i) => flatPosition(molecule, i))
  const solid = molecule.atoms.map((_, i) => solidPosition(molecule, i))
  const elements = molecule.atoms.map((atom) => atom.element)
  const parents = elements.map((element, i) => {
    const bond = element === 'H' ? molecule.bonds.find(({ a, b }) => a === i || b === i) : undefined
    return bond && (bond.a === i ? bond.b : bond.a)
  })
  const stickCount = sticksAt(solid, 1).length

  const atoms = new InstancedMesh(new SphereGeometry(1, 40, 28), material, elements.length)
  // Two halves per stick, each in the colour of its atom.
  const halves = new InstancedMesh(new CylinderGeometry(1, 1, 1, 20, 1, true), material, stickCount * 2)
  const tint = new Color()
  elements.forEach((element, i) => atoms.setColorAt(i, tint.set(elementColor(element, color))))
  sticksAt(solid, 1).forEach(({ a, b }, i) => {
    halves.setColorAt(i * 2, tint.set(elementColor(elements[a]!, color)))
    halves.setColorAt(i * 2 + 1, tint.set(elementColor(elements[b]!, color)))
  })
  for (const mesh of [atoms, halves]) {
    mesh.frustumCulled = false
    mesh.castShadow = true
    mesh.receiveShadow = true
  }

  const matrix = new Matrix4()
  const q = new Quaternion()
  const size = new Vector3()
  const [from, to, middle, axis] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()]

  function pose(t: number, hydrogens: number) {
    const shown = hydrogens * Math.min(1, Math.max(0, t))
    const positions = flat.map((p, i) => mixVec(p, solid[i]!, t))
    // Hidden hydrogens slide back into the atom that carries them.
    parents.forEach((parent, i) => {
      if (parent !== undefined) positions[i] = mixVec(positions[parent]!, positions[i]!, hydrogens)
    })
    elements.forEach((element, i) => {
      const full = RADIUS[element] ?? OTHER_RADIUS
      const flatSize = element === 'C' ? PEN : OTHER_RADIUS * 0.6
      const radius = element === 'H' ? full * shown : flatSize + (full - flatSize) * t
      atoms.setMatrixAt(i, matrix.compose(from.set(...positions[i]!), q.identity(), size.setScalar(Math.max(radius, 1e-4))))
    })
    sticksAt(positions, t).forEach((stick, i) => {
      const toHydrogen = elements[stick.a] === 'H' || elements[stick.b] === 'H'
      const radius = Math.max((PEN + (STICK - PEN) * t) * (toHydrogen ? shown : 1), 1e-4)
      from.set(...stick.from)
      to.set(...stick.to)
      middle.addVectors(from, to).multiplyScalar(0.5)
      const length = axis.subVectors(to, from).length()
      if (length > 1e-5) q.setFromUnitVectors(Y, axis.divideScalar(length))
      size.set(radius, Math.max(length / 2, 1e-4), radius)
      halves.setMatrixAt(i * 2, matrix.compose(from.add(middle).multiplyScalar(0.5), q, size))
      halves.setMatrixAt(i * 2 + 1, matrix.compose(to.add(middle).multiplyScalar(0.5), q, size))
    })
    atoms.instanceMatrix.needsUpdate = true
    halves.instanceMatrix.needsUpdate = true
  }

  const dispose = () => {
    for (const mesh of [atoms, halves]) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    material.dispose()
  }
  return { atoms, halves, pose, dispose }
}

type ModelProps = Pick<MoleculeSceneProps, 'molecule' | 'color' | 'flat' | 'hydrogens' | 'onReady'> & {
  motionRef: RefObject<Motion>
  spinning: boolean
  still: boolean
}

function Model({ molecule, color, flat, hydrogens, motionRef, spinning, still, onReady }: ModelProps) {
  const group = useRef<Group>(null)
  const posed = useRef('')
  const ready = useRef(false)
  const invalidate = useThree((state) => state.invalidate)
  const parts = useMemo(() => buildParts(molecule, color), [molecule, color])
  const size = useMemo(() => viewSize(molecule), [molecule])

  useEffect(() => {
    posed.current = ''
    invalidate()
    return parts.dispose
  }, [parts, invalidate])

  useEffect(() => {
    const state = motionRef.current
    const goal = flat ? 0 : 1
    if (still) {
      state.solid = goal
      if (flat) state.turn.identity()
      invalidate()
      return
    }
    const controls = animate(state.solid, goal, {
      // The first unfold waits until the drawing has been seen.
      delay: ready.current ? 0 : 0.5,
      type: 'spring',
      duration: 1.5,
      bounce: goal ? 0.18 : 0,
      onUpdate: (value) => {
        state.solid = value
        invalidate()
      },
    })
    return () => controls.stop()
  }, [flat, still, motionRef, invalidate])

  useEffect(() => {
    const state = motionRef.current
    const controls = animate(state.hydrogens, hydrogens ? 1 : 0, {
      duration: still ? 0 : 0.35,
      onUpdate: (value) => {
        state.hydrogens = value
        invalidate()
      },
    })
    return () => controls.stop()
  }, [hydrogens, still, motionRef, invalidate])

  useEffect(() => invalidate(), [spinning, invalidate])

  useFrame((root: RootState, delta) => {
    const state = motionRef.current
    const camera = root.camera as PerspectiveCamera
    const distance = (BLEED * size * Math.max(1, root.size.height / root.size.width)) / 2 / Math.tan((FOV * Math.PI) / 360)
    if (camera.position.z !== distance) {
      camera.position.set(0, 0, distance)
      camera.near = distance / 4
      camera.far = distance * 3
      camera.updateProjectionMatrix()
    }

    const key = `${state.solid} ${state.hydrogens}`
    if (posed.current !== key) {
      parts.pose(state.solid, state.hydrogens)
      posed.current = key
    }

    // After an idle stretch the first delta spans the whole pause.
    const dt = Math.min(delta, 0.05)
    let moving = false
    if (!state.dragging) {
      const [yaw, pitch] = state.speed
      if (Math.abs(yaw) + Math.abs(pitch) > 0.02) {
        turnBy(state, yaw * dt, pitch * dt)
        const drag = Math.exp(-dt * 3.2)
        state.speed = [yaw * drag, pitch * drag]
        moving = true
      }
      if (flat && state.turn.angleTo(IDENTITY) > 0.001) {
        state.turn.slerp(IDENTITY, 1 - Math.exp(-dt * 5))
        moving = true
      }
      if (spinning && !flat) {
        turnBy(state, SPIN * dt * Math.max(0, Math.min(1, state.solid)), 0)
        moving = true
      }
    }
    group.current?.quaternion.copy(state.turn)
    if (!ready.current) {
      ready.current = true
      requestAnimationFrame(onReady)
    }
    if (moving) invalidate()
  })

  return (
    <>
      <directionalLight
        castShadow
        position={[-size * 0.5, size * 0.9, size * 1.1]}
        intensity={2.6}
        color="#fff8ee"
        shadow-mapSize={[1024, 1024]}
        shadow-radius={5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-size / 2}
        shadow-camera-right={size / 2}
        shadow-camera-top={size / 2}
        shadow-camera-bottom={-size / 2}
        shadow-camera-far={size * 3}
      />
      <directionalLight position={[size, size * 0.1, -size]} intensity={1.8} />
      <group ref={group}>
        <primitive object={parts.atoms} />
        <primitive object={parts.halves} />
      </group>
    </>
  )
}

const IDENTITY = new Quaternion()
const step = new Quaternion()

function turnBy(state: Motion, yaw: number, pitch: number) {
  state.turn.premultiply(step.setFromAxisAngle(Y, yaw)).premultiply(step.setFromAxisAngle(X, pitch)).normalize()
}

/** Ball-and-stick model. Starts as the flat drawing, then unfolds into its computed 3D shape. */
export default function MoleculeScene({ molecule, color, flat, hydrogens, paused, visible, label, className, onReady }: MoleculeSceneProps) {
  const still = useReducedMotion()
  const pointer = useRef({ id: -1, x: 0, y: 0, time: 0 })
  const refresh = useRef<() => void>(() => {})
  const motionRef = useRef<Motion>({ turn: new Quaternion(), speed: [0, 0], dragging: false, solid: 0, hydrogens: 1 })

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || pointer.current.id !== -1) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp }
    motionRef.current.dragging = true
    motionRef.current.speed = [0, 0]
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = pointer.current
    if (last.id !== event.pointerId) return
    const yaw = (event.clientX - last.x) * DRAG
    const pitch = (event.clientY - last.y) * DRAG
    const seconds = Math.max(0.008, (event.timeStamp - last.time) / 1000)
    pointer.current = { id: last.id, x: event.clientX, y: event.clientY, time: event.timeStamp }
    const limit = (value: number) => Math.max(-6, Math.min(6, value))
    turnBy(motionRef.current, yaw, pitch)
    motionRef.current.speed = [limit(yaw / seconds), limit(pitch / seconds)]
    refresh.current()
  }

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (pointer.current.id !== event.pointerId) return
    // Holding still before letting go means "stop here".
    if (still || event.timeStamp - pointer.current.time > 80) motionRef.current.speed = [0, 0]
    pointer.current.id = -1
    motionRef.current.dragging = false
    refresh.current()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    }
    const turn = turns[event.key]
    if (!turn) return
    event.preventDefault()
    turnBy(motionRef.current, ...turn)
    refresh.current()
  }

  return (
    <div
      className={className}
      role="group"
      aria-label={label}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <Canvas
        aria-hidden
        frameloop="demand"
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ fov: FOV, position: [0, 0, 30] }}
        gl={startMolecule}
        onCreated={(state) => {
          refresh.current = state.invalidate
        }}
      >
        <Environment resolution={128} frames={1} environmentIntensity={0.75}>
          <color attach="background" args={['#c9d2c9']} />
          <Lightformer form="rect" intensity={5} position={[-3, 6, 4]} scale={[8, 4, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={3} position={[7, 1, -1]} scale={[3, 8, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} position={[0, -6, 2]} scale={[8, 5, 1]} color="#d8f5cf" target={[0, 0, 0]} />
        </Environment>
        <Model
          molecule={molecule}
          color={color}
          flat={flat}
          hydrogens={hydrogens}
          motionRef={motionRef}
          spinning={visible && !paused && !still}
          still={still}
          onReady={onReady}
        />
      </Canvas>
    </div>
  )
}
