import Link from 'next/link'
import { papers } from '@/lib/data'
import { splitMentions } from './paperInfo'

/** Turns "Finlay 2020" into a link when that paper is in the library. */
export default function MentionText({ text, ownId }: { text: string; ownId?: string }) {
  return splitMentions(text, papers, ownId).map((part, index) =>
    part.paperId ? (
      <Link key={index} href={`/research/${part.paperId}`}>
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  )
}
