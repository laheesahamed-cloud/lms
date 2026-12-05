# Medicine B fix file — changes and clinical-check list

File: `~/Downloads/medicine-update-b.sql` (1011 KB). Round 2 (2026-11-25) took coverage of the source to 100%: every
source point is now covered or excluded with a reason (typo, garbled, wrong, owned by another topic) — see `medicine-b.md` §6.
 Built 2026-11-24 from local `lms_db` (course 10, topics 19 Rheumatology,
20 Haematology, 73 Dermatology, 74 Endocrinology). Gap report: `docs/lesson-gaps/medicine-b.md`.
Kit (patches, findings, builder): side-session-notes/local_8884fd86…/med_b_fix/.

## What the file does
- **87 existing lessons edited**: +272 new cards, 40 exact-text fixes (all in Endocrinology; see below). No existing card removed.
- **17 new lessons** (title-guarded INSERTs, subtopic found by name, topic + course `lesson_count` adjusted):
  - Rheumatology: Raynaud's phenomenon; Adult-onset Still's disease; Viral (post-viral) arthritis; Lyme disease and Lyme arthritis
  - Haematology: Pyruvate kinase deficiency; Secondary and relative polycythaemia; Pancytopenia: approach; Thrombocytopenia: approach; Macrocytic anaemia: approach
  - Dermatology: Varicella (chickenpox) & herpes zoster (shingles); Cutaneous leishmaniasis; Rubella (German measles)
  - Endocrinology: Metabolic syndrome; Congenital adrenal hyperplasia; Autoimmune polyendocrine syndromes; Obesity; Porphyrias
  Each was checked first: no lesson for the condition existed anywhere in course 10.
- Every UPDATE is guarded by `MD5(note_data)` of the version it was built from, so a lesson edited live since is skipped.
- `raw_text` (search text) updated with the new card text. `content_version` raised once at the end if anything changed.
- No DELETE / DROP / TRUNCATE / ALTER. One transaction.
- **Tested** on scratch DB `medb_scratch` (fresh copy of lms_db): run 1 → 104 rows changed (87 edits + 17 new lessons); run 2 → 0. Topic counts 26/41/27/26 → 30/46/30/31; course 10 291 → 308. All JSON valid.
  A diff of every edited lesson confirmed the only changed existing strings are the fixes listed below.
- No student text says where a fact came from (scripted check).
- **Not imported live. Not run on lms_db. Nothing committed.**
- Built from lms_db as of 2026-11-24. If live lessons were edited since the last export, those lessons are skipped (MD5); the rest still apply.

## Fixes to existing text
- **#247 Cushing's syndrome** — the lesson was mostly filled with Conn's syndrome text (subtitle, summary, key points, cards 1, 4, 6, 7, 8).
  33 one-for-one replacements turn it into Cushing's content (causes, features, DST / late-night salivary cortisol / 24-h UFC, ACTH-based
  localisation, management). The Conn's facts already live in #1139 (the few missing ones were added there). **Please check this lesson as a whole.**
- **#241 Hyperthyroidism** — PTU in pregnancy was reversed ("switch to PTU after the first trimester"). Now: PTU in the 1st trimester,
  then carbimazole.
- **#246 Addison's** — card "1. Definition" (really a Cushing's-causes table) renamed "Contrast: causes of Cushing's syndrome".
- **#248** "phenoxbenzamine" → phenoxybenzamine. **#1140** "~~85%" (rendered as strikethrough) → "~85%". **#258** two unbalanced `**`/`==`.
  **#252** stray "→ ." line.

## Left for the owner (cannot be done add-only)
- **#241** card "9. Investigations" is an empty table (no headers or rows). Remove it in the admin editor.
- **#246** still holds some Cushing's-labelled content inside the Addison's lesson; worth a manual tidy.

## Changes per lesson
### Rheumatology (19)

