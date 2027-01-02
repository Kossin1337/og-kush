import type { Question } from './paperFilters'
import { substanceOf } from './paperSubstance'
import { isCited, TOPIC_PAGES, topicHref } from './topicPages'
import type { Paper } from './types'

/** Questions about the plant itself, by the topics papers carry. */
const PLANT: { key: string; heading: string; topics: string[] }[] = [
  { key: 'entourage', heading: 'Do the parts work together?', topics: ['entourage'] },
  { key: 'labels', heading: 'Do names and labels tell the truth?', topics: ['labels'] },
  { key: 'aroma', heading: 'Where does the smell come from?', topics: ['aroma'] },
  { key: 'plant', heading: 'What is in the plant, and why?', topics: ['chemistry', 'genetics'] },
]

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Where a question stands in the library. Forty of them in one row would be a list nobody reads. */
export const AREAS: { area: string; topics: string[] }[] = [
  { area: 'Sleep and mind', topics: ['sleep', 'anxiety', 'depression', 'ptsd', 'bipolar', 'psychosis', 'adhd', 'autism', 'memory', 'brain', 'dementia', 'dependence'] },
  { area: 'Pain and movement', topics: ['pain', 'opioids', 'headache', 'periods', 'muscle-spasms', 'movement', 'epilepsy', 'exercise'] },
  {
    area: 'The body',
    topics: ['cancer', 'nausea', 'appetite', 'gut', 'liver', 'kidneys', 'diabetes', 'heart', 'lungs', 'skin', 'mouth', 'glaucoma', 'infections', 'inflammation'],
  },
  { area: 'Ages and family', topics: ['fertility', 'pregnancy', 'children-at-home', 'teenagers', 'older-people', 'pets'] },
  { area: 'Using it', topics: ['too-much', 'tolerance', 'new-cannabinoids', 'cbn-cbg', 'vaping', 'tobacco', 'alcohol', 'driving', 'other-medicines', 'surgery'] },
]
/** Our topic pages in their groups, for a list of links. */
export const topicsByArea = () =>
  AREAS.map(({ area, topics }) => ({
    area,
    pages: topics.map((slug) => ({ href: topicHref(slug), name: TOPIC_PAGES.find((page) => page.slug === slug)!.name })),
  }))

const PLANT_AREA = 'The plant itself'

/** Every paper stands under at least one question: our topic pages first, then the plant, then whatever is left. */
export function questionsFor(papers: Paper[]): Question[] {
  const questions: Question[] = [
    ...AREAS.flatMap(({ area, topics }) => topics.flatMap((topic) => TOPIC_PAGES.filter(({ slug }) => slug === topic).map((page) => ({ area, ...page })))).map(({ area, slug, name, answer, people, lab }) => ({
      area,
      key: slug,
      heading: capital(name),
      href: topicHref(slug),
      answer: isCited(answer[0]) ? answer[0].text : answer[0].note,
      ids: [...people, ...lab].map(({ id }) => id),
    })),
    ...PLANT.map(({ key, heading, topics }) => ({
      area: PLANT_AREA,
      key,
      heading,
      ids: papers.filter((paper) => paper.topics?.some((topic) => topics.includes(topic))).map(({ id }) => id),
    })),
  ]
  const filed = new Set(questions.flatMap(({ ids }) => ids))
  const alone = papers.filter(({ id }) => !filed.has(id) && substanceOf({ id }) === 'terpene').map(({ id }) => id)
  if (alone.length > 0) questions.push({ area: PLANT_AREA, key: 'terpenes', heading: 'What else do terpenes do on their own?', ids: alone })
  for (const id of alone) filed.add(id)
  const rest = papers.filter(({ id }) => !filed.has(id)).map(({ id }) => id)
  return rest.length > 0 ? [...questions, { area: PLANT_AREA, key: 'rest', heading: 'More on safety and the body', ids: rest }] : questions
}
