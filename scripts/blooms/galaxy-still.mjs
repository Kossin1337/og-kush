/**
 * Saves the galaxy as pictures for the teaser and for browsers that cannot draw it:
 *   public/galaxy/night-<width>.webp
 *   public/galaxy/night-tall-<width>.webp, the same as the upright map for phones
 * Rerun after scripts/blooms/atlas.mjs or a change to the galaxy:
 *   yarn dev, then: node scripts/blooms/galaxy-still.mjs http://localhost:3000
 */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const sharp = require('sharp')
const base = process.argv[2] ?? 'http://localhost:3000'
const root = new URL('../../public/galaxy/', import.meta.url)

const PICTURES = {
  night: { view: { width: 1560, height: 1090 }, widths: [1800, 900] },
  // Upright as on a phone, where the map turns. Its names need the size they have there.
  'night-tall': { view: { width: 520, height: 700 }, widths: [1040] },
}

const browser = await chromium.launch()
for (const [name, { view, widths }] of Object.entries(PICTURES)) {
  // Without motion the page opens on the finished galaxy.
  const context = await browser.newContext({ viewport: view, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  await context.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
  const page = await context.newPage()
  await page.goto(`${base}/strains/galaxy`)
  await page.addStyleTag({
    // The galaxy makes room for the title and the list of terpenes, so these two become an even border.
    content: `header, nextjs-portal, [data-phase] > :not([role='application'], ul, [data-galaxy-ui]), [role='application'] > :not(:first-child) { display: none !important }
    [data-phase] > ul, [data-galaxy-ui] { visibility: hidden !important }
    [data-phase] > ul { inset: 95% 0 auto !important; height: 1px !important }
    [data-galaxy-ui] { inset: 0 auto auto 0 !important; width: 1px !important; height: 1% !important; overflow: hidden }`,
  })
  await page.setViewportSize({ ...view, width: view.width - 1 })
  await page.setViewportSize(view)
  await page.waitForTimeout(6000)
  if ((await page.locator('canvas').count()) === 0) throw new Error('The galaxy did not draw.')
  const shot = await page.screenshot()
  await context.close()
  for (const width of widths) {
    const file = fileURLToPath(new URL(`${name}-${width}.webp`, root))
    const { size } = await sharp(shot).resize(width).webp({ quality: 74, effort: 6 }).toFile(file)
    console.log(`${name}-${width}.webp`, `${Math.round(size / 1024)} KB`)
  }
}
await browser.close()
