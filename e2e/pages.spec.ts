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
  '/mix',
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
  '/research/about/headache',
  '/research/about/gut',
  '/research/about/lungs',
  '/research/about/children-at-home',
  '/research/about/muscle-spasms',
  '/research/about/appetite',
  '/research/about/autism',
  '/research/about/ptsd',
  '/research/about/alcohol',
  '/research/about/glaucoma',
  '/research/about/dementia',
  '/research/about/fertility',
  '/research/about/surgery',
  '/research/about/movement',
  '/research/about/adhd',
  '/research/about/opioids',
  '/research/about/skin',
  '/research/about/vaping',
  '/research/about/diabetes',
  '/research/about/periods',
  '/research/about/older-people',
  '/research/about/liver',
  '/research/about/bipolar',
  '/research/about/mouth',
  '/research/about/pets',
  '/research/about/exercise',
  '/research/about/too-much',
  '/research/about/new-cannabinoids',
  '/research/about/cbn-cbg',
  '/research/about/kidneys',
  '/research/about/infections',
  '/research/about/brain',
  '/research/about/tolerance',
  '/research/about/tobacco',
  '/learn',
  '/learn/entourage-effect',
  '/strains/granddaddy-purple',
  '/terpenes/myrcene',
  '/history/text',
  '/methodology',
  '/chemistry',
  '/laws',
  '/laws?place=de',
  '/laws/sg',
  '/laws/us',
  '/laws/us-tx',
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

// A finding without its last words is another finding: "led to more cannabis use", without "disorder".
for (const route of ['/research', '/research?sort=found', '/research/about/heart', '/terpenes', '/terpenes/limonene']) {
  test(`${route} shows every finding in full and breaks no name`, async ({ page }) => {
    await page.goto(route)
    const wrong = await page.evaluate(() => {
      document.querySelectorAll('details').forEach((details) => details.setAttribute('open', ''))
      const seen = [...document.querySelectorAll<HTMLElement>('main p, main li, main span, main h2, main h3')].filter(
        (element) => element.textContent!.trim().length > 0 && element.offsetWidth > 2 && element.offsetHeight > 2,
      )
      const cut = seen
        .filter((element) => {
          const { overflowX, overflowY, webkitLineClamp } = getComputedStyle(element)
          const closed = element.scrollHeight > element.clientHeight + 2 || element.scrollWidth > element.clientWidth + 2
          return (webkitLineClamp !== 'none' && webkitLineClamp !== '') || ((overflowX === 'hidden' || overflowY === 'hidden') && closed)
        })
        .map((element) => `cut: ${element.textContent!.slice(0, 80)}`)
      const broken = [...document.querySelectorAll('main h1, main h2, main h3, main h4')].flatMap((heading) => {
        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
        const words: string[] = []
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const { 0: word, index } of node.textContent!.matchAll(/[\p{L}]+/gu)) {
            const range = document.createRange()
            range.setStart(node, index)
            range.setEnd(node, index + word.length)
            if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1) words.push(`broken: ${word}`)
          }
        }
        return words
      })
      return [...cut, ...broken]
    })
    expect(wrong).toEqual([])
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
  // A few at a time. Hundreds at once make the server drop connections, which says nothing about a page.
  const checkAll = async (list: string[]) => {
    const texts: string[] = []
    for (let at = 0; at < list.length; at += 40) texts.push(...(await Promise.all(list.slice(at, at + 40).map(check))))
    return texts
  }
  const html = await checkAll(paths)
  const internal = new Set(html.join('').match(/href="(\/[^"#?]*)/g)?.map((href) => href.slice(6)) ?? [])
  await checkAll([...internal].filter((path) => !path.startsWith('/_next')))
  expect(broken).toEqual([])
  expect(page.url()).toBe('about:blank')
})

test('an unknown strain gives a helpful 404', async ({ page }) => {
  const response = await page.goto('/strains/not-a-strain')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Browse all strains' })).toBeVisible()
})
