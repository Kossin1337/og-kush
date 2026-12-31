import Link from 'next/link'
import page from '@/styles/page.module.scss'

export default function NotFound() {
  return (
    <div className={page.intro} style={{ minHeight: '80svh' }}>
      <h1>This page does not exist</h1>
      <p>
        The strain or paper may have been renamed. Search from the top of the page, or browse{' '}
        <Link href="/strains">all strains</Link>.
      </p>
    </div>
  )
}
