import type { Guide } from '../types'

export const whatAreTerpenes: Guide = {
  slug: 'what-are-terpenes',
  title: 'What terpenes are',
  question: 'What gives cannabis its smell, and does it do anything else?',
  answer: [
    { note: 'Terpenes are aroma molecules found in many plants, from citrus peel to black pepper. Cannabis carries a mix of them.' },
    {
      text: 'Whether they do more than smell is still being tested. For humulene, a review of 340 articles found no clinical study at all.',
      cites: ['dalavaye-2024-humulene-review'],
    },
  ],
  sections: [
    { heading: 'Two sizes, many smells', blocks: [{ type: 'figure', id: 'terpene-sizes' }] },
    {
      heading: 'Only part of the smell',
      blocks: [
        {
          type: 'list',
          items: [
            {
              text: 'The “skunk” smell was traced to a family of sulfur compounds, not to terpenes.',
              cites: ['oswald-2021-vsc-skunk'],
            },
            {
              text: 'In 31 cannabis concentrates, varieties that smelled very different had similar terpenes. Trace compounds made the difference.',
              cites: ['oswald-2023-exotic-aroma'],
            },
            {
              text: 'Across 91 samples, terpinolene was the only compound with a consistent link to a smell.',
              cites: ['isaacson-2025-aroma-lexicon'],
            },
          ],
        },
      ],
    },
    {
      heading: 'What is in a cannabis flower',
      blocks: [
        {
          type: 'text',
          pull: [2, 0],
          items: [
            {
              text: 'One lab detected 26 terpenes in the leaves and flowers of hybrid cannabis. The same six turned up in every sample, but in different proportions.',
              cites: ['lee-2023'],
            },
            {
              text: 'High-THC plants from one California dispensary sorted into five major terpene groups. Some cultivars were distinct, while others blended into each other.',
              cites: ['fischedick-2017'],
            },
            {
              text: 'The mix does not last. In a storage study, terpenes in flowers fell clearly within four months at every temperature tested, and ground flowers held less than whole ones.',
              cites: ['milay-2020-storage'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Where each one has been studied',
      blocks: [
        { type: 'figure', id: 'tested-matrix' },
        {
          type: 'text',
          items: [
            {
              text: 'Read the people column with care. The pooled trials behind linalool’s anxiety results used lavender oil, which is only partly linalool.',
              cites: ['dold-2023-silexan-meta', 'donelli-2019-lavender-meta'],
            },
            {
              text: 'Several other human trials tested oral capsules, such as geraniol with ginger for irritable bowel syndrome or eucalyptol for asthma. They say nothing about smoking or vaping cannabis.',
              cites: ['ricci-2022-geraniol-ibs', 'juergens-2003-cineole-asthma'],
            },
          ],
        },
      ],
    },
    {
      heading: 'Is one of them a cannabinoid?',
      blocks: [
        {
          type: 'text',
          pull: [2],
          items: [
            {
              text: 'In 2008, one team reported that beta-caryophyllene binds to the CB2 receptor and switches it on.',
              cites: ['gertsch-2008-bcp-cb2'],
            },
            {
              text: 'Later teams found a possible weak interaction, or negligible binding.',
              cites: ['finlay-2020-no-entourage', 'wiley-2024-minor-cannabinoids-terpenes'],
            },
            { note: 'Treat “dietary cannabinoid” as an open question, not a settled fact.' },
          ],
        },
      ],
    },
  ],
  next: ['read-a-terpene-profile', 'safety-signals'],
}
