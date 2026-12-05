# O&G lesson gap fixes: change list

SQL file: `~/Downloads/obgyn-gaps-update.sql` (built 2026-11-25, rounds 1–3). It is not imported anywhere yet.
It was tested on a scratch copy of the database: 102 lessons changed on the first run and 0 on the second. Every lesson's JSON is valid. No lesson mentions a lecture, a source, a case book, a university or the lecturer.

Sources used:
- The 40 lecture PDFs (rounds 1–2, plus their leftovers in round 3).
- The Sri Lankan Final MBBS case books in `~/Desktop/case reso/gyn and obs/` (round 3). Doses are only those these books teach, checked against standard practice.

- Only UPDATE statements; nothing is deleted. Each lesson update runs only if the lesson is unchanged since this build (MD5 check).
- `content_version` is raised once.
- Back up `lessons` before importing.

## Also done

- Removed every source wording from the lesson text and its search text.
- L174: terbutaline 2.5 mg corrected to **0.25 mg (250 µg)**.
- L511: ACE inhibitors may be used when breastfeeding.
- Round 3 safety edits by the coordinator:
  - pre-eclampsia oliguria: no repeated fluid boluses; fluids about 80 mL/h
  - puerperal sepsis: severe sepsis needs broader cover per the sepsis protocol
  - endometriosis: neutral wording in place of "unmarried"

## Lines written from general knowledge (please give these a clinical check)

