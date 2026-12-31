'use client'

import dynamic from 'next/dynamic'
import { useRef, useState, useSyncExternalStore } from 'react'
import { useInView, useReducedMotion, webglAvailable } from '@/components/three/hooks'
import { elementName, elementsOf, viewSize } from '@/lib/moleculeGeometry'
import type { Molecule } from '@/lib/molecules'
import { elementColor } from './colors'
import MoleculeSketch from './MoleculeSketch'
import styles from './MoleculeViewer.module.scss'

const MoleculeScene = dynamic(() => import('./MoleculeScene'), { ssr: false })

const never = () => () => {}

/**
 * The server sends the flat drawing. Once three.js has loaded, the model takes over at the same size and place,
 * then unfolds. Without WebGL the drawing stays and the controls never appear.
 */
export default function MoleculeViewer({ molecule, name, color, className = '' }: { molecule: Molecule; name: string; color: string; className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage)
  const supported = useSyncExternalStore(never, webglAvailable, () => false)
  const still = useReducedMotion()
  const [ready, setReady] = useState(false)
  const [flat, setFlat] = useState(false)
  const [hydrogens, setHydrogens] = useState(true)
  const [paused, setPaused] = useState(false)

  return (
    <div className={`${styles.viewer} ${className}`}>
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
    </div>
  )
}
