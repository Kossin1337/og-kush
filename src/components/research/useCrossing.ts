'use client'

import { type RefObject, useEffect, useState } from 'react'

/**
 * The `data-paper`, or else the id, of the last element whose top edge has passed the reader's line of sight, `line` percent down the window.
 * It stays right in the gaps between elements and after a jump. Watches anew when `key` changes.
 */
export function useCrossing(root: RefObject<HTMLElement | null>, selector: string, key: unknown = '', line = 42): string | null {
  const [id, setId] = useState<string | null>(null)
  useEffect(() => {
    const items = [...(root.current?.querySelectorAll(selector) ?? [])]
    const passed = new Set<Element>()
    const observer = new IntersectionObserver(
      (seen) => {
        for (const { isIntersecting, target } of seen) {
          if (isIntersecting) passed.add(target)
          else passed.delete(target)
        }
        const last = items.findLast((item) => passed.has(item))
        setId(last ? (last.getAttribute('data-paper') || last.id) : null)
      },
      // Everything above the line counts, however far up.
      { rootMargin: `1000000px 0px -${100 - line}% 0px` },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [root, selector, key, line])
  return id
}
