# Terpenes and medicine: what the evidence supports

**In short:** we found no trial showing that a terpene, taken as part of cannabis, treats a medical condition. The best human evidence is for oral lavender oil, which is a different product. Most other terpene claims rest on mice or cells. Cannabis medicines themselves have solid evidence for a few uses only. Several harms are well documented too, though many of those studies are observational.

Papers are cited by their id in `data/papers.json`. **64 of the 126 were read in full text** (methods, results, limits and funding), 55 were checked against the abstract on PubMed, and 7 only through search excerpts (see `06-validation.md`). The `verification` field of each paper says which. For papers below full text, read the paper before quoting a number in public copy.

## Best supported

| Claim we can make | Evidence | Caveat |
|---|---|---|
| Oral lavender oil (Silexan) reduces anxiety versus placebo | Meta-analysis of 5 trials: response rate ratio 1.34 (`dold-2023-silexan-meta`) | About 37% linalool. Not linalool alone, not inhaled, not cannabis. All five trials were run by the maker, Schwabe, which also paid for the analysis, employs one author and has paid fees to most others. Results varied a lot between trials |
| Strain names and indica/sativa labels are poor guides to chemistry | 396 names, 3 types by terpenes, two when cannabinoids are counted too (`reimann-philipp-2020-nomenclature`); the labels do not separate the chemical types in 42,843 samples (`smith-2022-phytochemical-diversity`); no genome-wide indica/sativa split (`watts-2021-labels-genetics`) | Labels are not pure noise: myrcene explained 21.2% of the variation in labelling, products high in terpinolene were called sativa about twice as often as expected, and most of 41 strain names were more consistent than chance |
| Strongly heated terpenes form toxicants | Methacrolein and, at the highest temperature and not from linalool, benzene in simulated dabbing (`meehan-atrash-2017-dabbing`, `meehan-atrash-2019-aerosol`) | Lab measurements, no health outcomes. Modelled risk was still lower than for smoking |
| Oxidized limonene, linalool and geraniol can cause skin allergy | 5.0% and 5.9% of 4,731 patch-tested patients (`audrain-2014-oxidized-terpenes-allergy`); 3% to 8% of 1,476 for geraniol, depending on test strength (`hagvall-2018-oxidized-geraniol`) | Dermatology patients, skin contact only |

## Early or weak