- **#224 Approach to arthritis: inflammatory vs mechanical** — +2 cards: Causes — monoarthritis vs inflammatory polyarthritis; Clinical features — where joint pain comes from
- **#225 Rheumatoid arthritis (RA)** — +10 cards: Classification — small vs large joints (ACR/EULAR 2010); Pathophysiology — rheumatoid factor; Clinical features — onset patterns and less common sites; Clinical features — more extra-articular points; Investigations — extra points; Management — DMARD side effects; Management — symptom relief and other biologics; Clinical features — onset and hand signs; Clinical features — heart, pleura and Raynaud's; Management — leflunomide as first line
- **#226 Axial spondyloarthritis (ankylosing spondylitis)** — +3 cards: Clinical features — extra points; Clinical features — posture and peripheral disease; Differential diagnosis — simple mechanical low back pain
- **#227 Gout & hyperuricaemia** — +8 cards: Pathophysiology — urate metabolism; Causes — other causes and associations; Clinical features — extra points; Investigations — synovial fluid and X-ray; Management — side effects and older advice; Pathophysiology — renal handling of urate; Investigations — serum urate level; Management — NSAID choice and ULT extra points
- **#228 CPPD disease (pseudogout)** — +3 cards: Causes — more associations; Management — joint aspiration; Pathophysiology — where crystals deposit
- **#229 Osteoarthritis (OA)** — +6 cards: Causes — more risk factors; Clinical features — signs and patterns; Investigations — blood tests, fluid and other imaging; Management — physical measures and surgery indications; Clinical features — inflammatory flares; Management — NSAID risks
- **#230 Osteoporosis** — +6 cards: Causes — more risk factors and drugs; Investigations — who needs DXA and baseline tests; Management — bisphosphonate tips and other drugs; Causes — how risk factors act; Clinical features — height loss; Management — etidronate
- **#231 Osteomalacia & rickets** — +4 cards: Causes — less common causes; Clinical features — pain pattern; Management — active vitamin D; Management — vitamin D doses
- **#232 Paget's disease of bone** — +4 cards: Investigations — isotope bone scan; Management — indications and other bisphosphonates; Clinical features — distribution; Management — monitoring response
- **#233 Systemic lupus erythematosus (SLE)** — +6 cards: Classification — older SLE criteria; Causes — triggers and genetics; Clinical features — more organ features; Investigations — extra points; Management — general measures and pregnancy; Investigations — other findings
- **#235 Systemic sclerosis (scleroderma)** — +3 cards: Clinical features — onset and antibodies; Management — ILD extra point; Management — joints and skin
- **#236 Idiopathic inflammatory myopathies** — +3 cards: Clinical features — extra points; Management — skin disease; Differential diagnosis — steroid myopathy vs myositis relapse
- **#237 Sjögren's syndrome** — +4 cards: Clinical features — more features; Investigations — antibody frequencies; Management — steroids; Causes — genetics
- **#238 Antiphospholipid syndrome (APS)** — +3 cards: Classification — older (Sydney 2006) criteria; Investigations — clues on routine tests; Management — vascular risk
- **#1075 Psoriatic arthritis (PsA)** — +2 cards: Clinical features — extra points; Management — extra points
- **#1076 Reactive arthritis** — +3 cards: Clinical features — extra points; Management — extra points; Definitions — sex ratio
- **#1077 Enteropathic arthritis** — +3 cards: Clinical features — extra points; Management — joint injection; Clinical features — timing with bowel disease
- **#239 Mixed connective tissue disease (MCTD)** — +2 cards: Clinical features — extra points; Management — treatment intensity
- **#1078 Septic arthritis** — +1 cards: Investigations — synovial fluid pattern
- **NEW: Raynaud's phenomenon [Connective tissue disease]** — +7 cards: Definitions & epidemiology; Pathophysiology — triphasic colour change; Causes — secondary Raynaud's; Clinical features — primary vs secondary; Investigations — looking for a cause; Management — Raynaud's; Complications & prognosis
- **NEW: Adult-onset Still's disease [Inflammatory arthritis]** — +7 cards: Definitions & epidemiology; Pathophysiology — innate immune activation; Clinical features — adult-onset Still's; Investigations — Still's disease; Investigations — Yamaguchi criteria (≥5 features, ≥2 major); Management — Still's disease; Complications & prognosis
- **NEW: Viral (post-viral) arthritis [Inflammatory arthritis]** — +7 cards: Definitions & epidemiology; Causes — viral arthritis; Pathophysiology — viral arthritis; Clinical features — viral arthritis; Investigations — viral arthritis; Management — viral arthritis; Complications & prognosis
- **NEW: Lyme disease and Lyme arthritis [Inflammatory arthritis]** — +6 cards: Definitions & epidemiology; Pathophysiology — stages; Clinical features — Lyme disease; Investigations — Lyme disease; Management — Lyme disease; Complications & prognosis

