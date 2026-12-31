import Cite from '../Cite'
import { SIGNALS } from '../figureData'
import styles from './static.module.scss'

export default function Signals() {
  return (
    <ul className={styles.signals}>
      {SIGNALS.map(({ title, who, how, seen, notShown, cites }) => (
        <li key={title}>
          <h3>{title}</h3>
          <dl>
            <div>
              <dt>Who and how</dt>
              <dd>
                {who}. {how}.
              </dd>
            </div>
            <div>
              <dt>What was seen</dt>
              <dd>
                <strong>{seen}.</strong>
              </dd>
            </div>
            <div>
              <dt>What it does not show</dt>
              <dd>{notShown}.</dd>
            </div>
          </dl>
          <Cite ids={cites} />
        </li>
      ))}
    </ul>
  )
}
