# Paediatrics lesson gaps, topics 60–67 (report only)

**Scope:** course 12 (Paediatrics), topics 60–67: Neurology, Endocrinology, Haematology, Oncology, Rheumatology, Infectious Diseases, Dermatology, Genetics & Syndromes.
**Lessons counted:** 238 (`is_public = 1` and `note_data` not null). Read from local `lms_db` on 2026-11-23. No DB changes were made.
**Raw notes used** (`~/Desktop/data xyn/lesson/pedia]/`):

| Topic | Raw source (page = PDF page / slide number) |
|---|---|
| 60 Neurology | `Copy of HANDBOOK on PAEDIATRIC NEUROLOGY .pdf` (49 pp), `Neurology updates Brand new.pdf` (8 pp) |
| 61 Endocrinology | `Endocrinology .pdf` (36 pp), `bsped-dka-guideline-v3.pdf` |
| 62 Haematology | `Haematology new edited .pdf` (20 pp) |
| 63 Oncology | `Oncology brand new theory note.pdf` (22 pp) |
| 64 Rheumatology | `Rheumatology Brand new theory note.pdf` (25 pp) |
| 65 Infectious diseases | `Copy of Infectious diseases 1.pdf` (54 pp), `Copy of Infectious Diseases - Clinical Scenarios.pptx` (44 slides), `Management of Dengue fever and dengue hemorrhagic fever.pdf` (17 pp) |
| 66 Dermatology | `Dermatology Brandnew Theory note .pdf` (29 pp) |
| 67 Genetics | `Genetics, AND Syndromes.pptx` (59 slides, mostly pictures) |

**How it was checked:** I read each raw source in full, made a list of its conditions and key facts (definition, causes, features, investigations, management, complications, classifications), and checked each one against the text of every lesson in that topic. Image-only pages and table pictures were opened and read where they could be extracted. Where a lesson matched only on a word, I read the lesson text itself.

**Overall:** the lessons for these 8 topics are much fuller than the raw notes. Almost every raw fact is there, often with more detail. The real gaps are a few **Sri Lanka–specific guideline details** that the lessons replaced with UK/WHO versions, and a few **orthopaedic and skin items** that have no lesson of their own.

---

## Summary per topic

"Raw items" = conditions or concept blocks in the raw notes for that topic. Items the raw notes teach under this topic but that have a lesson in another topic count as covered, with the other lesson named in the notes column.

| Topic | Lessons | Raw items | Covered | Partly covered | Missing | Notes |
|---|---:|---:|---:|---:|---:|---|
| 60 Neurology | 38 | 38 | 36 | 2 | 0 | Hib day-care rule; DMD CK figure differs |
| 61 Endocrinology | 33 | 25 | 24 | 1 | 0 | Sri Lanka congenital hypothyroidism guideline missing |
| 62 Haematology | 28 | 22 | 22 | 0 | 0 | Complete |
| 63 Oncology | 24 | 19 | 18 | 1 | 0 | Hepatocellular carcinoma is only a differential-diagnosis line |
| 64 Rheumatology | 30 | 20 | 16 | 3 | 1 | Perthes / SUFE / Osgood–Schlatter thin; spine disorders missing. Clubfoot and DDH are in Neonatology (1505, 1504); OI, Marfan, achondroplasia are in Genetics |
| 65 Infectious diseases | 27 | 22 | 19 | 3 | 0 | Rabies uses WHO categories, not the Sri Lanka scheme; shingles thin; small leptospirosis facts. Immunisation and congenital infections are in topics 53, 54, 57 |
| 66 Dermatology | 30 | 22 | 20 | 2 | 0 | 3 neonatal rashes missing; small psoriasis/eczema facts |
| 67 Genetics | 28 | 17 | 15 | 1 | 1 | Albinism has no lesson anywhere in the course; colour blindness is only a list item. CF is in 457, PKU in 391 |
| **Total** | **238** | **185** | **170** | **13** | **2** | |

