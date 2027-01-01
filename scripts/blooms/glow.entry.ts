/** Runs in the page that glow.mjs opens. Draws one bloom with one terpene lit, as two pictures. */
import {
  Color, DoubleSide, IcosahedronGeometry, InstancedMesh, type Material, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping,
  PerspectiveCamera, Scene, WebGLRenderer,
} from 'three'
import { noseData } from '@/components/home/noseData'
import { bloomPose, createPose } from '@/components/strains/petals/pose'
import { fitBloom } from '@/components/strains/petals/fit'
import { lightStudio } from '@/components/three/studio'
import { createPetalGeometry } from '@/components/three/terpeneGeometry'
import { buildTerpeneCells } from '@/components/three/terpeneMapping'
import { strains, terpenes } from '@/lib/data'
import { terpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'

const DISTANCE = 3.4
/** The colour of the petals that stay calm, in every bloom. */
const CALM = new Color('#e9f3df')
const CORE = { full: '#0b3b1e', calm: '#9db493' }
/** Turns to try, from the usual view to one from well below. Positive looks from above. */
const PITCHES = Array.from({ length: 15 }, (_, i) => (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.17).filter((pitch) => pitch < 0.9)

const canvas = document.createElement('canvas')
const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setClearColor(0x000000, 0)
const scene = new Scene()
lightStudio(renderer, scene)
const camera = new PerspectiveCamera((2 * Math.atan(0.5 / DISTANCE) * 180) / Math.PI, 1, 1, 10)

function copyOf(size: number, filter = 'none', times = 1): HTMLCanvasElement {
  const copy = document.createElement('canvas')
  copy.width = copy.height = size
  const context = copy.getContext('2d')!
  context.filter = filter
  for (let i = 0; i < times; i++) context.drawImage(canvas, 0, 0, size, size)
  return copy
}

function draw(strainId: string, terpene: string, size: number) {
  const data = terpeneWeights(strains.find(({ id }) => id === strainId)!)!
  const cells = buildTerpeneCells(data.weights, data.ranked)
  const fit = fitBloom(cells)
  const big = size * 2
  renderer.setSize(big, big, false)
  const distance = big * DISTANCE
  camera.near = distance * 0.4
  camera.far = distance * 1.6
  camera.position.set(0, 0, distance)
  camera.updateProjectionMatrix()

  const solid: Material = new MeshStandardMaterial({ roughness: 0.34, vertexColors: true, side: DoubleSide })
  const flat = new MeshBasicMaterial({ side: DoubleSide })
  const coreSolid = new MeshStandardMaterial({ color: CORE.full, roughness: 0.6 })
  const coreFlat = new MeshBasicMaterial({ color: '#000' })
  const meshes = (['mono', 'sesqui'] as const).map((shape) => {
    const own = cells.filter((cell) => cell.shape === shape)
    const mesh = new InstancedMesh(createPetalGeometry(shape === 'mono' ? 2 : 3, 28, 12), solid, Math.max(1, own.length))
    mesh.count = own.length
    mesh.frustumCulled = false
    scene.add(mesh)
    return { mesh, own }
  })
  const core = new Mesh<IcosahedronGeometry, Material>(new IcosahedronGeometry(0.97, 4), coreSolid)
  scene.add(core)

  const pose = createPose()
  const matrix = new Matrix4()
  const color = new Color()
  /** Moves and scales the bloom until it fills the picture. */
  const frame = { x: 0, y: 0, scale: 1 }
  const render = (pitch: number, kind: 'full' | 'calm' | 'mask') => {
    const unit = big * fit.unit * frame.scale
    const view = { x: frame.x, y: frame.y, unit, yaw: 0, pitch }
    core.position.set(view.x, view.y, 0)
    core.scale.setScalar(unit)
    core.material = kind === 'mask' ? coreFlat : coreSolid
    coreSolid.color.set(kind === 'calm' ? CORE.calm : CORE.full)
    renderer.toneMapping = NeutralToneMapping
    for (const { mesh, own } of meshes) {
      mesh.material = kind === 'mask' ? flat : solid
      own.forEach((cell, index) => {
        bloomPose(cell, view, pose)
        mesh.setMatrixAt(index, matrix.compose(pose.position, pose.turn, pose.scale))
        const lit = cell.id === terpene
        if (kind === 'mask') color.set(lit ? '#fff' : '#000')
        else if (lit) color.set(terpeneColor(cell.id)).multiplyScalar(1.25)
        else if (kind === 'calm') color.copy(CALM)
        else color.set(terpeneColor(cell.id))
        mesh.setColorAt(index, color)
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    renderer.render(scene, camera)
  }
  /** How white a mask pixel is, as a picture with that much alpha in the terpene's colour. */
  const maskOf = (at: number, blur: number, tint: Color) => {
    const copy = copyOf(at)
    const context = copy.getContext('2d')!
    const image = context.getImageData(0, 0, at, at)
    const [r, g, b] = tint.toArray().map((value) => Math.round(Math.sqrt(value) * 255))
    let [lit, all] = [0, 0]
    for (let i = 0; i < image.data.length; i += 4) {
      const white = image.data[i]! * (image.data[i + 3]! / 255)
      lit += white
      all += image.data[i + 3]!
      image.data.set([r!, g!, b!, white], i)
    }
    context.putImageData(image, 0, 0)
    if (blur === 0) return { copy, part: lit / all }
    const soft = document.createElement('canvas')
    soft.width = soft.height = at
    const into = soft.getContext('2d')!
    into.filter = `blur(${blur}px)`
    into.drawImage(copy, 0, 0)
    return { copy: soft, part: lit / all }
  }

  const color2 = new Color(terpeneColor(terpene))
  const share = cells.filter(({ id }) => id === terpene).length / cells.length
  // Of all views, the one where its petals take up about their share of the picture, and the usual one if that will do.
  const { pitch, part } = PITCHES.map((turn) => {
    render(turn, 'mask')
    const shown = maskOf(160, 0, color2).part
    return { pitch: turn, part: shown, off: Math.abs(shown - share * 1.1) + Math.abs(turn) * 0.02 }
  }).sort((a, b) => a.off - b.off)[0]!

  render(pitch, 'full')
  const probe = copyOf(big).getContext('2d')!.getImageData(0, 0, big, big).data
  let [left, right, top, bottom] = [big, 0, big, 0]
  for (let y = 0; y < big; y += 2)
    for (let x = 0; x < big; x += 2)
      if (probe[(y * big + x) * 4 + 3]! > 20) [left, right, top, bottom] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(bottom, y)]
  const scale = (big * 0.97) / Math.max(right - left, bottom - top)
  Object.assign(frame, { scale, x: (big / 2 - (left + right) / 2) * scale, y: -(big / 2 - (top + bottom) / 2) * scale })

  render(pitch, 'full')
  const full = copyOf(size)
  render(pitch, 'mask')
  const mask = maskOf(size, 0, color2).copy
  const halo = maskOf(size, size * 0.022, color2).copy
  render(pitch, 'calm')
  const calm = copyOf(size)
  const context = calm.getContext('2d')!
  // The light of the lit petals falls on their neighbours, and the petals themselves are left out.
  context.globalCompositeOperation = 'source-atop'
  context.globalAlpha = 0.75
  context.drawImage(halo, 0, 0)
  context.globalAlpha = 1
  context.globalCompositeOperation = 'destination-out'
  context.drawImage(mask, 0, 0)

  for (const { mesh } of meshes) {
    scene.remove(mesh)
    mesh.geometry.dispose()
    mesh.dispose()
  }
  scene.remove(core)
  return { full: full.toDataURL('image/png'), calm: calm.toDataURL('image/png'), pitch, part, share }
}

const api = { draw, smells: noseData(terpenes, strains).smells.map(({ id, strains: own }) => ({ id, strains: own.map((strain) => strain.id) })) }
declare global {
  interface Window {
    glow: typeof api
  }
}
window.glow = api
