/**
 * Packs the pictures the strain galaxy draws:
 *   public/galaxy/blooms-<cell>.webp   every still from public/blooms in one sheet, once small and once large
 *   public/galaxy/words.webp           the names in the space as signed distance fields, sharp at any zoom
 *   src/components/galaxy/atlas.json   where everything is
 * Rerun after scripts/blooms/render.mjs or when a region gets a new name:
 *   yarn dev, then: node scripts/blooms/atlas.mjs http://localhost:3000
 * The running site is only needed for its display font.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const sharp = require('sharp')
const base = process.argv[2] ?? 'http://localhost:3000'
const root = new URL('../../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root))
const ids = JSON.parse(read('data/strains.json')).map(({ id }) => id)

const COLUMNS = 11
/** Free border of each cell, as a part of it, so neighbours do not bleed into small mipmaps. */
const PAD = 0.055
const SHEETS = [
  { cell: 128, webp: { quality: 55, alphaQuality: 50, effort: 6 } },
  { cell: 256, webp: { quality: 68, alphaQuality: 60, effort: 6 } },
]
/** A line break stacks the word. */
const WORDS = {
  myrcene: 'Myrcene',
  'beta-caryophyllene': 'Beta-\ncaryophyllene',
  limonene: 'Limonene',
  terpinolene: 'Terpinolene',
  'alpha-pinene': 'Alpha-pinene',
  // The short name the rest of the site uses.
  pinene: read('src/lib/strainTerpenes.ts')
    .toString()
    .match(/UNKNOWN_PINENE = '(.+)'/)[1],
  farnesene: 'Farnesene',
  'selina-3-7-11-diene': 'Selina-3,7(11)-diene',
  bisabolol: 'Bisabolol',
  ocimene: 'Ocimene',
}
const WORD_SIZE = 132
/** How far the distance field reaches on either side of an outline, in its own pixels. */
const REACH = 16
const WORD_SHEET = 1900

mkdirSync(new URL('public/galaxy/', root), { recursive: true })
const save = async (path, url, webp) => {
  const bytes = await sharp(Buffer.from(url.split(',')[1], 'base64'))
    .webp(webp)
    .toBuffer()
  writeFileSync(new URL(path, root), bytes)
  console.log(path, `${Math.round(bytes.length / 1024)} KB`)
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 4 })
await page.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
await page.goto(`${base}/methodology`, { waitUntil: 'load' })

const rows = Math.ceil(ids.length / COLUMNS)
for (const { cell, webp } of SHEETS) {
  const url = await page.evaluate(
    async ({ ids, cell, rows, COLUMNS, PAD }) => {
      const canvas = document.createElement('canvas')
      canvas.width = COLUMNS * cell
      canvas.height = rows * cell
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      const pad = cell * PAD
      await Promise.all(
        ids.map(async (id, index) => {
          const image = new Image()
          image.src = `/blooms/${id}.webp`
          await image.decode()
          const [x, y] = [(index % COLUMNS) * cell, Math.floor(index / COLUMNS) * cell]
          context.drawImage(image, x + pad, y + pad, cell - 2 * pad, cell - 2 * pad)
        }),
      )
      return canvas.toDataURL('image/png')
    },
    { ids, cell, rows, COLUMNS, PAD },
  )
  await save(`public/galaxy/blooms-${cell}.webp`, url, webp)
}

