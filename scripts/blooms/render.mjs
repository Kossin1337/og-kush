/**
 * Saves a still of every strain's 3D terpene form to public/blooms/<id>.webp for cards and lists.
 * Rerun after changing strain data, terpene colours or the form itself:
 *   yarn dev, then: node scripts/blooms/render.mjs http://localhost:3000
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = process.argv[2] ?? 'http://localhost:3000'
const root = new URL('../../', import.meta.url)
const only = process.argv.slice(3)
const ids = JSON.parse(readFileSync(new URL('data/strains.json', root), 'utf8'))
  .map(({ id }) => id)
  .filter((id) => only.length === 0 || only.includes(id))
mkdirSync(new URL('public/blooms/', root), { recursive: true })

const SIZE = 440
const browser = await chromium.launch()
const queue = [...ids]
const missing = []

async function worker() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1.5 })
  await context.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
  const page = await context.newPage()
  for (let id = queue.shift(); id; id = queue.shift()) {
    await page.goto(`${base}/strains/${id}`, { waitUntil: 'domcontentloaded' })
    // Crops to the drawn pixels, then fits them into a square so every card has the same frame.
    const drawn = page.waitForFunction(
      (size) => {
        const source = document.querySelector('[role="img"] canvas')
        if (!source?.width) return false
        const { width, height } = source
        const { data } = source.getContext('2d').getImageData(0, 0, width, height)
        let [x0, y0, x1, y1] = [width, height, 0, 0]
        for (let y = 0; y < height; y += 2)
          for (let x = 0; x < width; x += 2)
            if (data[(y * width + x) * 4 + 3] > 20) {
              x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
            }
        if (x1 <= x0) return false
        const side = Math.max(x1 - x0, y1 - y0) * 1.04
        const target = document.createElement('canvas')
        target.width = target.height = size
        const context = target.getContext('2d')
        context.imageSmoothingQuality = 'high'
        context.drawImage(source, (x0 + x1 - side) / 2, (y0 + y1 - side) / 2, side, side, 0, 0, size, size)
        return target.toDataURL('image/webp', 0.8)
      },
      SIZE,
      { timeout: 20000, polling: 300 },
    )
    try {
      const url = await (await drawn).jsonValue()
      writeFileSync(new URL(`public/blooms/${id}.webp`, root), Buffer.from(url.split(',')[1], 'base64'))
    } catch {
      missing.push(id)
    }
  }
  await context.close()
}
await Promise.all([worker(), worker(), worker()])
await browser.close()
console.log(`${ids.length - missing.length} saved`, missing.length > 0 ? `missing: ${missing.join(', ')}` : '')
