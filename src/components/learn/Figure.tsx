import { shortCite } from '@/components/research/paperInfo'
import { strains, terpeneName } from '@/lib/data'
import { subjectOf, toLibraryEntry } from '@/lib/paperFilters'
import { resultLabel } from '@/lib/paperResult'
import { terpeneColor } from '@/lib/terpeneColors'
import Cite, { getPaper } from './Cite'
import EvidenceLadder from './EvidenceLadder'
import { ENTOURAGE_TESTS, QUIZ_STRAINS, VERDICT_RESULT } from './figureData'
import ChanceSimulator from './figures/ChanceSimulator'
import EntourageLedger from './figures/EntourageLedger'
import ExplainedShare from './figures/ExplainedShare'
import LabelQuiz, { type QuizProfile } from './figures/LabelQuiz'
import ProfileReader from './figures/ProfileReader'
import Signals from './figures/Signals'
import TerpeneSizes from './figures/TerpeneSizes'
import TestedMatrix from './figures/TestedMatrix'
import { profileDistance } from './profileSpread'
import { PROFILE_STUDY, readableProfiles } from './readable'
import styles from './Guide.module.scss'
import type { FigureId } from './types'

function Quiz() {
  const picked = QUIZ_STRAINS.map((id) => {
    const strain = strains.find((item) => item.id === id)
    if (!strain?.terpeneProfile || !strain.type) throw new Error(`Quiz strain "${id}" needs a profile and a type`)
    return { ...strain, type: strain.type, values: strain.terpeneProfile.values }
  })
  const profiles: QuizProfile[] = picked.map(({ id, name, type, values }) => {
    const total = Object.values(values).reduce((sum, value) => sum + value, 0)
    return {
      id,
      name,
      type,
      shares: Object.entries(values)
        .map(([terpene, value]) => ({
          id: terpene,
          name: terpeneName(terpene),
          share: value / total,
          color: terpeneColor(terpene),
        }))
        .sort((a, b) => b.share - a.share),
    }
  })
  const [first, second] = picked.filter(({ type }) => type === 'indica')
  const other = picked.find(({ type }) => type !== 'indica')
  if (!first || !second || !other) throw new Error('The quiz needs two indicas and one other label')
  const common = (b: { values: Record<string, number> }) =>
    Math.round((1 - profileDistance(first.values, b.values)) * 100)
  return (
    <>
      <LabelQuiz profiles={profiles} overlap={{ withOther: common(other), withIndica: common(second) }} />
      <p className={styles.source}>
        Average lab results from one California dispensary. Labels as listed by Leafly. <Cite ids={[PROFILE_STUDY]} />
      </p>
    </>
  )
}

function Reader() {
  const profiles = readableProfiles()
  return (
    <>
      <ProfileReader profiles={profiles} untested={['nerolidol', 'guaiol'].map(terpeneName)} />
      <p className={styles.source}>
        All from one study, so the strains can be compared with each other. <Cite ids={[PROFILE_STUDY]} />
      </p>
    </>
  )
}

export default function Figure({ id }: { id: FigureId }) {
  switch (id) {
    case 'entourage-ledger':
      return (
        <EntourageLedger
          tests={ENTOURAGE_TESTS.map((test) => {
            const paper = getPaper(test.paperId)
            const entry = toLibraryEntry(paper)
            return {
              ...test,
              subject: entry.subject,
              cite: shortCite(paper),
              whole: entry.result === VERDICT_RESULT[test.verdict] ? undefined : resultLabel(entry),
            }
          })}
        />
      )
    case 'label-quiz':
      return <Quiz />
    case 'explained-share':
      return <ExplainedShare />
    case 'terpene-sizes':
      return <TerpeneSizes />
    case 'tested-matrix':
      return <TestedMatrix />
    case 'profile-reader':
      return <Reader />
    case 'evidence-ladder':
      return <EvidenceLadder />
    case 'chance-simulator':
      return (
        <ChanceSimulator
          studies={[
            { people: 12, label: 'the limonene trial' },
            { people: 19, label: 'the alpha-pinene trial' },
            { people: 125, label: 'the sleep trial' },
          ]}
        />
      )
    case 'signals':
      return <Signals />
  }
}
