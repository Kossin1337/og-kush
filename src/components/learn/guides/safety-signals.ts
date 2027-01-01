import type { Guide } from '../types'

export const safetySignals: Guide = {
  slug: 'safety-signals',
  title: 'Safety signals',
  question: 'Natural, so safe?',
  answer: [
    {
      text: 'Not automatically. In people, cannabis use is linked to impaired driving, dependence, psychosis and pregnancy risks.',
      cites: ['marcotte-2022-driving', 'leung-2020-cud', 'di-forti-2019-psychosis', 'lo-2025-pregnancy'],
    },
    {
      text: 'For terpenes the signals are earlier: tumours in rodents, toxic products from strong heat, and skin allergy.',
      cites: [
        'ntp-2026-alpha-pinene-tr606',
        'ntp-2010-myrcene-tr557',
        'meehan-atrash-2017-dabbing',
        'audrain-2014-oxidized-terpenes-allergy',
      ],
    },
  ],
  sections: [
    {
      heading: 'Cannabis and driving',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'In 191 regular users, smoking cannabis worsened simulated driving whatever its THC content. Many felt ready to drive at 90 minutes while still impaired.',
              cites: ['marcotte-2022-driving'],
            },
            {
              text: 'In people who do not use cannabis regularly, a model predicts that most driving skills recover within about 5 hours of inhaling 20 mg of THC, and almost all within 7. That is an average, not a safe limit. Its authors advise waiting at least 5 hours.',
              cites: ['mccartney-2021-impairment'],
            },
            {
              text: 'Driving soon after use went with about twice the odds of a crash in one review. A later reanalysis put it about a third higher than for sober drivers.',
              cites: ['asbridge-2012-collision', 'rogeberg-2016-crash-risk'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Long-term and high-risk use',
      blocks: [
        {
          type: 'text',
          pull: [0],
          items: [{ note: 'These studies mostly show links. They cannot prove that cannabis was the cause.' }],
        },
        {
          type: 'list',
          items: [
            {
              text: 'Dependence: about 22% of people who use cannabis meet criteria for a cannabis use disorder.',
              cites: ['leung-2020-cud'],
            },
            {
              text: 'Psychosis: daily use went with about 3 times the odds of a first psychosis, and daily use of high-THC cannabis with nearly 5 times.',
              cites: ['di-forti-2019-psychosis'],
            },
            {
              text: 'Pregnancy: use went with higher odds of preterm birth, low birth weight and small babies.',
              cites: ['lo-2025-pregnancy'],
            },
            {
              text: 'Teenage years: use went with higher odds of depression and suicidal thoughts in young adulthood.',
              cites: ['gobbi-2019-adolescent'],
            },
            {
              text: 'Heart and stroke: use went with a higher risk of both.',
              cites: ['storck-2025-cardiovascular'],
            },
            {
              text: 'Repeated severe vomiting is a recognized syndrome in people who use cannabis. Stopping appears to be the best treatment.',
              cites: ['sorensen-2017-chs'],
            },
          ],
        },
      ],
    },
    {
      heading: 'With medicines',
      blocks: [
        {
          type: 'text',
          pull: [2],
          items: [
            {
              text: 'THC, CBD and cannabis have been reported to interact with medicines where the dose is critical, most often warfarin, valproate, tacrolimus and sirolimus. A medicine missing from that list is not proven safe to combine.',
              cites: ['nachnani-2024-interactions'],
            },
            {
              text: 'In a four-week trial, 8 of 151 healthy adults taking CBD had liver enzymes above three times the normal limit, against none of 50 on placebo. Seven people met the trial’s stopping rule for possible liver injury.',
              cites: ['florian-2025-cbd-liver'],
            },
            { note: 'If you take any medicine, ask a doctor or pharmacist before using cannabis or CBD.' },
          ],
        },
      ],
    },
    { heading: 'Terpene signals at a glance', blocks: [{ type: 'figure', id: 'signals' }] },
    {
      heading: 'What the rodent studies mean',
      blocks: [
        {
          type: 'text',
          pull: [2],
          items: [
            {
              text: 'The US National Toxicology Program had rats and mice breathe alpha-pinene for two years. It rated the cancer evidence “clear” in female rats and in mice of both sexes, and “some evidence” in male rats.',
              cites: ['ntp-2026-alpha-pinene-tr606'],
            },
            {
              text: 'The same program gave myrcene by feeding tube for two years. It rated the evidence “clear” in male rats, with kidney tumours, and in male mice, with liver tumours. Its genetic toxicity tests were negative.',
              cites: ['ntp-2010-myrcene-tr557'],
            },
            { note: 'Long, heavy exposure in rodents flags a possible hazard. It does not tell you the risk for a person.' },
          ],
        },
      ],
    },
    {
      heading: 'What strong heat makes',
      blocks: [
        {
          type: 'text',
          pull: [0],
          items: [
            {
              text: 'Heating myrcene, limonene, linalool or a terpene mix as in dabbing produced methacrolein. Benzene formed at the highest temperature, though not from linalool.',
              cites: ['meehan-atrash-2017-dabbing'],
            },
            {
              text: 'Adding terpenes to THC raised the level of gas-phase breakdown products. The modelled risk was still lower for vaping and dabbing than for smoking cannabis.',
              cites: ['meehan-atrash-2019-aerosol'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What we do not know',
      blocks: [
        {
          type: 'text',
          pull: [1],
          items: [
            {
              text: 'Short chamber studies had people breathe limonene or alpha-pinene for two hours. The body took up most of it, and some stayed in body fat. They do not address long-term safety.',
              cites: ['falk-filipsson-1993-limonene-inhalation', 'falk-1990-pinene-uptake'],
            },
            { note: 'We have not found a long-term safety study of inhaled cannabis terpenes in people. A gap like that is not evidence of safety.' },
          ],
        },
      ],
    },
  ],
  next: ['how-solid-is-a-study', 'what-are-terpenes'],
}
