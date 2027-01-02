import { normaliseText } from './paperFilters'
import { soundsLike } from './search'
import { asksForSmell, comparesSmell, smellHref, smellsNamed } from './smells'
import type { SearchEntry, SearchHit } from './siteSearch'

/**
 * Understands what a question is about before anything is matched word by word: the strains and terpenes it names, the
 * medical topic, the guide that answers it. Patterns run on text from `normaliseText`.
 */

/** How people ask about each topic page. The first match leads. */
const TOPICS: [slug: string, asks: RegExp][] = [
  // Before pregnancy, so that "my baby ate a gummy" comes here first.
  ['pets', /\b(dogs?|cats?|pets?|pupp(y|ies)|kittens?|vets?|veterinar\w*)\b/],
  ['children-at-home', /\b(toddlers?|small (child|kid)\w*|poison(ed|ing)?|(child|kid|son|daughter|baby|toddler)s? (\w+ )?(ate|eaten|eat|swallow\w*|got into|found)|edibles? and (kids?|children)|child ?proof)\b/],
  ['fertility', /\b(fertil\w*|infertil\w*|sperm\w*|semen|testosterone|impoten\w*|erectile|erections?|sex|sexual\w*|sex drive|libido|miscarr\w*|ivf|conceiv\w*|get(ting)? pregnant|trying for a baby)\b/],
  ['alcohol', /\b(alcohol\w*|beers?|wine|drunk|drink(ing)?|hangovers?|booze|crossfad\w*)\b/],
  ['surgery', /\b(surger(y|ies)|surgical|operations?|operated|an(a)?esthe\w*|propofol|sedation|endoscopy|colonoscopy|knee replacement|hip replacement)\b/],
  ['pregnancy', /\b(pregnan\w*|breast ?fe?e?d\w*|breast milk|mothers? milk|bab(y|ies)|birth(?! control)\w*|unborn|f(o)?et(us|al)|morning sickness)\b/],
  ['driving', /\b(driv(e|es|er|ers|ing)|drove|cars?|traffic|crash\w*|behind the wheel)\b/],
  [
    'other-medicines',
    /\b(antidepress\w*|ssris?|prozac|fluoxetine|zoloft|sertraline|lexapro|cipralex|escitalopram|celexa|citalopram|effexor|venlafaxine|wellbutrin|lithium|xanax|alprazolam|ativan|diazepam|clobazam|valproate|methadone|oxycodone|morphine|tramadol|blood thinners?|warfarin|coumadin|xarelto|rivaroxaban|eliquis|apixaban|plavix|clopidogrel|tacrolimus|beta blockers?|statins?|paracetamol|acetaminophen|ibuprofen|valium|benzo\w*|birth control|contracepti\w*|insulin|metformin|antibiotics?|medicines?|medications?|meds|pills|prescri\w*|interact\w*|mix(ing)?|painkillers?)\b/,
  ],
  ['new-cannabinoids', /\b(delta ?(8|9|10)\w*|d8|hhc\w*|thc ?(o|p)|thca|hexahydrocannabinol|semi ?synthetic|hemp (thc|gumm\w*)|legal highs?)\b/],
  ['cbn-cbg', /\b(cbn|cbg|cbc|cbdv|thcv|cannabinol|cannabigerol|cannabichromene|cannabidivarin|minor cannabinoids?)\b/],
  ['kidneys', /\b(kidneys?|renal|dialysis|bladder|urin(ary|ating)|pee(ing)?|incontinen\w*|uti|tacrolimus|transplant\w*)\b/],
  ['infections', /\b(infect\w*|immun\w*|covid\w*|corona(virus)?|flu|hiv|aids|pneumonia|tuberculosis|tb|vaccin\w*|virus(es)?|bacteria|a cold)\b/],
  ['tolerance', /\b(toleran\w*|t ?breaks?|(take|taking|need) a break|break from (weed|cannabis|thc)|withdraw\w*|days? (off|without)|cold turkey)\b/],
  ['brain', /\b(brains?|concussions?|head injur\w*|dopamine|grey matter|gray matter|white matter|cb1)\b/],
  ['too-much', /\b(too (much|high|stoned)|green(ed|ing)? ?out|whitey|overdos\w*|bad trip|sober up|come down from|too strong)\b/],
  ['tobacco', /\b(tobacco|cigarett?es?|nicotine|spliffs?|blunts?)\b/],
  ['liver', /\b(livers?|cirrhosis|hepatitis|liver enzymes?)\b/],
  ['mouth', /\b(teeth|tooth\w*|gums?|dentists?|dental|mouths?|oral health|oral cancer)\b/],
  ['bipolar', /\b(bi ?polar|mania|manic|hypomani\w*)\b/],
  ['older-people', /\b(elderly|seniors?|older|old (age|people)|retire\w*|grand(ma|pa|mother|father|parents?)|over (50|60|65|70)|falls?)\b/],
  ['exercise', /\b(exercis\w*|sports?|athlet\w*|work(ing)? ?outs?|gym|runn(ing|ers?)|jogging|cycling|marathons?|doping|recovery)\b/],
  ['opioids', /\b(opioids?|opiates?|heroin|fentanyl|oxycontin|buprenorphine|suboxone|overdose deaths?|opioid painkillers?)\b/],
  ['adhd', /\b(adhd|attention deficit|hyperactiv\w*)\b/],
  ['movement', /\b(parkinson\w*|tourette\w*|tics?|tremors?|shaky|shaking|huntington\w*|dystonia|blepharospasm|eyelid spasms?)\b/],
  ['periods', /\b(periods?|period (pains?|cramps?)|menstru\w*|pms|endometrio\w*|menopaus\w*|hot flash\w*|hot flush\w*)\b/],
  ['skin', /\b(skin|eczema|psoriasis|itch\w*|rash(es)?|dermatit\w*|wounds?|ulcers?|epidermolysis)\b/],
  ['diabetes', /\b(diabet\w*|blood sugar|obes\w*|weight loss|los(e|ing) weight|keto ?acidosis|thcv)\b/],
  ['heart', /\b(hearts?|coronary|arter(y|ies)|cardi\w*|afib|atrial|arrhythmia\w*|heartbeat|blood clots?|cardiovascular|strokes?|blood pressure|palpitations?|chest pains?)\b/],
  ['vaping', /\b(vap(e|es|ing|ed|ou?rs?|ou?ri[sz]\w*)|smok(e|ing) (or|vs|versus) vap\w*|evali|second ?hand smoke|passive smok\w*|dab(s|bing)?|carts?|cartridges?|contaminat\w*|impurit\w*|pesticides?|heavy metals?|mou?ld(y)?|fung(us|al|i))\b/],
  ['lungs', /\b(lungs?|breath(e|ing|less\w*)?|cough\w*|asthma\w*|copd|bronchit\w*|emphysema|phlegm|vap(e|es|ing|ed|ou?rs?|ou?ri[sz]\w*)|inhaler|smok(e|ing) (or|vs|versus) vap\w*|evali|pneumothorax|collapsed lung)\b/],
  ['autism', /\b(autis\w*|asperger\w*)\b/],
  ['ptsd', /\b(ptsd|post ?traumatic\w*|trauma\w*|flashbacks?|nightmares?|veterans?)\b/],
  ['muscle-spasms', /\b(multiple sclerosis|ms|spasm\w*|spastic\w*|stiff (muscles?|legs?)|sativex|nabiximols)\b/],
  ['headache', /\b(migraines?|head ?aches?|cluster headaches?)\b/],
  ['gut', /\b(crohn\w*|colitis|ibd|ibs|irritable bowel|bowels?|gut|stomach aches?|digesti\w*)\b/],
  ['appetite', /\b(appetite|munchies|hungry|hunger|weight|diet|eat(ing)? more|cachexia|wasting)\b/],
  ['psychosis', /\b(psycho(sis|ses|tic)|schizo\w*|hallucinat\w*|delusion\w*)\b/],
  ['dependence', /\b(addict\w*|dependen\w*|withdraw\w*|quit(ting)?|hooked|tolerance|use disorder|stop (using|smoking))\b/],
  ['teenagers', /\b(teen\w*|adolescen\w*|young|youth|kids?|child(ren)?|under 18|growing brain)\b/],
  ['epilepsy', /\b(epilep\w*|epidiolex|epidyolex|clobazam|lennox|tuberous|seizures?|dravet|convuls\w*)\b/],
  ['cancer', /\b(cancers?|tumou?rs?|leuka?emia|glioblastoma|lymphoma|melanoma)\b/],
  ['nausea', /\b(nause\w*|vomit\w*|throw(ing)? up|(feel\w*|felt|get\w*|got|being|makes? (me|you)) sick|queasy|chemo\w*|motion sick\w*)\b/],
  ['depression', /\b(depress\w*|low mood|sad(ness)?)\b/],
  ['anxiety', /\b(anxi\w*|panic|stress(ed)?|nervous\w*|paranoi\w*|worr(y|ied|ies)|calm( down)?)\b/],
  ['dementia', /\b(dementia|alzheimer\w*|senil\w*)\b/],
  ['glaucoma', /\b(glaucoma|eye pressure|pressure in (the|my) eyes?|eyes?|eyesight|vision)\b/],
  ['memory', /\b(memor\w*|forget\w*|concentrat\w*|iq|cognit\w*|think straight)\b/],
  ['inflammation', /\b(inflam\w*|swelling|swollen)\b/],
  ['pain', /\b(pains?|painful|hurt(s|ing)?|sore(ness)?|cramps?|sciatica|painkillers?|aches?|aching|backaches?|arthrit\w*|neuropath\w*|fibromyalg\w*)\b/],
  ['sleep', /\b(sleep\w*|asleep|insomnia\w*|nightmares?|dreaming|bedtime)\b/],
]

