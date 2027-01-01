/**
 * Saves the galaxy as pictures for the teaser and for browsers that cannot draw it:
 *   public/galaxy/still-<width>.webp, on the lit ground of the page
 *   public/galaxy/deep-<width>.webp, on the deep green ground of the teaser
 *   public/galaxy/deep-tall-<width>.webp, the same as the upright map for phones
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

const WIDE = { view: { width: 1560, height: 1090 }, widths: [1800, 900] }
const PICTURES = {
  still: WIDE,
  deep: WIDE,
  // Upright as on a phone, where the map turns. Its names need the size they have there.
  'deep-tall': { view: { width: 520, height: 700 }, widths: [1040] },
}

// The deep ground exists only in the picture, so its colours replace those of the page's shaders here.
const DEEP = [
  [/vec3 glow = .*?;/, 'vec3 glow = vec3(.075, .33, .15), lit = vec3(.06, .28, .13), lime = vec3(.04, .225, .115);'],
  [/vec3 edge = .*?;/, 'vec3 edge = vec3(.0235, .188, .102);'],
  [/c = mix\(c, vec3\(\.72.*?;/, ''],
  [/c = mix\(c, tint\.rgb.*?;/, 'c = mix(c, pow(tint.rgb, vec3(2.4)) * .8, smoothstep(0., 1., a) * .75);'],
  [/vec3\(\.33, \.84, \.28\)/, 'vec3(.06, .30, .14)'],
  [/vec4\(vColor\.rgb, 1\.\) \* smoothstep/, 'vec4(.769, 1., .471, 1.) * smoothstep'],
]

const browser = await chromium.launch()
for (const [name, { view, widths }] of Object.entries(PICTURES)) {
  const deep = name !== 'still'
  // Without motion the page opens on the finished galaxy.
  const context = await browser.newContext({ viewport: view, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  await context.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
  if (deep) {
    // A pattern does not survive the way into the page, its text does.
    const rules = DEEP.map(([from, to]) => [from.source, to])
    await context.addInitScript((rules) => {
      window.replaced = 0
      const { shaderSource } = WebGL2RenderingContext.prototype
      WebGL2RenderingContext.prototype.shaderSource = function (shader, source) {
        for (const [from, to] of rules) {
          const next = source.replace(new RegExp(from), to)
          if (next !== source) window.replaced++
          source = next
        }
        return shaderSource.call(this, shader, source)
      }
    }, rules)
  }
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
  if (deep && (await page.evaluate(() => window.replaced)) < DEEP.length)
    throw new Error('The shaders changed: update DEEP.')
  const shot = await page.screenshot()
  await context.close()
  for (const width of widths) {
    const file = fileURLToPath(new URL(`${name}-${width}.webp`, root))
    const { size } = await sharp(shot).resize(width).webp({ quality: 74, effort: 6 }).toFile(file)
    console.log(`${name}-${width}.webp`, `${Math.round(size / 1024)} KB`)
  }
}
await browser.close()
