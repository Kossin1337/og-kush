import { expect, test } from '@playwright/test'

/** Every page in the sitemap opens, and every link and #anchor on them leads somewhere. */
test('no broken links inside the site', async ({ request, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop', 'The HTML is the same on every screen.')
  test.setTimeout(90_000)

  const sitemap = await (await request.get('/sitemap.xml')).text()
  const start = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url!).pathname)
  expect(start.length).toBeGreaterThan(200)

  const pages = new Map<string, Set<string>>()
  const wanted = new Map<string, string>()
  const broken: string[] = []
  const seen = new Set(start)
  const queue = [...seen]

  const visit = async (path: string) => {
    const response = await request.get(path)
    if (!response.ok()) return void broken.push(`${path} answers ${response.status()} (${wanted.get(path) ?? 'sitemap'})`)
    if (!response.headers()['content-type']?.includes('text/html')) return
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
    pages.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id!)))
    for (const [, raw] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
      const url = new URL(raw!.replaceAll('&amp;', '&'), new URL(path, baseURL))
      if (url.origin !== new URL(baseURL!).origin) continue
      const target = url.pathname + url.search
      if (url.hash) wanted.set(`${target}${url.hash}`, path)
      // Filter links differ only in the query, so one page stands for all of them.
      if (seen.has(target) || (url.search && !url.pathname.startsWith('/compare') && seen.has(url.pathname))) continue
      if (url.pathname === '/compare' && url.search && [...seen].filter((s) => s.startsWith('/compare?')).length > 25) continue
      seen.add(target)
      wanted.set(target, path)
      queue.push(target)
    }
  }
  while (queue.length > 0) await Promise.all(queue.splice(0, 8).map(visit))

  for (const [target, from] of wanted) {
    const [path, anchor] = target.split('#')
    if (!anchor) continue
    const ids = pages.get(path!) ?? pages.get(path!.split('?')[0]!)
    if (ids && !ids.has(decodeURIComponent(anchor))) broken.push(`${target} has no such section (${from})`)
  }
  expect(broken).toEqual([])
})