const GUIDES: [slug: string, asks: RegExp][] = [
  ['indica-versus-sativa', /\b(indicas?|sativas?)\b/],
  ['entourage-effect', /\b(entourage|terpenes? (change|and thc|work with)|terpenes? (make|get) you high)\b/],
  ['read-a-terpene-profile', /\b(read (a|the|my) (label|jar|lab report|terpene profile)|terpene (profile|percent\w*)|lab (report|test|result)s?)\b/],
  ['what-are-terpenes', /\b(what (is|are|does|do) (a |the )?terpenes?|terpenes (explained|mean|for beginners)|why does (weed|cannabis) smell)\b/],
  ['how-solid-is-a-study', /\b((trust|believe) (a|the|this) (study|headline|paper)|good study|how solid)\b/],
  ['safety-signals', /\b(safe(ty)?|side effects?|dangers?|dangerous|harm(s|ful)?|risks?|risky|bad for (you|me)|toxic)\b/],
]

const PARENTS = /\b(parents?|lineage|genetics?|family|offspring|cross(ed|es)?|descend\w*|ancest\w*|bred|breeder|made from|children of)\b/
const ORIGIN = /\bwhere\b.* from$|\b(come from|comes from|came from|from where|origins?|originate\w*|born|began|begin|invented|history)\b/

