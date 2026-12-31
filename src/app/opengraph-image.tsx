import { ImageResponse } from 'next/og'

export const alt = 'OG Kush: know what is in the bud'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#32cd32',
          color: '#0b3b1e',
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 700 }}>OG Kush</div>
        <div style={{ fontSize: 118, fontWeight: 800, lineHeight: 1, letterSpacing: -3, maxWidth: 950 }}>
          Know what is in the bud
        </div>
        <div style={{ fontSize: 34 }}>Strains, terpenes and the studies behind them</div>
      </div>
    ),
    size,
  )
}
