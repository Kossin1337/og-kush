import type { MetadataRoute } from 'next'
import { guides } from '@/components/learn/guides'
import { papers, strains, terpenes } from '@/lib/data'
import { lawPlaces } from '@/lib/lawData'
import { lawHref } from '@/lib/laws'
import { SITE_URL } from '@/lib/site'
import { topicHref, TOPIC_PAGES } from '@/lib/topicPages'

const SECTIONS = ['', '/strains', '/strains/galaxy', '/strains/yours', '/compare', '/mix', '/terpenes', '/history', '/history/map', '/history/family', '/history/text', '/laws', '/chemistry', '/research', '/learn', '/methodology']

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...SECTIONS,
    ...strains.map(({ id }) => `/strains/${id}`),
    ...terpenes.map(({ id }) => `/terpenes/${id}`),
    ...guides.map(({ slug }) => `/learn/${slug}`),
    ...TOPIC_PAGES.map(({ slug }) => topicHref(slug)),
    ...lawPlaces.map(({ id }) => lawHref(id)),
    ...papers.map(({ id }) => `/research/${id}`),
  ]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
