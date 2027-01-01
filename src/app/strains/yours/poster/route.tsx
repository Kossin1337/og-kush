import { ImageResponse } from 'next/og'
import { fitName } from '@/components/strains/nameSize'
import { drawnBloom } from '@/components/yours/drawnBloom'
import { GLASS, GLASS_MIDDLE, GLASS_ROOM, glassBehind, glassInFront } from '@/components/yours/glass'
import { profileOf, readJar, SHARE_LETTERS } from '@/components/yours/jar'
import { partField, UNLISTED, UNLISTED_NAME } from '@/components/yours/profile'
import { terpenes } from '@/lib/data'
import { SHARE_SIZE, shareBloom, shareFont } from '@/lib/shareImage'
import { percentText, terpeneLabel } from '@/lib/strainTerpenes'

const ROOM = 590
const JAR = { left: 660, top: 26, width: 490 }
const TALL = (JAR.width * GLASS.height) / GLASS.width
const SIDE = JAR.width * GLASS_ROOM
const drawing = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

/** The preview of a shared jar. Draws what the address says and keeps nothing. */
export async function GET(request: Request) {
  const jar = readJar(Object.fromEntries(new URL(request.url).searchParams))
  const shares = profileOf(jar)
  // Other letters would be looked up on servers of others, and the name with them.
  const name = SHARE_LETTERS.test(jar.name) ? jar.name : 'Your jar'
  const { lines, two } = fitName(name)
  const [font, bloom] = await Promise.all([
    shareFont(),
    shares.length > 0 ? drawing(drawnBloom(shares, 700)) : shareBloom('og-kush', 700),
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
        background:
          'radial-gradient(circle at 75% 58%, #c4ff78 0%, rgba(196,255,120,0) 52%), linear-gradient(#f7fcf2 0%, #ebf8e2 86%, #d3efc3 86.2%, #e8f8dd 100%)',
        color: '#06301a',
        fontFamily: 'Fraunces',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page */}
      <img
        alt=""
        src={drawing(glassBehind())}
        width={JAR.width}
        height={TALL}
        style={{ position: 'absolute', top: JAR.top, left: JAR.left }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page */}
      <img
        alt=""
        src={bloom}
        width={SIDE}
        height={SIDE}
        style={{
          position: 'absolute',
          top: JAR.top + TALL * GLASS_MIDDLE.y - SIDE / 2,
          left: JAR.left + JAR.width * GLASS_MIDDLE.x - SIDE / 2,
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page */}
      <img
        alt=""
        src={drawing(glassInFront())}
        width={JAR.width}
        height={TALL}
        style={{ position: 'absolute', top: JAR.top, left: JAR.left }}
      />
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
        {shares
          .filter((part, index) => index < 2 || (index === 2 && shares.at(-1)!.id !== UNLISTED) || part.id === UNLISTED)
          .map(({ id, share }) => {
            const { background, color } = partField(id)
            return (
              <div
                key={id}
                style={{
                  display: 'flex',
                  gap: 10,
                  padding: '10px 20px 12px',
                  borderRadius: 99,
                  background,
                  color,
                  fontSize: 25,
                }}
              >
                {id === UNLISTED ? UNLISTED_NAME : terpeneLabel(terpenes, id)}
                <span>{percentText(share)}</span>
              </div>
            )
          })}
      </div>
    </div>,
    { ...SHARE_SIZE, fonts: [font], headers: { 'Cache-Control': 'public, max-age=86400', 'X-Robots-Tag': 'noindex' } },
  )
}
