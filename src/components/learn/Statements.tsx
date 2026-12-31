import Cite from './Cite'
import { isSourced } from './guides'
import type { Statement } from './types'

export function StatementText({ item }: { item: Statement }) {
  if (!isSourced(item)) return item.note
  return (
    <>
      {item.text} <Cite ids={item.cites} />
    </>
  )
}

/** One paragraph per statement, so it is always clear which paper supports which sentence. */
export default function Statements({ items }: { items: Statement[] }) {
  return items.map((item, index) => (
    <p key={index}>
      <StatementText item={item} />
    </p>
  ))
}
