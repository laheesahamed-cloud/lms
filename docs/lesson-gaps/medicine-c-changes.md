# Medicine C changes — `~/Downloads/medicine-update-c.sql`

Built 2026-11-24 from local `lms_db`. **Not imported live and not run on `lms_db`.** Gap report: [medicine-c.md](medicine-c.md).

## What the file does
- **35 existing lessons edited**, all MD5-guarded: a lesson edited live since this build is skipped, not overwritten.
  - **121 new cards** added; existing cards stay word for word.
  - **3 markup fixes**: broken `**`/`==` in #210, #211 and #216.
  - **2 source-name clean-ups** in #223: an old exam-name subtitle becomes "Quick reference guide", and the exam name is removed from the search text.
- **8 new lessons**, each added once (guarded by title), with the subtopic looked up by name:
  - Huntington's disease (26 → Neurodegenerative & demyelinating disease)
  - Third, fourth & sixth nerve palsies and ptosis (26 → Cranial nerve disorders)
  - Infectious mononucleosis (glandular fever) (72 → Approach to fever & sepsis)
  - Cholera (72 → Tropical & vector-borne infections)
  - Gloriosa superba (niyangala) poisoning (23 → Pesticide & plant poisoning)
  - Leishmaniasis (72 → Tropical & vector-borne infections)
  - Varicella (chickenpox) and herpes zoster (shingles) (72 → Approach to fever & sepsis)
  - Measles and rubella (72 → Approach to fever & sepsis)
- Bookkeeping: `topics.lesson_count` and `courses.lesson_count` go up by the number of lessons actually inserted, and `content_version` goes up once.
- The file has only INSERT and UPDATE statements: no DELETE, DROP, TRUNCATE or ALTER.

## Test (scratch DB `medc_scratch`, copied from lms_db; never lms_db)
| Check | Result |
|---|---|
| Run 1 | 43 rows changed (35 edits + 8 inserts) |
| Run 2 | 0 rows changed; checksum identical |
| Other lessons and subtopics | Untouched |
| JSON | All valid |
| Original cards | All 35 lessons keep every original card in order; only the 3 markup fixes and #223's subtitle differ |
| Banned words (provenance words, exam, institute and author names) | 0 in new text and in the whole file. The builder rejects them |

Re-test: `zsh med_c_fix/test.sh ~/Downloads/medicine-update-c.sql`. Rebuild: `cd /tmp && python3 -P med_c_fix/build.py`.
The kit lives in `side-session-notes/local_8884fd86…/med_c_fix/`: patches, findings, review and builder.
Rebuild before importing if lms_db has changed. Lessons edited live in the meantime are simply skipped.

## Changes by lesson
**Toxicology (4 lessons, 14 cards)**
- **#219 OP**: atropinisation end-points and decontamination; late and long-term effects (intermediate syndrome neck check, OPIDN, COPIND)
- **#220 Paracetamol**: metabolism and kinetics; extra points by phase; decontamination, methionine and nomogram history
- **#221 Snake bite**:
  - other venomous snakes and early signs
  - where, when and what each snake does (table)
  - identifying the snake
  - 20-WBCT timing and baseline bloods
  - first aid and monitoring
  - antivenom protocol in Sri Lanka
  - renal and limb outcomes
- **#222 Anaphylaxis**: other signs; airway, bronchospasm and older regimens

**Neurology (17 lessons, 49 cards, plus 2 new lessons)**
- **#1045 UMN vs LMN**: LMN site table, UMN site table, gaits, more localisation clues, small-hand-muscle wasting
- **#463 Neuroanatomy**: cord tracts, brainstem/cerebellar localisation, lobes, visual fields, myotomes, dermatomes
- **#464 Headache approach**: more secondary headaches; when to image
- **#1046 TTH**: duration and pattern; non-drug measures
- **#1047 Migraine**: attacks and aura; more acute and preventive options
- **#1048 Cluster**: timing; further preventive option
- **#1063 Trigeminal neuralgia**: further points; MRI indications; older ablative option
- **#1064 GBS**: time course and triggers; first symptoms; investigations; monitoring and care; prognosis
- **#1066 MG**: receptors, age and thymus; NMJ disorder classification; normal transmission; further features; tests; other drugs
- **#1050 Raised ICP**: pitfalls; clues to a brain tumour
- **#1052 Ischaemic stroke**: embolic clues; BP in the first days
- **#1055 SAH**: examination points
- **#1057 Epilepsy**: old vs ILAE 2017 terms; provoked seizures; temporal-lobe seizures; carbamazepine side effects
- **#1062 Bell's palsy**: other causes of LMN VII palsy
- **#1065 Peripheral neuropathy**: toxic, systemic and diabetic causes; nerve lesion facts; painful and autonomic neuropathy
- **#1059 Cord compression**: transverse myelitis
- **#1069 Parkinson's**: further features; other drug points
- **NEW** Huntington's disease; Third, fourth & sixth nerve palsies and ptosis (8 cards each)

