import { percentText } from '@/lib/strainTerpenes'
import { SHARE_LETTERS } from './jar'
import { fitName } from '../strains/nameSize'
import { GLASS, GLASS_MIDDLE, GLASS_ROOM, glassBehind, glassInFront, glassSrc } from './glass'
import { partField, UNLISTED } from './profile'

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

const load = async (drawing: string) => {
  const image = new Image()
  image.src = glassSrc(drawing)
  await image.decode()
  return image
}
let drawings: [Promise<HTMLImageElement>, Promise<HTMLImageElement>] | undefined
const glass = () => (drawings ??= [load(glassBehind()), load(glassInFront())])

/** Draws the jar as a poster: its name, the glass with the bloom over it, and what leads the profile. */
export async function drawPoster(
  canvas: HTMLCanvasElement,
  {
    name,
    picture,
    parts,
  }: { name: string; picture: HTMLCanvasElement | null; parts: { id: string; name: string; share: number }[] },
): Promise<void> {
  const [display, behind, front] = await Promise.all([posterFont(name), ...glass()])
  const pen = canvas.getContext('2d')
  if (!pen) return
  const { width, height } = POSTER
  canvas.width = width
  canvas.height = height
  const text = getComputedStyle(document.body).fontFamily

  // The same clear room as on the page, with the table the jar stands on.
  const table = height * 0.83
  const wall = pen.createLinearGradient(0, 0, 0, height)
  for (const [at, color] of [
    [0, '#f7fcf2'],
    [0.83, '#ebf8e2'],
    [0.83, '#d3efc3'],
    [1, '#e8f8dd'],
  ] as const)
    wall.addColorStop(at, color)
  pen.fillStyle = wall
  pen.fillRect(0, 0, width, height)
  /** A soft round light. */
  const shine = (x: number, y: number, rx: number, ry: number, color: string) => {
    pen.save()
    pen.translate(x, y)
    pen.scale(1, ry / rx)
    const light = pen.createRadialGradient(0, 0, 0, 0, 0, rx)
    light.addColorStop(0, color)
    light.addColorStop(1, `${color.slice(0, 7)}00`)
    pen.fillStyle = light
    pen.fillRect(-rx, -rx, 2 * rx, 2 * rx)
    pen.restore()
  }
  shine(width / 2, height * 0.56, width * 0.72, height * 0.5, '#c4ff78d0')

  pen.fillStyle = '#06301a'
  pen.textBaseline = 'alphabetic'
  const { lines, two } = fitName(name)
  const size = Math.min((width - 2 * EDGE) / two, lines.length > 1 ? 230 : 300)
  pen.font = `900 ${size}px ${display}`
  pen.letterSpacing = `${-0.035 * size}px`
  lines.forEach((line, index) => pen.fillText(line, EDGE - size * 0.03, EDGE + size * (0.78 + index * 0.86)))
  const written = Math.max(...lines.map((line) => pen.measureText(line).width))
  const below = EDGE + size * (0.1 + lines.length * 0.86)

  pen.font = `900 40px ${display}`
  pen.letterSpacing = '-1px'
  pen.textAlign = 'right'
  pen.fillText('OG Kush', width - EDGE, height - EDGE - 4)
  pen.textAlign = 'left'

  // Next to a short name there is room for a large jar. Under a long one it stands in the middle.
  const short = lines.length > 1 && written < width * 0.5
  const tall = Math.min(table + 64 - below + size * (short ? 0.9 : 0.1), 1000)
  const wide = (tall * GLASS.width) / GLASS.height
  const [left, top] = [(width - wide) * (short ? 0.82 : 0.5), table + 64 - tall]
  shine(left + wide / 2, table + 40, wide * 0.72, tall * 0.09, '#8fe84fd8')
  pen.drawImage(behind, left, top, wide, tall)
  if (picture) {
    const side = wide * GLASS_ROOM
    pen.drawImage(picture, left + wide * GLASS_MIDDLE.x - side / 2, top + tall * GLASS_MIDDLE.y - side / 2, side, side)
  }
  pen.drawImage(front, left, top, wide, tall)

  pen.letterSpacing = '0px'
  pen.font = `600 34px ${text}`
  pen.textBaseline = 'middle'
  let [x, y] = [EDGE, height - EDGE - 34]
  const pills = parts
    .filter(({ id }, index) => index < LISTED - 1 || id === UNLISTED)
    .map((part) => {
      const label = `${part.name} ${percentText(part.share)}`
      return { label, width: pen.measureText(label).width + 52, field: partField(part.id) }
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
      pen.fillStyle = field.color
      pen.fillText(label, x + 26, y + 2)
      x += wide + 14
    }
    y += 82
  }
}
