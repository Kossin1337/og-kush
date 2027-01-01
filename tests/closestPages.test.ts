import { describe, expect, it } from 'vitest'
import { GET } from '@/app/names.json/route'
import { closestPages, type NamedPage } from '@/lib/closestPages'

const pages: NamedPage[] = await GET().json()
const first = (path: string) => closestPages(pages, path)[0]?.href

describe('a wrong address', () => {
  it.each([
    ['/strains/og-kushh', '/strains/og-kush'],
    ['/strains/sour-deisel', '/strains/sour-diesel'],
    ['/strains/Blue%20Dream', '/strains/blue-dream'],
    ['/strains/girl-scout', '/strains/girl-scout-cookies'],
    ['/strains/gsc', '/strains/girl-scout-cookies'],
    ['/og-kush', '/strains/og-kush'],
    ['/strains/limonene', '/terpenes/limonene'],
    ['/terpenes/limonen', '/terpenes/limonene'],
    ['/terpenes/caryophyllene', '/terpenes/beta-caryophyllene'],
    ['/research/about/slep', '/research/about/sleep'],
  ])('%s offers %s first', (path, href) => {
    expect(first(path)).toBe(href)
  })
  it('offers nothing when nothing is close', () => {
    for (const path of ['/strains/not-a-strain', '/strains/xqzvw', '/wp-admin', '/strains/%E0%A4%A', '/']) expect(closestPages(pages, path)).toEqual([])
  })
  it('never offers more than three', () => {
    expect(closestPages(pages, '/strains/kush').length).toBeLessThanOrEqual(3)
  })
})
