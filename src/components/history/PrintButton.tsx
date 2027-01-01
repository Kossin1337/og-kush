'use client'

import { useSyncExternalStore } from 'react'

const never = () => () => {}

/** Only there when it can work: without scripts the browser's own menu prints the page. */
export default function PrintButton({ className }: { className?: string }) {
  const scripted = useSyncExternalStore(never, () => true, () => false)
  return (
    <button type="button" className={className} style={scripted ? undefined : { visibility: 'hidden' }} onClick={() => window.print()}>
      Print or save as PDF
    </button>
  )
}
