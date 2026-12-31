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

/** Changes of substance, taken from docs/research/06-validation.md. Newest first; nothing is removed. */
export const CORRECTIONS: Correction[] = [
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

/** The independent check behind the list above, as recorded in docs/research/06-validation.md. */
export const SECOND_CHECK = { date: '2026-12-31', papers: 45, corrected: 20 }
