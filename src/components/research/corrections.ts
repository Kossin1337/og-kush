export interface Correction {
  /** ISO date of the check that led to the change. */
  date: string
  what: string
  before: string
  after: string
  /** Paper pages the correction belongs to. */
  paperIds?: string[]
  /** Any other page it changed. */
  link?: { href: string; label: string }
}

/** Changes of substance, taken from docs/research/03- and 06- to 08-*.md. Newest first; nothing is removed. */
export const CORRECTIONS: Correction[] = [
  {
    date: '2027-01-01',
    what: 'Cannabis and car crashes, Asbridge 2012',
    before: 'The headline of the paper’s page said about twice the odds of a crash. That other authors had corrected the figure stood only among the limits.',
    after: 'The headline now gives both: about twice the odds, and about a third higher after the correction. Five more papers that later work corrected or disputed now say so in the headline as well.',
    paperIds: ['asbridge-2012-collision', 'rogeberg-2016-crash-risk', 'gertsch-2008-bcp-cb2', 'hillig-2004-chemotaxonomy', 'henley-2007-gynecomastia', 'meier-2012-iq'],
  },
  {
    date: '2027-01-01',
    what: 'Eucalyptol and myrcene on the page about inflammation',
    before: 'Counted two trials in lung disease as effects on inflammation and drew everyone in them as treated. Said that myrcene reduced inflammation in rats, without its null result.',
    after: 'The trials counted flare-ups and steroid tablets, so they stand apart and out of the picture. Myrcene is a mixed result: repeated doses changed neither joint damage nor the signals of inflammation. People on placebo are thin outlines on every topic page.',
    paperIds: ['worth-2009-cineole-copd', 'juergens-2003-cineole-asthma', 'mcdougall-2022-myrcene-arthritis'],
    link: { href: '/research/about/inflammation', label: 'Cannabis and inflammation' },
  },
  {
    date: '2027-01-01',
    what: 'CBD and kinds of epilepsy',
    before: 'The page rested on one trial in Dravet syndrome and said that we do not know whether CBD helps in other kinds of epilepsy.',
    after: 'It now holds five placebo-controlled trials in Dravet syndrome, Lennox-Gastaut syndrome and tuberous sclerosis. In all five seizures fell more with CBD than with placebo.',
    paperIds: ['devinsky-2018-lennox-gastaut', 'thiele-2018-lennox-gastaut', 'miller-2020-dravet', 'thiele-2021-tuberous-sclerosis'],
    link: { href: '/research/about/epilepsy', label: 'Cannabis and epilepsy' },
  },
  {
    date: '2027-01-01',
    what: 'Sleep in people with chronic pain',
    before: 'Gave only one figure of the review: 8 percentage points more slept noticeably better.',
    after: 'Also gives the second: 19 points more had noticeably less disturbed sleep, if their pain was not from cancer. In cancer pain the gain was very small.',
    paperIds: ['aminilari-2022-sleep'],
  },
  {
    date: '2027-01-01',
    what: 'Trials called observational studies',
    before: 'Nine trials in which people were given something, but nobody served as a control, were labelled “Observational study”. So were smell and skin tests and two case reports.',
    after: 'They now have types of their own: “Trial without a control group”, “Smell or skin test in people” and “Case report”. No finding changed.',
    paperIds: ['salcedo-2026-cbd-citalopram', 'morrison-2019-cbd-epilepsy-medicines', 'miller-2013-limonene-breast', 'engels-2007-cancer-drugs', 'baker-2018-breast-milk', 'geffrey-2015-clobazam-children'],
    link: { href: '/learn/how-solid-is-a-study', label: 'How solid is a study?' },
  },
  {
    date: '2027-01-01',
    what: 'Terpenes and pain in a survey of cannabis users',
    before: 'Headed “Safety finding: pain and negative effects”.',
    after: '“Seen together only”. The authors looked up each product’s terpenes by name on a website. Nothing was tested in a lab.',
    paperIds: ['okey-2023-indica-sativa-effects'],
  },
  {
    date: '2027-01-01',
    what: 'Who has a stake in a study',
    before: 'Shares in the maker, fees and company funding stood among the limits on the paper’s own page, or were missing.',
    after: 'They stand next to the finding wherever a topic, a terpene or the library shows it, as far as PubMed lists them.',
    paperIds: ['wang-2025-cbd-terpenes-sleep'],
  },
  {
    date: '2027-01-01',
    what: 'Cannabis in pregnancy and low birth weight',
    before: 'Said that two reviews disagree, and that the one from 2023 found no significant link once other factors were allowed for.',
    after: 'Both reviews link the two, and the one from 2023 rates that evidence as convincing. What we had put first was one extra analysis in it. We now name it as that.',
    paperIds: ['solmi-2023-umbrella', 'lo-2025-pregnancy'],
    link: { href: '/research/about/pregnancy', label: 'What we know about pregnancy' },
  },
  {
    date: '2027-01-01',
    what: 'Pain, teenagers and “weak evidence”',
    before: 'Said next to one big review that most of its links rest on weak evidence, also where it is sure of its result.',
    after: 'The review is highly certain that cannabis medicines can reduce chronic pain, and rates the links with psychosis and car crashes as convincing. The pages now say so.',
    paperIds: ['solmi-2023-umbrella'],
    link: { href: '/research/about/psychosis', label: 'What we know about psychosis' },
  },
  {
    date: '2027-01-01',
    what: 'Cannabis and the heart',
    before: 'Showed one review that links cannabis with heart disease and stroke, and nothing that disagrees with it.',
    after: 'A page of its own. Next to that review stand nine more papers, and four of them found no clear link.',
    paperIds: ['storck-2025-cardiovascular', 'theerasuwipakorn-2023-heart', 'reis-2017-cardia-heart', 'keyhani-2025-veterans-heart', 'teraoka-2024-heart-rhythm'],
    link: { href: '/research/about/heart', label: 'What we know about the heart' },
  },
  {
    date: '2027-01-01',
    what: 'Side effects of THC-rich medicines',
    before: 'Said that they caused more side effects of the nervous system.',
    after: 'The review says that they may, with low certainty.',
    paperIds: ['ates-2026-cochrane-neuropathic'],
    link: { href: '/research/about/pain', label: 'What we know about pain' },
  },
  {
    date: '2027-01-01',
    what: 'Dizziness with cannabis medicines',
    before: 'Gave 9 percentage points as the figure for all trials.',
    after: 'That figure is for trials shorter than 3 months. In longer ones it was 28.',
    paperIds: ['wang-2021-chronic-pain'],
  },
  {
    date: '2027-01-01',
    what: 'Eucalyptol and lung function',
    before: 'Said that lung function did not differ, and left out that the abstract reads otherwise.',
    after: 'The abstract says that it improved as part of a combined measure. On its own it did not differ significantly. We now say both.',
    paperIds: ['worth-2009-cineole-copd'],
    link: { href: '/research/about/inflammation', label: 'What we know about inflammation' },
  },
  {
    date: '2027-01-01',
    what: 'A geraniol trial that was mostly ginger',
    before: 'Filed a trial in irritable bowel under “Terpene alone”.',
    after: 'The capsules held 360 mg of ginger powder and 75 mg of geraniol. That group is now called “No cannabis”, because lavender oil and mixtures stand in it too.',
    paperIds: ['ricci-2022-geraniol-ibs'],
  },
  {
    date: '2027-01-01',
    what: 'Small effects',
    before: 'Said “Found an effect” for CBD with terpenes, which raised deep and dream sleep by 1.3 percentage points.',
    after: 'It now says “Found a very small effect”. Cannabis medicines for chronic pain say “Found a small effect”.',
    paperIds: ['wang-2025-cbd-terpenes-sleep', 'wang-2021-chronic-pain', 'aminilari-2022-sleep'],
  },
  {
    date: '2027-01-01',
    what: 'Treating cannabis use disorder',
    before: 'Said that cannabinoids showed a benefit of low certainty.',
    after: 'That was CBD and THC given together. We now name them.',
    paperIds: ['wilson-2026-mental-health'],
    link: { href: '/research/about/dependence', label: 'What we know about dependence' },
  },
  {
    date: '2027-01-01',
    what: 'Cannabis and testicular cancer',
    before: 'Gave the higher odds of 1.36 as if they came from all 25 studies in a review, and drew 25 studies.',
    after: 'They come from 3 studies that looked back at long-term use. The page now draws 3.',
    paperIds: ['ghasemiesfe-2019-cannabis-cancer'],
    link: { href: '/research/about/cancer', label: 'What we know about cancer' },
  },
  {
    date: '2027-01-01',
    what: 'The size of a review and the size of a result',
    before:
      'In 12 more reviews and one trial, showed everyone or every study in the paper beside a result that rests on fewer. One example is 23 trials for a result on chemotherapy nausea that comes from 3.',
    after:
      'Each result now carries its own number. Where the paper does not say how many people are behind it, we draw one sheet and say so.',
    paperIds: [
      'smith-2015-cochrane-cinv',
      'aminilari-2022-sleep',
      'wang-2021-chronic-pain',
      'ates-2026-cochrane-neuropathic',
      'petrilli-2022-potency',
      'gobbi-2019-adolescent',
      'mccartney-2021-impairment',
      'lo-2025-pregnancy',
      'nachnani-2024-interactions',
      'sorensen-2017-chs',
      'hindley-2020-thc-symptoms',
      'karimi-2026-cannabis-lung-cancer',
      'spindle-2024-limonene-thc',
    ],
  },
  {
    date: '2027-01-01',
    what: 'How long driving is affected',
    before: 'Said that most driving skills recover within about 5 hours of inhaling.',
    after: 'That holds for 20 mg of inhaled THC in people who do not use cannabis regularly. The authors advise waiting at least 5 hours.',
    paperIds: ['mccartney-2021-impairment'],
    link: { href: '/research/about/driving', label: 'What we know about driving' },
  },
  {
    date: '2027-01-01',
    what: 'Who knew what in the medical card trial',
    before: 'The page for this trial said that everyone knew their group, and further down that people usually do not.',
    after: 'Trials without blinding now have their own description. So do studies that gave people a substance without a control group.',
    paperIds: ['gilman-2022-card-trial'],
  },
  {
    date: '2027-01-01',
    what: 'Cannabinoids and sleeplessness',
    before: 'Drew all 2,477 people of a large review as if they had taken part in its tests of insomnia.',
    after: 'The review does not say how many did, and its authors have little certainty in the result. We draw one faint sheet.',
    paperIds: ['wilson-2026-mental-health'],
    link: { href: '/research/about/sleep', label: 'What we know about sleep' },
  },
  {
    date: '2027-01-01',
    what: 'Myrcene and speed control',
    before: 'The entry for this paper said that myrcene worsened speed control in a driving simulator, and did not say how weak that result is.',
    after: 'The result for speed is borderline. Errors when dividing attention were the clearer finding.',
    paperIds: ['johnson-2023-myrcene-driving'],
  },
  {
    date: '2027-01-01',
    what: 'Pinene and sleep in mice',
    before: 'Said that alpha-pinene helped mice sleep longer without dreaming.',
    after: 'They fell asleep sooner and got more non-REM sleep.',
    paperIds: ['yang-2016-pinene-sleep'],
  },
  {
    date: '2027-01-01',
    what: 'Limonene and THC in the blood',
    before: 'Said that limonene did not change how much THC reached the blood, as the abstract does.',
    after: 'The results section reports more THC in the blood with 15 mg of limonene. We now state both.',
    paperIds: ['spindle-2024-limonene-thc'],
  },
  {
    date: '2027-01-01',
    what: 'How strong the pain relief in mice was',
    before: 'Said that five terpenes relieved nerve pain about as well as morphine.',
    after: 'Over the whole test only geraniol clearly beat the dummy injection, and the relief was gone by day 4 of daily use.',
    paperIds: ['schwarz-2024-terpenes-pain'],
  },
  {
    date: '2027-01-01',
    what: 'Who ran the lavender oil trials',
    before: 'Said that one author worked for the maker.',
    after: 'The maker ran all five trials and paid for the analysis. 52% responded, against 39% on placebo.',
    paperIds: ['dold-2023-silexan-meta'],
  },
  {
    date: '2027-01-01',
    what: 'Camphene and blood fats in rats',
    before: 'Said that camphene lowered high blood fats.',
    after: 'Camphene was given before the substance that raises them, so it prevented a rise.',
    paperIds: ['vallianou-2011-camphene-lipids'],
  },
  {
    date: '2027-01-01',
    what: 'Blinding in the medical card trial',
    before: 'Said that the abstract does not tell who was kept unaware of their group.',
    after: 'Everyone knew their group, and 186 of the 269 people were analysed.',
    paperIds: ['gilman-2022-card-trial'],
  },
  {
    date: '2027-01-01',
    what: 'How many compounds are known in cannabis',
    before: 'Said that more than 6,000 cannabis compounds are reported.',
    after: '891 have been detected. Another 6,331 are only predicted.',
    paperIds: ['wishart-2024-commercial-cannabis'],
  },
  {
    date: '2026-12-31',
    what: 'The order of sessions in the limonene trial',
    before: 'Did not say when the 15 mg limonene session took place.',
    after: 'That session was added partway through and always came last, so its order was not randomized.',
    paperIds: ['spindle-2024-limonene-thc'],
  },
  {
    date: '2026-12-31',
    what: 'Beta-caryophyllene and stomach complaints',
    before: 'Said that nausea and stomach pain improved more than with placebo.',
    after: 'They improved in the group taking it. The abstract does not say clearly whether that was more than with placebo.',
    paperIds: ['shim-2019-bcp-hpylori'],
  },
  {
    date: '2026-12-31',
    what: 'The day after THC and CBD',
    before: 'Said that there was no impairment the next day.',
    after: 'People felt slightly sleepier. Tests of alertness, thinking and simulated driving did not change.',
    paperIds: ['suraev-2026-thc-cbd-sleep'],
  },
  {
    date: '2026-12-31',
    what: 'Long-term cannabis use and test scores',
    before: 'Said that persistent use went with a loss of about 8 IQ points.',
    after: 'Now says that mental test scores declined. The 8 points is not in the abstract; we saw it only in search excerpts.',
    paperIds: ['meier-2012-iq'],
  },
  {
    date: '2026-12-31',
    what: 'Unequal groups in the chemotherapy nausea trial',
    before: 'Said that 38% on placebo and 24% on the capsule had chemotherapy that strongly causes vomiting.',
    after: 'The open article gives 57% and 49%.',
    paperIds: ['grimison-2024-cinv'],
  },
  {
    date: '2026-12-31',
    what: 'Skywalker OG',
    before: 'Showed one flower, led by selina-3,7(11)-diene.',
    after: 'Shows the averages of six samples, led by myrcene and then limonene. The single flower is still mentioned.',
    paperIds: ['fischedick-2017', 'janta-2024-volatilomics'],
    link: { href: '/strains/skywalker-og', label: 'Skywalker OG' },
  },
  {
    date: '2026-12-31',
    what: 'How many flowers one study tested',
    before: 'Said that Janta 2024 had five results per strain.',
    after:
      'It tested one flower per strain five times. The spread shows how repeatable the test is, not how plants differ.',
    paperIds: ['janta-2024-volatilomics'],
  },
  {
    date: '2026-12-31',
    what: 'Granddaddy Purple, Amnesia Haze and Super Silver Haze',
    before: 'Showed only the order given by Leafly, with myrcene first.',
    after:
      'Each shows one lab-tested flower, led by beta-caryophyllene. Other sources still put myrcene first, so that flower may not be typical.',
    paperIds: ['janta-2024-volatilomics'],
  },
  {
    date: '2026-12-31',
    what: 'Animal Cookies',
    before: 'Showed only the order of its terpenes.',
    after: 'Shows amounts, averaged over 14 samples.',
    paperIds: ['fischedick-2017'],
    link: { href: '/strains/animal-cookies', label: 'Animal Cookies' },
  },
  {
    date: '2026-12-31',
    what: 'How the 1937 US Marihuana Tax Act came about',
    before: 'Said that Harry Anslinger led the push for it.',
    after:
      'Anslinger is often credited, but a 2026 study finds that Anslinger first opposed a federal law and gave way to pressure.',
    link: { href: '/history', label: 'Timeline' },
  },
  {
    date: '2026-12-31',
    what: 'When Sunset Sherbet and Gelato appeared',
    before: 'Dated them to around 2014 and after about 2014.',
    after:
      'Sunset Sherbet is dated 2012, though some accounts say 2014. Gelato is dated June 2014. Both dates come from an interview with the breeder.',
    link: { href: '/history/family?strain=gelato', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'Who made Tangie',
    before: 'Said that it was made with DNA Genetics by 2011.',
    after:
      'The Crockett family says it bred Tangie on its farm by 2006 to 2008. DNA Genetics sold the seeds later.',
    link: { href: '/history/family?strain=tangie', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'Where Granddaddy Purple came from',
    before: 'Said only that Ken Estes got it in Mendocino.',
    after:
      'Shows two versions. Estes says it came from Pomo growers in Humboldt County, and LA Weekly says Mendocino.',
    link: { href: '/history/family?strain=granddaddy-purple', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'When Runtz appeared',
    before: 'Dated it “by 2020” and gave its parents as certain.',
    after:
      'It was first seen in December 2017. Its parents are widely held to be Zkittlez and Gelato, but that is hard to confirm.',
    link: { href: '/history/family?strain=runtz', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'The leading terpene in five strains',
    before: 'Showed limonene, myrcene or beta-caryophyllene on top, because two terpenes were missing from our list.',
    after:
      'Selina-3,7(11)-diene leads Purple Punch and Northern Lights. Farnesene leads Gabriola and Tangerine Dream. The fifth, Skywalker OG, has been corrected again since.',
    link: { href: '/strains?lead=selina-3-7-11-diene', label: 'Strains led by selina-3,7(11)-diene' },
  },
  {
    date: '2026-12-31',
    what: 'Cannabinoids and mental health',
    before: 'Left out a harm. A first correction then said that no benefit was found for OCD.',
    after:
      'Adds more craving in people with cocaine use disorder, and no significant benefit for anorexia. For OCD there was too little data to pool.',
    paperIds: ['wilson-2026-mental-health'],
  },
  {
    date: '2026-12-31',
    what: 'THC and CBD capsules for chemotherapy nausea',
    before: 'Said “full control of nausea and vomiting”.',
    after: 'The trial measured no vomiting and no rescue medicine, and its two groups had different chemotherapy.',
    paperIds: ['grimison-2024-cinv'],
  },
  {
    date: '2026-12-31',
    what: 'Eucalyptol and COPD flare-ups',
    before: 'We had taken out the rates of 0.4 and 0.9 flare-ups per person, because we could not find their source.',
    after:
      'Those rates were right. They are in the open article, next to the 28.2% and 45.5% of patients who had flare-ups. The entry now gives both.',
    paperIds: ['worth-2009-cineole-copd'],
  },
  {
    date: '2026-12-31',
    what: 'The parents of Bruce Banner',
    before: 'Said that Jason Holck disagreed with the listed parents.',
    after: 'Holck is the breeder and names a different parent, so the OG Kush link is now marked as disputed.',
    link: { href: '/history/family?strain=bruce-banner', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'Where the Chemdog seeds came from',
    before: 'Said that 13 seeds were in the bag bought at the 1991 show.',
    after: 'The most detailed accounts say they came in an ounce mailed later. Both versions are shown.',
    link: { href: '/history/family?strain=chemdog', label: 'Family tree' },
  },
  {
    date: '2026-12-31',
    what: 'Limonene and THC anxiety',
    before: 'Said that limonene lowered anxiety ratings, with no caveat.',
    after: 'Adds that 12 people got this dose and that a standard anxiety scale showed no significant change.',
    paperIds: ['spindle-2024-limonene-thc'],
  },
  {
    date: '2026-12-31',
    what: 'Beta-caryophyllene and food addiction',
    before: 'Said that the score “improved”.',
    after: 'Calls the result borderline.',
    paperIds: ['alizadeh-2022-bcp-food-addiction'],
  },
  {
    date: '2026-12-31',
    what: 'Myrcene and couch-lock',
    before: 'Said that a review found limited data for couch-lock.',
    after: 'The review only repeats the idea. It found two human studies, both of oils with under 25% myrcene.',
    paperIds: ['surendran-2021-myrcene-review'],
  },
  {
    date: '2026-12-31',
    what: 'The 2026 entourage effect review',
    before: 'Said that no eligible study had tested the effect in people.',
    after: 'Human trials were outside the scope of the review, so it says nothing about them.',
    paperIds: ['donzelli-2026-entourage-sr'],
  },
  {
    date: '2026-12-31',
    what: 'Terpenes heated as in dabbing',
    before: 'Said that linalool also gave benzene.',
    after: 'No benzene was detected from linalool.',
    paperIds: ['meehan-atrash-2017-dabbing'],
  },
  {
    date: '2026-12-31',
    what: 'Beta-caryophyllene, its oxide and THC-like effects',
    before: 'Said that neither had THC-like effects in mice. Then, going by the abstract, that only the oxide was tested.',
    after: 'The full text, read on 1 January 2027, tested both. Neither was THC-like at up to 30 mg/kg.',
    paperIds: ['wiley-2024-minor-cannabinoids-terpenes'],
  },
  {
    date: '2026-12-31',
    what: 'Durban Poison as a parent of Girl Scout Cookies',
    before: 'Listed as widely reported.',
    after: 'Marked as disputed. The breeder Sherbinski told Leafly that “Durb” was not Durban Poison.',
    link: { href: '/history/family?strain=girl-scout-cookies', label: 'Family tree' },
  },
]

/**
 * The checks after an entry was first written, from docs/research/06-validation.md. Rounds one and two used
 * search excerpts and are counted together; round three compared every paper with PubMed.
 */
export const EXCERPT_CHECK = { date: '2026-12-31', papers: 120, corrected: 52 }
export const PUBMED_CHECK = { date: '2026-12-31', papers: 126, corrected: 21 }
