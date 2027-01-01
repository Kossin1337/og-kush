import type { Guide } from '../types'

export const howSolidIsAStudy: Guide = {
  slug: 'how-solid-is-a-study',
  title: 'How solid is this study?',
  question: 'What should you ask before believing a headline?',
  answer: [
    { note: 'Ask who was studied, how many, compared with what, whether something else could explain it, who paid, and whether anyone else found the same.' },
  ],
  sections: [
    {
      heading: 'Who was studied?',
      blocks: [
        { type: 'figure', id: 'evidence-ladder' },
        {
          type: 'text',
          items: [
            {
              text: 'Alpha-pinene shows why this matters. In mice with drug-induced memory loss, it improved performance in a maze.',
              cites: ['lee-2017-pinene-memory-mice'],
            },
            {
              text: 'In 19 healthy adults given THC, it did not protect memory.',
              cites: ['pinene-thc-2025-memory'],
            },
          ],
        },
      ],
    },
    { heading: 'How many people?', blocks: [{ type: 'figure', id: 'chance-simulator' }] },
    {
      heading: 'Compared with what?',
      blocks: [
        {
          type: 'text',
          pull: [0, 1],
          items: [
            {
              text: 'A sleep trial gave 125 people CBD plus terpenes, or placebo. Nobody got CBD alone, so the gain, which was very small, cannot be credited to the terpenes.',
              cites: ['wang-2025-cbd-terpenes-sleep'],
            },
            {
              text: 'Some trials have no control group at all. 43 women took limonene before breast surgery and nobody got a placebo, so a change in them may have had other causes.',
              cites: ['miller-2013-limonene-breast'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Could something else explain it?',
      blocks: [
        {
          type: 'text',
          pull: [1, 2],
          items: [
            {
              text: 'A study that followed people from birth to age 38 found that persistent cannabis use went with a decline in mental test scores, mostly in those who began as teenagers.',
              cites: ['meier-2012-iq'],
            },
            {
              text: 'Twin studies complicate that. Teenage users lost ground on verbal scores, but no more than their twin who did not use cannabis, which points to family background. That does not show heavy teenage use is safe.',
              cites: ['jackson-2016-twins-iq'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Did the main measure move?',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'Limonene lowered “anxious” and “paranoid” ratings after THC, but the difference on a standard anxiety scale was not significant (p = 0.08).',
              cites: ['spindle-2024-limonene-thc'],
            },
            {
              text: 'Beta-caryophyllene moved a food-addiction score by 1.5 points against 0.7 for placebo, a borderline result. Appetite, body composition and mental health did not differ.',
              cites: ['alizadeh-2022-bcp-food-addiction'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Who paid?',
      blocks: [
        {
          type: 'text',
          pull: [0],
          items: [
            { note: 'Funding does not make a result wrong. It is a reason to wait for a second team.' },
          ],
        },
        {
          type: 'list',
          items: [
            { text: 'The sleep trial was funded by a company in which several authors hold equity.', cites: ['wang-2025-cbd-terpenes-sleep'] },
            {
              text: 'All five trials in the lavender oil analysis were run by the oil’s maker, Dr. Willmar Schwabe. It also paid for the analysis, employs one author and has paid fees to most of the others.',
              cites: ['dold-2023-silexan-meta'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Did anyone else find the same?',
      blocks: [
        {
          type: 'text',
          pull: [1],
          items: [
            {
              text: 'One lab reported strong, selective binding of beta-caryophyllene to the CB2 receptor.',
              cites: ['gertsch-2008-bcp-cb2'],
            },
            {
              text: 'Two later papers found it weak or negligible.',
              cites: ['finlay-2020-no-entourage', 'wiley-2024-minor-cannabinoids-terpenes'],
            },
            {
              text: 'Reviews can clash too. One pooled eight trials and found that CBD reduced anxiety. Another, covering 54 trials of cannabinoids for many conditions, found no significant benefit for anxiety.',
              cites: ['han-2024-cbd-anxiety', 'wilson-2026-mental-health'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What did the review collect?',
      blocks: [
        {
          type: 'text',
          pull: [0, 0],
          items: [
            {
              text: 'A review inherits the quality of its studies. Pooled trials linked inhaled lavender to lower anxiety, but most of those trials had a high risk of bias.',
              cites: ['donelli-2019-lavender-meta'],
            },
            {
              text: 'And a careful review can still say nothing about people: one on the entourage effect covered 24 preclinical studies and no human trials.',
              cites: ['donzelli-2026-entourage-sr'],
            },
          ],
        },
      ],
    },
  ],
  next: ['entourage-effect', 'safety-signals'],
}
