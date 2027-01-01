import Link from 'next/link'

/** Both numbers stand in the paper's own entry, which a test checks. */
export const NAME_CHECK = { paper: 'smith-2022-phytochemical-diversity', names: '41', samples: '42,843' }

/** What a strain name tells you, in short. It stands between the cards, and the whole of it below them. */
export default function NameNote() {
  return (
    <>
      <h3>A name is not a recipe</h3>
      <div>
        <p>
          In <Link href={`/research/${NAME_CHECK.paper}`}>{NAME_CHECK.samples} lab samples</Link>, most of {NAME_CHECK.names}{' '}
          strain names were more consistent than chance, and some were not. Indica, sativa and hybrid do not predict which
          terpenes are inside.
        </p>
        <a href="#shop-labels">What a strain name tells you</a>
      </div>
    </>
  )
}
