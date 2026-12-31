'use client'

import dynamic from 'next/dynamic'
import { useRef, useState, useSyncExternalStore } from 'react'
import { elementColor } from '@/components/molecule/colors'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { useInView, useReducedMotion, webglAvailable } from '@/components/three/hooks'
import { elementName, elementsOf, viewSize } from '@/lib/moleculeGeometry'
import type { Molecule } from '@/lib/molecules'
import styles from './MoleculeHero.module.scss'

const MoleculeScene = dynamic(() => import('@/components/molecule/MoleculeScene'), { ssr: false })

const never = () => () => {}

interface Props {
  molecule: Molecule
  name: string
  color: string
}

/**
 * The page opens on the flat drawing the server sent. Once three.js has loaded, the model takes over at the same size
 * and unfolds. Without WebGL the drawing stays and the controls never appear.
 */
export default function MoleculeHero({ molecule, name, color }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage)
  const supported = useSyncExternalStore(never, webglAvailable, () => false)
  const still = useReducedMotion()
  const [ready, setReady] = useState(false)
  const [flat, setFlat] = useState(false)
  const [hydrogens, setHydrogens] = useState(true)
  const [paused, setPaused] = useState(false)

  return (
    <>
      <div ref={stage} className={styles.stage}>
        <div className={styles.sketch} data-hidden={ready}>
          <MoleculeSketch molecule={molecule} frame={viewSize(molecule)} />
        </div>
        {supported && (
          <MoleculeScene
            className={styles.scene}
            molecule={molecule}
            color={color}
            flat={flat}
            hydrogens={hydrogens}
            paused={paused}
            visible={visible}
            label={`3D model of ${name}. Drag it or use the arrow keys to turn it.`}
            onReady={() => setReady(true)}
          />
        )}
      </div>
      <div className={styles.controls} data-ready={ready}>
        <button type="button" onClick={() => setFlat(!flat)}>
          {flat ? 'Unfold to 3D' : 'Flatten'}
        </button>
        <button type="button" disabled={flat} onClick={() => setHydrogens(!hydrogens)}>
          {hydrogens ? 'Hide hydrogen' : 'Show hydrogen'}
        </button>
        {!still && (
          <button type="button" disabled={flat} onClick={() => setPaused(!paused)}>
            {paused ? 'Spin' : 'Pause'}
          </button>
        )}
        <ul aria-label="Colours in the model">
          {elementsOf(molecule).map(({ symbol }) => (
            <li key={symbol}>
              <span style={{ background: elementColor(symbol, color) }} />
              {elementName(symbol).replace(/^./, (c) => c.toUpperCase())}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
