import { percentText } from '@/lib/strainTerpenes'
import { SHARE_LETTERS } from './jar'
import { GLASS, GLASS_MIDDLE, GLASS_ROOM, glassBehind, glassInFront, glassLight, glassSrc } from './glass'
import { labelsAt } from './labelsAt'
import { jarCells, partField } from './profile'
import { STACK_LINE, stackHeight, stackName } from './stackName'

export const POSTER = { width: 1080, height: 1350 }
const EDGE = 64
/** The logo has the first line of the poster to itself, and the name begins below it. */
const LOGO = 46
const HEAD = EDGE + LOGO + 26
/** Where the wall meets the table, and where the jar stands on it. */
const TABLE = 1120
const FOOT = 1206
const LABEL = 62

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

const loadDrawing = async (drawing: string) => {
  const image = new Image()
  image.src = glassSrc(drawing)
  await image.decode()
  return image
}
let drawings: [Promise<HTMLImageElement>, Promise<HTMLImageElement>] | undefined
const glass = () => (drawings ??= [loadDrawing(glassBehind()), loadDrawing(glassInFront())])

/**
 * Draws the jar as a poster: the logo, the name, the glass with the bloom and its labels, and the light that falls
 * through it. Every part has a place of its own, so that no name and no number of terpenes covers another.
 */
export async function drawPoster(
  canvas: HTMLCanvasElement,
  {
    name,
    picture,
    parts,
  }: { name: string; picture: HTMLCanvasElement | null; parts: { id: string; name: string; share: number }[] },
): Promise<void> {
  const { width, height } = POSTER
  const fitted = stackName(name, { width: width - 2 * EDGE, height: 330, lines: 3, size: 290 })
  const below = HEAD + stackHeight(fitted.lines.length, fitted.size)
  const tall = Math.min(FOOT - below - 22, 840)
  const wide = (tall * GLASS.width) / GLASS.height
  const [left, top] = [(width - wide) / 2, FOOT - tall]

  const light = glassLight(parts, {
    width,
    height: height - FOOT + 30,
    foot: [left + wide * 0.13, left + wide * 0.87],
    edge: [-150, width + 150],
  })
  const [display, behind, front, rays] = await Promise.all([posterFont(name), ...glass(), loadDrawing(light)])
  const pen = canvas.getContext('2d')
  if (!pen) return
  canvas.width = width
  canvas.height = height
  const text = getComputedStyle(document.body).fontFamily

  // The same clear room as on the page, with the table the jar stands on.
  const table = TABLE / height
  const wall = pen.createLinearGradient(0, 0, 0, height)
  for (const [at, color] of [
    [0, '#f7fcf2'],
    [table, '#e4f8d2'],
    [table, '#cdeeb9'],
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
  const middle = { x: left + wide * GLASS_MIDDLE.x, y: top + tall * GLASS_MIDDLE.y }
  shine(middle.x, middle.y, width * 0.78, height * 0.5, '#b8ff62ff')

  pen.fillStyle = '#06301a'
  pen.textBaseline = 'alphabetic'
  pen.font = `900 ${LOGO}px ${display}`
  pen.letterSpacing = '-1px'
  pen.fillText('OG Kush', EDGE, EDGE + LOGO * 0.74)
  const { lines, size } = fitted
  pen.font = `900 ${size}px ${display}`
  pen.letterSpacing = `${-0.035 * size}px`
  lines.forEach((line, index) => pen.fillText(line, EDGE - size * 0.03, HEAD + size * (0.76 + index * STACK_LINE)))

  // Light on the table, strongest at the glass.
  pen.globalAlpha = 0.92
  pen.drawImage(rays, 0, FOOT - 30)
  pen.globalAlpha = 1
  shine(middle.x, FOOT - 14, wide * 0.56, 34, '#06301a70')
  pen.drawImage(behind, left, top, wide, tall)
  const side = wide * GLASS_ROOM
  if (picture) pen.drawImage(picture, middle.x - side / 2, middle.y - side / 2, side, side)
  pen.drawImage(front, left, top, wide, tall)

  pen.letterSpacing = '0px'
  pen.font = `600 31px ${text}`
  pen.textBaseline = 'middle'
  const words = new Map(parts.map(({ id, name: one, share }) => [id, `${one}  ${percentText(share)}`]))
  const widthOf = (id: string) => pen.measureText(words.get(id)!).width + 52
  for (const label of labelsAt(parts, jarCells(parts), {
    side,
    middle,
    left: 30,
    right: width - 30,
    top: top + tall * 0.2,
    bottom: FOOT - 60,
    gap: LABEL + 12,
    most: 6,
    width: widthOf,
  })) {
    const field = partField(label.id)
    const long = widthOf(label.id)
    const x = label.side < 0 ? label.x - long : label.x
    pen.save()
    pen.shadowColor = 'rgba(6, 48, 26, 0.3)'
    pen.shadowBlur = 22
    pen.shadowOffsetY = 7
    pen.fillStyle = field.background
    pen.beginPath()
    pen.roundRect(x, label.y - LABEL / 2, long, LABEL, LABEL / 2)
    pen.fill()
    pen.restore()
    pen.fillStyle = field.color
    pen.fillText(words.get(label.id)!, x + 26, label.y + 2)
  }
}
