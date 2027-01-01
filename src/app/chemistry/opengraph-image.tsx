import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { SHARE_SIZE, shareFont } from '@/lib/shareImage'

export const alt = 'One kit, every smell. Two molecules, built from the same few atoms.'
export const size = SHARE_SIZE
export const contentType = 'image/png'

export default async function ChemistryImage() {
  // The renderer knows PNG, the site keeps WebP.
  const drawing = await sharp(join(process.cwd(), 'public/chemistry/partner.webp')).trim().resize({ width: 640, height: 570, fit: 'inside' }).png().toBuffer({ resolveWithObject: true })
  const { width, height } = drawing.info
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 60px 0 52px', background: 'radial-gradient(circle at 72% 46%, #7a4fd0 0%, #2a1552 74%)', color: '#f7fcf2', fontFamily: 'Fraunces' }}>
        <div style={{ fontSize: 150, letterSpacing: -7, lineHeight: 0.9, maxWidth: 560 }}>One kit, every smell</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into the picture */}
        <img alt="" src={`data:image/png;base64,${drawing.data.toString('base64')}`} width={width} height={height} />
      </div>
    ),
    { ...size, fonts: [await shareFont()] },
  )
}
