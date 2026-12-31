import { useEffect, useState, type RefObject } from 'react'
import type { Size } from './camera'

/** Size of an element in CSS pixels, or null until it has been measured in the browser. */
export function useSize(ref: RefObject<Element | null>): Size | null {
  const [size, setSize] = useState<Size | null>(null)
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => {
      const { width = 0, height = 0 } = entry?.contentRect ?? {}
      // An element hidden by CSS measures 0; keep the last real size.
      if (width > 0 && height > 0) setSize({ width, height })
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  return size
}