**Infectious Diseases (9 lessons, 24 cards, 3 fixes, plus 2 new lessons)**
- **#210 Approach to fever**: fever with rash (+ markup fix)
- **#1117 Sepsis**: Surviving Sepsis 2021 points
- **#215 Dengue**: red flag for hidden bleeding in dengue shock
- **#214 Malaria**: incubation and paroxysm; signs and cerebral malaria; primaquine and IV artesunate details
- **#211 Leptospirosis**: transmission; clinical; investigation timing and bedside tests; ward care (+ markup fix)
- **#212 Enteric fever**: microbiology; clinical; culture timing and Widal; current vs older drugs; complications
- **#213 Scrub typhus**: clinical; investigations; management (β-lactams and aminoglycosides do not work)
- **#1122 Bacterial meningitis**: CSF pitfalls
- **#216 HIV**: transmission risk; clinical; CDC AIDS-indicator illnesses; drug classes; current vs older guidance (+ markup fix)
- **NEW** Infectious mononucleosis; Cholera (8 cards each)

## Completion pass (second round: every left-out source point)
Patch `40_complete.patch` adds 14 cards to 14 lessons and 4 new lessons:
- **Cards**:
  - #220: dose thresholds and time course
  - #219: AKI
  - #1084: no neuropathy
  - #222: refractory anaphylaxis infusion
  - #1064: VC reference
  - #1066: prevalence
  - #464: GCA
  - #1069: Wilson's disease
  - #1045: polymyositis
  - #463: Ménière's / lateral medullary
  - #212: Widal timing
  - #216: acute HIV and PEP retest
  - #217: Q fever
  - #214: ACT after artesunate
- **New lessons**: Gloriosa, Leishmaniasis, Varicella/zoster, Measles/rubella

A separate reviewer made 15 corrections. The main ones:
- anaphylaxis infusion safety wording
- paracetamol thresholds, with a duplicate line removed
- GBS VC cut-offs aligned with the lesson
- leishmaniasis districts and treatment
- aciclovir before VZIG after exposure
- rubella virus name
- Sri Lanka measles/rubella elimination years

Review file: `med_c_fix/review/complete.md`.

## Independent audit (third round)
Three fresh auditors checked about 1,060 facts in the three Medicine PDFs, page by page, against the final lessons after import.
32 small facts were still missing (8 Toxicology, 10 Infectious, 14 Neurology). Patch `50_audit.patch` adds them as 20 cards in 18 lessons.
A reviewer then made 20 corrections and removed repeats.
- **Toxicology**:
  - OP sweating; atropine 1.8–3 mg (some texts)
  - paracetamol abdominal pain, FBC, 3-bag volumes
  - krait bites anywhere and may go unnoticed
  - older oral antihistamine / steroid doses
- **Infectious Diseases**:
  - leptospirosis myocarditis / LHF and ward tests
  - typhoid gastric-acid barrier; no lymphadenopathy
  - typhus rash (some texts)
  - HIV per-act figures; older protease inhibitors
  - malaria life-cycle timing; primaquine haemolysis management
  - brain abscess causes
- **Neurology**:
  - gait "examine next" table; tabes dorsalis
  - migraine onset, older names, cost of triptans
  - TN venous loop
  - GBS: Campylobacter commonest, remyelination, CSF when atypical
  - MS CSF glucose
  - diabetic neuropathy drugs; pyridoxine dose
  - LEMS 60% and Parkinson's tremor 3/s (some texts)

Only one source claim is still not in: "paracetamol >10 g causes arrhythmia". It is not a recognised feature.
The reviewer also left out "scrub typhus never causes renal failure" and "FFP is the treatment of choice for hump-nosed viper". Both overstate the facts, and the lessons already teach the correct versions.

