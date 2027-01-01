'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { echoOf, remember, repeats } from '@/lib/asked'
import { searchStrains, type SearchableStrain } from '@/lib/search'
import { admission, papersIn, searchSite } from '@/lib/siteSearch'
import { terpeneField } from './strains/field'
import { fetchIndex, useSearchIndex } from './search/useSearchIndex'
import styles from './StrainSearch.module.scss'

/** The field in the hero. Strains come with the page and answer at once; terpenes, guides and papers follow from the site's index. */
export default function StrainSearch({ strains }: { strains: SearchableStrain[] }) {
  const router = useRouter()
  const inputId = useId()
  const [query, setQuery] = useState('')
  const { entries, load } = useSearchIndex()
  const asked = query.trim()
  const hits = asked && entries ? searchSite(entries, asked) : []
  const gap = asked && entries ? admission(asked, hits) : undefined
  const named = asked && !gap ? searchStrains(strains, asked) : []
  const others = hits.filter(({ kind, close }) => (kind === 'Terpene' || kind === 'Page' || (kind === 'History' && named.length === 0)) && !(close && named.length > 0)).slice(0, 3)
  const { count: papers, words: about } = papersIn(hits, asked)
  const matches = named.slice(0, others.length + Math.sign(papers) > 1 ? 3 : 4)
  // A question is answered by a page before the strains it names.
  const pageFirst = hits[0]?.kind === 'Page'
  const papersHref = `/research?q=${encodeURIComponent(about)}`

  // Pressing Search on something we have nothing on: the focus goes to that answer, which also puts a phone's keyboard away.
  const answer = useRef<HTMLParagraphElement>(null)
  const [pressed, setPressed] = useState('')
  useEffect(() => {
    if (pressed) answer.current?.focus()
  }, [pressed, gap])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Read the field itself: on a slow phone it can be filled in before React is listening.
    const typed = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    const strain = typed ? searchStrains(strains, typed)[0] : undefined
    // Pressed before the index has arrived: wait for it, a guess could lead to the wrong page.
    const index = entries ?? (typed ? await fetchIndex().catch(() => null) : null)
    const found = typed && index ? searchSite(index, typed) : []
    // The answer is that we have none. It stands above the field and stays there, unless the page it leads to repeats it.
    if (admission(typed, found) && !(found[0] && repeats(found[0].href))) {
      setQuery(typed)
      return setPressed(typed)
    }
    const paper = found[0]?.kind === 'Paper'
    // Someone who types "limonene" wants the terpene, and someone who types "sleep" wants the studies.
    if (paper && !strain) return router.push(`/research?q=${encodeURIComponent(papersIn(found, typed).words || typed)}`)
    const top = found[0] && !found[0].close && !paper ? found[0].href : undefined
    if (index && top) remember(echoOf(index, typed, top))
    router.push(top ?? (strain ? `/strains/${strain.id}` : (found[0]?.href ?? `/strains?q=${encodeURIComponent(typed)}`)))
  }

  /** Up and down walk through the field and its suggestions, as in the search of the header. */
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step === 0) return
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('input, a')].sort((a, b) => Number(b.matches('input')) - Number(a.matches('input')))
    const at = stops.indexOf(document.activeElement as HTMLElement)
    if (at < 0 || stops.length < 2) return
    event.preventDefault()
    stops[(at + step + stops.length) % stops.length]?.focus()
  }

  const strainRows = matches.map(({ id, name }) => (
    <li key={id}>
      <Link href={`/strains/${id}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small, already compressed */}
        <img src={`/blooms/${id}.webp`} alt="" width={44} height={44} />
        {name}
      </Link>
    </li>
  ))
  const otherRows = others.map(({ kind, title, href }) => {
    // "13 strains described as diesel": the number goes where the other rows have their picture.
    const [, count, counted] = /^(\d+) (strains? described as .+)$/.exec(title) ?? []
    return (
      <li key={href}>
        <Link href={href} onClick={() => entries && remember(echoOf(entries, asked, href))}>
          {count ? <i data-count>{count}</i> : <i style={kind === 'Terpene' ? terpeneField(href.replace('/terpenes/', '')) : undefined} />}
          {counted ? counted.charAt(0).toUpperCase() + counted.slice(1) : title}
        </Link>
      </li>
    )
  })

  return (
    <form className={styles.form} action="/strains" onSubmit={onSubmit} onKeyDown={onKeyDown} role="search">
      <label htmlFor={inputId}>Find a strain, a terpene or a study</label>
      <div className={styles.row}>
        <input
          id={inputId}
          type="search"
          name="q"
          autoComplete="off"
          placeholder="Blue Dream, sleep"
          onFocus={load}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPressed('')
          }}
        />
        <button type="submit">Search</button>
      </div>
      <div aria-live="polite" className={styles.results}>
        {gap && (
          <p ref={answer} tabIndex={-1} className={styles.gap}>
            {gap.text}
          </p>
        )}
        {asked && entries && !gap && matches.length + others.length + papers === 0 && (
          <p className={styles.empty}>
            Nothing found for &ldquo;{query}&rdquo;. Look through <Link href="/research#topics">the questions we cover</Link> or <Link href="/strains">all strains</Link>.
          </p>
        )}
        {matches.length + others.length + papers > 0 && (
          <ul className={styles.matches}>
            {pageFirst ? [otherRows, strainRows] : [strainRows, otherRows]}
            {papers > 0 && (
              <li>
                <Link href={papersHref}>
                  <i data-count>{papers}</i>
                  {papers === 1 ? 'Paper that mentions' : 'Papers that mention'} &ldquo;{about}&rdquo;
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </form>
  )
}
