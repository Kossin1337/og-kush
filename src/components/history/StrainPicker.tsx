import type { TreeNode } from '@/lib/lineage'
import styles from './StrainPicker.module.scss'

interface Props {
  label: string
  nodes: TreeNode[]
  value: string
  onChange: (id: string) => void
  /** The page that shows the picked strain. */
  page: 'map' | 'family'
}

const GROUPS = [
  { kind: 'landrace', label: 'Landraces' },
  { kind: 'cultivar', label: 'Cultivars' },
] as const

export default function StrainPicker({ label, nodes, value, onChange, page }: Props) {
  return (
    // Without JavaScript the form still works: it loads the same page with ?strain=...
    <form className={styles.picker} action={`/history/${page}`}>
      <label>
        {label}
        <select name="strain" value={value} onChange={(event) => onChange(event.target.value)}>
          {GROUPS.map((group) => (
            <optgroup key={group.kind} label={group.label}>
              {nodes
                .filter(({ kind }) => kind === group.kind)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <noscript>
        <button type="submit">Show</button>
      </noscript>
    </form>
  )
}
