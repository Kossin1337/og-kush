import { type LawPlace, MEDICAL, prisonTime, STATUS } from '@/lib/laws'
import styles from './PlaceFacts.module.scss'

/** Keeps "20 g" and "5 years" on one line. */
export const tidy = (text: string) => text.replace(/(\d) (?=(?:g|kg|oz|mg|EUR|GBP|CHF|CZK|AED|AUD|AMD|UAH|ounces?|ounce|grams?|years?|months?|days?|plants?|million)\b)/g, '$1\u00a0')

const OFFICIAL = { law: 'Read the law', ministry: 'Official page', portal: 'Official law portal' }
const SURE = {
  high: 'An official or legal source says it.',
  medium: 'We found one good second-hand source.',
  low: 'Our sources are old, thin or contradict each other.',
}
/** More squares than this would be a wall, not a picture. */
const MOST = 300

/** The longest prison time as squares, one for each month, twelve in a row. */
function Months({ months }: { months: number }) {
  const shown = Math.min(MOST, Math.max(1, Math.ceil(months)))
  const rows = Math.ceil(shown / 12)
  return (
    <figure className={styles.months} data-many={shown > 60 || undefined}>
      <svg viewBox={`0 0 120 ${rows * 10}`} role="img" aria-label={`${prisonTime(months)}, one square for each month`} style={{ aspectRatio: `120 / ${rows * 10}` }}>
        {Array.from({ length: shown }, (_, i) => (
          <rect key={i} x={(i % 12) * 10 + 1} y={Math.floor(i / 12) * 10 + 1} width={months < 1 ? Math.max(1.5, 8 * months) : 8} height="8" rx="1.6" />
        ))}
      </svg>
      <figcaption>Each square is a month{months > MOST ? '. There is no room for all of them' : ''}</figcaption>
    </figure>
  )
}

/** What the law says in one place. The same on the map and on the page of the place. */
export default function PlaceFacts({ place, checked, patients }: { place: LawPlace; checked: string; patients?: boolean }) {
  const { limit, fine, jail, jailMonths, supply, grow, medical, medicalNote, notes, law, official, sources, confidence, status, deathPenalty } = place
  const opened = sources.filter(({ verification }) => verification === 'full-text').length
  const medicine = (
    <div>
      <dt>As a medicine</dt>
      <dd>
        {/* Many notes begin with the answer themselves. */}
        {!/^(Not |Legal|Limited|Very limited|Forbidden)/.test(medicalNote ?? '') && <strong>{MEDICAL[medical].label}. </strong>}
        {medicalNote && tidy(medicalNote)}
      </dd>
    </div>
  )
  return (
    <div className={styles.facts}>
      {official ? (
        <a className={styles.official} href={official.url}>
          {OFFICIAL[official.what]}
          <small>{new URL(official.url).hostname.replace(/^www\./, '')}</small>
        </a>
      ) : (
        <p className={styles.without}>We found no government page about this.</p>
      )}
      <dl>
        {patients && (
          <div>
            <dt>For everyone else</dt>
            <dd>
              <strong>{STATUS[status].label}.</strong> {tidy(place.summary)}
            </dd>
          </div>
        )}
        {limit && (
          <div>
            <dt>{status === 'legal' || status === 'tolerated' ? 'How much' : 'What counts as a little'}</dt>
            <dd>{tidy(limit)}</dd>
          </div>
        )}
        <div>
          <dt>Fine for having it</dt>
          <dd>{fine ? tidy(fine) : <em>We found no amount</em>}</dd>
        </div>
        <div>
          <dt>Jail for having it</dt>
          <dd>
            {jail ? tidy(jail) : <em>We found no answer</em>}
            {jailMonths ? <Months months={jailMonths} /> : null}
          </dd>
        </div>
        {supply && (
          <div>
            <dt>Selling</dt>
            <dd>{tidy(supply)}</dd>
          </div>
        )}
        {deathPenalty !== false && (
          <div>
            <dt>Death penalty</dt>
            <dd>{deathPenalty ? 'The law allows it for some drug crimes that include cannabis.' : 'We could not find out if the law allows it for cannabis.'}</dd>
          </div>
        )}
        {grow && (
          <div>
            <dt>Growing at home</dt>
            <dd>{tidy(grow)}</dd>
          </div>
        )}
        {!patients && medicine}
      </dl>
      {notes.length > 0 && (
        <section>
          <h3>Good to know</h3>
          <ul>
            {notes.map((note) => (
              <li key={note}>{tidy(note)}</li>
            ))}
          </ul>
        </section>
      )}
      <details>
        <summary>How sure is this? {sources.length} {sources.length === 1 ? 'source' : 'sources'}</summary>
        <p>
          {SURE[confidence]} {opened === 0 ? 'We saw all of them in search results only.' : opened === sources.length ? 'We opened and read all of them.' : `We opened and read ${opened}, the others we saw in search results only.`} Checked {checked}.
        </p>
        {law && <p>Main law: {law}.</p>}
        <ol>
          {sources.map(({ title, url, says, verification }) => (
            <li key={url + says}>
              <a href={url}>{title}</a> <small>{verification === 'full-text' ? 'opened and read' : 'seen in a search result'}</small>
              <br />
              {says}
            </li>
          ))}
        </ol>
      </details>
      <p className={styles.care}>
        {STATUS[status].means} This is not legal advice. Laws change, so {official ? 'check the official page' : 'ask an official office'} before you rely on it.
      </p>
    </div>
  )
}
