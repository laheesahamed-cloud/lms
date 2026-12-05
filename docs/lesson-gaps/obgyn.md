# O&G lesson gaps: student lessons vs raw lecture notes

Report only. No DB changes, no SQL. Checked 2026-11-23.

## Update 2026-11-25: round 3 (complete)

- **Lecture PDFs:** every leftover item is now in the lessons, including the trivia, the facts behind the MCQ stems, and the second sets of quoted figures. Lines in the notes that are wrong are never taught. Where the correct fact was missing, it was added (e.g. DMPA every 12–13 weeks, terbutaline 0.25 mg).
- **Extra resource:** the six Sri Lankan Final MBBS case books in `~/Desktop/case reso/gyn and obs/` were searched condition by condition. 207 cards were added with history, examination, investigation, local practice and management points, plus the doses those books teach. Doubtful or outdated case-book claims were left out; they are listed in the obgyn-round3-*.md files.
- **SQL now:** 102 lessons, +355 cards, 49 fixes. Tested twice on a scratch copy of the database.

## Update 2026-11-24: after the fixes (round 2 re-check)

All 40 lecture PDFs were re-checked page by page, image pages included, against the lessons **as they will be after** `~/Downloads/obgyn-gaps-update.sql`. The Complete_Notes folder was not used.

- **After round 1:** 2347 teaching points; 2255 covered (96%), 42 partly, 50 missing. Before any fixes it was 81%.
- **Round 2** added the missing exam-relevant points that were left. Examples: GTD histology and rare karyotypes, preterm-labour pathways, cervix assessment and the aims of labour care, cardinal-movement details, pelvic types, second-stage limits, forceps parts, endometrial grade and FIGO 2009, IOTA B-rules, mWHO aortopathy, oedema in pre-eclampsia, GIFT/ZIFT.
- **What is still not in the lessons is deliberate.** Minor drug doses (your rule). Trivia. MCQ stems with no answers. Statements in the notes that are typos or medically wrong:
  - terbutaline 2.5 mg
  - target BP 135/95
  - OGTT 95/180/140
  - "Digoxin" exposure
  - mefenamic acid 150–600 mg and monthly DMPA
  - endometrial stromal sarcoma as type 2 cancer
  - "Pulsatile GnRH eg letrozole"
  - varicella "does not increase fetal anomaly"
  - the second, contradictory set of conception rates
- **The full list of every change** is in [obgyn-changes.md](obgyn-changes.md).

| Lecture | Points | Covered after round 1 | Partly | Missing (then filled in round 2 unless deliberate) |
|---|---:|---:|---:|---:|
| Physiological changes | 98 | 91 | 3 | 4 |
| Hypertension | 75 | 71 | 2 | 2 |
| Heart disease | 85 | 81 | 1 | 3 |
| Diabetes | 96 | 92 | 1 | 3 |
| Anaemia | 75 | 73 | 1 | 1 |
| Red-cell antibodies | 70 | 69 | 1 | 0 |
| Infections in pregnancy | 110 | 108 | 2 | 0 |
| Antenatal care | 40 | 38 | 2 | 0 |
| Ectopic | 30 | 30 | 0 | 0 |
| GTD | 26 | 22 | 1 | 3 |
| Miscarriage | 35 | 35 | 0 | 0 |
| IUGR | 50 | 47 | 1 | 2 |
| Twins | 55 | 51 | 2 | 2 |
| PROM | 35 | 35 | 0 | 0 |
| Preterm labour | 72 | 71 | 0 | 1 |
| Induction of labour | 31 | 30 | 1 | 0 |
| Labour management | 36 | 31 | 1 | 4 |
| Mechanisms of labour | 36 | 28 | 2 | 6 |
| Operative vaginal delivery | 52 | 45 | 3 | 4 |
| Episiotomy & perineal injury | 34 | 34 | 0 | 0 |
| Breech | 75 | 74 | 1 | 0 |
| VBAC | 62 | 62 | 0 | 0 |
| UV prolapse | 70 | 70 | 0 | 0 |
| Urogynaecology | 85 | 84 | 1 | 0 |
| Menstrual cycle | 22 | 21 | 1 | 0 |
| Primary amenorrhoea | 58 | 56 | 2 | 0 |
| Secondary amenorrhoea | 55 | 54 | 1 | 0 |
| AUB | 50 | 50 | 0 | 0 |
| Adenomyosis | 28 | 28 | 0 | 0 |
| Fibroids | 70 | 69 | 1 | 0 |
| Endometriosis | 50 | 46 | 2 | 2 |
| Cervical cancer | 60 | 58 | 1 | 1 |
| Endometrial cancer | 58 | 55 | 1 | 2 |
| Ovarian tumours | 65 | 64 | 0 | 1 |
| Genital infections | 76 | 75 | 1 | 0 |
| PID | 46 | 45 | 1 | 0 |
| Subfertility | 96 | 89 | 3 | 4 |
| Subfertility (common) | 88 | 84 | 2 | 2 |
| Male subfertility | 52 | 49 | 0 | 3 |
| Unexplained subfertility | 40 | 40 | 0 | 0 |
| **Total** | **2347** | **2255** | **42** | **50** |

## Scope and method

- **Lessons:** course 14 (Gynaecology topic 32, Obstetrics topic 33) in local `lms_db`. **168 live lessons** (`is_public=1`, `note_data` not null): 78 gynaecology and 90 obstetrics.
- **Reference:** the 40 lecture PDFs in `~/Desktop/data xyn/lesson/gyn and obs/`, with their text copies in `Complete_Notes/_source_material/*.txt` (same content). Page numbers below are PDF pages. Slide pages with no text layer were rendered and viewed:
  - Real content (gaps found on these pages are included): Antenatal care p6, 9, 10, 19; VBAC p2; Labour management p10; Primary amenorrhoea p6; Secondary amenorrhoea p5; Unexplained subfertility p3; Heart disease p3; Physiology figures.
  - Blank or watermark only: Menstrual cycle p5–6, Fibroid p8, Endometriosis p7, Miscarriage p4.
- `Complete_Notes/*.html` was used only to map topics, not as the reference.
- Every lecture was read page by page. Each teaching point was checked against the matching lessons; all 168 lesson texts were searched before an item was called missing.
- Many lectures are fill-in-the-blank handouts. Blank "……" lines were not counted.
- Counts are approximate.
- No new medical content is written here. Each gap names what the lecture says and where.

## Headline

- **Lecture PDFs no lesson uses: none.** All 40 lectures feed at least one lesson; many lessons copy the lecture text closely and tag lines "(lecture)".
- **Lessons on these topics that draw little or nothing from the matching lecture:**
  - L512 Haemoglobinopathies: the anaemia lecture only lists it as a cause.
  - L538 Uterine rupture: does not use the VBAC lecture.
  - L509 Eclampsia and L510 HELLP: draw only lightly on the hypertension lecture.
  - L185 and L516, L520, L521, L523–L528: the infections lecture covers only herpes, varicella, HIV and GBS.
- **Lessons with no raw lecture at all:** contraception, PPH, puerperium, mental health, APH, amniotic fluid, thyroid, VTE and vulval disease were built from other sources, so they could not be checked.
- About **81% of raw teaching points are fully covered**; about 8% are partly covered and 9% are missing. The losses are mostly specific numbers, lists and management details, not whole conditions.
- **Weakest coverage:**
  - Heart disease in pregnancy (L132)
  - Unexplained subfertility (L156)
  - Primary amenorrhoea (L64)
  - AUB management details (L70)
  - Subfertility work-up and treatment (L153, L154, L500, L501)
  - IUGR (L164)
  - The Sri Lankan antenatal care model (L43)
- **Complete or near-complete:**
  - Adenomyosis, episiotomy/OASIS, GTD, induction of labour (apart from one misreading) and urogynaecology
  - Preterm labour, ovarian tumours and labour management

## 1. Summary table per topic

Counts are approximate item counts (one item = one teaching point: a definition, number, cause, feature, test, step, drug or complication). **Partly** = the lesson has the topic but drops the specific fact. **Conflict** = the lesson says something different from the lecture (see section 4).

| Topic | Lecture PDF | Lessons checked | Raw items | Covered | Partly | Missing | Conflict |
|---|---|---|---:|---:|---:|---:|---:|
| Gynaecology — menstrual cycle, amenorrhoea, AUB | `4.Menstualcycle-1768575523-1768575523.pdf` | 61, 62 | 22 | 20 | 0 | 0 | 2 |
|  | `4.PrimaryamenorrhoeaDr.JRajeevan-1768575523-1768575523.pdf` | 64, 466–472 | 58 | 41 | 4 | 13 | 0 |
|  | `4.SecondaryamenorrhoeaDr.J.R-1768575523-1768575523.pdf` | 67, 68, 473–477 | 55 | 40 | 5 | 9 | 2 |
|  | `5.ABNORMALUTERINEBLEEDING-1768575523-1768575523.pdf` | 70, 478, 482 | 50 | 33 | 6 | 9 | 2 |
| Gynaecology — uterine conditions & endometriosis | `5.AdenomyosisDr.J.Rajeevan-1768575523-1768575523.pdf` | 117 | 28 | 28 | 0 | 0 | 0 |
|  | `5.uterineFibroidDr.J.Rajeevan-1768575524-1768575524.pdf` | 116 | 70 | 60 | 7 | 3 | 0 |
|  | `6.ENDOMETRIOSIS-Dr.J.Rajeevan-1768575108-1768575108.pdf` | 118, 121 | 50 | 40 | 4 | 5 | 1 |
| Gynaecology — prolapse & urogynaecology | `1.UVprolapse-Dr.J.Rajeevan-1768575240-1768575240.pdf` | 124 | 70 | 64 | 3 | 3 | 0 |
|  | `1.urogynaecology-Dr.J.Rajeevan-1768575240-1768575240.pdf` | 123, 125, 126, 129, 131, 133, 135, 484 | 85 | 81 | 3 | 1 | 0 |
| Gynaecology — oncology | `3.CervicalcarcinomaDr.J.Rajeevan-1768575241-1768575241.pdf` | 136, 137, 485 | 60 | 50 | 3 | 3 | 4 |
|  | `3.EndometrialcancerDr.J.Rajeevan-1768575241-1768575241.pdf` | 138, 478, 489 | 55 | 42 | 5 | 8 | 0 |
|  | `4..OvariantumoursDr.J.Rajeevan-1768575245-1768575245.pdf` | 119, 120, 139, 481, 490 | 60 | 55 | 3 | 2 | 0 |
| Gynaecology — genital infections & PID | `5.GenitalInfectionsinGyn-1768575108-1768575108.pdf` | 146, 491–499 | 76 | 67 | 6 | 1 | 2 |
|  | `6.PID--Dr.J.Rajeevan-1768575108-1768575108.pdf` | 150 | 46 | 38 | 5 | 1 | 2 |
| Gynaecology — subfertility | `6.SUBERTILITYDr.J.Rajeevan-1768575524-1768575524.pdf` | 153, 154, 157, 500, 501 | 96 | 66 | 13 | 12 | 5 |
|  | `6.SubfertilitycommonDr.J.Raj-1768575524-1768575524.pdf` | 153, 154, 500, 501 | 88 | 66 | 11 | 9 | 2 |
|  | `6.MalesubfertilityDr.J.Rajeevan-1768575526-1768575526.pdf` | 155 | 52 | 36 | 6 | 7 | 3 |
|  | `6.UnexplainedsubfertilityDr.J.R-1768575527-1768575527.pdf` | 156 | 40 | 21 | 6 | 9 | 4 |
| Obstetrics — physiology & antenatal care | `1.physiologicalchangeinpreg-1768575521-1768575521.pdf` | 41 (also 134) | 120 | 88 | 9 | 17 | 5 |
|  | `2.AntenatalcareDr.J.Rajeevan-1768575522-1768575522.pdf` | 42, 43, 44, 166 | 40 | 30 | 4 | 6 | 0 |
| Obstetrics — early pregnancy | `2.Ectopicpregnancy-Dr.J.R-1768575240-1768575240.pdf` | 72 | 30 | 23 | 3 | 2 | 2 |
|  | `2.GTD-Dr.J.Rajeevan-1768575240-1768575240.pdf` | 73 | 22 | 21 | 1 | 0 | 0 |
|  | `2.Miscarriage-Dr.J.Rajeevan-1768575241-1768575241.pdf` | 46, 71 | 35 | 32 | 0 | 1 | 2 |
| Obstetrics — medical disorders | `1.HTinpregnancyDr.J.Rajeevan-1768575513-1768575513.pdf` | 127, 128, 507–510 | 85 | 73 | 5 | 4 | 3 |
|  | `2.DMinPregnancyDr.J.Rajeevan-1768575522-1768575522.pdf` | 130 | 100 | 79 | 9 | 8 | 4 |
|  | `4.heartdiseaseinpregnancy-1768575247-1768575247.pdf` | 132, 511 | 95 | 64 | 11 | 19 | 1 |
|  | `5.AnaemiainpregnancyDr.J.R-1768575252-1768575252.pdf` | 134 | 75 | 55 | 9 | 9 | 2 |
|  | `5.RedCellAntibodies-Dr.J.R-1768575252-1768575252.pdf` | 186 | 70 | 59 | 4 | 7 | 0 |
|  | `5.Infectionsinpregnancy-Dr.J.r-1768575108-1768575108.pdf` | 517, 518, 519, 522 | 110 | 90 | 12 | 8 | 0 |
| Obstetrics — fetal growth, twins, PROM, preterm, induction | `3.IUGRDr.Rajeeevan-1768575522-1768575522.pdf` | 164, 166, 167, 530 | 50 | 35 | 6 | 7 | 2 |
|  | `3.TwinpregnancyDr.Rajeevan-1768575522-1768575522.pdf` | 165, 529 | 55 | 45 | 2 | 5 | 4 |
|  | `3.PROM-Dr.J.Rajeevan-1768575104-1768575104.pdf` | 175 | 35 | 30 | 0 | 5 | 0 |
|  | `4.Pretermlabour-Dr.J.Rajeevan-1768575107-1768575107.pdf` | 176, 536 | 70 | 67 | 0 | 3 | 0 |
|  | `2.InductionofLabour-Dr.J.R-1768575103-1768575103.pdf` | 174, 169 | 30 | 29 | 0 | 0 | 1 |
| Obstetrics — labour & operative delivery | `1.LabourmanagementDr.J.Rajeevan-1768575103-1768575103.pdf` | 171, 173, 177, 178, 537 | 32 | 28 | 3 | 1 | 0 |
|  | `1.TheNormalMechanismsofLabour-1768575102-1768575102.pdf` | 171, 173 | 30 | 27 | 2 | 0 | 1 |
|  | `2.OPerativevaginaldeliveries-1768575104-1768575104.pdf` | 198, 202 | 45 | 40 | 4 | 0 | 1 |
|  | `2.episiotomyandperinealinjury-1768575103-1768575103.pdf` | 201, 544 | 34 | 34 | 0 | 0 | 0 |
|  | `4.Breechpresentation-Dr.J.R-1768575107-1768575107.pdf` | 199, 180, 542 | 75 | 67 | 4 | 3 | 1 |
|  | `4.VBAC-Dr.J.Rajeevan-1768575107-1768575107.pdf` | 200, 538, 202 | 60 | 50 | 3 | 7 | 0 |
| **Total** | 40 lectures | | **2359** | **1914** (81%) | **181** | **207** | **58** |

