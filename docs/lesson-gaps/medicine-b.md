# Medicine B — lessons vs the Medicine PDFs: Rheumatology, Haematology, Dermatology, Endocrinology

Built 2026-11-24. Course 10, topics 19 / 20 / 73 / 74 (120 public lessons). Compared with the three Medicine PDFs in `~/Desktop/data xyn/lesson/medicine/untitled folder/`
(Dermatology p34–36, Endocrinology p45–75 plus three pages on endocrine hypertension, Rheumatology p1–32, Haematology p31–67). Image-only pages were rendered and read.
Fix file: `~/Downloads/medicine-update-b.sql` (87 lessons edited, +272 cards, 40 fixes, 17 new lessons; see `medicine-b-changes.md`). Working kit: side-session-notes/…/med_b_fix/.

**Coverage before the fix → after the fix** (after = covered by the fix file; excluded = typo, garbled, wrong, or owned by another topic):

| Topic | Points | Before: covered / partly / missing | After: covered / excluded | New lessons |
|---|---|---|---|---|
| Rheumatology | ~265 | 128 / 41 / 96 | 265 / 3 groups | 4: Raynaud's phenomenon; Adult-onset Still's disease; Viral (post-viral) arthritis; Lyme disease and Lyme arthritis |
| Haematology | ~365 | 231 / 38 / 96 | 357 / 8 | 5: Pyruvate kinase deficiency; Secondary and relative polycythaemia; Pancytopenia: approach; Thrombocytopenia: approach; Macrocytic anaemia: approach |
| Dermatology | 54 | 17 / 21 / 9 (of 47) | 53 / 1 | 3: Varicella & herpes zoster; Cutaneous leishmaniasis; Rubella |
| Endocrinology | 779 | 471 / 71 / 206 (of 748) | 768 / 11 | 5: Metabolic syndrome; Congenital adrenal hyperplasia; Autoimmune polyendocrine syndromes; Obesity; Porphyrias |

Partly covered and missing after the fix: **0** in every topic. Section 6 lists each topic's after-patch table and exclusions.

Dermatology source covers only psoriasis and leprosy; the other derm lessons have no source text to compare.

## 1. Summary per topic

### Rheumatology (topic 19)

Raw: G/raw/rheum_p1-32.txt. Image-only pages rendered and read: p3 (2010 ACR/EULAR RA table + small/large joint definitions), p29 (ACR 1997 + SLICC 2012 SLE criteria). p13–25 are MCQ/SBR stems with no answers (used only for facts the questions expect). p32 (MCTD) also present in the raw file and checked.

| Condition/section | PDF page(s) | Lesson id(s) | Status | Note |
|---|---|---|---|---|
| Inflammatory vs mechanical pain; causes of mono/polyarthritis | 1 | 224 | partly | cause lists missing → added |
| RA aetiology, pathology, RF/anti-CCP | 1 | 225 | partly | RF definition (anti-Fc IgG, IgM test), sex ratio after menopause |
| RA presentation patterns, joints, deformities | 1 | 225 | partly | palindromic etc., TMJ/SC joint, bursitis/tenosynovitis |
| RA extra-articular (lung, vascular, heart, CNS, eye, kidney, Felty, anaemias) | 2 | 225 | partly | obliterative bronchiolitis, TB, bowel infarction, neuropathy, anaemia types |
| RA investigations | 2 | 225 | partly | ANA 30%, aspiration |
| RA management (NSAID, COX-2, DMARD SEs, biologics) | 2 | 225 | partly | DMARD side effects table, anakinra |
| RA 2010 ACR/EULAR criteria | 3 | 225 | covered | small/large joint definitions added |
| Seronegative arthritis general | 4 | 226 | covered | |
| Psoriatic arthritis | 4 | 1075 | partly | sacroiliitis 15%, skin correlation, SSZ/ciclosporin/IA steroid |
| Reactive arthritis | 4 | 1076 | partly | enthesitis, uveitis, nail dystrophy, SSZ/MTX/anti-TNF |
| Enteropathic arthritis | 4–5 | 1077 | partly | lower-limb asymmetry, colectomy, IA steroid |
| Ankylosing spondylitis | 5 | 226 | partly | M:F, heritability, 2nd-half-night pain |
| Gout epidemiology/pathogenesis/causes | 6 | 227 | partly | xanthine oxidase pathway, uricase, lead, PHPT, hypothyroid, G6Pase, PRV |
| Gout clinical/investigations/X-ray | 6 | 227 | partly | 70% MTP first, X-ray feature list |
| Gout treatment | 6–7 | 227 | partly | colchicine diarrhoea, allopurinol SEs, sulfinpyrazone, older timing |
| Pseudogout | 7 | 228 | partly | Wilson's, alkaptonuria, aspiration relieves pain |
| Osteoporosis definition/T-score/pathogenesis | 8 | 230 | covered | |
| Osteoporosis risk factors + drugs + endocrine | 8 | 230 | partly | heparin, PPI, aromatase inh., GnRH, OI, etc. |
| Osteoporosis clinical, DXA indications, other ix | 8–9 | 230 | partly | DXA indications, ESR/FBC/renal |
| Osteoporosis treatment | 9 | 230 | partly | raloxifene, strontium, HRT, admin details |
| Osteomalacia causes/clinical/ix/rx | 9 | 231 | partly | 1α-hydroxylase, antacids, toxins, calcitriol/alfacalcidol |
| Paget's disease | 10 | 232 | partly | bone scan, treatment indications, other bisphosphonates |
| Osteoarthritis | 11–12 | 229 | partly | risk factors, knee OA, generalised OA, ix, physical rx, surgery indications |
| SLE overview/aetiology/pathology | 26 | 233 | partly | HLA-B8/DR3, complement deficiency, UV, EBV |
| SLE clinical features | 26–27 | 233 | partly | livedo, shrinking lung, AVN hip, Coombs+ |
| Lupus nephritis classes | 27 | 234 | covered | lesson uses ISN/RPS (current) |
| SLE investigations, flare | 27 | 233 | partly | anti-Sm 10–30%, aPL 25–40%, flare pattern |
| SLE management, pregnancy | 28 | 233 | partly | sun avoidance, NSAIDs, topical steroid, cyclophosphamide, rituximab |
| SLE classification criteria (older) | 29 | 233 | missing | ACR 1997 / SLICC 2012 added as older |
| Sjögren's | 30 | 237 | partly | nephrogenic DI, antibody frequencies, steroids rarely |
| Systemic sclerosis | 30–31 | 235 | partly | frequencies (ANA 95, ACA 70, RF 30), cyclophosphamide |
| PM/DM | 31 | 236 | partly | painless, organ involvement, 25% cancer, HCQ/sunblock |
| Steroid myopathy | 31 | 236 | missing | table added |
| APS | 31 | 238 | partly | Sydney criteria, false-positive VDRL, CV risk |
| MCTD | 32 | 239 | partly | acrosclerosis, less renal, lung = death |

Points checked (approx.): covered 128 · partly 41 · missing 96 (individual facts; partly = present in another form/less detail).

### Haematology (topic 20)

Raw: `raw/haem_p31-67.txt`. p31–32 (scleroderma tail, myositis, steroid myopathy, APLS, MCTD) belong to Rheumatology
(also in `rheum_p1-32.txt`) — left to that writer. p43 is a blank page (checked in the PDF). p57–67 = MCQs (used only
where a stem tests a fact). 41 lessons checked (`les/topic20_all.txt`).

