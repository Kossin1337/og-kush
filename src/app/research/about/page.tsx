import { redirect } from 'next/navigation'

/** The topics are listed in the library. */
export default function TopicsPage() {
  redirect('/research#topics')
}