## 2. (a) Whole conditions or concepts missing

No lesson covers these at all. Source = lecture PDF in `~/Desktop/data xyn/lesson/gyn and obs/` and its page (the matching `Complete_Notes/_source_material/*.txt` has the same text).

### Gynaecology — menstrual cycle, amenorrhoea, AUB

**`4.PrimaryamenorrhoeaDr.JRajeevan-1768575523-1768575523.pdf`**

- Hydrocephalus as a congenital hypogonadotrophic cause ("Hydrocephalus (short stature)") — raw p1
- Central trauma and central infection/inflammation ("Encephalitis", "Meningitis") as acquired hypogonadotrophic causes — raw p2
- True hermaphrodite (ovotesticular DSD) and "Absent mullerian inhibitor" under heterosexual development — raw p5
- Ovarian causes: "Surgical removal" (trauma) and "severe genital tuberculosis causes ovarian damage" — raw p3

### Gynaecology — subfertility

**`6.SUBERTILITYDr.J.Rajeevan-1768575524-1768575524.pdf`**

- Vaginal/bimanual examination findings in the subfertile woman: "Cervix anteriorly directed in retroverted fix uterus", "Uterus enlarged in fibroids", "Retroverted and fixed in endometriosis, chronic PIDs", "Adnexae masses in endometriosis and hydrosalphynx", "POD tender nodules in endometriosis". No subfertility lesson has an examination section — raw p25
- Post-coital test method and interpretation: woman attends "without washing the vagina", cervical mucus examined for active sperm; "active sperms … exclude the cervical hostility, dead sperms indicate cervical hostility", "no sperm seen indicate failure of ejaculation". L501 only says the test is no longer recommended and why — raw p37
- Balloon tuboplasty / tuboplasty as a tubal surgery. L500 lists salpingostomy, adhesiolysis and fimbrioplasty only (grep "tuboplasty" finds nothing) — raw p43–44

**`6.SubfertilitycommonDr.J.Raj-1768575524-1768575524.pdf`**

- Staging of hydrosalpinx/tubal damage (4 stages): "1. Thin wall with little fibrosis 2. Thick wall – good mucosa (salpingostomy increase pregnancy rate) 3. Thick walled with mucosal damage 4. Tubo ovarian mass or fibrosis". L500 has only "thin-walled with good mucosa does best" — raw p3–4
- Post-operative adhesion prevention "Irrigation with normal saline" — raw p6

**`6.MalesubfertilityDr.J.Rajeevan-1768575526-1768575526.pdf`**

- Couple-level distribution "Female 38%, Both 27%, Not in both partner 15%" — raw p1

**`6.UnexplainedsubfertilityDr.J.R-1768575527-1768575527.pdf`**

- Age-stratified management algorithm (raw p3 image): "<35 years: <2-year duration → expectant management up to 2 years → stimulated IUI with FSH (3–6 cycles) → IVF; >2-year duration → stimulated IUI (3–6 cycles) → IVF"; "35–39 years: >1-year duration → stimulated IUI with FSH (2–3 cycles) → IVF"; ">39 years: irrespective of duration → stimulated IUI with FSH (up to 2 cycles) → IVF". No lesson has this pathway — raw p3
- Tubal flushing / perturbation as a treatment option (grep finds nothing) — raw p2
- Comparative evidence "IUI + IO increase live birth two fold compared to IUI in natural cycle" and "IVF vs IUI + COH – effectiveness is similar, no difference in multiple pregnancy or OHSS" — raw p2

### Obstetrics — physiology & antenatal care

**`1.physiologicalchangeinpreg-1768575521-1768575521.pdf`**

- Respiratory volume and capacity definitions: tidal volume, IRV, ERV, residual volume, TLC, VC, IC, FRC; "minute volume = tidal volume x rate"; "physiological dead space = anatomical dead space + alveoli not in gas exchange" — raw p28–29 (L41 gives only the changes, no definitions)
- Fetal vs maternal O2 dissociation curve (fetal curve lies to the left of the maternal curve) — raw p32 figure (L41 only says maternal curve shifts via 2,3-DPG)
- Arterial PO2 rises slightly across gestation (graph ~85 → ~95 mmHg) — raw p31 figure (L41 covers PaCO2 only)

**`2.AntenatalcareDr.J.Rajeevan-1768575522-1768575522.pdf`**

- Sri Lankan "Proposed Maternal Care Model" (domiciliary + clinic care): PHM early registration "preferably 6-8 weeks" at clinic or home; booking visit at 6-8 wk with risk split into low / uncertain / high (refer to specialist); clinic visits at 12-14, 18-20, 22-24, 26-28, 32-34, 36, 38, 40 wk ("if no pains admit for inward review"); home visits at 6-12, 22-24 and 36-38 wk; antenatal classes I-III (one per trimester); KCC chart; postnatal home visits at 0-5 d, 5-10 d and 14-21 d, postnatal clinic visit at 4-5 wk ("Apply EPDS screening tool"), home visit at 6-7 wk; then well-woman, family-planning and infant-care services — raw p6. Nothing found in les/ (grep: PHM only as partial mole; "field clinic", "home visit", KCC: none).
- Weight gain in pregnancy by pre-pregnancy BMI: <18.5 → 12.5-18 kg; 18.5-24.9 → 11.5-16 kg; 25-29.9 → 7.0-11.5 kg; ≥30 → ≤6.8 kg — raw p9. L41 gives only an average total gain of 10-12.5 kg.
- Antenatal health-education topics from the poster: diet & rest, personal hygiene, sexual intercourse, drugs, exercise, travel, care of breasts. Also "Under RCH, a minimum of 3 antenatal visits", and at the third-trimester visit "Assess adequacy of pelvis" — raw p19.
- Respectful maternity care ("All women deserve respectful maternity care"; women who feel unsafe miss visits, which raises the risk of death and disability) — raw p20.

### Obstetrics — medical disorders

**`2.DMinPregnancyDr.J.Rajeevan-1768575522-1768575522.pdf`**

- WHO non-pregnant glucose categories table: Normal (fasting <6.1 / 2h <7.1), Impaired glucose tolerance (fasting <7.0, 2h 7.8–11.1), Impaired fasting glucose (fasting 6.1–7.0, 2h <7.8), Diabetes (fasting >7.0, 2h >11.1) mmol/L — raw p1 (grep of all lessons: only L68 mentions IGT/IFG, not this table in pregnancy context)

**`4.heartdiseaseinpregnancy-1768575247-1768575247.pdf`**

- NYHA functional classification table: I no breathlessness/uncompromised; II breathlessness on severe exertion/slightly compromised; III breathlessness on mild exertion/moderately compromised; IV breathlessness at rest/severely compromised — raw p3 (L132 only says "re-grade NYHA")
- Rheumatic heart disease: "Immunologic injury by group A haemolytic strep", "Common acquired heart disease" — raw p6
- Mitral regurgitation as its own lesion: commonest aetiologies MVP and rheumatic heart disease; can lead to pulmonary HT and right heart failure — raw p7 (L132 only lumps MR/AR as well tolerated)
- Aortic regurgitation causes: congenital bicuspid valve, rheumatic heart disease, endocarditis, aortic root dilatation (Marfan, syphilis) — raw p7
- Pulmonary hypertension types: primary (idiopathic) vs secondary (Eisenmenger, chronic pulmonary thromboembolism, connective tissue disorders, sickle cell disease, cardiac — ASD, VSD, MS, PDA) — raw p6

**`5.AnaemiainpregnancyDr.J.R-1768575252-1768575252.pdf`**

- Arguments FOR vs AGAINST routine prophylactic iron — For: diet alone does not meet needs, many enter pregnancy depleted, improves maternal/neonatal stores and reduces deficiency in next pregnancy, low dose avoids GI SE; Against: "interferes with Zn absorption", "high maternal Hb associated with poor pregnancy outcomes", "excess iron can result in free radicals", "concern of fe overload in haemochromatosis" — raw p3
- Selective (S ferritin <50 µg/L) vs routine iron supplementation choice — raw p3
- Pre-pregnancy management of anaemia: replenish stores by diet/supplements, "adequate spacing of children", "counsel on family planning" — raw p2–3

**`5.RedCellAntibodies-Dr.J.R-1768575252-1768575252.pdf`**

- Intravenous immunoglobulin (future therapy): to mother "may prolong the time interval before the first intrauterine treatment"; to infant "may reduce severity of hyperbilirubinaemia and number of exchange transfusions" — needs more studies — raw p7

**`5.Infectionsinpregnancy-Dr.J.r-1768575108-1768575108.pdf`**

