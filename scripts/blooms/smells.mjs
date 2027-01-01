/**
 * Saves a small picture of every smell to public/smells/<word>.webp, for buttons and lists.
 * Rerun after changing src/components/three/smells. Needs no running site:
 *   node scripts/blooms/smells.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const sharp = require('sharp')
const { rolldown } = await import('rolldown')
const path = (to) => fileURLToPath(new URL(`../../${to}`, import.meta.url))
const SIZE = 200

const bundle = await rolldown({
  input: path('scripts/blooms/smells.entry.ts'),
  resolve: { alias: { '@data': path('data'), '@': path('src') } },
  transform: { define: { 'process.env.NODE_ENV': '"production"' } },
})
const { output } = await bundle.generate({ format: 'iife' })
const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent('<!doctype html><body>')
await page.addScriptTag({ content: output[0].code })
mkdirSync(path('public/smells'), { recursive: true })
let bytes = 0
for (const word of await page.evaluate(() => window.smells.words)) {
  const url = await page.evaluate(([name, size]) => window.smells.draw(name, size), [word, SIZE * 3])
  const file = await sharp(Buffer.from(url.split(',')[1], 'base64'))
    .trim()
    .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 78, alphaQuality: 80, effort: 6 })
    .toBuffer()
  bytes += file.length
  writeFileSync(path(`public/smells/${word}.webp`), file)
}
await browser.close()
console.log(`${Math.round(bytes / 1024)} KB`)
