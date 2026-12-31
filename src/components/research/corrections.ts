export interface Correction {
  /** ISO date of the check that led to the change. */
  date: string
  what: string
  before: string
  after: string
  /** Paper pages the correction belongs to. */
  paperIds?: string[]
  /** Any other page it changed. */
  link?: { href: string; label: string }
}

/** Changes of substance, taken from docs/research/06- to 08-*.md. Newest first; nothing is removed. */
export const CORRECTIONS: Correction[] = [
  {
    date: '2026-12-31',
    what: 'The leading terpene in five strains',
    before: 'Showed limonene, myrcene or beta-caryophyllene on top, because two terpenes were missing from our list.',
    after:
      'Selina-3,7(11)-diene leads Skywalker OG, Purple Punch and Northern Lights. Farnesene leads Gabriola and Tangerine Dream.',
    link: { href: '/strains?lead=selina-3-7-11-diene', label: 'Strains led by selina-3,7(11)-diene' },
  },
  {
    date: '2026-12-31',
    what: 'Cannabinoids and mental health',
    before: 'Left out a harm.',
    after: 'Adds more craving in people with cocaine use disorder, and no benefit found for OCD or anorexia.',
    paperIds: ['wilson-2026-mental-health'],
  },
  {
    date: '2026-12-31',
    what: 'THC and CBD capsules for chemotherapy nausea',
    before: 'Said “full control of nausea and vomiting”.',
    after: 'The trial measured no vomiting and no rescue medicine, and its two groups had different chemotherapy.',
    paperIds: ['grimison-2024-cinv'],
  },
  {
    date: '2026-12-31',
    what: 'Eucalyptol and COPD flare-ups',
    before: 'Gave flare-up rates we could not find in any source.',
    after: 'Now 28.2% versus 45.5% of patients had flare-ups.',
    paperIds: ['worth-2009-cineole-copd'],
  },
  {
    date: '2026-12-31',
    what: 'The parents of Bruce Banner',
    before: 'Said that Jason Holck disagreed with the listed parents.',
    after: 'Holck is the breeder and names a different parent, so the OG Kush link is now marked as disputed.',
    link: { href: '/history?strain=bruce-banner#atlas', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'Where the Chemdog seeds came from',
    before: 'Said that 13 seeds were in the bag bought at the 1991 show.',
    after: 'The most detailed accounts say they came in an ounce mailed later. Both versions are shown.',
    link: { href: '/history?strain=chemdog#atlas', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'Limonene and THC anxiety',
    before: 'Said that limonene lowered anxiety ratings, with no caveat.',
    after: 'Adds that 12 people got this dose and that a standard anxiety scale showed no significant change.',
    paperIds: ['spindle-2024-limonene-thc'],
  },
  {
    date: '2026-12-31',
    what: 'Beta-caryophyllene and food addiction',
    before: 'Said that the score “improved”.',
    after: 'Calls the result borderline.',
    paperIds: ['alizadeh-2022-bcp-food-addiction'],
  },
  {
    date: '2026-12-31',
    what: 'Myrcene and couch-lock',
    before: 'Said that a review found limited data for couch-lock.',
    after: 'The review only repeats the idea. It found two human studies, both of oils with under 25% myrcene.',
    paperIds: ['surendran-2021-myrcene-review'],
  },
  {
    date: '2026-12-31',
    what: 'The 2026 entourage effect review',
    before: 'Said that no eligible study had tested the effect in people.',
    after: 'Human trials were outside the scope of the review, so it says nothing about them.',
    paperIds: ['donzelli-2026-entourage-sr'],
  },
  {
    date: '2026-12-31',
    what: 'Terpenes heated as in dabbing',
    before: 'Said that linalool also gave benzene.',
    after: 'No benzene was detected from linalool.',
    paperIds: ['meehan-atrash-2017-dabbing'],
  },
  {
    date: '2026-12-31',
    what: 'Beta-caryophyllene oxide and THC-like effects',
    before: 'Said that neither the terpene nor its oxide had THC-like effects in mice.',
    after: 'Only the result for the oxide is reported in the abstract.',
    paperIds: ['wiley-2024-minor-cannabinoids-terpenes'],
  },
  {
    date: '2026-12-31',
    what: 'Durban Poison as a parent of Girl Scout Cookies',
    before: 'Listed as widely reported.',
    after: 'Marked as disputed. The breeder Sherbinski told Leafly that “Durb” was not Durban Poison.',
    link: { href: '/history?strain=girl-scout-cookies', label: 'Family tree' },
  },
]

/** Both rounds of the independent check, as recorded in docs/research/06-validation.md. */
export const SECOND_CHECK = { date: '2026-12-31', papers: 120, corrected: 52 }