- Natural history/stages of HIV infection: acute primary infection "2 weeks to 3 months after exposure" with fever, fatigue, lymphadenopathy or rash; clinically latent phase "up to and beyond 10 years" with thrombocytopenia, lymphopenia, anaemia; symptomatic disease — persistent generalised lymphadenopathy, weight loss, fever, diarrhoea, encephalopathy, neuropathy, opportunistic infections, secondary cancers — raw p6 (L517 has only "weight loss, opportunistic infections, recurrent candida/HSV")
- Prenatal diagnosis of fetal varicella syndrome: USS "limb deformity, microcephaly, hydrocephalus, soft tissue calcification and FGR"; "VZV DNA can be detected in amniotic fluid by PCR" — raw p4

### Obstetrics — fetal growth, twins, PROM, preterm, induction

**`3.IUGRDr.Rajeeevan-1768575522-1768575522.pdf`**

- Differential diagnosis of "Fundus less than POA" as a clinical sign: wrong date, healthy small fetus, oligohydramnios, non-longitudinal lie, SGA/IUGR, engaged head, IUD — raw p1. L164 lists only wrong dates, constitutional and preterm. L530 mentions SFH < dates only as a feature of oligohydramnios.

**`3.PROM-Dr.J.Rajeevan-1768575104-1768575104.pdf`**

- Amnioinfusion in PPROM: "Volume of amniotic fluid remaining has a prognostic value before 26 weeks"; amnioinfusion makes "no difference in CS, low Apgar, neonatal death, pulmonary hypoplasia" — raw p3 (no hit in any lesson).
- Fibrin sealants: "Particularly useful in iatrogenic cases. But for spontaneous rupture not been adequately tested" — raw p3 (no hit in any lesson).

**`4.Pretermlabour-Dr.J.Rajeevan-1768575107-1768575107.pdf`**

- Other / newer prediction tools: "Home uterine activity monitors", "Salivary oestriol", "New CRH binding proteins", "inflammatory markers" — raw p2.

### Obstetrics — labour & operative delivery

**`1.LabourmanagementDr.J.Rajeevan-1768575103-1768575103.pdf`**

- "Prolonged latent phase" as a partogram labour pattern (the blue flat line on the "Labour patterns" slide). It appears only as a one-line mention in L539 (OP position), and is not in L173 or L178 — raw p10 (image)

**`4.Breechpresentation-Dr.J.R-1768575107-1768575107.pdf`**

- Mode-of-delivery decision for **the woman already in labour with a breech**. The raw lists the factors: her wishes (**three-domain decision model**), available expertise, stage of labour, fetal wellbeing, parity and previous labour performance, POA, and any underlying cause. It also notes that informed choice is "more challenging" in labour. Not in L199 — raw p3

**`4.VBAC-Dr.J.Rajeevan-1768575107-1768575107.pdf`**

- The **VBAC antenatal care schedule** (RCOG Appendix II) is absent from L200 — raw p2 (image). The schedule:
  - 12+0 wk: written information on VBAC vs ERCS
  - 18–21 wk: anomaly scan plus placental localisation; rescan at **32–34 wk** if low-lying placenta with a previous CS
  - 21–28 wk: counselling appointment with a decision aid or checklist, and a review of the previous CS records
  - 32–34 wk: obstetrician-led assessment for low-lying placenta (to plan for possible accreta)
  - by 36 wk: obstetrician-led mode-of-delivery decision for women who chose ERCS, are undecided, or have complications (multiple pregnancy, macrosomia ≥4 kg, SGA/FGR, PE)
  - after 39 wk: ERCS
  - **41+0 wk**: senior obstetrician review if planned VBAC has not laboured. Options: membrane sweep, prostaglandin, amniotomy, Foley IOL, ERCS, or expectant management

## 3. (b) Existing lessons missing important facts

Grouped by lecture. `L<id>` = `lessons.id`. "partly" = the lesson touches the point but leaves out the detail quoted.

### Gynaecology — menstrual cycle, amenorrhoea, AUB

#### `4.Menstualcycle-1768575523-1768575523.pdf` → lessons 61, 62

- Nothing important missing.

#### `4.PrimaryamenorrhoeaDr.JRajeevan-1768575523-1768575523.pdf` → lessons 64, 466–472

- L64 Primary amenorrhoea: hypothalamic tumour management — "Cranial imaging ... treatment usually involves neurosurgery and/or radiotherapy" (raw p2)
- L64: raw marks each hypothalamic/pituitary cause with "(short stature)" (hypothalamic tumour, empty sella, Sheehan, trauma); lesson only says "may have short stature" (partly) (raw p1–2)
- L64: "Isolated GnRH deficiency" listed as a separate congenital cause (partly — only Kallmann covered) (raw p1)
- L64: iatrogenic central cause "Chemotherapy" (only irradiation mentioned) (partly) (raw p2)
- L64: "Resistant ovary syndrome ... can present with premature menopause" — listed by name only (partly) (raw p3)
- L64: examination — "Clitoris (clitoral index >35 mm² ... androgen effect, >100 mm² ... virilization)" (raw p6)
- L64: examination — CVS "abnormalities present in Turner's syndrome, rarely in Rokitansky syndrome" (raw p6)
- L64: "Normal size ovaries on USS & autoantibodies suggest autoimmune ovarian failure" with raised FSH/LH (raw p7)
- L471 MRKH: "Laparoscopy" as a diagnostic step (raw p5)
- L471 MRKH: "Ova retrieval is challenging" for IVF-surrogacy, and "Other option is adoption" (raw p5)

#### `4.SecondaryamenorrhoeaDr.J.R-1768575523-1768575523.pdf` → lessons 67, 68, 473–477

- L473 Functional hypothalamic amenorrhoea / L67: weight-loss threshold "loss of 10-15kg below body weight" (BMI <19 and fat <22% are covered) (raw p1)
- L67: "Serum cholesterol" as a routine extra test (only lipids for PCOS) (partly) (raw p2)
- L476 Asherman's: "IUCD for 2-3 months" — lesson merges IUD/balloon/Foley into "~10 days"; raw gives IUCD 2–3 months, Foley 10 days (partly) (raw p2)
- L475 POI: infection cause "PID" (mumps/TB/HIV/CMV present, PID absent) (raw p3)
- L475: diagnostic level "FSH/LH 15-20" (lesson only "menopausal range") (partly) (raw p3)
- L475: HRT and bone — "Late correction increases bone mass density but does not restore the bone mineral density. Prevention is needed." (raw p3)
- L475: HRT and cardiovascular — "increasing HDL and reducing LDL. But triglycerides also increase." (raw p3)
- L475: "Overall mortality increased by 50%" (lesson says increased mortality, no figure) (partly) (raw p3)
- L474 Hyperprolactinaemia: "5% visual field defects" (30% galactorrhoea covered) (raw p3)
- L474: "oestrogen deficiency – If PCT positive, can be PCOS" (raw p3)
- L474: macroadenoma "can be associated with acromegaly" (raw p4)
- L474: bromocriptine time course — "fall in prolactin levels within a few days ... reduction of tumour volume within 6 weeks"; SE "vomiting" (raw p4)
- L474: surgery indications — "Non-functioning tumours" and intolerable drug side-effects as "the most common indication" (intolerance listed, "most common" missing) (partly) (raw p4)
- L474: causes figure — "Adrenal insufficiency", "Liver disease", "PCOS", "Idiopathic hyperprolactinemia", breast feeding (neurogenic) not in causes list (raw p5 figure)

#### `5.ABNORMALUTERINEBLEEDING-1768575523-1768575523.pdf` → lessons 70, 478, 482

- L70 AUB/HMB: "Most blood loss within the 1st 3 days" (raw p1)
- L70 / L482 Endometrial polyps: polyp prevalence "8 – 35%" (raw p2)
- L70: coagulopathy "More in young women" (partly: "since menarche") (raw p3)
- L70: management decided by "Age, Fertility wishes, Pattern / severity of symptoms, Degree of social disruption" (partly) (raw p4)
- L70: endometrial biopsy indications — "History of chronic anovulation, infertility / DM", "Family History of endometrial CA", "Age > 45 years, if previous Rx have failed" (lesson gives ≥45, treatment failure, generic risk factors) (partly) (raw p4–5)
- L70: non-hormonal therapy indication "Avoid hormonal Rx, Fertility wishes" (partly) (raw p5)
- L70: NSAIDs "Well tolerated, SE – GI symptoms" (raw p5)
- L70: COCP "Reduce PVB (43%), controlling cycle irregularities & relieving pain" (raw p5)
- L70: cyclical progestogens for "Controlling bleeding 2ndary to ovulatory dysfunction"; SEs "Bloating, Fluid retention, Breast tenderness, Breakthrough bleeding, Bone mineral loss (Reversed)" (raw p5)
- L70: LNG-IUS "80% reduction in 3-6 months & 90% in 12 months" (lesson "70–90%", no time course) (partly); "Breakthrough bleeding – 10% - beyond 12 months" (raw p5)
- L70: ablation is "complete ablation of endometrium down to regenerative layer"; first-generation SEs "Operator dependent, Time consuming, Risk of systemic fluid absorption, Ux perforation & heat damage to adjacent structures" (raw p6)

### Gynaecology — uterine conditions & endometriosis

#### `5.AdenomyosisDr.J.Rajeevan-1768575523-1768575523.pdf` → lessons 117

- Nothing important missing.

#### `5.uterineFibroidDr.J.Rajeevan-1768575524-1768575524.pdf` → lessons 116

- L116 Uterine fibroids: conservative management "Iron deficiency anaemia- Rx with oral iron" (lesson only checks FBC/ferritin) (partly) (raw p3)
- L116: tranexamic acid "Preferable than NSAIDS as first line Mx" (partly) (raw p3)
- L116: LNG-IUS "Doesn't affect fibroid volume" and "More effective than COCP" (partly) (raw p3)
- L116: GnRH analogues — "After cessation re-growth is rapid" (raw p4)
- L116: GnRH intra-operative benefits — "less need for midline incision", "Make vaginal approach easy than abdominal" (lesson: "easier surgical approach/less blood loss") (partly) (raw p4)
- L116: "GnRH in combination with low dose HRT will achieve long term relief of HMB (in patient who decline surgery)" (partly — add-back mentioned only as duration rule) (raw p4)
- L116: routes — "Goserelin 3.6 mg monthly subcutaneous implant", "Naferalin- intra nasal spray" (drug names present, route/frequency absent) (partly) (raw p4)
- L116: myomectomy risks "High intra-operative bleeding, Post op anaemia, Need of blood Tx, Adhesion formation" (only febrile/ileus/hysterectomy listed) (partly) (raw p4)
- L116: open myomectomy "Risk of blood Tx - 8%" (raw p5)
- L116: management decision also on "Available facility and competence" (raw p2)

#### `6.ENDOMETRIOSIS-Dr.J.Rajeevan-1768575108-1768575108.pdf` → lessons 118, 121

- L118 Endometriosis: "Classification ... According to histological sub types" (named in raw, absent in lesson) (raw p1)
- L118: "Umbilicus - cyclical bleeding" as a symptom (umbilicus only listed as a site) (partly) (raw p3)
- L118: management depends on "Woman's age, desire for pregnancy, severity ... extent ..., Results of previous therapy" (partly) (raw p3–4)
- L118: NSAID doses "Ibuprofen 800-1200mg/d", "Mefenemic acid 150-600mg/d" (raw p4)
- L118: "DMPA - 150mg monthly for 6 months" (lesson: DMPA IM, no dose/duration; note raw says "monthly") (raw p4)
- L118: "Leuprolide (lupron) - IM every month for 6 months" (dose given, duration missing) (partly) (raw p5)
- L118: new treatments "TNF inhibitors", "MMP inhibitors (matrix metaloproteinases)" (others listed are covered) (raw p5)
- L118: corrective surgery "adenomyomectomy" (adhesiolysis covered) (partly) (raw p5)
- L118: curative surgery "TAH and BSO followed by HRT" (HRT after definitive surgery not stated) (raw p5)

### Gynaecology — prolapse & urogynaecology

#### `1.UVprolapse-Dr.J.Rajeevan-1768575240-1768575240.pdf` → lessons 124

