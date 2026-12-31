import Cite from '../Cite'
import styles from './static.module.scss'

/** Watts 2021: share of the variation in labelling that goes with myrcene. */
const SHARE = 21.2

export default function ExplainedShare() {
  return (
    <figure className={styles.share}>
      <div aria-hidden="true">
        <span style={{ width: `${SHARE}%` }} />
      </div>
      <figcaption>
        <strong>{SHARE}%</strong>
        <span>
          of the variation in “Indica” and “Sativa” labelling goes with myrcene, the strongest marker found. Most of it
          does not. <Cite ids={['watts-2021-labels-genetics']} />
        </span>
      </figcaption>
    </figure>
  )
}
