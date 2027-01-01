import { inUnit, type Jar, toAmount, totalOf, type Unit } from './jar'

/** What a pasted label or lab report says, as far as we understand it. */
export interface ReadLabel {
  unit: Unit | null
  amounts: Record<string, number>
  /** What the label gives as the sum of all terpenes, in the same unit. */
  total: number | null
  /** Names with a number that are not among our terpenes. */
  unknown: string[]
  /** Terpenes with several different numbers next to them, where we had to choose. */
  unsure: string[]
}

const GREEK: Record<string, string> = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', Δ: 'delta' }

/** Names labs use, in the order they are tried. `null` marks other substances whose names contain one of ours. */
const NAMES: [string | null, string][] = [
  [null, 'caryophyllene[- ]oxide'],
  [null, 'iso(?:borneol|caryophyllene|pulegol)'],
  [null, '(?:linalyl|geranyl|bornyl) acetate'],
  ['humulene', 'alpha[- ]caryophyllene'],
  ['beta-caryophyllene', '(?:(?:beta|b|trans|e)[- ]+){0,4}caryophyll?ene'],
  ['selina-3-7-11-diene', 'selina(?:[- ]*3[,. -]*7[- ]*\\(? ?11 ?\\)?)?[- ]*diene'],
  ['eucalyptol', '1[,.][ ]?8[- ]cineole?|eucalyptol|cineole'],
  ['alpha-pinene', '(?:alpha|a)[- ]*pinene'],
  ['beta-pinene', '(?:beta|b)[- ]*pinene'],
  ['pinene', 'pinenes?'],
  ['myrcene', '(?:(?:beta|b)[- ]*)?myrcene'],
  ['limonene', '(?:(?:delta|d|l|r)[- ]+)?limonene'],
  ['linalool', '(?:(?:beta|d|l|r)[- ]+)?linall?ool'],
  ['humulene', '(?:(?:alpha|a)[- ]*)?humulene'],
  ['terpinolene', '(?:(?:alpha|a|delta)[- ]*)?terpinolene'],
  ['ocimene', '(?:(?:alpha|beta|a|b|cis|trans|e|z)[- ]+){0,4}ocimene'],
  ['bisabolol', '(?:(?:alpha|a|l)[- ]+){0,4}bisabolol'],
  ['nerolidol', '(?:(?:cis|trans|e|z)[- ]+){0,4}nerolidol'],
  ['guaiol', 'guaiol'],
  ['geraniol', 'geraniol'],
  ['borneol', 'borneol'],
  ['camphene', 'camphene'],
  ['farnesene', '(?:(?:alpha|beta|a|b|cis|trans|e|z)[- ]+){0,4}farnesene'],
]
const ANY_NAME = NAMES.map(([, pattern]) => `(${pattern})`).join('|')

const NONE = 'n\\.?d\\b\\.?|not detected|none detected|<? ?(?:loq|lod)\\b|bl[qd]\\b|< ?\\d+(?:[.,]\\d+)?'
const NUMBER = '\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:[.,]\\d+)?|\\.\\d+'
const UNIT = '%|mg ?\\/ ?g|[µμu]g ?\\/ ?g|ppm'
const VALUE = new RegExp(`(${NONE})|(${NUMBER}) ?(${UNIT})?`, 'g')

interface Value {
  percent: number
  raw: number
  unit: 'percent' | 'mgg' | 'ppm' | null
}

const PERCENT: Record<'percent' | 'mgg' | 'ppm', number> = { percent: 1, mgg: 0.1, ppm: 0.0001 }
const unitOf = (text: string | undefined): Value['unit'] =>
  !text ? null : text === '%' ? 'percent' : text.startsWith('mg') ? 'mgg' : 'ppm'

function valuesIn(text: string, common: Value['unit']): Value[] {
  return [...text.matchAll(VALUE)].map(([, none, number, mark]) => {
    const unit = unitOf(mark)
    if (none || !number) return { percent: 0, raw: 0, unit }
    // "5,200" is a thousand in parts per million and a decimal comma everywhere else.
    const thousands = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(number) && (unit ?? common) === 'ppm'
    const raw = Number(thousands ? number.replaceAll(',', '') : number.replace(',', '.'))
    return { percent: raw * PERCENT[unit ?? common ?? 'percent'], raw, unit }
  })
}

