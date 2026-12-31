import type { SearchableStrain } from '@/lib/search'
import StrainSearch from '../StrainSearch'
import styles from './HeroCopy.module.scss'

export default function HeroCopy({ strains }: { strains: SearchableStrain[] }) {
  return (
    <div className={styles.copy}>
      <h1>Know what is in the bud</h1>
      <p>Terpenes, family trees and the medical studies behind them. Every claim links to its source.</p>
      <StrainSearch strains={strains} />
    </div>
  )
}
