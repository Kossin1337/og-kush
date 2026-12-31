import type { CSSProperties } from 'react'
import { terpeneColor } from '@/lib/terpeneColors'
import { fieldOf } from './ink'

/** Props for an element that uses the `lit` mixin. */
export function litProps(terpeneId: string): { style: CSSProperties; 'data-tone': 'dark' | 'light' } {
  const { background, ink, tone } = fieldOf(terpeneColor(terpeneId))
  return { style: { '--field': background, '--ink': ink } as CSSProperties, 'data-tone': tone }
}
