/** Words of a question that say nothing about what is being looked for on a site about cannabis. */
const EMPTY = new Set(
  (
    'a after an and are about as at be because before best better by can cause causes come comes could do does did during for from get good bad give has have help helps helping how i if in into is it its ' +
    'make makes me mean mix mixing my of on or should some take taking tell than that the their there this to too use used using versus vs was what when where which while who why will with work works would you your ' +
    'much many more less long really very any anything just am im ive been being feel feels feeling felt lot every always never still not no yes please someone something time times day days stay stays go going want need morning tomorrow next mum mom mother dad father wife husband friend brother sister son daughter happens happen ' +
    'oil oils weed cannabis marijuana ganja pot strain strains people study studies research effect effects'
  ).split(' '),
)

/** The words that carry the question. All of them when nothing else is left, so "cannabis" can still be searched. */
export function tellingWords(words: string[]): string[] {
  const telling = words.filter((word) => !EMPTY.has(word))
  return telling.length > 0 ? telling : words
}
