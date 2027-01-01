import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { bloomSrc } from '@/components/history/Bloom'
import { bloomRadius, seedAt } from '@/components/research/bloom'
import { guides } from '@/components/learn/guides'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { moleculeFor } from '@/lib/molecules'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './Questions.module.scss'

const bloom = (id: string) => (
  // eslint-disable-next-line @next/next/no-img-element -- sized by Next's image route
  <img key={id} src={bloomSrc(id, 256)} alt="" width={440} height={440} loading="lazy" />
)

/** Marks packed like the seeds of a flower head. */
function Seeds({ count, children }: { count: number; children: (index: number) => ReactNode }) {
  const radius = bloomRadius(count)
  return (
    <svg viewBox={`${-radius} ${-radius} ${radius * 2} ${radius * 2}`} fill="currentColor" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <g key={index} transform={`translate(${seedAt(index).join(' ')})`}>
          {children(index)}
        </g>
      ))}
    </svg>
  )
}

const molecule = moleculeFor('limonene')
/** A small picture that stands in the sentence like a word. Each takes the place of the subject of its question. */
const PICTURE: Record<string, ReactNode> = {
  'entourage-effect': (
    <svg viewBox="0 0 30 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill={terpeneColor('limonene')} />
      <circle cx="20" cy="10" r="9" fill={terpeneColor('linalool')} opacity="0.86" />
    </svg>
  ),
  'indica-versus-sativa': <>{['jack-herer', 'gelato'].map(bloom)}</>,
  'what-are-terpenes': molecule && <MoleculeSketch molecule={molecule} />,
  'read-a-terpene-profile': (
    <svg viewBox="0 0 30 20" aria-hidden="true">
      {['myrcene', 'limonene', 'beta-caryophyllene', 'linalool'].map((id, index) => (
        <rect key={id} x={index * 7.6} y={[1, 6, 9, 14][index]} width="6.4" height={[19, 14, 11, 6][index]} rx="2.4" fill={terpeneColor(id)} />
      ))}
    </svg>
  ),
  'how-solid-is-a-study': <Seeds count={18}>{(index) => <circle r="0.36" fill={index % 5 ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="0.16" />}</Seeds>,
  'safety-signals': (
    <svg viewBox="0 0 22 20" aria-hidden="true">
      <path d="M11 2.500 20 17.500H2z" fill="#d9541e" stroke="#d9541e" strokeLinejoin="round" strokeWidth="3" />
    </svg>
  ),
}

/** Every guide as one long breath of questions. Each question is a link. */
export default function Questions() {
  return (
    <section className={styles.questions} aria-labelledby="questions-title">
      <h2 id="questions-title">People ask</h2>
      <ul>
        {guides.map(({ slug, question }) => {
          // The picture goes after the first few words, never at the start of a line on its own.
          const words = question.split(' ')
          const at = Math.min(3, words.length - 2)
          return (
            <Fragment key={slug}>
              <li>
                <Link href={`/learn/${slug}`}>
                  {words.slice(0, at - 1).join(' ')}{' '}
                  <span className={styles.pair}>
                    {words[at - 1]} <i>{PICTURE[slug]}</i>
                  </span>{' '}
                  {words.slice(at).join(' ')}
                </Link>
              </li>{' '}
            </Fragment>
          )
        })}
      </ul>
    </section>
  )
}
