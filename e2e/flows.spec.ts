import { test as plain } from '@playwright/test'
import { expect, test } from './fixtures'

plain('the age check blocks the page until confirmed, then stays away', async ({ page }) => {
  await page.goto('/')
  const dialog = page.getByRole('dialog', { name: 'Are you an adult?' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Yes, I am' }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

plain('a No by mistake leads back to the question, not past it', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'No', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'This site is for adults' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Yes, I am' })).toHaveCount(0)
  await page.getByRole('button', { name: 'I pressed No by mistake' }).click()
  const dialog = page.getByRole('dialog', { name: 'Are you an adult?' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Yes, I am' }).click()
  await expect(dialog).toBeHidden()
})

test('site search finds a strain by alias or loose spelling, by keyboard alone', async ({ page }) => {
  await page.goto('/methodology')
  const box = page.getByRole('combobox')
  // The shortcut works once the page has finished loading its script.
  await expect(async () => {
    await page.keyboard.press('/')
    await expect(box).toBeFocused({ timeout: 500 })
  }).toPass()
  await box.fill('')
  await box.fill('ogkush')
  await expect(page.getByRole('option').first()).toContainText('OG Kush')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/strains\/og-kush$/)
})

test('site search says so when nothing matches', async ({ page }) => {
  await page.goto('/methodology')
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('combobox').fill('zzzz')
  await expect(page.getByText(/Nothing found for/)).toBeVisible()
})

test('the header search opens the closest page at once, which repeats what we have no answer to', async ({ page }) => {
  await page.goto('/methodology')
  await page.getByRole('button', { name: 'Search' }).click()
  const field = page.getByRole('combobox')
  await field.fill('will i fail a drug test at work')
  await expect(page.getByText(/no page on drug tests/)).toBeVisible()
  await field.press('Enter')
  await expect(page).toHaveURL(/\/research\/about\/driving$/)
  await expect(page.getByText(/You asked .*no page on drug tests/)).toBeVisible()
})

test('the header search says at once whom to call, and the page it opens says it again', async ({ page }) => {
  await page.goto('/methodology')
  await page.getByRole('button', { name: 'Search' }).click()
  const field = page.getByRole('combobox')
  await field.fill('overdose')
  await expect(page.getByText(/call your local emergency number/)).toBeVisible()
  await field.press('Enter')
  await expect(page).toHaveURL(/\/research\/about\/too-much$/)
  await expect(page.getByText(/You asked .overdose/)).toBeVisible()
})

test('the header search keeps advice that no page repeats until someone chooses', async ({ page }) => {
  await page.goto('/methodology')
  await page.getByRole('button', { name: 'Search' }).click()
  const field = page.getByRole('combobox')
  await field.fill('how many mg should i take')
  await expect(page.getByText(/Ask a doctor or pharmacist/)).toBeVisible()
  await field.press('Enter')
  await expect(page).toHaveURL(/\/methodology$/)
  await expect(page.getByText(/Ask a doctor or pharmacist/)).toBeVisible()
  await expect(page.getByRole('option', { selected: true })).toHaveCount(1)
  await field.press('Enter')
  await expect(page).toHaveURL(/\/learn\/safety-signals$/)
})

test('the hero search admits what we do not hold, and repeats the question on the page it opens', async ({ page }) => {
  await page.goto('/')
  const field = page.getByLabel('Find a strain')
  await expect(async () => {
    await field.fill('')
    await field.fill('can my dog eat weed')
    await expect(page.getByText(/call a vet/)).toBeVisible({ timeout: 1000 })
  }).toPass()
  await field.fill('weed while growing in hydroponics')
  await field.press('Enter')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText(/no page on growing/)).toBeFocused()
  await field.fill('does weed help with arthritis')
  await field.press('ArrowDown')
  await expect(page.getByRole('search').getByRole('link', { name: 'Cannabis and pain' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/research\/about\/pain$/)
  await expect(page.getByText(/You asked .does weed help with arthritis/)).toBeVisible()
})

test('the hero search opens the matching strain', async ({ page }) => {
  await page.goto('/')
  const field = page.getByLabel('Find a strain')
  await expect(async () => {
    await field.fill('')
    await field.fill('sour d')
    await expect(page.getByRole('search').getByRole('link', { name: 'Sour Diesel', exact: true })).toBeVisible({ timeout: 1000 })
  }).toPass()
  await field.press('Enter')
  await expect(page).toHaveURL(/\/strains\/sour-diesel$/)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the hero search still lists matching strains', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Find a strain').fill('sour diesel')
    await page.getByRole('button', { name: 'Search' }).last().click()
    await expect(page).toHaveURL(/\/strains\?q=sour\+diesel$/)
    await expect(page.getByRole('link', { name: 'Sour Diesel', exact: true }).first()).toBeVisible()
  })
})

test('Tab stays inside the open phone menu, and Escape leads back to its button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/research')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#mobile-menu')).toBeVisible()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.closest('main, footer') === null)).toBe(true)
  }
  await page.locator('#mobile-menu a').last().focus()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})

