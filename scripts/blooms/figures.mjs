/**
 * Saves the figures beside the evidence on the terpene pages to public/figures: one toy for every person who took part,
 * the animals, the cells and the papers. The numbers are in src/components/research/crowds.ts. Needs no running site:
 *   node scripts/blooms/figures.mjs             all of them, a few minutes
 *   node scripts/blooms/figures.mjs --missing   only those that are not there yet
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const sharp = require('sharp')
const { rolldown } = await import('rolldown')
const path = (to) => fileURLToPath(new URL(`../../${to}`, import.meta.url))
const SIZE = 900
const out = path('public/figures')

const bundle = await rolldown({
  input: path('scripts/blooms/figures.entry.ts'),
  resolve: { alias: { '@data': path('data'), '@': path('src') } },
  transform: { define: { 'process.env.NODE_ENV': '"production"' } },
})
const { output } = await bundle.generate({ format: 'iife' })
const browser = await chromium.launch()
/** Three pages draw at the same time. */
const pages = await Promise.all(
  [0, 1, 2].map(async () => {
    const page = await browser.newPage()
    await page.setContent('<!doctype html><body>')
    await page.addScriptTag({ content: output[0].code })
    return page
  }),
)
const missing = process.argv.includes('--missing')
const there = (name) => missing && existsSync(`${out}/${name}.webp`)
if (!missing) rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
let bytes = 0
const save = async (name, url, side = SIZE) => {
  const file = await sharp(Buffer.from(url.split(',')[1], 'base64'))
    .trim({ threshold: 2 })
    .resize(side, side, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: side < SIZE ? 62 : 74, alphaQuality: side < SIZE ? 50 : 100, effort: 6 })
    .toBuffer()
  bytes += file.length
  writeFileSync(`${out}/${name}.webp`, file)
}
const { crowds, things } = await pages[0].evaluate(() => ({ crowds: window.figures.crowds, things: Object.keys(window.figures.things) }))
const jobs = [
  ...things.filter((name) => !there(name)).map((name) => async (page) => save(name, await page.evaluate(([name, size]) => window.figures.things[name](size), [name, SIZE * 2]))),
  ...crowds.filter(({ file }) => !there(file)).map((one) => async (page) => {
    const url = await page.evaluate(([one, size]) => window.figures.crowd(one, size), [one, SIZE * 2])
    return save(one.file, url, one.figures > 90 ? 720 : SIZE)
  }),
]
await Promise.all(
  pages.map(async (page) => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job(page)
  }),
)
await browser.close()
console.log(`Up to ${things.length + crowds.length} pictures, ${Math.round(bytes / 1024)} KB`)
