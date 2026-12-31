import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const alt = 'OG Kush: know weed. A frosty cannabis bud on limegreen.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const asset = (name: string) => readFile(join(process.cwd(), 'src/assets', name))

export default async function OpenGraphImage() {
  const [font, bud] = await Promise.all([asset('fraunces-share.ttf'), asset('bud-share.png')])
  const word = { fontFamily: 'Fraunces', fontSize: 172, letterSpacing: -6, lineHeight: 1 }
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 44px',
          background: 'radial-gradient(circle at 50% 45%, #c4ff78 0%, #82ec4c 28%, #32cd32 62%, #12932a 118%)',
          color: '#06301a',
        }}
      >
        <div style={word}>Know</div>
        <div style={word}>weed</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not work here */}
        <img
          alt=""
          src={`data:image/png;base64,${bud.toString('base64')}`}
          height={540}
          style={{ position: 'absolute', top: 44, left: 412 }}
        />
      </div>
    ),
    { ...size, fonts: [{ name: 'Fraunces', data: font, weight: 900 }] },
  )
}
