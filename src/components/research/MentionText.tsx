import Link from 'next/link'
import { papers } from '@/lib/data'
import { splitMentions } from './paperInfo'

/** "p = 0.08" and "15 mg" stay on one line. */
const keepTogether = (text: string) =>
  text.replace(/\bp ([=<>]) (?=\d)/g, 'p\u00a0$1\u00a0').replace(/(\d) (?=(?:mg|kg|ml|%)\b)/g, '$1\u00a0')

/** Turns "Finlay 2020" into a link when that paper is in the library. */
export default function MentionText({ text, ownId }: { text: string; ownId?: string }) {
  return splitMentions(keepTogether(text), papers, ownId).map((part, index) =>
    part.paperId ? (
      <Link key={index} href={`/research/${part.paperId}`}>
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  )
}