- L41 Physiological changes in pregnancy (round 1): FRC = ERV + RV; HbF higher O2 affinity; PaO2 rise explained by lower PaCO2 (standard physiology)
- L41 Physiological changes in pregnancy (round 1): p14 reads "rises to about 400 ml/min"; written as a rise of ~400 mL/min (renal flow is far above 400 mL/min in absolute terms)
- L128 Pre-eclampsia (round 1): raw prints the bilirubin unit as "IU/l"; written as µmol/L (the correct unit for bilirubin)
- L132 Cardiac disease in pregnancy (round 1): bicuspid aortic valve as the main cause of aortic stenosis in young women
- L511 Peripartum cardiomyopathy (PPCM) (round 1): context for when termination is offered (a pregnancy in a woman with PPCM / residual LV dysfunction)
- L130 Diabetes in pregnancy (round 1): normal 2 h value written as <7.8 (140) and IFG upper limit as 6.9 / 125, IGT upper as 11.0 / 199
- L130 Diabetes in pregnancy (round 1): (standard WHO 1999 values; the note prints normal 2 h as "<7.1 (126)", which is a typo)
- L134 Anaemia in pregnancy (round 1): "B12 deficiency is rare" and "MCV rises normally" (standard fact; the note gives a 4 fL rise on p2)
- L43 Antenatal care & the booking visit (round 1): EPDS expanded as Edinburgh Postnatal Depression Scale; KCC = kick count chart (raw p13)
- L43 Antenatal care & the booking visit (round 1): "(protein coagulates on heating)" explains the coagulation test
- L164 Fetal growth restriction (FGR) (round 1): "(transverse / oblique)" examples of non-longitudinal lie
- L164 Fetal growth restriction (FGR) (round 1): "where the law permits" added (termination is restricted in Sri Lanka)
- L164 Fetal growth restriction (FGR) (round 1): "(fetal origins of adult disease)" label; "disproportionate to fetal size" explains "Disproportion placenta"
- L529 Monochorionic twin complications (TTTS, TAPS, sFGR, TRAP) (round 1): example of selected cases (non-viable or very small twins)
- L529 Monochorionic twin complications (TTTS, TAPS, sFGR, TRAP) (round 1): 1.7 read as the donor:recipient reticulocyte ratio; these Hb values are measured after birth
- L176 Preterm labour (round 1): "not in routine use" for the newer tools
- L178 Prolonged labour (delay in the first & second stage) (round 1): Friedman time limits (>20 h nulliparous, >14 h multiparous) and the management lines are standard textbook facts
- L64 Primary amenorrhoea (round 1): Kallmann = GnRH deficiency with anosmia; ovotesticular DSD = ovarian + testicular tissue; resistant ovary = follicles present but unresponsive to FSH
- L64 Primary amenorrhoea (round 1): clitoral index = length x width of the glans clitoris
- L474 Hyperprolactinaemia & prolactinoma (round 1): acromegaly link = mixed GH- and prolactin-secreting adenoma
- L475 Premature ovarian insufficiency (POI) (round 1): ~5% figure applies to the age-45 cut-off (early menopause)
- L475 Premature ovarian insufficiency (POI) (round 1): ESHRE threshold FSH >25 IU/L
- L482 Endometrial polyps (round 1): range varies with the population studied
- L136 HPV, cervical screening & vaccination (round 1): reason (HPV changes in young women usually regress)
- L137 Cervical cancer (round 1): FIGO 2009 IB1 boundary written as <=4 cm; nodes did not change stage in FIGO 2009
- L139 Ovarian cancer (round 1): evidence for fertility-drug risk is weak
- L491 Genital herpes (HSV) (round 1): 5-day duration of the alternative regimen (standard BASHH regimen)
- L500 Tubal factor subfertility (round 1): how balloon tuboplasty is done (transcervical catheter, balloon opens a proximal block)
- L154 Ovulatory disorders & ovulation induction (round 1): FAI = total testosterone ÷ SHBG × 100
- L155 Male subfertility (round 1): hormone profile line (high FSH/LH, low testosterone)
- L156 Unexplained subfertility (round 1): oil-based contrast flushing line
- L128 Pre-eclampsia (round 2): sudden or facial/generalised oedema should prompt BP and urine checks
- L173 Management of normal labour (round 2): "canal taken up" wording for full effacement is a standard definition
- L139 Ovarian cancer (round 2): interpretation line (B-rules only = benign; both or neither = inconclusive) is standard IOTA simple-rules use
- L157 Assisted reproductive technology (ART) (round 2): ZIFT expansion, what is transferred, tube requirement and laparoscopic route
- L61 Menstrual cycle physiology (round 3): BBT rise timing wording (rise follows ovulation as progesterone climbs) checked against standard physiology
- L468 Congenital adrenal hyperplasia (CAH) (round 3): "single urogenital sinus" wording (case book says "penile urethra"); standard CAH finding
- L68 Polycystic ovary syndrome (PCOS) (round 3): Rotterdam 2003 USS threshold (≥12 follicles 2–9 mm) — standard fact; the case book's "8 or more ≤10 mm" figure left out as outdated
- L116 Uterine fibroids (leiomyoma) (round 3): grouping of complications into intra-op / post-op / long-term follows the USJ answer; no new facts
- L116 Uterine fibroids (leiomyoma) (round 3): pseudo-Meigs' syndrome described as ascites ± pleural effusion with a non-ovarian pelvic tumour (standard)
- L70 Abnormal uterine bleeding (AUB) & heavy menstrual bleeding (HMB) (round 3): "fluid overload" = absorption of distension fluid (TURP-like syndrome) is standard
- L118 Endometriosis (round 3): DMPA interval every 12–13 weeks (notes give a wrong monthly interval); danazol barrier contraception reason (virilises a female fetus)
- L479 Dysmenorrhoea (round 3): primary dysmenorrhoea described as spasmodic cramps with the first days of flow (standard)
- L69 Menopause & hormone replacement therapy (HRT) (round 3): tibolone's oestrogenic/progestogenic/androgenic actions; postmenopausal ovarian stroma still makes androgens
- L124 Uterovaginal prolapse (pelvic organ prolapse, POP) (round 3): rectosigmoid wording, Manchester stump covering and promontory (standard anatomy); case book says "anterior longitudinal ligament of sacrum"
- L125 Urinary incontinence (round 3): "often 3 days" diary wording generalised from ward practice
- L126 Stress urinary incontinence (SUI) (round 3): MMK "largely replaced by Burch" and TVT polypropylene wording (standard knowledge)
- L136 HPV, cervical screening & vaccination (round 3): "some guidelines (e.g. ACOG) start at 21" wording; stop rule kept to standard practice
- L485 Cervical intraepithelial neoplasia (CIN) (round 3): "3–5%" acetic acid range for colposcopy (book says 3%; lesson uses 5% for VIA); cryotherapy discharge "a few weeks"
- L138 Endometrial cancer (round 3): "about 25% are premenopausal" is also standard textbook (Hacker)
- L139 Ovarian cancer (round 3): RMI risk bands (RCOG GTG 34: <25 <3%, 25–250 ~20%, >250 ~75%) — book gives <20 / >250
- L139 Ovarian cancer (round 3): carboplatin's main toxicity is myelosuppression (book wrongly says "no marrow toxicity")
- L492 Gonorrhoea (round 3): current UK alternatives (BASHH 2019) for cephalosporin allergy
- L154 Ovulatory disorders & ovulation induction (round 3): clomifene maximum 150 mg/day (UK standard; book says 150/200)
- L41 Physiological changes in pregnancy (round 3): correct facts behind physiology p40 ("vasopressin decreased, TSH no change"), which are
- L43 Antenatal care & the booking visit (round 3): low-lying placenta rescan at ~32 weeks (RCOG); the case book says 28 weeks, shown as an alternative
- L127 Hypertensive disorders of pregnancy: classification & BP measurement (round 3): Korotkoff phases (standard)
- L130 Diabetes in pregnancy (round 3): renal threshold for glucose falls in pregnancy (MCQ p9); fructosamine reflects ~2-3 weeks (MCQ p8)
- L130 Diabetes in pregnancy (round 3): correct facts behind the MCQ stems (DM p8-p9: background retinopathy, satisfactory HbA1c,
- L134 Anaemia in pregnancy (round 3): WHO severity grades; the case book's grades are shown as other quoted figures
- L132 Cardiac disease in pregnancy (round 3): "avoid oestrogen pills (thrombosis)" is standard UKMEC teaching, not from the case book
- L164 Fetal growth restriction (FGR) (round 3): correct answers behind the p7 SBA/MCQ stems (3.IUGRDr.Rajeeevan p7, p8)
- L165 Multiple pregnancy (round 3): "twin 2 within 30 minutes" is the commonly taught target; K gives 20–30 min
- L199 Breech presentation (round 3): sacro-anterior naming and fasting wording
- L540 Face presentation (round 3): manual rotation of a mento-posterior face is not current practice, so it is left out
- L174 Induction of labour (round 3): hyperstimulation definition (>5 contractions in 10 min, or a contraction >2 min); the case-book figures were wrong
- L173 Management of normal labour (round 3): ergometrine is avoided in hypertension/pre-eclampsia (standard)
- L202 Caesarean section (round 3): "4 h semi-solids" left out as non-standard; the clear-fluid figure is the usual 2 h
- L538 Uterine rupture (round 3): Couvelaire uterus listed as a cause in K is doubtful and left out
- L192 Normal puerperium & postnatal care (round 3): CHDR = Child Health Development Record (Sri Lankan record); PHM = public health midwife

## Per lesson

### L41 Physiological changes in pregnancy
- new card: Physiology — blood volume, red cells and fluid extras (round 1)
- new card: Physiology — respiratory volumes and capacities (round 1)
- new card: Physiology — blood gases and O₂ dissociation curves (round 1)
- new card: Physiology — renal extras (round 1)
- new card: Physiology — GI direction of change (round 2)
- new card: Physiology — measuring renal function in pregnancy (round 3)
- new card: Physiology — posterior pituitary and TSH points (round 3)
- corrected to: → **Diastolic murmurs** (an occasional soft diastolic ==flow murmur== occurs, but any diastolic murmur needs ==cardiac assessment==) (round 1)
- corrected to: → **Diastolic murmurs** (only rarely a benign ==flow murmur==; always needs ==cardiac assessment== with echo) (round 1)
- corrected to: → **Diastolic murmur** (treat as ==pathological== until echo excludes disease, unlike common systolic flow murmurs) (round 1)

### L43 Antenatal care & the booking visit
- new card: Sri Lankan maternal care model — contacts (round 1)
- new card: Sri Lankan model — risk split, delivery and after (round 1)
- new card: Investigations — bedside tests and local cut-offs (round 1)
- new card: Expected weight gain by pre-pregnancy BMI (round 1)
- new card: Health education & lifestyle advice (round 1)
- new card: Management — routine clinic care in local practice (round 3)
- new card: Investigations — local booking tests and scan schedule (round 3)
- new card: Clinical features — history by trimester at a clinic visit (round 3)
- new card: Management — education before 36 weeks and the post-dates plan (round 3)

### L46 Miscarriage
- new card: Clinical features — history and examination clues in early bleeding (round 3)
- new card: Causes — extra exposures linked with miscarriage (round 3)
- new card: Investigations — extra tests and what they show (round 3)
- new card: Management — local missed miscarriage plan and 2nd-trimester loss (round 3)
- corrected to: → account for ==50–70%== of cases; commonest cause of ==sporadic first-trimester loss==; ==structural fetal anomalies== also cause loss (round 1)
- corrected to: → **Anti-D** (give if ==RhD-negative== and heavy/repeated bleeding, or after surgical intervention; some units give it to all RhD-negative women with bleeding) (round 1)
- corrected to: → no role for routine use in first episodes; evidence is weak in the early first trimester (round 1)

### L61 Menstrual cycle physiology
- new card: Ovulation — other quoted phase days and temperature timing (round 3)

### L64 Primary amenorrhoea
- new card: Causes — further central, ovarian and heterosexual causes (round 1)
- new card: Examination — signs to look for (round 1)
- new card: Investigations — further pointers (round 1)
- new card: Definitions — older thresholds and grouping by secondary sexual characteristics (round 3)
- new card: Definitions — what normal menstruation needs (round 3)
- new card: Clinical features — history points in a primary amenorrhoea case (round 3)
- new card: Clinical features — examination findings in a case (round 3)
- new card: Investigations — laparoscopy and bedside tests (round 3)
- new card: Management — treating the underlying condition (round 3)

### L67 Secondary amenorrhoea
- new card: Investigations — other baseline tests (round 1)
- new card: Clinical features — further history and examination points (round 3)
- new card: Causes — further points (round 3)
- new card: Investigations — cavity and tuberculosis tests (round 3)

### L68 Polycystic ovary syndrome (PCOS)
- new card: Investigations — older figures and extra tests (round 3)
- new card: Management — drugs and doses in practice (round 3)
- new card: Complications — long-term follow-up (round 3)

### L69 Menopause & hormone replacement therapy (HRT)
- new card: Management — tibolone, testosterone and surgical menopause (round 3)

### L70 Abnormal uterine bleeding (AUB) & heavy menstrual bleeding (HMB)
- new card: Clinical features — bleeding pattern clues (round 1)
- new card: Investigations — endometrial biopsy indications (round 1)
- new card: Management — medical options in more detail (round 1)
- new card: Management — endometrial ablation details (round 1)
- new card: Clinical features — HMB history checklist (round 3)
- new card: Clinical features — HMB examination (round 3)
- new card: Definitions — older terms still used (round 3)
- new card: Investigations — more tests and the Pipelle technique (round 3)
- new card: Management — practical regimens by situation (round 3)
- new card: Management — how the treatments work and their problems (round 3)
- corrected to: → 2nd-line non-hormonal — reduces loss by ~==50–58%==, taken during menses (round 1)
- corrected to: → **COCP** (2nd-line hormonal overall; a ==first-line choice== if contraception is also wanted) (round 1)

### L71 Recurrent miscarriage
- new card: Investigations — local screening panel (round 3)

### L72 Ectopic pregnancy
- new card: Management — methotrexate success and choice of tubal surgery (round 1)
- new card: Definitions — other quoted figures (round 3)
- new card: Clinical features — history and examination points (round 3)
- new card: Investigations — pitfalls and baseline bloods (round 3)
- new card: Management — methotrexate and expectant follow-up details (round 3)
- corrected to: suboptimal rise (<**63–66%** in **48** h, or a plateau) (round 1)
- corrected to: ~**1** in **5** needs further treatment (==persistent trophoblast==); no significant increase in future ectopic vs salpingectomy (round 1)
- corrected to: (± ==yolk sac==/==fetal pole==) (round 2)

### L73 Gestational trophoblastic disease (GTD)
- new card: Investigations — histology pitfalls and rare karyotypes (round 2)
- new card: Clinical features — history and examination points (round 3)
- new card: Investigations — local work-up before evacuation (round 3)
- new card: Complications — choriocarcinoma after a mole (round 3)
- corrected to: → **COCP and other methods** (safe ==after== hCG normalisation; newer evidence: any method except ==IUCD / LNG-IUS== may be used) (round 1)

### L116 Uterine fibroids (leiomyoma)
- new card: Management — further medical and surgical points (round 1)
- new card: Management — myomectomy: preparation, bleeding control and aftercare (round 3)
- new card: Clinical features — history and examination points (round 3)
- new card: Differential diagnosis — symmetrically enlarged uterus (round 3)
- new card: Pathophysiology — macroscopic appearance and parasitic fibroid (round 3)
- new card: Investigations — ultrasound details and fibroid mapping (round 3)
- new card: Management — hysterectomy: ovaries, preparation and complications (round 3)

### L117 Adenomyosis
- new card: Clinical features — dual pathology and examination points (round 3)

### L118 Endometriosis
- new card: Clinical features — umbilical endometriosis (round 1)
- new card: Management — choice and further options (round 1)
- new card: Management — surgery for severe disease (round 2)
- new card: Definitions — epidemiology (round 3)
- new card: Classification — histological subtypes (round 3)
- new card: Classification — ovarian and rectovaginal disease in detail (round 3)
- new card: Clinical features — history and examination points (round 3)
- new card: Pathophysiology — how endometriosis reduces fertility (round 3)
- new card: Differential diagnosis — by symptom (round 3)
- new card: Investigations — further points (round 3)
- new card: Management — medical regimens and side effects (round 3)
- new card: Management — surgical techniques and fertility treatment (round 3)

### L119 Benign ovarian cysts
- new card: Clinical features — presentations and pressure effects (round 3)
- new card: Clinical features — examining a pelvic mass (round 3)
- new card: Clinical features — benign or malignant on examination (round 3)
- new card: Investigations — other quoted RMI bands (round 3)

### L120 Ovarian torsion
- new card: Clinical features — character of the pain (round 3)

### L121 Chronic pelvic pain (CPP)
- new card: Causes — after hysterectomy or oophorectomy (round 3)

### L122 Bartholin's cyst & abscess
- new card: Pathophysiology — gland details (round 3)
- new card: Clinical features — history points (round 3)
- new card: Management — marsupialisation steps (round 3)

### L123 Lower urinary tract: anatomy & physiology of micturition
- new card: Physiology — pressure transmission and continence (round 3)

### L124 Uterovaginal prolapse (pelvic organ prolapse, POP)
- new card: Risk factors — support levels and extra risk factors (round 1)
- new card: Clinical features — history points in a prolapse case (round 3)
- new card: Risk factors — further points to ask in the history (round 3)
- new card: Examination — findings to look for in a prolapse case (round 3)
- new card: Classification — degrees using the ischial spines and vaginal wall parts (round 3)
- new card: Pathophysiology — uterine supports and how complications arise (round 3)
- new card: Differential diagnosis — chronic uterine inversion and other vulval lumps (round 3)
- new card: Management — pelvic floor exercises, ulcers and ring pessary technique (round 3)
- new card: Management — choosing the operation (round 3)
- new card: Management — operative steps examiners ask (round 3)
- new card: Management — care around vaginal hysterectomy and repair (round 3)
- new card: Complications — after vaginal hysterectomy and repair (round 3)
- corrected to: Vault prolapse follows about ==2% of hysterectomies for benign disease== and ==10%== of hysterectomies for prolapse; only ==0.5%== need further surgery. (round 1)

### L125 Urinary incontinence
- new card: Classification — urethral and extra-urethral causes (round 3)
- new card: Clinical features — history that separates the types (round 3)
- new card: Examination — incontinence case (round 3)
- new card: Investigations — pad test, flow rates and other tests (round 3)

### L126 Stress urinary incontinence (SUI)
- new card: Clinical features — grading and diagnostic criteria (round 3)
- new card: Management — older options and operations examiners ask (round 3)

### L127 Hypertensive disorders of pregnancy: classification & BP measurement
- new card: Epidemiology — split of hypertension types and deaths in Sri Lanka (round 1)
- new card: Clinical features — BP measurement points (round 3)
- new card: Clinical features — Korotkoff phases (round 3)

### L128 Pre-eclampsia
- new card: Prevention — before and in early pregnancy (round 1)
- new card: Pathophysiology — spiral artery remodelling (round 1)
- new card: Diagnostic criteria — proteinuria and liver cut-offs (round 1)
- new card: Management — MgSO₄ and hydralazine extra points (round 1)
- new card: Complications — maternal death in Sri Lanka (round 1)
- new card: Clinical features — oedema in pre-eclampsia (round 2)
- new card: Complications — organ by organ (round 3)
- new card: Clinical features — examination and signs of imminent eclampsia (round 3)
- new card: Investigations — daily ward monitoring (round 3)
- new card: Management — local antihypertensive regimens (round 3)
- new card: Management — hydration and oliguria (round 3)
- new card: Management — MgSO₄ indications and local preparation (round 3)
- new card: Management — timing of delivery in local practice (round 3)
- new card: Management — postpartum BP plan and breastfeeding (round 3)
- new card: Management — prevention extra points (round 3)
- new card: Pathophysiology — placental flow and vascular sensitivity (round 3)
- new card: Complications — other quoted postpartum figures (round 3)
- corrected to: ==placental ischaemia== (or from pre-existing maternal ==microvascular disease==). (round 1)

### L129 Overactive bladder (OAB) & urge incontinence
- new card: Risk factors — oestrogen deficiency (round 1)
- new card: Causes — further causes and history clues (round 3)
- new card: Management — options used in Sri Lanka (round 3)

### L130 Diabetes in pregnancy
- new card: Epidemiology — how common and why rising (round 1)
- new card: Screening — universal approach and best screening test (round 1)
- new card: Diagnosis — WHO glucose categories (non-pregnant) (round 1)
- new card: Management — drug choice, labour and delivery points (round 1)
- new card: Complications — labour, neonatal and later-life details (round 1)
- new card: Risk factors — weight gain in early adulthood (round 2)
- new card: Investigations — preparing for the glucose challenge test (round 2)
- new card: Complications — why the neonate has apnoea and fits (round 2)
- new card: Clinical features — history and examination points (round 3)
- new card: Investigations — other quoted cut-offs and early hyperglycaemia (round 3)
- new card: Management — blood sugar series and local targets (round 3)
- new card: Management — diet details (round 3)
- new card: Management — fetal surveillance and intrapartum targets (round 3)
- new card: Management — shoulder dystocia alert and after delivery (round 3)
- new card: Complications — congenital anomalies in pre-existing diabetes (round 3)
- new card: Complications — exam facts about control and counselling (round 3)
- corrected to: → **Delivery timing (common Sri Lankan practice)**: (round 1)
- corrected to: → Uncomplicated GDM: deliver around **38 weeks** (earlier → ==RDS==; later → ==IUD== risk rises) (round 1)

### L131 Urogenital & obstetric fistula
- new card: Investigations — three-swab test in detail (round 3)
- new card: Causes — other causes to ask about (round 3)

### L132 Cardiac disease in pregnancy
- new card: Classification — NYHA functional class (round 1)
- new card: Causes — rheumatic heart disease and mWHO I extras (round 1)
- new card: Causes — regurgitant lesions and aortic stenosis (round 1)
- new card: Causes — types of pulmonary hypertension (round 1)
- new card: Management — pulmonary hypertension extras (round 1)
- new card: Clinical features — mitral stenosis signs (round 1)
- new card: Management — mitral stenosis extras (round 1)
- new card: Management — labour care extra points (round 1)
- new card: Complications — extra maternal and fetal problems (round 1)
- new card: Classification — mWHO aortopathy and complex lesions (round 2)
- new card: Clinical features — history and examination points (round 3)
- new card: Classification — extra lesion and older figures (round 3)
- new card: Management — local plan for an uncomplicated patient (round 3)

### L134 Anaemia in pregnancy
- new card: Pathophysiology — iron absorption in pregnancy (round 1)
- new card: Definitions — statistical definition and megaloblastic anaemia (round 1)
- new card: Management — prophylactic iron: for and against (round 1)
- new card: Management — labour and folic acid duration (round 1)
- new card: Complications — long-term effects of fetal iron depletion (round 1)
- new card: Clinical features — history and examination points (round 3)
- new card: Investigations — extra tests and severity grades (round 3)
- new card: Management — local iron, B12 and follow-up points (round 3)
- new card: Physiology — iron handling (round 3)
- corrected to: ==Hb concentration== falls (most marked around **32–34 weeks** gestation) (round 1)
- corrected to: → **Incidence** (folate deficiency in ~**33%** of pregnancies; higher in ==twins== / closely spaced pregnancies) (round 1)
- corrected to: → **Bone marrow examination** (confirms ==megaloblastic change==; in practice often kept for uncertain cases) (round 1)

### L136 HPV, cervical screening & vaccination
- new card: Screening — who is not screened (round 1)
- new card: Investigations — taking a Pap smear (round 3)

### L137 Cervical cancer
- new card: Classification — older FIGO 2009 staging (round 1)
- new card: Management — stage IA1 with involved margins (round 1)
- new card: Prognosis — lymph-node positivity by stage (FIGO 2009) (round 1)
- new card: Epidemiology — other quoted figures and macroscopic types (round 3)
- new card: Clinical features — history and examination points (round 3)
- new card: Investigations — further tests and clinical staging (round 3)
- new card: Management — surgery vs radiotherapy, exenteration and palliation (round 3)

### L138 Endometrial cancer
- new card: Management — radiotherapy, chemotherapy and advanced disease (round 1)
- new card: Prognosis — 5-year survival by stage (round 1)
- new card: Spread and staging — key numbers (round 1)
- new card: Classification — FIGO grade and older FIGO 2009 staging (round 2)
- new card: Clinical features — PMB history and examination (round 3)
- new card: Causes — further risk factors (round 3)
- new card: Investigations — other thickness cut-offs and sampling methods (round 3)
- new card: Management — operative details and hormonal palliation (round 3)
- new card: Prognosis — other quoted survival figures (round 3)
- new card: Complications — care around hysterectomy (round 3)

### L139 Ovarian cancer
- new card: Risk factors — subfertility treatment (round 1)
- new card: Management — further surgical and chemotherapy points (round 1)
- new card: Investigations — IOTA B-rules (benign features) (round 2)
- new card: Clinical features — history points for an ovarian mass (round 3)
- new card: Clinical features — examining an ovarian mass (round 3)
- new card: Investigations — RMI risk bands and other tests (round 3)
- new card: Classification — older FIGO substages (round 3)
- new card: Risk factors — familial cancer and risk-reducing surgery (round 3)
- new card: Management — surgical details, preparation and drugs (round 3)
- new card: Prognosis — other quoted figures (round 3)
- new card: Differential diagnosis — physiological cysts and CA-125 rises (round 3)

### L150 Pelvic inflammatory disease (PID)
- new card: Investigations — further tests in PID (round 1)
- new card: Management — alternative outpatient regimen (round 1)
- new card: Clinical features — history and examination points (round 3)
- new card: Investigations — swabs before treatment (round 3)
- new card: Management — surgery by extent of disease (round 3)

### L153 Subfertility
- new card: Factors affecting fertility — additional points (round 1)
- new card: Clinical features — pelvic examination findings (round 1)
- new card: Investigations — further tests (round 1)
- new card: Investigations — semen analysis: older WHO 2010 limits (round 1)
- new card: Management — general advice for the couple (round 1)
- new card: Epidemiology — other quoted figures (round 3)
- new card: Clinical features — history from the couple (round 3)
- new card: Clinical features — examining the woman (round 3)
- new card: Investigations — basic tests, ovulation on scan and HSG (round 3)
- corrected to: after **2–7 days**' abstinence (some units use 2–5 days) (round 2)

### L154 Ovulatory disorders & ovulation induction
- new card: Causes — other ovarian causes (round 1)
- new card: Investigations — PCOS biochemical tests (round 1)
- new card: Management — more on clomifene, letrozole and metformin (round 1)
- new card: Management — laparoscopic ovarian drilling (round 1)
- new card: Management — pulsatile GnRH and FSH preparations (round 1)
- new card: Management — doses, follicle tracking and hCG trigger (round 3)
- corrected to: pregnancy ~**40–50%** (round 2)

### L155 Male subfertility
- new card: Definitions — older WHO 2010 cut-offs (round 1)
- new card: Epidemiology — where the cause lies in the couple (round 1)
- new card: Causes — further causes and genetics (round 1)
- new card: Causes — Klinefelter syndrome (47,XXY) features (round 1)
- new card: Causes — rarer associated factors (round 3)
- new card: Causes — Klinefelter syndrome: more features (round 3)
- new card: Management — by severity of semen abnormality (round 3)

### L156 Unexplained subfertility
- new card: Causes — further contributing factors (round 1)
- new card: Investigations — more on ovarian reserve (round 1)
- new card: Management — alternative approach: stimulated IUI by age (used in many units) (round 1)
- new card: Management — evidence behind the alternative approach (round 1)

### L157 Assisted reproductive technology (ART)
- new card: Management — older ART types: GIFT and ZIFT (round 2)
- new card: Management — more on IUI and IVF (round 3)

### L163 Termination of pregnancy (TOP)
- new card: Management — drugs used for termination (round 3)
- new card: Complications — suspected unsafe abortion (round 3)

### L164 Fetal growth restriction (FGR)
- new card: Differential diagnosis — fundus smaller than dates (round 1)
- new card: Investigations — further Doppler and ultrasound markers (round 1)
- new card: Management — obstetric decisions and delivery triggers (round 1)
- new card: Complications — infancy and adult life (Barker hypothesis) (round 1)
- new card: Management — measures tried in FGR (none proven) (round 3)
- new card: Clinical features — exam points in suspected FGR (round 3)

### L165 Multiple pregnancy
- new card: Zygosity — further points (round 1)
- new card: Timing of delivery — risk of going past term (round 1)
- new card: Complications — growth discordance in dichorionic twins (round 2)
- new card: Clinical features — history and examination in twin pregnancy (round 3)
- new card: Management — mode of delivery and second-twin details (round 3)
- corrected to: ==amnion== by day **8–9**, (round 1)
- corrected to: Days **8–12** (after ==amnion==, which forms ~day **8–9**) (round 1)
- corrected to: around **32 weeks** (**32–34**) via ==Caesarean section== (round 1)

### L166 Antenatal fetal surveillance & CTG
- new card: Clinical features — kick count chart and causes of reduced movements (round 3)
- corrected to: → **Accelerations** (≥ **2 accelerations** of ≥ **15 bpm** × ≥ **15 s** in **20 min**; some criteria accept **one** acceleration >**15 bpm** for ≥**15 s**) (round 1)

### L168 Antepartum haemorrhage (APH)
- new card: Investigations — work-up and plan in a stable APH (round 3)

### L169 Prolonged (post-term) pregnancy
- new card: Clinical features — post-maturity signs in the newborn (round 3)
- new card: Management — local practice near and after term (round 3)

### L171 Normal labour: mechanism & the three Ps
- new card: Diameters of the fetal skull — brow diameter name (round 1)
- new card: Cardinal movements — extra details (round 2)
- new card: The passage — bony pelvis, soft tissues and pelvic type frequency (round 2)
- new card: Diameters of the fetal skull — other quoted figures (round 3)

### L173 Management of normal labour
- new card: The partogram — chart details (round 1)
- new card: Clinical features — assessing the cervix on vaginal examination (round 2)
- new card: Management — aims of labour care (round 2)
- new card: Management — labour-ward routines and the fourth stage (round 3)
- corrected to: secondary arrest; see the Prolonged labour lesson (round 2)
- corrected to: depending on station/position, see the Prolonged labour lesson (round 2)

### L174 Induction of labour
- new card: Modified Bishop score — another chart (total 10) (round 3)
- new card: Management — IOL methods in local practice (round 3)
- corrected to: ==Terbutaline 0.25 mg SC== (round 1)
- corrected to: **SC terbutaline 0.25 mg (250 µg)** (round 1)
- corrected to: **subcutaneous terbutaline 0.25 mg (250 µg)** (round 1)
- corrected to: 🔎 Cut-off: a modified Bishop score of ==≥**7**== is favourable (ARM ± **oxytocin**); below **7**, ripen the cervix first. Score versions differ: this table totals **13**; some local charts score out of **12** or **10**. (round 1)
- corrected to: → Score **≥7**: generally ==favourable== (round 1)
- corrected to: → Score **<7**: (round 1)
- corrected to: ==Bishop ≥7==: Favourable cervix (round 1)
- corrected to: ==Bishop <7==: Unfavourable cervix (round 1)

### L175 Prelabour rupture of membranes (term PROM & PPROM)
- new card: Management — other PPROM measures and neonatal sepsis screen (round 1)
- new card: Management — ward monitoring in PPROM (round 3)

### L176 Preterm labour
- new card: Investigations — further prediction tools (round 1)
- new card: Prevention — extra pre-pregnancy advice (round 1)
- new card: Pathophysiology — pathways to preterm labour (round 2)

### L178 Prolonged labour (delay in the first & second stage)
- new card: Patterns of labour — prolonged latent phase (round 1)

### L180 Malpresentations & malpositions: overview
- new card: Clinical features — causes of a non-engaged head at term (round 3)
- new card: Definitions — compound presentation (round 3)

### L186 Red-cell alloimmunisation & rhesus disease
- new card: Causes — timing of sensitisation and transfusion (round 1)
- new card: Investigations — invasive testing and referral triggers (round 1)
- new card: Management — neonatal follow-up and IV immunoglobulin (round 1)
- new card: Pathophysiology — Rh antigens and why not every woman is sensitised (round 3)
- new card: Complications — kernicterus and maternal problems (round 3)
- new card: Investigations — history points and older tests (round 3)
- new card: Management — local practice for Rh-negative women (round 3)

### L192 Normal puerperium & postnatal care
- new card: Management — routine care before discharge in local practice (round 3)

### L193 Puerperal & maternal sepsis
- new card: Management — empirical antibiotics in local practice (round 3)

### L198 Operative vaginal delivery
- new card: Prerequisites — back-up plan, staff and facilities (round 1)
- new card: Indications — second-stage limits and maternal conditions in detail (round 2)
- new card: Instruments — parts of the obstetric forceps (round 2)
- corrected to: → **Regional block** (usual for ==mid-cavity== or ==rotational== delivery; a pudendal block may be appropriate, particularly for ==urgent delivery==) (round 1)

### L199 Breech presentation
- new card: Special circumstances — woman already in labour and twins (round 1)
- new card: Management — ECV premedication and operator (round 1)
- new card: Management — practical points on the ward and in the labour room (round 3)
- corrected to: → **Salbutamol** slow IV (==alternative tocolytic==). Betamimetics: CI in significant cardiac disease/hypertension. SE: palpitations, tachycardia, flushing, tremor, nausea (round 1)
- corrected to: → **GTN** IV or **Nifedipine** (==alternative tocolytics==) (round 1)

### L200 Vaginal birth after caesarean (VBAC)
- new card: Management — antenatal care schedule after one previous caesarean (round 1)
- new card: Management — antenatal decisions and extra points (round 1)
- new card: Clinical features — history and examination after a previous caesarean (round 3)
- new card: Management — signs of rupture to watch for in a trial of scar (round 3)

### L201 Episiotomy
- new card: Management — episiotomy care advice at discharge (round 3)
- corrected to: **Step-by-step Repair**: (round 2)

### L202 Caesarean section
- new card: Management — preparing a woman for caesarean (round 3)

### L465 Precocious puberty
- new card: Causes — ovarian tumours in peripheral precocious puberty (round 3)

### L467 Genital outflow obstruction (cryptomenorrhoea)
- new card: Clinical features — history and examination points (round 3)

### L468 Congenital adrenal hyperplasia (CAH)
- new card: Clinical features — genital examination in a girl (round 3)

### L469 Turner syndrome
- new card: Clinical features — more examination signs (round 3)

### L471 Mayer–Rokitansky–Küster–Hauser (MRKH) syndrome
- new card: Investigations — laparoscopy (round 1)
- new card: Management — fertility counselling (round 1)

### L472 Complete androgen insensitivity syndrome (CAIS)
- new card: Clinical features — case points (round 3)

### L473 Functional hypothalamic amenorrhoea
- new card: Causes — weight-loss threshold (round 1)

### L474 Hyperprolactinaemia & prolactinoma
- new card: Causes — other causes of high prolactin (round 1)
- new card: Clinical features — more points (round 1)
- new card: Management — response and surgery details (round 1)
- new card: Investigations — a mild prolactin rise (round 3)

### L475 Premature ovarian insufficiency (POI)
- new card: Causes and diagnosis — extra points (round 1)
- new card: Management — what HRT does for bone and lipids (round 1)
- new card: Causes — clues in the history and examination (round 3)
- corrected to: (some texts use before **45**, but the widely used NICE cut-off is <**40 years**) (round 1)
- corrected to: Before **40** (NICE) or **45** (some texts) (round 1)
- corrected to: → Incidence is ~**1%** by age **40** (up to ~**5%** if the cut-off is age **45**, i.e. early menopause). (round 1)

### L476 Asherman's syndrome
- new card: Investigations — HSG, TB and the challenge test (round 3)
- new card: Management — cervical stenosis (round 3)
- corrected to: → Foley/balloon left ~**10 days**, or an IUCD for ~**2–3 months**, to prevent ==re-adhesion== (round 1)

### L478 Postmenopausal bleeding (PMB)
- new card: Clinical features — history and examination points (round 3)
- new card: Differential diagnosis — rarer possibilities (round 3)
- new card: Investigations — other quoted thickness cut-offs (round 3)

### L479 Dysmenorrhoea
- new card: Clinical features — spasmodic or congestive pain (round 3)

### L480 Premenstrual syndrome (PMS) & premenstrual dysphoric disorder (PMDD)
- new card: Clinical features — PMS as a sign of ovulation (round 3)

### L482 Endometrial polyps
- new card: Definitions — how common (round 1)
- new card: Clinical features — polyp presenting as a lump (round 3)

### L484 Voiding dysfunction & urinary retention in women
- new card: Causes — overflow incontinence (extra causes and tests) (round 3)

### L485 Cervical intraepithelial neoplasia (CIN)
- new card: Management — extra colposcopy and follow-up points (round 1)
- new card: Investigations — acting on a smear report (round 3)
- new card: Investigations — colposcopy procedure (round 3)
- new card: Management — excisional vs ablative treatment of CIN (round 3)

### L490 Germ-cell & sex-cord stromal ovarian tumours
- new card: Prognosis — granulosa vs theca cell tumours (round 3)

### L491 Genital herpes (HSV)
- new card: Investigations — other HSV tests (round 1)
- new card: Management — alternative aciclovir regimen (round 1)

### L492 Gonorrhoea
- new card: Clinical features — rectal and urethral symptoms (round 1)
- new card: Management — cephalosporin allergy (round 3)

### L493 Genital chlamydia
- new card: Management — options in pregnancy (round 1)

### L497 Trichomoniasis
- new card: Clinical features — other symptoms (round 1)

### L500 Tubal factor subfertility
- new card: Causes — other acquired tubal causes (round 1)
- new card: Classification — stages of hydrosalpinx / distal tubal damage (round 1)
- new card: Investigations — laparoscopy and dye result (round 1)
- new card: Management — more on tubal surgery (round 1)

### L501 Uterine, cervical & endometriosis factors in subfertility
- new card: Causes — other uterine and cervical factors (round 1)
- new card: Investigations — post-coital test (not routine) (round 1)

### L508 Chronic hypertension in pregnancy
- new card: Causes — young hypertension worth looking for (round 3)

### L509 Eclampsia
- new card: Management — prolonged fit (round 3)

### L511 Peripartum cardiomyopathy (PPCM)
- new card: Management — contraception and termination (round 1)
- corrected to: → **ACE inhibitors** (for ==afterload reduction== once delivered; ==enalapril== or captopril can be used when breastfeeding) (round 1)

### L513 Hypothyroidism in pregnancy
- new card: Management — local targets and other quoted monitoring interval (round 3)

### L517 HIV in pregnancy
- new card: Clinical features — natural history and stages of HIV (round 1)

### L518 Genital herpes in pregnancy
- new card: Pathophysiology — latency and disseminated herpes (round 1)
- new card: Complications — pregnancy outcome and breastfeeding (round 1)

### L519 Varicella (chickenpox) in pregnancy
- new card: Causes — spread and herpes zoster (round 1)
- new card: Investigations — diagnosis and prenatal diagnosis of FVS (round 1)
- new card: Management — infected mother and mode of delivery (round 1)
- new card: Complications — fetal risks: further points (round 1)

### L522 Group B streptococcus (GBS) in pregnancy
- corrected to: → **PPROM** (GBS status known OR unknown) (round 1)
- corrected to: → give IAP once labour confirmed/induced, ==irrespective of GBS status==; known carrier >**34 weeks**: consider expediting delivery (round 1)

### L529 Monochorionic twin complications (TTTS, TAPS, sFGR, TRAP)
- new card: Pathophysiology — vascular anastomoses (round 1)
- new card: Causes of sFGR in monochorionic twins (round 1)
- new card: Diagnosis — TAPS haemoglobin thresholds (round 1)
- corrected to: ideally performed at **16–26 weeks** (some from **15**) for Quintero (round 1)
- corrected to: → Usually elective ==Caesarean section==; vaginal delivery possible in selected cases (e.g. non-viable or very small twins), but ==dystocia== and ==uterine rupture== are reported. (round 1)
- corrected to: MCMA around 32 weeks (32–34) by caesarean. (round 1)

### L531 Polyhydramnios
- new card: Clinical features — examination signs and differential of a large uterus (round 3)
- new card: Management — antenatal and labour-ward points (round 3)

### L532 Placenta praevia
- new card: Management — ward care and theatre preparation (round 3)

### L538 Uterine rupture
- new card: Classification and further causes of uterine rupture (round 3)
- new card: Clinical features — at the moment of rupture and on examination (round 3)

### L540 Face presentation
- new card: Clinical features — abdominal findings in face presentation (round 3)
- new card: Management — delivering a face in labour (round 3)

### L541 Brow presentation
- new card: Clinical features — findings and course in brow presentation (round 3)

### L542 Transverse & oblique lie (shoulder presentation)
- new card: Clinical features — abdominal and vaginal findings in transverse lie (round 3)
- new card: Management — antenatal and labour steps for transverse lie (round 3)

### L543 Umbilical cord prolapse
- new card: Management — cord below the presenting part with intact membranes (round 3)
