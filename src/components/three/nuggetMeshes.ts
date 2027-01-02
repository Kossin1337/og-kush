import {
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  type Vector3,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three'
import type { NuggetConfig, NuggetQuality } from './nuggetConfig'
import { createCalyxGeometry, createLeafGeometry, createPistilGeometry, createStemGeometry, createTrichomeGeometry } from './nuggetGeometry'
import { type Growth, growing } from './nuggetGrowth'
import { buildNuggetLayout, type InstanceSet, type NuggetLayout } from './nuggetLayout'
import { createCalyxMaterial, createLeafMaterial, createTrichomeMaterial } from './nuggetMaterials'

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

/** The parts of one bud. `paint` gives every calyx a colour of its own on top of the green. */
export function buildMeshes(
  cfg: NuggetConfig,
  quality: NuggetQuality,
  growth: Growth,
  glint: { value: Vector3 },
  paint?: { attribute: (layout: NuggetLayout) => InstancedBufferAttribute; material: (calyx: MeshStandardMaterial) => MeshStandardMaterial },
): Mesh[] {
  const layout = buildNuggetLayout(cfg, quality)
  const coat = paint?.attribute(layout)
  const shadows = quality.shadowMapSize > 0

  const calyxes = instanced(createCalyxGeometry(cfg.calyx.plumpness), paint ? paint.material(createCalyxMaterial(cfg, growth)) : createCalyxMaterial(cfg, growth), layout.calyxes, {
    aShade: [layout.calyxes.shade, 2],
    aTint: [layout.calyxes.tint, 2],
  })
  if (coat) calyxes.geometry.setAttribute('aPaint', coat)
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

export function disposeMeshes(meshes: Mesh[]): void {
  for (const mesh of meshes) {
    mesh.geometry.dispose()
    ;(mesh.material as Material).dispose()
    if (mesh instanceof InstancedMesh) mesh.dispose()
  }
}

/** A small photo studio: soft boxes in a dark room, baked once into a reflection map. The caller disposes of it. */
export function bakeStudio(gl: WebGLRenderer): WebGLRenderTarget {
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
  pmrem.dispose()
  box.dispose()
  materials.forEach((material) => material.dispose())
  return target
}