### Haematology (20)

- **#319 Approach to anaemia** — +2 cards: Causes — other normocytic causes; Investigations — iron studies in microcytic anaemias
- **#320 Iron deficiency anaemia (IDA)** — +5 cards: Causes — other causes of iron deficiency; Pathophysiology — iron absorption; Clinical features — children; Investigations — red-cell indices and marrow; Management — oral iron problems and IV iron
- **#996 Anaemia of chronic disease** — +4 cards: Pathophysiology — red-cell survival; Investigations — marrow and hepcidin; Management — EPO; Causes — other inflammatory causes
- **#321 Sideroblastic anaemia** — +3 cards: Causes — other acquired causes; Investigations — MCV and iron studies; Management — folic acid
- **#1000 Beta-thalassaemia** — +3 cards: Definitions — normal and abnormal haemoglobins; Clinical features — intermedia and early major; Management — vitamin C and splenectomy
- **#1004 Hereditary spherocytosis** — +1 cards: Clinical features — other features
- **#999 Haemolytic anaemias: overview** — +4 cards: Causes — mechanical (red-cell fragmentation) haemolysis; Causes — hereditary elliptocytosis; Causes — extravascular haemolysis; Investigations — intravascular haemolysis
- **#1003 Glucose-6-phosphate dehydrogenase (G6PD) deficiency** — +2 cards: Clinical features — other points; Management — splenectomy
- **#1002 Sickle cell disease** — +3 cards: Clinical features — onset and baseline; Management — transfusion indications; Clinical features — neurological
- **#997 Vitamin B12 deficiency (pernicious anaemia)** — +5 cards: Pathophysiology — B12 and folate side by side; Causes — other causes of B12 deficiency; Clinical features — skin and bone; Investigations — antibodies; Management — expected response
- **#998 Folate deficiency** — +1 cards: Causes — other causes of folate deficiency
- **#1008 Aplastic anaemia** — +1 cards: Causes — other drugs, chemicals and infections
- **#1012 Approach to the bleeding patient** — +3 cards: Investigations — screening test patterns; Investigations — what bleeding time and TT measure; Coagulopathy of liver disease — other points
- **#1013 Immune thrombocytopenia (ITP)** — +3 cards: Clinical features — children and adults; Investigations — marrow and antibodies; Management — children and other drugs
- **#1014 Thrombotic thrombocytopenic purpura (TTP)** — +2 cards: Causes — other triggers; Management — older option
- **#1016 Haemophilia A and B** — +7 cards: Causes — X-linked inheritance; Management — factor levels and practical points; Investigations — carrier and antenatal diagnosis; Pathophysiology — normal factor VIII; Management — inhibitors and products; Complications — death; Investigations — older antenatal test
- **#1017 von Willebrand disease (VWD)** — +2 cards: Causes — genetics; Investigations — other tests
- **#1019 Disseminated intravascular coagulation (DIC)** — +4 cards: Causes — other triggers; Investigations — thrombin time; Management — avoid antifibrinolytics; Management — circulation
- **#1020 Thrombophilia** — +1 cards: Causes — other points
- **#1022 Anticoagulant drugs & reversal** — +1 cards: Warfarin interactions — when a drug is stopped
- **#1023 Polycythaemia vera (PV)** — +3 cards: Clinical features — other features; Investigations — WHO diagnostic criteria (2016, kept in 2022); Management — platelet aim and older options
- **#1025 Primary myelofibrosis (PMF)** — +3 cards: Investigations — other findings; Management — hydroxycarbamide; Differential diagnosis — other massive spleens
- **#1027 Acute myeloid leukaemia (AML)** — +3 cards: Definitions — acute and chronic leukaemia; Definitions — ages; Management — maintenance
- **#1028 Acute lymphoblastic leukaemia (ALL)** — +2 cards: Management — treatment stages and length; Prognosis — favourable factors
- **#1029 Chronic myeloid leukaemia (CML)** — +4 cards: Clinical features — blast transformation; Investigations — other findings; Management — other drugs; Definitions — age
- **#1030 Chronic lymphocytic leukaemia (CLL)** — +1 cards: Management — further indications and older treatment
- **#1031 Hodgkin lymphoma** — +3 cards: Prognosis — B symptoms and subtype; Definitions — age peaks; Management — older approach
- **#1033 Multiple myeloma** — +8 cards: Clinical features — other features; Investigations — CRAB thresholds (IMWG); Investigations — other blood findings; Management — other measures; Pathophysiology — cytokines and genetics; Clinical features — eyes; Investigations — more blood findings; Complications & prognosis — older figures
- **#1005 Warm autoimmune haemolytic anaemia** — +1 cards: Management — other immunosuppressants
- **#1006 Cold agglutinin disease (cold AIHA)** — +2 cards: Pathophysiology — temperature and film; Clinical features — Raynaud's
- **#1007 Paroxysmal nocturnal haemoglobinuria (PNH)** — +3 cards: Clinical features — precipitants and urine; Management — marrow failure; Investigations — marrow
- **NEW: Pyruvate kinase deficiency [Haemolytic anaemias]** — +7 cards: Definitions & epidemiology; Pathophysiology; Clinical features — presentation; Differential diagnosis; Investigations — confirming the diagnosis; Management — supportive and specific; Complications & prognosis
- **NEW: Secondary and relative polycythaemia [Myeloproliferative & myelodysplastic neoplasms]** — +7 cards: Definitions & epidemiology; Causes; Pathophysiology; Clinical features — and clues to the cause; Differential diagnosis — PV and secondary polycythaemia; Investigations — finding the cause; Management — treat the cause
- **NEW: Pancytopenia: approach [Bone marrow failure & emergencies]** — +6 cards: Definitions & epidemiology; Causes; Clinical features — and clues to the cause; 🚩 Red flags; Investigations — stepwise; Management — principles
- **NEW: Thrombocytopenia: approach [Bleeding disorders]** — +8 cards: Definitions & epidemiology; Causes; Clinical features — platelet count and bleeding tendency; Clinical features — bleeding pattern; 🚩 Red flags; Differential diagnosis — purpura with a normal platelet count; Investigations — stepwise; Management — principles
- **NEW: Macrocytic anaemia: approach [Anaemia]** — +7 cards: Definitions & epidemiology; Causes; Pathophysiology; Investigations — what the film shows; Investigations — stepwise; 🚩 Red flags; Management — principles
- **#1018 Vitamin K deficiency & warfarin reversal** — +1 cards: Investigations — normal tests
- **#1032 Non-Hodgkin lymphoma (NHL)** — +1 cards: Clinical features — compared with Hodgkin

