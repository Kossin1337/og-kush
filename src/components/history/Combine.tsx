'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useMemo, useState, type CSSProperties } from 'react'
import { shortName } from '@/lib/genealogy'
import { parentsOf } from '@/lib/lineage'
import { BASIS_LABEL } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import Bloom from './Bloom'
import styles from './Combine.module.scss'
import Checked from './Checked'
import type { Check } from './check'
import { CONFIDENCE_LABEL } from './confidence'
import type { SlimLineage, SlimNode, SlimProfile } from './slim'
import { useStill } from './useStill'

interface Props {
  lineage: SlimLineage
  selectedId: string
  profiles: Record<string, SlimProfile>
  terpeneNames: Record<string, string>
}

/** Shown when the picked strain has no pair of parents with blooms. Measured, like both its parents. */
const EXAMPLE = 'gelato'
const ROWS = 7

/** The breeders' own notation: parent × parent → offspring. Drawn, because the display type has no arrow. */
function Sign({ of }: { of: 'cross' | 'arrow' }) {
  return (
    <svg className={styles.sign} data-of={of} viewBox="0 0 24 24" aria-hidden="true">
      <path d={of === 'cross' ? 'M7 7l10 10M17 7L7 17' : 'M5 12h13M12.5 6.5L18 12l-5.5 5.5'} />
    </svg>
  )
}

export default function Combine({ lineage, selectedId, profiles, terpeneNames }: Props) {
  const still = useStill()
  // Remembered together with the strain it was picked under, so a new strain starts afresh.
  const [picked, setPicked] = useState<{ under: string; id: string } | null>(null)
  const nodeOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])

  const measured = useMemo(
    () =>
      lineage.nodes.filter(({ id }) => {
        const parents = parentsOf(lineage, id)
        return parents.length > 1 && [id, ...parents.map(({ node }) => node.id)].every((member) => profiles[member])
      }),
    [lineage, profiles],
  )
  const ownParents = parentsOf(lineage, selectedId)
  const ownBlooms = ownParents.length > 1 && ownParents.every(({ node }) => node.lead) && nodeOf.get(selectedId)?.lead
  const childId = picked?.under === selectedId ? picked.id : ownBlooms ? selectedId : EXAMPLE
  const child = nodeOf.get(childId)
  if (!child) return null

  const parents = parentsOf(lineage, childId)
  const members: { node: SlimNode; note: string; check: Check | null }[] = [
    ...parents.map(({ node, edge }) => ({ node, note: CONFIDENCE_LABEL[edge.confidence], check: edge.check })),
    { node: child, note: '', check: null },
  ]
  const unmeasured = members.filter(({ node }) => !profiles[node.id]).map(({ node }) => shortName(node.name))
  const share = (id: string, terpene: string) => profiles[id]?.shares.find((item) => item.id === terpene)?.share ?? null
  // One order for every strain, so the eye can run along a row: largest anywhere in the family first.
  const rows = unmeasured.length
    ? []
    : [...new Set(members.flatMap(({ node }) => profiles[node.id]!.shares.map(({ id }) => id)))]
        .map((id) => ({ id, most: Math.max(...members.map(({ node }) => share(node.id, id) ?? 0)) }))
        .sort((a, b) => b.most - a.most)
        .slice(0, ROWS)
        .map(({ id }) => id)
  const scale = Math.max(1, ...rows.flatMap((id) => members.map(({ node }) => share(node.id, id) ?? 0)))
  const mixedBasis = new Set(members.map(({ node }) => profiles[node.id]?.basis)).size > 1

  const options = [...(ownParents.length > 0 && !measured.some(({ id }) => id === selectedId) ? [nodeOf.get(selectedId)!] : []), ...measured]

  return (
    <section className={styles.combine} aria-labelledby="combine-title">
      <header>
        <h2 id="combine-title">What went into it</h2>
        <p>Compare the terpenes of a cross with those of its recorded parents.</p>
      </header>

      <div className={styles.options} role="group" aria-label="Choose a cross">
        {options.map((node) => (
          <button key={node.id} type="button" aria-pressed={node.id === childId} onClick={() => setPicked({ under: selectedId, id: node.id })}>
            <Bloom strain={node} width={64} />
            {shortName(node.name)}
          </button>
        ))}
      </div>

      <div className={styles.cross} style={{ '--count': members.length, '--parts': rows.length > 0 ? 5 : 3 } as CSSProperties} aria-live="polite">
        {members.map(({ node, note, check }, i) => {
          const isChild = i === members.length - 1
          const profile = profiles[node.id]
          return (
              <article
                key={`${childId}-${node.id}`}
                data-child={isChild || undefined}
                                style={{ '--lead': terpeneColor(node.lead ?? '') } as CSSProperties}
              >
                {i > 0 && <Sign of={isChild ? 'arrow' : 'cross'} />}
                <motion.div
                  className={styles.art}
                  initial={still ? false : isChild ? { scale: 0.2, rotate: -50 } : { x: -40 }}
                  whileInView={{ scale: 1, rotate: 0, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={still ? { duration: 0 } : { type: 'spring', bounce: 0.25, duration: 1.1, delay: isChild ? 0.35 : i * 0.08 }}
                >
                  <Bloom strain={node} width="full" />
                </motion.div>
                <h3>{node.lead ? <Link href={`/strains/${node.id}`}>{shortName(node.name)}</Link> : shortName(node.name)}</h3>
                <p>
                  {isChild ? 'The cross' : `Parent, ${note.toLowerCase()}`}
                  {!isChild && <Checked check={check} exceptions />}
                </p>
                {rows.length > 0 && profile && (
                  <>
                    <ul>
                      {rows.map((id) => {
                        const value = share(node.id, id)
                        return (
                          <li key={id}>
                            <span>{terpeneNames[id] ?? id}</span>
                            <i>{value !== null && <i style={{ width: `${(value / scale) * 100}%`, background: terpeneColor(id) }} />}</i>
                            <b>{value === null ? 'Not listed' : value === 0 ? 'under 1%' : `${value}%`}</b>
                          </li>
                        )
                      })}
                    </ul>
                    <p>
                      {BASIS_LABEL[profile.basis]}
                      {profile.n ? `, ${profile.n} ${profile.n === 1 ? 'sample' : 'samples'}` : ', number of samples not given'}.
                    </p>
                  </>
                )}
              </article>
          )
        })}
      </div>

      <div className={styles.notes}>
        <p>
          <strong>Breeders write a cross with a ×.</strong> It does not mean that the terpenes of the parents add up. Each plant
          makes its own mix with its own <Link href="/research/booth-2017-terpene-synthases">terpene genes</Link>, and plants sold under one name can{' '}
          <Link href="/research/booth-2020-terpene-variation">differ widely</Link>. The samples here were tested as these strains;
          they are not known to be the parent plants.
        </p>
        <p>
          {unmeasured.length > 0
            ? `No amounts are shown, because there are no lab measurements for ${unmeasured.join(', ')}. The blooms are drawn from what sources do say.`
            : 'Each percentage is a share of all terpenes measured in that strain.'}
          {mixedBasis && unmeasured.length === 0 && ' These strains were measured in different ways, so compare them with care.'}
          {parents.length > 2 && ` Sources between them name ${parents.length} parents.`}
        </p>
      </div>
    </section>
  )
}
