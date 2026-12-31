import Form from 'next/form'
import { strains } from '@/lib/data'
import styles from './CompareWith.module.scss'

/** A plain form, so it works before any script has loaded. */
export default function CompareWith({ id }: { id: string }) {
  const others = strains.filter((strain) => strain.id !== id).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  return (
    <Form action="/compare" className={styles.form}>
      <input type="hidden" name="a" value={id} />
      <label htmlFor="compare-b">Compare with</label>
      <div>
        <select id="compare-b" name="b" required defaultValue="">
          <option value="" disabled>
            Choose a strain
          </option>
          {others.map((strain) => (
            <option key={strain.id} value={strain.id}>
              {strain.name}
            </option>
          ))}
        </select>
        <button type="submit">Compare</button>
      </div>
    </Form>
  )
}