### Dermatology (73)

- **#269 Definition & epidemiology** — +3 cards: Complications — other associations; Clinical features — onset types; Causes — other triggers
- **#271 Clinical types & signs** — +1 cards: Clinical features — variant extra points
- **#274 Management ladder** — +2 cards: Management — patient advice and when to step up; Management — other systemic agent
- **#275 Microbiology & transmission** — +1 cards: Definitions — organism extra points
- **#276 Ridley–Jopling spectrum** — +3 cards: Ridley–Jopling class, WHO group and reactions; Clinical features — tuberculoid and lepromatous extra points; Investigations — extra points
- **#277 Diagnosis & WHO multidrug therapy** — +1 cards: Management — older regimens and resistance
- **#278 Type 1 & type 2 reactions** — +1 cards: Clinical features — reaction extra points
- **#1126 Erythema multiforme** — +1 cards: Causes — drug examples
- **#272 Psoriatic arthritis (PsA)** — +1 cards: Clinical features — DIP joint involvement
- **#282 Cutaneous signs of systemic disease** — +3 cards: Clinical features — infections that present with a rash; Causes — vectors of fever-and-rash infections; Causes — skin ulcers in systemic disease
- **NEW: Varicella (chickenpox) & herpes zoster (shingles) [Skin infections & infestations]** — +7 cards: Definitions & epidemiology; Pathophysiology; Clinical features — chickenpox; Clinical features — herpes zoster; Investigations — VZV; Management — VZV; Complications — VZV
- **NEW: Cutaneous leishmaniasis [Skin infections & infestations]** — +7 cards: Definitions & epidemiology; Pathophysiology; Clinical features — cutaneous leishmaniasis; Differential diagnosis — chronic skin nodule or ulcer; Investigations — cutaneous leishmaniasis; Management — cutaneous leishmaniasis; Complications — leishmaniasis
- **NEW: Rubella (German measles) [Skin infections & infestations]** — +6 cards: Definitions & epidemiology; Clinical features — rubella; Differential diagnosis — fever with rash; Investigations — rubella; Management — rubella; Complications — rubella