- **Limonene and THC anxiety:** 15 mg vaporized d-limonene lowered "anxious" and "paranoid" ratings after 30 mg THC. Only 12 people received that dose, and the STAI-S anxiety scale missed significance (p = 0.08) (`spindle-2024-limonene-thc`). That session was added partway through and always came last, so its order was not randomized. The paper disagrees with itself on THC in the blood: the results section reports more of it with 15 mg limonene, the abstract no change. It is promising but needs replication.
- **Beta-caryophyllene and CB2:** one lab found strong, selective CB2 binding (`gertsch-2008-bcp-cb2`). Later work found it weak (`finlay-2020-no-entourage`) or negligible (`wiley-2024-minor-cannabinoids-terpenes`). It eased pain in mice (`klauke-2014-bcp-pain`). Two human trials exist in our data: one on food addiction with a borderline result (`alizadeh-2022-bcp-food-addiction`), and one in 66 people with *H. pylori* that did not clear the infection (`shim-2019-bcp-hpylori`). Nausea and stomach pain improved in the group taking it, but the abstract does not say clearly whether they improved more than with placebo.
- **Inhaled lavender:** linked to lower anxiety, but most trials had a high risk of bias (`donelli-2019-lavender-meta`).
- **Myrcene and sedation:** it lengthened drug-induced sleep in mice at 200 mg/kg (`do-vale-2002-myrcene`), while 1 g/kg by mouth changed nothing in another rodent study (`myrcene-1991-neurobehavioral`). A pilot in 10 men found worse divided attention in a driving simulator, but did not measure sleep (`johnson-2023-myrcene-driving`).
- **CBD plus terpenes for insomnia:** 1.3 percentage points more slow-wave and REM sleep than placebo. With no CBD-only arm, the terpenes' share is unknown (`wang-2025-cbd-terpenes-sleep`).
- **Myrcene and pain:** it eased pain in rats and mice (`mcdougall-2022-myrcene-arthritis`, `alayoubi-2025-myrcene-neuropathic`, `schwarz-2025-terpene-blends`). Female mice avoided the place where they were given it. In one of the mouse studies only 100 and 200 mg/kg worked in both sexes. No human trial was found.
- **Geraniol:** one trial in 56 people with irritable bowel syndrome: 52.0% responded, against 16.7% on placebo (`ricci-2022-geraniol-ibs`). By subtype, the gain was significant only in mixed IBS. The capsules were mostly ginger powder, the maker paid for the trial, it stopped early, and it is not cannabis.
- **Smelling single terpenes:** small body-signal changes in 24 people for linalool (`hoferl-2006-linalool-stress`) and 13 for alpha-pinene (`ikei-2016-pinene-hrv`). Neither measured felt anxiety. PubMed tags the linalool study as a randomized trial, but its abstract describes neither randomization nor a placebo.
- **Limonene and breast cancer:** it reached breast tissue in 43 women, without a placebo group or any sign of benefit to patients (`miller-2013-limonene-breast`). One growth marker (cyclin D1) fell, but the way tissue was handled could explain that. Do not present this as a treatment.
- **Eucalyptol, borneol:** small to mid-sized trials outside cannabis, in asthma, COPD and pain after surgery (`juergens-2003-cineole-asthma`, `worth-2009-cineole-copd`, `wang-2017-borneol-analgesia`).
- **Humulene, terpinolene, ocimene, nerolidol, guaiol, camphene:** no human trial of any of them alone in our search. A mixed terpene medicine with camphene, borneol, pinene and eucalyptol (Rowatinex) has been tested for urinary stones. Pooled trials favoured it over placebo, but not over the usual drugs (`chua-2013-terpene-stones`), and a [90-person trial](https://pubmed.ncbi.nlm.nih.gov/20535638/) found no significant effect. This says nothing about camphene alone. A review of 340 humulene papers found no clinical study (`dalavaye-2024-humulene-review`).

## The entourage effect: unproven

| For | Against |
|---|---|
| Hypothesis set out in `russo-2011-taming-thc` | No terpene effect at CB1/CB2 in two labs (`santiago-2019-absence-entourage`, `finlay-2020-no-entourage`) or at TRPA1/TRPV1 (`heblinski-2020-trp`) |
| Terpenes activated CB1, some with synergy, in frog egg cells (`raz-2023-cb1-synergy`; four authors work for a cannabis company, Bazelet). The same lab extended this to CB2 (`raz-2026-cb1-cb2-synergy`; three authors work for the same company) | Terpenes did not make THC more potent in rats; humulene made it slightly less so at one dose (`carey-2024-terpenes-thc-rats`). In cultured nerve cells, four of five terpenoids had no notable effect (`dvorakova-2022-neurons`) |
| Cannabinoid-like effects in mice at 50 to 200 mg/kg by injection (`lavigne-2021-cannabimimetic`). Pain relief in mice did not depend on the CB1 receptor, and over the whole test only geraniol clearly beat the dummy injection (`schwarz-2024-terpenes-pain`) | Alpha-pinene did not protect memory from THC in people (`pinene-thc-2025-memory`) |
| In rats, limonene eased THC attention problems, but only at the lower THC dose (`moore-2026-pinene-limonene-attention`) | In the same rats, a high dose of alpha-pinene made attention worse, while lower doses eased some effects. CBD did not protect drivers from THC (`arkell-2020-driving`) or reliably soften its mental effects (`hindley-2020-thc-symptoms`) |
| Limonene lowered ratings of THC anxiety in 12 people (`spindle-2024-limonene-thc`) | Reviews call it unproven (`andre-2024-entourage-review`), limited and inconsistent in preclinical work (`donzelli-2026-entourage-sr`, human trials out of scope), and in human trials absent or linked to worse THC effects. Nearly all those trials tested CBD, only a handful terpenes (`cogan-2026-entourage-clinical`) |

Fair wording for the site: "Some terpenes may change how THC feels. In people, one small study found this for limonene at a high dose; another found no effect for alpha-pinene."

## Strains, labels and smell

- **Names:** products sold under one name can differ in DNA (`schwabe-2019-strain-reliability`, `sawler-2015-genetic-structure`) and in terpenes (`booth-2020-terpene-variation`). Classing by chemistry was proposed in 2012 (`hazekamp-2012-chemovar`), although the two names in that study did separate chemically.
- **Number of compounds:** the public database behind `wishart-2024-commercial-cannabis` lists 891 compounds detected in cannabis. The 6,331 others are predictions, so do not say that cannabis "contains thousands of compounds" on that basis.
- **Measured strain profiles** come from studies that used different units and few samples (`janta-2024-volatilomics`, `zager-2019-gene-networks`, `wishart-2024-commercial-cannabis`). Do not compare numbers between them.
- **THC labels:** in Colorado, 56.7% of flower was within 15% of its label, against 96.0% of concentrates (`giordano-2025-label-accuracy`). Another study found flower about 23% below the lowest label value (`schwabe-2023-inflated-thc`). We found no study of whether terpene labels are accurate.
- **Storage:** terpenes in flowers fell clearly within four months at every temperature tested, and deep freezing was generally worst (`milay-2020-storage`). The advice to keep whole flower at 4 °C weighs terpenes and cannabinoids together. In olive oil, terpenes could not be measured. Whole flower was also more stable than extracts under heat and UV light (`raeber-2025-terpene-stability`). A strain's listed profile may not match an old jar.
- **Smell:** the skunk note comes from sulfur compounds, not terpenes (`oswald-2021-vsc-skunk`). Trace compounds separate exotic aromas (`oswald-2023-exotic-aroma`). Terpenes were weak predictors of smell; terpinolene was the exception (`isaacson-2025-aroma-lexicon`).
- **Origins:** genomes point to first domestication in East Asia in the early Neolithic, about 12,000 years ago, with a range of about 6,500 to 15,700 (`ren-2021-domestication`). This does not verify any modern strain's family tree.

## Cannabis medicine: what trials show

These trials mostly used measured medicines, not dispensary flower. No result can be assigned to a strain.

| Use | Evidence level | What it shows |
|---|---|---|
| Certain rare epilepsies | Strong for purified CBD | Seizures fell more than with placebo in Dravet syndrome (`devinsky-2017-dravet`, `miller-2020-dravet`), Lennox-Gastaut syndrome (`devinsky-2018-lennox-gastaut`, `thiele-2018-lennox-gastaut`) and tuberous sclerosis (`thiele-2021-tuberous-sclerosis`). They fell by 17% to 27% with placebo too in the last four. GW, the maker, paid for three of the trials, and three authors of each of the other two worked at GW companies. An umbrella review agrees (`solmi-2023-umbrella`) |
| Spasticity in multiple sclerosis | Moderate, short term | Nabiximols probably helps (`filippini-2022-cochrane-ms`) |
| Nausea from chemotherapy | Low to moderate | Better than placebo in old trials, but more people quit because of side effects (`smith-2015-cochrane-cinv`). As an add-on in a modern trial, no vomiting and no rescue medicine in 24% vs 8% (`grimison-2024-cinv`) |
| Chronic pain | Moderate to high that the effect is small | Small to very small benefit, with more dizziness (`wang-2021-chronic-pain`) |
| Nerve pain | Low or very low | No clear evidence of major relief (`ates-2026-cochrane-neuropathic`) |
| Sleep | Mixed | Small benefit in people with chronic pain: 8 percentage points more slept noticeably better, and where the pain was not from cancer, 19 more had noticeably less disturbed sleep (`aminilari-2022-sleep`). CBD did not beat placebo on insomnia severity (`narayan-2024-cbd-insomnia`). One THC and CBD dose shortened sleep and left people slightly sleepier the next day (`suraev-2026-thc-cbd-sleep`) |
| Anxiety, PTSD | Conflicting or null | No significant benefit in the largest review (`wilson-2026-mental-health`) or a PTSD trial (`bonn-miller-2021-ptsd`). The largest review also found more craving in people with cocaine use disorder. A smaller CBD review was positive (`han-2024-cbd-anxiety`) |

## Harms: give them equal space

| Harm | What the evidence shows | Limits |
|---|---|---|
| Dependence | About 22% of users have a cannabis use disorder (`leung-2020-cud`); 17.1% vs 8.6% after 12 weeks with a medical card (`gilman-2022-card-trial`) | Card trial was single-blind, and people knew whether they had their card |
| Psychosis | Daily use: about 3 times the odds; daily strong cannabis: nearly 5 times (`di-forti-2019-psychosis`, `petrilli-2022-potency`). One THC dose caused brief symptoms in healthy people (`hindley-2020-thc-symptoms`) | The long-term link is observational |
| Teenage use | Higher odds of later depression, suicidal thoughts and suicide attempts (`gobbi-2019-adolescent`) | Observational |
| Driving | Most skills recover about 5 hours after inhaling 20 mg of THC, almost all by 7 (`mccartney-2021-impairment`), and people misjudge it (`marcotte-2022-driving`) | Crash-risk estimates vary (`asbridge-2012-collision`, `rogeberg-2016-crash-risk`) |
| Pregnancy | Higher odds of preterm birth, low birth weight and small babies (`lo-2025-pregnancy`) | Observational |
| Heart and stroke | Higher risk of heart attack-type events, stroke and cardiovascular death (`storck-2025-cardiovascular`) | Mostly cross-sectional |
| Medicines | Interactions reported with warfarin, valproate, tacrolimus and sirolimus (`nachnani-2024-interactions`) | Mostly case reports |
| Liver, vomiting | CBD raised liver enzymes in 8 of 151 healthy adults (`florian-2025-cbd-liver`); repeated vomiting syndrome (`sorensen-2017-chs`) | Four weeks only. Recovery after stopping was seen in excerpts, not in the abstract |

## Where sources conflict

- **Two species or not:** `hillig-2004-chemotaxonomy` supports separate sativa and indica species. Genetic work on commercial strains finds no clean split.
- **Teenage use and IQ:** `meier-2012-iq` found a decline in test scores, mostly in people who began as teenagers. The often-quoted 8 points is not in its abstract. `jackson-2016-twins-iq` found that users declined no more than their non-using twins.
- **Crash risk:** 1.92 in `asbridge-2012-collision`. `rogeberg-2016-crash-risk` reported errors in it and found 1.36 in an updated pooling of 21 studies, corrected to 1.32 in 2018 (the correction was seen in an excerpt only). Show the lower figure beside the older one.
- **CBD and anxiety:** `han-2024-cbd-anxiety` is positive, `wilson-2026-mental-health` is not. Show both.
- **Drying losses:** the 31%, 45% and 55% figures in `ross-1996-drying-loss` are for volatile oil. They are widely repeated as terpene loss.
- **Lavender and breast growth in boys:** `henley-2007-gynecomastia` rests on three cases. `hawkins-2020-lavender-endocrine` reviewed 11 reported cases and found little to no evidence that lavender was the cause. A [later survey of 556 US children](https://pmc.ncbi.nlm.nih.gov/articles/PMC9152575) by the same group found no significant difference in hormone disorders, but it was too small to rule one out (risk ratio 2.80, range 0.35 to 22.2).

## Myths to avoid

1. **"Myrcene causes couch-lock."** A 2021 review repeats this idea but found only two human studies, neither of pure myrcene (`surendran-2021-myrcene-review`). We found no human study behind the popular 0.5% threshold.
2. **"Pinene keeps your memory clear on THC."** The human trial found no benefit. The idea comes from animal work such as `lee-2017-pinene-memory-mice`.
3. **"Indica relaxes, sativa energizes."** Users did report feeling more sluggish on indica-labelled products, but 78% already held a preference and nothing was lab-tested (`okey-2023-indica-sativa-effects`).
4. **"Terpenes treat cancer."** Guaiol killed cancer cells in a dish at high concentrations and slowed tumours in mice (`yang-2016-guaiol-lung-cells`). That says nothing about patients.
5. **"Natural means safe."** See the next section.

## Safety signals to show on the site

- **Alpha-pinene:** a 2026 US National Toxicology Program report on 2-year inhalation found "clear evidence" of carcinogenic activity in female rats (mammary gland) and in mice (Harderian gland, liver, lung), and "some evidence" in male rats (bladder) (`ntp-2026-alpha-pinene-tr606`). Female rats on the highest dose also had more tumours of the uterus. PubMed confirms the rat tumours; the ratings and the mouse tumours come from an excerpt of the report.
- **Myrcene:** clear evidence of kidney tumours in male rats and liver tumours in male mice at high oral doses (`ntp-2010-myrcene-tr557`).
- **Limonene:** kidney tumours in male rats, not in female rats or in mice, thought to be specific to male rats (`ntp-1990-limonene-tr347`).
- None of these reports shows harm from cannabis use, but they belong next to any benefit claim.

## Rules for site copy

- Name the species: "in mice", "in cells", "in 20 healthy adults".
- Never turn a strain's terpene profile into a predicted effect or treatment.
- Show null results as prominently as positive ones. Findings that start with `NULL RESULT`, `SAFETY` or `SUPPORTS ENTOURAGE` can drive badges.

## The `topics` field

Every paper has a `topics` array, used for filtering. Only these values are allowed:

`entourage`, `anxiety`, `sleep`, `pain`, `inflammation`, `memory`, `cancer-lab`, `labels`, `chemistry`, `genetics`, `aroma`, `safety`, `cannabis-medicine`, `cannabis-harms`, `driving`

- `cannabis-medicine` is for trials and reviews of cannabis or cannabinoids as treatment. `cannabis-harms` is for harms from using them. `safety` is for toxicity, allergy, contaminants and drug interactions of a compound or product.
- `cancer-lab` means laboratory or tissue findings. It never means a treatment.
- A topic says what a paper studied, not that it found a benefit.
- Five papers fit no topic and have an empty array: `alizadeh-2022-bcp-food-addiction`, `sousa-2023-ocimene`, `vallianou-2011-camphene-lipids`, `chua-2013-terpene-stones` and `turkez-2014-farnesene-neurons`.

`systematic-review` describes the method, not the subject. Some pool animal or cell studies only, such as `donzelli-2026-entourage-sr`. The `reviewCovers` field on every review says which: `people`, `mixed`, `animals-and-cells`, or `null` where we could not tell.

## Terpenes we added and left out

Eucalyptol, borneol and camphene were added because each has a relevant study. The eucalyptol and borneol trials did not involve cannabis. Farnesene and selina-3,7(11)-diene were added because they lead several strain profiles, not because of medical evidence. Farnesene has two cell studies (`schepetkin-2022-farnesene-neutrophils`, `turkez-2014-farnesene-neurons`) and no human study we could find. For selina-3,7(11)-diene we found no study of the pure compound beyond computer predictions. Fenchol and valencene were left out: we found only one preclinical paper for each.

## Chemistry notes

`boilingPointC` is filled only where a source gave a single normal-pressure value. It is `null` where sources gave a range, disagreed, or used reduced pressure: beta-caryophyllene (about 245-264 °C), beta-pinene (163-167 °C), humulene, bisabolol, nerolidol, guaiol, farnesene, selina-3,7(11)-diene and borneol (210-213 °C, one source 201 °C). These values are not vaporizer settings. All SMILES were seen in a chemical database or supplier listing and match the stated formula.
