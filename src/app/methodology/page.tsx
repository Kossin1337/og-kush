import type { Metadata } from 'next'
import { EVIDENCE_LABEL, EVIDENCE_ORDER } from '@/lib/data'
import page from '@/styles/page.module.scss'

export const metadata: Metadata = {
  title: 'How we check facts',
  description: 'How this site grades medical evidence, strain chemistry and strain history.',
}

export default function MethodologyPage() {
  return (
    <>
      <header className={page.intro}>
        <h1>How we check facts</h1>
        <p>Every fact needs a source. When we cannot find one, we leave the space empty instead of guessing.</p>
      </header>
      <div className={page.body}>
        <h2>Medical evidence</h2>
        <p>Findings are labelled by study type. This is the order we use, from most to least useful for people:</p>
        <ol>
          {EVIDENCE_ORDER.map((level) => (
            <li key={level}>{EVIDENCE_LABEL[level]}</li>
          ))}
        </ol>
        <p>
          A systematic review is a careful way of collecting studies, not proof in people. Some of the reviews listed here
          cover mostly animal and cell work, so read the finding along with the label.
        </p>
        <p>
          Findings about a terpene belong to that terpene. They do not prove that a strain containing it has the same
          effect.
        </p>
        <h2>Strain chemistry</h2>
        <p>
          A strain name is not a guarantee of what is inside. We show amounts only when a source printed them, and only
          the order when that is all the source gave.
        </p>
        <h2>Strain history</h2>
        <p>
          Many family trees rest on breeders&rsquo; accounts. Each link is marked documented, widely reported or disputed,
          and competing versions are shown side by side.
        </p>
        <h2>Source status</h2>
        <p>
          Next to each source we say how closely it was checked. Many entries are currently marked as seen only in a search
          excerpt. Treat those as leads until they have been read in full.
        </p>
      </div>
    </>
  )
}