---

## (a) Whole conditions or lessons missing

| # | What is missing | Raw source and page | Where it would belong | Notes |
|---|---|---|---|---|
| a1 | **Spine disorders**: scoliosis (idiopathic, neuromuscular, congenital), kyphosis (postural, Scheuermann disease), back pain in children ("uncommon → always investigate": discitis, vertebral osteomyelitis, malignancy) | `Rheumatology Brand new theory note.pdf` p23 | Topic 64, subtopic "Approach to Joint & Limb Problems" | No lesson in course 12 covers scoliosis or Scheuermann disease as a topic. Discitis is mentioned in lessons 1362, 1363, 1372, 1389, and scoliosis only as a complication (CP, DMD, NTD, NF1). |
| a2 | **Albinism** (autosomal recessive example, with clinical picture) | `Genetics, AND Syndromes.pptx` slide 45 (picture slide, title only) | Topic 67, e.g. in 1450 "Mendelian inheritance & reading a pedigree" as an AR example, or in Dermatology 1423 (pigmentary disorders) | The word "albinism" is not in any course-12 lesson. The raw source is only a titled picture slide, so the raw content is thin. |

Near-misses. These have no lesson of their own, but the condition appears in another lesson. Listed in (b): Perthes disease, SUFE, Osgood–Schlatter (all only in 1363), hepatocellular carcinoma (only in 1360).

---

## (b) Existing lessons missing important facts

### Topic 61 Endocrinology

**1293 Congenital hypothyroidism**: the Sri Lanka (SLCP) guideline is missing. The lesson gives the UK version ("heel-prick … day 5 in the UK"). Source: `Endocrinology .pdf` pp 8–9 (pages scanned as pictures: "Hypothyroidism Sri Lanka Guidelines"). Missing points:
- Neonatal screening rules: heel-prick TSH before discharge; notify parents and paediatrician by phone when TSH > 20 mIU/L; if no heel-prick, venous TSH day 3–5; cord-blood TSH rule.
- Preterm, LBW, VLBW and sick NICU babies: when to screen (before discharge or by 4 weeks, whichever comes first). Babies on dopamine or dobutamine: screen 2 weeks after stopping.
- Capillary TSH thresholds that decide when to start treatment (≥ 40 vs 20–40 mIU/L) and what to do at each level.
- Venous TFT decision rules: low fT4 → treat at once; TSH > 20 → treat even if fT4 is normal; TSH 6–20 with normal fT4 → repeat in 2 weeks plus thyroid ultrasound (small or ectopic gland → treat regardless of fT4).
- Imaging: thyroid ultrasound for all CH; isotope scan before treatment or within 3 days of starting; never delay treatment.
- Giving levothyroxine: early morning on an empty stomach; withhold breast milk for 30–45 minutes after the dose.
- Follow-up: fT4/TSH between 8 and 9 am before the dose; first check 2 weeks after starting; fT4 kept in the upper half of the range; follow-up intervals by age (6-weekly to 6 months, 8-weekly to 12 months, 3-monthly to 3 years, then 6–12-monthly); recheck 4–6 weeks after any dose change; OFC and development at every visit.
- Re-evaluation at 3 years: who needs it (initial TSH > 20 with normal fT4 and normal USS; preterm or sick babies who needed treatment; normal TSH soon after starting), and how it is done (reduce the dose by 30% → TFT after 3 weeks → repeat USS → TSH > 10 confirms permanent CH; otherwise taper with 3-weekly TFTs, then repeat TFT 3 months after stopping).

Other endocrine notes (not gaps): the raw notes leave several headings empty ("Mixtard dosing", "Diet", "Exercise", hypoglycaemia "Definition" and "Specific management", Endocrinology p26 and p34). There is nothing to compare there.

### Topic 60 Neurology

