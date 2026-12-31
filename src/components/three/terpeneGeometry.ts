import { BufferAttribute, BufferGeometry } from 'three'

/**
 * One gland cell: a rounded pod with `sides` lobes in cross-section
 * (2 = monoterpene, 3 = sesquiterpene). Base at y 0, tip at y 1, about 1 unit wide.
 */
export function createPetalGeometry(sides: 2 | 3, around = 28, along = 12): BufferGeometry {
  const position: number[] = []
  const color: number[] = []
  const index: number[] = []
  const depth = sides === 2 ? 0.5 : 0.42
  for (let j = 0; j <= along; j++) {
    const v = j / along
    const angle = v * Math.PI * 0.5
    // Straight flank, domed top.
    const r = j === along ? 0 : (0.72 + 0.28 * Math.sin(v * Math.PI)) * Math.pow(Math.cos(angle), 0.45)
    for (let i = 0; i < around; i++) {
      const a = (i / around) * Math.PI * 2
      const lobe = 1 - depth * (0.5 - 0.5 * Math.cos(a * sides))
      position.push(Math.cos(a) * r * lobe, Math.sin(angle), Math.sin(a) * r * lobe)
      // Darker towards the root: cheap depth between neighbouring cells.
      const light = 0.3 + 0.75 * Math.sin(angle) ** 1.5
      color.push(light, light, light)
    }
  }
  for (let j = 0; j < along; j++)
    for (let i = 0; i < around; i++) {
      const a = j * around + i
      const b = j * around + ((i + 1) % around)
      index.push(a, a + around, b)
      if (j < along - 1) index.push(b, a + around, b + around)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(color), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
