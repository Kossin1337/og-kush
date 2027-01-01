import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { SHARE_SIZE, shareFont } from '@/lib/shareImage'

export const alt = 'Where is cannabis legal? The world map, each country in the colour of its law.'
export const size = SHARE_SIZE
export const contentType = 'image/png'

export default async function LawsImage() {
  const map = await readFile(join(process.cwd(), 'public/laws/world.svg'))
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', padding: '0 40px 34px', background: 'radial-gradient(circle at 55% 40%, #2b4f8c 0%, #16294f 60%, #0c1733 100%)', color: '#f7fcf2', fontFamily: 'Fraunces' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into the picture */}
        <img alt="" src={`data:image/svg+xml;base64,${map.toString('base64')}`} width={1140} height={552} style={{ position: 'absolute', top: 14, left: 52 }} />
        <div style={{ fontSize: 80, letterSpacing: -3, lineHeight: 0.95, maxWidth: 340 }}>Where is cannabis legal?</div>
      </div>
    ),
    { ...size, fonts: [await shareFont()] },
  )
}
