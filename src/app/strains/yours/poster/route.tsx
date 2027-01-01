import { ImageResponse } from 'next/og'
import { widthOf } from '@/components/strains/nameSize'
import { drawnBloom } from '@/components/yours/drawnBloom'
import { GLASS, GLASS_MIDDLE, GLASS_ROOM, glassBehind, glassInFront, glassLight } from '@/components/yours/glass'
import { profileOf, readJar, SHARE_LETTERS } from '@/components/yours/jar'
import { partField, UNLISTED, UNLISTED_NAME } from '@/components/yours/profile'
import { STACK_LINE, stackName } from '@/components/yours/stackName'
import { terpenes } from '@/lib/data'
import { SHARE_SIZE, shareBloom, shareFont } from '@/lib/shareImage'
import { percentText, terpeneLabel } from '@/lib/strainTerpenes'

const EDGE = 52
/** The words keep to the left of the jar. */
const ROOM = 596
const JAR = { left: 692, top: 22, width: 448 }
const TALL = (JAR.width * GLASS.height) / GLASS.width
const SIDE = JAR.width * GLASS_ROOM
/** Where the table begins, and where the light on it does. */
const TABLE = 486
const FOOT = JAR.top + TALL - 14
const CHIP = 24
const drawing = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

/** The preview of a shared jar. Draws what the address says and keeps nothing. */
export async function GET(request: Request) {
  const jar = readJar(Object.fromEntries(new URL(request.url).searchParams))
  const shares = profileOf(jar)
  // Other letters would be looked up on servers of others, and the name with them.
  const name = SHARE_LETTERS.test(jar.name) ? jar.name : 'My jar'
  const { lines, size } = stackName(name, { width: ROOM, height: 330, lines: 3, size: 190 })
  // The largest that fit on one line, and always what is not listed.
  const chips = shares.map(({ id, share }) => {
    const label = `${id === UNLISTED ? UNLISTED_NAME : terpeneLabel(terpenes, id)} ${percentText(share)}`
    return { id, label, width: widthOf(label) * CHIP + 46 }
  })
  const bare = chips.find(({ id }) => id === UNLISTED)
  let used = bare?.width ?? 0
  const over = chips.findIndex((chip) => chip !== bare && (used += chip.width) > JAR.left - EDGE)
  const shown = chips.filter((chip, index) => chip === bare || over < 0 || index < over)
  const light = glassLight(shares, {
    width: 1200,
    height: 630 - FOOT,
    foot: [JAR.left + JAR.width * 0.13, JAR.left + JAR.width * 0.87],
    edge: [JAR.left - 230, JAR.left + JAR.width + 230],
  })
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
        padding: `44px ${EDGE}px 40px`,
        background: `radial-gradient(circle at 76% 54%, #b8ff62 0%, rgba(184,255,98,0) 58%), linear-gradient(#f7fcf2 0%, #e4f8d2 ${(TABLE / 630) * 100}%, #cdeeb9 ${(TABLE / 630) * 100}%, #e8f8dd 100%)`,
        color: '#06301a',
        fontFamily: 'Fraunces',
      }}
    >
      {shares.length > 0 && (
        // eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page
        <img
          alt=""
          src={drawing(light)}
          width={1200}
          height={630 - FOOT}
          style={{ position: 'absolute', top: FOOT, left: 0, opacity: 0.92 }}
        />
      )}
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
          fontSize: size,
          letterSpacing: '-0.04em',
          lineHeight: STACK_LINE,
        }}
      >
        {lines.map((line, index) => (
          <div key={index} style={{ whiteSpace: 'nowrap' }}>
            {line}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {shown.map(({ id, label }) => {
          const { background, color } = partField(id)
          return (
            <div
              key={id}
              style={{
                display: 'flex',
                whiteSpace: 'nowrap',
                padding: '11px 18px 13px',
                borderRadius: 99,
                background,
                color,
                fontSize: CHIP,
              }}
            >
              {label}
            </div>
          )
        })}
      </div>
    </div>,
    { ...SHARE_SIZE, fonts: [font], headers: { 'Cache-Control': 'public, max-age=86400', 'X-Robots-Tag': 'noindex' } },
  )
}
