import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { SHARE_LETTERS } from './jar'
import { fitName } from '../strains/nameSize'
import { fieldOf } from '../terpenes/ink'

export const POSTER = { width: 1080, height: 1350 }
const EDGE = 72
const LISTED = 5

let soft: Promise<string | null> | undefined
/** A canvas cannot set the soft cut of the display face, so posters use the still one that is made for pictures. */
async function posterFont(text: string): Promise<string> {
  await document.fonts.ready
  const page = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'serif'
  if (!SHARE_LETTERS.test(text)) return page
  soft ??= new FontFace('Fraunces Poster', 'url(/strains/yours/font)', { weight: '900' }).load().then(
    (face) => {
      document.fonts.add(face)
      return `'Fraunces Poster', ${page}`
    },
    () => null,
  )
  return (await soft) ?? page
}

/** Draws the jar as a poster: its name, its bloom over it, and what leads the profile. */
export async function drawPoster(
  canvas: HTMLCanvasElement,
  {
    name,
    picture,
    parts,
  }: { name: string; picture: HTMLCanvasElement | null; parts: { id: string; name: string; share: number }[] },
): Promise<void> {
  const display = await posterFont(name)
  const pen = canvas.getContext('2d')
  if (!pen) return
  const { width, height } = POSTER
  canvas.width = width
  canvas.height = height
  const text = getComputedStyle(document.body).fontFamily

  // The lit ground of the site: one lamp behind the bloom.
  pen.save()
  pen.translate(width * 0.5, height * 0.56)
  pen.scale(1, 1.15)
  const light = pen.createRadialGradient(0, 0, 0, 0, 0, width * 0.86)
  for (const [at, color] of [
    [0, '#c4ff78'],
    [0.28, '#82ec4c'],
    [0.6, '#32cd32'],
    [1, '#1fae2e'],
  ] as const)
    light.addColorStop(at, color)
  pen.fillStyle = light
  pen.fillRect(-width, -height, 2 * width, 2 * height)
  pen.restore()

  pen.fillStyle = '#06301a'
  pen.textBaseline = 'alphabetic'
  const { lines, two } = fitName(name)
  const size = Math.min((width - 2 * EDGE) / two, lines.length > 1 ? 230 : 300)
  pen.font = `900 ${size}px ${display}`
  pen.letterSpacing = `${-0.035 * size}px`
  lines.forEach((line, index) => pen.fillText(line, EDGE - size * 0.03, EDGE + size * (0.78 + index * 0.86)))
  const below = EDGE + size * (0.1 + lines.length * 0.86)

  pen.font = `900 40px ${display}`
  pen.letterSpacing = '-1px'
  pen.textAlign = 'right'
  pen.fillText('OG Kush', width - EDGE, height - EDGE - 4)
  pen.textAlign = 'left'

  if (picture) {
    // The bloom does not fill its picture, so the empty rim may hang over the edge.
    const room = Math.min(1060, height - below - 40)
    const top = Math.min(height - room - 130, below - room * 0.1)
    const side = room * 1.16
    pen.drawImage(picture, (width - side) / 2, top + (room - side) / 2, side, side)
  }

  pen.letterSpacing = '0px'
  pen.font = `600 34px ${text}`
  pen.textBaseline = 'middle'
  let [x, y] = [EDGE, height - EDGE - 34]
  const pills = parts.slice(0, LISTED).map((part) => {
    const label = `${part.name} ${percentText(part.share)}`
    return { label, width: pen.measureText(label).width + 52, field: fieldOf(terpeneColor(part.id)) }
  })
  // From the bottom up, so the last line always stands on the edge.
  const rows: (typeof pills)[] = [[]]
  for (const pill of pills) {
    const row = rows.at(-1)!
    const used = row.reduce((sum, one) => sum + one.width + 14, 0)
    if (row.length > 0 && used + pill.width > width - 2 * EDGE) rows.push([pill])
    else row.push(pill)
  }
  y -= (rows.length - 1) * 82
  for (const row of rows) {
    x = EDGE
    for (const { label, width: wide, field } of row) {
      pen.fillStyle = field.background
      pen.beginPath()
      pen.roundRect(x, y - 34, wide, 68, 34)
      pen.fill()
      pen.fillStyle = field.ink
      pen.fillText(label, x + 26, y + 2)
      x += wide + 14
    }
    y += 82
  }
}
