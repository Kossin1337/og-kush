import type { Molecule } from '@/lib/molecules'
import { atomLabel, createSticks, flatPosition, isHeavyBond } from '@/lib/moleculeGeometry'

const STROKE = 0.17
const FONT = 0.78
const LABEL_GAP = 0.42

interface Props {
  molecule: Molecule
  className?: string
  /** Side of a square frame in angstrom. Without it the drawing is cropped to the molecule. */
  frame?: number
  /** Without a title the drawing is hidden from screen readers. */
  title?: string
}

const n = (value: number) => Number(value.toFixed(3))

/** Skeletal drawing in the current text colour, from the same data as the 3D model. */
export default function MoleculeSketch({ molecule, className, frame, title }: Props) {
  const heavy = molecule.flat.map((_, i) => i)
  const labels = new Map(heavy.map((i) => [i, atomLabel(molecule, i)]))
  const sticks = createSticks(molecule)(
    molecule.atoms.map((_, i) => flatPosition(molecule, i)),
    0,
  ).filter((stick) => isHeavyBond(molecule, { ...stick, order: 1 }))
  const stereo = new Map(molecule.bonds.filter((b) => b.stereo).map((b) => [`${b.a}-${b.b}`, b.stereo]))

  const reach = heavy.map((i) => (labels.get(i) ? 1.35 : 0.3))
  const halfWidth = frame ? frame / 2 : Math.max(...heavy.map((i) => Math.abs(molecule.flat[i]![0]) + reach[i]!))
  const halfHeight = frame ? frame / 2 : Math.max(...heavy.map((i) => Math.abs(molecule.flat[i]![1]) + 0.45))

  return (
    <svg
      className={className}
      viewBox={[-halfWidth, -halfHeight, halfWidth * 2, halfHeight * 2].map(n).join(' ')}
      // Lets a page show several drawings at one scale.
      style={{ '--sketch-width': n(halfWidth * 2) } as React.CSSProperties}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE}
      strokeLinecap="round"
    >
      {sticks.map(({ a, b, from, to }, i) => {
        // SVG counts y downwards.
        let [x1, y1, x2, y2] = [from[0], -from[1], to[0], -to[1]]
        const length = Math.hypot(x2 - x1, y2 - y1)
        const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length]
        if (labels.get(a)) [x1, y1] = [x1 + ux * LABEL_GAP, y1 + uy * LABEL_GAP]
        if (labels.get(b)) [x2, y2] = [x2 - ux * LABEL_GAP, y2 - uy * LABEL_GAP]
        const kind = stereo.get(`${a}-${b}`)
        const at = (along: number, side: number) =>
          `${n(x1 + (x2 - x1) * along - uy * side)} ${n(y1 + (y2 - y1) * along + ux * side)}`
        if (kind === 'wedge') {
          return <path key={i} d={`M${at(0, 0)}L${at(1, 0.2)}L${at(1, -0.2)}Z`} fill="currentColor" strokeWidth={0.06} />
        }
        if (kind === 'dash') {
          const steps = [0.1, 0.28, 0.46, 0.64, 0.82, 1]
          return (
            <path
              key={i}
              d={steps.map((s) => `M${at(s, 0.05 + s * 0.2)}L${at(s, -0.05 - s * 0.2)}`).join('')}
              strokeWidth={0.1}
              strokeLinecap="butt"
            />
          )
        }
        return <path key={i} d={`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`} />
      })}
      {heavy.map((i) => {
        const label = labels.get(i)
        if (!label) return null
        const [x, y] = molecule.flat[i]!
        const shift = label.text.length > 1 ? FONT * 0.38 : 0
        return (
          <text
            key={i}
            x={n(label.reversed ? x + shift : label.text.length > 1 ? x - shift : x)}
            y={n(-y + FONT * 0.36)}
            fontSize={FONT}
            fontWeight={700}
            textAnchor={label.text.length === 1 ? 'middle' : label.reversed ? 'end' : 'start'}
            fill="currentColor"
            stroke="none"
          >
            {label.text}
          </text>
        )
      })}
    </svg>
  )
}