// Each word is photographed in the site's own display type, then turned into distances to its outline.
const shots = []
for (const [id, text] of Object.entries(WORDS)) {
  await page.evaluate(
    ({ text, size, reach }) => {
      // Next to the body, where the page's own scripts do not clean it up.
      const word =
        document.getElementById('word') ?? document.documentElement.appendChild(document.createElement('div'))
      word.id = 'word'
      word.textContent = text
      word.style.cssText = `position:fixed;inset:0 auto auto 0;z-index:9999;width:max-content;white-space:pre;
        padding:${reach + 24}px;background:#fff;box-shadow:0 0 0 ${reach}px #fff;color:#000;text-align:left;font:900 ${size}px/0.86 var(--font-display);
        font-variation-settings:'SOFT' 100,'opsz' 144;letter-spacing:-0.03em`
      return document.fonts.ready
    },
    { text, size: WORD_SIZE, reach: REACH },
  )
  await page.waitForTimeout(150)
  shots.push({ id, lines: text.split('\n').length, png: (await page.locator('#word').screenshot()).toString('base64') })
}
const words = await page.evaluate(
  async ({ shots, reach, sheet }) => {
    const SCALE = 4
    /** Exact squared distance to the nearest zero in one row or column (Felzenszwalb and Huttenlocher). */
    const transform = (f, n) => {
      const [d, v, z] = [new Float64Array(n), new Int32Array(n), new Float64Array(n + 1)]
      let k = 0
      z[0] = -Infinity
      z[1] = Infinity
      for (let q = 1; q < n; q++) {
        let s
        do {
          const r = v[k]
          s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2
        } while (s <= z[k] && --k > -1)
        k++
        v[k] = q
        z[k] = s
        z[k + 1] = Infinity
      }
      for (let q = 0, j = 0; q < n; q++) {
        while (z[j + 1] < q) j++
        d[q] = f[v[j]] + (q - v[j]) ** 2
      }
      return d
    }
    const distances = (inside, w, h) => {
      const grid = Float64Array.from(inside, (value) => (value ? 0 : 1e12))
      for (let x = 0; x < w; x++) {
        const d = transform(
          Float64Array.from({ length: h }, (_, y) => grid[y * w + x]),
          h,
        )
        for (let y = 0; y < h; y++) grid[y * w + x] = d[y]
      }
      for (let y = 0; y < h; y++) grid.set(transform(grid.slice(y * w, (y + 1) * w), w), y * w)
      return grid.map(Math.sqrt)
    }

    const made = []
    for (const { id, lines, png } of shots) {
      const image = new Image()
      image.src = `data:image/png;base64,${png}`
      await image.decode()
      const source = document.createElement('canvas')
      source.width = image.width
      source.height = image.height
      const context = source.getContext('2d')
      context.drawImage(image, 0, 0)
      const { data } = context.getImageData(0, 0, image.width, image.height)
      const [sw, sh] = [image.width, image.height]
      const dark = Array.from({ length: sw * sh }, (_, i) => data[i * 4] < 128)
      let [x0, x1, y0, y1] = [sw, 0, sh, 0]
      dark.forEach((on, i) => {
        if (!on) return
        const [x, y] = [i % sw, Math.floor(i / sw)]
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      })
      const out = distances(dark, sw, sh)
      const into = distances(
        dark.map((on) => !on),
        sw,
        sh,
      )
      const border = reach * SCALE
      const [w, h] = [Math.ceil((x1 - x0 + 2 * border) / SCALE), Math.ceil((y1 - y0 + 2 * border) / SCALE)]
      const values = new Uint8ClampedArray(w * h)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const sx = Math.min(sw - 1, Math.max(0, Math.round(x0 - border + (x + 0.5) * SCALE)))
          const sy = Math.min(sh - 1, Math.max(0, Math.round(y0 - border + (y + 0.5) * SCALE)))
          const signed = (into[sy * sw + sx] - out[sy * sw + sx]) / SCALE
          values[y * w + x] = Math.round(127.5 + (signed / reach) * 127.5)
        }
      made.push({ id, lines, w, h, values })
    }

    let [x, y, line] = [0, 0, 0]
    for (const word of [...made].sort((a, b) => b.h - a.h || b.w - a.w)) {
      if (x + word.w > sheet) [x, y, line] = [0, y + line + 2, 0]
      Object.assign(word, { x, y })
      x += word.w + 2
      line = Math.max(line, word.h)
    }
    const height = Math.ceil((y + line) / 4) * 4
    const canvas = document.createElement('canvas')
    canvas.width = sheet
    canvas.height = height
    const context = canvas.getContext('2d')
    context.fillRect(0, 0, sheet, height)
    for (const word of made) {
      const pixels = context.createImageData(word.w, word.h)
      word.values.forEach((value, i) => pixels.data.set([value, value, value, 255], i * 4))
      context.putImageData(pixels, word.x, word.y)
    }
    return {
      url: canvas.toDataURL('image/png'),
      width: sheet,
      height,
      rects: Object.fromEntries(made.map(({ id, lines, x, y, w, h }) => [id, { lines, rect: [x, y, w, h] }])),
    }
  },
  { shots, reach: REACH, sheet: WORD_SHEET },
)
await save('public/galaxy/words.webp', words.url, { lossless: true, effort: 6 })
await browser.close()

const atlas = {
  blooms: { ids, columns: COLUMNS, rows, pad: PAD, sheets: SHEETS.map(({ cell }) => cell) },
  words: { width: words.width, height: words.height, size: WORD_SIZE, reach: REACH, rects: words.rects },
}
mkdirSync(new URL('src/components/galaxy/', root), { recursive: true })
writeFileSync(new URL('src/components/galaxy/atlas.json', root), `${JSON.stringify(atlas)}\n`)
