import type { MetadataRoute } from 'next'
import { guides } from '@/components/learn/guides'
import { papers, strains, terpenes } from '@/lib/data'
import { SITE_URL } from '@/lib/site'
import { topicHref, TOPIC_PAGES } from '@/lib/topicPages'

const SECTIONS = ['', '/strains', '/strains/galaxy', '/strains/yours', '/compare', '/terpenes', '/history', '/history/map', '/history/family', '/history/text', '/research', '/learn', '/methodology']

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...SECTIONS,
    ...strains.map(({ id }) => `/strains/${id}`),
    ...terpenes.map(({ id }) => `/terpenes/${id}`),
    ...guides.map(({ slug }) => `/learn/${slug}`),
    ...TOPIC_PAGES.map(({ slug }) => topicHref(slug)),
    ...papers.map(({ id }) => `/research/${id}`),
  ]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
