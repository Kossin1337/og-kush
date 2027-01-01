import { type ReactNode, ViewTransition } from 'react'

/** Used by the template files: a change of page mounts a new one, and React animates it. See "Page changes" in globals.scss. */
export default function PageShift({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  )
}
