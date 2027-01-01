'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { TimelineEra } from '@/lib/eras'
import Checked from './Checked'
import { CONFIDENCE_LABEL } from './confidence'
import type { Cross } from './globe/data'
import { ERA_YEARS } from './story'
import Sources from './Sources'
import { strainHref } from './strainHref'
import styles from './StorySheet.module.scss'

export type Sheet = { kind: 'era'; era: TimelineEra; /** The one to open at. */ event: string | null } | { kind: 'cross'; cross: Cross }

/** What a scene rests on, over the planet: every event of an era, or one crossing, in full and with its sources. */
export default function StorySheet({ sheet, onClose }: { sheet: Sheet | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (!element || !sheet) return
    if (!element.open) element.showModal()
    const at = sheet.kind === 'era' && sheet.event ? element.querySelector<HTMLElement>(`[data-event="${sheet.event}"]`) : null
    const body = element.querySelector<HTMLElement>('[data-body]')!
    body.scrollTop = at ? at.offsetTop - 8 : 0
  }, [sheet])

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      {sheet && (
        <div className={styles.inside}>
          <header>
            <h2 id="sheet-title">{sheet.kind === 'era' ? sheet.era.name : `How we know about ${sheet.cross.name}`}</h2>
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </header>
          <div className={styles.body} data-body="" tabIndex={0} role="group" aria-labelledby="sheet-title">
            {sheet.kind === 'era' ? <EraEvents era={sheet.era} /> : <Grounds cross={sheet.cross} />}
          </div>
        </div>
      )}
    </dialog>
  )
}

function EraEvents({ era }: { era: TimelineEra }) {
  return (
    <>
      <p>{ERA_YEARS[era.id]}</p>
      {era.events.map(({ id, title, yearLabel, place, text, confidence, sources }) => (
        <article key={id} data-event={id} data-faint={confidence === 'disputed' || undefined}>
          <h3>{title}</h3>
          <p className={styles.facts}>
            {yearLabel}
            {place && <span>{place.name}</span>}
          </p>
          <p>{text}</p>
          <p className={styles.proof}>
            {CONFIDENCE_LABEL[confidence]} <Checked sources={sources} />
          </p>
          <Sources sources={sources} />
        </article>
      ))}
    </>
  )
}

function Grounds({ cross }: { cross: Cross }) {
  return (
    <>
      <article>
        <p>{cross.story}</p>
        <p className={styles.proof}>
          Origin story: {CONFIDENCE_LABEL[cross.confidence].toLowerCase()} <Checked sources={cross.sources} />
        </p>
        <Sources sources={cross.sources} />
      </article>
      {cross.parents.map(({ id, name, confidence, sources }) => (
        <article key={id}>
          <h3>
            <Link href={strainHref(id, 'family')}>{name}</Link> as a parent
          </h3>
          <p className={styles.proof}>
            {CONFIDENCE_LABEL[confidence]} <Checked sources={sources} />
          </p>
          <Sources sources={sources} />
        </article>
      ))}
    </>
  )
}