| Condition/section | PDF page(s) | Lesson id(s) | Status | Note |
|---|---|---|---|---|
| Anaemia: MCV classes, symptoms, signs | 33 | 319 | covered | |
| Normocytic causes (endocrine, aplastic) | 33, 38 | 319 | partly | hypopituitarism, hypoadrenalism, aplastic anaemia missing |
| Non-megaloblastic macrocytosis list | 33, 39 | 319, 997 | partly | aplastic, PRCA, acquired sideroblastic, spurious (cold agglutinin, hyperglycaemia), liver film missing |
| Iron absorption factors | 33 | 320 | missing | only vit C / tea / hepcidin mentioned |
| IDA features | 33 | 320 | partly | children (irritability, cognition) missing |
| IDA causes | 34 | 320 | partly | lactation, EPO therapy, phlebotomy missing |
| IDA investigations | 34 | 320 | partly | MCH <27 pg, target cells, marrow (absent iron, ragged normoblasts) missing |
| IDA treatment | 34 | 320 | partly | oral iron side effects, take with food / gluconate, IV iron "Hb not faster", older IM/IV forms missing |
| Anaemia of chronic disease | 34 | 996 | partly | shortened red-cell survival; erythroblast iron absent |
| Sideroblastic anaemia | 34–35 | 321 | partly | MPN/leukaemia/RA/carcinoma causes; MCV high in acquired; TIBC normal; folic acid |
| Normal/abnormal Hb (A, A2, F, H, Barts, S, C) | 35 | 1000, 1001, 1002 | partly | no Hb-types table; HbC absent |
| β-thalassaemia | 35–36 | 1000 | partly | intermedia Hb 7–10, failure to thrive/infections; vit C with DFO; splenectomy indication |
| α-thalassaemia | 36 | 1001 | covered | |
| Hereditary spherocytosis | 36 | 1004 | partly | leg ulcers, delayed jaundice |
| Hereditary elliptocytosis | 36 | 999, 1004 | partly | AD inheritance not stated |
| G6PD deficiency | 36–37 | 1003 | partly | heterozygous females (lyonisation), chronic haemolysis, splenectomy unhelpful |
| Pyruvate kinase deficiency | 37 | 999, 1003 (named only) | missing | AR, prickle cells, transfusion, splenectomy |
| Sickle cell anaemia | 37 | 1002 | partly | onset ~6 months (HbF), baseline Hb 6–8, transfusion indications, splenectomy |
| Megaloblastic anaemia general | 38 | 997, 998 | covered | |
| B12 physiology / causes / effects | 38 | 997 | partly | sources, cooking, Schilling, congenital IF def, sprue, lymphoma, SSc, pigmentation |
| Folate physiology / causes | 38 | 998 | partly | lactation, inflammatory disease, urinary loss (CCF) |
| B12 treatment response | 39 | 997 | partly | 48 h, retics day 2–3 peak 5–7, neuropathy 6–12 mo |
| Haemolysis general / extra- vs intravascular | 39–40 | 999 | covered | Schumm's test missing |
| Mechanical / MAHA haemolysis | 40–41 | 999 | partly | malignant HT, eclampsia, vasculitis, march haemoglobinuria |
| Warm AIHA | 40 | 1005 | partly | azathioprine/cyclophosphamide/IVIG |
| Cold AIHA | 40 | 1006 | partly | 4 °C, fewer spherocytes |
| PNH | 41 | 1007 | partly | triggers (infection, iron, surgery), all urine dark, mesenteric thrombosis, immunosuppression |
| Aplastic anaemia | 41–42 | 1008 | partly | carbimazole, penicillamine, AZT, trimethoprim, tolbutamide, toluene, HIV, TB; single-line failure |
| Other pancytopenia causes | 42 | 1008, 319 | partly | PNH, sepsis, SLE, lymphoma |
| Iron-studies comparison table (4 anaemias) | 42 | 320, 321, 996 | partly | no full table; thal trait iron/sTfR, erythroblast iron missing |
| Bleeding: platelet vs factor table | 44 | 1012 | covered | |
| BT/TT and disorder test-pattern table | 44 | 1012 | partly | bleeding time, TT, per-disorder pattern missing |
| Platelet count vs bleeding risk | 44 | 1012, 1013 | partly | graded table missing |
| Causes of thrombocytopenia | 44–45 | 1012, 1013 | partly | no full production/destruction/sequestration/dilution list |
| ITP | 45 | 1013 | partly | marrow megakaryocytes ↑, antibodies 60–70%, child age 2–6, thyroid, other immunosuppressants |
| TTP | 45 | 1014 | partly | OCP, clopidogrel; vincristine |
| Platelet function disorders | 46 | 1015 | covered | |
| Haemophilia A | 46–47 | 1016 | partly | inheritance pattern, incidence, factor targets, half-life, DDAVP >10 IU/dL, hep A/B vaccine, carrier/antenatal |
| Haemophilia B | 47 | 1016 | partly | DDAVP ineffective; FIX half-life 24 h; incidence |
| von Willebrand disease | 47–48 | 1017 | partly | BT prolonged, ristocetin aggregation, chr 12, type 3 parents normal |
| Vitamin K deficiency | 48 | 1018 | covered | |
| Liver disease coagulopathy | 48 | 1012 | covered | |
| MPN overview / transitions | 49 | 1023–1025, 1029 | covered | |
| Polycythaemia secondary/relative causes | 49 | 1023 | partly | high-affinity Hb, adrenal tumour, burns, stress |
| PV features | 49 | 1023 | partly | HT, angina, claudication, dusky cyanosis, spleen 70% |
| PV WHO criteria | 49–50 | 1023 | missing | |
| PV management | 50 | 1023 | partly | platelet aim <400, ³²P |
| Myelofibrosis | 50 | 1025 | partly | counts high→low, LAP normal/high, low folate, hydroxycarbamide |
| MDS | 50 | 1026 | covered | |
| Myeloma features | 51 | 1033 | partly | bleeding, amyloid signs, hyperviscosity detail, symptoms of ↑Ca |
| Myeloma CRAB thresholds / labs | 52 | 1033 | partly | creat/Hb thresholds, ALP normal, Ca ↑45%, renal contributors |
| Myeloma treatment | 52 | 1033 | partly | melphalan, plasmapheresis, EPO, IVIG, thalidomide |
| Thrombophilias | 53 | 1020 | partly | hyperhomocysteinaemia; AD inheritance |
| DIC | 53 | 1019 | partly | falciparum, liver disease, TT ↑, avoid tranexamic acid |
| Acute vs chronic leukaemia definition | 54 | 1027 | missing | |
| ALL | 54 | 1028 | partly | good-prognosis factors, treatment stages/length |
| AML | 54 | 1027 | covered | "no maintenance" not added (now outdated) |
| CML | 55 | 1029 | partly | blast phase 80% myeloid/20% lymphoid, NAP low, hydroxycarbamide, IFN |
| CLL | 55 | 1030 | partly | FCR (older), autoimmune cytopenia as trigger |
| Hodgkin | 56 | 1031 | partly | B symptoms = worse prognosis, subtype prognosis |
| NHL | 56 | 1032 | covered | |
| Tumour lysis syndrome | 56 | 1010 | covered | |
| MCQ facts (p57–67) | 57–67 | 1016, 997, 1022 | partly | haemophilia severity same in family; anti-PC 90%/anti-IF 50%; stopping rifampicin on warfarin |

Points checked (individual facts/list items): **covered 231 · partly 38 · missing 96** (≈365).

### Dermatology (topic 73)

