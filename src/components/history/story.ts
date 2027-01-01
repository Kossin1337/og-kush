/**
 * How the story page tells the timeline. An editor's choice, nothing more: every event in data/timeline.json is on the
 * page, and the ones not named here wait behind "more from this era".
 */
export const KEY_EVENTS = new Set([
  'domestication',
  'jirzankal-braziers',
  'hemp-new-spain',
  'ganja-jamaica',
  'tax-act-1937',
  'hippie-trail',
  'thai-sticks',
  'skunk-and-haze',
  'blueberry-1979',
  'seed-bank',
  'cheese-uk',
  'chemdog-1991',
  'og-kush-la',
  'sour-diesel-ny',
  'prop-215',
  'gsc-cookies',
  'draft-genome',
  'sherbet-gelato',
  'colorado-sales',
  'epidiolex',
  'us-rescheduling',
])

/** The years each era covers, as people say them. Read off the dates of its events. */
export const ERA_YEARS: Record<string, string> = {
  'era-origins-and-early-use': 'From the early Neolithic to about 500 BCE',
  'era-landraces-travel-the-world': 'From the 14th century to 1937',
  'era-hippie-trail-and-first-breeders': 'From the late 1950s to 1979',
  'era-dutch-seed-banks': 'From 1984 to 1993',
  'era-chemdog-og-and-diesel-years': 'The 1990s',
  'era-cookies-era': 'From about 2007 to 2013',
  'era-legal-markets-and-genomes': 'From 2012 to 2026',
}

/** Events that a source sets in a region rather than a town, drawn from /history/land.svg. */
export const REGION_EVENT = { event: 'domestication', shape: 'east-asia', label: 'East Asia' }
