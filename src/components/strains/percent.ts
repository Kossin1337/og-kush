import { percentText } from '@/lib/strainTerpenes'

/** For big numerals, where "under 1%" would not fit. */
export const shortPercent = (share: number): string => (share > 0 && share < 0.005 ? '<1%' : percentText(share))
