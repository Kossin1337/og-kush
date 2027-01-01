import Link from 'next/link'
import Closest from '@/components/layout/Closest'
import { strains, terpenes } from '@/lib/data'
import page from '@/styles/page.module.scss'
import styles from './not-found.module.scss'

const forms = ['alpha-pinene', 'beta-pinene'].flatMap((id) => terpenes.find((terpene) => terpene.id === id) ?? [])
const unnamed = strains.filter((s) => 'pinene' in (s.terpeneProfile?.values ?? {}) || s.dominantTerpenes?.includes('pinene'))

export default function TerpeneNotFound() {
  return (
    <>
      <header className={page.intro}>
        <h1>No such terpene page</h1>
        <p>Either the address is wrong or we have not covered this terpene yet.</p>
        <Closest className={styles.closest} />
      </header>
      <div className={page.body}>
        {forms.length === 2 && unnamed.length > 0 && (
          <section className={styles.pinene}>
            <h2>Looking for pinene?</h2>
            <p>
              Pinene comes in two forms, and research treats them separately. For {unnamed.length} strains our sources say
              only “pinene”, so we cannot tell which form they mean. See{' '}
              <Link href={`/terpenes/${forms[0]!.id}`}>{forms[0]!.name}</Link> or{' '}
              <Link href={`/terpenes/${forms[1]!.id}`}>{forms[1]!.name}</Link>.
            </p>
          </section>
        )}
        <h2>All terpenes</h2>
        <ul className={styles.list}>
          {terpenes.map(({ id, name }) => (
            <li key={id}>
              <Link href={`/terpenes/${id}`}>{name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
