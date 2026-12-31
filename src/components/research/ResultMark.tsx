import type { FindingTag } from '@/lib/paperFilters'

/** Shape, not colour, carries the meaning: ring = no effect, triangle = safety, disc = anything else. */
export default function ResultMark({ tags, size = 16 }: { tags: FindingTag[]; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      {tags.includes('safety') ? (
        <path d="M8 1.200 15.400 14.500H.6z" />
      ) : tags.includes('null') ? (
        <circle cx="8" cy="8" r="5.700" fill="none" stroke="currentColor" strokeWidth="2.600" />
      ) : (
        <circle cx="8" cy="8" r="7" />
      )}
    </svg>
  )
}
