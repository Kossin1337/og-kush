'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

/**
 * The pages a wrong address most likely meant. Next loads this with every page, because every page brings the one for
 * wrong addresses along. So it stays this small, and fetches the names and the comparing only when it is really shown.
 */
export default function Closest({ className }: { className?: string }) {
  const path = usePathname()
  const [found, setFound] = useState<{ href: string; title: string }[]>([])
  useEffect(() => {
    let gone = false
    Promise.all([import('@/lib/closestPages'), fetch('/names.json').then((answer) => answer.json())]).then(
      ([{ closestPages }, pages]) => gone || setFound(closestPages(pages, path)),
      () => {},
    )
    return () => {
      gone = true
    }
  }, [path])

  return (
    <div className={className} aria-live="polite">
      {found.length > 0 && (
        <>
          <p>Did you mean</p>
          <ul>
            {found.map(({ href, title }) => (
              <li key={href}>
                <Link href={href}>{title}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