- L124 Uterovaginal prolapse: vault prolapse occurs in **10% after hysterectomy done for prolapse**. The lesson keeps only the 2% after hysterectomy for benign disease (raw p6)
- L124: only **0.5% of vault prolapse needs further surgery** (raw p6)
- L124: **trauma** is listed as a risk factor in the raw table. It is not in the lesson's risk-factor table (raw p2)
- L124: the DeLancey Level III detail (distal vagina attached to the **urethra anteriorly, perineal body posteriorly, levators laterally**) is compressed to "distal fusion" (raw p1). Partly covered.
- L124: the iatrogenic risk factor names **abdominal and vaginal hysterectomy** specifically. The lesson says "previous hysterectomy" (raw p2). Partly covered; wording only.

#### `1.urogynaecology-Dr.J.Rajeevan-1768575240-1768575240.pdf` → lessons 123, 125, 126, 129, 131, 133, 135, 484

- L129 OAB: the raw gives the intravesical botulinum toxin A dose as **200 IU**. The lesson says "~100 IU for idiopathic, up to 200 IU", so the lecture figure is present only as the upper limit (raw p10). Partly covered; borderline conflict.
- L129: "**oestrogen deficiency may increase the risk of developing OAB following the menopause**". The lesson mentions vaginal oestrogen as an adjunct but not this risk statement (raw p9)
- L129 / L126: the mixed-incontinence PFMT statement is covered in L129. Bladder retraining "after 6 weeks if no improvement consider medications" is covered. No gap.
- L126 SUI: the duloxetine mechanism is covered. The raw lists "Anterior repair and Kelly plication of urethra **if cystourethrocele present with SUI**" as a stand-alone surgical option. It appears in the lesson only within the combined-operation options (raw p3). Partly covered.
- Lessons L123, L484, L131, L133 and L135 are outside this lecture's scope. The lecture's only physiology point (continence = contracted urethra via internal + external sphincter) is in L125.

### Gynaecology — oncology

#### `3.CervicalcarcinomaDr.J.Rajeevan-1768575241-1768575241.pdf` → lessons 136, 137, 485

- L137 Cervical cancer: rate of positive pelvic and para-aortic nodes by stage (e.g. 1a1 0.6%/0%, 1a2 4.8%/<1%, 1b 15.9%/2.2%, 2 24.5%, 3 44.8%/30%, 4 55%/40%) (raw p6)
- L137: "intestinal" listed among other histological types (raw p5)
- L137: stage 1A1 "If margins not clear can repeat cone biopsy or if family completed hysterectomy" (partly) (raw p6)
- L485 CIN: colposcopy indications "Progression of LSIL to HSIL", "Patient with poor compliance with LSIL" (partly) (raw p4)
- L485: HSIL — "If biopsy is negative → Follow up smear and act accordingly"; positive follow-up smear → refer (partly) (raw p2)
- L136/L485: smear "not indicated in women < 21 years" (MCQ stem p7)

#### `3.EndometrialcancerDr.J.Rajeevan-1768575241-1768575241.pdf` → lessons 138, 478, 489

- L138 Endometrial cancer: Type 2 histology also includes "squamous" and "endometrial stromal sarcomas" (raw p1)
- L138: stage at presentation "Stage I 75% ... Stage III 13% ... Stage IV 3%" and 5-year survival "Stage II 65%, Stage III 30%, Stage IV 10%" (lesson only stage I ~80%, stage IV vague) (partly) (raw p2)
- L138: lymphatic spread to "External, internal, obturator and paraaortic LN" (lesson: pelvic → para-aortic) (partly) (raw p2)
- L138: "Staging - surgico-pathological" (raw p4)
- L138: "Common site for distance spread are vagina and lungs" (sites listed but not ranked) (partly) (raw p4)
- L138: radiotherapy indications incl. "Definitive for medically unfit", "For local recurrences – In lung, brain, bone", "Advanced disease" (partly) (raw p5)
- L138: radiotherapy complications "25% of patients, Mostly in GI tract ... GU symptoms" (raw p5)
- L138: chemotherapy "Acute and chronic toxicities are higher compared to radiotherapy" (raw p6)
- L138: "Only 13% of woman have stage 3 and 4 disease" (raw p6)
- L138: "If lower vagina also involved primary treatment is radiotherapy" (raw p6)
- L138: widespread nodal disease → palliative "High dose oral progesterone, Chemotherapy, Radiotherapy for mets" (raw p6)

#### `4..OvariantumoursDr.J.Rajeevan-1768575245-1768575245.pdf` → lessons 119, 120, 139, 481, 490

- L139 Ovarian cancer: risk factor "Subfertility Rx" (fertility treatment) (raw p2)
- L139: surgery type "Delayed primary surgery – CT guided biopsy followed by neoadjuvant chemo and surgery" (only "image-guided biopsy if NACT planned") (partly) (raw p5)
- L139: "Stage I and II - lymphadenectomy of involved nodes" (lesson: "node assessment") (partly) (raw p5)
- L139: "Second look laparotomy – After 1 year to see chemo response" (lesson only says abandoned) (partly) (raw p5)
- L139: chemotherapy toxicity "Changes in bowel habits" (raw p5)

### Gynaecology — genital infections & PID

#### `5.GenitalInfectionsinGyn-1768575108-1768575108.pdf` → lessons 146, 491–499

- L492 Gonorrhoea: the regimen for "allergy to penicillin or cephalosporin" ("Spectinomycin 2g single dose IM", "Azithromycin 1g oral single dose") appears only as drug names inside an exam-trap line. The doses and the allergy indication are missing (raw p6)
- L492 Gonorrhoea: proctitis "with rectal bleeding, discharge and pain". The lesson says only "proctitis" (raw p5)
- L493 Genital chlamydia: pregnancy option "Erythromycin 500mg 12 hourly for two weeks" is named without dose or duration (raw p7)
- L494 Syphilis: "Erythromycin 500mg qds for 14 days" is named without dose or duration (raw p9)
- L491 Genital herpes: the diagnostic list "Serum from vesicle", "Virus seen on electron microscopy" and culture is missing. The lesson gives only HSV PCR and calls culture "older" (raw p7)
- L497 Trichomoniasis: "abdominal discomfort" among the symptoms is missing (dysuria and frequency are present) (raw p4)

#### `6.PID--Dr.J.Rajeevan-1768575108-1768575108.pdf` → lessons 150

- L150 PID: outpatient "Alternative Regimen 1: intramuscular ceftriaxone 500 mg immediately, followed by azithromycin 1 g/week for 2 weeks" is missing entirely (raw p4)
- L150 PID: gentamicin dosing "2mg/kg loading dose followed by 1.5mg/kg 3 times daily [a single daily dose of 7mg/kg may be substituted]" and step-down "oral clindamycin 450mg 4 times daily" are missing. The lesson names IV clindamycin + gentamicin without doses (raw p5)
- L150 PID: microbiology "Gonorrhea – culture, NAAT". Gonococcal culture is missing; the lesson gives NAAT only (raw p4)
- L150 PID: "Test for TB" in the work-up is missing. HIV and syphilis serology are listed (raw p4)
- L150 PID: "Laparoscopy may help early resolution of the disease". The lesson gives laparoscopy only for abscess drainage or adhesiolysis (raw p5)

### Gynaecology — subfertility

#### `6.SUBERTILITYDr.J.Rajeevan-1768575524-1768575524.pdf` → lessons 153, 154, 157, 500, 501

- L153 Subfertility: conception by month "After 1 mo. 20% will conceive". The 1-month figure is missing (raw p4)
- L153 Subfertility: alcohol long-term effects "Erectile dysfunction, small testis" are missing. The lesson has only "alcohol intoxication may affect semen quality" (raw p8)
- L153 Subfertility: other factors "Age", "STDs", "Prescribed over the counter and recreational use drugs", "Occupation". Recreational drugs and occupation are present; prescribed/OTC drugs are missing (raw p9)
- L153 Subfertility, general advice: "Avoid lubricants spermicidal jellies and creams" and "Avoid fertility impairing medication" are missing (raw p39)
- L153 Subfertility: ideal coital frequency "3-4 time per week in fertile period". The lesson says every 2–3 days; the raw figure is not stated (raw p39)
- L155 Male subfertility: pre-testicular "Acquired – isolated LH deficiency, Cushing syndrome" is missing (raw p13)
- L155 Male subfertility: testicular "Granulomatous diseases". This is only indirectly present (sarcoid/TB listed under hypothalamic-pituitary) (raw p13)
- L155 Male subfertility: Klinefelter features "Tall stature", "Poor muscle tone", "Lower IQ than sibs", "Reduced secondary sexual characteristics", female-type pubic hair, narrow shoulders/wide hips. The lesson has only 47,XXY, small testes and gynaecomastia (raw p14)
- L153/L501: ovarian causes list "Premature ovarian failure", "Oophoritis". Oophoritis as a cause of subfertility is missing (it appears only as a PID structure in L150) (raw p21)
- L500 Tubal factor: acquired tubal blockade from "Crohns disease" is missing (appendicitis, TB and endometriosis are present) (raw p22)
- L501 Uterine factors: "Uterine didelphys" (congenital anomaly) and "Endometritis" as uterine causes are missing. Septate, fibroids and adenomyosis are present (raw p23)
- L501: cervicitis described as "hostile acidic environment, glands unresponsive to estrogen". Only "hostile mucus (chlamydial cervicitis)" is present; the mechanism is missing (raw p24)
- L501/L153: hysteroscopy findings list "Cervix – polyps", "Endometrium hyperplastic / proliferative", "Tubal ostium – visualized or not". The endometrial appearance and tubal ostia items are missing (raw p33)
- L153: test for ovulation "Laparoscopic visualization of corpus luteum" is missing. BBT, fern, spinnbarkeit, day-21 progesterone, TVS, endometrial biopsy and LH kit are all present (raw p35)
- L153: "Laparoscopic Dye test – bilateral spilling of dye … indicates both tubes are patent". L500 says only "bilateral patency" with no mention of dye spill (partly) (raw p31)

#### `6.SubfertilitycommonDr.J.Raj-1768575524-1768575524.pdf` → lessons 153, 154, 500, 501

- L153 Subfertility: factor table numbers "Previous pregnancy = 1.8", "<3 years trying = X1.7". The lesson has the factors but drops the multipliers (raw p1)
- L153 Subfertility: intercourse "during the 6 days prior to ovulation, and particularly 2 days before ovulation". The "particularly 2 days before" point is missing (raw p1)
- L153 Subfertility: baseline USS/TVS "Uterus – fibroid, adenomyotic; Ovary – mobility, volume" is not listed as a baseline investigation (raw p2)
- L153 Subfertility: tubal patency test "Chlamydia antibodies" (serology) is missing. The lesson has only a chlamydia screen for active infection (raw p2)
- L153 Subfertility: ovarian reserve "FSH". L153 gives AMH/AFC only (day 2–5 FSH appears in L156) (partly) (raw p2)
- L154 Ovulatory disorders: Cushing exclusion by "Dexamethasone suppression test" is missing (the lesson says only "excess cortisol") (raw p3)
- L154 Ovulatory disorders: "FAI > 5% indicate hyperandrogenemia" is missing (grep FAI finds nothing) (raw p3)
- L154 Ovulatory disorders: weight-loss drug "Sibutramine" is missing (orlistat and bariatric surgery are present) (raw p3)
- L154 Ovulatory disorders: clomiphene resistance options "Letrozole / anastrozole". Anastrozole is missing (raw p3)
- L154 Ovulatory disorders: clomiphene "Cumulative pregnancy rate 67% over 6 months" and "Do serial USS" are missing. "Luteinized unruptured follicles 20-30%" appears without the figure (raw p5)
- L154 Ovulatory disorders: metformin indication "Glucose intolerance" and side effects "nausea, vomiting and other gastrointestinal disturbances" are missing (raw p5)
- L154 Ovulatory disorders: ovarian drilling mechanisms ("Reducing the size of enlarged ovaries", "Reducing abnormal hormone secretion (androgens)", "Reducing secretion of inhibitory factors"), "Spontaneous ovulation rate 60-70%", and "either restores ovulatory cycles or increases the sensitivity of the ovary to medical induction" are missing (raw p5)
- L154 Ovulatory disorders: pulsatile GnRH indications "a purely hypothalamic cause" and "recovered weight-related amenorrhoea but who are still not ovulating", "Unifollicular ovulation", "Conception rate 20-30% per cycle, 80-90% after 12 months" are missing. The lesson has only "Group I: pulsatile GnRH" (raw p6)
- L154 Ovulatory disorders: FSH preparations "Urinary derived – Urofollitrophin, human menopausal gonadotropin; Recombinant FSH" and "No difference in OHSS". Equal effectiveness is present; the preparation names and the OHSS point are missing (raw p6)
- L154: "Anovulation 30%" (share of subfertility). The lesson says ~1 in 4 / 20–25% (minor) (raw p3)

