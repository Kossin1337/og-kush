/** What stands out when strains are laid next to each other, in words. Works for amounts and for a mere order. Pure. */

export interface Led {
  name: string
  /** Largest first. Only the first three count. */
  terpenes: { id: string; name: string }[]
}

export interface Finding {
  headline: string
  detail: string
}

const TOP = 3
const listed = new Intl.ListFormat('en-GB')
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
/** Not every source says which pinene it means, so an unstated one may be the same as alpha or beta. */
const keyOf = (id: string) => (/(^|-)pinene$/.test(id) ? 'pinene' : id)

export function findingOf(strains: Led[]): Finding | null {
  const tops = strains.map(({ name, terpenes }) => ({ name, top: terpenes.slice(0, TOP) }))
  if (tops.length < 2 || tops.some(({ top }) => top.length === 0)) return null

  const all = tops.flatMap(({ top }) => top)
  const called = (key: string) => {
    const names = new Set(all.filter(({ id }) => keyOf(id) === key).map(({ name }) => name))
    return (key === 'pinene' && names.size > 1 ? 'pinene' : [...names][0]!).toLowerCase()
  }
  const orders = tops.map(({ top }) => [...new Set(top.map(({ id }) => keyOf(id)))])
  const first = orders[0]!
  const shared = first.filter((key) => orders.every((order) => order.includes(key)))
  // Some sources name only one or two terpenes. Then we cannot say what is missing from their top three.
  const complete = tops.every(({ top }) => top.length === TOP)
  const place = complete ? 'in their top three' : 'among the terpenes their sources put first'
  const every = tops.length === 2 ? 'Both' : 'All three'

  const sameOrder = complete && orders.every((order) => order.join() === first.join())
  const names = (keys: string[]) => listed.format(keys.map(called))
  const headline = sameOrder
    ? `${every} have the same top three in the same order: ${names(first)}.`
    : shared.length > 0
      ? `${every} hold ${names(shared)} ${place}.`
      : tops.length === 2
        ? `They share no terpene ${place}.`
        : 'No leading terpene is the same in all three.'
  if (sameOrder) return { headline, detail: '' }

  const own = complete
    ? orders.flatMap((order, index) => {
        const keys = order.filter((key) => orders.every((other, at) => at === index || !other.includes(key)))
        return keys.length > 0 ? [`only ${tops[index]!.name} has ${names(keys)}`] : []
      })
    : []
  const leads = orders.map((order) => order[0]!)
  const lead = leads.every((key) => key === leads[0])
    ? `${capital(called(leads[0]!))} leads in ${tops.length === 2 ? 'both' : 'all three'}.`
    : `${capital(
        listed.format(
          [...new Set(leads)].map((key, index) => {
            const where = listed.format(tops.filter((_, at) => leads[at] === key).map(({ name }) => name))
            return `${called(key)}${index === 0 ? ' leads' : ''} in ${where}`
          }),
        ),
      )}.`
  // The place comes first, because "only A has limonene" alone would read as if B had none at all.
  return { headline, detail: [own.length > 0 ? `In the top three, ${listed.format(own)}.` : '', lead].filter(Boolean).join(' ') }
}
