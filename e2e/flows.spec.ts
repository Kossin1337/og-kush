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

test('site search finds a strain by alias or loose spelling, by keyboard alone', async ({ page }) => {
  await page.goto('/methodology')
  await page.keyboard.press('/')
  const box = page.getByRole('combobox')
  await expect(box).toBeFocused()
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

test('the hero search opens the matching strain', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Find a strain').fill('sour d')
  await page.getByLabel('Find a strain').press('Enter')
  await expect(page).toHaveURL(/\/strains\/sour-diesel$/)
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