#### `6.MalesubfertilityDr.J.Rajeevan-1768575526-1768575526.pdf` → lessons 155

- L155 Male subfertility: Y-chromosome deletion frequencies "Azoospermia 5-10%, Oligozoospermia 2-5%" are missing (raw p4)
- L155 Male subfertility: CF mutations affect development of "Ejaculatory ducts, Seminal vesicles, Distal 2/3 of epididymis". The lesson has only CBAVD/CFTR (raw p4)
- L155 Male subfertility: "Viral orchitis 15-25% adult men" is missing (mumps orchitis named without a figure) (raw p4)
- L155 Male subfertility: varicocele "Incidence general 10-15%, abnormal sperm 25%, common on left side x10" is missing (raw p5)
- L155 Male subfertility: hypothalamic-pituitary causes "Vascular" and "Drugs/hormonal (↑prolactin, ↑testosterone, ↑estrogen)". Vascular is missing; ↑oestrogen and exogenous ↑testosterone appear only as anabolic steroids (partly) (raw p3)
- L155 Male subfertility: testicular acquired causes "Environmental toxins" and "Systematic disorders" are missing (raw p3)
- L155 Male subfertility: associated-factor list "Disturbance of semen deposition and sexual factors 5.9%", "General and systemic disease 3.1%", "Others 5.5%" is missing (the other percentages are present) (raw p4)
- L155 Male subfertility: asthenozoospermia cut-off "(<32%)" is missing. The lesson says only "reduced motility" (raw p2)
- L155: total "39 million / ejaculate". This is present in L153 (as total ≥39 million) but not in L155 (partly) (raw p1)

#### `6.UnexplainedsubfertilityDr.J.R-1768575527-1768575527.pdf` → lessons 156

- L156 Unexplained: contributing factors "Metabolic disorders" and "Endometriosis – 30%". Minimal endometriosis is named without the 30%; metabolic disorders are missing (raw p1)
- L156 Unexplained: obesity effects "Women – oocyte incompetence, poor quality embryo; Men – DNA damage to sperm, decreased libido, erectile dysfunction". Only "obesity" and "sperm DNA damage" are present (raw p1)
- L156 Unexplained: "BMI >30 and <19" and "Alcohol > 5units / week" thresholds are missing (only "excess alcohol") (raw p1)
- L156 Unexplained: ovarian reserve "More likely to have cancellation of cycle" (low reserve), "Inhibin A and B", "Ovarian volume", AFC follicles "(2-9mm)" are missing. Day 2–5 FSH, AMH and AFC <4 / >16 are present (raw p1–2)
- L156 Unexplained: "Laparoscopy – asymptomatic do only after 3-6 cycle of ovulation induction" is missing (raw p2)
- L156 Unexplained: IVF "Sooner to conceive by 3 months". The lesson says "may bring conception forward" without the 3 months (raw p2)
- L156 Unexplained: semen criteria in raw "Motility > 40%", "Live > 58%" are missing (see conflicts for the rest) (raw p2)

### Obstetrics — physiology & antenatal care

#### `1.physiologicalchangeinpreg-1768575521-1768575521.pdf` → lessons 41 (also 134)

- L41 Physiological changes: "lowest haemoglobin in iron sufficient pregnant woman = 10.6 g/dl" (raw p24)
- L41: "Red cell survival is unchanged" (raw p21)
- L41: "Reticulocyte count increases between 1–2% in last trimester" (raw p21)
- L41: "red cell mass is reduced immediately at delivery" (raw p21)
- L41: red cell mass rise is larger in twins/triplets/quadruplets (raw p20 graph)
- L41: plasma volume rise is larger in multigravidae than primigravidae and smaller in "poor reproducers"; twins/triplets/quadruplets larger still (raw p17 graph) — partly (L41 has multiples only)
- L41: plasma volume — "most of the rise takes place before 32–34 weeks"; graph shows return to non-pregnant level by 6–8 weeks postpartum (raw p16, p18) — partly
- L41: "net retention of Na during normal pregnancy (total of 900 mmol)" (raw p19)
- L41: serum albumin drops ~20%, lowering plasma oncotic pressure and contributing to peripheral oedema (raw p19) — partly (L41 says albumin falls, dilutional; no % and no oedema link)
- L41: "venous pressure in the arms is not changed" (raw p11) — partly (leg/femoral pressure covered)
- L41: kidney blood flow "rises in early pregnancy to about 400 ml/min" (raw p14) — partly (no figure)
- L41: ureteric obstruction may be caused by dilated ovarian venous plexus, uterine veins or iliac vessels; "Vesico-ureteric reflux: enlarging uterus displaces the ureters laterally" (raw p34) — partly (VUR missing)
- L41: "Pregnancy does not damage the kidney" (raw p37)
- L41: "Increase adrenalin secretion" (adrenal) (raw p41)
- L41: pituitary "Decrease vasopressin secretion" (raw p40) — partly (L41 says ADH "adjusted / reset osmostat")
- L41: lymphocytes — "no change in the number of circulating T cells and B cells" (raw p22) — partly
- L41 / L134 Anaemia: iron losses through skin, urine and stools 270 mg; placenta and cord 35–100 mg (raw p26) — partly (L41 lumps fetus/placenta)
- L41: overall daily iron requirement = 4 mg (raw p26)
- L41 / L134: "normal mixed diet contains average 14 mg iron/day; only 5–10% (1–2 mg) absorbed" (raw p27) — partly (L134 says <10%)
- L41 / L134: two absorption pathways — haem iron (readily absorbed) vs inorganic iron (must be converted to ferrous form) (raw p27)
- L134: WHO supplementation "120–240 mg per day to mothers with depleted iron stores" (raw p27) — partly (30–60 mg covered in L134)

#### `2.AntenatalcareDr.J.Rajeevan-1768575522-1768575522.pdf` → lessons 42, 43, 44, 166

- L43 Antenatal care: the bedside urine tests are missing: "Glucose (Benedicts test)" and "Coagulation test for protein", used when strips are not available (raw p7).
- L43: anaemia cut-off "10.5 g/dl at 28 weeks" is missing (L43 gives only <110 g/L at booking; the 10.5 figure is in L134/L41) (raw p15).
- L43: "Diabetes Screening test at booking visit" is missing; L43 lists only risk assessment at booking (raw p7).
- L43/L42: Vitamin C and Calcium are named as routine pregnancy supplements; neither lesson lists them (calcium appears only in L128 pre-eclampsia) (raw p11).
- L42/L43: effects of alcohol in the womb are missing: miscarriage, stillbirth, low birth weight, preterm delivery, fetal alcohol syndrome / facial defects, cerebral palsy. L42 says only that stopping alcohol "optimises fetal growth" (raw p10).

### Obstetrics — early pregnancy

#### `2.Ectopicpregnancy-Dr.J.R-1768575240-1768575240.pdf` → lessons 72

- L72 Ectopic: methotrexate "Success is greatest if the gestation is <6 weeks" is missing (raw p3).
- L72: methotrexate "multiple fixed dose" regimen is not mentioned; the lesson gives only the single-dose regimen (raw p3).
- L72: surgery indication "Patient with raising beta hCG value" is missing as a stated indication; the lesson has only "failure of medical management" (raw p3).
- L72: choice of salpingectomy needs "Patient should not have any risk factor for tubal disease", and salpingotomy is chosen for a "patient with risk factor for tubal disease". The lesson mentions only contralateral tube health and fertility wish (raw p4).
- L72: technique of laparoscopic linear salpingostomy is missing: linear incision on the antimesenteric border, gestation sac removed, "Incision margins left unsutured" (raw p5 figure).

#### `2.GTD-Dr.J.Rajeevan-1768575240-1768575240.pdf` → lessons 73

- L73 GTD: the "New evidence - can use all kind of contraception except IUCD/ LNG-IUS" point is only partly reflected. The lesson says COCP and other methods are safe only after hCG normalises (raw p5).

#### `2.Miscarriage-Dr.J.Rajeevan-1768575241-1768575241.pdf` → lessons 46, 71

- L46 Miscarriage: "Structural anomalies of the fetus" is missing from the causes list (raw p2).

### Obstetrics — medical disorders

#### `1.HTinpregnancyDr.J.Rajeevan-1768575513-1768575513.pdf` → lessons 127, 128, 507–510

- L127 Classification: of the 10% with persistent hypertension, "70% PIH, 30% CHT" (raw p1 figure)
- L128 Pre-eclampsia: normal proteinuria upper limit "95% CI – 260/24 hrs" (raw p3)
- L128: SOMANZ liver criterion "Bilirubin > 25" (raw p3) — partly (L128 says "bilirubin ↑" with no cut-off)
- L127/L128: hypertension = "40% of maternal deaths in Sri Lanka" (raw p4) — partly (lessons say "large share"/"leading cause")
- L128 primary prevention: "Weight control" and "Aggressive control of DM and HT several months before conception" (raw p5)
- L128: hydralazine routes "IV boluses/infusion/IM/SC" (raw p5) — partly (IV only)
- L128 MgSO4 mechanism: "Reduces serum calcium" (raw p6)
- L128: MgSO4 — "No significant maternal or neonatal CNS depression if used properly" (raw p6)
- L128 pathophysiology figures: spiral artery change = loss of spirality, replacement of smooth muscle and endothelium by trophoblast; stage one starts with genetic predisposition → abnormal immunological response (raw p2 figures) — partly

#### `2.DMinPregnancyDr.J.Rajeevan-1768575522-1768575522.pdf` → lessons 130

- L130 Diabetes in pregnancy: "Diabetes in pregnancy 1 in 250 pregnancies" (raw p1)
- L130: incidence rising "due to obesity and age-specific maximum fertility increase" — only the 40% figure kept (raw p1) [partly]
- L130: labour complications list "prolonged labour, instrumental delivery, perineal tear" — lesson only says "operative delivery; PPH" (raw p3) [partly]
- L130: neonatal "apnoeic episodes & fits" — apnoea kept, fits/seizures absent (raw p3) [partly]
- L130: mechanism of neonatal jaundice "fetal hyperglycaemia → fetal insulin → bone marrow hyperstimulation → ↑RBC → breakdown after birth → unconjugated bilirubinaemia" — lesson only "polycythaemia breakdown" (raw p3) [partly]
- L130: later-life child effects "low attention span, less well motor function and language" — lesson only "neurodevelopmental effects" (raw p4) [partly]
- L130: "OGTT has to be done on all pregnant women at booking visit and 28 weeks" (universal-screening statement) absent; lesson gives only NICE risk-based + SL PPBS (raw p4)
- L130: screening test list "FBS (not reliable), RBS, PPBS (Best), GCT" — PPBS named as best screening test and RBS absent (raw p4)
- L130: WHO new cut-off ranges "FBS 92–125, 2h 153–199" (upper bounds separating GDM from overt diabetes) absent (raw p7) [partly]
- L130: insulin advice on "dose/storage/site" — site kept, storage/dose counselling absent (raw p5) [partly]
- L130: rationale for delivery at 38 weeks: "Early delivery – IRDS; Late delivery – IUD" (raw p5)
- L130: place of delivery should also have "ICU facility" (raw p5) [partly]
- L130: "Short active phase (6–8 hrs)" — the 6–8 h figure absent (raw p6) [partly]
- L130: intrapartum complications "lack of progression at 1st and 2nd stage", "maternal hypo/hyperglycaemia" absent (raw p6)
- L130: postpartum "take normal diet" (raw p6) — minor
- L130: MCQ stem topics with no lesson content (stems only, no answers in raw): background retinopathy as contraindication?, serum fructosamine for prior control, renal threshold for glucose in 1st trimester, IUD associated with fall in maternal insulin requirement, pre-prandial target range (raw p8–9)

