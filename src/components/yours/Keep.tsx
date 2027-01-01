'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { glassOutline, glassSrc } from './glass'
import type { Jar } from './jar'
import { drawPoster, POSTER } from './poster'
import type { Part } from './profile'
import styles from './Keep.module.scss'

/** The finished bloom and the profile it shows. */
export interface JarPicture {
  bloom: HTMLCanvasElement
  parts: Part[]
}

interface KeepProps {
  jar: Jar
  empty: boolean
  query: string
  picture: JarPicture | null
  nameOf: (id: string) => string
}

const OUTLINE = glassSrc(glassOutline())
/** Typing a name asks for no new poster at every letter. */
const PAUSE = 250

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob | null>((done) => {
    canvas.toBlob(done, 'image/png')
  })

/** The poster, the link, and where the numbers are. */
export default function Keep({ jar, empty, query, picture, nameOf }: KeepProps) {
  const [poster, setPoster] = useState<string | null>(null)
  const [said, setSaid] = useState<{ query: string; text: string } | null>(null)
  // It is posted by the person whose jar it is.
  const name = jar.name.trim() || 'My jar'

  const draw = useCallback(async () => {
    if (!picture) return null
    const canvas = document.createElement('canvas')
    const parts = picture.parts.map(({ id, share }) => ({ id, name: nameOf(id), share }))
    await drawPoster(canvas, { name, picture: picture.bloom, parts })
    return toBlob(canvas)
  }, [name, picture, nameOf])

  // Shown as an image: a browser may drop what is on a canvas while it is out of view, and then the card stays empty.
  const drawn = useRef<JarPicture | null>(null)
  useEffect(() => {
    let live = true
    const timer = setTimeout(
      async () => {
        const blob = await draw()
        if (!live) return
        drawn.current = picture
        setPoster(blob && URL.createObjectURL(blob))
      },
      drawn.current === picture ? PAUSE : 0,
    )
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [draw, picture])
  useEffect(() => () => void (poster && URL.revokeObjectURL(poster)), [poster])

  const say = (text: string) => setSaid({ query, text })
  const save = async () => {
    const blob = await draw()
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
        <div className={styles.card}>
          {/* eslint-disable @next/next/no-img-element -- drawn in the browser */}
          <img className={styles.outline} src={OUTLINE} alt="" />
          {poster && <img {...POSTER} src={poster} alt={`Poster of ${name} with its bloom and largest terpenes`} />}
          {/* eslint-enable @next/next/no-img-element */}
        </div>
      )}
    </section>
  )
}
