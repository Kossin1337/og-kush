'use client'

import { useEffect, useRef, useState } from 'react'
import { ageCheck } from '@/lib/ageCheck'
import styles from './AgeGate.module.scss'

/** Overlay on the same URL. Remembers only a yes on this device; no birth date is asked for or stored. */
export default function AgeGate() {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [refused, setRefused] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!ageCheck.passed() && !dialog.current?.open) dialog.current?.showModal()
  }, [])

  // The buttons change with the answer, so the focus goes to the new text, which also gets it read out.
  const answer = (no: boolean) => {
    setRefused(no)
    title.current?.focus()
  }

  const confirm = () => {
    ageCheck.pass()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.current?.close()
    else setLeaving(true)
  }

  return (
    <dialog
      ref={dialog}
      className={`${styles.gate} ${leaving ? styles.leaving : ''}`}
      aria-labelledby="age-title"
      onCancel={(event) => event.preventDefault()}
      onAnimationEnd={(event) => event.target === event.currentTarget && leaving && dialog.current?.close()}
    >
      <div className={styles.bud} />
      <h2 ref={title} id="age-title" tabIndex={-1}>{refused ? 'This site is for adults' : 'Are you an adult?'}</h2>
      <p>
        {refused
          ? 'Come back when you have reached the legal age where you live.'
          : 'This site is about cannabis. You need to be 18, or older where your local law says so.'}
      </p>
      {refused ? (
        // Leads back to the question, not past it.
        <button type="button" className={styles.again} onClick={() => answer(false)}>
          I pressed No by mistake
        </button>
      ) : (
        <div className={styles.actions}>
          <button type="button" onClick={confirm}>
            Yes, I am
          </button>
          <button type="button" onClick={() => answer(true)}>
            No
          </button>
        </div>
      )}
    </dialog>
  )
}
