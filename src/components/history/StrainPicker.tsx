import type { TreeNode } from '@/lib/lineage'
import styles from './StrainPicker.module.scss'

interface Props {
  label: string
  nodes: TreeNode[]
  value: string
  onChange: (id: string) => void
}

const GROUPS = [
  { kind: 'landrace', label: 'Landraces' },
  { kind: 'cultivar', label: 'Cultivars' },
] as const

export default function StrainPicker({ label, nodes, value, onChange }: Props) {
  return (
    // Without JavaScript the form still works: it loads /history?strain=...
    <form className={styles.picker} action="/history">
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