const asked = (rules: [string, RegExp][], query: string): string[] => {
  const text = normaliseText(query)
  return rules.filter(([, asks]) => asks.test(text)).map(([slug]) => slug)
}

/** Medical words that are often misspelt, and the topic each belongs to. */
const SPELLING: [word: string, slug: string][] = [
  ['pregnant', 'pregnancy'], ['pregnancy', 'pregnancy'], ['breastfeeding', 'pregnancy'], ['anxiety', 'anxiety'], ['anxious', 'anxiety'], ['paranoia', 'anxiety'],
  ['depression', 'depression'], ['epilepsy', 'epilepsy'], ['seizures', 'epilepsy'], ['psychosis', 'psychosis'], ['schizophrenia', 'psychosis'], ['nausea', 'nausea'],
  ['vomiting', 'nausea'], ['inflammation', 'inflammation'], ['migraine', 'headache'], ['dementia', 'dementia'], ['alzheimer', 'dementia'], ['glaucoma', 'glaucoma'], ['fertility', 'fertility'], ['testosterone', 'fertility'], ['alcohol', 'alcohol'], ['surgery', 'surgery'], ['anaesthesia', 'surgery'], ['anesthesia', 'surgery'], ['headache', 'headache'], ['autism', 'autism'], ['asthma', 'lungs'], ['breathing', 'lungs'], ['appetite', 'appetite'], ['sclerosis', 'muscle-spasms'], ['parkinson', 'movement'], ['tourette', 'movement'], ['colitis', 'gut'], ['diabetes', 'diabetes'], ['kidneys', 'kidneys'], ['dialysis', 'kidneys'], ['infection', 'infections'], ['pneumonia', 'infections'], ['tolerance', 'tolerance'], ['withdrawal', 'tolerance'], ['concussion', 'brain'], ['cirrhosis', 'liver'], ['hepatitis', 'liver'], ['bipolar', 'bipolar'], ['cigarettes', 'tobacco'], ['nicotine', 'tobacco'], ['exercise', 'exercise'], ['dentist', 'mouth'], ['elderly', 'older-people'], ['eczema', 'skin'], ['psoriasis', 'skin'], ['menopause', 'periods'], ['endometriosis', 'periods'], ['menstruation', 'periods'], ['opioids', 'opioids'], ['hyperactivity', 'adhd'], ['arthritis', 'pain'], ['insomnia', 'sleep'], ['dependence', 'dependence'],
  ['addiction', 'dependence'], ['addictive', 'dependence'], ['antidepressants', 'other-medicines'], ['medication', 'other-medicines'],
]