## Medical review
Each patch was checked line by line by a separate reviewer subagent (current RCUK, SLMA, WHO, EAN/PNS, NICE, ILAE and SSC guidance).
Review files: `med_c_fix/review/{toxicology,neurology,infectious}.md`.
- **Toxicology: 12 lines corrected.** NAC stop rule (INR + ALT improving, paracetamol undetectable); sea-snake belly-scale error; FFP and vial-cap wording softened; no clear benefit of lavage or charcoal in OP; anaphylaxis fluids per RCUK.
- **Neurology: 12 lines corrected.** Headache imaging age >50 first; GBS reflexes, bilateral VII palsy and prognosis figures; diabetic amyotrophy = lumbosacral plexus; cerebral ptosis exists; III-palsy imaging.
- **Infectious Diseases: 15 lines corrected.** Leptospirosis labs (cholestatic pattern, casts, MAT 4-fold rise); malaria incubation; primaquine pregnancy and breastfeeding contraindication; current wording for preventing vertical HIV transmission; doxycycline for cholera in children; HIV mother-to-child risk 15–30%; CMV retinitis/colitis.

All three reviewers: **safe to import**, apart from the items below.

## Lines needing a clinical check (please confirm before importing)
**Toxicology**
1. #221: Russell's viper initial dose **20 vials** and "some protocols cap at ~40 vials". Check against SLMA 2021, Russell's viper chapter. The existing card says "~10 vials, follow national protocol".
2. #221: "Wash the bite with soap and water". WHO advises leaving the wound alone.
3. #221 table: hump-nosed viper bites "evening". Many happen in the daytime during plantation work.
4. #221: 20-WBCT every 1–2 h for the first 6 h, then 6-hourly.
5. #221: antivenom for local swelling alone (>½ limb) limited to cobra. The existing card applies it to all species.
6. #221: "Do not keep giving AV for persisting neurotoxicity once clotting is normal", next to the existing "repeat if progressing".
7. #221: FFP for hump-nosed viper coagulopathy; evidence is weak.
8. #220: phase III "hypokalaemia". Hypophosphataemia is more typical.

**Neurology**

9. #1064 GBS: single-breath count "normal >25"; many texts say 30–50.
10. #1064 GBS: ICU if VC <20 mL/kg, ventilate if <15.
11. #1064 GBS: "older texts: CIDP >4 weeks".
12. #1047: migraine without aura 80% / with aura 20%; many texts say 70–75 / 25–30.
13. #1048: cluster attacks usually 45–60 min.
14. #1065: medial arm numbness = T1.
15. New lessons Huntington's and III/IV/VI palsies were written from standard textbook knowledge. The reviewer found them accurate; a quick read is still advised.

**Infectious Diseases**

16. #214: single low-dose primaquine without a G6PD test (WHO). Does the Sri Lanka Anti Malaria Campaign test first?
17. #211: MAT single-titre cut-off: "≥1:400 often used, some texts >1:320". Check the SL national guideline.
18. #216: national (NSACP) policy on breastfeeding on ART.
19. #216: seroconversion "symptomatic in 60–80%, antibodies at 3–12 weeks", next to the existing "illness at 2–4 weeks".
20. New Cholera lesson: doxycycline for children and in pregnancy (GTFCC) first, azithromycin as older guidance. The WHO pocket book still lists azithromycin for children.
21. New Infectious mononucleosis and Cholera lessons were mostly written from standard textbook knowledge and reviewed; a quick read is advised.

**Completion pass**

22. #222: RCUK 2021 low-dose adrenaline infusion figures (1 mg in 100 mL, 0.5–1 mL/kg/h).
23. #214: WHO 2024 exclusions for single low-dose primaquine.
24. #216: Sri Lanka PEP retest schedule (6 weeks and 3 months given as an example).
25. Leishmaniasis: endemic district list and the national treatment wording (weekly intralesional SSG and/or cryotherapy).
26. Measles elimination 2019 and rubella elimination 2020 in Sri Lanka.
27. #220: LFT recovery in 1–2 weeks; histology abnormal up to 3 months.
28. New lessons Gloriosa, Leishmaniasis, Varicella/zoster and Measles/rubella were written from standard textbook knowledge and reviewed; a quick read is advised.

## Antidote and drug doses kept or added (important drugs only)
- **Atropine**: end-points only.
- **Methionine**: 2.5 g every 4 h × 4 doses.
- **Adrenaline**:
  - 0.25 mL of 1:1000 SC before antivenom
  - IM 0.5 mg in anaphylaxis
- **Chlorphenamine 10 mg / hydrocortisone 200 mg IV**: labelled older guidance.
- **Antivenom vials**: see check item 1.
- **Primaquine**:
  - 0.25 mg/kg single low dose (P. falciparum)
  - 0.25–0.5 mg/kg daily × 14 days (P. vivax)
  - 0.75 mg/kg weekly × 8 weeks if G6PD deficient
- **Artesunate**: 2.4 mg/kg (3 mg/kg if under 20 kg).
- **Doxycycline (cholera)**: 300 mg single dose.
- **IVIG (GBS)**: 2 g/kg total.

Other drugs are named without doses.