### Endocrinology (74)

- **#241 Hyperthyroidism (Graves' disease & toxic nodular goitre)** — +6 cards: Physiology — thyroid hormone transport; Causes — less common causes of thyrotoxicosis; Clinical features — further points; Investigations — testing strategy and monitoring; Management — using each treatment; Management — choosing a treatment · 1 text fixes
- **#242 Thyroid storm (thyrotoxic crisis)** — +1 cards: Management — additional measures
- **#243 Hypothyroidism & subclinical hypothyroidism** — +6 cards: Clinical features — further features; Raised TSH with normal free T4 — other reasons to treat; Management — myxoedema coma step by step; Causes — further causes and associations; Investigations — sick euthyroid (non-thyroidal illness); Management — levothyroxine dose points
- **#244 Goitre & thyroid nodules** — +1 cards: Investigations — goitre work-up
- **#245 Thyroid cancer** — +2 cards: Types — further points; Complications — stridor after thyroidectomy
- **#1138 Thyroiditis** — +2 cards: Causes — Hashimoto's course and amiodarone; Management — further points
- **#246 Addison's disease (primary adrenal insufficiency)** — +5 cards: Clinical features — further features (Addison's); Associations — autoimmune polyendocrine syndromes; Investigations — reading the tests; Management — long-term care and after a crisis; Management — fludrocortisone range · 1 text fixes
- **#247 Cushing's syndrome** — +4 cards: Clinical features — other features; Management — further options; Complications — Nelson's syndrome; Investigations — older dynamic test details · 33 text fixes
- **#1139 Primary hyperaldosteronism (Conn's syndrome)** — +6 cards: Clinical features — further points; Investigations — preparing for the aldosterone : renin ratio; Management — mineralocorticoid antagonist cautions; Causes — endocrine causes of secondary hypertension; Causes — when to suspect a secondary cause; Causes — sex distribution
- **#248 Phaeochromocytoma** — +4 cards: Definitions — sites; Clinical features — further features; Investigations — supporting and older tests; Management — when surgery is not possible · 1 text fixes
- **#249 Prolactinoma** — +3 cards: Causes — other causes of raised prolactin; Management — aims and further options; Investigations — prolactin levels and tumour size
- **#250 Acromegaly** — +3 cards: Clinical features — further features; Management — who to treat; Management — before surgery
- **#251 Hypopituitarism** — +3 cards: Clinical features — further features; Physiology — hypothalamic and pituitary hormones; Definitions — reproductive terms
- **#252 Syndrome of inappropriate ADH secretion (SIADH)** — +4 cards: Causes — further causes; Clinical features — sodium level and symptoms; Diagnostic criteria — also required; Management — how demeclocycline works · 1 text fixes
- **#253 Diabetes insipidus (AVP deficiency / resistance)** — +2 cards: Causes — further causes; Clinical features — severity
- **#254 Hypercalcaemia** — +4 cards: Causes — further causes; Clinical features — further features; Investigations — reading the results; Physiology — calcium control
- **#1140 Primary hyperparathyroidism** — +1 cards: Management — general measures · 1 text fixes
- **#255 Hypocalcaemia & hypoparathyroidism** — +2 cards: Clinical features — further features; Investigations — further tests
- **#256 Diagnosis & classification of diabetes** — +4 cards: Diagnostic criteria — test details; Comparison — type 1 vs type 2: further points; Causes — further secondary causes; Physiology — insulin and incretins
- **#257 Glucose-lowering management (ADA 2026)** — +10 cards: Management — intensifying treatment in type 2; Management — starting insulin in type 2; Insulin preparations; Management — insulin practical points; Other oral glucose-lowering drugs; Management — sulfonylureas and other drug points; Management — monitoring and targets; Management — choosing an add-on by priority; Management — further drug cautions; Management — facts often tested
- **#258 Chronic complications of diabetes** — +5 cards: Complications — neuropathy patterns and other problems; Management — painful and autonomic neuropathy; Management — retinopathy by stage; Complications — falls and foot-ulcer risks; Complications — nephropathy and other tested facts · 2 text fixes
- **#259 Diabetic ketoacidosis (DKA)** — +3 cards: Diagnostic criteria — other definitions; Management — further practical points; Management — later fluid choice
- **#1141 Hyperosmolar hyperglycaemic state (HHS)** — +1 cards: Diagnostic criteria — full set
- **#1142 Hypoglycaemia** — +3 cards: Investigations — insulin and C-peptide pattern; Causes — endocrine and organ causes; Clinical features — tested signs
- **#1143 Multiple endocrine neoplasia (MEN) syndromes** — +2 cards: MEN 1 — tumour frequency and presentation; MEN 2 — tumour frequency
- **NEW: Metabolic syndrome [Lipids & endocrine syndromes]** — +7 cards: Definitions & epidemiology; Diagnostic criteria (any 3 of 5); Pathophysiology; Associations — linked conditions; Investigations — assessment; Management — lifestyle first; Complications & prognosis
- **NEW: Congenital adrenal hyperplasia [Adrenal disease]** — +7 cards: Definitions & epidemiology; Pathophysiology; Types; Clinical features — by age; Investigations — diagnosis; Management — steroid replacement; Complications & prognosis
- **NEW: Autoimmune polyendocrine syndromes [Lipids & endocrine syndromes]** — +7 cards: Definitions & epidemiology; Types of APS; Pathophysiology; Clinical features — what to look for; Investigations — screening; Management — principles; Complications & prognosis
- **NEW: Obesity [Lipids & endocrine syndromes]** — +5 cards: Definitions & epidemiology; Causes & risk factors; Investigations — assessment; Management — stepwise; Complications & prognosis
- **NEW: Porphyrias [Lipids & endocrine syndromes]** — +7 cards: Definitions & epidemiology; Causes — attack triggers; Clinical features — acute attack; Investigations — diagnosis; Management — acute attack; Management — porphyria cutanea tarda; Complications & prognosis