- **1257 Meningococcal septicaemia & contact prophylaxis**: the Hib day-care rule is missing: prophylaxis in day care when **≥ 2 cases occur within 60 days**. The household rule is already there. Source: `Neurology updates Brand new.pdf` p7.
- **1266 Duchenne & Becker muscular dystrophy**: the figures differ. The raw note says CK is raised "1000 times the normal" (`HANDBOOK … NEUROLOGY` p33). The lesson says "~10–100× normal". This is a disagreement, not a missing fact. Someone needs to choose which figure to teach; I have not judged it here.
- Minor, optional: NF1/NF2 link to multiple endocrine neoplasia syndromes (`HANDBOOK … NEUROLOGY` p39). Lesson 1262 already has phaeochromocytoma and renal artery stenosis.

### Topic 63 Oncology

- **1360 Hepatoblastoma**: hepatocellular carcinoma appears only as one differential-diagnosis row ("Adolescent, chronic liver disease, AFP raised in ~60%"). Not covered: its risk factors (hepatitis B/C, tyrosinaemia, galactosaemia, glycogen storage disease, α1-antitrypsin deficiency, biliary cirrhosis), its presentation (mass, distension, anorexia, weight loss, pain), and its generally poor prognosis. Source: `Oncology brand new theory note.pdf` p15.
- **1338 Childhood cancer: overview**: HPV → anogenital cancers is missing from the infection associations. EBV, hepatitis and HIV are there. Source: Oncology p2. Minor.

### Topic 64 Rheumatology

- **1363 Approach to the limping child**: Perthes disease and SUFE appear only as differential-diagnosis lines plus one management line each. Missing (source: Rheumatology pp 5–6 and the comparison table picture on p8):
  - Perthes: M:F 5:1; 20% bilateral; mild short stature and delayed bone age; associations (DDH, mucopolysaccharidosis, achondroplasia, rickets, protein C/S deficiency); classically painless limp with limited internal rotation and abduction; mainly non-surgical care (physiotherapy, activity restriction, orthoses, surgery if needed).
  - SUFE: age 12–15 at the growth spurt; link with obesity and low sex hormones; associations (hypothyroidism, GH excess, renal osteodystrophy). Pinning and external rotation are already in the lesson.
  - The 3-way comparison table of Perthes vs SUFE vs transient synovitis.
- **1363**: Osgood–Schlatter disease is only named. Missing: traction apophysitis of the tibial tuberosity; active adolescents (boys, growth spurt); anterior knee pain worse with running and jumping; tenderness and swelling at the tuberosity; clinical diagnosis; rest, activity change, NSAIDs, stretching; self-limiting. Source: Rheumatology p23.
- **1382 SLE**: minor. Pseudotumour cerebri is not in the neurological features list. Source: Rheumatology p14.

### Topic 65 Infectious diseases

- **1415 Rabies & animal-bite management**: the lesson uses the WHO category I/II/III scheme and a 10-day animal observation. The raw notes teach the **Sri Lanka scheme** (source: `Copy of Infectious diseases 1.pdf` pp 48–50):
  - Major vs minor exposure, with each list of exposures (for example, bites with bleeding on the head, neck, face, palms, fingertips or genitalia, wild-animal bites and mucosal contamination = major; nibbling, contaminated open wounds and raw milk from a rabid animal = minor).
  - Major → rabies immunoglobulin plus vaccine. Minor → vaccine only.
  - IM schedules: major, days 0, 3, 7, 14, 30; minor, 2 doses on day 0, then day 7 and day 21.
  - Animal observation rules: PEP may be delayed and the dog or cat watched for 14 days only when the animal is healthy, observable and has proof of ≥ 2 vaccinations ≤ 2 years apart, the last within 1 year. A sick but observable animal → start PEP and stop if the animal is healthy at 14 days. Rabid, missing, stray or dead animal → full course.
  - Note: lesson 1515 (topic 55, Emergencies) also covers dog bites. Check both lessons together.
