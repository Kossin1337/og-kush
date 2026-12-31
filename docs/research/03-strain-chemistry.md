# Strain chemistry: what has been measured

**Status:** everything here comes from search-result extracts (`search-snippet`). Pages could not be opened, so check the numbers against the original tables before launch.

`data/strains.json` has 42 strains: 15 with numeric profiles and 27 with only a ranking of the top three terpenes.

## Studies that measured terpenes by strain name

| Study | Material | Method, unit | Used for |
|---|---|---|---|
| [Fischedick 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5436332/) | 233 samples, 30 cultivars, one California dispensary, one year | GC-FID, mg/g, mean ± SD, LOQ 0.4 mg/g | 14 numeric profiles |
| [Lee 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10745826/) | Leaves and flowers of hybrid cannabis | HS-GC/MS, µg/g, six terpenes only | White Widow |
| [Lewis, Russo & Smith 2018](https://www.thieme-connect.com/products/ejournals/html/10.1055/s-0043-122240) | Selected chemovars | HS-GC-MS, % | Note on Harlequin (one value) |
| [19 dried flowers, HS-SPME-GC-MS](https://pmc.ncbi.nlm.nih.gov/articles/PMC11622677/) | Includes Wedding Cake, White Widow, Northern Light, Jack Herer | % of peak area, n = 5 | Conflict notes only |
| [Zager 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6670104/) | Nine strains (Black Lime, Valley Fire, Mama Thai...) | % of dry weight | Not used: less-known names |
| [Oswald 2023](https://pubs.acs.org/doi/10.1021/acsomega.3c04496) | "Exotic" cultivars, incl. Gelato 33, Bubba Kush | GC-FID, µg/mg in the supplement | Not used: extracts were garbled |
| [Kaur 2023](https://www.mdpi.com/2297-8739/10/9/500) | Six strains, incl. Blue Dream | GC×GC-TOFMS, relative % | Not used: no absolute amounts |

mg/g, % of dry weight and % of peak area answer different questions. Nothing is averaged across studies. White Widow is in µg/g with six terpenes, so compare its proportions with other strains, not its amounts.

Rankings come from Leafly strain pages, which cite products tested in Leafly-certified labs. They are `community` sources with no amounts or sample counts in what we saw. Leafly says "pinene" without the isomer; we store the neutral id `pinene`, never guessing the form.

## How much one name varies

- **Within one dispensary (Fischedick):** Chemdog myrcene is 3.0 ± 3.2 mg/g, so the SD exceeds the mean. Trainwreck terpinolene is 9.6 ± 4.8. Blue Dream myrcene is 7.5 ± 2.8.
- **Across the US ([Smith 2022](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0267498)):** almost 90,000 samples from six states, 42,843 with terpene data, fall into three clusters: caryophyllene/limonene, myrcene/pinene and terpinolene/myrcene. Many of the 41 names compared were more consistent than chance, but labels did not reliably match chemistry.
  - Share of products in one cluster: Dogwalker OG 100%, Purple Punch 96%, Blue Dream 88.5%, Dutch Treat 85.9%.
  - Durban Poison was "consistently inconsistent" ([University of Colorado](https://www.colorado.edu/today/2022/05/19/whats-your-weed-label-doesnt-tell-you-much-study-suggests)).
- **Nevada ([Reimann-Philipp 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7480732/)):** 2,662 samples under 396 names formed only three terpene clusters.
- **Sources disagree:** White Widow is led by caryophyllene (Lee), terpinolene (19-flower study) or myrcene (Leafly). Gelato is led by limonene (Fischedick) or caryophyllene (Leafly).

**For the site:** label each visual "measured in *n* samples from one study" or "ranking only", and never present it as what a buyer's product contains. Ranking-only strains need a visibly different style with no implied amounts.

## Public datasets (none downloaded)

| Dataset | Contents | Licence seen in search | Caveat |
|---|---|---|---|
| [de la Fuente 2020, Mendeley Data](https://data.mendeley.com/datasets/6zwcgrttkp/1) | PSI Labs terpene and cannabinoid results; the paper used 443 tests of 183 cultivars | CC BY 4.0 | Results were collected from the PSI Labs website |
| [Cannlytics `cannabis_results`](https://huggingface.co/datasets/cannlytics/cannabis_results) | State and published lab results; one paper counts 808,407 rows | CC BY 4.0 | Uneven terpene coverage by state; names need cleaning |
| Smith 2022 cleaned data (GitHub `cjsmith015/phytochemical-diversity-cannabis`) | Data behind the paper | Not found; the article itself is CC BY | Access was declined for this project, so not opened |

## What would close the gaps

1. The full Fischedick Table 2, to verify 14 profiles and check for more cultivars.
2. The Mendeley or Cannlytics data, with the owner's approval, to compute medians, spread and *n* per name in one unit. This is the likeliest route to numbers for the 27 ranking-only strains.
3. The Oswald supplement and the full 19-flower table, for modern strains.