#### `4.heartdiseaseinpregnancy-1768575247-1768575247.pdf` → lessons 132, 511

- L132 Cardiac disease: mWHO I also includes mitral valve prolapse and repaired anomalous pulmonary venous drainage (raw p3) — partly
- L132 complications: miscarriage; hypoxaemia due to cyanotic disease; thrombosis/bleeding diathesis in anticoagulated women; need for surgical intervention during pregnancy; pulmonary hypertension / pulmonary oedema as complications; increased neonatal morbidity and mortality (raw p2) — partly (HF, arrhythmia, thromboembolism, endocarditis covered)
- L132 1st stage: intermittent oxygen "5–6 l/min" (raw p5) — partly
- L132 1st stage: "Anticoagulants should be stopped once labour starts or prior to planned delivery" (raw p5) — partly (only within mechanical valve section)
- L132 1st stage: "Maintain partogram with one to one care" (raw p5)
- L132 2nd stage: "Delivery in propped up position"; shorten 2nd stage by episiotomy, vacuum or forceps (not mandatory) (raw p5) — partly (episiotomy and propped position missing)
- L132 3rd stage: keep propped up with oxygen (raw p5) — partly
- L132 ASD: thromboembolism; fetal risk — IUGR and congenital heart disease (raw p6) — partly (paradoxical embolism given)
- L132 pulmonary HT: "Permanent sterilization" as an option; "Delivery – dep on obstetric [indication]" (raw p6)
- L132 MS signs: "Mitral facies, cold peripheries, Tapping, undisplaced apex beat" (raw p7)
- L132 MS medical: restricted physical activity; metoprolol named; calcium channel blocker (verapamil); "If AF – Digoxin, anticoagulation" (raw p7) — partly (β-blocker and anticoagulation covered; verapamil, digoxin, activity restriction missing)
- L132 MS labour: "Allowed to enter spontaneous labour at term"; "Caesarian section when there are obstetric indications" (raw p7) — partly
- L132 AS: "Rheumatic less common. Rarely associated with APLS" (raw p7)
- L132 mechanical valves fetal risk: "Increase risk of miscarriage" (raw p9)
- L511 PPCM: contraception "progesterone, IUD, sterilization" (raw p10) — partly (only COCP avoidance given)
- L511 PPCM: "Termination should be offered" (raw p10)

#### `5.AnaemiainpregnancyDr.J.R-1768575252-1768575252.pdf` → lessons 134

- L134 Anaemia in pregnancy: definition "Hb lower than 2 SD" (raw p1)
- L134: long-term effects of fetal iron depletion — "development of high blood pressure in adult life", "poor performance, development delay and behavioural issues", "increased blood loss at delivery" — lesson keeps only infant anaemia/developmental delay (raw p2) [partly]
- L134: transferrin saturation "in non-anaemic 33% saturated" (raw p2)
- L134: routine supplementation of "Fe, vit C, folate and multivitamin" — vit C/multivitamin absent (raw p3) [partly]
- L134: WHO "60 mg elemental iron daily for 6 months" — lesson "30–60 mg/day throughout pregnancy" (raw p3) [partly]
- L134: "Compliance of iron supplementation is 36%" (raw p3)
- L134: dietary advice items "iron prophylaxis in non-pregnant women", "treatment of hookworm infestation" (raw p3) [partly]
- L134: parenteral iron "no advantage over oral… only advantage is certainty of its administration" — certainty point absent (raw p4) [partly]
- L134: labour in anaemia — "vaginal delivery", "normal management of labour", avoid "cooling" (raw p4)
- L134: "Megaloblastic anaemia is always secondary to folate def in pregnancy" — lesson lists B12 alongside without this emphasis (raw p5) [partly]
- L134: "Macrocytosis difficult to interpret in pregnancy" (raw p5)
- L134: WHO folic acid "400 µg daily for 6 months during pregnancy… if poor nutrition area continue for 3 months postpartum" — 6-month and postpartum continuation absent (raw p6) [partly]
- L134: megaloblastic changes → folic acid 5 mg "continued to postpartum" — postpartum continuation absent (raw p6) [partly]
- L134: "Hb levels improve with [folate] supplementation" (raw p6) — minor

#### `5.RedCellAntibodies-Dr.J.R-1768575252-1768575252.pdf` → lessons 186

- L186 Red-cell alloimmunisation & rhesus disease: before RAADP "late immunization during a first pregnancy was responsible for 18–27% of cases"; immunisation in 2nd/subsequent pregnancy a similar proportion (late sensitisation vs failure of prophylaxis after previous pregnancy) (raw p1)
- L186: "Previous blood transfusion is an important cause for alloimmunisation with antibodies other than anti-D" — lesson only "mismatched transfusion (especially anti-K)" (raw p2) [partly]
- L186: for antigens other than D, "invasive testing – CVS or amniocentesis may be considered if fetal anaemia is a concern" (raw p3)
- L186: invasive testing/karyotyping "not contraindicated if alloimmunisation has occurred, but seldom required"; anti-D to cover it if RhD-neg non-sensitised (raw p3) [partly]
- L186: referral triggers "history of unexplained severe neonatal jaundice, neonatal anaemia requiring transfusion or exchange transfusion" — lesson collapses to "bad obstetric history" (raw p3) [partly]
- L186: history to obtain from previous affected pregnancies — "IUTs and gestation commenced, neonatal anaemia, gestation at delivery, need for exchange transfusion or phototherapy" (raw p4)
- L186: neonate "regular clinical assessment of neurobehavioural state" and "early discharge is not advisable" (raw p6)
- L186: "alloimmunisation with minimal or no risk of fetal/neonatal anaemia require no specific treatment" (raw p7)
- L186: "Anaemia persisting for a few weeks following birth" (distinct from late hyporegenerative anaemia) (raw p7) [partly]

#### `5.Infectionsinpregnancy-Dr.J.r-1768575108-1768575108.pdf` → lessons 517, 518, 519, 522

- L518 Genital herpes in pregnancy: "no evidence of an increased risk of spontaneous miscarriage or congenital abnormalities with primary genital herpes in the first trimester" (raw p1)
- L518: recurrent HSV — "no increased risk of preterm labour, PPROM or fetal growth restriction"; "incidence of congenital abnormalities is not increased" (raw p2)
- L518: disseminated herpes "may present with encephalitis, hepatitis, disseminated skin lesions… rare in adults" — lesson says hepatitis only (raw p1) [partly]
- L518: latency "in cranial nerves or dorsal spinal ganglia" — not in L518 (L491 gyn lesson has sacral dorsal root ganglia) (raw p1) [partly]
- L518: breastfeeding — "otherwise no need to separate baby from mother" (raw p2) [partly]
- L519 Varicella in pregnancy: transmission "indirectly via fomites" (raw p3) [partly]
- L519: herpes zoster = VZV "dormant in sensory nerve root ganglia & reactivated… dermatomal" (raw p3) [partly; shingles only in DDx]
- L519: diagnosis "usually clinical", "varicella PCR assay", "varicella IgG serology" — lesson only booking immune status (raw p3) [partly]
- L519: "reassured if seropositive" after contact (raw p4) [partly]
- L519: infected mother "should avoid contact with susceptible individuals", "symptomatic treatment and hygiene" (raw p4) [partly]
- L519: "Mode of delivery depend on obstetric background" (raw p5)
- L519: "Spontaneous miscarriage is not increased" (raw p5)
- L519: FVS neurological features "mental restriction and dysfunction of bowel and bladder sphincters" absent (microcephaly, cortical atrophy kept) (raw p5) [partly]
- L517 HIV in pregnancy: "Two types of HIV, HIV-1 and HIV-2, can cause AIDS" (raw p6)
- L517: transmission routes "sexual contact; contaminated blood, e.g. needle sharing" — only vertical routes given (raw p6) [partly]
- L522 GBS in pregnancy: PPROM — "IAP should be given once labour is confirmed or induced irrespective of GBS status" (known OR unknown); lesson restricts to "carrier status known" (raw p11) [partly]

### Obstetrics — fetal growth, twins, PROM, preterm, induction

#### `3.IUGRDr.Rajeeevan-1768575522-1768575522.pdf` → lessons 164, 166, 167, 530

- L164 FGR: Barker hypothesis is not named. Adult links missing: "High cholesterol", "Increase plasma fibrinogen", "Type 2 DM and insulin resistance". PCOS from "intrauterine high androgen exposure" is missing, as is CVD risk with "Disproportion placenta". L164 says only adult hypertension, diabetes and heart disease (raw p3-4).
- L164: "Infancy – sudden infant death" is missing (raw p3).
- L164: "Perinatal death due to prematurity – major cause FGR" / increased preterm birth risk is only partly covered (raw p3).
- L164: "Chromosomal abnormalities or severe congenital malformations → Should early termination of pregnancy" is missing (raw p6).
- L164: delivery indications after 34 wk are missing: "fetal distress, or stop the growth of the fetus more than 3 weeks" and "pregnancy complications aggravate" (raw p6).
- L164: "Severe FGR before 32 weeks: a poor prognosis, therapy must be highly individualized" is partly covered (L164 red flag says only consider aneuploidy) (raw p6).
- L164: intensive surveillance package is only partly covered: "A weekly non-stress test (NST), AFV determination, Biophysical profiles, Doppler" (raw p6).
- L164: mode of delivery "depends on fetal malformations, severity of maternal complications, fetal condition" is partly covered (lesson covers only Doppler → CS) (raw p6).
- L164: "MCA-PSV is a better predictor of FGR-associated perinatal mortality than any other single measurement" is missing (lesson gives MCA-PSV only for fetal anaemia) (raw p5).
- L164: "Three-dimensional ultrasonography — a 10th percentile femur/humerus volume threshold" is missing (raw p5).
- L164: maternal causes "Protein-calorie malnutrition" and "Substance abuse" are only partly covered (lesson gives BMI<20, cocaine) (raw p1).
- L164: aspirin mechanism "inhibits the synthesis of thromboxane A2" and "LMWH + low-dose aspirin may improve the outcome of FGR … requires further trials" are missing (raw p5).

#### `3.TwinpregnancyDr.Rajeevan-1768575522-1768575522.pdf` → lessons 165, 529

- L165 Multiple pregnancy: dizygotic twins "can also result from single ovulation and fertilization by two sperms" is missing (raw p1).
- L165: "Dichorionic same sex 80% are dizygotic" (zygosity is not easy to determine) is missing (raw p1).
- L165: "Continuing uncomplicated twin (MC/DC) beyond 38 weeks increases the risk of fetal death" is missing (raw p4).
- L165/L529: "96% of the monochorionic have vascular anastomoses. This is virtually absent in dichorionic" is missing (raw p4).
- L529: after sIUFD, "All non-anaemic fetuses did not develop brain injury" is missing (raw p6).
- L529: TAPS Hb thresholds are partly covered. Missing: "Hb ≤ 11 with reticulocytosis 1.7 in donor, Hb ≥20 in recipient" (lesson has only >8 g/dL difference) (raw p7).
- L165/L529: growth discordance detail is partly covered. Missing: "Dichorionic — incidence is greater"; MC sFGR "can occur early (50% with TTTS)" with its reasons: growth potential, suboptimal trophoblastic invasion, unequal placental sharing, unbalanced inter-twin transfusions (raw p5).

#### `3.PROM-Dr.J.Rajeevan-1768575104-1768575104.pdf` → lessons 175

- L175 PROM: labour point "Epidural – concerns with overt maternal infection" is missing (raw p3).
- L175: the components of the neonatal sepsis screen are missing: "neonatal blood culture, endotracheal aspirate culture, urinary test, blood picture, lumbar puncture in clinically septic or positive blood culture". The lesson says only "neonatal sepsis screen if indicated" (raw p3).
- L175: term PROM neonatal infection rate "0.5%, with PROM increases to 1% — not significantly differ" is missing (raw p3).

#### `4.Pretermlabour-Dr.J.Rajeevan-1768575107-1768575107.pdf` → lessons 176, 536

