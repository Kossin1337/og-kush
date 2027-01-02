# Strain chemistry: what has been measured

**Status (2 January 2027):** 66 of 81 profiles were checked cell by cell against the table in the open article (`full-text`). The other 15 still come from search excerpts (`search-snippet`): NCBI does not offer the text of Zager 2019 and Booth 2020 for download, and the Oswald 2023 values are in a supplement we could not open.

`data/strains.json` has 133 strains: 81 with numeric profiles and 52 with only a ranking of the main terpenes.

## Studies that measured terpenes by strain name

| Study | Material | Method, unit | Used for |
|---|---|---|---|
| [Fischedick 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5436332/) | 233 samples, 30 cultivars, one California dispensary, one year | GC-FID, mg/g, mean ± SD of separate samples, LOQ 0.4 mg/g; weighed as bought, with 6–14% moisture | 30 profiles |
| [Zager 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6670104/) | Flower buds of nine strains | % of dry weight, mean ± spread; not seen: method, n, and whether the spread is SD | 8 profiles |
| [Booth 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7479917/) | Flowers of six strains, three clones each (the survey of 32 seed sources measured leaves) | GC-MS, µg/g dry weight, SD of nine samples; mirror-image forms listed separately, added up here | 6 profiles |
| [JAFC 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11212042/) | Six commercial cultivars | GC-MS, mg/g; one sample per cultivar, tested three times; the table lists only the most abundant terpenes | 6 incomplete profiles |
| [Janta 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11622677/) | 19 dried flowers obtained in Thailand, one per name | HS-SPME-GC-MS, % of peak area; each flower tested five times, so ± is the SD of repeat tests | 13 profiles, and 3 further measurements |
| [Lee 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10745826/) | Seven dried flower samples, one per strain | HS-GC/MS, µg/g; 26 terpenes detected, six given as amounts. The paper does not explain its ± or say whether weights are dry | 3 profiles |
| [Oswald 2023](https://pubs.acs.org/doi/10.1021/acsomega.3c04496) | Rosin extracts of "exotic" cultivars | Supplement Table S12, µg/mg of extract | Pure Guava |
| [Pereira Francisco 2024](https://hal.inrae.fr/hal-04725104v1) | Five Bedrocan medical varieties | GC-MS + GC-FID, µg/100 mg; one to three values each | 5 rankings |
| [Kaur 2023](https://www.mdpi.com/2297-8739/10/9/500) | Six strains | GC×GC-TOFMS, relative % | A note on Pink Kush |
| [Baron 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5968020/) | 15 strains sold by the Canadian producer Tilray, which measured them itself | %, no method, number of samples or moisture given; eight terpenes only | 11 profiles, and 4 further measurements |
| [Pavlovic 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6822994/) | Hemp: Finola and Futura 75, five samples each, Italian Alps | HS-SPME-GC-MS, µg/g against one added compound, so a rough amount | 2 profiles |
| [Pellati 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6222702/) | Hemp: six varieties, one sample each | HS-SPME-GC-MS, % of peak area | Carmagnola |
| [Satyal 2014](https://scholarworks.umass.edu/jmap/vol3/iss1/3/), [Kabdy 2024](https://iris.uniroma1.it/retrieve/46e25df1-4879-4797-bcf0-fa5a4691ff46/Kabdy_Chemical_2024.pdf) | Wild Nepalese plants; Moroccan Beldiya | % of distilled essential oil | Rankings for Nepalese and Moroccan Beldiya |
| [Lewis, Russo & Smith 2018](https://www.thieme-connect.com/products/ejournals/html/10.1055/s-0043-122240) | Selected chemovars | HS-GC-MS, % | Note on Harlequin (one value) |

**What `n` means:** the number of flower samples, never the number of repeat tests. It is 1 for Janta, Lee and JAFC, and unknown for Zager and Oswald.

**Limonene in Trainwreck and Jack Herer** may include some beta-phellandrene: Fischedick says the two peaks overlap in such cultivars.

mg/g, % of dry weight, % of peak area and amounts in an extract answer different questions. Nothing is averaged or converted across studies. Compare proportions between studies, never amounts.

**Two less familiar terpenes lead four profiles**, and usual lab panels may not list them:

- `selina-3-7-11-diene` is the largest signal in Purple Punch (18.29%) and Northern Lights (10.08%), and second in Amnesia Haze (17.81%), Super Silver Haze (11.70%) and Wedding Cake (10.10%). It also led the one Skywalker OG flower in Janta (24.38%), but our Skywalker OG profile now uses Fischedick's six samples. JAFC 2024 and Booth 2020 call it eudesma-3,7(11)-diene; [ChemSpider](https://www.chemspider.com/Chemical-Structure.4937879.html) lists both names for one compound.
- `farnesene` is the largest amount in Gabriola (3.1 mg/g) and Tangerine Dream (2.21 mg/g), and second in Alien Dawg. It always means (E)-beta-farnesene, the form both studies name.
- Janta reports a different compound, (Z,E)-alpha-farnesene, at 0.26% to 2.69% in the flowers we use. We left it out of the profiles.
- In the MAC ranking, CannMenus does not say which farnesene it means.

**When a study counts as a profile:** we need at least four terpene values. With fewer, shares would look far more complete than they are, so the strain is stored as a ranking and the values go in its notes.

## Found and left out (January 2027)

- **Mint Chocolate Chip** (Myers 2021): all terpenes together come to about 0.03% of the weight, some sixty times less than in other flower. It could be an error of scale.
- **Chung Sam** (Lee 2023): six amounts only, and we cannot tell which variety is meant.
- **Banana Glue and Geta Fix** (Janta 2024): the first is printed as "Banana Gule", and we could not tie either name to a known strain.
- **THC of Black Tuna** (Baron 2018): the table prints 21.8% THCA next to 0.2% THC, which looks like a printing error.

## Optional fields

- `otherProfiles`: the same name measured by another lab, each with its own paper and a `note`. Four strains have them. The page shows them under each other and never averages them.

- `terpeneProfile.spread`: standard deviations as `{ terpeneId: sd }`, in the unit of the profile. Seven profiles have none, and five have gaps: mirror-image forms we added up, or a spread we could not see.
- `terpeneProfile.sources`: the study as a source entry. `sourceIds` stays empty until the paper is in `papers.json`.
- `aromas` and `aromaSources`: short smell words (91 strains), see below.
- `cannabinoids`: THC and CBD (30 strains: 25 from published lab tables, 5 standardised Bedrocan products), see below.
- THCA and CBDA from Zager 2019 and JAFC 2024 are in the notes, because the acids are not THC or CBD.

## THC and CBD

40 strains have a figure. 25 come from lab tables we opened; the other 15 are older entries seen only in search excerpts, mostly breeder, shop-guide and Hytiva figures. Only the Bedrocan ranges among those come from a public authority.

| Study | Strains | What was measured |
|---|---|---|
| [Schwabe 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10096267/) | 7 | Total THC of dry weight by HPLC, in flower bought in Colorado shops. Mean of 23 samples: 15%, well below the labels |
| [Baron 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5968020/) | 7 | THC, THCA, CBD and CBDA. The paper gives no method or sample count, and the grower, Tilray, did the testing |
| [Gilbert & DiVerdi 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5798829/) | 4 | THC by GC-FID, one shop sample each, weighed as bought |
| [Swiss greenhouse study 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9061671/) | 3 | THCA and THC by HPLC with mass spectrometry, three plants each. We worked out the totals (THC + 0.877 × THCA) |
| [Richins 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6056047/) | 2 | THC and CBD of dry weight by GC-FID, greenhouse plants |
| [Light trial 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10004775/) | 2 | Total THC, five plants each. Rounded figures from the text |

Each strain uses one study; disagreements are in its notes. They can be large: Green Crack held 14.9% in a shop sample and 20.3% in greenhouse plants.

Fischedick 2017 says only that all its samples held over 10% THC. Janta 2024 and Lee 2023 measured no THC. Wishart 2024 gives only THCA per cultivar, so it stays in the notes.

## Smells

91 strains have smell words. They are descriptions, not measurements.

- **Research (7 strains):** sniff panels for OG Kush, Durban Poison, Blue Dream ([2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9651054/)), Alien Dawg, G13 and Lamb's Bread ([2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5798829/)), and Oswald 2023 for Dogwalker OG.
- **Leafly (45 strains):** our choice of words from the page text, or the flavors its reviewers picked most, each with at least 15 votes. The source title says which. Flavor votes are about taste as well as smell.
- **The other 39** come from breeders, press or community pages.
- **No smell (21 strains):** no Leafly page, too few votes, or a name that may be a different plant (Cherry Blossom).

## Rankings

39 of the 57 rankings start from Leafly strain pages. We opened all of these pages, and every stored order matches. The pages give no amounts or sample counts. They are `community` sources. The others rest on papers, breeders (Sensi Seeds, ACE Seeds), CannMenus averages, Hytiva single reports or strain guides. If a source says only "pinene", we store the neutral id `pinene`, never guessing the form.

## How much one name varies

- **Within one dispensary (Fischedick):** Chemdog myrcene is 3.0 ± 3.2 mg/g, so the SD exceeds the mean. Trainwreck terpinolene is 9.6 ± 4.8. Blue Dream myrcene is 7.5 ± 2.8.
- **Across the US ([Smith 2022](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0267498)):** almost 90,000 samples from six states, 42,843 with terpene data, fall into three clusters: caryophyllene/limonene, myrcene/pinene and terpinolene/myrcene. Many of the 41 names compared were more consistent than chance, but labels did not reliably match chemistry.
  - Share of products in one cluster: Dogwalker OG 100%, Purple Punch 96%, Blue Dream 88.5%, Dutch Treat 85.9%.
  - Durban Poison was "consistently inconsistent" ([University of Colorado](https://www.colorado.edu/today/2022/05/19/whats-your-weed-label-doesnt-tell-you-much-study-suggests)).
- **Nevada ([Reimann-Philipp 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7480732/)):** 2,662 samples under 396 names formed only three terpene clusters.
- **Sources disagree:** the leading terpene depends on who measured.

| Strain | One source | Another source |
|---|---|---|
| White Widow | Caryophyllene (Lee) | Terpinolene close behind (Janta); myrcene (Leafly) |
| Gelato | Limonene (Fischedick) | Caryophyllene (Leafly) |
| Sour Diesel | Limonene (Fischedick) | Myrcene (Zager) |
| Skywalker OG | Myrcene (Fischedick, six samples) | Selina-3,7(11)-diene, then caryophyllene (Janta, one flower) |
| Granddaddy Purple | Caryophyllene (Janta, one flower) | Myrcene (Leafly; Fischedick's "Purple" class) |
| Amnesia Haze, Super Silver Haze | Caryophyllene (Janta, one flower each) | Myrcene (Leafly) |
| Tangerine Dream | Farnesene, then myrcene (JAFC 2024) | Limonene (breeder) |
| Panama Red | Myrcene (Leafly) | Terpinolene (ACE Seeds, Panama line) |
| Super Skunk | Myrcene (Sensi Seeds report) | Caryophyllene (Sensi Seeds article) |

**For the site:** label each visual "measured in *n* samples from one study" or "ranking only", and never present it as what a buyer's product contains. Ranking-only strains need a visibly different style with no implied amounts.

## Public datasets (none downloaded)

| Dataset | Contents | Licence seen in search | Caveat |
|---|---|---|---|
| [de la Fuente 2020, Mendeley Data](https://data.mendeley.com/datasets/6zwcgrttkp/1) | PSI Labs terpene and cannabinoid results; the paper used 443 tests of 183 cultivars | CC BY 4.0 | Results were collected from the PSI Labs website |
| [Cannlytics `cannabis_results`](https://huggingface.co/datasets/cannlytics/cannabis_results) | State and published lab results; one paper counts 808,407 rows | CC BY 4.0 | Uneven terpene coverage by state; names need cleaning |
| Smith 2022 cleaned data (GitHub `cjsmith015/phytochemical-diversity-cannabis`) | Data behind the paper | Not found; the article itself is CC BY | Access was declined for this project, so not opened |

## What would close the gaps

1. The original tables of Zager 2019 and Booth 2020, and the Oswald 2023 supplement. NCBI lets people read the first two in a browser but does not offer them for download, so someone should check them by hand.
2. The [Bedrocan terpene sheets](https://bedrocan.com/wp-content/uploads/bedrocan-terpene-profile.pdf) and the full Pereira Francisco table, to turn five medical varieties into full profiles.
3. The Mendeley or Cannlytics data, with the owner's approval, to compute medians, spread and *n* per name in one unit. This is the likeliest route to numbers for the ranking-only strains.
4. Any readable data for landraces. Nothing usable was found for Kerala, Lebanese, Mazar-i-Sharif, Oaxacan and most others in `lineage.json`, so they have no strain entry.
5. Type labels for most new strains. They are `null` because no source had been seen. The Leafly pages we have now opened give a label for most of them.
