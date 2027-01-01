'use client'

import { useEffect, useLayoutEffect } from 'react'

const PHONE = '(width < 48rem)'
const FOLDS = 'details[data-fold]'

/** Closes the chapters on a phone, except the one the address points to. It also runs as plain text in the page, so it must stand alone. */
function fold(folds: string, phone: string) {
  const page = window as { folded?: string }
  if (page.folded === location.pathname || !matchMedia(phone).matches) return
  page.folded = location.pathname
  const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null
  const wanted = target?.closest(folds) ?? target?.querySelector(folds)
  document.querySelectorAll<HTMLDetailsElement>(folds).forEach((chapter) => {
    chapter.open = chapter === wanted
  })
}

const SCRIPT = `(${fold})(${JSON.stringify(FOLDS)},${JSON.stringify(PHONE)})`
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

const all = () => [...document.querySelectorAll<HTMLDetailsElement>(FOLDS)]

/** Opens the chapter a link leads into. A link to a whole part, with many chapters, opens none. */
function openFor(hash: string) {
  const target = document.getElementById(decodeURIComponent(hash.slice(1)))
  const inside = target ? [...target.querySelectorAll<HTMLDetailsElement>(FOLDS)] : []
  const chapter = target?.closest<HTMLDetailsElement>(FOLDS) ?? (inside.length === 1 ? inside[0] : null)
  if (chapter) chapter.open = true
  return target
}

/**
 * Keeps a long page short on phones: its chapters (`details[data-fold]`, sent open) are closed there before the first
 * paint. Links into a closed chapter open it, and printing opens them all. Without scripts everything stays open.
 * Goes after the last chapter.
 */
export default function Folds() {
  useBeforePaint(() => {
    // After a move inside the site the script below has not run.
    fold(FOLDS, PHONE)
    // Before the browser follows the link, so that it lands on the right place by itself.
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (link) openFor(link.hash)
    }
    const onMove = () => openFor(location.hash)?.scrollIntoView()
    let shut: HTMLDetailsElement[] = []
    const beforePrint = () => {
      shut = all().filter(({ open }) => !open)
      for (const chapter of shut) chapter.open = true
    }
    const afterPrint = () => {
      for (const chapter of shut) chapter.open = false
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onMove)
    window.addEventListener('beforeprint', beforePrint)
    window.addEventListener('afterprint', afterPrint)
    return () => {
      delete (window as { folded?: string }).folded
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onMove)
      window.removeEventListener('beforeprint', beforePrint)
      window.removeEventListener('afterprint', afterPrint)
    }
  }, [])
  // Plain text in the browser: React must not warn about a script it would never run.
  return <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}