## Lines that need a clinical check
Every new card was reviewed by a separate medical-reviewer pass (round 1: 3 must-fix + 32 should-fix; round 2: 2 must-fix + 6 should-fix,
e.g. pancytopenia + massive spleen = hairy cell leukaemia not CML, GLP-1 RA alongside SGLT2i in CKD, Lyme carditis oral doxycycline unless severe).
All are applied.
Still worth a human look:

**Calls made against the source (current guidance kept first, older value labelled):**
- Derm #269: source lists "hypokalaemia" as a psoriasis trigger; written as **hypocalcaemia** (classic trigger of pustular psoriasis).
- Derm #274: source "<30% BSA topical / >30% systemic" kept only as "older rule (some texts)" after NICE CG153 criteria.
- Derm #277: source 2-drug paucibacillary MDT and single-lesion ROM given as "older guidance" after WHO 2018 3-drug MDT.
- Derm #272: source "usually DIP" for PsA not copied (asymmetric oligoarthritis commonest).
- Rheum #227: gout — urate-lowering timing now "NICE: 2–4 weeks after a flare settles (sooner if frequent)"; the lesson's own
  "can start during a flare" line stays.
- Rheum #235: source "renal crisis = commonest cause of death" and "anti-RNA polymerase → lung fibrosis" not copied.
- Rheum #230: DXA indications labelled older UK practice; strontium shown as withdrawn (2017); HRT per NICE NG23.
- Rheum #232: Paget's treatment indications — bone pain / hypercalcaemia / pre-surgery first; "extensive or at-risk sites" as "some texts".
- Rheum #233 / #238: ACR 1997, SLICC 2012 and Sydney APS criteria added as older criteria after the current ones.
- Haem #320: iron response — BSH ~20 g/L in 3–4 weeks kept; "older texts: ~10 g/L per week".
- Haem #997: macrocytosis MCV >100 fL kept; "some texts >96 fL".
- Haem #1033: myeloma hypercalcaemia IMWG >2.75 mmol/L (source 2.65).
- Haem #1030: FCR shown as an older CLL first-line option.
- Haem #1017: source says joint bleeds rare in type 3 VWD; lesson (haemarthroses like haemophilia) kept.
- Endo #259: DKA criteria — UK JBDS (bicarbonate <15), 2024 international consensus (<18) and the source values shown in one card.
- Endo #257: ADA "HbA1c ≥9% → dual therapy" and source HbA1c 6–8-week window labelled older; GLP-1 RA preferred before insulin.
- Endo #1140: "avoid calcium / vitamin D in PHPT" labelled older (now: normal calcium intake, keep vitamin D replete).
- Endo #1143 MEN 1 frequencies: parathyroid ~95%, pancreas ~40–70%, pituitary ~30–40% (source MEN 2A figures not copied).
- Endo: source levothyroxine 1–1.5 µg/kg not copied (lesson 1.6 µg/kg kept); "Lente" insulin not copied.