- **1404 Chickenpox**: shingles (herpes zoster) in children appears only as "latent in dorsal root ganglia → shingles later". The clinical-scenario deck has a shingles picture station. Source: `Copy of Infectious Diseases - Clinical Scenarios.pptx` slide 4. Minor.
- **1410 Leptospirosis**: minor facts missing: pretibial (shin) rash; dark-field microscopy for culture. Source: Infectious diseases 1 pp 19–20.
- **1409 Typhoid**: minor. The raw notes say typhoid vaccine is repeated every 3 years and name the oral and injectable forms (Infectious diseases 1 p15; Scenarios slide 32). The lesson names the conjugate and Vi vaccines but not the booster interval.

### Topic 66 Dermatology

- **1420 Benign neonatal skin lesions**: these neonatal rashes from the raw table are missing:
  - neonatal acne (benign)
  - miliaria / heat rash (benign)
  - neonatal lupus erythematosus (pathological)

  The other rows of the table are covered across 1419, 1420 and 1426–1427. Source: `Dermatology Brandnew Theory note .pdf` p3 (table picture).
- **1444 Psoriasis**: minor. After guttate psoriasis, most children get a recurrence within 3–5 years (Dermatology p13).
- **1424 Atopic eczema**: minor. Exclusive breastfeeding may delay onset (Dermatology p6).
- Minor: pemphigus named as a bullous-rash cause (Dermatology p18).

### Topic 67 Genetics & Syndromes

- **1450 Mendelian inheritance**: colour blindness appears only as an X-linked example in a list. The raw deck shows it with the Ishihara chart test. Source: `Genetics, AND Syndromes.pptx` slide 54. Minor.

### Topic 62 Haematology

No gaps. Every raw fact was found, including the age cut-offs for anaemia, the comparison of microcytic anaemias, chelation drugs and their side-effects, haemophilia severity bands, VKDB types, and the coagulation-profile comparison.

---

## (c) Priority: what to add first

1. **1293 Congenital hypothyroidism**: add the Sri Lanka SLCP screening thresholds, treatment rules, follow-up schedule and 3-year re-evaluation (Endocrinology pp 8–9). This is local exam content, and the lesson currently teaches only the UK version.
2. **1415 Rabies**: add the Sri Lanka major/minor exposure scheme, the IM schedules and the 14-day animal-observation criteria (Infectious diseases 1 pp 48–50). Review it together with 1515.
3. **Spine disorders**: new content for scoliosis, kyphosis/Scheuermann and back pain red flags (Rheumatology p23). This is the only rheumatology raw section with no lesson.
4. **Perthes, SUFE, Osgood–Schlatter**: expand 1363 or give each its own lesson, using the raw p8 comparison table (Rheumatology pp 5–6, 8, 23).
5. **Hepatocellular carcinoma**: add a short section, in 1360 or as a separate lesson (Oncology p15).
6. **Small fixes**: Hib day-care prophylaxis rule (1257); neonatal acne, miliaria and neonatal lupus (1420); albinism (1450 or 1423); shingles (1404); decide on the DMD CK figure (1266).

---

### Not checked

These raw pages are pictures that could not be extracted, so they were not compared:
- Dengue pp 3, 8–12, 15 (when to admit, critical-phase and shock flowcharts, ABCS complications, causes of death, recovery phase). The lessons do cover all of these topics.
- Neurology handbook p10 (CP severity picture). Lesson 1258 has GMFCS.
- Haematology p3 (causes of anaemia picture).
- Genetics slides 9–12, 25–26, 30–32, 40–42 (summary pictures). The conditions themselves are all covered.
- Infectious diseases 1 pp 51–53 (COVID-19 vaccines).

Immunisation (EPI schedule, contraindications, tetanus), congenital infections (TORCH, congenital TB, hepatitis B in newborns) and splenectomy vaccination are in the infectious-diseases raw PDF. Their lessons are in topics 53, 54 and 57, which are outside this slice, so they were not checked in detail.
