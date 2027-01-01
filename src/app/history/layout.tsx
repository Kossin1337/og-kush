import type { ReactNode } from 'react'
import HashRedirect from '@/components/history/HashRedirect'

export default function HistoryLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <HashRedirect />
      {children}
    </>
  )
}