**Own-knowledge lines (not in the source) — check wording and numbers:**
- Haemophilia #1016 factor targets: 40–60 IU/dL joint/muscle, 80–100 IU/dL life-threatening (WFH 2020).
- Insulin table #257 (onset / peak / duration figures); basal start 10 units or 0.1–0.2 units/kg.
- Cushing's #247: overnight 1 mg DST cut-off 9 am cortisol >50 nmol/L; MRI + IPSS for ACTH-dependent disease.
- Phaeochromocytoma #248: 80–85% adrenal / 15–20% paraganglioma; mainly noradrenaline.
- HHS #1141: 2024 consensus glucose ≥33.3 mmol/L and effective osmolality >300 beside UK JBDS ≥30 / ≥320.
- Pyruvate kinase deficiency card (#999): mechanism, enzyme assay, mitapivat.
- Metabolic syndrome lesson: South Asian waist cut-offs, glucose ≥5.6 mmol/L, pathophysiology and complications.
- Psoriasis #269: type I peak 16–22 y with HLA-C*06:02; type II peak 55–60 y.
- Rheum #225 DMARD table (pregnancy compatibility, leflunomide washout); #233 SLE in pregnancy (continue HCQ, stop MMF/MTX/cyclophosphamide, low-dose aspirin).
- **The 17 new lessons are written from standard textbook knowledge** (the source only names these conditions or gives a line or two).
  Check especially: Still's (Yamaguchi criteria), Lyme treatment, CAH (17-OHP, steroid replacement), porphyrias (haem arginate, triggers),
  obesity (Asian BMI 23/25, bariatric criteria), APS, thrombocytopenia transfusion thresholds 10/50/100, PK deficiency (mitapivat),
  cutaneous leishmaniasis in Sri Lanka (L. donovani, intralesional sodium stibogluconate / cryotherapy).
- Round-2 source values corrected rather than copied: ReA sex ratio, AS loss (not retention) of lordosis, urate ~90% reabsorbed,
  ABPI >1.3 falsely high (source >1.1), levothyroxine start low ≥65 y, SGLT2i-in-COVID claim left out.
