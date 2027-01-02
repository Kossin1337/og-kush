import { expect, type Page, test } from '@playwright/test'

/** In-between windows, where words have run into each other before. */
test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'sets its own window sizes')
  await page.addInitScript(() => localStorage.setItem('age-confirmed', 'yes'))
})

/** Pairs among the words found by the selectors that lie on each other, by the room their letters take. */
const clashes = (page: Page, selector: string) =>
  page.evaluate((wanted) => {
    const boxes = [...document.querySelectorAll(wanted)].flatMap((element) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      const box = range.getBoundingClientRect()
      const { left, right } = box
      // A line of type is taller than its letters.
      const size = parseFloat(getComputedStyle(element).fontSize)
      const [top, bottom] = [box.top + size * 0.26, box.bottom - size * 0.24]
      return right - left > 2 && bottom - top > 2 && element.checkVisibility() && getComputedStyle(element).clipPath === 'none'
        ? [{ name: element.textContent!.slice(0, 30), left, right, top, bottom }]
        : []
    })
    return boxes.flatMap((a, i) =>
      boxes.slice(i + 1).flatMap((b) => (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1 ? [`${a.name} / ${b.name}`] : [])),
    )
  }, selector)

for (const [width, height] of [[360, 640], [390, 844], [844, 390], [820, 1180]] as const) {
  test(`the menu keeps its words apart at ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/methodology')
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.locator('#mobile-menu')).toBeVisible()
    await page.waitForTimeout(1200)
    expect(await clashes(page, 'header > a, #mobile-menu a')).toEqual([])
    await page.locator('#mobile-menu').getByRole('link', { name: 'Guides' }).scrollIntoViewIfNeeded()
    await expect(page.locator('#mobile-menu').getByRole('link', { name: 'Guides' })).toBeInViewport()
  })
}

test('a phone folds the long shelf of strains and opens it where it stopped', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/strains')
  const shelf = page.locator('section[data-kind=measured]')
  await expect(shelf.locator('[data-card-grid] > li:not([data-note]):visible')).toHaveCount(12)
  await shelf.getByRole('button', { name: /^Show all \d+$/ }).click()
  await expect(shelf.getByRole('button', { name: /^Show all \d+$/ })).toBeHidden()
  expect(await page.evaluate(() => document.activeElement?.closest('li') !== null)).toBe(true)
})

for (const width of [1100, 1280, 1440]) {
  test(`the search on the law map keeps its width beside an open country at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/laws?place=de')
    await expect(page.getByRole('complementary', { name: 'Germany' })).toBeVisible()
    const field = (await page.getByRole('combobox', { name: 'Find a country or a US state' }).boundingBox())!
    expect(field.width).toBeGreaterThan(250)
    const zoom = (await page.getByRole('button', { name: 'World' }).boundingBox())!
    const modes = (await page.getByRole('button', { name: 'Year by year' }).boundingBox())!
    expect(modes.x + modes.width < zoom.x - 80 || modes.y > zoom.y + zoom.height).toBe(true)
  })
}

const SMELLS = 'ul[aria-label="Find strains by smell"]'
for (const width of [1100, 1180, 1290, 1340, 1440]) {
  test(`the first words of the home page clear the smells at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    expect(await clashes(page, `${SMELLS} a, div:has(> ${SMELLS}) > p`)).toEqual([])
  })
}

test('a finding taller than the window can be read to its end before the limits cover it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1280, height: 740 })
  await page.goto('/research/solmi-2023-umbrella')
  const top = await page.locator('article > section').first().evaluate((element) => element.getBoundingClientRect().top)
  expect(top).toBeGreaterThan(740)
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top - 740)
  const link = page.getByRole('link', { name: 'Read the paper' })
  await expect(link).toBeInViewport({ ratio: 1 })
  // From here on the finding stays and the limits slide over it.
  const before = (await link.boundingBox())!.y
  await page.evaluate(() => scrollBy({ top: 20, behavior: 'instant' }))
  await expect.poll(async () => Math.abs((await link.boundingBox())!.y - before)).toBeLessThan(2)
})

// A range without its upper end is another range. Nothing scrolls sideways here, so a cut figure would go unnoticed.
for (const topic of ['heart', 'gut', 'lungs', 'dementia', 'fertility', 'surgery', 'opioids', 'vaping', 'diabetes', 'older-people', 'liver', 'bipolar', 'mouth', 'exercise', 'too-much', 'tobacco', 'kidneys', 'infections', 'cbn-cbg', 'tolerance']) {
  test(`the figures of every range on ${topic} stay on a narrow phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto(`/research/about/${topic}`)
    const cut = await page.locator('figure li span:has(> b):has(> small)').evaluateAll((labels) =>
      labels.filter((label) => label.getBoundingClientRect().left < 0 || label.getBoundingClientRect().right > innerWidth).map((label) => label.textContent),
    )
    expect(cut).toEqual([])
    expect(await page.locator('figure li span:has(> b):has(> small)').count()).toBeGreaterThan(0)
  })
}
