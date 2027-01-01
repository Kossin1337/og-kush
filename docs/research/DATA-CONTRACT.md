# Research data contract

Every research file in `data/` follows these rules.

## Rules
1. No fact without a source. If it cannot be sourced, leave the field `null`; never estimate.
2. Never write a DOI, PMID, title, author or number from memory. It must appear in a page, search result or dataset opened during the research.
3. Record how a source was checked in `verification`:
   - `full-text` - the paper or page itself was read
   - `abstract` - only the abstract was read
   - `search-snippet` - only seen in a search result
   - `dataset` - computed from a downloaded dataset
4. Medical statements carry an `evidenceLevel`:
   `systematic-review` | `rct` | `observational` | `uncontrolled` | `reaction-test` | `case-report` | `review` | `animal` | `in-vitro` | `chemistry`
   `observational` only where researchers gave nobody anything. Given something without a control group: `uncontrolled`. A short smell or skin test: `reaction-test`.
   Animal and in-vitro results are never phrased as effects in people.
5. Vendor and community claims (Leafly, SeedFinder, breeders) are allowed for lineage and history,
   and labelled `sourceType: "community" | "breeder" | "press" | "academic"`. They are never medical evidence.

## Files
- `data/papers.json` - `[{ id, title, authors, year, journal, doi, pmid, url, evidenceLevel, terpenes[], finding, limitations, verification }]`
- `data/terpenes.json` - `[{ id, name, class, formula, smiles, aroma[], boilingPointC, alsoFoundIn[], evidence: [{ claim, evidenceLevel, paperIds[] }], sources[] }]`
- `data/strains.json` - `[{ id, name, aliases[], type, terpeneProfile: { unit, n, method, values: { terpeneId: number }, sourceIds[], verification } | null, cannabinoids | null, notes }]`
- `data/lineage.json` - `{ nodes: [{ id, name, kind: "landrace"|"cultivar", origin: { place, country, lat, lon } | null, era, breeder, story, confidence: "documented"|"widely-reported"|"disputed", sources[] }], edges: [{ parent, child, confidence, sources[] }] }`
- `sources[]` entries - `{ title, url, sourceType, verification, states? }`. `states: false` marks a page we read that is related but does not say the claim itself; it never counts as an opened source

IDs are kebab-case and shared across files (`og-kush`, `beta-caryophyllene`).

## Ranking-only strains
When a source gives an order but no amounts, `terpeneProfile` is `null` and the strain carries
`dominantTerpenes[]` (highest first) plus `dominantSources[]`. If a source says only "pinene", use the id `pinene`;
never guess the isomer.

## Optional strain fields
- `terpeneProfile.spread` - `{ terpeneId: standard deviation }`; `terpeneProfile.sources[]` - the source entries
- `aromas[]` with `aromaSources[]`
- `cannabinoids` - `{ thc, cbd, sources[] }`, each `{ min, max, unit }` or `null`. `min: null` means only an upper limit was given.
  When the source is a lab study, also:
  - `thca`, `cbda` - the acid forms, in the same shape, if listed apart. Never put an acid in `thc` or `cbd`.
  - `basis` - `total` (`thc` and `cbd` include the acids) or `null` (the source does not say)
  - `n` - flower samples or plants, never repeat tests; `method` - lab method, and whether we worked out the total
  With several samples, `min` and `max` are the lowest and highest sample. Use one study per strain; others go in `notes`.
- `aromas[]` are descriptions, never measurements. Use words already in the data, and say in the source title what they rest on.

A profile needs at least four measured terpenes; fewer count as a ranking.

## Review and outcome fields
- `papers.json`, reviews only: `reviewCovers` - `people` | `mixed` | `animals-and-cells`, by what the review included; `null` if we cannot tell.
- `terpenes.json`, each `evidence` entry: `mixture: true` (when people or animals got a mix, not the terpene alone), `outcome` - `effect` (the studied effect was seen) | `null` as text (tested and not found) |
  `mixed` (studies or measures disagree, or borderline) | `safety` (a harm or risk). `measured` (described, no effect tested). JSON `null` (no value) means nothing was tested, only that evidence is missing.
- A paper's own verdict comes from `src/lib/paperResult.ts` alone. A claim whose `outcome` differs from it must say in `about` which outcome it means ("pain"). Tests check this.
- `papers.json`: `plain` - required. The finding in everyday words, 200 characters at most, no number that the entry does not hold, no benefit the verdict does not carry. Lists and page openings show it, `finding` follows below.
- `papers.json`: `certainty` - optional, `high` | `moderate` | `low` | `very-low`, only as the authors rated their main result. `low` and `very-low` are drawn faint everywhere.
- `papers.json`: `outcomes[]` - optional, `{ topic, result, about, participants, studies?, certainty?, effectSize? }`, when a paper's verdict on one topic differs from its verdict as a whole, or rests on fewer people or studies than the whole paper.
  `participants` counts the people of that outcome only; `null` when the paper does not say, and then a sheet is drawn instead of people. `studies` is the number of studies pooled for that outcome, where only that is known. Never put the size of a whole review here.
- `papers.json`: `effectSize` - optional, `small` | `very-small`, on a paper and on an outcome. Only where the authors, or the numbers beside the whole scale, call the effect small. `resultLabel` and `verdictLabel` then say "Found a very small effect" everywhere.
- `terpenes.json`: `short` - `{ text, paperIds }`, required when `evidence` is not empty. One plain sentence of 90 characters at most for lists: the finding closest to people. It names the animals or cells where no one was studied.
- What a paper tested is listed in `src/lib/paperSubstance.ts`: cannabis, both, or no cannabis. The last group holds pure terpenes, plant oils and mixtures, so never call it "terpene alone". A new paper counts as cannabis until it is added there.
- `papers.json`: `design` - optional, where the study type alone would mislead: `open` (randomized, not blinded). It picks the standard text on the paper page.
- `papers.json`: `interests` - optional. Who paid, and which authors could gain, as PubMed or the paper declares it. Shown next to the finding, so it never goes into `limitations`. No field means that we hold no declaration, not that there is none.
- `papers.json`: `linkOnly` - optional, `true`. What was compared was looked up or guessed, not measured. The verdict then reads "Seen together only" everywhere.
- `papers.json`: `ranges` - optional, `[{ of, unit: 'times' | 'percent', value, low, high }]`. Figures with their range, copied from the abstract. `percent` is out of a hundred or percentage points. The range is the 95% one unless `level: 90` says otherwise. The drawings on the topic pages read them from here.
- `papers.json`: `unreadErratum` - optional, `{ pmid, title }`. A published correction we could not read. Remove it once it has been read and the entry checked against it.
- `papers.json`: `checkNote` - optional. What we could and could not confirm, shown under "How we checked it". `limitations` are about the study itself.