/** Reports often print detection limits next to the result. Counts those columns before and after it, from the table's heading. */
function limitColumns(heading: string): [number, number] {
  const line = heading
    .split('\n')
    .findLast((text) => /\b(?:lod|loq|lloq|mdl|mrl)\b/.test(text) && /result|amount|conc|mass|%|mg ?\/ ?g/.test(text))
  const columns = [...(line ?? '').matchAll(/\b(?:lod|loq|lloq|mdl|mrl)\b|result|amount|conc|mass/g)].map(([word]) =>
    /^(?:l|m[dr])/.test(word),
  )
  const first = columns.indexOf(false)
  if (first < 0) return [0, 0]
  return [first, columns.length - 1 - columns.lastIndexOf(false)]
}

const SUM =
  '(?:total(?: [a-z]{3,12})? (?:terpenes?|terps?)|(?:terpenes?|terps?)[ ,-]*(?:total|sum)|sum of (?:all )?terpenes?)(?: content| profile| percentage)?'

/** The sum the label gives for all terpenes, in percent. A bare "Total" counts only where it can be that sum. */
function totalIn(text: string, listed: number, common: Value['unit']): { percent: number; unit: Value['unit'] } | null {
  const pick = (around: string) => {
    const values = valuesIn(around, common).filter(({ raw }) => raw > 0)
    const pair = values.find(({ raw, unit }) => !unit && values.some((other) => Math.abs(other.raw / raw - 10) < 0.35))
    const best = values.find(({ unit }) => unit !== null) ?? pair ?? values[0]
    return best && { percent: best === pair ? best.raw : best.percent, unit: best.unit }
  }
  const named = new RegExp(`(?<![a-z])${SUM}(?![a-z])([^a-z\\n]*(?:mg ?/ ?g[^a-z\\n]*|ppm[^a-z\\n]*)*)`).exec(text)
  if (named) {
    const before = text.slice(0, named.index).match(new RegExp(`(?:${NUMBER}) ?(?:${UNIT})?[ ,(]*$`))?.[0]
    return pick(named[1]!) ?? (before ? (pick(before) ?? null) : null)
  }
  const bare = /(?:^|\n) ?(?:total|sum)([^a-z\n]*(?:mg ?\/ ?g[^a-z\n]*)*)(?=\n|$)/.exec(text)
  const found = bare && pick(bare[1]!)
  return found && found.percent >= listed * 0.98 && found.percent <= 10 ? found : null
}

const LIMIT = 6000

