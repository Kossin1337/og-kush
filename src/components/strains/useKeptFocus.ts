import { type RefObject, useEffect, useRef } from 'react'

export interface Lost {
  element: HTMLElement
  /** Label of the strain field it was in, if any. */
  field: string
}

/**
 * Some controls disappear when they are used, such as "Clear filters". The browser then sends the keyboard back to the top
 * of the page. This lets it go on at `next` instead. Mouse and touch are left alone.
 */
export function useKeptFocus(root: RefObject<HTMLElement | null>, next: (lost: Lost, root: HTMLElement) => HTMLElement | null | undefined) {
  const find = useRef(next)
  useEffect(() => {
    find.current = next
  })
  useEffect(() => {
    const area = root.current
    if (!area) return
    let last: Lost | null = null
    let byKey = false
    const onKey = () => (byKey = true)
    const onPointer = () => {
      byKey = false
      last = null
    }
    const onFocus = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLElement)) return
      last = { element: target, field: target.closest('[data-field]')?.querySelector('label')?.textContent ?? '' }
    }
    const onLeave = ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget instanceof Node && !area.contains(relatedTarget)) last = null
    }
    const observer = new MutationObserver(() => {
      if (!byKey || !last || last.element.isConnected || document.activeElement !== document.body) return
      const lost = last
      last = null
      find.current(lost, area)?.focus({ preventScroll: true })
    })
    observer.observe(area, { childList: true, subtree: true })
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', onPointer, true)
    area.addEventListener('focusin', onFocus)
    area.addEventListener('focusout', onLeave)
    return () => {
      observer.disconnect()
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', onPointer, true)
      area.removeEventListener('focusin', onFocus)
      area.removeEventListener('focusout', onLeave)
    }
  }, [root])
}
