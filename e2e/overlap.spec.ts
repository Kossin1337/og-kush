import { expect, type Page, test } from '@playwright/test'

/**
 * Words that leave the window or lie on other words, on every kind of page, all the way down.
 * Bars that slide over a page with a ground of their own are fine, and so is anything inside a scrolling strip.
 */
// Only words are measured here, and drawing in 3D without a graphics card takes most of the time.
test.use({ launchOptions: { args: ['--disable-gpu', '--disable-3d-apis'] }, reducedMotion: 'reduce' })

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'sets its own window sizes')
  await page.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
})

const PAGES = ['/', '/strains/og-kush', '/mix', '/terpenes/limonene', '/history', '/laws', '/chemistry', '/learn/entourage-effect', '/research/about/heart']

const clashes = (page: Page) =>
  page.evaluate(() => {
    interface Word { element: Element; text: string; left: number; right: number; top: number; bottom: number }
    const words: Word[] = []
    const found: string[] = []
    const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement!
      if (!node.textContent?.trim() || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      if (element.closest('svg, select, option') || getComputedStyle(element).clipPath !== 'none') continue
      const size = parseFloat(getComputedStyle(element).fontSize)
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.width < 3) continue
        // A line of type is taller than its letters.
        const spare = Math.max(0, (box.height - size * 0.75) / 2)
        const word = { element, text: node.textContent.trim().slice(0, 30), left: box.left, right: box.right, top: box.top + spare, bottom: box.bottom - spare }
        const [x, y] = [Math.min(innerWidth - 1, Math.max(0, (word.left + word.right) / 2)), (word.top + word.bottom) / 2]
        if (y <= 0 || y >= innerHeight) continue
        let [cut, strip] = [false, false]
        for (let up: Element | null = element; up && up !== document.body; up = up.parentElement) {
          const style = getComputedStyle(up)
          if (style.overflowX === 'visible' && style.overflowY === 'visible' && style.clipPath === 'none') continue
          const edge = up.getBoundingClientRect()
          if (word.right <= edge.left || word.left >= edge.right || word.bottom <= edge.top || word.top >= edge.bottom) cut = true
          if (['auto', 'scroll'].includes(style.overflowX)) strip = true
        }
        const onTop = document.elementsFromPoint(x, y).some((one) => one === element || element.contains(one))
        if (cut || !onTop) continue
        // One huge sign may be cropped on purpose. A word may not.
        if (!strip && word.text.length > 1 && (word.right > innerWidth + 2 || word.left < -2)) found.push(`"${word.text}" leaves the window`)
        words.push(word)
      }
    }
    const solid = (element: Element) => {
      const { backgroundColor, backgroundImage } = getComputedStyle(element)
      const alpha = backgroundColor === 'rgba(0, 0, 0, 0)' ? 0 : Number(/^rgba\(.+, ([\d.]+)\)$/.exec(backgroundColor)?.[1] ?? /\/ ([\d.]+)\)$/.exec(backgroundColor)?.[1] ?? 1)
      return alpha > 0.75 || backgroundImage.includes('gradient')
    }
    words.forEach((a, i) => {
      for (const b of words.slice(i + 1)) {
        const [left, right] = [Math.max(a.left, b.left), Math.min(a.right, b.right)]
        const [top, bottom] = [Math.max(a.top, b.top), Math.min(a.bottom, b.bottom)]
        if (right - left < 4 || bottom - top < 4 || a.element.contains(b.element) || b.element.contains(a.element)) continue
        let covered = false
        for (const layer of document.elementsFromPoint((left + right) / 2, (top + bottom) / 2)) {
          const [hasA, hasB] = [layer.contains(a.element), layer.contains(b.element)]
          if (hasA && hasB) break
          if (hasA !== hasB && solid(layer)) covered = true
        }
        if (!covered) found.push(`"${a.text}" lies on "${b.text}"`)
      }
    })
    return found
  })

for (const [width, height] of [[1280, 800], [1536, 730], [1920, 1080], [390, 844]] as const) {
  for (const path of PAGES) {
    test(`words keep apart on ${path} at ${width} x ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(path)
      // What lets the pointer through would not be found at a point.
      await page.addStyleTag({ content: '* { pointer-events: auto !important }' })
      await page.waitForTimeout(400)
      const seen = new Set<string>()
      const end = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0, i = 0; y < end && i < 34; y += height * 0.8, i++) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
        await page.waitForTimeout(140)
        for (const clash of await clashes(page)) seen.add(clash)
      }
      expect([...seen].slice(0, 6)).toEqual([])
    })
  }
}
