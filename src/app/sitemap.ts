import type { MetadataRoute } from 'next'
import { guides } from '@/components/learn/guides'
import { papers, strains, terpenes } from '@/lib/data'
import { SITE_URL } from '@/lib/site'

const SECTIONS = ['', '/strains', '/strains/galaxy', '/compare', '/terpenes', '/history', '/history/map', '/history/family', '/history/text', '/research', '/learn', '/methodology']

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...SECTIONS,
    ...strains.map(({ id }) => `/strains/${id}`),
    ...terpenes.map(({ id }) => `/terpenes/${id}`),
    ...guides.map(({ slug }) => `/learn/${slug}`),
    ...papers.map(({ id }) => `/research/${id}`),
  ]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
