# 04 · Competitors and product direction

**How this was made (31 Dec 2026):** from web-search excerpts, not hands-on use of the sites; no page was opened in full. Under the data contract everything here is `search-snippet`. *(Inference)* marks our own reasoning; "not seen" means no excerpt showed it, not that it is absent.

## 1. Competitors

| Site | Core and how strains/terpenes are shown | Evidence quality, praise and criticism | Copy / avoid *(inference)* |
|---|---|---|---|
| **Leafly** | Strain pages with reviews, effect percentages and a calm-to-energizing label ([example](https://www.leafly.com/strains/lavender)), plus parents and children. "Flower" icon: [diamond = THC, circle = CBD, size = potency, colour = terpene](https://www.leafly.com/news/cannabis-101/leaflys-new-marijuana-strain-flower-system) | Terpene data comes from [certified-lab products](https://www.leafly.com/strains/blue-dream). Critics: only [8 terpenes, 3 shown per strain](https://www.cannabisbusinesstimes.com/interviews-opinion/news/15697196/how-leaflys-new-cannabis-guide-will-impact-businesses-relationships-with-consumers-and-patients) (2019). App users report [outdated or wrong info](https://justuseapp.com/en/app/416456429/leafly-marijuana-reviews/reviews) | Copy: one visual grammar everywhere. Avoid: cloning the flower; averages without sample size or spread |
| **Weedmaps** | Marketplace first: [live menus, search by effect and flavour](https://weedmaps.com/wmpages/weedmaps-cannabis-app). Strain page shows [user-reported effect and flavour percentages](https://weedmaps.com/strains/og-kush) | User reports. An LA Times analysis estimated [up to 62% of dispensary reviews could be fake](https://www.newcannabisventures.com/weedmaps-cannabis-dispensary-reviews-are-gamed-according-to-the-l-a-times/) (disputed; old) | Copy: fast filters. Avoid: open reviews, paid listings |
| **AllBud** | Browse by effect, aroma and [**symptom**](https://www.allbud.com/marijuana-strains/symptom/anxiety?page=5); THC range, votes | Says a strain is ["ideal" for chronic pain and depression](https://www.allbud.com/marijuana-strains/sativa-dominant-hybrid/og); no clinical source seen | Copy: aroma browsing. Avoid: symptom → strain pages |
| **SeedFinder** | [40,000+ varieties](https://seedfinder.eu/en), breeder-specific entries, [genealogy trees](https://seedfinder.eu/en/strain-info/strawberry-diesel/lineage-genetics/genealogy) | Largest lineage source found; no accuracy audit found. Trustpilot is [mixed](https://ca.trustpilot.com/review/en.seedfinder.eu); users called the new tree [bloated on mobile](https://seedfinder.eu/en/board/thread/new-website.html) | Copy: ancestors plus descendants. Avoid: dense trees on phones |
| **Wikileaf** | Began as [price comparison](https://en.wikipedia.org/wiki/Wikileaf); pages lead with ["highest test" and average THC](https://www.wikileaf.com/strain/100-og-kush/) | No lab or method seen beside the figures | Avoid: THC as a score |
| **Hytiva** | Clean cards: THC, CBD and [lead terpene in mg/g](https://www.hytiva.com/strains/hybrid/gelato); also sells | "Lab report" block, but no lab or batch seen; one profile is [inferred from aroma](https://www.hytiva.com/strains/hybrid/cbd-kush) | Copy: real units. Avoid: guessed profiles |
| **CannaConnection** | [Parents, THC, terpenes, tree, breeder](https://www.cannaconnection.com/strains/skunk-1) on one page | The same page calls Skunk 1 both indica-dominant and balanced | Copy: page layout. Avoid: unresolved conflicts |
| **Strainprint** | Journal: symptom, severity, product, dose; [aggregated data is sold](https://hightimes.com/products/strainprint-app-can-actually-help-you-find-your-perfect-strain/) | Used in [peer-reviewed work](https://pmc.ncbi.nlm.nih.gov/articles/PMC9784598), but self-reported. Current status unknown | Avoid for now: storing health data |
| **Releaf** | Session tracker, [App Store](https://apps.apple.com/us/app/id1108402819) | Many papers; no comparison group and [authors employed by the app's owner](https://pmc.ncbi.nlm.nih.gov/articles/PMC6164964/) | Copy: show conflicts of interest on paper cards |
| **Phylos Galaxy** | 3D map of genetic relatedness | **Retired**, citing [the complexity of the 3D tool](https://phylos.freshdesk.com/support/solutions/articles/44002222535-is-the-galaxy-still-available-) and the end of testing. Growers [revolted](https://wweek.com/news/business/2019/04/24/an-ag-science-company-decided-to-launch-a-cannabis-breeding-program-oregon-growers-revolted) when it began breeding | Copy: the wonder. Avoid: 3D as the only route to data; unclear data use |
| **Kannapedia** | Genomic reports, [explorable tree](https://pmc.ncbi.nlm.nih.gov/articles/PMC11515022), [rarity and 20 closest relatives](https://help.medicinalgenomics.com/en/how-to-read-kannapedia-report) | Measured DNA, written for experts *(inference)* | Copy: "closest relatives". Link out to it |

**Why names need care.** Across ~90,000 US samples, labels did [not consistently match chemistry](https://pmc.ncbi.nlm.nih.gov/articles/PMC9119530/). Samples sold under one name showed [significant genetic differences](https://link.springer.com/10.1186/s42238-019-0001-1), and there is no official strain registry. A strain page therefore describes *samples sold under a name*, not a fixed product.

## 2. Feature matrix

● yes · ◐ partial · – not seen

| | Leafly | Weedmaps | AllBud | SeedFinder | Hytiva | Kannapedia | **Us (MVP)** |
|---|---|---|---|---|---|---|---|
| Strain search or browsing | ● | ● | ● | ● | ● | ● | ● |
| Terpene amounts with units | ◐ (ranked) | – | – | – | ● | – | ● |
| Sample size, spread, method shown | – | – | – | – | – | ◐ | ● |
| Lineage tree | ◐ (parents, children) | – | – | ● | – | ● (genetic) | ● |
| Confidence on each lineage link | – | – | – | – | – | – | ● |
| Papers linked to each claim, graded | – | – | – | – | – | – | ● |
| History map; 3D terpene view | – | – | – | – | – | – | ● |
| User reviews | ● | ● | ● | – | – | – | – |
| Shops, menus or orders | ● | ● | – | – | ● | – | – (deliberate) |

## 3. Gaps nobody fills *(inference from the matrix)*

1. **Claim-level evidence.** No strain site seen links each statement to a graded paper. A review of clinic sites found they [cite low-quality evidence and rarely discuss harms](https://jmir.org/2023/1/e45550/PDF).
2. **Honest uncertainty:** n, range, lab method, "no data".
3. **Lineage with confidence levels.** Leafly's [OG Kush page](https://www.leafly.com/strains/og-kush) lists Chemdawg and Hindu Kush as parents, while [its own article](https://www.leafly.com/news/strains-products/og-kush-marijuana-family-strains-appreciation) calls the parentage speculative.
4. **History as a story:** landraces → breeders → modern crosses on one map.
5. **A bridge** from strain to terpene molecule to papers, readable by non-chemists.

## 4. Sitemap

```
/                      Hero nugget, search, three entry points (strains, terpenes, history)
/strains               Filters: terpene, aroma, chemotype, era, origin
/strains/[id]          Profile + n + spread · 3D terpene view · lineage · papers · sources
/terpenes  /terpenes/[id]   Molecule, aroma, evidence by level, strains rich in it
/history               Map + timeline + lineage graph (list view as fallback)
/research  /research/[id]   Paper library: evidence level, terpene, year, limitations
/learn/[slug]          Guides
/compare               Phase 2
/methodology  /data    Grading rules, corrections log, downloads with licences
/about  /legal/*       Funding, reviewers, disclaimer, privacy, terms
```

## 5. Features by priority *(recommendations)*

**MVP**
1. Strain, terpene and paper pages built from `data/*.json`; every fact shows its source and verification level.
2. Evidence badge with a fixed scale; animal and lab results visibly separated from human ones.
3. Terpene fingerprint: one 2D glyph used everywhere, plus the three.js version on the strain page. Our own design, with "no data" as a real state.
4. History map and lineage graph; dashed lines for disputed links.
5. Hero nugget: poster image first, 3D loaded after. It needs a pause control, because [auto-motion over five seconds must be stoppable](https://www.w3.org/WAI/WCAG20/Understanding/pause-stop-hide.html), and should respect [reduced motion](https://www.w3.org/WAI/WCAG22/Techniques/css/C39).
6. Search, filters, age gate, methodology page, corrections contact.

**Phase 2:** compare tool; "chemically similar" strains; open dataset; named medical reviewer; Polish and German versions after legal review.

**Phase 3:** lab-report upload; genetic data links; moderated aroma notes; public API.

**Not planned:** sales, dispensary ads, symptom → strain recommendations, symptom journals.

## 6. SEO basics

- Google holds health topics to a [higher trust standard](https://developers.google.com/search/docs/fundamentals/creating-helpful-content): use bylines, reviewer names, sources and dates.
- **Strain pages:** `Article` + `BreadcrumbList`, in JSON-LD ([supported types](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)). Avoid `Product`, as we sell nothing *(inference)*. Never import others' ratings: [aggregating from other sites is against the guidelines](https://developers.google.com/search/docs/appearance/structured-data/review-snippet).
- **`/data`:** `Dataset` markup, which feeds [Dataset Search only](https://developers.google.com/search/docs/appearance/structured-data/dataset). **Skip FAQ markup as a tactic:** those rich results [reportedly ended in May 2026](https://www.searchenginejournal.com/google-drops-faq-rich-results/574429/).
- **Age gate:** an overlay on the same URL; Google advises [letting verified Googlebot through](https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials?authuser=1).
- Server-render all text; one canonical page per strain, aliases included; `noindex` pages without sourced data *(inference)*.

## 7. Legal and compliance — ⚠ every point needs a lawyer's review

**Medical claims, EU.** This is the largest risk, because linking a cannabis strain to a named condition is exactly what these rules target *(inference)*. State findings on paper and terpene pages, with limits and harms, never as a benefit of a strain.
- EU law bans public advertising of [prescription-only and narcotic medicines](https://www.legislation.gov.uk/eudr/2001/83/article/88). In *Damgaard*, the EU Court held that information from an [independent third party, even a journalist, can count as advertising](https://fra.europa.eu/en/caselaw-reference/cjeu-c-42107-judgment).
- **Germany:** in March 2026 the top civil court found a platform breached the ban by [naming medical cannabis together with specific conditions](https://www.taylorwessing.com/en/insights-and-events/insights/2026/03/bgh-urteil-zur-publikumswerbung-fuer-medizinisches-cannabis) and showing benefits in isolation. That platform referred patients to treatment; we would not, so our risk is probably lower *(inference)*. Consumer cannabis has a [separate ad and sponsorship ban](https://www.buzer.de/6_KCanG.htm), with [fines up to €30,000](https://www.mags.nrw/system/files/media/document/file/anlage_bussgeldkatalog.pdf).

**Poland.** [Art. 20](https://lexlege.pl/ustawa-o-przeciwdzialaniu-narkomanii/art-20/) of the drug-addiction act bans advertising *and promotion* of narcotic drugs; [art. 68](https://lexlege.pl/ustawa-o-przeciwdzialaniu-narkomanii/art-68/) allows a fine, restriction of liberty or up to one year in prison. Pharmaceutical law [art. 57](https://lexlege.pl/prawo-farmaceutyczne/art-57/) bans public advertising of prescription medicines. **Open:** no ruling was found on educational cannabis sites, nor on whether art. 57 covers cannabis flower, which is dispensed as a [pharmacy-compounded medicine](https://www.prawo.pl/zdrowie/status-prawny-medycznej-marihuany-w-polsce-od-1-listopada-2017-r,238377.html). Promotional tone, brand links and affiliate deals would raise the risk *(inference)*.

**United States.** Health claims need [competent and reliable scientific evidence](https://www.ftc.gov/news-events/news/press-releases/2019/04/ftc-joins-fda-sending-warning-letters-companies-advertising-selling-products-containing-cannabidiol); FTC guidance [generally expects randomised human trials](https://www.cooley.com/news/insight/2023/2023-03-02-ftc-revises-health-products-compliance-guidance). FDA has treated [website pain-relief claims as drug claims](https://www.foodsafetynews.com/2024/08/fda-warns-company-over-delta-8-thc-product-violations/). The letters found went to sellers, so a non-seller is less exposed until it takes affiliate money *(inference)*.

**Age gate.** Rules vary. Maryland requires a check for [21+ before content is shown](https://cannabis.maryland.gov/Documents/2025_PDF_Files/Bulletins/Age%20Verification%20Requirements%20for%20Websites%20and%20Social%20Media.pdf). Whether non-sellers are covered is unclear; adopt a neutral date-of-birth gate anyway, without storing the date *(inference)*.

**Reusing data**

| Source | What the excerpts say | Our rule *(inference)* |
|---|---|---|
| Leafly | [Personal, non-commercial use](https://www.leafly.com/company/tos); its [business agreements](https://www.leafly.com/info/us-brands-msa) ban scraping (consumer clause not confirmed) | No scraping, copied text, images or icons. Cite single facts only |
| SeedFinder | [Database rights claimed; prior consent needed](https://seedfinder.eu/es/legal-notice); API [ended July 2024](https://seedfinder.eu/en); photos seen under [CC BY-NC-SA](https://seedfinder.eu/en/strain-info/chronic/serious-seeds/gallery/1219462405) | Ask permission. No bulk extraction |
| PLOS ONE 2022 | [Article is CC BY; data on GitHub](https://pmc.ncbi.nlm.nih.gov/articles/PMC9119530/) | Best terpene base; check the dataset's own licence |
| Cannlytics | [CC BY 4.0 on one card](https://huggingface.co/datasets/cannlytics/cannabis_tests), a different licence on another | Usable with credit once clarified |

EU database right can block taking a substantial part of a public database [where it harms the maker's investment](https://www.twobirds.com/en/insights/2021/uk/cv-online-latvia-cjeu-complicates-the-enforcement-of-database-rights). Lineage gathered link by link from several sources is safer than copying one tree *(inference)*.

**Privacy.** Washington's health-data law is broad, and a dispensary has been [sued over website trackers](https://www.mondaq.com/unitedstates/topics/1707726/cannabis-retailer-sued-under-my-health-my-data-act) (an allegation, not a ruling). Use cookieless analytics and no accounts in the MVP *(inference)*. GDPR was not researched here.
