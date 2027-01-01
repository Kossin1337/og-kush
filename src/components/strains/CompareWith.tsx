import Form from 'next/form'
import StrainField from '@/components/StrainField'
import { strains } from '@/lib/data'
import { similarity } from '@/lib/similarity'
import { byScore, strainChoices } from '@/lib/strainChoices'
import { measurement } from '@/lib/strainTerpenes'
import styles from './CompareWith.module.scss'

/** A plain form, so it works before any script has loaded. */
export default function CompareWith({ id }: { id: string }) {
  const self = strains.find((strain) => strain.id === id)
  const others = strains.filter((strain) => strain.id !== id)
  const scored = new Set(others.filter((other) => self && similarity(self, other).score !== null).map((other) => other.id))
  const choices = strainChoices(others)
  return (
    <Form action="/compare" className={styles.form}>
      <input type="hidden" name="a" value={id} />
      <StrainField
        label="Compare with"
        name="b"
        required
        placeholder="Choose a strain"
        // A strain without amounts gets no score with anyone, so there is nothing to mark.
        choices={self && measurement(self) ? byScore(choices, (other) => scored.has(other), self.name) : choices}
        value={null}
      />
      <button type="submit">Compare</button>
    </Form>
  )
}
