import { type FindingTag, TAG_LABEL } from '@/lib/paperFilters'
import ResultMark from './ResultMark'
import styles from './FindingTags.module.scss'

export default function FindingTags({ tags }: { tags: FindingTag[] }) {
  if (tags.length === 0) return null
  return (
    <ul className={styles.tags}>
      {tags.map((tag) => (
        <li key={tag} className={styles[tag]}>
          <ResultMark tags={[tag]} size={13} />
          {TAG_LABEL[tag]}
        </li>
      ))}
    </ul>
  )
}
