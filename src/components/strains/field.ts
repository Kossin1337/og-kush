import { terpeneColor } from '@/lib/terpeneColors'
import { fieldOf } from '../terpenes/ink'

/** A terpene's colour as a surface for running text, ready to use as a style. */
export function terpeneField(id: string): { background: string; color: string } {
  const { background, ink } = fieldOf(terpeneColor(id))
  return { background, color: ink }
}
