import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { SHARE_SIZE, shareFont } from '@/lib/shareImage'

export const alt = 'Mix a bud. A cannabis bud with layers of colour, one for each terpene.'
export const size = SHARE_SIZE
export const contentType = 'image/png'

export default async function MixImage() {
  const drawing = await sharp(join(process.cwd(), 'public/mix/bud.webp')).resize({ height: 590 }).png().toBuffer({ resolveWithObject: true })
  const { width, height } = drawing.info
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 90px 0 60px', background: 'radial-gradient(circle at 74% 50%, #c4ff78 0%, #32cd32 62%)', color: '#06301a', fontFamily: 'Fraunces' }}>
        <div style={{ fontSize: 190, letterSpacing: -9, lineHeight: 0.86, maxWidth: 560 }}>Mix a bud</div>
        <img alt="" src={`data:image/png;base64,${drawing.data.toString('base64')}`} width={width} height={height} />
      </div>
    ),
    { ...size, fonts: [await shareFont()] },
  )
}