/** Reads lists like "Myrcene 0.52%, Limonene 3.1 mg/g" and the rows of a lab report. */
export function readLabel(pasted: string): ReadLabel {
  const text = pasted
    .slice(0, LIMIT)
    .normalize('NFKC')
    .replace(/[αβγδΔ]/g, (letter) => GREEK[letter]!)
    .toLowerCase()
    .replace(/[‐‑‒–—−]/g, '-')
    .replace(/[|:=\t]+/g, ' ')
    .replace(/[^\S\n]+/g, ' ')
  const found = [...text.matchAll(new RegExp(`(?<![a-z])(?:${ANY_NAME})(?![a-z])`, 'g'))].map((match) => ({
    id: NAMES[match.slice(1).findIndex((group) => group !== undefined)]![0],
    name: match[0],
    start: match.index,
    end: match.index + match[0].length,
  }))

  const units = [...new Set([...text.matchAll(new RegExp(UNIT, 'g'))].map(([mark]) => unitOf(mark)))]
  const common = units.length === 1 ? units[0]! : null

  // Some labels write the number first: then there is one before the first name and none after the last.
  const last = found.at(-1)
  const numberFirst =
    last !== undefined &&
    valuesIn(text.slice(0, found[0]!.start).split('\n').at(-1)!, common).length > 0 &&
    valuesIn(text.slice(last.end).split('\n')[0]!, common).length === 0

  const [before, behind] = limitColumns(text.slice(0, found[0]?.start ?? 0))
  const amounts = new Map<string, Map<string, number>>()
  const unsure = new Set<string>()
  const unknown: string[] = []
  const explicit = new Set<Value['unit']>()
  found.forEach(({ id, name, start, end }, index) => {
    const around = numberFirst
      ? text.slice(found[index - 1]?.end ?? 0, start)
      : text.slice(end, found[index + 1]?.start ?? text.length)
    // A table may put the value on the next line, but never after another word.
    const reach = numberFirst
      ? (around.match(/[^a-z]*[^\n]*$/)?.[0] ?? '')
      : around.replace(/^([^\n]*[a-z\d][^\n]*)\n[\s\S]*$/, '$1')
    // A word we do not know after the first value is the next substance, and the number behind it belongs to that one.
    const first = numberFirst ? null : new RegExp(VALUE.source).exec(reach)
    const after = first ? first.index + first[0].length : 0
    const next = first
      ? reach.slice(after).search(/(?<![a-z])(?!detected|percent|weight|result|amount|value)[a-z][a-z'-]{3,}/)
      : -1
    const row = valuesIn(next < 0 ? reach : reach.slice(0, after + next), common)
    const values = row.length > before + behind ? row.slice(before, row.length - behind) : row
    if (values.length === 0) return
    if (id === null) {
      unknown.push(name)
      return
    }
    const marked = values.filter(({ unit }) => unit !== null)
    // Reports often give both units side by side: the larger number is mg/g.
    const pair = values.find(
      ({ raw }) => raw > 0 && values.some((other) => Math.abs(other.raw / raw - 10) < 0.35 && other.unit === null),
    )
    const value = (numberFirst ? marked.at(-1) : marked[0]) ?? pair ?? (numberFirst ? values.at(-1)! : values[0]!)
    if (marked.length === 0 && !pair && new Set(values.map(({ raw }) => raw)).size > 1) unsure.add(id)
    if (value.unit) explicit.add(value.unit)
    const forms = amounts.get(id) ?? new Map<string, number>()
    amounts.set(id, forms.set(name, pair && marked.length === 0 ? pair.raw : value.percent))
    if (pair && marked.length === 0) explicit.add('percent')
  })

  // Without the terpenes we know and the numbers after them, what is left with a number is new to us.
  const rest = numberFirst
    ? text
    : text.replace(
        new RegExp(`(?<![a-z])(?:${ANY_NAME})(?![a-z])(?:[^a-z\\d\\n.<]*(?:${NONE}|${NUMBER}) ?(?:${UNIT})?)*`, 'g'),
        '\n',
      )
  for (const piece of rest.split(/\n|;|,(?!\d)/)) {
    if (new RegExp(`(?<![a-z])(?:${ANY_NAME})(?![a-z])`).test(piece)) continue
    const name = piece
      .replace(new RegExp(UNIT, 'g'), '')
      .match(/[a-z][a-z()\d,' -]*[a-z)]/)?.[0]
      .trim()
    if (!name || name.length < 4 || name.length > 30 || valuesIn(piece.replace(name, ''), common).length === 0) continue
    // Whole words only: other parts of a report that are not terpenes.
    if (
      /total|sum\b|thc|cbd|cbg|cbn|cannab|moisture|water|batch|lot\b|date|sample|harvest|net |weight|page|analy|limit|ppm|mg\b/.test(
        name,
      )
    )
      continue
    unknown.push(name)
  }

  const marks = explicit.size > 0 ? explicit : new Set([common])
  const unit: Unit | null = marks.has('percent')
    ? 'percent'
    : marks.has('mgg')
      ? 'mgg'
      : marks.has('ppm')
        ? 'percent'
        : null
  const percent: Jar = { name: '', unit: 'percent', amounts: {}, total: null }
  for (const [id, forms] of amounts) {
    // Forms of one terpene, such as cis- and trans-ocimene, belong together.
    const sum = [...forms.values()].reduce((all, value) => all + value, 0)
    const checked = toAmount(sum.toFixed(6), 'percent')
    if (checked !== null) percent.amounts[id] = checked
  }
  const sum = totalIn(text, totalOf(percent), common)
  percent.total = sum && found.length > 0 ? toAmount(sum.percent.toFixed(6), 'percent') || null : null
  const { amounts: read, total } = unit === 'mgg' ? inUnit(percent, 'mgg') : percent
  return {
    unit,
    amounts: read,
    total,
    unknown: [...new Set(unknown)].slice(0, 6),
    unsure: [...unsure],
  }
}
