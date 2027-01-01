/** Cannabis laws. What each status means is written down in docs/research/LAWS.md. Pure, and safe for client code. */
export type LawStatus = 'legal' | 'tolerated' | 'decriminalised' | 'fine' | 'jail' | 'severe' | 'unknown'
export type MedicalStatus = 'legal' | 'limited' | 'illegal' | 'unknown'

export interface LawSource {
  title: string
  url: string
  verification: 'full-text' | 'search-snippet'
  says: string
}

export interface LawPlace {
  id: string
  name: string
  region: string
  status: LawStatus
  medical: MedicalStatus
  since: number | null
  summary: string
  limit: string | null
  fine: string | null
  jail: string | null
  /** Most months for the smallest amount for yourself. 999 is for life. */
  jailMonths: number | null
  supply: string | null
  /** Whether the law allows it for drug crimes that include cannabis. Null: we could not find out. */
  deathPenalty: boolean | null
  grow: string | null
  medicalNote: string | null
  notes: string[]
  law: string | null
  official: { title: string; url: string; what: 'law' | 'ministry' | 'portal' } | null
  sources: LawSource[]
  confidence: 'high' | 'medium' | 'low'
}

/** What the map needs of every place before one is opened. */
export type SlimPlace = Pick<LawPlace, 'id' | 'name' | 'status' | 'medical' | 'since' | 'summary'>
export const slimPlace = ({ id, name, status, medical, since, summary }: LawPlace): SlimPlace => ({ id, name, status, medical, since, summary })

interface Look {
  label: string
  /** Where there is little room. */
  short?: string
  /** What it means, in one sentence. */
  means: string
  color: string
  /** Text on the colour. */
  ink: string
}

const DARK = '#06301a'
export const STATUS: Record<LawStatus, Look> = {
  legal: { label: 'Legal', means: 'Adults may have it. Limits on amount, age and place apply.', color: '#3ddc4a', ink: DARK },
  tolerated: { label: 'Tolerated', means: 'Forbidden on paper, but a policy or a court ruling lets adults have a little or use it in private.', color: '#b9ea3c', ink: DARK },
  decriminalised: { label: 'Decriminalised', means: 'Forbidden, but a small amount is no crime: a fine, a warning or nothing, never prison.', color: '#ffdd33', ink: '#3a2c00' },
  fine: { label: 'Illegal, milder for a little', short: 'Illegal, milder', means: 'A crime, but the law has a milder way for a small amount, such as a fine, treatment or a dropped case.', color: '#ff9a2b', ink: '#3b1a00' },
  jail: { label: 'Illegal, prison', means: 'A crime with prison, and we found no milder way in the law.', color: '#f2492f', ink: '#350500' },
  severe: { label: 'Illegal, death penalty in the law', short: 'Death penalty in law', means: 'A crime, and for some drug offences that include cannabis the law allows the death penalty. What a small amount can bring stands with each country.', color: '#a566f5', ink: '#1d0440' },
  unknown: { label: 'Not clear', means: 'Our sources are missing or contradict each other.', color: '#8fa0b3', ink: '#101c28' },
}
export const STATUSES = Object.keys(STATUS) as LawStatus[]

export const MEDICAL: Record<MedicalStatus, Look> = {
  legal: { label: 'Legal for patients', means: 'Patients can get cannabis as a medicine.', color: '#3ddc4a', ink: DARK },
  limited: { label: 'Very limited', means: 'Only for a few conditions, only some products, or allowed but hardly available.', color: '#ffdd33', ink: '#3a2c00' },
  illegal: { label: 'Not allowed', means: 'No legal way for patients that we found.', color: '#f2492f', ink: '#350500' },
  unknown: STATUS.unknown,
}
export const MEDICALS = Object.keys(MEDICAL) as MedicalStatus[]

export const isState = (id: string) => id.startsWith('us-')
export const lawHref = (id: string) => `/laws/${id}`

/** "3 years", "18 months", "45 days". */
export function prisonTime(months: number): string {
  if (months >= 999) return 'for life'
  if (months === 0) return 'no prison'
  if (months < 1) return `${Math.round(months * 30)} days`
  if (months % 12 === 0) return months === 12 ? '1 year' : `${months / 12} years`
  return months === 1 ? '1 month' : `${months} months`
}

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

/** Short forms people type. Names in other languages come from public/laws/names.json. */
export const ALSO: Record<string, string[]> = {
  us: ['usa', 'america', 'united states of america'], gb: ['uk', 'england', 'scotland', 'wales', 'northern ireland', 'great britain'], nl: ['holland', 'amsterdam'],
  ae: ['uae', 'dubai', 'abu dhabi'], cz: ['czech republic', 'prague'], kr: ['korea', 'seoul'], cn: ['prc'], mm: ['burma'], 'us-dc': ['washington dc', 'dc'],
  'us-ca': ['kalifornien', 'kalifornia', 'californie', 'los angeles', 'san francisco'], 'us-fl': ['floryda', 'miami'], 'us-ny': ['nowy jork', 'nueva york'], 'us-nv': ['las vegas'], 'us-il': ['chicago'],
  es: ['ibiza', 'mallorca', 'canary islands', 'barcelona'], id: ['bali'], th: ['bangkok', 'phuket'], de: ['berlin'], tr: ['turkiye'], sz: ['swaziland'], cv: ['cabo verde'], ci: ['cote d ivoire'],
}

/** The places that fit what was typed, best first. */
export function findPlaces<T extends { id: string; name: string }>(places: T[], query: string, spoken: Record<string, string[]> = {}): T[] {
  const wanted = plain(query)
  if (!wanted) return []
  const score = (name: string, own: boolean) => {
    const text = plain(name)
    if (text === wanted) return own ? 0 : 1
    if (text.startsWith(wanted)) return own ? 2 : 3
    if (own && text.split(' ').some((word) => word.startsWith(wanted))) return 4
    // Inside a word only for the name itself, or "bali" would also find a place whose Arabic name has it.
    return own && wanted.length > 3 && text.includes(wanted) ? 5 : 9
  }
  return places
    .map((place) => ({ place, rank: Math.min(score(place.name, true), ...[...(ALSO[place.id] ?? []), ...(spoken[place.id] ?? [])].map((name) => score(name, false))) }))
    .filter(({ rank }) => rank < 9)
    .sort((a, b) => a.rank - b.rank || Number(isState(a.place.id)) - Number(isState(b.place.id)) || a.place.name.localeCompare(b.place.name))
    .map(({ place }) => place)
}

/** Where cannabis is legal for adults today, by the year it became so. */
export const legalSince = <T extends Pick<LawPlace, 'status' | 'since'>>(places: T[]): { year: number; places: T[] }[] => {
  const years = new Map<number, T[]>()
  for (const place of places) if (place.status === 'legal' && place.since) years.set(place.since, [...(years.get(place.since) ?? []), place])
  return [...years].sort(([a], [b]) => a - b).map(([year, list]) => ({ year, places: list }))
}
