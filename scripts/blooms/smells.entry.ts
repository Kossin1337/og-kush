/** Runs in the page that smells.mjs opens. Draws one smell on its own. */
import { PerspectiveCamera, NeutralToneMapping, Scene, WebGLRenderer } from 'three'
import { createSmells } from '@/components/three/smells/cage'
import { SMELLS } from '@/components/three/smells'
import { lightStudio } from '@/components/three/studio'

const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setClearColor(0x000000, 0)
renderer.toneMapping = NeutralToneMapping
const scene = new Scene()
lightStudio(renderer, scene)
const camera = new PerspectiveCamera(22, 1, 1, 30)
camera.position.set(0.5, 1.9, 5.6)
camera.lookAt(0, 0, 0)

function draw(word: string, size: number): string {
  renderer.setSize(size, size, false)
  const smells = createSmells([word], 0)
  scene.add(smells.group)
  renderer.render(scene, camera)
  scene.remove(smells.group)
  smells.dispose()
  return renderer.domElement.toDataURL()
}

declare global {
  interface Window {
    smells: { words: readonly string[]; draw: typeof draw }
  }
}
window.smells = { words: SMELLS, draw }
