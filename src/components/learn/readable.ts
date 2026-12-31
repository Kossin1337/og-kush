import { strains, terpeneName } from '@/lib/data'
import { terpeneColor } from '@/lib/terpeneColors'
import type { ReadableProfile } from './figures/ProfileReader'
import { profileBlanks, profileSpread } from './profileSpread'

export const PROFILE_STUDY = 'fischedick-2017'

/** Profiles from one study with a spread for every value. The strain whose samples differed most comes first. */
export function readableProfiles(): ReadableProfile[] {
  const profiles = strains.flatMap((strain): ReadableProfile[] => {
    const { terpeneProfile } = strain
    if (!terpeneProfile?.n || !terpeneProfile.sourceIds.includes(PROFILE_STUDY)) return []
    const spread = profileSpread(strain)
    if (!spread) return []
    const { tooLow, notDetected } = profileBlanks(strain)
    return [
      {
        id: strain.id,
        name: strain.name,
        n: terpeneProfile.n,
        rows: spread.map((row) => ({ ...row, name: terpeneName(row.id), color: terpeneColor(row.id) })),
        tooLow: tooLow.map(terpeneName),
        notDetected: notDetected.map(terpeneName),
      },
    ]
  })
  const relative = ({ rows }: ReadableProfile) =>
    Math.max(...rows.filter(({ mean }) => mean >= 1).map(({ mean, sd }) => sd / mean))
  return profiles.sort((a, b) => relative(b) - relative(a))
}
