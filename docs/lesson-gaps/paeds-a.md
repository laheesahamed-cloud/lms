# Paediatrics lesson gaps — topics 52–59 (Paeds A)

Report only, made 2026-11-23. This report changed no lessons and no database rows.
Course 12 in local `lms_db`. **282 lessons** counted (`is_public=1`, `note_data` not null), across topics 52–59.

**Raw sources used.** All in `~/Desktop/data xyn/lesson/pedia]/`; "p." means the PDF page.

| Short name | File |
|---|---|
| SAM | `2007-SAM-manual-health-workers.pdf` (55 pp) |
| CP | `Community paediatrics.pdf` (34 pp, mostly scanned; read as images) |
| MS | `Copy of Developmental Milestones and their ages (1).pdf` + `Copy of Developmental Milestones and their ages.pdf` |
| EM | `Copy of EARLY MORNING SESSION  PAPER 01.docx` |
| NEO | `Copy of NEONATOLOGY UPDATED BOOK.pdf` (75 pp) |
| NR | `Neonatal resuscitation - Note.pdf` |
| NRQ | `Neonatal resuscitation  Past Exam Question discussion.pdf` |
| PE | `Paediatric emergencies.pdf` |
| PEU | `Paediatric and Neonatal  Emergencies update 2024-2025 .pdf` |
| PIC | `Pediatric emergencies- Picture guide.pptx` (via `_source_material` text) |
| DKA | `bsped-dka-guideline-v3.pdf` (via `_source_material` text) |
| CARD | `PAEDIATRIC CARDIOLOGY NEW THEORY NOTE 2026  (2) 2.pdf` |
| RESP | `Copy of RESPI FINAL NEW NOTE.pdf` |
| GIT | `Gastroenterology and Hepatology  theory note.pdf` |
| GITS | `GIT and Hepatology - summery tables .pdf` |
| KID | `Kidney diseases in Children .pdf` |

The processed `Complete_Notes/P01–P08*.html` files were used only to map topics. They were not used as the reference.

How to read this report:
- Many low-text pages in PE, PEU, GIT and KID are **blank fill-in workbook pages**: a heading and empty boxes. They have nothing to compare, so they are not counted.
- **No lesson in topics 52–59 has any image.** The picture cases in the raw notes are therefore missing everywhere.

---

## Known open gaps — status

| Gap | Status now |
|---|---|
| Growth #309 was an empty duplicate of #322 | **Closed.** #309 is now *Speech & language delay*, with full content. #322 is *Short stature & the growth workup*. Both were updated 2026-11-14. |
| Newborn exam lessons #364–366 were hidden and empty | **Closed.** All three are public and have distinct content: #364 *Cleft lip & palate*, #365 *Newborn heart murmurs & pulse-oximetry screening*, #366 *Undescended testis*. |
| New duplicate found | #367 *Neonatal resuscitation (NLS) — overview* (topic 54) is a shorter repeat of #394 (topic 55) and has the same out-of-date SpO2 table. See conflict C3. |

---

## Lesson vs raw-note CONFLICTS (check these first)

In each case the lesson states something that differs from the raw notes. This report does not decide which is right; these need a clinical decision.

