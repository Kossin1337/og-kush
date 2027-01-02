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

/** Every paper stands under at least one question: our topic pages first, then the plant, then whatever is left. */
export function questionsFor(papers: Paper[]): Question[] {
  const questions: Question[] = [
    ...TOPIC_PAGES.map(({ slug, name, answer, people, lab }) => ({
      key: slug,
      heading: capital(name),
      href: topicHref(slug),
      answer: isCited(answer[0]) ? answer[0].text : answer[0].note,
      ids: [...people, ...lab].map(({ id }) => id),
    })),
    ...PLANT.map(({ key, heading, topics }) => ({
      key,
      heading,
      ids: papers.filter((paper) => paper.topics?.some((topic) => topics.includes(topic))).map(({ id }) => id),
    })),
  ]
  const filed = new Set(questions.flatMap(({ ids }) => ids))
  const alone = papers.filter(({ id }) => !filed.has(id) && substanceOf({ id }) === 'terpene').map(({ id }) => id)
  if (alone.length > 0) questions.push({ key: 'terpenes', heading: 'What else do terpenes do on their own?', ids: alone })
  for (const id of alone) filed.add(id)
  const rest = papers.filter(({ id }) => !filed.has(id)).map(({ id }) => id)
  return rest.length > 0 ? [...questions, { key: 'rest', heading: 'More on safety and the body', ids: rest }] : questions
}