/** Topics meant by words with a slip in them, such as "pregnent". */
export const topicsMisspelt = (words: string[]): string[] => [
  ...new Set(SPELLING.filter(([known]) => words.some((word) => word.length > 5 && soundsLike(word, known))).map(([, slug]) => slug)),
]

/** The slugs of the topic pages a question is about: "can I drive after smoking" gives "driving". */
export const topicsAsked = (query: string): string[] => asked(TOPICS, query)

interface Named {
  entry: SearchEntry
  at: number
}

/** Entries whose whole name or nickname stands in the question, longest names first, so "Blue Dream" is not also "Dream". */
export function namedIn(entries: SearchEntry[], query: string): SearchEntry[] {
  let text = ` ${normaliseText(query)} `
  const labels = entries
    .flatMap((entry) =>
      [entry.title, entry.title.replace(/\s*\(.*\)/, ''), ...(entry.aliases ?? [])].map((name) => ({ entry, label: normaliseText(name) })),
    )
    .filter(({ label }) => label.length > 2)
    .sort((a, b) => b.label.length - a.label.length || Number(a.entry.kind === 'History') - Number(b.entry.kind === 'History'))
  const found: Named[] = []
  for (const { entry, label } of labels) {
    const at = text.indexOf(` ${label} `)
    if (at < 0) continue
    // The same length keeps the order in which they were named.
    text = `${text.slice(0, at + 1)}${'.'.repeat(label.length)}${text.slice(at + 1 + label.length)}`
    if (!found.some((one) => one.entry === entry)) found.push({ entry, at })
  }
  return found.sort((a, b) => a.at - b.at).map(({ entry }) => entry)
}

/** Asking about the law: "is weed legal in Germany", "fines in Texas". */
const LAW = /\b(legal\w*|illegal|laws?|police|arrest\w*|jail|prison|fines?|allowed|decriminali[sz]ed|fly with|travel\w*|possession)\b/

const idOf = ({ href }: SearchEntry) => href.replace(/^.*(\/|strain=)/, '')
const nameOf = ({ title }: SearchEntry) => title.replace(/\s*\(.*\)/, '')

/** What a question is about, best answer first. Empty when it names nothing we know. */
export function understand(entries: SearchEntry[], query: string): SearchHit[] {
  const text = normaliseText(query)
  const at = (href: string) => entries.filter((entry) => entry.href === href)
  const strains = namedIn(entries.filter(({ kind }) => kind === 'Strain' || kind === 'History'), query)
  const terpenes = namedIn(entries.filter(({ kind }) => kind === 'Terpene'), query)
  // A finding never belongs to a strain, so a medical question leads to what was studied, also when it names one.
  const topics = topicsAsked(query).flatMap((slug) => at(`/research/about/${slug}`))
  const guides = asked(GUIDES, query).flatMap((slug) => at(`/learn/${slug}`))
  const page = (title: string, href: string): SearchHit => ({ kind: 'Page', title, href, keywords: '' })

  const [first] = strains
  const pair = strains.filter(({ kind }) => kind === 'Strain').slice(0, 3)
  const compared =
    pair.length > 1
      ? [page(`Compare ${pair.map(nameOf).join(' and ')}`, `/compare?${pair.map((strain, index) => `${'abc'[index]}=${idOf(strain)}`).join('&')}`)]
      : []
  const family = first && PARENTS.test(text) ? [page(`The family of ${nameOf(first)}`, `/history/family?strain=${idOf(first)}`)] : []
  const origin = first && ORIGIN.test(text) ? [page(`Where ${nameOf(first)} comes from`, first.kind === 'Strain' ? `/strains/${idOf(first)}#origin` : `/history/map?strain=${idOf(first)}`)] : []

  const smells = asksForSmell(query) ? smellsNamed(query).flatMap((smell) => at(smellHref(smell))) : []
  const [smellsFirst, smellsAfter] = comparesSmell(query) ? [smells, []] : [[], smells]

  const laws = LAW.test(text) ? [...namedIn(entries.filter(({ kind }) => kind === 'Law'), query), ...at('/laws')] : []

  const hits: SearchHit[] = [...laws, ...topics, ...smellsFirst, ...compared, ...family, ...(text.startsWith('where') ? origin : []), ...strains, ...smellsAfter, ...origin, ...terpenes, ...guides]
  return hits.filter(({ href }, index) => hits.findIndex((hit) => hit.href === href) === index)
}
