/**
 * Saves the still of the hero bud to public/bud.webp, framed exactly like the 3D one (src/components/three/budFrame.ts).
 * Rerun after changing the bud:  yarn dev, then: node scripts/blooms/bud.mjs http://localhost:3000
 */
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = process.argv[2] ?? 'http://localhost:3000'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1500, height: 1250 }, reducedMotion: 'reduce' })
await context.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
const page = await context.newPage()
await page.goto(base)
await page.waitForFunction(() => !document.querySelector('main img[src="/bud.webp"]'), null, { timeout: 60000 })
await page.waitForTimeout(1500)
// Everything but the canvas goes, so only the bud and transparency are left.
await page.addStyleTag({
  content: '*{background:transparent!important} header,h1,footer,button,form,nextjs-portal,main section:first-child p,main section:first-child ul{visibility:hidden!important}',
})
const canvas = await page.locator('main canvas').first().boundingBox()
const height = canvas.height * 0.84
const width = height * 0.76
const clip = { x: canvas.x + canvas.width / 2 - width / 2, y: canvas.y + canvas.height * 0.46 - height / 2, width, height }
const png = await page.screenshot({ clip, omitBackground: true })
const webp = await page.evaluate(async (data) => {
  const image = new Image()
  image.src = `data:image/png;base64,${data}`
  await image.decode()
  const target = document.createElement('canvas')
  // Shown for a moment only, so weight matters more than the last bit of sharpness.
  target.height = 860
  target.width = Math.round((image.width * target.height) / image.height)
  const context = target.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, target.width, target.height)
  return target.toDataURL('image/webp', 0.62)
}, png.toString('base64'))
writeFileSync(new URL('../../public/bud.webp', import.meta.url), Buffer.from(webp.split(',')[1], 'base64'))
await browser.close()
