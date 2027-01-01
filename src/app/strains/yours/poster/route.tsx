import { ImageResponse } from 'next/og'
import { fitName } from '@/components/strains/nameSize'
import { fieldOf } from '@/components/terpenes/ink'
import { drawnBloom } from '@/components/yours/drawnBloom'
import { readJar, SHARE_LETTERS, sharesOf } from '@/components/yours/jar'
import { terpenes } from '@/lib/data'
import { SHARE_SIZE, shareBloom, shareFont } from '@/lib/shareImage'
import { percentText, terpeneLabel } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'

const ROOM = 590
/** The preview of a shared jar. Draws what the address says and keeps nothing. */
export async function GET(request: Request) {
  const jar = readJar(Object.fromEntries(new URL(request.url).searchParams))
  const shares = sharesOf(jar)
  // Other letters would be looked up on servers of others, and the name with them.
  const name = SHARE_LETTERS.test(jar.name) ? jar.name : 'Your jar'
  const { lines, two } = fitName(name)
  const [font, bloom] = await Promise.all([
    shareFont(),
    shares.length > 0
      ? `data:image/svg+xml;base64,${Buffer.from(drawnBloom(shares, 700)).toString('base64')}`
      : shareBloom('og-kush', 700),
  ])
  return new ImageResponse(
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
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page */}
      <img alt="" src={bloom} width={700} height={700} style={{ position: 'absolute', top: -35, left: 560 }} />
      <div style={{ fontSize: 34, letterSpacing: -1 }}>A visitor’s jar on OG Kush</div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          fontSize: Math.min(190, ROOM / two),
          letterSpacing: '-0.04em',
          lineHeight: 0.92,
        }}
      >
        {lines.map((line, index) => (
          <div key={index} style={{ whiteSpace: 'nowrap' }}>
            {line}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {shares.slice(0, 3).map(({ id, share }) => {
          const { background, ink } = fieldOf(terpeneColor(id))
          return (
            <div
              key={id}
              style={{
                display: 'flex',
                gap: 10,
                padding: '10px 20px 12px',
                borderRadius: 99,
                background,
                color: ink,
                fontSize: 25,
              }}
            >
              {terpeneLabel(terpenes, id)}
              <span>{percentText(share)}</span>
            </div>
          )
        })}
      </div>
    </div>,
    { ...SHARE_SIZE, fonts: [font], headers: { 'Cache-Control': 'public, max-age=86400', 'X-Robots-Tag': 'noindex' } },
  )
}
