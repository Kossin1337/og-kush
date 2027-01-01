'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Sections that were once all on /history, and the page each of them is on now. */
const MOVED: Record<string, string> = {
  '#atlas': '/history/map',
  '#family': '/history/family',
  '#family-view': '/history/family',
  '#family-tree': '/history/family',
}

/** The part of an address after # never reaches the server, so old links to a section are sent on from here. */
export default function HashRedirect() {
  const router = useRouter()
  useEffect(() => {
    const { hash, pathname, search } = window.location
    const to = MOVED[hash]
    // #atlas and #family are whole pages now; the others are still sections of theirs.
    if (to && to !== pathname) router.replace(`${to}${search}${hash.startsWith('#family-') ? hash : ''}`)
  }, [router])
  return null
}
