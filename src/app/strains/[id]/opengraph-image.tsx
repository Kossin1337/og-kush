import { ImageResponse } from 'next/og'
import { fitName } from '@/components/strains/nameSize'
import { fieldOf } from '@/components/terpenes/ink'
import { strains, terpenes } from '@/lib/data'
import { SHARE_SIZE, shareBloom, shareFont } from '@/lib/shareImage'
import { percentText, terpeneLabel, terpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'

export const alt = 'The strain’s name next to its bloom, drawn from its terpenes'
export const size = SHARE_SIZE
export const contentType = 'image/png'
export const generateStaticParams = () => strains.map(({ id }) => ({ id }))

const ROOM = 590

/** A poster of the strain: its name as large as it fits, its bloom running off the edge, and what leads its profile. */
export default async function StrainImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const strain = strains.find((s) => s.id === id)!
  const [font, bloom] = await Promise.all([shareFont(), shareBloom(id, 760)])
  // The bracketed part of a name repeats in its aliases and would only shrink the rest.
  const { lines, two } = fitName(strain.name.replace(/\s*\(.*\)$/, ''))
  const data = terpeneWeights(strain)
  const total = data?.weights.reduce((sum, { weight }) => sum + weight, 0) ?? 1

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 52px 50px',
          background: 'radial-gradient(circle at 74% 50%, #c4ff78 0%, #82ec4c 30%, #32cd32 68%, #12932a 125%)',
          color: '#06301a',
          fontFamily: 'Fraunces',
        }}
      >
        <img alt="" src={bloom} width={760} height={760} style={{ position: 'absolute', top: -65, left: 575 }} />
        <div style={{ fontSize: 34, letterSpacing: -1 }}>OG Kush</div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: Math.min(190, ROOM / two), letterSpacing: '-0.04em', lineHeight: 0.92 }}>
          {lines.map((line) => (
            <div key={line} style={{ whiteSpace: 'nowrap' }}>
              {line}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {data?.weights.slice(0, 3).map(({ id: terpene, weight }) => {
            const { background, ink } = fieldOf(terpeneColor(terpene))
            return (
              <div key={terpene} style={{ display: 'flex', gap: 10, padding: '10px 20px 12px', borderRadius: 99, background, color: ink, fontSize: 25 }}>
                {terpeneLabel(terpenes, terpene)}
                {!data.ranked && <span>{percentText(weight / total)}</span>}
              </div>
            )
          })}
        </div>
      </div>
    ),
    { ...size, fonts: [font] },
  )
}
