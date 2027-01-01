'use client'

import { type ReactNode, useEffect, useSyncExternalStore } from 'react'

const never = () => () => {}

/** The first topic page of this visit. In memory only: which topic someone read belongs in no storage. */
let first: string | null = null

/** Explains a drawing in full on the first topic page somebody opens, and in one line on the next ones. */
export default function FirstTime({ path, full, short }: { path: string; full: ReactNode; short: ReactNode }) {
  const known = useSyncExternalStore(
    never,
    () => first !== null && first !== path,
    () => false,
  )
  useEffect(() => {
    first ??= path
  }, [path])
  return known ? short : full
}
