'use client'

import Link from 'next/link'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { StrainCardData } from '@/lib/strainCards'
import StrainCard from '../strains/StrainCard'
import styles from './Shelf.module.scss'

interface ShelfProps {
  title: string
  note?: ReactNode
  more: { href: string; label: string }
  strains: StrainCardData[]
}

/** A row of strains to flick through. Swipes on touch, has buttons for a mouse, and works without JavaScript. */
export default function Shelf({ title, note, more, strains }: ShelfProps) {
  const row = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  useEffect(() => {
    const element = row.current
    if (!element) return
    const read = () =>
      setEdge({ start: element.scrollLeft < 8, end: element.scrollLeft + element.clientWidth > element.scrollWidth - 8 })
    read()
    element.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      element.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])

  const move = (direction: number) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.current?.scrollBy({ left: direction * row.current.clientWidth * 0.8, behavior: still ? 'auto' : 'smooth' })
  }

  return (
    <section className={styles.shelf} aria-label={title}>
      <header>
        <h2>{title}</h2>
        {note && <p>{note}</p>}
        <div className={styles.controls}>
          <Link href={more.href}>{more.label}</Link>
          <button type="button" aria-label={`Back in ${title}`} disabled={edge.start} onClick={() => move(-1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <button type="button" aria-label={`Further in ${title}`} disabled={edge.end} onClick={() => move(1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      </header>
      <ul ref={row}>
        {strains.map((strain) => (
          <li key={strain.id}>
            <StrainCard strain={strain} />
          </li>
        ))}
      </ul>
    </section>
  )
}
