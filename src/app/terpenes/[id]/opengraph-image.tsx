import { ImageResponse } from 'next/og'
import { widthOf } from '@/components/strains/nameSize'
import { fieldOf } from '@/components/terpenes/ink'
import { terpenes } from '@/lib/data'
import { atomLabel, createSticks, flatPosition, isHeavyBond } from '@/lib/moleculeGeometry'
import { molecules } from '@/lib/molecules'
import { SHARE_SIZE, shareFont } from '@/lib/shareImage'
import { terpeneColor } from '@/lib/terpeneColors'

export const alt = 'The terpene’s name and its molecule in the terpene’s colour'
export const size = SHARE_SIZE
export const contentType = 'image/png'
export const generateStaticParams = () => terpenes.map(({ id }) => ({ id }))

const LABEL = 46

/** The molecule fitted into a box, as bonds in an SVG with the letters laid on top: the renderer draws no SVG text. */
function Drawing({ id, width, height }: { id: string; width: number; height: number }) {
  const molecule = molecules.find((m) => m.id === id)
  if (!molecule) return null
  const xs = molecule.flat.map(([x]) => x)
  const ys = molecule.flat.map(([, y]) => y)
  const [left, top] = [Math.min(...xs), Math.max(...ys)]
  const unit = Math.min((width - 2 * LABEL) / (Math.max(...xs) - left), (height - 2 * LABEL) / (top - Math.min(...ys)))
  const at = (x: number, y: number) => [LABEL + (x - left) * unit, LABEL + (top - y) * unit] as const
  const sticks = createSticks(molecule)(
    molecule.atoms.map((_, i) => flatPosition(molecule, i)),
    0,
  ).filter((stick) => isHeavyBond(molecule, { ...stick, order: 1 }))
  return (
    <div style={{ display: 'flex', position: 'relative', width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {sticks.map(({ a, b, from, to }, i) => {
          let [[x1, y1], [x2, y2]] = [at(from[0], from[1]), at(to[0], to[1])]
          const length = Math.hypot(x2 - x1, y2 - y1)
          const [ux, uy] = [((x2 - x1) / length) * LABEL * 0.62, ((y2 - y1) / length) * LABEL * 0.62]
          if (atomLabel(molecule, a)) [x1, y1] = [x1 + ux, y1 + uy]
          if (atomLabel(molecule, b)) [x2, y2] = [x2 - ux, y2 - uy]
          return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke="currentColor" strokeWidth={13} strokeLinecap="round" />
        })}
      </svg>
      {molecule.flat.map(([x, y], i) => {
        const label = atomLabel(molecule, i)
        if (!label) return null
        const [cx, cy] = at(x, y)
        return (
          <div key={i} style={{ position: 'absolute', left: cx - LABEL, top: cy - LABEL * 0.62, width: LABEL * 2, display: 'flex', justifyContent: 'center', fontSize: LABEL, lineHeight: 1 }}>
            {label.text}
          </div>
        )
      })}
    </div>
  )
}

export default async function TerpeneImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const terpene = terpenes.find((t) => t.id === id)!
  const { background, ink } = fieldOf(terpeneColor(id))

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '44px 52px 34px', background, color: ink, fontFamily: 'Fraunces' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', background: 'radial-gradient(circle at 76% 32%, rgba(255,255,255,0.38), rgba(255,255,255,0) 52%)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 34, letterSpacing: -1, marginBottom: 34 }}>OG Kush</div>
            {terpene.aroma.slice(0, 3).map((word) => (
              <div key={word} style={{ fontSize: 50, letterSpacing: -2, lineHeight: 1.05 }}>
                {word[0]!.toUpperCase() + word.slice(1)}
              </div>
            ))}
          </div>
          <Drawing id={id} width={620} height={300} />
        </div>
        <div style={{ fontSize: Math.min(/[gpy]/.test(terpene.name) ? 205 : 250, 1096 / widthOf(terpene.name)), letterSpacing: '-0.04em', lineHeight: /[gpy]/.test(terpene.name) ? 1.12 : 0.9, whiteSpace: 'nowrap' }}>{terpene.name}</div>
      </div>
    ),
    { ...size, fonts: [await shareFont()] },
  )
}