| # | Lesson | Lesson says | Raw notes say | Source |
|---|---|---|---|---|
| C1 | #343 Sri Lanka EPI schedule | fIPV at 2 & 4 months; aTd at 11 years (completion of 10) | **Revised schedule for infants born on or after 1 Jan 2026:** 2 mo OPV1 + Penta1 (no fIPV); 4 mo OPV2 + Penta2 + fIPV1; 9 mo MMR1 + fIPV2; aTd on completion of **12 y**. Also one MMR dose for all women aged 15–44 with no prior rubella vaccine (missing from the lesson). | CP p.26 (checked by eye) |
| C2 | #333 WHO 10-step SAM | Shock IV fluid ~15 mL/kg over 1 h | ½ Darrow + 5% dextrose at **80 mL/kg/day** (rate well controlled) | SAM p.17 (checked) |
| C3 | #394 NLS (titled "NLS 2021") and #367 | SpO2 table 2 min ~60% … 5 min 80%; adrenaline 10–30 µg/kg every 3–5 min; glucose 2.5 mL/kg; preterm <32 wk start in 21–30% O2, PEEP ~5 | **RCUK 2025 algorithm** (updated Feb 2026): SpO2 3 min 70–75%, 5 min 80–85%, 10 min 85–95%. Preterm <32 wk: CPAP 5–8, PIP 25, PEEP 6, FiO2 ≥30%. PEEP 6 for inflation breaths. 15 cycles of 3:1 with reassessment every 30 s. Adrenaline 20 µg/kg every 4 min. Glucose 2 mL/kg. | NR p.8, 9, 11 (p.11 checked); NRQ p.5–6 |
| C4 | #407 DKA | Acidosis bicarbonate <18; 10% glucose added; 10 mL/kg bolus only if shocked | BSPED v3: bicarbonate **<15** (+ ketones >3.0). Glucose step is **5%** at <14 mmol/L. Non-shocked children needing IV fluids get 10 mL/kg over 30 min (subtracted from the deficit); shocked children get 10 mL/kg over 15 min, up to 40 mL/kg. | DKA guideline |
| C5 | #1211 Nephrotic syndrome | Steroid-dependent = "2 consecutive relapses during taper or within 14 days" | Steroid-dependent = "a relapse during corticosteroid therapy or within 14 days of stopping" | KID p.10 |
| C6 | #1515 Dog bites | WHO categories I–III | Sri Lankan **major/minor exposure** lists. A single superficial bleeding limb bite is "minor" in the SL list but Category III in the lesson. Raw milk of a rabid animal is listed as minor. | PE p.20 |

The following differences are deliberate: the lesson follows newer guidance and the raw note is older. They are **not gaps**. An optional "older notes said…" exam trap could be added.
- Croup: the raw note recommends steam (RESP p.7); #446 says steam is not recommended.
- Bronchiolitis: the raw note lists antibiotics, steroids and bronchodilators (RESP p.22); #452 says not recommended.
- GORD: #1169 uses supine sleep and notes ranitidine was withdrawn; the raw note says prone 30° head-up.
- Hepatitis C: #1193 gives DAAs; the raw note gives interferon + ribavirin.

---

## Summary table per topic

An "item" is one condition, concept or table taught in the raw notes. The column "In other topic" counts items that are missing from this topic but are taught in another course-12 topic.

| Topic | Lessons | Raw items | Covered | Partly | Missing | In other topic | Verdict |
|---|---:|---:|---:|---:|---:|---:|---|
| 52 Growth & Development | 29 | 45 | 14 | 19 | 12 | 0 | **Biggest gap.** The SAM practical detail and the SL supplement schedule are thin. |
| 53 Community Paediatrics | 28 | 14 | 4 | 6 | 4 | 0 | SL-specific content (EPI 2026, CHDR, case conference) is missing |
| 54 Neonatology | 48 | 78 | 69 | 6 | 2 | 1 | Mostly covered |
| 55 Neonatal Resus & Emergencies | 35 | 63 | 44 | 13 | 2 | 4 | Algorithms out of date (NLS 2025, DKA) |
| 56 Cardiology | 36 | 39 | 37 | 2 | 0 | 0 | Near complete |
| 57 Respiratory | 28 | 46 | 41 | 4 | 1 | 0 | Near complete; no images |
| 58 GIT & Hepatology | 46 | 49 | 42 | 6 | 1 | 0 | Near complete |
| 59 Nephrology | 32 | 42 | 33 | 7 | 2 | 0 | Single facts missing; nephrotic definitions |
| **Total** | **282** | **376** | **284** | **63** | **24** | **5** | |

(Lessons = public lessons with content, per topic.)

Items in the "In other topic" column:
- Topic 54: oral thrush, nappy rash and seborrhoeic dermatitis (NEO p.17–18) are in topic 66: #1426 Napkin dermatitis, #1427 Infantile seborrhoeic dermatitis, #1435 Fungal skin incl. candida. They are not in the #363 newborn benign-skin table.
- Topic 55 (PEU p.2, p.4; PE p.2): these headings are taught elsewhere.
  - Bronchiolitis: #452 (topic 57).
  - Guillain–Barré: #1268 (topic 60).
  - Myasthenia: #1269 (topic 60).
  - Electrolyte emergencies: #1235–1238 (topic 59).

---

## (a) Whole conditions / concepts missing from all lessons

