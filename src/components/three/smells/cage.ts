import { type BufferGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial } from 'three'
import { buildSmell, isSmell } from '.'

/** Where one, two or three smells lie in the gland, and how large: x, y, z, size. */
const PLACES: Record<number, [number, number, number, number][]> = {
  1: [[0, 0, 0, 1.12]],
  2: [
    [-0.5, 0.1, 0.1, 0.87],
    [0.52, -0.12, 0.2, 0.85],
  ],
  3: [
    [-0.57, -0.36, 0.28, 0.79],
    [0.59, -0.33, 0.24, 0.77],
    [0, 0.54, -0.1, 0.81],
  ],
}
/** Turned a little, things show more of themselves than straight from the front. */
const TURNS: Record<string, number> = { skunky: 0.75, diesel: -0.35, cheese: 0.25, chocolate: 0.5, woody: -0.4, hashy: 0.3, tangerine: 0.4 }

export interface Smells {
  group: Group
  dispose: () => void
}

/** What a strain smells like, in a gland of radius 1. They face the visitor when the bloom is turned by `yaw`. */
export function createSmells(words: readonly string[], yaw: number): Smells {
  const group = new Group()
  const material = new MeshStandardMaterial({ roughness: 0.34, vertexColors: true, side: DoubleSide })
  const known = words.filter(isSmell).slice(0, 3)
  const bodies: BufferGeometry[] = []
  known.forEach((word, index) => {
    const body = buildSmell(word)
    bodies.push(body)
    const mesh = new Mesh(body, material)
    const [x, y, z, size] = PLACES[known.length]![index]!
    mesh.position.set(x, y, z)
    mesh.scale.setScalar(size)
    mesh.rotation.set(0, TURNS[word] ?? 0.12, 0)
    group.add(mesh)
  })
  group.rotation.y = -yaw
  return {
    group,
    dispose: () => {
      bodies.forEach((body) => body.dispose())
      material.dispose()
    },
  }
}
