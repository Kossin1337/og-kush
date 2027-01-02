import { guides } from '@/components/learn/guides'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { lawPlaces } from '@/lib/lawData'
import { ALSO, isState, lawHref, STATUS } from '@/lib/laws'
import { smellHref } from '@/lib/smells'
import { TOPIC_PAGES, topicHref } from '@/lib/topicPages'
import type { SearchEntry } from '@/lib/siteSearch'

export const dynamic = 'force-static'

const PAGES: SearchEntry[] = [
  { kind: 'Page', title: 'Compare strains', href: '/compare', keywords: 'versus side by side' },
  { kind: 'Page', title: 'Strain galaxy', href: '/strains/galaxy', keywords: 'similar alike closest 3d space' },
  { kind: 'Page', title: 'Mix a bud', href: '/mix', keywords: 'mixer toy game play puzzle mystery guess 3d nug nugget sliders make build own' },
  { kind: 'Page', title: 'Your jar', href: '/strains/yours', keywords: 'label lab report own bloom make build calculator percent coa' },
  { kind: 'Page', title: 'Strain history', href: '/history', keywords: 'timeline eras story origins landraces' },
  { kind: 'Page', title: 'Strain map', href: '/history/map', keywords: 'world origins places landraces history' },
  { kind: 'Page', title: 'Family tree', href: '/history/family', keywords: 'genealogy lineage parents offspring crosses related history' },
  { kind: 'Page', title: 'Where is cannabis legal?', href: '/laws', keywords: 'law laws legal illegal legality map world countries fine jail prison police allowed decriminalised decriminalized travel' },
  { kind: 'Page', title: 'How the plant builds terpenes, THC and CBD', href: '/chemistry', keywords: 'chemistry molecule molecules biosynthesis enzyme synthase cbga thca decarboxylation 3d atoms compounds' },
  { kind: 'Page', title: 'Guides', href: '/learn', keywords: 'learn entourage effect indica sativa safety basics' },
  { kind: 'Page', title: 'How we check facts', href: '/methodology', keywords: 'methodology sources evidence corrections' },
]

const smells = Map.groupBy(strains.flatMap(({ aromas = [] }) => aromas), (smell) => smell)
const smellPages: SearchEntry[] = [...smells].map(([smell, { length }]) => ({
  kind: 'Page',
  title: `${length} ${length === 1 ? 'strain' : 'strains'} described as ${smell}`,
  href: smellHref(smell),
  keywords: 'smell aroma',
}))

/** Loaded the first time someone opens search, so ordinary page views do not pay for it. */
export function GET() {
  const strainIds = new Set(strains.map(({ id }) => id))
  const popular = new Set(
    [...strains].sort((a, b) => (b.terpeneProfile?.n ?? 0) - (a.terpeneProfile?.n ?? 0)).slice(0, 5).map(({ id }) => id),
  )
  const entries: SearchEntry[] = [
    ...strains.map((s) => ({ kind: 'Strain' as const, title: s.name, href: `/strains/${s.id}`, aliases: s.aliases, keywords: '', ...(popular.has(s.id) && { popular: true as const }) })),
    ...terpenes.map((t) => ({ kind: 'Terpene' as const, title: t.name, href: `/terpenes/${t.id}`, keywords: [...t.aroma, ...t.alsoFoundIn].join(' ') })),
    ...PAGES,
    ...smellPages,
    ...TOPIC_PAGES.map(({ slug, name }) => ({ kind: 'Page' as const, title: `Cannabis and ${name}`, href: topicHref(slug), keywords: 'what do we know research studies' })),
    ...lawPlaces.map(({ id, name, status }) => ({ kind: 'Law' as const, title: name, aliases: ALSO[id], href: lawHref(id), law: status, keywords: `law legal illegal legality possession fine jail prison allowed weed cannabis ${isState(id) ? 'us state' : 'country'} ${STATUS[status].label}` })),
    ...guides.map((g) => ({ kind: 'Page' as const, title: g.title, href: `/learn/${g.slug}`, keywords: `guide ${g.question}` })),
    ...lineage.nodes
      .filter(({ id }) => !strainIds.has(id))
      .map((n) => ({
        kind: 'History' as const,
        title: n.name,
        href: `/history/map?strain=${n.id}`,
        keywords: [n.origin?.place, n.origin?.country, n.breeder].filter(Boolean).join(' '),
      })),
    ...papers.map((p) => ({
      kind: 'Paper' as const,
      title: p.title,
      href: `/research/${p.id}`,
      keywords: [p.authors, p.journal, p.year, p.terpenes, p.topics, p.finding, p.limitations, p.interests].flat().filter(Boolean).join(' '),
    })),
  ]
  return Response.json(entries)
}
