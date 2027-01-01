/**
 * Saves the blooms of "Follow your nose" on the home page, turned so that the petals of one terpene show:
 *   public/blooms/glow/<strain>-<terpene>.webp        in full colour
 *   public/blooms/glow/<strain>-<terpene>-calm.webp   every other petal pale, to lay over the first one
 * Rerun after changing strain data, terpene colours or the form. Needs no running site:
 *   node scripts/blooms/glow.mjs
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const sharp = require('sharp')
const { rolldown } = await import('rolldown')
const path = (to) => fileURLToPath(new URL(`../../${to}`, import.meta.url))
const out = process.argv[2] ?? path('public/blooms/glow')

const bundle = await rolldown({
  input: path('scripts/blooms/glow.entry.ts'),
  resolve: { alias: { '@data': path('data'), '@': path('src') } },
  transform: { define: { 'process.env.NODE_ENV': '"production"' } },
})
const { output } = await bundle.generate({ format: 'iife' })

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent('<!doctype html><body>')
await page.addScriptTag({ content: output[0].code })
const smells = await page.evaluate(() => window.glow.smells)
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
let bytes = 0
for (const { id, strains } of smells) {
  for (const [place, strain] of strains.entries()) {
    const size = place === 0 ? 560 : 400
    const { full, calm, pitch, part, share } = await page.evaluate(([a, b, c]) => window.glow.draw(a, b, c), [strain, id, size])
    for (const [name, url] of [['', full], ['-calm', calm]]) {
      const file = await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 74, alphaQuality: 80, effort: 6 }).toBuffer()
      bytes += file.length
      writeFileSync(`${out}/${strain}-${id}${name}.webp`, file)
    }
    console.log(id, strain, `turned ${pitch.toFixed(2)}`, `${Math.round(part * 100)}% of the picture, ${Math.round(share * 100)}% of the petals`)
  }
}
await browser.close()
console.log(`${Math.round(bytes / 1024)} KB`)
