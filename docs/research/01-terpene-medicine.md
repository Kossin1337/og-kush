# Terpenes and medicine: what the evidence supports

**In short:** we found no trial showing that a terpene, taken as part of cannabis, treats a medical condition. The best human evidence is for oral lavender oil, which is a different product. Most other claims rest on mice or cells.

Papers are cited by their id in `data/papers.json` (45 papers). **All of them were checked through search excerpts only**, because this session could not open the papers. Read the full text before quoting a number in public copy.

## Best supported

| Claim we can make | Evidence | Caveat |
|---|---|---|
| Oral lavender oil (Silexan) reduces anxiety versus placebo | Meta-analysis of 5 trials: response rate ratio 1.34 (`dold-2023-silexan-meta`) | About 37% linalool. Not linalool alone, not inhaled, not cannabis. One author is affiliated with Schwabe |
| Strain names and indica/sativa labels are poor guides to chemistry | 396 names, 3 chemical types (`reimann-philipp-2020-nomenclature`); labels do not consistently match chemistry (`smith-2022-phytochemical-diversity`); no genome-wide indica/sativa split (`watts-2021-labels-genetics`) | Labels are not pure noise: myrcene explained 21.2% of the variation in labelling |
| Strongly heated terpenes form toxicants | Methacrolein and, for most but not linalool, benzene in simulated dabbing (`meehan-atrash-2017-dabbing`, `meehan-atrash-2019-aerosol`) | Lab measurements, no health outcomes. Modelled risk was still lower than for smoking |
| Oxidized limonene and linalool can cause skin allergy | 5.0% and 5.9% of 4,731 patch-tested patients (`audrain-2014-oxidized-terpenes-allergy`) | Dermatology patients, skin contact only |

## Early or weak

- **Limonene and THC anxiety:** 15 mg vaporized d-limonene lowered "anxious" and "paranoid" ratings after 30 mg THC. Only 12 people received that dose, and the STAI-S anxiety scale missed significance (p = 0.08) (`spindle-2024-limonene-thc`). It is promising but needs replication.
- **Beta-caryophyllene and CB2:** one lab found strong, selective CB2 binding (`gertsch-2008-bcp-cb2`). Later work found it weak (`finlay-2020-no-entourage`) or negligible (`wiley-2024-minor-cannabinoids-terpenes`). It eased pain in mice (`klauke-2014-bcp-pain`). The one human trial we include concerns food addiction, with a borderline result (`alizadeh-2022-bcp-food-addiction`). At least one other exists and is not in our data: a 2019 Korean trial in 66 people with *H. pylori*, which found less nausea and stomach pain but no eradication.
- **Inhaled lavender:** linked to lower anxiety, but most trials had a high risk of bias (`donelli-2019-lavender-meta`).
- **Myrcene and sedation:** it lengthened drug-induced sleep in mice at 200 mg/kg (`do-vale-2002-myrcene`), while 1 g/kg by mouth changed nothing in another rodent study (`myrcene-1991-neurobehavioral`). A pilot in 10 people found worse divided attention in a driving simulator, but did not measure sleep (`johnson-2023-myrcene-driving`).
- **CBD plus terpenes for insomnia:** 1.3 percentage points more slow-wave and REM sleep than placebo. With no CBD-only arm, the terpenes' share is unknown (`wang-2025-cbd-terpenes-sleep`).
- **Humulene, terpinolene, ocimene, nerolidol, guaiol, geraniol:** animal or cell data only in our search. A review of 340 humulene papers found no clinical study (`dalavaye-2024-humulene-review`).

## The entourage effect: unproven

| For | Against |
|---|---|
| Hypothesis set out in `russo-2011-taming-thc` | No terpene effect at CB1/CB2 in two labs (`santiago-2019-absence-entourage`, `finlay-2020-no-entourage`) or at TRPA1/TRPV1 (`heblinski-2020-trp`) |
| Terpenes activated CB1, some with synergy, in frog egg cells (`raz-2023-cb1-synergy`; four authors reportedly work for a cannabis company) | Terpenes did not make THC more potent in rats; humulene made it less so (`carey-2024-terpenes-thc-rats`) |
| Cannabinoid-like effects and pain relief in mice (`lavigne-2021-cannabimimetic`, `schwarz-2024-terpenes-pain`) | Alpha-pinene did not protect memory from THC in people (`pinene-thc-2025-memory`) |
| Limonene lowered ratings of THC anxiety in 12 people (`spindle-2024-limonene-thc`) | Reviews call it unproven (`andre-2024-entourage-review`), limited and inconsistent in preclinical work (`donzelli-2026-entourage-sr`, human trials out of scope), and not to be assumed for any product (`cogan-2026-entourage-clinical`) |

Fair wording for the site: "Some terpenes may change how THC feels. In people, one small study found this for limonene at a high dose; another found no effect for alpha-pinene."

## Myths to avoid

1. **"Myrcene causes couch-lock."** A 2021 review repeats this idea but found only two human studies, neither of pure myrcene (`surendran-2021-myrcene-review`). We found no human study behind the popular 0.5% threshold.
2. **"Pinene keeps your memory clear on THC."** The human trial found no benefit. The idea comes from animal work such as `lee-2017-pinene-memory-mice`.
3. **"Indica relaxes, sativa energizes."** Users did report feeling more sluggish on indica-labelled products, but 78% already held a preference and nothing was lab-tested (`okey-2023-indica-sativa-effects`).
4. **"Terpenes treat cancer."** Guaiol killed cancer cells in a dish at high concentrations (`yang-2016-guaiol-lung-cells`). That says nothing about patients.
5. **"Natural means safe."** See the next section.

## Safety signals to show on the site

- **Alpha-pinene:** a 2026 US National Toxicology Program report on 2-year inhalation found "clear evidence" of carcinogenic activity in female rats (mammary gland) and in mice (Harderian gland, liver, lung), and "some evidence" in male rats (bladder) (`ntp-2026-alpha-pinene-tr606`).
- **Myrcene:** clear evidence of kidney tumours in male rats and liver tumours in male mice at high oral doses (`ntp-2010-myrcene-tr557`).
- Neither report shows harm from cannabis use, but both belong next to any benefit claim.

## Rules for site copy

- Name the species: "in mice", "in cells", "in 20 healthy adults".
- Never turn a strain's terpene profile into a predicted effect or treatment.
- Show null results as prominently as positive ones. Findings that start with `NULL RESULT`, `SAFETY` or `SUPPORTS ENTOURAGE` can drive badges.

## Chemistry notes

`boilingPointC` is filled only where a source gave a single normal-pressure value. It is `null` where sources gave a range, disagreed, or used reduced pressure: beta-caryophyllene (about 245-264 °C), beta-pinene (163-167 °C), humulene, bisabolol, nerolidol and guaiol. These values are not vaporizer settings. All SMILES were seen in a chemical database or supplier listing and match the stated formula.
