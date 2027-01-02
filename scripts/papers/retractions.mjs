/**
 * Asks PubMed whether any paper in the library was retracted, put in doubt or corrected since we read it.
 *
 *   node scripts/papers/retractions.mjs          prints what changed and writes data/retractions.json
 *
 * A retracted paper must leave the library by hand, together with every claim that rests on it. Read new corrections, then
 * note them on the paper: `checkNote` when it could be read, `unreadErratum` when it could not.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const FILE = new URL('../../data/retractions.json', import.meta.url)
const papers = JSON.parse(readFileSync(new URL('../../data/papers.json', import.meta.url), 'utf8'))
const byPmid = new Map(papers.filter(({ pmid }) => pmid).map((paper) => [String(paper.pmid), paper]))
const known = new Map(JSON.parse(readFileSync(FILE, 'utf8')).corrections.map(({ id, notice }) => [id, notice]))

const KINDS = { RetractionIn: 'retracted', PartialRetractionIn: 'retracted', ExpressionOfConcernIn: 'doubted', ErratumIn: 'corrected' }
const STEP = 200

async function fetchRecords(ids) {
  for (let attempt = 1; ; attempt++) {
    const answer = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi', {
      method: 'POST',
      body: new URLSearchParams({ db: 'pubmed', retmode: 'xml', id: ids.join() }),
    }).catch(() => null)
    if (answer?.ok) return answer.text()
    if (attempt === 4) throw new Error('PubMed did not answer.')
    await new Promise((done) => setTimeout(done, 3000 * attempt))
  }
}

const found = { retracted: [], doubted: [], corrected: [] }
let seen = 0
const all = [...byPmid.keys()]
for (let i = 0; i < all.length; i += STEP) {
  const xml = await fetchRecords(all.slice(i, i + STEP))
  // Government reports are listed as books.
  for (const record of xml.split(/<PubmedArticle>|<PubmedBookArticle>/).slice(1)) {
    const paper = byPmid.get(/<PMID[^>]*>(\d+)/.exec(record)?.[1])
    if (!paper) continue
    seen++
    for (const [, type, notice] of record.matchAll(/<CommentsCorrections RefType="(\w+)">([\s\S]*?)<\/CommentsCorrections>/g)) {
      if (KINDS[type]) found[KINDS[type]].push({ id: paper.id, notice: /<PMID[^>]*>(\d+)/.exec(notice)?.[1] ?? null })
    }
    if (record.includes('>Retracted Publication<') && !found.retracted.some(({ id }) => id === paper.id)) found.retracted.push({ id: paper.id, notice: null })
  }
}

if (seen !== all.length) throw new Error(`PubMed returned ${seen} of ${all.length} papers. Nothing was written.`)
const sorted = (list) => list.sort((a, b) => a.id.localeCompare(b.id, 'en'))
const result = {
  checked: new Date().toISOString().slice(0, 10),
  papers: seen,
  retracted: sorted(found.retracted),
  doubted: sorted(found.doubted),
  corrections: sorted(found.corrected),
}
writeFileSync(FILE, `${JSON.stringify(result, null, 2)}\n`)

console.log(`${seen} papers asked about: ${result.retracted.length} retracted, ${result.doubted.length} in doubt, ${result.corrections.length} corrected.`)
for (const { id, notice } of result.corrections) if (!known.has(id) || known.get(id) !== notice) console.log(`New correction: ${id}, ${notice ?? 'not listed in PubMed'}`)
if (result.retracted.length + result.doubted.length > 0) {
  console.error('Act on these now:', [...result.retracted, ...result.doubted].map(({ id }) => id).join(', '))
  process.exitCode = 1
}