### Topic 52 — Growth & Development
| Missing item | Source |
|---|---|
| Human milk vs cow's milk vs formula: per-100 mL comparison table (energy, protein, casein:whey, Na, Ca, P, iron) | CP p.10 |
| Sri Lanka **iron / folic acid / multiple-micronutrient (MMN) supplementation schedule**: term (MMN at 6/12/18 months, iron alternative) and preterm/LBW (iron, multivitamin drops, folic acid to 2 y) | CP p.21 |
| Supplement preparations and strengths (MMN sachet contents, iron drops/syrup strengths, multivitamin drops, folic acid in EBM) | CP p.22 |
| SAM **failure-to-respond criteria** (appetite/oedema by day 4, oedema at day 10, poor gain for 3 days) | SAM p.18 |
| RUTF ration tables by weight (BP-100 bars/day, Plumpy'Nut sachets/day) | SAM p.28 |
| F-75/F-100 preparation and storage (sachet dilution, making F-75 from F-100, 2-h use rule, shelf life) and feeding-centre hygiene | SAM p.29–30; CP p.19 |
| Ward feeding plan (2-hourly preparation, no feeds at shift change, daily weighing rules, 24-h schedule) | SAM p.43–44 |
| Weight-gain calculation formula (g/kg/day; oedema-free weight rule) and ward audit indicators | SAM p.46 |
| Family-food guide for 1–5 y (daily portions) | SAM p.50 |
| Community mobilisation for the Nutrition Rehabilitation Programme (NRP): case finding, defaulter tracing | SAM p.7, 51–52 |
| NRP record-keeping/reporting chain (MOH → DPDHS → FHB) | SAM p.14, 19, 48 |
| Screening-test ages: distraction hearing test at 7–9 months; Snellen letter-matching at ~6 y | EM (MCQ) |

### Topic 53 — Community Paediatrics
| Missing item | Source |
|---|---|
| CHDR growth-chart **colour bands** (weight-for-age and weight-for-length zones and what each means) | CP p.4–5, 7 |
| SL **clinical case-conference triad** (paediatrician + psychiatrist + forensic specialist) | CP p.30 |
| **Clinical case-conference flow**: victim → specialist → police/MLEF → forensic exam → conference within 24 h → NCPA / probation officer lines | CP p.31 |
| **Institutional case conference**: objectives, members, decisions, Social Inquiry Report → court | CP p.32 |

### Topic 54 — Neonatology
| Missing item | Source |
|---|---|
| Alkaptonuria in the newborn (lecturer's Sri Lankan case) | NEO p.24 |
| PDA of prematurity, management (fluid-overload risk, indomethacin, surgical ligation). It is listed only as a problem in #368. | NEO p.60 |

### Topic 55 — Neonatal Resuscitation & Emergencies
| Missing item | Source |
|---|---|
| Pierre Robin sequence at birth: airway management (nasopharyngeal airway) | NRQ p.1 |
| Choanal atresia: presentation (cyanosed when feeding, pink when crying) and the first bedside test (NG tube down both nostrils) | NRQ p.3 |

### Topic 56 — Cardiology
None.

### Topic 57 — Respiratory
| Missing item | Source |
|---|---|
| **Ward-round picture cases (13–14 "beds")**: tonsillitis + amoxicillin rash, tracheitis pseudomembrane, normal vs swollen epiglottis, lateral-neck FB X-ray, bronchiolitis CXR, effusion with drain, consolidation, Mantoux/hilar/miliary TB CXR, pertussis face, bronchiectasis HRCT, OSA/adenoid X-ray, CF stool and sweat test, dextrocardia/nasal polyp. None of the target lessons has images (#1158, #1160, #447, #460, #452, #454, #455, #459, #453, #458, #461, #457, #456). | RESP p.42–48 |

### Topic 58 — GIT & Hepatology
| Missing item | Source |
|---|---|
| Acute abdominal pain approach table (appendicitis, intussusception, mesenteric adenitis, constipation, UTI, functional pain, **testicular torsion**). Testicular torsion as a cause of lower abdominal pain is in no topic 58 lesson. | GITS p.7 |

### Topic 59 — Nephrology
| Missing item | Source |
|---|---|
| **Causes of palpable kidneys** (OSCE abdomen short case), unilateral vs bilateral. Wilms tumour is taught in #1354 (topic 63), but no approach lesson links them. | KID p.18 |
| Renal vein thrombosis as a condition. It appears only as a nephrotic complication; the raw note also lists it under AKI, haematuria and palpable kidneys. | KID p.14, 18, 27 |

---

## (b) Existing lessons missing important facts

### Topic 52
- **#328 Breastfeeding:** the 4 positioning points; the scientific/anti-infective properties table (bifidus factor, lactoferrin, lysozyme, sIgA share, lipase, Ca:P ratio, renal solute load, iron bioavailability); the list of breastfeeding disadvantages. (CP p.10–11)
- **#329 Complementary feeding:** Sri Lanka-specific rules — start after 180 days, may start at 5 months in stated situations; first-day amount and texture; one new food about every 3 days; add oil after ~1 week; amounts at 7, 8–9 and 12 months; no drinks/snacks 2 h before meals. (CP p.9, 13–15; p.13/15 are in Sinhala/Tamil, so spot-check)
- **#322 Short stature:** incidence figures for <2nd and <0.4th centile; CDGP body proportions; causes of GH deficiency (midline defects, craniopharyngioma, head injury, meningitis, irradiation); early puberty after treating hypothyroidism; Laron syndrome/GH resistance and IGF-1; primordial dwarfism, SHOX, MPS; GH for IUGR without catch-up; leg lengthening. (CP p.23–25)
- **#323 Developmental milestones:** "copies a shape ~6 months before drawing it unaided"; the stairs milestone at 2½ y is worded wrongly in the lesson. (MS p.2, 7)
- **#325 Delay & regression:** glycogen storage disease and adrenoleukodystrophy as named causes; milestones are recorded by the caregiver in the CHDR. (EM)
- **#332 SAM:** outpatient therapeutic programme (OTP) admission categories (new case, refuses inpatient care, step-down, relapse, returned defaulter); OTP and supplementary feeding programme (SFP) defaulter definitions; SFP step-down rule; BP-100 storage and use rules. (SAM p.11–13, 27; CP p.18)
- **#333 WHO 10 steps** (besides conflict C2) (SAM p.16–19, 29, 31–42):
  - Admission tests: urine albumin, CXR.
  - Feeding problems: NG tube if <80% taken for 2–3 feeds; vomiting rule; diarrhoea between feeds.
  - Hypoglycaemia: SL threshold (<4 by strip, severe <1.5); 50% dextrose dilution; feed frequency; recheck timing.
  - Hypothermia: core threshold; temperature check frequency; mother's hot drink.
  - ReSoMal: composition; sachet dilution and 24-h use; when to stop alternate-hour dosing; monitoring.
  - Infection: amoxicillin dose; the 48-h no-improvement checklist.
  - Iron: syrup table by weight; never by injection; mebendazole dose.
  - Stimulation: concrete measures.
  - Discharge: RUTF supply and referral to the NRP clinic.
  - F-75/F-100: extra composition rows; feed-volume lookup by weight.
- **#335 MAM:** SFP ration (Thriposha/CSB/UNIMIX amounts and kcal; cooking time; no sugar before 9 months); defaulter rule; family counselling. (SAM p.13–14, 53)

### Topic 53
- **#343 EPI schedule:** see conflict C1. Add the MMR dose for women aged 15–44. (CP p.26)
- **#351 Growth monitoring & CHDR:** birth-page items (OFC/length, Apgar 1/5/10, vitamin K given, breastfeeding within 1 h, attachment check, congenital hypothyroidism screen); the "reasons for special care" checklist (incl. parent working abroad); WHO 5–19 y height-for-age and BMI-for-age cut-offs used in SL. (CP p.3, 6–8)
- **#352 / #353 / #1488 abuse warning signs** (CP p.29–30):
  - History: vaginal discharge; "assumed menarche without secondary sexual characteristics"; painful defecation/PR bleeding; somatisation; avoidance behaviours; unusual friendliness; DSH.
  - Examination: vaginal foreign body; multiple anal fissures/patulous anus; perineal warts/herpes; attachment pattern.
- **#355 Assessment & case conference:** the MDT list is generic and UK-style. It lacks the SL triad, the MLEF/police step, the 24-h clinical conference, the probation officer as case manager, and the institutional conference (see (a)). (CP p.30–32)

### Topic 54
- **#368 Prematurity & LBW:** no management column for each preterm problem (NEO p.56–61):
  - anaemia → folate/iron;
  - osteopenia → ALP, Ca/PO4;
  - PDA → indomethacin/surgery;
  - hypothermia → lack of brown fat, incubator;
  - sepsis → minimal handling and the taught antibiotics.
- **#363 Newborn examination:** mastitis neonatorum; traumatic cyanosis (blue face with petechiae, pink tongue); forceps marks; bladder/cloacal exstrophy as examination findings; oral thrush, nappy rash and seborrhoeic dermatitis in the benign-skin table (taught in topic 66 but not here). (NEO p.5–6, 11, 13, 17–18, 21)
- **#377 Prolonged & conjugated jaundice:** neonatal hepatitis — liver biopsy is the diagnostic test; giant-cell transformation findings. (NEO p.43–44)
- **#374 Neonatal jaundice:** breast-milk jaundice affects about 2% of breastfed term babies. (NEO p.38)

### Topic 55
- **#394 / #367 NLS:** see conflict C3. Also retitle away from "NLS 2021"; add "repeat 5 inflation breaths" and two-person support in the chest-not-moving branch; note that both hypo- and hyperglycaemia are harmful. (NR p.11; NRQ p.6)
- **#395 Neonatal resuscitation — special situations:** the Pierre Robin and choanal atresia scenarios (see (a)). (NRQ p.1, 3)
- **#407 DKA:** see conflict C4. Also missing: severity bands (mild/moderate/severe pH and bicarbonate); Holliday–Segar maintenance with a 75 kg cap; insulin 0.05 vs 0.1 U/kg/h choice; K+ 40 mmol/L in all non-bolus fluids and deferring insulin if K <3.0; switch to SC when ketones <1.0; a pointer to the cerebral oedema doses in #406. (DKA guideline)
- **#405 Status epilepticus:** the no-IV-access arm (IM/buccal/intranasal midazolam ×2 → paraldehyde PR → RSI); propofol as an RSI option; "consider the child's current anticonvulsants" (on phenobarbitone → phenytoin next); the 5 → 5 → 20 min timing. (PE p.16, 18)
- **#1508 SVT:** escalation — adenosine steps 2 min apart; then 400–500 µg/kg; sync DC; amiodarone/procainamide. Shock arm — sync DC 1 → 2 J/kg; adenosine if IV access is faster than the defibrillator. (PE p.10)
- **#403 Croup & epiglottitis:** thumb sign on the lateral neck X-ray; needle cricothyroidotomy as the emergency airway. (PIC slides 7, 9, 17)
- **#400 Shock:** after the bolus in diarrhoeal hypovolaemic shock, rehydration = deficit + maintenance + ongoing losses. (PE p.11)
- **#406 Raised ICP / #397:** an unconscious child who is breathing normally — initial steps and causes of coma. (PE p.17)
- **#1515 Dog bites:** see conflict C6. Add the SL major/minor exposure lists. (PE p.20)

### Topic 56
- **#428 Acute rheumatic fever:** ASO is raised in only ~80–85% of cases, so a normal ASO does not exclude ARF. (CARD p.34)
- **#1148 Cardiomyopathies:** DCM ECG (low-voltage QRS, ST/T changes); cardiac MRI showing a myocarditis pattern. (CARD p.42)
- Optional, **#416/#418:** one list of the 5 ways heart disease presents in children. (CARD p.7)

### Topic 57
- **#462 Lung volumes & function tests:** ABG 4-disorder table (pH, pCO2, base excess sign, compensation); the anion gap formula as taught (including K+) with normal 10–16 mmol/L; raised-gap poisons (salicylate, ethanol, methanol, paraldehyde); RTA types 1 & 2. (RESP p.40)
- **#449 Asthma chronic management:** GINA initial-treatment ladder for 6–11 y (Box 8B: symptom thresholds per starting step, other controller options, anti-IgE/anti-IL5, BUD-FORM doses); drug-table gaps (mometasone, omalizumab, route rule); social complications and steroid adverse effects. (RESP p.17–18)
- **#442 Stridor:** rare causes of acute stridor (hypocalcaemia, measles, diphtheria, smoke/fume inhalation, throat trauma, lymph-node swelling, oesophageal FB). (RESP p.11)
- Image cards for the picture cases: see (a).

### Topic 58
- **#1181 GI bleeding:** juvenile polyp (painless recurrent bleeding in a well child; colonoscopy is diagnostic and therapeutic). (GITS p.6)
- **#1195 Neonatal cholestasis:** PFIC is named only. Missing: features (pruritus, growth failure), investigations and management. (GITS p.8)
- **#1170 / #1171:** full low-osmolarity ORS composition (K 20, Cl 65, citrate 10 are missing); Plan C IV fluid named (normal saline) and when to start ORS. (GIT p.19–20)
- **#1182 / #1183:** lactulose as the osmotic laxative; the functional constipation vs Hirschsprung table lacks the anorectal manometry, contrast enema and enterocolitis rows; onset wording differs ("after 2 years" vs "after weaning"). (GIT p.11, 14)
- **#1180 Appendicitis:** mesenteric adenitis appears only as a single differential row; see the approach table in (a). (GITS p.7)

### Topic 59
- **#1211 Nephrotic syndrome:**
  - Definitions: conflict C5; steroid-sensitive (remission within 28 days); infrequent relapses; primary vs late steroid resistance; remission/relapse in mg/m²/h. (KID p.10)
  - Features predicting steroid-sensitive disease (age 1–10, no macroscopic haematuria, normal BP/complement/renal function). (KID p.9)
  - Minimal change EM finding (podocyte fusion). (KID p.9)
  - Thrombosis mechanisms beyond antithrombin loss (thrombocytosis, more clotting factors, high viscosity). (KID p.5)
  - Infection framed as capsulated organisms (pneumococcus). (KID p.5)
- **#1210 Proteinuria:** how to test urine for protein (reagent strip, sulphosalicylic acid test, heat test). It is an OSCE heading. (KID p.6, 10)
- **#1209 Haematuria:** non-glomerular causes (TB, schistosomiasis, renal vein thrombosis); hepatitis B/C screen; ASOT/anti-DNase B throat swab; formal hearing test; mother's urine in Alport. (KID p.14)
- **#1218 AKI:** vascular intrinsic causes (vasculitis, embolus, renal vein thrombosis); management of intrinsic AKI with overload (fluid restriction, diuretic challenge, diet); post-renal surgery timing. (KID p.27)
- **#1207 UTI / #1208 VUR:** imaging-modality summary (DMSA static with ≥2-month wait; MAG3 dynamic with indirect cystogram >4 y; MCUG invasive and high radiation; AXR; USS limits); "<6 months, good response: consider MCUG if USS abnormal". (KID p.22–23)

---

## (c) Priority list — what to add first

1. **Settle the six conflicts (C1–C6).** Wrong numbers are worse than missing ones.
   - Most urgent: #343 EPI 2026 schedule (fIPV 4/9 mo, aTd 12 y), #394/#367 NLS 2025, #407 DKA (bicarbonate <15, 5% glucose, bolus rules) and #333 SAM shock fluid.
   - Also #1211 steroid-dependent wording and #1515 SL dog-bite categories.
2. **SL iron/folate/MMN supplementation schedule for term and preterm babies** (CP p.21–22). It is wholly absent and exam-relevant. Add it as a new lesson or inside #338.
3. **#333/#332 SAM practical protocol** (SAM manual): failure-to-respond criteria, weight-gain formula, SL hypoglycaemia/hypothermia/ReSoMal details, RUTF ration tables, F-75/F-100 preparation.
4. **Child-protection SL process** (#355 + #353/#1488): clinical and institutional case conferences, MLEF and probation route, and the missing sexual-abuse warning signs (CP p.29–32).
5. **Emergency algorithm gaps:** #405 no-IV-access arm; #1508 SVT escalation; #395 Pierre Robin and choanal atresia.
6. **#328 / #329 / #351:** breastfeeding positioning, properties and disadvantages; SL weaning rules; CHDR colour bands and birth page.
7. **#1211 nephrotic definitions and predictors**, plus a new "palpable kidneys" OSCE approach (KID p.9–10, 18).
8. **#368 preterm management column**, including PDA of prematurity (NEO p.56–61).
9. **Respiratory picture cases** (RESP p.42–48): add image cards to the matching lessons. Topics 52–59 currently have no images at all.
10. **Smaller single facts:** #462 ABG/anion gap, #449 GINA 6–11 ladder, #442 rare stridor causes, #1181 juvenile polyp, #1195 PFIC, #1182 Hirschsprung table rows, #1171 full ORS composition, #428 ASO 80–85%, #1148 DCM ECG/MRI, #1209/#1218/#1207 facts listed above.

---

## Fix status (updated 2026-11-24, after round 2)

Every gap above is now fixed in one import file, `~/Desktop/updates/1-paeds-52-59-gaps-update.sql` (941 KB). The patch sources and builder are in the shared notes folder under `paeds_a_fix/`.

**Round 1 (2026-11-23)** closed everything listed in sections (a) and (b), plus conflicts C1–C6.

**Round 2 (2026-11-24)** re-checked the updated lessons against all the raw lecture PDFs, the processed `Complete_Notes/P01–P08` notes and `_GUIDELINE_ANCHORS_2026_PAEDS.md`, and filled what was still missing.

| Topic | Items re-checked | Already covered | Added in round 2 | Not addable |
|---|---:|---:|---:|---|
| 52 Growth & Development | ~150 | ~118 | ~28 | 4 (a 64-row WHO table, a garbled annex, blank forms, empty boxes) |
| 53 Community Paediatrics | ~95 | ~93 | 2 | 0 |
| 54 Neonatology | ~240 | ~205 | ~33 | images only |
| 55 Resus & Emergencies | ~190 | ~165 | ~25 | 0 (heading-only items are taught in topics 57, 59, 60) |
| 56 Cardiology | 72 | 61 | 11 | 0 |
| 57 Respiratory | 60 | 59 | 1 | 0 |
| 58 GIT & Hepatology | ~150 | ~147 | 3 | 0 |
| 59 Nephrology | ~140 | ~140 | 0 | 0 |

The counts are approximate: an item is one concept, list, table or key fact. With these additions, every text item in the sources is in a lesson. The only things left out are images and the few not-addable items in the table.

**What the file does now**
- **77 lessons edited**: 163 new cards and 41 exact corrections. Existing cards are kept.
- **3 new lessons**:
  - Iron, folate & micronutrient supplements (Sri Lanka)
  - Acute abdominal pain in children — approach
  - Palpable kidneys — approach
- **Corrections:**
  - C1: EPI 2026 schedule, in #343 and #361
  - C2: SAM shock fluids (#333)
  - C3: RCUK 2025 newborn resuscitation (#394, #367)
  - C4: BSPED v3 DKA (#407)
  - C5: nephrotic definitions (#1211)
  - C6: Sri Lanka dog-bite categories (#1515)
  - #428 Jones 2015: the minor criterion is monoarthralgia; arthritis is a major criterion
  - #323: stairs milestone wording
- **No source words** such as "lecture note" or "as taught" anywhere in the lesson text or search text. The older wording in #449, #454, #462, #1211 and #1213 is cleaned too.
- **Guideline anchors:** the anchors file is older for newborn resuscitation (RCUK 2021) and DKA (bicarbonate <18). The lessons keep the newer RCUK 2025 algorithm and BSPED v3 guideline found in the source folder.

**Safety and test**
- Only INSERT and UPDATE statements. Every lesson edit is MD5-guarded; every new lesson is guarded by its title.
- Lesson counts are adjusted, and `content_version` is raised once.
- Tested on a scratch copy of the current local DB:
  - The first run changed 80 lessons; the second changed 0.
  - All 77 edited lessons matched the built version exactly.
  - The only words removed came from the intended corrections.
- After import, `lessons_changed` should read **80**. A lower number means some lessons were edited live since the export; those are skipped.

**Still open**
- **Images:** none added. The writers listed what is needed:
  - newborn exam photos
  - respiratory ward-round cases
  - CHDR charts
  - CHD lesion diagrams
  - snakes and bite signs
  - resuscitation equipment
  - case-conference charts, among others
- **Hidden on the website (already like this before this work):** notes attached to table cards don't show on the website in #328 (2), #449 (2), #1159 and #342.
- **Clinical review:** lines written from general knowledge, not the raw notes, are marked `# own:` in the patch files only. They need a clinician's check before import.
