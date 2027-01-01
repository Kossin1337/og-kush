import type { FindingTag } from '@/lib/paperFilters'
import type { PaperResult } from '@/lib/paperResult'

/**
 * Shape, not colour, carries the meaning: triangle = safety, ring = no effect, half disc = mixed, disc = an effect,
 * square = measured or described. Drawn 1 wide around 0, 0, heavy enough to be read from far away in a chart.
 */
export const RESULT_SHAPE: Record<PaperResult, React.ReactNode> = {
  safety: <path d="M0-.44.45.36H-.45z" strokeLinejoin="round" strokeWidth="0.08" stroke="currentColor" />,
  null: <circle r="0.33" fill="none" stroke="currentColor" strokeWidth="0.17" />,
  mixed: (
    <>
      <circle r="0.355" fill="none" stroke="currentColor" strokeWidth="0.12" />
      <path d="M0-.41a.41.41 0 0 1 0 .82z" />
    </>
  ),
  effect: <circle r="0.415" />,
  measured: <rect x="-0.33" y="-0.33" width="0.66" height="0.66" rx="0.1" />,
}

/** The same sign for a result of low certainty: a pale seed in an outline. */
export const FAINT_SHAPE: Record<PaperResult, React.ReactNode> = {
  ...Object.fromEntries(Object.entries(RESULT_SHAPE).map(([result, shape]) => [result, <g key={result} opacity="0.5">{shape}</g>])),
  effect: (
    <>
      <circle r="0.415" fillOpacity="0.22" />
      <circle r="0.37" fill="none" stroke="currentColor" strokeWidth="0.07" strokeDasharray="0.16 0.11" />
    </>
  ),
} as Record<PaperResult, React.ReactNode>

interface Props {
  result?: PaperResult
  /** Older way to ask for a triangle or a ring. */
  tags?: FindingTag[]
  size?: number
  /** For results of low certainty. */
  faint?: boolean
}

export default function ResultMark({ result, tags = [], size = 16, faint = false }: Props) {
  const shown = result ?? (tags.includes('safety') ? 'safety' : tags.includes('null') ? 'null' : 'effect')
  return (
    <svg width={size} height={size} viewBox="-.5 -.5 1 1" aria-hidden="true" fill="currentColor">
      {(faint ? FAINT_SHAPE : RESULT_SHAPE)[shown]}
    </svg>
  )
}