Derm section is PDF **pages 34–36** (p34 Psoriasis, p35 Leprosy, p36 MCQ T/F).
(raw/derm_p34-36.txt starts mid-p34; full p34 read from _text and the rendered PDF page.) PDF pages 34–35 rendered and
checked visually: one image (6 psoriasis types, labels only — all types already in #271) and one table on p35
(Ridley–Jopling vs WHO vs reactions) that the text extraction flattened. Source covers only psoriasis and leprosy;
the other 20 derm lessons (eczema, urticaria, blistering, infections, cancers, EN, SJS/TEN …) have no source text.

| Condition/section | PDF page(s) | Lesson id(s) | Status | Note |
|---|---|---|---|---|
| Psoriasis — definition (chronic, non-infectious, inflammatory) | 34 | 269 | partly | "non-infectious" not stated → added to patient advice (274) |
| Psoriasis — type 1/type 2 onset | 34 | 269 | partly | table has <40/>40, HLA, FH; peak decades + type 2 milder missing → added |
| Psoriasis — causes/triggers | 34 | 269 | partly | CCB, hypocalcaemia (source "hypokalaemia"), Koebner not specific missing → added |
| Psoriasis — hyperproliferation → gout | 34 | 269 | missing | added (hyperuricaemia) |
| Chronic plaque (silvery scale, extensor, Auspitz, Koebner) | 34 | 271, 268 | covered | |
| Guttate (children/young adults, raindrop, post-strep) | 34 | 271 | partly | age group added |
| Flexural/inverse, palmoplantar, pustular | 34 | 271 | covered | |
| Erythrodermic (from plaque, >90%, metabolic, temp/electrolytes) | 34 | 271, 279 | partly | "evolves from plaque", electrolyte loss added |
| Psoriatic arthritis "usually DIP" | 34 | 272 | covered/conflict | see Conflicts |
| Nail (pitting, subungual hyperkeratosis, onycholysis) | 34 | 271 | covered | |
| Comorbidities (CVD, metabolic, depression, obesity) | 34 | 269, 274 | covered | |
| Comorbidities (lymphoma, NMSC, smoking, alcohol) | 34 | 269 | missing | added |
| Management — avoid triggers, diet, non-infective | 34 | 274 | partly/missing | added |
| Topical (<30% BSA): tar, dithranol, steroid, calcipotriol, salicylic | 34 | 274 | covered (agents) / conflict (threshold) | threshold as "older rule" |
| Systemic (>30%): photo, MTX, retinoids, ciclosporin | 34 | 274 | covered | |
| Systemic: hydroxyurea | 34 | 274 | missing | added |
| Systemic steroids contraindicated | 34 | 269, 274 | covered | |
| Leprosy — Hansen's name/stigma | 35 | 275 | partly | added |
| M. leprae slow-growing, not culturable, armadillo/rodents | 35 | 275 | partly | slow growth, mouse footpad added |
| Affinity skin macrophages + Schwann cells | 35 | 275 | partly | macrophages added |
| Spread droplet/close contact | 35 | 275 | covered | |
| IP 2–6 y | 35 | 275 | covered/minor diff | lesson 2–5 y (up to 20); kept |
| Insidious onset | 35 | 276 | missing | added |
| Anaesthetic lesions, thickened nerves, immune spectrum | 35 | 276 | covered | |
| TT features (single patch, central healing/atrophy, feeder nerve, histiocytes + T cells) | 35 | 276 | partly | added |
| Borderline | 35 | 276 | covered | |
| LL features (every organ, mucosa/hoarse, gynaecomastia, testicular atrophy, no granuloma) | 35 | 276 | partly | leonine/saddle/foamy covered; rest added |
| Thickened nerves ulnar/great auricular/common peroneal | 35 | 276 | covered | |
| Temperature lost first; JPS preserved | 35 | — | missing | added |
| Bacilli many in nodules, few in patches | 35 | 276 | partly | added |
| WHO PB/MB | 35 | 276 | covered/conflict | lesson current (≤5 vs >5) |
| R-J vs WHO vs reactions table | 35 | 276, 278 | partly | added as table |
| Lepra reactions — type 1 / ENL features | 35 | 278 | partly | new lesions, bone pain, organomegaly added |
| Investigations: skin/nerve biopsy, skin/nasal smear ZN/Fite | 35 | 277 | partly | nerve biopsy, nasal smear added |
| Lepromin not diagnostic, classifies | 35 | 276 | partly | added |
| MB MDT 12 months | 35 | 277 | covered | |
| PB 6 months rif + dapsone | 35 | 277 | conflict | lesson = WHO 2018 3-drug; older 2-drug added |
| Single-lesion PB ROM | 35 | 277 | missing | added as older guidance (no doses) |
| MCQ: EM causes sulphonamide, carbamazepine | 36 | 1126 | partly | drug examples added |
| MCQ: EM target lesions, palms/soles, HSV, Mycoplasma, mucosa | 36 | 1126 | covered | |
| MCQ: psoriasis scalp beyond hairline, itch | 36 | 271 | partly | added |
| MCQ: MTX weekly, sacroiliitis, sunlight improves, nail pitting | 36 | 274, 272, 269, 271 | covered | |
| MCQ: lepromin +ve TT, ENL in LL, 6 months not enough for LL | 36 | 276, 278, 277 | covered | |
| MCQ: rash infections, varicella, rickettsia, ulcer causes | 36 | — (not derm topic) | n/a | belong to infectious diseases; not patched here |

**Points checked: 47 — covered 17 · partly 21 · missing 9** (plus 1 n/a MCQ group).

### Endocrinology (topic 74)

Raw: `G/raw/endo_p45-75.txt` = PDF pages 45–75 (Part Four: thyroid p45–48, adrenal p49–51, pituitary/water p52–54,
calcium p55, SBA/MCQ p56–62, diabetes p63–71, MCQ p73–75) + 3 pages on endocrine causes of secondary hypertension.
Note: the raw text actually starts at p45 (not p55). Image-only pages rendered and read: p64 (T1/T2 + complications tables, text OK),
p65 (ADA antihyperglycaemic algorithm: A1C <9% mono, ≥9% dual, ≥10% / glucose ≥300 mg/dL injectable; reassess at 3 months),
p66 (ADA 2022 "Pharmacologic treatment of hyperglycaemia in T2D" chart), p67 (ADA Table 9.2 drug-specific factors),
p72 (APS type 1/2 and MEN table). 26 lessons checked (`G/les/topic74_all.txt`, exact strings from lms_db.note_data).

Points checked: **748** — covered **471** · partly **71** · missing **206**.

| Condition/section | PDF page(s) | Lesson id(s) | Status | Note |
|---|---|---|---|---|
| Thyroid hormone transport (protein binding, free hormone) | p45 | 241 | missing | added |
| Hyperthyroidism causes | p45 | 241 | partly | Hashitoxicosis, thyroid-hormone resistance missing |
| Hyperthyroidism clinical | p45 | 241 | covered | systolic hypertension missing |
| Hyperthyroidism investigations | p45–46 | 241 | partly | TSH-alone strategy, TSH lag 6 w–3 mo, USS/FNAC role missing; card "9. Investigations" is an EMPTY table |
| Hyperthyroidism management | p45–46 | 241 | partly | CCB alternative, stop BB, propranolol-alone rule, thiamazole, other S/E, block-replace not in pregnancy, RAI indications, surgery indications; PTU line reversed (fixed) |
| Thyroid storm | p46 | 242 | partly | chlorpromazine, methimazole alternative, CCB, plasmapheresis missing |
| Hypothyroidism causes/clinical/Ix | p46–47 | 243 | partly | Raynaud's, ↓sweating, hyponatraemia, proximal weakness (MCQ) missing |
| Levothyroxine | p47 | 243 | covered | dose conflict (see Conflicts) |
| Myxoedema coma | p47, p59 MCQ13 | 243 | partly | precipitants, HF, antibiotics, NG route missing |
| Goitre | p47 | 244 | covered | autoantibodies in work-up missing |
| Thyroiditis (Hashimoto, de Quervain, postpartum) | p47 | 1138, 243 | covered | Hashitoxicosis course missing |
| Thyroid cancer | p47–48 | 245 | covered | papillary F>M, anaplastic hard/fixed, secondaries |
| Stridor after thyroidectomy (5 causes + action) | p48 | 245, 241 | missing | only RLN palsy/hypocalcaemia named; added table |
| Amiodarone and thyroid | p48 | 1138, 243, 241 | partly | fT4 high in euthyroid, TSH monitoring, half-life missing |
| Subclinical hypothyroidism treatment | p48 | 243 | partly | subfertility, ASCVD/HF missing |
| Sick euthyroid | p48 | 243 | covered | |
| Addison's disease | p49–50, p58–59 MCQ10–12 | 246 | partly | 6 symptoms, hypercalcaemia, random cortisol value, SST limits, lifelong, ACTH/day-curve monitoring missing |
| Secondary hypoadrenalism | p49 | 246, 251 | covered | |
| Addisonian crisis | p49–50 | 246 | covered | oral step-down 20 mg 8-hourly, trauma/withdrawal triggers missing |
| Cushing's syndrome | p50, p61 MCQ2 | 247, 246 | partly | **#247 stored page is mostly Conn's syndrome** (see Conflicts); Cushing's features/Ix/Mx only in #246 |
| Nelson's syndrome | p50 | — | missing | added as card in 247 |
| Primary hyperaldosteronism | p51; p39 | 1139 | covered | tetany, urinary K loss, spironolactone hyperK missing |
| Phaeochromocytoma | p51, p59 MCQ14 | 248 | partly | Zuckerkandl, persistent form, chest pain, Raynaud's, fever, glycosuria, brady, VMA missing |
| Pituitary physiology | p52 | — | skipped | basic physiology, not examined at this level |
| Acromegaly | p52, p62 MCQ7–8 | 250 | covered | amenorrhoea/galactorrhoea, PRL ↑30%, polyuria, supraorbital ridges, organomegaly missing |
| Hyperprolactinaemia | p52–53, p62 MCQ14 | 249 | partly | PCOS, liver failure, sleep/coitus, radiotherapy missing |
| Diabetes insipidus | p53, p60 MCQ15 | 253 | partly | many cranial/nephrogenic causes, 10–15 L/day missing |
| SIADH | p54 | 252 | partly | other tumours, CNS causes, alcohol withdrawal, Na thresholds, demeclocycline mechanism missing |
| Calcium control (PTH actions) | p55 | 1140 | covered | diet protein/alcohol skipped (trivia) |
| Hypercalcaemia | p55, p58 MCQ8 | 254, 1140 | partly | hypertension, corneal calcification, chondrocalcinosis, lymphoma/TB, Addison's missing |
| Hypocalcaemia | p55, p60 MCQ18 | 255 | covered | anxiety, dystonia, papilloedema, parathyroid Ab missing |
| Hypoglycaemia (non-diabetic work-up) | p60 MCQ16, p61 MCQ19 | 1142 | partly | insulin/C-peptide interpretation missing (factitious vs insulinoma) |
| DM definition/classification/secondary causes | p63 | 256 | partly | GDM timing, neonatal DM, thyrotoxicosis, glucagonoma, β-blockers, Friedreich's, myotonic dystrophy missing |
| DM diagnostic criteria | p63 | 256 | partly | ≥8 h fast, NGSP, two-results-same-sample rule missing |
| T1 vs T2 | p64 | 256 | partly | HLA DR3/DR4, complications at Dx 25%, family history, autoimmunity missing |
| DM complications list | p64 | 258 | partly | III/VI palsy, nocturnal diarrhoea, gustatory sweating, recurrent infections missing |
| ADA T2D algorithm / drug factors | p65–67 | 257 | partly | lesson follows ADA 2026; insulin-early triggers, 3-month review, adherence check missing |
| Follow-up & targets | p68 | 257 | partly | HbA1c window, FBS point estimate, 6.5% target group |
| Oral drug table | p68 | 257 | partly | acarbose, meglitinides, SU mechanism, glibenclamide in elderly, tolbutamide missing |
| When to add / start insulin; insulin preparations | p69 | 257 | missing | no insulin-type content anywhere in topic; added |
| Complication management | p70 | 258 | partly | falls, carbamazepine, opioids, autonomic drug treatments missing |
| DKA | p71, p74 MCQ13–14 | 259 | covered | criteria differ (see Conflicts); bolus, leucocytosis, fluid deficit missing |
| HHS | p71, p74 MCQ15–16 | 1141, 259 | covered | HCO₃ >15 criterion missing |
| Metabolic syndrome | p71, p75 MCQ21 | — | missing | whole condition; new lesson |
| APS type 1/2 | p72 | 246 (polyglandular only) | missing | added table |
| MEN | p72 | 1143, 245 | covered | MEN1 frequencies, commonest presentation missing |
| Endocrine secondary hypertension | p39–41 | 1139 (+267 cardiology) | partly | thyroid, hyperparathyroidism, CAH, when-to-suspect missing in topic |

## 2. Missing conditions

### Rheumatology (topic 19)

- None needing a new lesson. Adult-onset Still's disease appears only as an SBR stem (p21 Q17, no teaching text); Adult-onset Still's is named only in #217 PUO (topic 72); no own lesson (low). Lyme arthritis (p1, p25 Q30) is in lessons 1002/1129; one line added in #224.
- Steroid myopathy (p31) added as a card in #236, not a lesson.
- Raynaud's phenomenon has no own lesson (MCQ p15 Q18, p22 Q20); covered inside 235/237/239/233. Low priority.

### Haematology (topic 20)

- Pyruvate kinase deficiency — p37 (named in 999/1003 only). Added as a card in 999 (too thin for its own lesson).
- No other whole condition is missing; secondary polycythaemia, thrombocytopenia, pancytopenia and mechanical haemolysis
  fit as cards in 1023 / 1012 / 1008 / 999.

### Dermatology (topic 73)

- None. Psoriasis and leprosy both have full lesson sets (269–274, 275–278).

### Endocrinology (topic 74)

- **Metabolic syndrome** — p71 (criteria + associations), MCQ p75 Q21 → new lesson (Lipids & endocrine syndromes).
- **Nelson's syndrome** — p50 → card in #247 (too small for a lesson).
- **Autoimmune polyendocrine syndromes** — p72 → table in #246.
- **Insulin preparations / starting insulin** — p69 → cards in #257.
- **Congenital adrenal hyperplasia** — p39 (one line only) → row in #1139 secondary-HTN table; no lesson in this topic (low).
- Paget's disease (MCQ p57), porphyria (MCQ p61), HRT, obesity, precocious puberty (MCQ p61–62): MCQ stems only, other topics; not added.

## 3. Lessons missing facts

### Rheumatology (topic 19)

- 224: cause lists for monoarthritis and inflammatory polyarthritis (p1).
- 225: small/large joint definitions (p3); RF anti-Fc IgG, IgM test, not diagnostic, prognostic; F=M after menopause (p1); onset patterns, TMJ/SC/C-spine, bursitis/tenosynovitis/wasting (p1); CTS (p13 MCQ); obliterative bronchiolitis, TB on DMARDs, mononeuritis multiplex, bowel infarction, neuropathy, nodes, 4 anaemia types (p2); ANA 30%, aspiration (p2); NSAID PUD/renal, COX-2, DMARD SE table, anakinra (p2).
- 226: M:F 2:1, heritability >90%, late-teen onset, 2nd-half-night pain, long-acting NSAID (p5).
- 227: metabolism pathway, uricase, 30% dietary (p6); lead, PHPT, hypothyroid, lactate, G6Pase, PRV/leukaemia, M:F 10:1, OA joints (p6); 70% MTP first, tophi with CKD/diuretics, polyarticular, triggers (p6); fluid + X-ray list (p6); colchicine diarrhoea, IM steroid, allopurinol SEs, sulfinpyrazone, older 1-month wait (p6–7).
- 228: elderly women, Wilson's, alkaptonuria, aspiration relieves pain (p7).
- 229: hypermobility, dysplasia, sports, osteoporosis protective (p11); signs, squared hand, knee OA specifics, generalised OA (p11–12); ESR normal, RF/ANA neg, MRI, arthroscopy, fluid (p12); hydrotherapy/heat/ice, surgery indications (p12).
- 230: ethnicity, previous fracture, maternal hip fracture, immobility, low Ca, drug list, Cushing's, OI (p8); DXA indications, ESR/FBC/renal (p8–9); bisphosphonate admin, ocular SE, raloxifene, strontium, HRT, Ca/D evidence (p9).
- 231: 1α-hydroxylase deficiency, antacids, fluoride/etidronate/aluminium, acidosis, hypophosphatasia (p9); axial bone pain (p9); calcitriol/alfacalcidol (p9).
- 232: bone scan, ALP activity, osteosarcoma 0.2%; treatment indications; alendronate/risedronate/pamidronate; Ca + vit D (p10).
- 233: older criteria (p29); HLA, complement deficiency, UV, EBV, drugs (p26); skin/lung/CNS/heart/joint/blood details (p26–27); anti-Sm %, aPL %, PCR, flare pattern (p27); education, NSAIDs, topical steroid, cyclophosphamide, rituximab, pregnancy (p28).
- 235: F>M 30–50 y, onset/joint differences, ANA 95%, RF 30%, ACA 70% (p30); cyclophosphamide for ILD (p31).
- 236: painless weakness, organ involvement, 25% malignancy, HCQ + sunblock (p31); steroid myopathy (p31).
- 237: dry skin/vagina, dysphagia, nephrogenic DI, seizures/depression, organ-specific autoimmunity (p30); anti-Ro 60–90% vs 10%, ANA 80%, RF usually +, ↑Ig, AMA 10%; steroids rarely (p30).
- 238: Sydney (1 clinical + 1 lab), low platelets, false-positive VDRL, CV risk optimisation (p31).
- 1075: skin mild/after arthritis, poor correlation, DIP + nail, sacroiliitis 15%, no marker (p4); IA steroid, SSZ/MTX, ciclosporin, anti-TNF (p4).
- 1076: NSU/cervicitis/Ureaplasma, enthesitis, sterile conjunctivitis, AAU, nail dystrophy (p4); STI screen, SSZ/MTX, TNF blockers (p4).
- 1077: asymmetric lower limb, colectomy remission, persists in Crohn's, IA steroid (p4–5).
- 239: acrosclerosis, less renal than SLE, PAH/fibrosis main cause of death (p32).

### Haematology (topic 20)

- **319**: endocrine (hypopit, hypoadrenal) + aplastic as normocytic causes p38; aplastic/PRCA/acquired sideroblastic/
  pregnancy macrocytosis, liver film (target cells, acanthocytes), spurious MCV (cold agglutinin, hyperglycaemia) p39;
  full 4-way iron-studies table p42.
- **320**: absorption factors p33; children features p33; lactation/EPO/phlebotomy p34; MCH <27, target cells, marrow p34;
  oral iron side effects, with food, gluconate, IV iron not faster Hb, older IM/IV iron, Hb 1 g/dL/week p34.
- **996**: reduced red-cell survival; erythroblast iron absent; hepcidin raised p34.
- **321**: MPN/myeloid leukaemia/RA/carcinoma/megaloblastic/haemolytic causes p35; MCV high in acquired, iron high, TIBC normal p35; folic acid p35.
- **1000**: Hb types table p35; intermedia Hb 7–10, major failure to thrive + infections p35; vit C with DFO, splenectomy for rising transfusion need p36.
- **1004**: leg ulcers; jaundice can be delayed p36.
- **999**: Schumm's test p39; mechanical/MAHA causes p40–41; PK deficiency p37; elliptocytosis AD p36.
- **1003**: heterozygous females (lyonisation), chronic haemolysis p36; splenectomy not helpful p37.
- **1002**: onset after 6 months, baseline Hb 6–8, HbSC intermediate p37; transfusion indications, splenectomy p37.
- **997**: B12/folate physiology p38; extra B12 causes p38; pigmentation p38; Schilling p38; response timeline p39; antibody frequencies (MCQ SBR10 p63).
- **998**: lactation, inflammatory disease, CCF urinary loss p38.
- **1008**: drugs/chemicals/infections p41; single-line failure p41; PNH/sepsis/SLE/lymphoma pancytopenia p42.
- **1012**: test-pattern table + BT/TT p44; platelet count bleeding table p44; causes of thrombocytopenia p44–45.
- **1013**: megakaryocytes normal/↑, antibodies 60–70% not needed p45; child 2–6 y, varicella/measles, thyroid p45; child no Rx, azathioprine/ciclosporin/MMF/dapsone p45.
- **1014**: OCP, clopidogrel; vincristine p45.
- **1016**: inheritance, incidence A/B, carrier bleeding (lyonisation) p46–47; factor targets, half-lives, DDAVP rules, home Rx, prophylaxis ~2 y, hep A/B vaccine p46–47; carrier/antenatal CVS 11–12 wk p47; family severity (MCQ p59).
- **1017**: chr 12, type 3 parents normal; BT prolonged, ristocetin aggregation p47.
- **1019**: falciparum malaria, liver disease; TT ↑; avoid tranexamic acid p53.
- **1020**: hyperhomocysteinaemia; AT/PC/PS autosomal dominant p53.
- **1022**: stopping rifampicin → INR rises → reduce warfarin (SBR7 p63).
- **1023**: high-affinity Hb, adrenal tumour, stress, burns p49; HT/angina/claudication/dusky cyanosis/spleen 70% p49; WHO criteria p49–50; plt <400, ³²P p50.
- **1025**: counts high→low, LAP, folate, urate p50; hydroxycarbamide p50.
- **1027**: acute vs chronic definition p54.
- **1028**: good prognosis factors; treatment stages and 2 vs 3 years p54.
- **1029**: blast phase 80/20, NAP low, Ph 95% p55; hydroxycarbamide, IFN p55.
- **1030**: FCR (older), autoimmune cytopenia trigger p55.
- **1031**: B symptoms poor prognosis; subtype prognosis p56.
- **1033**: features (bleeding, amyloid, hyperviscosity, ↑Ca symptoms, 7th decade) p51; CRAB thresholds, ALP normal, Ca 45%, creat 20%, renal contributors p52; melphalan, plasmapheresis, EPO, IVIG, thalidomide, decompression p52.
- **1005**: azathioprine, cyclophosphamide, IVIG p40. **1006**: 4 °C, fewer spherocytes p40. **1007**: triggers, all urine dark, mesenteric, immunosuppression p41.

### Dermatology (topic 73)

- **#269** (psoriasis definition): peak decades of type I (2nd) / II (5th), type II milder (p34); CCB trigger (p34);
  hypocalcaemia trigger (p34, typo'd as hypokalaemia); Koebner not pathognomonic (p34); hyperproliferation → gout (p34);
  lymphoma, NMSC, smoking, alcohol associations (p34).
- **#271** (types & signs): guttate mainly children/young adults; erythrodermic evolves from plaque, metabolic,
  temperature/electrolyte loss (p34); scalp beyond hairline, itch (p36 MCQ).
- **#274** (management): avoid precipitants, diet no link, non-infectious (p34); <30%/>30% BSA rule (p34); hydroxyurea (p34).
- **#275** (microbiology): Hansen's preferred (stigma), slow growing, armadillo/rodent culture, skin macrophage tropism (p35).
- **#276** (Ridley–Jopling): insidious onset; TT single patch, central healing/atrophy, feeder nerve thick+tender,
  granuloma = histiocytes + T lymphocytes; LL every organ, nasal stuffiness/laryngitis/hoarseness, gynaecomastia,
  testicular atrophy, nerve palsy, no granuloma; many bacilli in nodules, few in patches; temperature lost first, JPS
  preserved; R-J/WHO/reaction table; nerve biopsy, nasal smear; lepromin not diagnostic (p35).
- **#277** (MDT): older PB 2-drug regimen; single-lesion ROM (p35).
- **#278** (reactions): type 1 may add new lesions; ENL bone pain, organomegaly; usually during treatment (p35).
- **#1126** (EM): sulphonamides, carbamazepine as drug causes (p36 MCQ).

### Endocrinology (topic 74)

- **241** Hyperthyroidism: protein binding (p45); Hashitoxicosis, hormone resistance, TSHoma pattern (p45); systolic HTN (p45);
  TSH-alone vs TSH+fT4, TPO/Tg Ab in Graves, USS/FNAC role (p45); TSH lag 6 w–3 mo (p46); CCB if BB contraindicated, stop BB when
  euthyroid, propranolol not alone except subacute thyroiditis (p45); thiamazole, titration, arthralgia/jaundice, PTU indications,
  block-replace not in pregnancy, RAI indications + euthyroid first, surgery indications (p46).
- **242** Storm: chlorpromazine, methimazole alternative, CCB, plasmapheresis/dialysis (p46).
- **243** Hypothyroidism: Raynaud's, ↓sweating, coarse hair (p46); hyponatraemia (p47); proximal weakness (MCQ p61);
  myxoedema-coma precipitants, HF, antibiotics, NG route (p47); subfertility/ASCVD reasons to treat (p48).
- **244** Goitre: autoantibodies in work-up; plan by cause/hormone status/comorbidity/preference (p47).
- **245** Cancer: papillary F>M, anaplastic hard/fixed, secondaries (p47–48); stridor-after-thyroidectomy table (p48).
- **1138** Thyroiditis: Hashimoto course incl. Hashitoxicosis (p47); amiodarone details (p48).
- **246** Addison's: diarrhoea/constipation, confusion, syncope, body hair, vitiligo, hypercalcaemia (p49); random cortisol, SST limits,
  long ACTH test (p49); lifelong, monitoring ACTH/day curves (p49); crisis triggers, oral 20 mg 8-hourly step-down (p49–50); APS (p72).
- **247** Cushing's: definition, mineralocorticoid action, specific signs incl. facial plethora, other features, LDDST, ACTH-based
  localisation, HDDST, radiotherapy, bilateral adrenalectomy, Nelson's (p50).
- **1139** Conn's: tetany, nocturia, urinary K loss (p51); spironolactone hyperK (p51); endocrine secondary-HTN table + when to suspect (p39–41).
- **248** Phaeo: Zuckerkandl, both amines, persistent form, chest pain, Raynaud's, fever, glycosuria, polyuria, bradycardia, VMA/plasma catecholamines (p51); labs (MCQ p59).
- **249** Prolactin: sleep/coitus, PCOS, liver failure, idiopathic, co-secretion, radiotherapy, oestrogen-deficiency aim (p52–53).
- **250** Acromegaly: supraorbital ridges, spade hands, amenorrhoea, galactorrhoea, polyuria, PRL ↑30%, who to treat, causes of death (p52); organomegaly (MCQ p62).
- **251** Hypopituitarism: hypoglycaemia, no pigmentation (MCQ p62).
- **252** SIADH: prostate/thymus/pancreas/lymphoma, lung abscess, head injury/SDH/SLE, alcohol withdrawal, Na <125/<115, no hypoK/hypotension, normal renal, demeclocycline mechanism (p54); stray "→ ." bullet fixed.
- **253** DI: familial, craniopharyngioma, metastases, lymphoma, TB/meningitis/abscess, Sheehan's, AQP2, RTA, sickle cell, 10–15 L/day, high-normal Na (p53).
- **254** Hypercalcaemia: lymphoma/TB, Addison's, calcium intake, hypertension, corneal calcification, chondrocalcinosis, Ca↑/PO₄↓, ALP meaning (p55).
- **1140** PHPT: general measures (p55); "~~85%" typo fixed.
- **255** Hypocalcaemia: anxiety, dystonia, papilloedema, creatinine, parathyroid antibodies (p55).
- **256** DM diagnosis: ≥8 h fast, 75 g, NGSP, same-sample rule, mg/dL values (p63); HLA, 25% complications, family history, autoimmunity (p64); neonatal DM, GDM timing, thyrotoxicosis, glucagonoma, β-blockers, Friedreich's, myotonic dystrophy (p63); T2 >90% in SL (MCQ p73).
- **257** Management: 3-month review + adherence check, early combination/older ≥9% dual, insulin triggers (p65, p68–69); starting insulin, in-hospital IV insulin (p69, MCQ p74–75); insulin preparations (p69); acarbose, meglitinides (p68); SU mechanism, glibenclamide, tolbutamide, metformin anorexia, glitazone anaemia, DPP-4 S/E (p68, p67); HbA1c window, 6.5% target (p68).
- **258** Complications: amyotrophy detail, III/VI palsy, nocturnal diarrhoea, gustatory sweating, infections (p64); necrobiosis lipoidica (MCQ p60); carbamazepine, opioids, fludrocortisone, gastroparesis, loperamide, sildenafil, retinopathy by stage (p70); falls, foot-ulcer risks (p70, MCQ p73). Broken markup fixed.
- **259** DKA: other criteria sets, leucocytosis, fluid deficit (p71, MCQ p74); bolus, 5% dextrose, IV route, bicarbonate pH <7.0 (p71, MCQ p74).
- **1141** HHS: full criteria incl. HCO₃ >15, ketones <3 (p71).
- **1142** Hypoglycaemia: insulin/C-peptide table (MCQ p60–61).
- **1143** MEN: MEN1 frequencies, adrenal/thyroid, commonest presentation hypercalcaemia (p72).

## 4. Conflicts (source vs lesson vs current guidance)

### Rheumatology (topic 19)

- Reactive arthritis sex (p4): source "F>M"; lesson: men more often after GU infection; current: M>F for post-venereal, roughly equal post-dysenteric. Kept lesson; source likely typo.
- Enteropathic arthritis (p4): source "Joint symptoms precede arthritis" (garbled; probably bowel symptoms). Not copied. Source: NSAIDs for pain; lesson: avoid NSAIDs (IBD flare). Current: short NSAID courses with caution. Added "short courses only, with caution".
- AS (p5): "Retention of lumbar lordosis" — actually loss of lumbar lordosis. Not copied.
- Gout ULT timing (p7): source: not within 1 month of attack, cover 2–4 wk before and 4 wk after. Lesson: start during flare allowed (ACR 2020/BSR), prophylaxis 3–6 months. Kept lesson; added older 1-month wait as "older guidance".
- Gout urate "usually >600 µmol/L" (p6): not standard; not copied. Lesson target values (360/300) current.
- Uric acid "98% reabsorbed by PCT" (p6): oversimplified (net ~90% reabsorbed); not copied.
- Osteoporosis height loss (p8): source >2 cm; lesson red flag >4 cm (NOGG ≥4 cm prompts vertebral imaging). Kept lesson.
- DXA indications (p8): older NICE list; current = FRAX/QFracture first. Added labelled "older UK indications".
- Bisphosphonates: source lists etidronate; obsolete for osteoporosis. Not added as a choice.
- HRT (p9): "only if others contraindicated" (older MHRA 2003 position); current NICE NG23: option for symptomatic women <60. Added current wording.
- Strontium ranelate (p9): withdrawn/restricted (CV risk). Added "little used now".
- Osteomalacia vit D 400–800 IU/d (p9): maintenance dose, not treatment of deficiency; dose skipped.
- SLE criteria (p29): ACR 1997 / SLICC 2012; lesson uses EULAR/ACR 2019 (current). Older added after.
- Lupus nephritis (p27): "WHO classification"; lesson uses ISN/RPS 2003 (current), same classes. Kept.
- SSc (p30): "renal crisis most common cause of death" (older, pre-ACEi); lesson: ILD/PAH main causes (current). Kept lesson.
- SSc (p30): "anti-RNA polymerase associated with pulmonary fibrosis" — wrong; anti-RNA Pol III = renal crisis/diffuse skin, anti-Scl-70 = ILD. Lesson correct. Not copied.
- SSc ILD (p31): steroids/cyclophosphamide; current first-line MMF (lesson). Added cyclophosphamide as older/alternative; steroids low dose only.
- DM malignancy 25% (p31): textbooks 15–30%; added "up to about 25%".
- MCTD (p32): "most require aggressive immunosuppression" — current: many respond to modest treatment; organ-directed (lesson). Not copied.
- APS criteria: source = Sydney 2006; lesson = 2023 ACR/EULAR (current). Sydney added as older.
- MCQ p14 Q13: "AS accompanied by aortic stenosis" — distractor; AS causes aortic regurgitation (lesson correct).

### Haematology (topic 20)

- Macrocytosis cut-off: source MCV >96 fL; lessons >100 fL. Current practice >100. Kept lesson; added "some texts >96 fL" (319).
- Transferrin saturation: source <19%; lesson <16% (BSH/WHO). Kept lesson; not added.
- Oral iron: source FeSO4 200 mg tds (60 mg elemental), "take with food"; lesson 65 mg elemental, alternate-day, empty stomach (BSH 2021/2026). Kept lesson; added "with food if not tolerated".
- Hb response: source 1 g/dL/week; lesson ~20 g/L per 3–4 weeks (BSH). Kept lesson; added "some texts: 10 g/L per week" (MCQ p57 tests it).
- B12 maintenance: source "every 3 weeks" (typo for 3 months); loading "6 doses over 3 weeks". Lesson BNF (alternate days ×2 wk, then 3-monthly). Kept lesson; not added.
- HbA2 written as α2β2 in source (typo) — patch uses α2δ2.
- Sickle mutation: source "adenine→thymine or valine to glutamic acid" (reversed). Lesson correct (Glu→Val). No change.
- CRAB calcium: source >2.65 mmol/L (11.5 mg/dL); IMWG >2.75 mmol/L (lesson). Kept lesson, table uses IMWG.
- PV criteria: source WHO 2016; WHO 2022 (5th ed) unchanged for PV — stated as such.
- VWD type 3: source "rarely joint/muscle bleeds"; lesson "haemarthroses like haemophilia". Modern texts: type 3 does get haemarthroses (FVIII very low). Kept lesson.
- CLL: source FCR first line; current (iwCLL/ESMO) BTKi or venetoclax-based. Added FCR as older.
- AML: source "no maintenance"; now oral azacitidine/FLT3-inhibitor maintenance exist. Not added.
- ITP: source high-dose prednisolone/IV methylpred; lesson ASH 2019 (dexamethasone pulses, TPO-RA before splenectomy). Kept lesson.
- Myeloma prognosis: source median 3–4 yr; lesson "many years". Kept lesson.
- Haemophilia B incidence 1/30 000 (source) vs 1/25 000–30 000 commonly quoted — used "about 1 in 30 000".

### Dermatology (topic 73)

- **Hypokalaemia as psoriasis trigger** (p34): almost certainly a typo for **hypocalcaemia** (classic trigger of
  generalised pustular psoriasis). Patch writes hypocalcaemia; "hypokalaemia" not copied.
- **PsA "usually DIP"** (p34) vs lesson #272 (asymmetrical oligoarthritis commonest; DIP-predominant is one pattern).
  Current: DIP involvement is characteristic but not the commonest pattern. Lesson kept; no change.
- **Topical <30% BSA / systemic >30% BSA** (p34) vs current NICE/rule of tens (#273: BSA >10%, PASI >10, DLQI >10).
  Patch states current first, then "Older rule (some texts)".
- **WHO PB "<5 lesions, no bacilli" / MB "6 or more"** (p35) — internally inconsistent (5 lesions unassigned).
  Current WHO: PB 1–5 lesions smear-negative; MB >5 or smear-positive. Lesson #276 correct; no change.
- **PB treatment rif + dapsone 6 months** (p35) vs lesson #277 uniform 3-drug MDT incl. clofazimine (WHO 2018).
  Lesson current; older regimen added as "Older guidance".
- **Single-lesion PB: ROM single dose** (p35) — no longer recommended by WHO. Added as older guidance, no doses.
- **IP 2–6 years** (p35) vs lesson 2–5 years (up to 20). Within textbook range; lesson kept.
- **"Muscle atrophy – good prognosis"** under TT (p35) — unclear/likely garbled; not copied.
- Source typos not copied: "Kobner", "psoariasis", "Erythemodermic", "Calcipotrid", "Dapson 100", "Micocycline".
- Doses in source (rifampicin 600, dapsone 100, ofloxacin 400, minocycline 100) — MDT doses already in #277;
  ROM doses skipped (rule 5).

### Endocrinology (topic 74)

- **#247 "Cushing's syndrome" stores a Conn's page**: page title "CONN'S SYNDROME", subtitle "primary hyperaldosteronism", summary,
  2 key points and cards 1, 4, 6, 7, 8 are Conn's (ARR, adrenal vein sampling, spironolactone, Liddle). Cards 2, 3, 5, 9 are Cushing's.
  Call: clear error → `@@ fix` each Conn's string with Cushing's content from p50 (card structure kept; nothing deleted).
  The Conn's facts all exist in #1139; the few that did not (high-normal Na, alkalosis, drug washout, fludrocortisone test) were added to #1139.
- **#246 Addison's** also carries Cushing's content (card 1 table of Cushing's causes headed "Definition"; Cushing's features in card 4;
  Cushing's Ix/Mx in card 8; a Cushing's key point). Labelled and true, so kept; only the card-1 heading fixed to
  "Contrast: causes of Cushing's syndrome". Coordinator may want a later clean-up (move to #247).
- **#241 PTU in pregnancy** — lesson: "switch to PTU after the first trimester due to the latter's hepatotoxicity". Source p46 and
  current guidance (ATA/ETA): PTU in 1st trimester, then carbimazole. Fixed.
- **#241 card "9. Investigations"** is an empty table (no headers, no rows). Cannot be fixed by text replacement; new investigations card added. Builder/owner may delete the empty card later.
- **Levothyroxine dose** — source p47 "1–1.5 µg/kg/d"; lesson 1.6 µg/kg/day (BTA/ATA). Keep lesson; not added.
- **Fludrocortisone** — source 50–300 µg/day; lesson 50–200. Keep lesson (usual range).
- **Cushing's ACTH** — source p50 "ACTH low or normal → ACTH independent". Current: suppressed ACTH = adrenal; normal/high = ACTH-dependent. Lesson already current; new #247 text follows current.
- **Clinical pearl p48** says "Subclinical hyperthyroidism — mildly increased TSH with normal FT4": typo for subclinical HYPOthyroidism; not copied.
- **Hypercalcaemia p55** "Excess action of vit. A – iatrogenic, lymphoma, TB": typo for vitamin D (lymphoma/TB make 1,25-vit D). Added as vitamin D.
- **PHPT p55** "No effective medical treatment… avoid Ca2+ or vit D": older. Current (Fifth International Workshop): normal calcium intake,
  keep vitamin D replete; cinacalcet available. Lesson already current; older advice added as "older advice".
- **HbA1c window** — source p68 "preceding 6–8 weeks"; standard 2–3 months. Current first, source as "some texts".
- **ADA algorithm (2022, p65–66)** — A1C ≥9% → dual therapy is older; ADA 2026 (lesson): organ-protection first, early combination
  considered. Added as "older ADA algorithm". Insulin triggers (A1C >10%, glucose ≥300 mg/dL, catabolism) still current.
- **DKA criteria** — source p71: glucose >13.8, pH <7.3, HCO₃ <18, AG >10. Lesson: ketones ≥3, pH <7.3 or HCO₃ <15, glucose >11 (UK JBDS).
  Current international (ADA/EASD/JBDS/AACE 2024): glucose ≥11.1 or known DM, ketones ≥3.0, pH <7.3 and/or HCO₃ <18. All three sets added in a card; lesson kept.
- **DKA insulin** — source "6 units stat then 0.1 u/kg/h", 5% dextrose; lesson FRIII no bolus, 10% dextrose. Added as "optional / some protocols".
- **Neuropathic pain** — source lists opioids (morphine, tramadol); ADA 2026 does not recommend opioids routinely. Added with that caveat; morphine not named.
- **Insulin preparations** — source lists "Lente insulin" as long-acting: obsolete zinc insulin (intermediate). Omitted.
- **Tolbutamide** "safe in renal failure / elderly" — older teaching; added as "older texts"; gliclazide preferred now.
- **MEN2A** p72: MTC 70%, parathyroid 60%; lesson MTC ~100% (lifetime penetrance). Kept lesson; did not add 60% (usual figure 20–30%).
- **Metabolic syndrome** — source names "SIGN criteria"; cut-offs match NCEP ATP III / harmonised criteria. Name not used; South Asian waist cut-offs (≥90/≥80 cm) added (own).
- **SIADH demeclocycline 600–1200 mg** — dose skipped (rule 5).
- **Acromegaly** "dopamine agonist shrinks tumour prior to surgery" — doubtful (somatostatin analogues are the pre-op option); not added.

## 5. Priority (before the fix)

### Rheumatology (topic 19)

- High: RA DMARD side-effects table; RA anaemia types/extra-articular; gout X-ray features and causes; osteoporosis drug causes, DXA indications, raloxifene/strontium/HRT; steroid myopathy vs myositis; SLE older criteria + flare pattern; APS false-positive VDRL.
- Medium: OA knee/generalised/ix/surgery indications; Paget's treatment indications/bone scan; osteomalacia calcitriol; PsA/ReA/enteropathic treatment steps; Sjögren antibody frequencies; SSc antibody frequencies.
- Low: AS heritability/sex ratio; CPPD Wilson's/alkaptonuria; MCTD acrosclerosis; Lyme line; small/large joint definitions.

### Haematology (topic 20)

- **High**: 1016 inheritance + DDAVP useless in B/severe A; 1033 ALP normal + CRAB thresholds + amyloid/bleeding; 1012 test-pattern + thrombocytopenia causes; 1028 prognosis factors; 1029 NAP low + blast 80/20; 1019 avoid tranexamic acid; 1023 WHO criteria; 320 IV iron not faster + side effects + absorption; 1002 transfusion indications; 997 antibodies + response timeline; 1013 marrow megakaryocytes.
- **Medium**: 319 iron table + macrocytosis causes; 321 MCV/TIBC; 1000 Hb types; 999 MAHA + PK; 1003 lyonisation; 1008 drugs; 1025 LAP; 1030 FCR; 1031 prognosis; 1022 rifampicin; 1007 triggers; 1020 homocysteine.
- **Low**: 1004 leg ulcers; 996 survival; 998 causes; 1005/1006 extras; 1014 OCP/vincristine; 1017 BT; 1027 definition.

### Dermatology (topic 73)

- **High**: temperature-first / JPS-preserved sensory pattern (#276); R-J vs WHO vs reactions table (#276);
  LL systemic features (gynaecomastia, testicular atrophy, hoarseness) (#276); BSA step-up thresholds (#274);
  hypocalcaemia trigger (#269).
- **Medium**: older PB regimen + ROM (#277); lepromin not diagnostic, nasal smear, nerve biopsy (#276);
  ENL bone pain/organomegaly (#278); lymphoma/NMSC/gout associations (#269); hydroxyurea (#274); EM drug causes (#1126).
- **Low**: onset peaks (#269); Hansen's name/stigma, slow growth, mouse footpad (#275); diet/non-infectious advice (#274);
  scalp beyond hairline, itch (#271).

### Endocrinology (topic 74)

- **High**: #247 Conn's/Cushing's mix (fixed); #241 PTU-in-pregnancy reversal (fixed); insulin preparations + starting/intensifying
  insulin (#257); stridor after thyroidectomy (#245); Nelson's (#247); insulin/C-peptide table (#1142); DKA criteria sets (#259);
  metabolic syndrome (new lesson).
- **Medium**: myxoedema coma steps (#243); hyperthyroid drug details (#241); storm extras (#242); Addison's features/Ix/monitoring + APS (#246);
  SIADH/DI causes and Na thresholds (#252, #253); T1 vs T2 details + diagnostic test details (#256); autonomic neuropathy treatment,
  falls, foot risks (#258); acarbose/meglitinides/SU points (#257); secondary-HTN table (#1139); phaeo extras (#248).
- **Low**: thyroid hormone transport; Hashitoxicosis/amiodarone detail; goitre work-up; prolactin causes; acromegaly extras;
  hypercalcaemia/hypocalcaemia extras; MEN1 frequencies; HHS full criteria; #241 empty table card (needs owner clean-up).

## 6. Coverage after the fix

### Rheumatology (topic 19)

Round 2 added 25 cards to existing lessons (224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 235, 237, 239, 1076, 1077, 1078) and 4 new lessons (27 cards): Raynaud's phenomenon, Adult-onset Still's disease, Viral (post-viral) arthritis, Lyme disease and Lyme arthritis. Course-10 DB check: none of these four had a lesson (Still's only named in PUO #217; Lyme only in myocarditis/heart block; Raynaud's only inside CTD lessons).

| Condition/section | PDF page(s) | Lesson id(s) | Status (before) | After patch |
|---|---|---|---|---|
| Inflammatory vs mechanical; mono/polyarthritis causes | 1 | 224 | partly | covered |
| Lyme arthritis | 1, 25 | new | missing | covered (new lesson) |
| Post-viral arthritis | 1 | new | missing | covered (new lesson) |
| RA aetiology, pathology, RF/anti-CCP | 1 | 225 | partly | covered |
| RA presentation patterns, joints, deformities | 1 | 225 | partly | covered |
| RA extra-articular | 2 | 225 | partly | covered |
| RA investigations | 2 | 225 | partly | covered |
| RA management | 2 | 225 | partly | covered |
| RA 2010 ACR/EULAR criteria + joint definitions | 3 | 225 | covered | covered |
| RA "diagnostic stages" handwriting | 3 | — | — | excluded: handwritten annotation, not teaching content |
| Seronegative arthritis general | 4 | 226 | covered | covered |
| Psoriatic arthritis | 4 | 1075 | partly | covered |
| Reactive arthritis | 4 | 1076 | partly | covered (sex ratio given correctly) |
| Enteropathic arthritis | 4–5 | 1077 | partly | covered (timing given correctly) |
| Ankylosing spondylitis | 5 | 226 | partly | covered (loss of lordosis corrected) |
| Gout epidemiology/pathogenesis/causes | 6 | 227 | partly | covered |
| Gout clinical/investigations/X-ray/urate level | 6 | 227 | partly | covered |
| Gout treatment + timing | 6–7 | 227 | partly | covered (NICE timing + older guidance) |
| Pseudogout | 7 | 228 | partly | covered |
| Osteoporosis definition/T-score/pathogenesis | 8 | 230 | covered | covered |
| Osteoporosis risk factors, drugs, BMD-dependent/independent | 8 | 230 | partly | covered |
| Osteoporosis clinical (height loss), DXA, other ix | 8–9 | 230 | partly | covered |
| Osteoporosis treatment | 9 | 230 | partly | covered |
| Osteomalacia | 9 | 231 | partly | covered (vitamin D doses current + older) |
| Paget's disease | 10 | 232 | partly | covered |
| Osteoarthritis | 11–12 | 229 | partly | covered |
| MCQ/SBR facts (p13–25) | 13–25 | 224, 225, 226, 230, 233, 1078, new | partly | covered (mechanical back pain, septic fluid, OA pain, RF extra-articular, AS AR, false-positive VDRL) |
| MCQ distractors Perthes, haemophilia, Pott's spine, GBS CSF, myeloma Ca, AFP, CPK-MB | 13–15 | — | — | excluded: distractors belonging to other topics (paeds, haem, neuro, hepatology) |
| SLE overview/aetiology/pathology | 26 | 233 | partly | covered |
| SLE clinical features | 26–27 | 233 | partly | covered |
| Lupus nephritis classes | 27 | 234 | covered | covered |
| SLE investigations, flare | 27 | 233 | partly | covered |
| SLE management, pregnancy | 28 | 233 | partly | covered |
| SLE older classification criteria | 29 | 233 | missing | covered |
| Raynaud's phenomenon | 15, 20, 22, 26, 30 | new | missing | covered (new lesson) |
| Adult-onset Still's disease | 21 | new | missing | covered (new lesson) |
| Sjögren's | 30 | 237 | partly | covered |
| Systemic sclerosis | 30–31 | 235 | partly | covered (older renal-crisis fact labelled) |
| SSc anti-RNA Pol III "with pulmonary fibrosis" | 30 | 235 | — | excluded: error; lesson already correct (Pol III = renal crisis, Scl-70 = ILD) |
| PM/DM | 31 | 236 | partly | covered |
| Steroid myopathy | 31 | 236 | missing | covered |
| APS | 31 | 238 | partly | covered |
| MCTD | 32 | 239 | partly | covered (treatment intensity corrected, source view as "some texts") |

Counts after patch: covered ≈ 265 points · partly 0 · missing 0 · excluded 3 groups (handwritten annotation; error already corrected in lesson; other-topic MCQ distractors). Typos not copied as such but given correctly: ReA "F>M", AS "retention of lumbar lordosis", enteropathic "joint symptoms precede arthritis", urate "98% reabsorbed" (given as ~90%, some texts 98%).

### Haematology (topic 20)

Round 2 added five new lessons: Pyruvate kinase deficiency, Secondary and relative polycythaemia, Pancytopenia: approach,
Thrombocytopenia: approach, Macrocytic anaemia: approach. Single cards that overlapped them were moved out of 319, 999,
1008, 1012 and 1023. It also filled every remaining partly-covered point, including MCQ-stem facts.

| Condition/section | PDF page(s) | Lesson id(s) | Before | After patch |
|---|---|---|---|---|
| Anaemia MCV classes, symptoms, signs | 33 | 319 | covered | covered |
| Normocytic causes | 33, 38 | 319 | partly | covered |
| Non-megaloblastic macrocytosis, spurious MCV | 33, 39 | new Macrocytic approach | partly | covered |
| Iron absorption factors | 33 | 320 | missing | covered |
| IDA features / causes / investigations / treatment | 33–34 | 320 | partly | covered (TSAT 19% given as "some texts") |
| Anaemia of chronic disease | 34 | 996 | partly | covered |
| Sideroblastic anaemia | 34–35 | 321 | partly | covered |
| Normal / abnormal Hb types | 35 | 1000 | partly | covered |
| β-thalassaemia | 35–36 | 1000 | partly | covered |
| α-thalassaemia | 36 | 1001 | covered | covered |
| Hereditary spherocytosis | 36 | 1004 | partly | covered |
| Hereditary elliptocytosis | 36 | 999 | partly | covered |
| G6PD deficiency | 36–37 | 1003 | partly | covered |
| Pyruvate kinase deficiency | 37 | new lesson | missing | covered |
| Sickle cell anaemia | 37 | 1002 | partly | covered (penicillin dose skipped: dose rule) |
| Megaloblastic anaemia general | 38 | 997, 998, new Macrocytic | covered | covered |
| B12 physiology / causes / effects / response | 38–39 | 997 | partly | covered |
| Folate physiology / causes | 38 | 997, 998 | partly | covered |
| Haemolysis general, intra- vs extravascular | 39–40 | 999 | covered | covered |
| Mechanical / MAHA haemolysis | 40–41 | 999 | partly | covered |
| Warm AIHA | 40 | 1005 | partly | covered |
| Cold AIHA | 40 | 1006 | partly | covered |
| PNH | 41 | 1007 | partly | covered |
| Aplastic anaemia | 41–42 | 1008 | partly | covered |
| Pancytopenia causes | 42 | new Pancytopenia approach | partly | covered |
| Iron-studies 4-way table | 42 | 319 | partly | covered |
| Bleeding pattern table | 44 | 1012 | covered | covered |
| BT / TT test-pattern table | 44 | 1012 | partly | covered |
| Platelet count vs bleeding; thrombocytopenia causes | 44–45 | new Thrombocytopenia approach | partly | covered |
| ITP | 45 | 1013 | partly | covered |
| TTP | 45 | 1014 | partly | covered |
| Platelet function disorders | 46 | 1015 | covered | covered |
| Haemophilia A / B | 46–47 | 1016 | partly | covered |
| von Willebrand disease | 47–48 | 1017 | partly | covered |
| Vitamin K deficiency | 48 | 1018 | covered | covered |
| Liver disease coagulopathy | 48 | 1012 | covered | covered |
| MPN overview | 49 | 1023–1025, 1029 | covered | covered |
| Secondary / relative polycythaemia | 49 | new lesson | partly | covered |
| PV features, WHO criteria, management | 49–50 | 1023 | partly / missing | covered |
| Myelofibrosis | 50 | 1025 | partly | covered |
| MDS | 50 | 1026 | covered | covered |
| Myeloma features, labs, treatment, prognosis | 51–52 | 1033 | partly | covered (Ca 2.65 replaced by IMWG 2.75) |
| Thrombophilias | 53 | 1020 | partly | covered |
| DIC | 53 | 1019 | partly | covered |
| Acute vs chronic leukaemia | 54 | 1027 | missing | covered |
| ALL | 54 | 1028 | partly | covered |
| AML | 54 | 1027 | covered | covered (maintenance now stated) |
| CML | 55 | 1029 | partly | covered |
| CLL | 55 | 1030 | partly | covered |
| Hodgkin | 56 | 1031 | partly | covered |
| NHL | 56 | 1032 | covered | covered |
| Tumour lysis syndrome | 56 | 1010 | covered | covered |
| MCQ-stem facts | 57–67 | various | partly | covered (non-haem items excluded, see below) |
| Myositis, steroid myopathy, APLS, MCTD | 31–32 | rheumatology | — | excluded: rheumatology pages, handled by that writer |

New counts (≈365 points): **covered 357 · partly 0 · missing 0 · excluded 8**.

Exclusions (typos, garbled text, off-topic or dose rule):
- HbA2 written as α2β2: typo. α2δ2 is used.
- Sickle mutation "valine to glutamic acid": reversed. The lesson's Glu→Val is correct.
- B12 maintenance "every 3 weeks": typo for 3 months. The lesson's 3-monthly is kept.
- FeSO4 "60 mg elemental": the lesson's 65 mg (BNF) is kept; the gap is rounding.
- "Legumes in food" as a folate malabsorption cause: garbled.
- Haemophilia "CJD now transmission" and "Kaposi's sarcoma doesn't occur": garbled or doubtful.
- Penicillin 500 mg daily in sickle cell: dose rule (drug kept, no dose).
- MCQ p57 Q8 vitamin D-resistant rickets and p58 Q12 Gilbert's syndrome: not haematology.

### Dermatology (topic 73)

| Condition/section | PDF page(s) | Lesson id(s) | Status before | After patch |
|---|---|---|---|---|
| Psoriasis — definition (non-infectious) | 34 | 269, 274 | partly | covered |
| Psoriasis — type 1/type 2 onset | 34 | 269 | partly | covered (current ages 16–22 / 55–60, HLA-C*06:02) |
| Psoriasis — triggers (CCB, hypocalcaemia, Koebner not specific) | 34 | 269 | partly | covered |
| Psoriasis — hyperproliferation → gout | 34 | 269 | missing | covered |
| Chronic plaque | 34 | 271, 268 | covered | covered |
| Guttate | 34 | 271 | partly | covered |
| Flexural, palmoplantar, pustular | 34 | 271 | covered | covered |
| Erythrodermic | 34 | 271, 279 | partly | covered |
| Psoriatic arthritis "usually DIP" | 34 | 272 | conflict | covered (current first, "some texts" line) |
| Nail psoriasis | 34 | 271 | covered | covered |
| Comorbidities CVD/metabolic/depression/obesity | 34 | 269, 274 | covered | covered |
| Comorbidities lymphoma, NMSC, smoking, alcohol | 34 | 269 | missing | covered |
| Management — triggers, diet, non-infective | 34 | 274 | partly | covered |
| Topical agents + BSA threshold | 34 | 274 | conflict | covered (NICE first, 30% rule as older) |
| Systemic: photo, MTX, retinoids, ciclosporin | 34 | 274 | covered | covered |
| Systemic: hydroxyurea | 34 | 274 | missing | covered |
| Systemic steroids contraindicated | 34 | 269, 274 | covered | covered |
| Leprosy — Hansen's name/stigma | 35 | 275 | partly | covered |
| Organism: slow growth, culture, armadillo/rodents | 35 | 275 | partly | covered |
| Tropism skin macrophages + Schwann cells | 35 | 275 | partly | covered |
| Spread | 35 | 275 | covered | covered |
| IP 2–6 y | 35 | 275 | minor diff | covered (2–5 y; some texts 2–6 y) |
| Insidious onset | 35 | 276 | missing | covered |
| Anaesthetic lesions, nerves, spectrum | 35 | 276 | covered | covered |
| TT features | 35 | 276 | partly | covered |
| Borderline | 35 | 276 | covered | covered |
| LL features | 35 | 276 | partly | covered |
| Nerves ulnar/great auricular/common peroneal | 35 | 276 | covered | covered |
| Temperature first, JPS preserved | 35 | 276 | missing | covered |
| Bacilli in nodules vs patches | 35 | 276 | partly | covered |
| WHO PB/MB | 35 | 276 | conflict | covered (lesson current; source wording inconsistent) |
| R-J vs WHO vs reactions table | 35 | 276 | partly | covered |
| Lepra reactions features | 35 | 278 | partly | covered |
| Investigations (nerve biopsy, nasal smear) | 35 | 276, 277 | partly | covered |
| Lepromin not diagnostic | 35 | 276 | partly | covered |
| MB MDT | 35 | 277 | covered | covered |
| PB 2-drug regimen | 35 | 277 | conflict | covered (as older guidance) |
| Single-lesion ROM | 35 | 277 | missing | covered (as older guidance) |
| TT "muscle atrophy – good prognosis" | 35 | — | garbled | excluded: meaning unclear/garbled, not a standard fact |
| MCQ: EM drug causes | 36 | 1126 | partly | covered |
| MCQ: EM core features | 36 | 1126 | covered | covered |
| MCQ: EM "best treated with Ig" | 36 | 1126 | missing | covered (no routine IVIG role) |
| MCQ: psoriasis scalp/itch | 36 | 271 | partly | covered |
| MCQ: psoriasis "also found in mouth" | 36 | 271 | missing | covered (oral lesions rare; geographic tongue) |
| MCQ: MTX weekly, sacroiliitis, sunlight, pitting | 36 | 274, 272, 269, 271 | covered | covered |
| MCQ: lepromin TT, ENL in LL, 6 months not enough | 36 | 276, 278, 277 | covered | covered |
| MCQ: infections presenting with rash | 36 | 282 (+72) | missing | covered |
| MCQ: rubella | 36 | new lesson | missing | covered (new lesson) |
| MCQ: varicella / zoster | 36 | new lesson | missing | covered (new lesson) |
| MCQ: rickettsial vectors, Q fever | 36 | 213/1119/1120 + 282 | partly | covered |
| MCQ: leishmaniasis | 36 | new lesson | missing | covered (new lesson) |
| MCQ: causes of skin ulcers | 36 | 282 (+1000/1002) | missing | covered |
| MCQ: cholera, malaria, dengue, leptospirosis | 36 | 208, 214, 215, 211 | covered elsewhere | covered (other topics; "no rash" in #282) |

**Counts after patch: 54 points — covered 53 · excluded 1** (garbled "muscle atrophy – good prognosis").
Also not copied (typos): "Hypokalaemia" (→ hypocalcaemia), "Kobner", "psoariasis", "Erythemodermic", "Calcipotrid", "Dapson 100", "Micocycline".

### Endocrinology (topic 74)

Round 2 (100% target): +23 cards in 17 lessons, 4 new lessons (Congenital adrenal hyperplasia; Autoimmune polyendocrine
syndromes; Obesity; Porphyrias) on top of round 1 (64 cards, 40 fixes, Metabolic syndrome). The #246 APS table was moved to the
new APS lesson; #246 keeps a short associations card. Coordinator's medical-review edits kept unchanged.
Whole-course check (lms_db, course 10): no lesson existed for CAH, APS, obesity, porphyria, precocious puberty, HRT/menopause.

| Condition/section | PDF page(s) | Lesson id(s) | Status before | After patch |
|---|---|---|---|---|
| Thyroid hormone transport | p45 | 241 | missing | covered |
| Hyperthyroidism causes / clinical / Ix / management | p45–46 | 241 | partly | covered (incl. choice factors, course length, fetal-defect note) |
| Thyroid storm | p46 | 242 | partly | covered |
| Hypothyroidism causes / clinical / Ix | p46–47, MCQ p61–62 | 243 | partly | covered (dyshormonogenesis, ATD over-treatment, autoimmune associations) |
| Levothyroxine dose | p47 | 243 | conflict | covered (1.6 µg/kg current; 1–1.5 as "some texts") |
| Myxoedema coma | p47, MCQ p59 | 243 | partly | covered |
| Goitre | p47 | 244 | covered | covered |
| Thyroiditis | p47 | 1138 | covered | covered (aspirin/NSAID, transient phase, lymphoma risk) |
| Thyroid cancer | p47–48 | 245 | covered | covered |
| Stridor after thyroidectomy | p48 | 245 | missing | covered |
| Amiodarone and thyroid | p48 | 1138 | partly | covered |
| Subclinical hypothyroidism treatment | p48 | 243 | partly | covered |
| Sick euthyroid | p48 | 243 | covered | covered (TSH normal, reversible, repeat TFTs); "fever → tachycardia → ↓T4" mechanism excluded: not an accepted mechanism |
| Addison's disease | p49–50, MCQ p58–59 | 246 | partly | covered (fludrocortisone 50–200, up to 300 as "some texts") |
| Secondary hypoadrenalism | p49 | 246, 251 | covered | covered |
| Addisonian crisis | p49–50 | 246 | covered | covered |
| Cushing's syndrome | p50, MCQ p61 | 247, 246 | partly (Conn's page) | covered (HDDST 90% / 10% as older test; gynaecomastia as "some texts") |
| Cushing's "ACTH low or normal = ACTH-independent" | p50 | 247 | conflict | excluded: factually wrong (normal ACTH = ACTH-dependent); lesson states the correct rule |
| Nelson's syndrome | p50 | 247 | missing | covered |
| Primary hyperaldosteronism | p51; p39 | 1139 | covered | covered (sex distribution as "some texts") |
| Phaeochromocytoma | p51, MCQ p59, p61 | 248 | partly | covered (medical treatment when inoperable) |
| Pituitary physiology | p52 | 251 | skipped | covered |
| Acromegaly | p52, MCQ p62 | 250 | covered | covered (pre-op: somatostatin analogue first; DA modest) |
| Hyperprolactinaemia | p52–53, MCQ p62 | 249 | partly | covered (2000 / 5000 mU/L as "some texts") |
| Diabetes insipidus | p53, MCQ p60 | 253 | partly | covered |
| SIADH | p54 | 252 | partly | covered (demeclocycline dose excluded: rule 5, minor drug dose) |
| Calcium control physiology | p55 | 254, 1140 | covered | covered (incl. protein / alcohol effect) |
| Hypercalcaemia | p55, MCQ p58 | 254, 1140 | partly | covered ("vit. A" → vitamin D typo, written as vitamin D) |
| Hypocalcaemia | p55, MCQ p60 | 255 | covered | covered |
| Non-diabetic hypoglycaemia | MCQ p60–61, p74–75 | 1142 | partly | covered (C-peptide table, causes, signs) |
| DM definition / physiology / classification / secondary causes | p63 | 256 | partly | covered (GLUT4, incretins, asymptomatic presentation) |
| DM diagnostic criteria | p63 | 256 | partly | covered |
| T1 vs T2 | p64, MCQ p73 | 256 | partly | covered |
| DM complications list | p64 | 258 | partly | covered (PVD = occlusive arterial disease) |
| ADA T2D algorithm / drug factors | p65–67 | 257 | partly | covered (priority-based add-on, ADA table cautions) |
| Follow-up & targets | p68 | 257 | partly | covered (HbA1c 2–3 months; 6–8 weeks as "some texts") |
| Oral drug table | p68, MCQ p73, p75 | 257 | partly | covered |
| Starting insulin / insulin preparations | p69, MCQ p75 | 257 | missing | covered ("Lente" excluded: obsolete preparation, not available) |
| Complication management | p70, MCQ p73–74 | 258 | partly | covered (nephropathy facts, amyotrophy course, ABPI) |
| DKA | p71, MCQ p74 | 259 | covered | covered (0.45% saline later, K⁺ rule) |
| HHS | p71, MCQ p74 | 1141 | covered | covered |
| Metabolic syndrome | p71, MCQ p75 | new lesson | missing | covered ("SIGN criteria" label excluded: mislabel of NCEP/harmonised criteria) |
| APS type 1/2 | p72, MCQ p62 | new lesson + 246 | missing | covered |
| MEN | p72 | 1143 | covered | covered (MEN2A current %; 70% / 60% as "some texts") |
| Endocrine secondary hypertension | p39–41 | 1139 | partly | covered |
| Congenital adrenal hyperplasia | p39, MCQ p62 | new lesson | missing | covered (incl. precocious puberty in boys) |
| Obesity | MCQ p61 | new lesson | missing | covered |
| Porphyria | MCQ p61 | new lesson | missing | covered |
| Precocious puberty (whole condition) | MCQ p62 | CAH lesson line | missing | excluded as a lesson: paediatric topic (Paediatrics course); CAH cause covered |
| HRT long-term risks | MCQ p61 | — | missing | excluded: menopause/HRT belongs to the O&G course; MCQ stem only |
| Reproductive terms (oligospermia, virilisation, Turner's) | MCQ p62 | 251 | missing | covered |
| Non-endocrine secondary HTN (renal, coarctation, drugs, OSA), HTN complications/retinopathy | p39–41 | 267 (Cardiology) | n/a | excluded: Cardiology topic lesson #267 owns it |
| Paget's, hyperkalaemia, sepsis in DM, monoarthritis MCQs | MCQ p57, p62, p73 | 232, 143, other topics | n/a | excluded: owned by Rheumatology / Nephrology / other topics |
| SGLT2i "survival benefit in COVID-19" | p68 | — | n/a | excluded: not supported by trial evidence (DARE-19 neutral) |
| Insulin "start after consultation with a senior physician" | p69 | — | n/a | excluded: local practice statement, not a medical fact |

New counts after patch: 748 original points + 31 points added in round 2 (MCQ stems, physiology, new conditions) = **779 checked**:
covered **768** · excluded **11** (2 wrong source statements, 3 typos/mislabels/obsolete, 1 unsupported claim, 1 local-practice line,
4 owned by other courses/topics) · partly 0 · missing 0.
