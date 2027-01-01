/**
 * Photographs the steps of the chemistry scene for the moments and devices without it.
 *   node scripts/molecules/stills.cjs http://localhost:3000
 * Needs playwright and a running production build. Writes public/chemistry/<step>.webp.
 */
const { mkdirSync } = require('node:fs')
const { join } = require('node:path')
const { chromium } = require('playwright')
const sharp = require('sharp')

const root = join(__dirname, '../..')
const { steps } = require(join(root, 'data/pathway-steps.json'))
const [width, height] = [1440, 900]
const clip = { x: 590, y: 90, width: 850, height: 630 }

const main = async () => {
  mkdirSync(join(root, 'public/chemistry'), { recursive: true })
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' })
  await context.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
  const queue = [...steps.keys()]
  const work = async () => {
    const page = await context.newPage()
    await page.goto(`${process.argv[2]}/chemistry`)
    await page.addStyleTag({ content: 'html, body, body *, body *::before, body *::after { background: none !important } body *:not(:has(canvas)):not(canvas) { visibility: hidden !important }' })
    await page.waitForSelector('[data-ready] canvas')
    for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
      await page.evaluate((i) => {
        const { top, height } = document.querySelectorAll('[data-step]')[i].getBoundingClientRect()
        window.scrollTo({ top: top + window.scrollY + height / 2 - window.innerHeight / 2, behavior: 'instant' })
      }, index)
      await page.waitForTimeout(1200)
      const shot = await page.screenshot({ clip, omitBackground: true })
      await sharp(shot).webp({ quality: 82, alphaQuality: 90 }).toFile(join(root, `public/chemistry/${steps[index].id}.webp`))
    }
  }
  await Promise.all([work(), work(), work()])
  await browser.close()
}
main()
