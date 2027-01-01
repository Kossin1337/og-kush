import type { WordBox } from '@/lib/galaxy'
import atlas from './atlas.json'

/** Size of every name in the space, without the border of its distance field, in multiples of the type size. */
export const WORD_BOXES: Record<string, WordBox> = Object.fromEntries(
  Object.entries(atlas.words.rects).map(([id, { rect }]) => [
    id,
    {
      width: (rect[2]! - 2 * atlas.words.reach) / atlas.words.size,
      height: (rect[3]! - 2 * atlas.words.reach) / atlas.words.size,
    },
  ]),
)