- L176 Preterm labour: pre-pregnancy prevention points "Avoid high impact exercise and mental stress" and "avoid … chemicals" are missing (raw p1).
- L176: "Speculum examination" as a diagnostic step is listed in raw p2. The lesson mentions speculum only under clinical features (cervical change); treat as minor.

#### `2.InductionofLabour-Dr.J.R-1768575103-1768575103.pdf` → lessons 174, 169

- Nothing important missing.

### Obstetrics — labour & operative delivery

#### `1.LabourmanagementDr.J.Rajeevan-1768575103-1768575103.pdf` → lessons 171, 173, 177, 178, 537

- L173 Management of normal labour: the partogram's urine row records **protein, acetone and volume**. The lesson only says "urine" (raw p7, image)
- L173: the partogram FHR panel has bold limit lines at **100 and 180 bpm**, and the alert line starts at **4 cm**. The lesson does not say where the alert line starts (raw p7, image)
- L178 Prolonged labour: the raw slide puts all four patterns on one partogram (normal / prolonged latent / primary dysfunctional / secondary arrest). The lesson covers only the two first-stage delay patterns, so prolonged latent phase is not one of its patterns (raw p10, image)

#### `1.TheNormalMechanismsofLabour-1768575102-1768575102.pdf` → lessons 171, 173

- L171 Normal labour: the raw skull diagram labels the **occipito-mental diameter (13–13.5 cm)** as the brow diameter. The lesson only uses the name "mento-vertical 13.5 cm" and never mentions the occipito-mental term (raw p4, image)
- L171: the LOA vs LOP figure (left occipito-anterior vs left occipito-posterior views from above). The lesson lists the positions but has no OP comparison in this lesson (raw p4, image). Minor.

#### `2.OPerativevaginaldeliveries-1768575104-1768575104.pdf` → lessons 198, 202

- L198 Operative vaginal delivery: for **mid-cavity deliveries, theatre staff must be immediately available so CS can be done without delay (<30 minutes)**. The lesson says "trial in theatre" but has no 30-minute standard (raw p2, image, prerequisites table)
- L198: **a senior obstetrician competent in mid-cavity deliveries should be present if a junior trainee is performing it** (raw p2, image)
- L198: the prerequisites table lists **aseptic technique** and "adequate facilities (equipment, bed, lighting)". Neither is in the lesson checklist (raw p2, image)
- L198: in the classification, "High" is described by the raw as "head **2/5 or more** palpable". The lesson says ">1/5 palpable", which means the same thing (raw p2). Wording only; no action needed.

#### `2.episiotomyandperinealinjury-1768575103-1768575103.pdf` → lessons 201, 544

- Nothing important missing.

#### `4.Breechpresentation-Dr.J.R-1768575107-1768575107.pdf` → lessons 199, 180, 542

- L199 Breech presentation: "**Almost half of all twin pregnancies will deliver preterm**" (twin-breech section) (raw p4)
- L199 ECV procedure: premedication with **a mixture of nitrous oxide and air to aid relaxation** (raw p6)
- L199 ECV: must be done **by a trained practitioner or by a trainee under direct supervision** (raw p6)
- L199 ECV tocolysis: salbutamol is given as a **slow IV of salbutamol in 25 ml N/S (10 micrograms/ml)**. The lesson gives no preparation (raw p6)
- L199 ECV steps: "sometimes the baby just has to be **flexed and held for a kick** to cause it to turn itself" (raw p7). Minor.
- L199 vaginal breech: the raw "past obstetric history" criterion says **previous CS usually precludes vaginal breech birth**. This is covered, but the "clinical pelvimetry" item is only partly covered ("clinically adequate pelvis") (raw p8)

#### `4.VBAC-Dr.J.Rajeevan-1768575107-1768575107.pdf` → lessons 200, 538, 202

- L200 VBAC: the CS rate in SL is ~40%, of which **3/5 are emergency**. The lesson only says "majority" (raw p1). Partly covered.
- L200: **unsuccessful instrumental delivery** is listed as a predictor of unsuccessful VBAC. It is not in the lesson's failure column (raw p4)
- L200: preterm VBAC success is **72.8% vs 73.3% term**, and **perinatal outcomes are similar for preterm VBAC and preterm ERCS**. The lesson keeps only "similar success, lower rupture" (raw p5–6)
- L200: corticosteroids before a 39-week ERCS. The raw says they "may be considered" and "**concerns regarding long-term safety should be discussed**". The lesson states the 50% benefit only (raw p2 image, p5)
- L200: the options at 41+0 weeks (sweep, prostaglandin, ARM, Foley, ERCS, expectant). The lesson says only "reassess at 40+6" (raw p2, image)

## 4. Conflicts: lesson differs from the lecture

Not gaps but worth a decision. Some are deliberate guideline updates already flagged inside the lesson (STI doses, FIGO 2018, WHO 2021 semen limits, NICE unexplained-subfertility pathway); others look like lesson errors or misreadings of the lecture. Check which version to teach before editing.

### Gynaecology — menstrual cycle, amenorrhoea, AUB

**`4.Menstualcycle-1768575523-1768575523.pdf`**

- L61: phase table gives ovulation "~14" and luteal phase "15–28"; raw p1 gives ovulatory phase "day 14–16" and luteal phase "day 16–28" (minor day-range difference)
- L61: temperature rise attributed only to progesterone (luteal BBT rise); raw p3 lists "transient rise in body temperature" as an effect of the LH surge itself

**`4.SecondaryamenorrhoeaDr.J.R-1768575523-1768575523.pdf`**

- L475: lesson gives POI incidence "~1% by age 40"; raw p3 says "Incidence - 5%" (with onset <45)
- L476: lesson says no withdrawal bleed after hormone challenge; raw p2 lists under diagnosis "It may be possible to induce withdrawal bleeding" (ambiguous wording — check intent)

**`5.ABNORMALUTERINEBLEEDING-1768575523-1768575523.pdf`**

- L70: tranexamic acid "reduces loss by ~50%"; raw p5 says "Blood loss reduced by 58%"
- L70: COCP listed as "2nd-line hormonal"; raw p5 says COCP is "1st line Rx" in women "Requiring contraception"

### Gynaecology — uterine conditions & endometriosis

**`6.ENDOMETRIOSIS-Dr.J.Rajeevan-1768575108-1768575108.pdf`**

- L118: lesson says "dioxin exposure"; raw p1 says "Digoxin exposure (damage to the immunity)" — raw is probably a typo for dioxin; confirm before editing

### Gynaecology — oncology

**`3.CervicalcarcinomaDr.J.Rajeevan-1768575241-1768575241.pdf`**

- L137: FIGO 2018 IA1/IA2 by depth only; raw p6 (FIGO 2009) adds width "<7mm" to IA1 and IA2
- L137: IB1 <2 cm, IB2 2–4 cm, IB3 ≥4 cm; raw p6 gives "1b1 Lesions <4cm", "1b2 Lesions >4cm" (older FIGO; raw also manages "Stage 1b2 / IIa" together)
- L136: VILI abnormal areas "mustard-yellow plaques"; raw p4 says "dull white plaques"
- L485: test of cure at ~6 months; raw p2 says after adequate excision "Follow up smear after 3 months", then "repeated at 3 and 6 months intervals"

### Gynaecology — genital infections & PID

**`5.GenitalInfectionsinGyn-1768575108-1768575108.pdf`**

- L491: lesson says aciclovir 400 mg tds × 5 days; raw p7 says "Acyclovir 200mg 5 times/day"
- L493: lesson says azithromycin 1 g stat then 500 mg od for 2 days; raw p7 says "Azithromycin 1g orally in single dose (recommended in pregnancy)"
- (deliberate update, flagged in lesson) L492: lesson's first-line treatment is ceftriaxone 1 g IM and it labels the raw regimens "no longer recommended". Raw p6 first-line is "Procaine penicillin 4.8 mega units IM" / amoxicillin 3 g, and ceftriaxone is never mentioned. Same pattern in L494, where the raw procaine 1.2 MU ×12 d and benzathine repeated after 7 d are kept as "older lecture regimens".

**`6.PID--Dr.J.Rajeevan-1768575108-1768575108.pdf`**

- L150: lesson says ceftriaxone 1 g IM stat (with a note that the dose was updated in current guidance); raw p4 says "i.m. ceftriaxone 500mg single dose" (deliberate update)
- L150: the lesson keeps "Reiter syndrome" only as "reactive arthritis". This is not a true conflict: raw p3 lists both "Sexually acquired reactive arthritis" and "Reiter syndrome", and L493 names Reiter. Recorded for completeness; can be ignored.

### Gynaecology — subfertility

**`6.SUBERTILITYDr.J.Rajeevan-1768575524-1768575524.pdf`**

- L153: lesson gives cumulative conception 3 mo ~57%, 6 mo ~72%, 1 yr ~85%; raw p4 says "3 mo 50%, 6 mo 75%, 12 mo 80%". The lesson follows the other lecture (Subfertilitycommon). The two raw sources disagree with each other.
- L153: lesson causes table: male 30–40%, ovulatory 20–25%, unexplained ~25%; raw p10 says "Unexplained 20%, Male 40%, Tubal 15%, Uterine 10%, Ovulation 15% (female 40%)". Ovulatory 15% and unexplained 20% are not reflected.
- L153: lesson semen limits are WHO 2021 (vol ≥1.4 mL, ≥16 M/mL, progressive ≥30%, normal forms ≥4%); raw p15 table is WHO 1999 vs WHO 2010 "Volume 2 → 1.5 ml, 20 → 15 million/ml, progressive 50% → 32%, normal forms 14% → 4%". Neither the WHO 2010 figures nor the 1999→2010 comparison appear.
- L153: lesson says semen sample after "2–7 days' abstinence", repeat after ~3 months; raw p15 says "after two or three days abstinence and repeated after six weeks if abnormal"
- L153: lesson says progesterone ">30 nmol/L [older texts >15 ng/mL]". Raw p35 says "> 15 ng/ml". This is consistent and already reconciled; not counted as a conflict.

**`6.SubfertilitycommonDr.J.Raj-1768575524-1768575524.pdf`**

- L153: lesson semen collection "2–7 days' abstinence"; raw p2 says "Collection after 2-5 days of abstinence" (repeat after 3 months matches)
- L153: lesson unexplained ~25% / male 30–40%; raw p2 "Male 30%, Unexplained 25%, Tubal 15%, Ovulatory 20%, Uterine 10%". This is consistent, recorded only because the SUBERTILITY lecture gives different numbers. Not counted.

**`6.MalesubfertilityDr.J.Rajeevan-1768575526-1768575526.pdf`**

- L155/L153: lesson oligozoospermia "<16 million/mL" (WHO 2021); raw p2 says "<15 million/ml" (raw p1 WHO 2010 "15 million/ml")
- L153: lesson progressive motility ≥30%; raw p1 says "Progressive – 32%" (WHO 2010)
- L155: lesson says male factor contributes "30–40%" and is the sole cause in about 20%; raw p1 says "Incidence – 20%" and "Idiopathic 40%". Broadly consistent (lesson idiopathic 31–40%). Not counted.

**`6.UnexplainedsubfertilityDr.J.R-1768575527-1768575527.pdf`**

- L156: lesson says "Do NOT offer … routine IUI" and that IUI is only for couples who cannot have intercourse, with IVF after 2 years; raw p2–3 recommends stimulated IUI with FSH by age band before IVF, and says IUI+IO doubles live birth (NICE-based lesson vs lecture algorithm)
- L156: lesson says expectant management "up to a total of ~2 years" for all; raw p3 says this applies only to <35 years with <2-year duration. At 35–39 the raw moves to stimulated IUI after >1 year; at >39 it moves to IUI irrespective of duration.
- L153 (semen limits used for the workup): lesson total motility ≥42%, progressive ≥30%, vitality ≥54%, ≥16 M/mL; raw p2 says "Motility > 40%, Progressive >32%, Live >58%, ≥15 million/ml"
- L156: lesson prevalence "~25% … up to 30–40%"; raw p1 says "30-40% of subfertile couple". This is consistent (the lesson includes 30–40%). Not counted. Cycle fecundity "1.3-4.1%" vs lesson "~1–4%" is covered.

### Obstetrics — physiology & antenatal care

