import { useMemo } from 'react'
import StrainField from '@/components/StrainField'
import type { SlimNode } from './slim'
import styles from './StrainPicker.module.scss'

interface Props {
  label: string
  /** The label is for screen readers only. */
  quiet?: boolean
  nodes: SlimNode[]
  value: string | null
  onChange: (id: string) => void
  /** The page that shows the picked strain. */
  page: 'map' | 'family'
}

const GROUPS = [
  { kind: 'landrace', group: 'Landraces', note: 'Landrace' },
  { kind: 'cultivar', group: 'Bred strains', note: undefined },
] as const

export default function StrainPicker({ label, quiet, nodes, value, onChange, page }: Props) {
  const choices = useMemo(
    () =>
      GROUPS.flatMap(({ kind, group, note }) =>
        nodes
          .filter((node) => node.kind === kind)
          .sort((a, b) => a.name.localeCompare(b.name, 'en'))
          .map(({ id, name, aliases, lead }) => ({ id, name, aliases, lead, group, note })),
      ),
    [nodes],
  )
  return (
    // Without JavaScript the form still works: it loads the same page with ?strain=...
    <form className={styles.picker} action={`/history/${page}`} onSubmit={(event) => event.preventDefault()}>
      <StrainField label={label} quiet={quiet} name="strain" choices={choices} value={value} onPick={onChange} />
      <noscript>
        <button type="submit">Show</button>
      </noscript>
    </form>
  )
}