test('the phone menu opens, closes with Escape and closes after navigating', async ({ page }) => {
  test.skip(test.info().project.name !== 'phone', 'phone layout only')
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toBeHidden()
  await menu.click()
  await page.locator('#mobile-menu').getByRole('link', { name: 'Terpenes' }).click()
  await expect(page).toHaveURL(/\/terpenes$/)
  await expect(page.locator('#mobile-menu')).toBeHidden()
})

test('the key facts are in the HTML without JavaScript', async ({ request }) => {
  const strain = await (await request.get('/strains/og-kush')).text()
  expect(strain).toContain('Myrcene')
  const terpene = await (await request.get('/terpenes/limonene')).text()
  expect(terpene).toMatch(/12 people/)
})

test('the header leaves while reading and comes back when scrolling up', async ({ page }) => {
  await page.goto('/methodology')
  const header = page.locator('body > header')
  await page.mouse.move(200, 300)
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, 2600))
    await page.waitForTimeout(100)
    await expect(header).not.toBeInViewport({ timeout: 500 })
    await page.evaluate(() => window.scrollTo(0, 2300))
    await expect(header).toBeInViewport({ timeout: 1000 })
  }).toPass()
})

test('the focus ring is light on dark pages and dark on light ones', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard')
  for (const [route, ring] of [
    ['/strains/galaxy', 'rgb(196, 255, 120)'],
    ['/history/map', 'rgb(196, 255, 120)'],
    ['/learn/entourage-effect', 'rgb(196, 255, 120)'],
    ['/research', 'rgb(6, 48, 26)'],
  ] as const) {
    await page.goto(route)
    await page.getByRole('navigation').getByRole('link', { name: 'Strains', exact: true }).first().focus()
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toHaveCSS('outline-color', ring)
  }
})

test('the strain map: the magnifier opens the search with the cursor in it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'on a large window the field is always there')
  await page.goto('/history/map')
  const finder = page.getByRole('button', { name: 'Find a strain' })
  const field = page.getByRole('combobox', { name: 'Find a strain' })
  await expect(async () => {
    await finder.tap()
    await expect(field).toBeFocused({ timeout: 500 })
  }).toPass()
  // Escape belongs to the field: its list first, then the search itself.
  await page.keyboard.type('og')
  await page.keyboard.press('Escape')
  await expect(field).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(field).toBeHidden()
  await expect(finder).toBeFocused()

  await finder.tap()
  await page.keyboard.type('haze')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/history\/map\?strain=haze$/)
  await expect(page.getByRole('heading', { name: 'Haze', exact: true })).toBeVisible()
})

