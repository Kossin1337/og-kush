'use client'

import { useEffect } from 'react'

/**
 * Lets a picture on one page turn into the picture on the next. Mark the picture `data-morph="name"` and the place
 * where it arrives `data-arrive="name"`. A name may exist only once at a time, so it is given out on the click.
 */
export default function Morph() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href^="/"]') : null
      if (!link) return
      for (const old of document.querySelectorAll<HTMLElement>('[data-morph]')) old.style.viewTransitionName = ''
      const scope = link.closest<HTMLElement>('[data-morph], article, li') ?? link
      const picture = scope.matches('[data-morph]') ? (scope as HTMLElement) : scope.querySelector<HTMLElement>('[data-morph]')
      const name = picture?.dataset.morph
      if (!picture || !name) return
      for (const taken of document.querySelectorAll<HTMLElement>(`[data-arrive="${name}"]`)) taken.style.viewTransitionName = 'none'
      picture.style.viewTransitionName = name
    }
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])
  return null
}
