'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView } from '../three/hooks'
import type { Jar } from './jar'
import { drawPoster, POSTER } from './poster'
import styles from './Keep.module.scss'

interface KeepProps {
  jar: Jar
  shares: { id: string; share: number }[]
  query: string
  picture: HTMLCanvasElement | null
  nameOf: (id: string) => string
}

/** The poster, the link, and where the numbers are. */
export default function Keep({ jar, shares, query, picture, nameOf }: KeepProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const close = useInView(canvas, '400px')
  const [said, setSaid] = useState<{ query: string; text: string } | null>(null)
  // It is posted by the person whose jar it is.
  const name = jar.name.trim() || 'My jar'
  const empty = shares.length === 0

  useEffect(() => {
    if (!close || !canvas.current) return
    const parts = shares.map(({ id, share }) => ({ id, name: nameOf(id), share }))
    void drawPoster(canvas.current, { name, picture, parts })
  }, [close, name, picture, shares, nameOf])

  const say = (text: string) => setSaid({ query, text })
  const save = async () => {
    // Drawn afresh, because the one on the page may still wait to come into view.
    const fresh = document.createElement('canvas')
    await drawPoster(fresh, { name, picture, parts: shares.map(({ id, share }) => ({ id, name: nameOf(id), share })) })
    fresh.toBlob((blob) => {
      if (!blob) return say('Your browser could not make the picture.')
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${
        name
          .replace(/[^\p{L}\p{N}]+/gu, '-')
          .replace(/^-|-$/g, '')
          .toLowerCase() || 'your-jar'
      }.png`
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
      say('Picture saved.')
    }, 'image/png')
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/strains/yours?${query}`)
      say('Link copied.')
    } catch {
      say('Your browser did not let us copy. The link is in the address bar.')
    }
  }

  return (
    <section className={styles.keep} aria-labelledby="keep" data-empty={empty ? '' : undefined}>
      <div>
        <h2 id="keep">{empty ? 'We keep nothing' : 'Yours to keep'}</h2>
        {!empty && (
          <div className={styles.buttons}>
            <button type="button" onClick={save} disabled={!picture}>
              Save picture
            </button>
            <button type="button" onClick={copy}>
              Copy link
            </button>
            <p role="status">{said?.query === query && said.text}</p>
          </div>
        )}
        <p>
          {empty ? 'Your' : 'We do not keep it. Your'} numbers are worked out in your browser and written into the
          address of this page, nowhere else. They only reach our server when someone opens or shares that address, and
          only to draw the page and its preview picture. We do not save them.
        </p>
      </div>
      {!empty && (
        <canvas
          ref={canvas}
          {...POSTER}
          role="img"
          aria-label={`Poster of ${name} with its bloom and largest terpenes`}
        />
      )}
    </section>
  )
}
