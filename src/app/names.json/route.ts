import { lineage, strains, terpenes } from '@/lib/data'
import type { NamedPage } from '@/lib/closestPages'
import { TOPIC_PAGES, topicHref } from '@/lib/topicPages'

export const dynamic = 'force-static'

/** Every page with a name of its own. Only a wrong address asks for it, so no other page pays for it. */
export function GET() {
  const own = new Set(strains.map(({ id }) => id))
  const pages: NamedPage[] = [
    ...strains.map(({ id, name, aliases }): NamedPage => [`/strains/${id}`, name, ...aliases]),
    ...terpenes.map(({ id, name }): NamedPage => [`/terpenes/${id}`, name]),
    ...TOPIC_PAGES.map(({ slug, name }): NamedPage => [topicHref(slug), `Cannabis and ${name}`, name]),
    ...lineage.nodes.filter(({ id }) => !own.has(id)).map(({ id, name }): NamedPage => [`/history/map?strain=${id}`, name]),
  ]
  return Response.json(pages)
}
