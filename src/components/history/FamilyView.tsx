'use client'

import { LayoutGroup, motion } from 'framer-motion'
import Link from 'next/link'
import { useRef, useState, type CSSProperties } from 'react'
import { ancestorDistances, descendantDistances, shortName } from '@/lib/genealogy'
import { childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import Bloom from './Bloom'
import Checked from './Checked'
import { CONFIDENCE_LABEL } from './confidence'
import styles from './FamilyView.module.scss'
import type { SlimEdge, SlimLineage, SlimNode, StrainDetail } from './slim'
import Sources from './Sources'
import { strainHref } from './strainHref'
import { plainClick, showSection } from './useStrain'
import { useStill } from './useStill'

interface Props {
  lineage: SlimLineage
  selected: SlimNode
  detail: StrainDetail | 'loading' | 'failed'
  /** Ids of the strains walked through to get here, oldest first. */
  trail: string[]
  onSelect: (id: string) => void
}

type SlimRelative = Relative<SlimNode, SlimEdge>

const MOVE = { type: 'spring', bounce: 0.16, duration: 0.85 } as const

/** One strain, large, between its parents and its offspring. Picking a relative flies its bloom to the middle. */
export default function FamilyView({ lineage, selected, detail, trail, onSelect }: Props) {
  const still = useStill()
  const view = useRef<HTMLDivElement>(null)
  const parents = parentsOf(lineage, selected.id)
  const children = childrenOf(lineage, selected.id)
  const ancestors = ancestorDistances(lineage, selected.id).size
  const descendants = descendantDistances(lineage, selected.id).size
  const name = shortName(selected.name)

  const pick = (id: string) => {
    onSelect(id)
    // Picked from far down the offspring: bring the middle back into view.
    if (view.current && view.current.getBoundingClientRect().top < -80) showSection('family-view')
  }

  const came = trail.at(-1)
  const steps = trail.flatMap((id) => lineage.nodes.find((node) => node.id === id) ?? [])
  /** What the share button did, and for which strain: a new strain starts afresh. */
  const [shared, setShared] = useState<{ id: string; said: string } | null>(null)
  const share = async () => {
    const url = window.location.origin + strainHref(selected.id, 'family')
    if (navigator.share) {
      try {
        return await navigator.share({ title: `${name} family tree`, url })
      } catch (error) {
        // Closed by the visitor. Anything else means that this browser cannot share, so copy instead.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setShared({ id: selected.id, said: 'Link copied' })
    } catch {
      setShared({ id: selected.id, said: 'Copy the address of this page' })
    }
  }

  const list = (items: SlimRelative[], className?: string) => (
    <ul className={className} style={{ '--count': items.length } as CSSProperties}>
      {items.map(({ node, edge }, i) => (
        <li key={node.id} data-new={node.id === came ? undefined : ''} data-faint={edge.check === 'excerpt' || undefined}>
          <a
            href={strainHref(node.id, 'family')}
            onClick={(event) => {
              if (!plainClick(event)) return
              event.preventDefault()
              pick(node.id)
            }}
          >
            <motion.span className={styles.bloom} layoutId={still ? undefined : `family-${node.id}`} transition={MOVE}>
              {/* A new key for each family, so its blooms open again; the one the visitor came from flies instead. */}
              <span key={selected.id} className={styles.open} style={{ '--i': i } as CSSProperties}>
                <Bloom strain={node} />
              </span>
            </motion.span>
            <strong>{shortName(node.name)}</strong>
            <small>{CONFIDENCE_LABEL[edge.confidence]}</small>
            <Checked check={edge.check} exceptions />
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <LayoutGroup id="family">
      <div className={styles.view} id="family-view" ref={view}>
        <nav className={styles.trail} aria-label="Strains you came through">
          {steps.length > 0 && (
            <ol>
              {steps.map((node) => (
                <li key={node.id}>
                  <a
                    href={strainHref(node.id, 'family')}
                    onClick={(event) => {
                      if (!plainClick(event)) return
                      event.preventDefault()
                      pick(node.id)
                    }}
                  >
                    <Bloom strain={node} width={64} />
                    {shortName(node.name)}
                  </a>
                </li>
              ))}
              <li aria-current="true">{name}</li>
            </ol>
          )}
        </nav>
        <div className={styles.parents} data-many={parents.length > 3 || undefined}>
          {parents.length > 0 ? (
            <>
              <h3>{parents.length === 1 ? 'One recorded parent' : `${parents.length} recorded parents`}</h3>
              {list(parents, styles.row)}
              <svg key={selected.id} className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ '--count': parents.length } as CSSProperties} aria-hidden="true">
                {parents.map(({ node, edge }, i) => {
                  const x = ((i + 0.5) / parents.length) * 100
                  return <path key={node.id} d={`M${x} 0C${x} 60 50 40 50 100`} data-confidence={edge.confidence} data-faint={edge.check === 'excerpt' || undefined} />
                })}
              </svg>
            </>
          ) : (
            <p className={styles.none}>{selected.kind === 'landrace' ? 'A landrace, so nobody wrote down its parents.' : 'We found no good source for its parents.'}</p>
          )}
        </div>

        <div className={styles.self}>
          <dl>
            <dt>Place</dt>
            <dd>{[selected.place?.replace(/\s*\([^)]*\)/g, ''), selected.country].filter(Boolean).join(', ') || 'Unknown'}</dd>
            <dt>Date</dt>
            <dd>{selected.era ?? 'Unknown'}</dd>
            <dt>Origin story</dt>
            <dd>
              {CONFIDENCE_LABEL[selected.confidence]}{' '}
              {typeof detail !== 'string' && <Checked sources={detail.sources} />}
            </dd>
          </dl>
          <motion.div key={selected.id} className={styles.big} layoutId={still ? undefined : `family-${selected.id}`} transition={MOVE}>
            <Bloom strain={selected} width="full" />
          </motion.div>
          <div className={styles.reach}>
            <p>
              <b data-tone="up">{ancestors}</b> {ancestors === 1 ? 'ancestor' : 'ancestors'}
            </p>
            <p>
              <b data-tone="down">{descendants}</b> {descendants === 1 ? 'descendant' : 'descendants'}
            </p>
            {selected.lead && <Link href={`/strains/${selected.id}`}>Its terpenes</Link>}
            <button type="button" onClick={share}>
              <span aria-live="polite">{shared?.id === selected.id ? shared.said : 'Share this family'}</span>
            </button>
          </div>
          <p className={styles.name} aria-live="polite" style={{ '--letters': Math.max(8, name.length) } as CSSProperties}>
            {name}
          </p>
        </div>

        <div className={styles.children}>
          {children.length > 0 ? (
            <>
              <h3>{children.length === 1 ? 'One recorded offspring' : `${children.length} recorded offspring`}</h3>
              {list(children, styles.grid)}
            </>
          ) : (
            <p className={styles.none}>We know of no strain bred from it.</p>
          )}
        </div>

        {parents.length + children.length > 0 && (
          <details className={styles.sources}>
            <summary>Sources for each link</summary>
            {typeof detail === 'string' ? (
              <p>{detail === 'failed' ? 'The sources could not be loaded.' : 'Loading sources'}</p>
            ) : (
              <ul>
                {[...parents, ...children].map(({ node, edge }) => (
                  <li key={node.id}>
                    <h4>
                      {shortName(edge.parent === node.id ? node.name : selected.name)} to {shortName(edge.parent === node.id ? selected.name : node.name)}
                    </h4>
                    <p>{CONFIDENCE_LABEL[edge.confidence]}</p>
                    <Sources sources={detail.links[node.id] ?? []} />
                  </li>
                ))}
              </ul>
            )}
          </details>
        )}
      </div>
    </LayoutGroup>
  )
}
