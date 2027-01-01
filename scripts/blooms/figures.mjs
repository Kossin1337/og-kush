/**
 * Saves the figures beside the evidence on the terpene pages to public/figures: one toy for every person who took part,
 * the animals, the cells and the papers. The numbers are in src/components/terpenes/crowds.ts. Needs no running site:
 *   node scripts/blooms/figures.mjs
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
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
const page = await browser.newPage()
await page.setContent('<!doctype html><body>')
await page.addScriptTag({ content: output[0].code })
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
let bytes = 0
const save = async (name, url, side = SIZE) => {
  const file = await sharp(Buffer.from(url.split(',')[1], 'base64'))
    .trim({ threshold: 2 })
    .resize(side, side, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: side < SIZE ? 62 : 74, alphaQuality: side < SIZE ? 50 : 70, effort: 6 })
    .toBuffer()
  bytes += file.length
  writeFileSync(`${out}/${name}.webp`, file)
  console.log(name, `${Math.round(file.length / 1024)} KB`)
}
const { crowds, things } = await page.evaluate(() => ({ crowds: window.figures.crowds, things: Object.keys(window.figures.things) }))
for (const name of things) await save(name, await page.evaluate(([name, size]) => window.figures.things[name](size), [name, SIZE * 2]))
for (const one of crowds) await save(one.file, await page.evaluate(([one, size]) => window.figures.crowd(one, size), [one, SIZE * 2]), one.n > 90 ? 720 : SIZE)
await browser.close()
console.log(`${Math.round(bytes / 1024)} KB`)
