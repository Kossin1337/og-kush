import { terpeneColor } from '@/lib/terpeneColors'
import type { PaperResult } from '@/lib/paperResult'
import { fieldOf } from './ink'
import type { Finding } from './findings'

/** The people behind a finding. Every number stands in our entry of the paper, see tests/figures.test.ts. */
export interface Crowd {
  /** Null when the summary we could read does not say. */
  n: number | null
  /** Percent of them the finding is about, by terpene. They get another colour. */
  share?: Partial<Record<string, number>>
  /** The same as a count. */
  marked?: number
  /** Who they are, after the number: "men". */
  who?: string
  /** What sets the coloured ones apart: "reacted". */
  did?: string
  small?: boolean
}

/** By the first paper of a finding. */
export const CROWDS: Record<string, Crowd> = {
  'johnson-2023-myrcene-driving': { n: 10, who: 'men' },
  'spindle-2024-limonene-thc': { n: 20, marked: 12, who: 'adults', did: 'got this dose' },
  'miller-2013-limonene-breast': { n: 43, who: 'women' },
  'falk-filipsson-1993-limonene-inhalation': { n: null },
  'audrain-2014-oxidized-terpenes-allergy': { n: 4731, share: { limonene: 5, linalool: 5.9 }, who: 'skin patients', did: 'reacted' },
  'alizadeh-2022-bcp-food-addiction': { n: 52, who: 'women' },
  'shim-2019-bcp-hpylori': { n: 66 },
  'okey-2023-indica-sativa-effects': { n: 101, who: 'regular users' },
  'dold-2023-silexan-meta': { n: 1213, who: 'people in five trials' },
  'donelli-2019-lavender-meta': { n: 1682, who: 'people in pooled trials' },
  'hoferl-2006-linalool-stress': { n: 24, who: 'volunteers' },
  'henley-2007-gynecomastia': { n: 3, who: 'boys', small: true },
  'pinene-thc-2025-memory': { n: 19, who: 'adults' },
  'falk-1990-pinene-uptake': { n: null },
  'ikei-2016-pinene-hrv': { n: 13, who: 'students' },
  'ricci-2022-geraniol-ibs': { n: 56 },
  'hagvall-2018-oxidized-geraniol': { n: 1476, share: { geraniol: 8 }, who: 'skin patients', did: 'reacted' },
  'worth-2009-cineole-copd': { n: 242, who: 'people with COPD' },
  'wang-2017-borneol-analgesia': { n: 122, who: 'patients' },
  'chua-2013-terpene-stones': { n: 344, who: 'people in five trials' },
}

const numbers = new Intl.NumberFormat('en-GB')

export const markedIn = ({ n, marked, share }: Crowd, terpene: string): number =>
  marked ?? Math.round(((share?.[terpene] ?? 0) / 100) * (n ?? 0))

/** White people on dark ground, green ones on light ground. */
export const crowdTone = (terpene: string, result: PaperResult | 'none'): 'light' | 'dark' =>
  result === 'null' || result === 'safety' || result === 'none' || fieldOf(terpeneColor(terpene)).tone === 'light' ? 'light' : 'dark'

const caption = (crowd: Crowd, terpene: string): string => {
  const { n, who = 'people', marked, share, did } = crowd
  if (n === null) return 'The summary does not say how many people'
  const part = marked ? `${marked} ${did}` : share?.[terpene] ? `${share[terpene]}% ${did}` : ''
  return [`${numbers.format(n)} ${who}`, part].filter(Boolean).join(', ')
}

export interface Figure {
  /** Name of the file in public/figures, or null for the drawn molecule. */
  file: string | null
  /** What the picture counts, if it counts something. */
  caption: string
}

/** Who or what stands beside a finding. Animals are read from its text, so a mouse never stands in for a rat. */
export function figureFor(finding: Pick<Finding, 'subject' | 'text' | 'papers'>, terpene: string): Figure {
  const { subject, text, papers } = finding
  const first = papers[0]?.id ?? ''
  if (subject === 'people') {
    const crowd = CROWDS[first]
    return crowd ? { file: `people-${terpene}-${first}`, caption: caption(crowd, terpene) } : { file: null, caption: '' }
  }
  if (subject === 'animals') {
    const words = `${text} ${papers.map(({ plain, finding: full }) => `${plain} ${full}`).join(' ')}`
    const said = /\b(mice|mouse|rats?)\b/i.test(text) ? text : words
    const [mice, rats] = [/\b(mice|mouse)\b/i.test(said), /\brats?\b/i.test(said)]
    return { file: mice && rats ? 'mouse-rat' : rats ? 'rat' : 'mouse', caption: mice && rats ? 'Mice and rats' : rats ? 'Rats' : 'Mice' }
  }
  if (subject === 'reviews') return { file: 'papers', caption: 'A summary of other papers' }
  if (subject === 'cells') return { file: 'dish', caption: '' }
  return { file: null, caption: '' }
}
