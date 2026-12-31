import Link from 'next/link'
import { papers } from '@/lib/data'

const SHOWN = ['smith-2022-phytochemical-diversity', 'watts-2021-labels-genetics']

/** Why "indica", "sativa" and "hybrid" are shown as shop labels. Wording comes from the paper library. */
export default function LabelNote() {
  const cited = SHOWN.flatMap((id) => papers.find((paper) => paper.id === id) ?? [])
  return (
    <div>
      <p>Indica, sativa and hybrid are shop labels. They do not predict which terpenes are inside.</p>
      <ul>
        {cited.map(({ id, title, finding, year }) => (
          <li key={id}>
            {finding}{' '}
            <Link href={`/research/${id}`}>
              {title}
              {year ? `, ${year}` : ''}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
