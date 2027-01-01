# Cannabis laws: data rules

`data/laws.json` holds one entry per country and one per US state. It answers one question for an adult, not a patient:
**what does the law say if you are caught with a small amount for yourself?** Nothing here is legal advice, and laws change.

## Entry

```jsonc
{
  "id": "de",                     // ISO 3166 alpha-2, lower case. US states: "us-ca"
  "name": "Germany",
  "status": "legal",              // see below
  "medical": "legal",             // "legal" | "limited" | "illegal" | "unknown"
  "since": 2024,                  // year the present status began, null if we do not know or it was always so
  "summary": "…",                 // 1-2 plain sentences, at most 220 characters
  "limit": "25 g in public, 50 g of dried bud at home",   // what may be carried or what counts as a small amount. null = none / unknown
  "fine": "…",                    // for POSSESSION for yourself. In the local currency as the law or source gives it. null = we found none
  "jail": "…",                    // for POSSESSION for yourself. Maximum in the law. "None" if the law has none. null = we found nothing
  "jailMonths": 36,               // the same as a number: most months for possession for yourself. 0 = none, null = unknown, 999 = life
  "supply": "…",                  // selling or trafficking, one sentence. null = unknown
  "deathPenalty": false,          // true only if the law allows it for drug offences that include cannabis
  "grow": "…",                    // growing at home, one short sentence. null = unknown
  "medicalNote": "…",             // who may get it and how, one sentence. null = unknown
  "notes": ["…"],                 // at most 3 further facts: gap between law and practice, tourists, driving, pending reform, parts of the country that differ
  "law": "…",                     // name and year of the main law. null = unknown
  "official": { "title": "…", "url": "https://…", "what": "law" },  // a page of the government, parliament, court or state gazette.
                                  // "what": "law" (text of the law) | "ministry" (an authority's page about it) | "portal" (only the front page or a general page)
                                  // null if none was found. Never a guess: the address has to come from a search result or from a page we read
  "sources": [ { "title": "…", "url": "https://…", "verification": "full-text", "says": "…" } ],  // what the page says that we use, in your words
  "confidence": "high"            // "high": an official or legal source says it. "medium": one good secondary source. "low": old, thin or contradicting sources
}
```

## Status: decided by the law for possession of a small amount by an adult, in this order

| status | means |
| --- | --- |
| `legal` | The law lets adults have it. Limits on amount, age or place may apply. |
| `tolerated` | Still forbidden on paper, but an official policy or a court ruling lets adults have a small amount, or use it in private. |
| `decriminalised` | Forbidden, but not a crime: a fine, a warning or nothing, never prison, for a small amount. |
| `fine` | A crime, but the law or an official rule has a milder way for small amounts: a fine instead of prison, a caution, treatment or dropping the case. |
| `jail` | A crime with prison, and we found no milder way in the law. |
| `severe` | A crime, and the country's law allows the death penalty for drug offences that include cannabis. This goes before `fine` and `jail`: a milder way for small amounts is then told in the fields and notes. |
| `unknown` | Sources are missing or contradict each other. |

`medical` is separate. A country can jail people for possession and still have a medical programme.

## Rules
- The status follows the table, not a feeling and not how strictly police act. If law and practice differ, the status follows the law
  and a note says what happens in practice, with a source.
- Every number and claim must stand in one of the `sources`. Write it in your own words.
- `verification`: `full-text` only if you opened the page and read the sentence. `search-snippet` if you saw it only in a search result.
- Unknown is a normal answer: use null. Never fill a gap with what is usual elsewhere.
- Amounts and currencies exactly as the source gives them. No conversions.
- No advice on how to avoid being caught, no advice on buying, no "safe to" phrases.
- Plain words, sentence case, no long dashes.
