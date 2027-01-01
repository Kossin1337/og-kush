import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'

const ROUTES = [
  '/',
  '/strains',
  '/strains/og-kush',
  '/strains/northern-lights',
  '/strains/galaxy',
  '/strains/yours',
  '/strains/yours?name=Blue+lid&myrcene=0.52&limonene=0.31&beta-caryophyllene=0.28&linalool=0.11&humulene=0.09&alpha-pinene=0.04',
  '/compare',
  '/compare?a=og-kush&b=jack-herer',
  '/terpenes',
  '/terpenes/limonene',
  '/history',
  '/history?strain=gelato',
  '/history/map',
  '/history/map?strain=colombian-landrace',
  '/history/family',
  '/history/family?strain=gelato',
  '/research',
  '/research/spindle-2024-limonene-thc',
  '/research/about/sleep',
  '/research/about/driving',
  '/research/about/pregnancy',
  '/research/about/heart',
  '/learn',
  '/learn/entourage-effect',
  '/strains/granddaddy-purple',
  '/terpenes/myrcene',
  '/history/text',
  '/methodology',
]

for (const route of ROUTES) {
  test(`${route} is accessible and fits the screen`, async ({ page }) => {
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page).toHaveTitle(/OG Kush/)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0)

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([])
  })
}

test('every link in the sitemap works', async ({ request, page }) => {
  test.skip(test.info().project.name !== 'desktop', 'same HTML on every device')
  const xml = await (await request.get('/sitemap.xml')).text()
  const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url ?? '').pathname)
  expect(paths.length).toBeGreaterThan(100)

  const known = new Set<string>()
  const broken: string[] = []
  const check = async (path: string) => {
    if (known.has(path)) return ''
    known.add(path)
    const response = await request.get(path)
    if (response.status() !== 200) broken.push(`${response.status()} ${path}`)
    return response.text()
  }
  const html = await Promise.all(paths.map(check))
  const internal = new Set(html.join('').match(/href="(\/[^"#?]*)/g)?.map((href) => href.slice(6)) ?? [])
  await Promise.all([...internal].filter((path) => !path.startsWith('/_next')).map(check))
  expect(broken).toEqual([])
  expect(page.url()).toBe('about:blank')
})

test('an unknown strain gives a helpful 404', async ({ page }) => {
  const response = await page.goto('/strains/not-a-strain')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Browse all strains' })).toBeVisible()
})
