import { expect, test } from './fixtures'

const pour = (name: RegExp) => ({ name })

test('pouring changes the match, the address and nothing else', async ({ page }) => {
  await page.goto('/mix')
  const name = page.locator('[aria-live=polite]')
  await expect(name).toHaveText('OG Kush')
  await page.getByRole('button', { name: 'Empty it' }).click()
  await expect(name).toHaveText('An empty bud')
  await page.getByRole('slider', pour(/^Terpinolene/)).fill('100')
  await page.getByRole('slider', pour(/^Myrcene/)).fill('40')
  await expect(page).toHaveURL(/\/mix\?mix=40-0-.*-100-/)
  await expect(name).not.toHaveText(/^(OG Kush|An empty bud)$/)
  const found = await name.textContent()
  await page.reload()
  await expect(name).toHaveText(found!)
  await expect(page.getByRole('slider', pour(/^Terpinolene/))).toHaveValue('100')
  await page.getByRole('button', { name: 'Empty it' }).click()
  await expect(name).toHaveText('An empty bud')
})

test('a mystery is solved by copying its bar', async ({ page }) => {
  await page.goto('/mix?from=gelato')
  const name = page.locator('[aria-live=polite]')
  await expect(name).toHaveText('Gelato')
  await page.getByRole('button', { name: 'Mystery strain' }).click()
  await expect(name).toHaveText(/^\d+% match$/)
  await expect(name.getByRole('link')).toHaveCount(0)
  const parts = await page.getByRole('img', { name: /^Mystery strain:/ }).evaluate((bar) => [...bar.children].map((part) => parseFloat((part as HTMLElement).style.width)))
  const top = Math.max(...parts)
  const sliders = page.getByRole('slider')
  for (const [i, part] of parts.entries()) await sliders.nth(i).fill(String(Math.round((part / top) * 100)))
  await expect(page.getByText(/^Solved in \d+ moves\. It was$/)).toBeVisible()
  await expect(name.getByRole('link')).toBeVisible()
  await page.getByRole('button', { name: 'Mix freely' }).click()
  await expect(name).toHaveText('Gelato')
})

test('the sliders work with the keyboard alone', async ({ page }) => {
  await page.goto('/mix')
  const slider = page.getByRole('slider', pour(/^Myrcene/))
  // It waits for the scripts, and a slider that waits cannot be focused.
  await expect(slider).toBeEnabled()
  await slider.focus()
  await page.keyboard.press('Home')
  await expect(slider).toHaveAttribute('aria-valuetext', '0% of the mix')
})

test('a strain with enough measurements opens in the mixer', async ({ page }) => {
  await page.goto('/strains/jack-herer')
  await page.getByRole('link', { name: 'Open Jack Herer in the bud mixer' }).click()
  // The mixer brings its 3D code along, which takes longer on a busy machine.
  await expect(page).toHaveURL(/\/mix\?from=jack-herer$/, { timeout: 15_000 })
  await expect(page.locator('[aria-live=polite]')).toHaveText('Jack Herer')
})
