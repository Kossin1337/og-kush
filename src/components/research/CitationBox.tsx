'use client'

import { useState } from 'react'
import styles from './CitationBox.module.scss'

export default function CitationBox({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }
  return (
    <div className={styles.box}>
      <p>{text}</p>
      <button type="button" onClick={copy}>
        {state === 'copied' ? 'Citation copied' : 'Copy citation'}
      </button>
      <span role="status">{state === 'failed' ? 'Copying was blocked. Select the text to copy it.' : ''}</span>
    </div>
  )
}