**`1.physiologicalchangeinpreg-1768575521-1768575521.pdf`**

- L41: lesson says diastolic murmurs are "never physiological"; raw p7 figure shows "occasional diastolic 'flow' murmur" and an occasional 4th sound in normal pregnancy
- L41: lesson says total T3/T4 rise with free near-normal; raw p41 says "T3&T4 no change or sometime decrease"
- L41: lesson says hCG may transiently lower TSH in T1; raw p40 says "TSH secretion no change"
- L134: lesson says Hb lowest "around 32 weeks"; raw p24 (and L41) say ~34 weeks
- L134: lesson says daily iron requirement ~4.4 mg/day; raw p26 says 4 mg/day (minor)

### Obstetrics — early pregnancy

**`2.Ectopicpregnancy-Dr.J.R-1768575240-1768575240.pdf`**

- L72: lesson says suboptimal hCG rise is "<~63% in 48 h"; raw p2 says "Rate of doubling <66% in 48hrs".
- L72: lesson says salpingotomy carries a "higher future ectopic risk"; raw p4 says "No significant increase in ectopic pregnancy in future over salpingectomy".

**`2.Miscarriage-Dr.J.Rajeevan-1768575241-1768575241.pdf`**

- L46: lesson offers vaginal progesterone in threatened miscarriage for women with a previous miscarriage (PRISM). Raw p3 says "No place for progesterone in early first trimester but around second trimester progesterone may benefit". This is a guidance difference.
- L46: lesson gives anti-D in threatened miscarriage only "if heavy/repeated bleeding or after surgical intervention". Raw p3 says "If it is Rh negative mother need rhogum" with no condition.

### Obstetrics — medical disorders

**`1.HTinpregnancyDr.J.Rajeevan-1768575513-1768575513.pdf`**

- L128: lesson uses "~70% of PIH have this [placentation] defect; ~30% relate to chronic maternal microvascular disease"; raw p1 figure shows 70% PIH / 30% CHT as the split of hypertension in pregnancy (not a pathophysiology split) — lesson misattributes the figure
- L128/L507/L508: lessons give BP target ≤135/85; raw p5 says "Target BP – 135/95" (raw may be a typo; flag for checking)
- L128: lesson says postpartum BP peaks days 3–5; raw p6 says "BP highest on 3-4 days following delivery" (minor)

**`2.DMinPregnancyDr.J.Rajeevan-1768575522-1768575522.pdf`**

- L130: lesson "Sri Lanka" OGTT cut-offs 92/180/153 mg/dL; raw p4 states diagnostic values "Fasting >95, 1st hour >180, 2hr >140 mg/dl" (raw p7 table gives 92/180/153 — raw is internally inconsistent; lesson follows p7 only and does not show the p4 set)
- L130: lesson says metformin is "first-line oral agent if diet fails" and "Not usually started for pre-existing type 1"; raw p5 says "Metformin is usually not started in newly diagnosed diabetic mother" (continue only if already on it pre-pregnancy)
- L130: lesson "Delivery timing (Source teaching): uncomplicated diet-controlled GDM 38–40 weeks"; raw p5 says "Others are delivered at 38 weeks" / "Delivery around 38 weeks"
- L130: GCT sample timing — lesson "~1 h (source notes: 2 h)"; raw p6 "blood taken for sugar after 2 hour" (lesson already flags the discrepancy)

**`4.heartdiseaseinpregnancy-1768575247-1768575247.pdf`**

- L132: lesson says cardiac disease is the "leading cause of indirect maternal death"; raw p1 says "leading cause of maternal death" (minor wording/scope)
- (Not a conflict, for note) UFH stop before delivery: raw p9 "6 hours", L132 "~4–6 h"; PPCM recurrence raw p10 "85%", L511 "50–85%" — compatible ranges

**`5.AnaemiainpregnancyDr.J.R-1768575252-1768575252.pdf`**

- L134: lesson "Multiple / closely-spaced pregnancies (↑ prevalence of deficiency by ~33%)"; raw p5 says folate deficiency "Incidence 33%", "more in twins, closely spaced successive pregnancies" (33% is the overall incidence, not an increase)
- L134: lesson "Bone marrow aspirate (done only if diagnosis is uncertain)"; raw p5 says "Bone marrow examination – Diagnosis depends on this"

### Obstetrics — fetal growth, twins, PROM, preterm, induction

**`3.IUGRDr.Rajeeevan-1768575522-1768575522.pdf`**

- L166 (antenatal CTG): lesson says a reactive NST needs "≥ 2 accelerations of ≥15 bpm × ≥15 s in 20 min". Raw p4 says "at least one episode of fetal heart rate acceleration of >15 beats/min … lasting at least 15 seconds is taken as REACTIVE".
- L164: lesson lists "Bed rest / Supplements (unproven) — do NOT use". Raw p5 lists "Bed rest, balanced nutritional supplements, Magnesium, folate, vitamin and minerals supplementation" under general management, although raw also says "No effective treatments are known".

**`3.TwinpregnancyDr.Rajeevan-1768575522-1768575522.pdf`**

- L165: lesson says amnion forms by day 8 (MCMA after day 8). Raw p1 says "After 9 day – 1 amnion".
- L529: lesson says laser is ideally done at 16-26 weeks. Raw p6 says "Best done form 15-26 weeks".
- L529: lesson says conjoined twins need elective CS and a "vaginal attempt carries massive risk of dystocia or uterine rupture". Raw p7 says "Elective CS. Or Vaginal delivery is possible" (dystocia and rupture are reported).
- L165: lesson gives MCMA delivery at ~32-34 weeks. Raw p4/p7 says "around 32 weeks" (L529 says 32, matching raw).

**`2.InductionofLabour-Dr.J.R-1768575103-1768575103.pdf`**

- L174: raw p1 says "MBS 12 out of: Offer IOL of 7/12", i.e. the Modified Bishop Score is out of 12 and 7/12 is the cut-off. The lesson reads this as "A Modified Bishop Score ≥12 (very favourable) … IOL offered at 41–42 weeks (7/12 onward)", treating 7/12 as months/weeks. Its own table also totals 0-13. The note misreads the lecture and should be rewritten.

### Obstetrics — labour & operative delivery

**`1.TheNormalMechanismsofLabour-1768575102-1768575102.pdf`**

- L171 skull diameters vs raw p4 diagram:
  - lesson: suboccipito-frontal **10.5 cm**; raw figure: **10 cm**
  - lesson: occipito-frontal **11.5 cm**; raw figures: **11 cm** (figure A) and **12 cm** (figure B)
  - lesson: biparietal **9.5 cm**; raw figure B: **9.25 cm**
  - These are textbook-to-textbook differences, not clear errors. Flag for consistency only.

**`2.OPerativevaginaldeliveries-1768575104-1768575104.pdf`**

- L198 analgesia: the lesson says effective regional anaesthesia is "mandatory for any mid-cavity or rotational delivery" and that pudendal block is "often inadequate". The raw p2 table says mid-cavity rotational analgesia "will usually be a regional block. **A pudendal block may be appropriate, particularly in the context of urgent delivery**". The lesson is stricter than the source.

**`4.Breechpresentation-Dr.J.R-1768575107-1768575107.pdf`**

- L199 ECV tocolysis: the lesson attaches "CI in significant cardiac disease/hypertension. SE: palpitations, tachycardia, flushing, tremor, nausea" to **GTN/nifedipine**. Raw p6 gives that CI and those SEs for the **betamimetics** (terbutaline/salbutamol). The lesson puts them under the wrong drug class.

## 5. (c) Priority list: what to add or fix first

1. **Fix the lesson errors that misread the lecture (wrong teaching today):**
   - L174 Induction of labour: the Modified Bishop Score is "out of 12, IOL cut-off 7/12". The lesson reads "7/12" as a time and "≥12" as very favourable, and its table totals 13. Raw `2.InductionofLabour` p1.
   - L199 Breech: the ECV contraindications and side effects belong to betamimetics (terbutaline/salbutamol), not GTN/nifedipine. Raw p6.
   - L72 Ectopic: salpingotomy "no significant increase in future ectopic" vs the lesson's "higher future ectopic risk"; hCG rise <66% vs the lesson's 63%. Raw p2, p4.
   - L130 Diabetes: metformin "usually not started in newly diagnosed" (the lesson makes it first-line); uncomplicated delivery "at 38 weeks" (the lesson says 38–40 and labels it the source's teaching). Raw p5.
   - L128 Pre-eclampsia: the "70% PIH / 30% chronic HT" split is misused as a pathophysiology split. Raw p1.
   - L134 Anaemia: folate deficiency "incidence 33%" is misstated; bone marrow "diagnosis depends on this". Raw p5.
   - L166 CTG: the reactive NST definition differs from IUGR p4. L41: diastolic murmur and thyroid statements.
2. **L132 Cardiac disease — add the missing blocks** (`4.heartdiseaseinpregnancy` p3, p6, p7):
   - NYHA class table
   - Rheumatic heart disease
   - Mitral regurgitation and aortic regurgitation causes
   - Primary vs secondary pulmonary hypertension
   - Mitral stenosis signs and drugs (verapamil, digoxin)
   - Labour details (oxygen, partogram, propped-up delivery)
   - L511: contraception and offering termination
3. **L43 Antenatal care** (`2.AntenatalcareDr.J.Rajeevan`):
   - Sri Lankan maternal care model: PHM registration, clinic, home and postnatal visit schedule, EPDS at 4–5 weeks (p6)
   - BMI-based weight-gain table (p9)
   - Health-education topics and respectful care (p19–20)
4. **L200 VBAC** antenatal schedule, 12 to 41+0 weeks (`4.VBAC` p2), and **L199** breech-in-labour decision factors (`4.Breechpresentation` p3).
5. **L156 Unexplained subfertility — decide lecture vs NICE.**
   - The lecture's age-banded stimulated-IUI algorithm and IUI evidence are absent (`6.UnexplainedsubfertilityDr.J.R` p2–3).
   - The lesson currently says "no routine IUI", which contradicts the lecture.
   - Tubal flushing is also missing.
6. **Subfertility work-up** (`6.SUBERTILITYDr.J.Rajeevan` p25, 37, 43–44; `6.SubfertilitycommonDr.J.Raj` p3–6):
   - Pelvic examination findings
   - How the post-coital test is done and read
   - Balloon tuboplasty
   - 4-stage hydrosalpinx classification
   - Saline irrigation against adhesions
   - Ovulation-induction details in L154: drilling rate, pulsatile GnRH, FAI >5%, dexamethasone test
7. **L64 Primary amenorrhoea** missing causes (`4.PrimaryamenorrhoeaDr.JRajeevan` p1–5):
   - Hydrocephalus, trauma and encephalitis/meningitis
   - True hermaphrodite and absent Müllerian inhibitor
   - Surgical removal of the ovaries and genital TB
   - Clitoral index cut-offs
8. **L70 AUB management details** (`5.ABNORMALUTERINEBLEEDING` p5–6): COCP and tranexamic acid figures, LNG-IUS time course, ablation details. **L475 POI**: HRT lipid and bone points.
9. **Obstetric infections and fetal topics:**
   - L517: HIV stages. L519: varicella prenatal diagnosis and "no increase in miscarriage". L518: "no increase in anomaly or preterm labour". L522: GBS antibiotics in PPROM whatever the status (`5.Infectionsinpregnancy` p1–6, p11).
   - L164: differential of fundus less than dates (`3.IUGRDr.Rajeeevan` p1).
   - L175: amnioinfusion and fibrin sealants (`3.PROM` p3).
10. **L41 Physiology:**
    - Respiratory volume and capacity definitions (p28–29)
    - Fetal O2 dissociation curve (p32)
    - Red-cell, sodium and albumin facts
    - Iron absorption details (p19–27)
11. **Policy decision, not a gap:** where lessons deliberately updated the lecture, decide whether to also show the lecture's value, since local exams may follow the lecture. Examples:
    - STI drug doses (L491, L492, L493, L494, L150)
    - FIGO 2018 staging (L137)
    - WHO 2021 semen limits (L153, L155)
    - Other cut-offs: POI incidence, CIN follow-up, VILI colour

