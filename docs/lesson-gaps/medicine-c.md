# Medicine C — Toxicology (23), Neurology (26), Infectious Diseases (72): lessons vs raw sources

Built 2026-11-24. Course 10, local `lms_db`, public lessons with content only (21 + 28 + 17 = 66; #1534 "cccdd" is empty and was ignored).
The sources are the three Medicine PDFs, named here by their subjects: the GI / Infection / Toxicology / Endocrine PDF, the Rheumatology / Haematology / Neurology PDF and the Cardiology / Respiratory / Nephrology PDF. Page numbers refer to the PDF that holds the topic. The checks used the extracted text in `_text/`;
figure and table pages were rendered to images and read.
All three PDFs were searched for each topic.

The point-by-point tables (every source point marked covered, partly or missing, with its lesson) are in the kit folder:
`side-session-notes/local_8884fd86…/med_c_fix/findings/{toxicology,neurology,infectious}.md`.
Fix file: `~/Downloads/medicine-update-c.sql`. Change list: [medicine-c-changes.md](medicine-c-changes.md).

## Where each topic sits in the sources

| Topic | Main pages | MCQ / SBA pages | Other mentions found by search |
|---|---|---|---|
| 23 Toxicology | p37–42 | p43–44 | p53, 75, 85, 87; p67, 90, 93, 97; p18–19 |
| 26 Neurology | p68–79 (p77–79 are figures) | p80–88 | p64, p70 (diabetic neuropathy); p57 (isoniazid) |
| 72 Infectious Diseases | p22–28 | p29–33, p20, p36, p43–44 | p60, 63, 86, 88; p97 |

## 1. Summary tables (status before the fix)

### 23 Toxicology — 152 points: 67 covered, 33 partly, 52 missing
| Source section | PDF p. | Points | Covered | Partly | Missing | Lesson(s) |
|---|---|---|---|---|---|---|
| Organophosphate poisoning | p37 | 14 | 9 | 3 | 2 | #219 |
| Paracetamol poisoning | p38 | 30 | 14 | 7 | 9 | #220 |
| Snake bite: species, effects, first aid, 20WBCT | p39 | 24 | 10 | 5 | 9 | #221 |
| Snake identification + per-snake profiles | p40 | 30 | 8 | 6 | 16 | #221 |
| Antivenom therapy | p41 | 17 | 5 | 4 | 8 | #221 |
| Anaphylaxis | p42 | 16 | 9 | 3 | 4 | #222 |
| MCQ/SBA facts | p43–44 | 12 | 8 | 3 | 1 | #220, #221 |
| Other toxicology mentions | the PDFs (above) | 9 | 4 | 2 | 3 | #219, #221 |

The other 17 toxicology lessons (paraquat, oleander, salicylate, TCA, CO, cyanide and others) have no matching source text. Nothing was missing from them.

### 26 Neurology — 361 points: 196 covered, 48 partly, 117 missing
| Source section | PDF p. | Points | Covered | Partly | Missing | Lesson(s) |
|---|---|---|---|---|---|---|
| UMN vs LMN, approach to LMN lesion | p68 | 16 | 8 | 3 | 5 | #1045 |
| Approach to UMN lesion, gait | p69 | 15 | 5 | 3 | 7 | #1045, #1069 |
| Headache classification, TTH, migraine | p70 | 30 | 18 | 4 | 8 | #464, #1046, #1047 |
| Cluster, imaging, sinister headache, GCA | p71 | 30 | 21 | 2 | 7 | #1048, #464, (#1079 Rheum) |
| Secondary headache, facial pain, TN | p72 | 22 | 14 | 2 | 6 | #464, #1063 |
| Acute flaccid paralysis, GBS | p73 | 20 | 13 | 3 | 4 | #1064 |
| GBS management, prognosis | p74 | 28 | 9 | 4 | 15 | #1064 |
| NMJ physiology, classification, MG | p75 | 20 | 8 | 3 | 9 | #1066 |
| MG thymus, tests, management, LEMS | p76 | 22 | 15 | 2 | 5 | #1066, #1067 |
| Neuroanatomy figures | p77–79 | 10 | 6 | 1 | 3 | #463 |
| Neurology SBA (18 items) | p80–84 | 18 | 13 | 2 | 3 | many |
| T/F MCQ (47 stems, tested facts) | p85–88 | 120 | 62 | 18 | 40 | many |
| Diabetic neuropathy | p64, p70 | 9 | 4 | 1 | 4 | #1065 |
| Isoniazid neuropathy | p57 | 1 | 0 | 0 | 1 | #1065 |

### 72 Infectious Diseases — 264 points: 122 covered, 37 partly, 105 missing
| Source section | PDF p. | Points | Covered | Partly | Missing | Lesson(s) |
|---|---|---|---|---|---|---|
| Leptospirosis | p22–23 | 46 | 22 | 7 | 17 | #211 |
| Enteric fever | p24 | 34 | 18 | 6 | 10 | #212 |
| Rickettsial infections | p25 | 27 | 13 | 5 | 9 | #213, #1119, #1120 |
| HIV incl. ART | p26–27 | 44 | 20 | 9 | 15 | #216 |
| Infectious mononucleosis | p27 | 20 | 0 | 0 | 20 | none |
| Malaria | p28 | 36 | 21 | 5 | 10 | #214 |
| SBA infection items | p29–33 | 6 | 4 | 0 | 2 | #215, #211, #1117 |
| MCQ cholera, typhoid | p20 | 8 | 3 | 0 | 5 | none, #212 |
| MCQ rash, varicella, vectors | p36 | 16 | 6 | 3 | 7 | #210, #213 |
| MCQ fever, scrub typhus, leptospirosis | p43–44 | 17 | 11 | 1 | 5 | #211, #213 |
| Other MCQ facts | p19; p60, 63, 86, 88; p97 | 10 | 4 | 1 | 5 | #214, #1122 |

SBA items 3, 4, 5, 8 and 10 on p29–32 are liver questions. They belong to Gastroenterology (session A).

## 2. Missing conditions (no lesson at all)

| Condition | Where | Action |
|---|---|---|
| Infectious mononucleosis (glandular fever) | p27 (full page section); SBA 2 p29 | **New lesson**: topic 72, "Approach to fever & sepsis" |
| Cholera | p20 MCQ 23; p97 MCQ 3 | **New lesson**: topic 72, "Tropical & vector-borne infections". GI lesson #208 has only one line on it |
| Third, fourth & sixth nerve palsies; Horner's; causes of ptosis | p85 q2–3, p87 q33; p64 (diabetic III/VI) | **New lesson**: topic 26, "Cranial nerve disorders" |
| Huntington's disease | p83 SBA q15 | **New lesson**: topic 26, "Neurodegenerative & demyelinating disease" |
| Brain tumour (clues) | p86 q24 | Card added to #1050 (raised ICP); no new lesson |
| Transverse myelitis | p87 q35, p88 q47 | Card added to #1059; no new lesson |
| Gloriosa superba poisoning | p87 (one MCQ option) | **New lesson**: topic 23, "Pesticide & plant poisoning" (completion pass) |
| Varicella / herpes zoster | p36 MCQ 10 | **New lesson**: topic 72, "Approach to fever & sepsis" (completion pass) |
| Measles, rubella | p36 MCQ 1 | **New lesson** "Measles and rubella": topic 72, "Approach to fever & sepsis" (completion pass) |
| Leishmaniasis | p36 MCQ 11 | **New lesson**: topic 72, "Tropical & vector-borne infections"; covers the Sri Lankan cutaneous form (completion pass) |
| Q fever | p36 MCQ 11 | Card added to #217 PUO (completion pass) |

**Completion pass (second round, user asked for 100%).** Every point left out in the first round is now in the file. Where the source value was wrong, the correct fact is written and the source value is labelled "older/some texts":
- **Paracetamol #220**:
  - fatal >200 mg/kg (some texts)
  - older 7.5 g rule
  - liver failure from ~36 h
  - peak damage 72–96 h (some texts 48–72 h)
  - LFTs recover in 1–2 weeks; histology can stay abnormal up to 3 months
- **OP #219**: AKI
- **Paraquat #1084**: does not cause neuropathy
- **Anaphylaxis #222**: adrenaline infusion. Current RCUK first; the source's "100 mg/min" is corrected to µg and labelled older, as a slow push and never a continuous infusion
- **GBS #1064**: normal VC (some texts 75 mL/kg)
- **MG #1066**: prevalence (older 10/100,000)
- **Headache #464**: GCA
- **Parkinson's #1069**: Wilson's disease
- **UMN/LMN #1045**: polymyositis
- **Neuroanatomy #463**: Ménière's disease and lateral medullary syndrome
- **Typhoid #212**: Widal timing
- **HIV #216**: acute infection often asymptomatic; older window period; PEP retesting
- **Malaria #214**: ACT after artesunate for all ages

Not added, because they are wrong:
- "arrhythmia" at >10 g paracetamol
- spelling slips such as NABQ1 (the lesson already uses the correct NAPQI)

## 3. Lessons missing facts (lesson id → missing points; all added by the fix file)

**Toxicology**
- **#219 OP & carbamate**:
  - the 5 atropinisation end-points (pupils not pinpoint was missing)
  - gastric decontamination only within 2 h, after stabilisation and atropinisation
  - check neck flexion in intermediate syndrome
  - COPIND
- **#220 Paracetamol**:
  - metabolism split (glucuronide ~60%, sulphate ~30%); NAPQI binds thiol groups
  - peak level 30–60 min; half-life 2 h normally, 4–8 h in overdose
  - early metabolic acidosis after massive ingestion
  - ALT/AST >1000 means significant damage
  - phase III extras: thrombocytopenia, DIC, low K⁺, pancreatitis, myocarditis
  - charcoal within 1 h; lavage not routine
  - methionine as an alternative antidote
  - continue NAC until PT improves
  - Rumack–Matthew name and the old high-risk line
- **#221 Snake bite** (largest gap):
  - green pit viper and sea snakes were missing from the species list
  - full identification key: tail, ventral scales, loreal pit, krait bands, cobra hood
  - habitat and timing table for all 7 snakes
  - early non-specific signs; dead snakes can still bite
  - first aid: soap and water, paracetamol not NSAIDs, monitoring list, baseline bloods
  - 20WBCT every 1–2 h for the first 6 h, then 6-hourly, with PT/INR
  - antivenom:
    - indications by species; not given for green pit viper or sea snake bites
    - consent; SC adrenaline premedication
    - 10 vs 20 vials, repeat at 6 h, ceiling; the target is clotting, not neurotoxicity
  - hump-nosed viper: AKI as the main cause of death, FFP, rare ptosis
  - Russell's viper: hyperkalaemia and later CKD
- **#222 Anaphylaxis**:
  - pruritus, pharyngeal oedema, loss of consciousness
  - 100% O₂; intubate early if airway obstruction is imminent
  - persistent wheeze treated as acute asthma
  - the older chlorphenamine + hydrocortisone regimen
  - fluids up to 2 L

**Neurology**
- **#1045 UMN vs LMN**:
  - LMN site-by-pattern table
  - "more disability than weakness" in UMN lesions
  - UMN site table
  - gait table (7 gaits)
  - fibrillation potentials; jaw jerk; spinal shock; causes of small-hand-muscle wasting
- **#463 Neuroanatomy**:
  - cord tracts and lamination
  - brainstem / CP-angle / cerebellar / nystagmus localisation
  - lobe signs
  - visual-field defects
  - myotomes and dermatomes
- **#464 Headache approach**: secondary causes (acute hypertension, sinusitis, refractive error, cervicogenic, nitrates); indications for neuro-imaging
- **#1046 TTH**: duration 30 min–7 days; main cause of chronic daily headache; non-drug management
- **#1047 Migraine**:
  - without aura 80% / with aura 20%; aura timing
  - domperidone; other triptans; flunarizine, pizotifen and valproate (pregnancy warning)
  - when to start and stop prophylaxis
- **#1048 Cluster**: daily for 1–2 months, same time of day, 45–60 min; topiramate
- **#1063 Trigeminal neuralgia**: does not wake from sleep; MRI indications; alcohol injection
- **#1064 GBS**:
  - AIDP/CIDP timing; triggers incl. vaccination
  - first symptoms; bilateral LMN VII
  - NCS findings; CSF also excludes HIV
  - SpO₂/ABG/PEFR are poor monitors; MRC monitoring; VC thresholds (<20 ICU, <15 ventilate); single-breath count
  - general care; IVIG within 2 weeks; prognosis figures
- **#1066 MG**:
  - NMJ transmission; NMJ disorder classification
  - nicotinic receptor, so no autonomic features
  - age/sex pattern; ocular 15% vs generalised 85%
  - thymus (70% hyperplasia, 10% thymoma)
  - anti-AChR specificity; edrophonium safety; ciclosporin; unilateral ptosis at presentation
- **#1050 Raised ICP**: papilloedema may be absent; BP rises; VI is the false-localising nerve; clues to a brain tumour
- **#1052 Ischaemic stroke**: acute BP rule (SBA q9); embolic clues
- **#1055 SAH**: neck stiffness may take hours to appear; subhyaloid haemorrhage
- **#1057 Epilepsy**:
  - old vs ILAE 2017 terms; temporal-lobe features
  - provoked causes
  - carbamazepine adverse effects (gum hyperplasia = phenytoin)
- **#1062 Bell's palsy**: other causes of LMN VII palsy; VII palsy does not cause ptosis
- **#1065 Peripheral neuropathy**:
  - arsenic, lead, OPIDP, amyloid
  - radial / ulnar / common peroneal / median nerve facts
  - diabetic forms and treatment; pyridoxine with isoniazid
- **#1059 Cord compression**: transverse myelitis
- **#1069 Parkinson's**: levodopa does not slow the disease; anticholinergics, amantadine, bromocriptine; dysphagia; postural hypotension

**Infectious Diseases**
- **#211 Leptospirosis**:
  - serovar; renal-tubule carriers; routes incl. lab and rare sexual
  - incubation 5–14 days; prostration; conjunctival suffusion + jaundice
  - haemolysis; lymphocytic meningitis; ATN
  - timing of culture / IgM / MAT; urine report findings; ALP pattern
  - fluid balance; hyperkalaemia in oliguric AKI
- **#212 Enteric fever**:
  - infective dose; O/Vi/H antigens; incubation
  - carrier state; RIF pain
  - which culture in which week; Widal
  - older drugs; list of complications
- **#213 Scrub typhus (+#1119/#1120)**:
  - incubation; lymphadenopathy, meningism; pleural effusion, deafness
  - IIP test; Weil–Felix test
  - **no response to β-lactams or aminoglycosides**; doxycycline trial
- **#214 Malaria**:
  - incubation per species; paroxysm cycles
  - no rash or lymph nodes; cerebral malaria signs
  - **single low-dose primaquine after ACT (P. falciparum); 14-day primaquine (P. vivax)**
  - massive spleen in chronic malaria; normal CSF in cerebral malaria
- **#215 Dengue**: shock with a falling HCT means internal bleeding → transfuse (SBA 1)
- **#216 HIV**:
  - transmission risk per exposure; gp120
  - seroconversion and the window period (PCR/p24 when antibody is negative)
  - minor symptomatic disease; AIDS-defining list
  - drug classes; PEP; preventing vertical transmission
- **#210 Approach to fever**: fever with rash (varicella facts)
- **#1122 Bacterial meningitis**: partly treated meningitis gives a lymphocytic CSF; H. influenzae β-lactamase
- **#1117 Sepsis**: Surviving Sepsis 2021 points (current guidance; the source has no sepsis section)

## 4. Conflicts between the sources and current guidance
In the lessons, current guidance comes first and the other value is labelled "older guidance" or "some texts".

| Point | Source | Current guidance | Lesson after fix |
|---|---|---|---|
| OP atropinisation targets | HR 80–110, SBP >90, "3 of 5" (p37) | HR >80, SBP >80, all five end-points (Eddleston; SL practice) | Current first; source values as "some texts" |
| Paracetamol gastric lavage | Lavage if >12 g within 1 h (p38) | Not routine (AACT/EAPCCT) | "Older guidance" |
| Anaphylaxis antihistamine + steroid | Chlorphenamine 10 mg IV + hydrocortisone 200 mg IV, then oral (p42) | RCUK 2021: not routine | "Older guidance" |
| Adrenaline infusion "100 mg/min" | p42 | Typo for µg; specialist low-dose infusion only | Not added |
| Hump-nosed viper: FFP | "Treatment of choice" (p40) | Weak evidence; used in SL because no specific antivenom | Added, flagged for clinical check |
| Russell's viper antivenom 20 vials; ~40-vial ceiling | p41 | Check against the SLMA 2021 guideline | Added as stated; flagged |
| CIDP cut-off | >4 weeks (p73) | EAN/PNS: GBS <4 wk, subacute 4–8 wk, CIDP >8 wk | Current first, "older texts" |
| Migraine prophylaxis threshold | ≥2 attacks/month (p70) | Lesson ≥4 (AHS 2021) | "Some texts: ≥2" |
| Neuro-imaging age in headache | Onset >40 (p71) | SNOOP >50 | Both shown |
| Edrophonium test | Listed first (p76) | Rarely used (MG consensus 2020) | Safety line only |
| Thymectomy in thymoma | "No effect on MG" (p76) | Thymoma always removed; MG may not improve | Reworded |
| GBS IVIG | No dose (p74) | 2 g/kg total within 2 wk; no routine 2nd course (EAN/PNS 2023) | Added |
| HIV first-line ART | 2 NRTI + NNRTI/PI (p27) | WHO: TLD, rapid start | Current + older |
| HIV PEP | Dual NRTI ± PI; tests at "6/12/24 months" (p27) | 3 drugs with dolutegravir for 28 days | Current + older; no timing |
| Preventing vertical HIV | Caesarean, bottle feeding (p26) | ART, viral suppression, breastfeeding on ART, vaginal birth if suppressed | Current + older |
| Typhoid antibiotics | Ciprofloxacin, chloramphenicol, co-trimoxazole, co-amoxiclav (p24) | Azithromycin / ceftriaxone; fluoroquinolone resistance | "Older texts" line |
| Rickettsial treatment | Fluoroquinolone works; 10 days (p25) | Doxycycline 7 days; fluoroquinolone failures | Current + "some texts: 10 days" |
| Scrub typhus kidney | "No renal failure" (p25) | AKI occurs in severe disease | Neutral wording |
| Leptospirosis jaundice | ⅓ of symptomatic (p22) | Lesson: Weil's 5–10% | Both shown |

Source typos left alone (not copied into lessons):
- NABQ1
- the paracetamol peak-damage timing, which contradicts itself
- "Parquet" causing neuropathy
- normal vital capacity of 75 mL/kg
- "Protraction" (prostration)
- "night swears"
- infective dose "105" (10⁵)
- PEP tests at "months"

Full lists are in the findings files.

## 5. Priority list
1. **Snake bite #221**: identification, antivenom protocol and 20WBCT timing. This is high-yield in Sri Lanka and was the largest gap. Clinically check the vial numbers.
2. **Malaria #214**: primaquine (single low dose for P. falciparum, 14-day for P. vivax with G6PD test).
3. **GBS #1064**: monitoring and when to send to ICU or ventilate (VC thresholds, single-breath count, poor monitors).
4. **OP #219**: atropine end-points. **Paracetamol #220**: kinetics and late presentation.
5. **Scrub typhus #213**: no response to β-lactams or aminoglycosides. **Leptospirosis #211**: diagnostic timing and hyperkalaemia.
6. **HIV #216**: current vs older ART, PEP and vertical-transmission wording.
7. **New lessons**: glandular fever, cholera, III/IV/VI palsies and ptosis, Huntington's.
8. **UMN/LMN #1045 and neuroanatomy #463**: localisation tables for the T/F MCQs.
9. The rest: headache detail, MG/NMJ, epilepsy terms, typhoid, anaphylaxis extras.

## 6. Source pages on none of topics 23/26/72, and pages on no Medicine topic
Every page of the three PDFs belongs to one of the 11 Medicine topics:
- **GI / Infection / Toxicology / Endocrine PDF**:
  - p1–21: Gastroenterology (p20 MCQ 23 on cholera is checked here)
  - p34–36: Dermatology (psoriasis, leprosy, rash MCQs)
  - p45–75: Endocrinology
- **Rheumatology / Haematology / Neurology PDF**:
  - p1–32: Rheumatology
  - p33–67: Haematology
- **Cardiology / Respiratory / Nephrology PDF**:
  - p1–48: Cardiology (p29 is the modified Duke criteria table, image only)
  - p49–87: Respiratory (p53, 76, 78 are image-only pages)
  - p88–112: Nephrology

Figure pages checked:
- p65: ADA type 2 diabetes flowchart. Its "snake bite images" .pub icon is an empty embed, so it holds no snake pictures.
- p67: ADA drug table
- p72: APS and MEN tables

All three are Endocrinology.

Items on no Medicine topic (no lesson in course 10):
- **varicella / zoster, rubella, measles**: p36
- **leishmaniasis, Q fever**: p36, as MCQ options only
- **Gloriosa superba poisoning**: p87
- **Ménière's disease**: p88 q42 (ENT)