test('the strain map: Escape closes a strain from anywhere and takes it out of the address', async ({ page, isMobile }) => {
  const title = page.getByRole('heading', { name: 'Larry OG', exact: true })
  // Opened by a link: nothing has the focus yet.
  await page.goto('/history/map?strain=larry-og')
  await expect(title).toBeVisible()
  await expect(async () => {
    await page.keyboard.press('Escape')
    await expect(title).toBeHidden({ timeout: 500 })
  }).toPass()
  await expect(page).toHaveURL(/\/history\/map$/)
  await page.goBack()
  await expect(title).toBeVisible()
  await expect(page).toHaveURL(/strain=larry-og$/)

  // From inside its card, and from the list of a place back to that list.
  await page.getByRole('button', { name: 'Close', exact: true }).focus()
  await page.keyboard.press('Escape')
  await expect(title).toBeHidden()
  await page.getByRole('button', { name: /^California and around/ }).click()
  const list = page.getByRole('heading', { name: 'California and around' })
  if (isMobile) await page.getByRole('button', { name: /^List of/ }).click()
  await expect(list).toBeVisible()
  await page.getByRole('button', { name: /^Larry OG/ }).click()
  await expect(title).toBeVisible()
  await expect(page).toHaveURL(/strain=larry-og$/)
  await page.keyboard.press('Escape')
  await expect(title).toBeHidden()
  await expect(page).toHaveURL(/\/history\/map$/)
  if (isMobile) return

  await expect(list).toBeVisible()
  // In the search Escape closes only the list of names.
  await page.getByRole('button', { name: /^Larry OG/ }).click()
  const field = page.getByRole('combobox', { name: 'Find a strain' })
  await field.fill('haze')
  await field.press('Escape')
  await field.press('Escape')
  await expect(title).toBeVisible()
})

test('the law map: search flies to a country, its panel links to the official page, Escape closes it', async ({ page }) => {
  await page.goto('/laws')
  const field = page.getByRole('combobox', { name: 'Find a country or a US state' })
  // Names in other languages work too.
  await field.fill('Niemcy')
  await field.press('Enter')
  const panel = page.getByRole('complementary', { name: 'Germany' })
  await expect(panel.getByRole('heading', { name: 'Germany', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/place=de$/)
  await expect(panel.getByRole('link', { name: /^Read the law/ })).toHaveAttribute('href', /^https:\/\/www\.gesetze-im-internet\.de/)
  await expect(panel.getByText('Jail for having it')).toBeVisible()
  // The keyboard goes on in the panel, and Back closes it like Escape does.
  await expect(panel.getByRole('button', { name: 'Close Germany' })).toBeFocused()
  await page.goBack()
  await expect(panel).toBeHidden()
  await expect(page).toHaveURL(/\/laws$/)
  await page.goForward()
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(page).toHaveURL(/\/laws$/)
})

test('the law map: with a country open, the patients mode answers for patients', async ({ page, isMobile }) => {
  await page.goto('/laws?place=pl')
  const panel = page.getByRole('complementary', { name: 'Poland' })
  await expect(panel.getByText('Illegal, milder for a little')).toBeVisible()
  // On a phone the modes make room for the open country.
  if (isMobile) return expect(page.getByRole('button', { name: 'Patients' })).toBeHidden()
  await page.getByRole('button', { name: 'Patients' }).click()
  await expect(panel.getByText('Legal for patients')).toBeVisible()
  await expect(panel.getByText('For everyone else')).toBeVisible()
})

test('the law map: a click on the land opens the country under it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The place under a point depends on the window.')
  await page.goto('/laws')
  await expect(page.locator('img[src="/laws/world.svg"]')).toBeHidden()
  const { width, height } = page.viewportSize()!
  const place = page.getByRole('complementary')
  // Somewhere in the middle of Brazil, Algeria or their neighbours: what opens must be a country.
  await expect(async () => {
    await page.mouse.click(width * 0.54, height * 0.42)
    await expect(place.getByRole('heading', { level: 2 })).toBeVisible({ timeout: 1500 })
  }).toPass()
  await expect(page).toHaveURL(/place=[a-z]{2}$/)
})

test('the law map: colours, patients and years', async ({ page }) => {
  await page.goto('/laws')
  const legal = page.getByRole('button', { name: /^6 Legal/ })
  await legal.click()
  await expect(legal).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Patients' }).click()
  await expect(page.getByRole('button', { name: /Legal for patients/ })).toBeVisible()
  await page.getByRole('button', { name: 'Year by year' }).click()
  await expect(page.getByRole('slider', { name: 'Year' })).toBeVisible()
  await page.getByRole('slider', { name: 'Year' }).fill('0')
  await expect(page.getByRole('slider', { name: 'Year' })).toHaveAttribute('aria-valuetext', '2012')
})

test('site search answers a question about the law', async ({ page }) => {
  await page.goto('/methodology')
  await page.getByRole('button', { name: /^Search/ }).first().click()
  await page.getByRole('combobox').fill('is weed legal in germany')
  await expect(page.getByRole('option').first()).toContainText('Germany')
})
