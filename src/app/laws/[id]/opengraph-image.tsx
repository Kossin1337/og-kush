import { ImageResponse } from 'next/og'
import { lawPlace, lawPlaces } from '@/lib/lawData'
import { STATUS } from '@/lib/laws'
import { placeShape } from '@/lib/lawShapes'
import { SHARE_SIZE, shareFont } from '@/lib/shareImage'
import { widthOf } from '@/components/strains/nameSize'

export const alt = 'The country’s name, its outline and what its law says about cannabis, in the colour of that law'
export const size = SHARE_SIZE
export const contentType = 'image/png'
export const generateStaticParams = () => lawPlaces.map(({ id }) => ({ id }))

const BOX = { width: 560, height: 400 }

export default async function LawImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const place = lawPlace(id)!
  const { color, ink, label } = STATUS[place.status]
  const shape = placeShape(id)
  // The renderer stretches a drawing to its box, so the box gets the proportions of the country.
  const [, , w, h] = (shape?.viewBox ?? '0 0 1 1').split(' ').map(Number) as [number, number, number, number]
  const fit = Math.min(BOX.width / w, BOX.height / h)

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '44px 52px 40px', background: color, color: ink, fontFamily: 'Fraunces' }}>
        {shape ? (
          <svg width={w * fit} height={h * fit} viewBox={shape.viewBox} style={{ position: 'absolute', top: 34 + (BOX.height - h * fit) / 2, right: 44 }}>
            <path d={shape.path} fill={ink} fillOpacity={0.45} transform={`translate(0 ${shape.unit * 2.6})`} />
            <path d={shape.path} fill={color} />
            <path d={shape.path} fill="#ffffff" fillOpacity={0.42} />
          </svg>
        ) : (
          <div style={{ position: 'absolute', top: 84, right: 184, width: 280, height: 280, borderRadius: 280, background: 'rgba(255,255,255,0.42)' }} />
        )}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 34, letterSpacing: -1, marginBottom: 34 }}>OG Kush</div>
          <div style={{ fontSize: 62, letterSpacing: -2, lineHeight: 1, maxWidth: 480 }}>Is cannabis legal in</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: Math.min(176, 1096 / widthOf(`${place.name}?`)), letterSpacing: '-0.04em', lineHeight: 1.05, whiteSpace: 'nowrap' }}>{`${place.name}?`}</div>
          <div style={{ fontSize: 50, letterSpacing: -1, lineHeight: 1.2, marginTop: 10 }}>{label}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [await shareFont()] },
  )
}
