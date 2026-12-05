# Surgery lesson gaps: student lessons vs raw lecture notes

Checked 2026-11-23; fixed, re-checked and completed 2026-11-24. See "Fix file" below. The gap lists further down describe the lessons **before** the fix.

## Fix file (2026-11-23, re-checked and completed 2026-11-24)

- **File:** `~/Downloads/surgery-gap-fixes.sql` (794 KB). Import it with phpMyAdmin → Import, then press **Fix counts** on the admin Structure page. It is not imported anywhere yet; the local `lms_db` is unchanged.
- **Built on:** the 2026-11-20 export (`xyndrome_lms-clean.sql`). That is newer than local for lessons 60, 84, 88, 97 and 299.
- **What it does:**
  - Adds **295 new cards to 119 existing lessons**. Existing cards are never rewritten: small additions are note boxes next to the card they belong to, and topics of their own are new numbered cards at the end.
  - Adds **4 new lessons**:
    - Genito-urinary trauma (Trauma → Abdominal & Pelvic Trauma)
    - Vesico-ureteric junction obstruction (primary megaureter) (Paediatric Surgery → Paediatric Urology)
    - Upper GI endoscopy (OGD) — preparation and procedure (Upper GI → Oesophagus)
    - Contrast CT (CECT) — patient preparation (Principles → Pre-operative Assessment)
  - Corrects **one line in each of 10 existing lessons**:
    - **9 had source wording** ("source notes", "from the source", "source quotes"): L89, L101, L621, L290, L554, L555, L633, L690, L745.
    - **1 had a medical error:** L66 listed an absent distal pulse as a soft sign. It now reads "Diminished distal pulses (absent pulse = hard sign)".
- **How it was built:**
  - **Round 1:** 167 cards closed the gaps listed below.
  - **Re-check:** a fresh, fact-by-fact comparison of the fixed lessons against every page of the original PDF covered about 5,250 facts. About 96% were already covered; the remaining ~224 small facts were missing.
  - **Round 2:** 128 cards closed all of those.
- **Review:** every card, in both rounds, was checked against its raw page and for medical accuracy by a second reviewer: 329 cards checked, 97 corrected. **118 lines come from general medical knowledge, not the raw notes.** These are mostly the template sections of the 4 new lessons and the "Current guidance" lines. They are listed in the patch files' `own_knowledge` and need a clinician's look.
- **Guards:**
  - Each UPDATE applies only while the lesson still matches the exported version (MD5). A lesson edited live since 20 Nov is skipped, not overwritten.
  - New lessons are inserted only if their title is not already in the topic.
  - The file contains only INSERT and UPDATE, in one transaction. It raises `content_version` by 1 so phones refresh.
- **Tested** in a scratch copy of the export:
  - Run twice; the second run changes nothing.
  - Every original card is still present and in order (apart from the 10 corrected lines).
  - All JSON is valid. Other courses and subtopics are untouched.
- **Where a raw figure differs from the lesson:** the lesson's current fact stays, and a note box headed **"Other figures"** gives the other value (lines start "Some texts: …").
- **Where raw advice is outdated:** the line starts "Older practice: …" and is followed by a "Current guidance" line. Examples: contrast steroid cover, 500 mg IV ciprofloxacin (the IV dose is 400 mg), DES, streptokinase, routine pancreatitis antibiotics, neutralising corrosives, melagatran, and phenol sympathectomy.
- **No source names:** lesson text never says "ERPM", "lecture", Banagala or "source notes". No lesson copies a case question from the notes.
- **Raw facts left out because they are wrong:**
  - "primary biliary cirrhosis" as an IBD association
  - "pyruvate" stones
  - "bilateral = cryptorchidism"
  - "perineal haematoma" after ESWL
  - oxalate as a main part of salivary stones
  - "isotonic" glycine
  - "foul-smelling" tubotympanic CSOM discharge
  - superior rectus/inferior oblique as the muscles most affected in thyroid eye disease
  - "pigment stones radiolucent"
  - "seminoma rapidly growing"
  - "herpes virus" as an oral-cancer risk
  - garbled lines such as "100/10 every 6 hours"
  - The L299 garbled header is not a gap.
- **Correction to the gap list below:** L911 already says 48 h, not 24 h.
- **Build kit** (patch JSON for both rounds, re-check findings, review logs, generator, tests): `~/Library/Application Support/Claude/side-session-notes/local_8884fd86-620f-4a56-8f07-e607a480a95b/surgery_gapfix/`.

## Scope and method

- **Lessons:** course 11 in local `lms_db`. **501 live lessons** (`is_public=1`, `note_data` not null) across 18 topics. Lesson text was flattened from `note_data` and every lesson was searched (with synonyms) before an item was called missing.
- **Reference:** `~/Desktop/data xyn/lesson/surgery/erpm banagal surgery notes full.pdf` (319 pages) and its text copies in `Complete_Notes/_source_material/01–14_*.txt`. Page numbers below (`pN`) are **PDF pages**. The numbered files map to pages like this: 01 orthopaedics p1–12 · 02 trauma p13–57 · 03 breast p58–78 · 04 hernia/scrotum p79–100 · 05 thyroid/parathyroid p101–123 · 06 genito-urinary p124–145 · 07 head & neck/lumps p146–155 · 08 paediatric surgery p156–169 · 09 peri-op/anaesthesia/ENT/eye/skin p170–192 · 10 vascular p193–212 · 11 GIT 1 p213–236 · 12 GIT 2 p237–256 · 13 GIT 3/colorectal p257–292 · 14 HPB p293–319.
- `Complete_Notes/*.html` was not used as the reference.
- Every raw page was read. Pages with no text layer were rendered and viewed:
  - **Real content:** p68 axilla, p121 long-standing MNG, p140 BPH vs prostate cancer on DRE, p187 otitis media treatment, p207 varicose vein advice, p210 ulcer theories. Their content was checked; p121 and p140 are fully covered.
  - **Blank, or empty fill-in boxes:** p22, p80, p83, p123, p192, p226.
  - **Image-only answers, checked by their named concept only** (Saint's triad, Charcot/Reynolds, Courvoisier, bilirubin metabolism): p281, p285, p297, p299–301, p303. All four concepts are in topic 49 or 48.
- Many raw pages are MCQ or case stems with blank answer boxes. Stems were not counted, but the facts their answers teach were checked.
- A "raw item" is one condition or concept. The counts are approximate, and the size of an item varies between slices.
- No new medical content is written here. Each gap names what the raw notes say and where.

## Headline

- **About 81% of raw items are fully covered** (565 of 700), 18% are partly covered (127) and about 1% are missing (8). The lessons are close to a superset of the raw notes, and often copy them word for word with extra material. The losses are mostly specific numbers, lists, drug regimens and investigation-preparation steps, not whole conditions.
- **Whole conditions with no lesson: 2.** These are genito-urinary trauma (02 p30) and VUJ obstruction/primary megaureter (08 p165–166).
- **Whole viva answers with no home: 2.** These are OGD preparation and procedure (11 p220) and CECT/contrast preparation (11 p221). Preparation steps for other tests (X-ray KUB, CT IVU, colonoscopy, ERCP) are also thin in their lessons.
- **Weakest lessons** (most raw facts missing):
  - L772 prostate cancer
  - L758 renal and ureteric calculi
  - L766 bladder cancer
  - L740 testicular torsion and L742 epididymo-orchitis
  - L853 colon cancer (no TNM)
  - L890 acute pancreatitis
  - L842/L843 Crohn's and UC
  - L812 oesophageal carcinoma
  - L816 upper GI bleeding
  - L299 breast cancer treatment
  - L644 antithyroid drugs
  - L795 varicose veins and L797 DVT
- **Complete or near-complete:**
  - Orthopaedics and trauma (97 of 103), breast (benign and malignant work-up), thyroid investigations and surgery, and hernia.
  - Salivary glands, oral cancer, eye, local anaesthesia, sutures and sterilisation.
  - AAA, and HPB except pancreatitis and pancreatic cancer details.
- **Lessons with no raw source** (could not be checked): most of topic 51 ENT (46 lessons, against 8 raw pages), adrenal (666–670), liver lesions and portal hypertension (896–904), penile disorders (751–757), UTI subtopic (775–780), DCIS/LCIS, male breast cancer, thyroiditis, and many paediatric and small-bowel extras.
- **Raw notes sometimes conflict with the lessons, or are older than current practice.** The conflicts are listed in their own section below; settle them before editing anything.

## 1. Summary table per topic

| Raw slice (file · pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| Orthopaedics + Trauma/Burns (01, 02 · p1–57) | 70, 35, 68, 34 | 103 | 97 | 5 | 1 |
| Breast + Thyroid/Parathyroid (03, 05 · p58–78, p101–123) | 38, 39 | 132 | 112 | 20 | 0 |
| Hernia/Scrotum + Genito-urinary (04, 06 · p79–100, p124–145) | 42, 43, 44 | 124 | 96 | 27 | 1 |
| Head & Neck/Lumps + Paediatric Surgery (07, 08 · p146–169) | 40, 41, 50, 43 | 44 | 32 | 11 | 1 |
| Peri-op/Anaesthesia/ENT/Eye/Skin + Vascular (09, 10 · p170–212) | 34, 51, 41, 45 | 63 | 49 | 14 | 0 |
| Upper GI + Small bowel/Appendix/Obstruction/IBD (11, 12 · p213–256) | 46, 47, 48, 34 | 83 | 58 | 21 | 4 |
| Colorectal + HPB (13, 14 · p257–319) | 48, 49, 47 | 151 | 121 | 29 | 1 |
| **Total** | | **700** | **565** | **127** | **8** |

The per-section breakdown for each slice is in the Appendix.

Lesson topics: 34 Principles/Peri-op/Anaesthesia (49 lessons) · 35 Trauma (27) · 68 Burns (5) · 70 Orthopaedics (40) · 38 Breast (29) · 39 Thyroid/Parathyroid/Adrenal (37) · 40 Head & Neck/Salivary (29) · 41 Lumps/Ulcers/Skin Cancer (25) · 42 Hernia (19) · 43 Scrotal/Testicular/Penile (24) · 44 Urology (23) · 45 Vascular (19) · 46 Upper GI (24) · 47 Small Bowel/Appendix/Obstruction (25) · 48 Colorectal (25) · 49 HPB (32) · 50 Paediatric Surgery (23) · 51 ENT & Special Senses (46).

## (a) Whole conditions or lessons missing

1. **Genito-urinary trauma** (renal, bladder and urethral injury). Raw: 02_trauma p30 ("Urological Injuries / Renal / Bladder / Urethral Injury"). No lesson covers it. Only scattered lines exist: blood at the meatus and no catheter in L56/L63, and extraperitoneal bladder rupture with pelvic ring injury in L65. Missing:
   - Renal injury: the link to lower-rib fractures, CECT, and the stable/non-operative rule.
   - Bladder rupture: intraperitoneal vs extraperitoneal mechanism and management, and the cystogram.
   - Penetrating injury: surgical exploration.
   - Urethral injury: anterior (bulbar, falling astride) vs posterior (membranous, pelvic fracture), the scrotal/perineal haematoma sign, suprapubic catheter, and complete vs partial tear management.
2. **VUJ obstruction / primary megaureter.** Raw: 08_paediatric_surgery p165–166 (it is a column of the Obstructive Uropathy table, next to PUJ and PUV). Raw gives its features, complications, investigations (USS KUB, MCUG to exclude VUR, DTPA/MAG3, DMSA) and treatment (ureteric re-implantation). L925 and L927 name it only as a one-line differential.
3. **OGD (upper GI endoscopy): patient preparation and procedure.** Raw: 11_git1 p220 ("How do you prepare this patient for the UGIE and what is the procedure?"). No lesson has it; colonoscopy (L856) and ERCP (L887) do have their own.
4. **CECT preparation.** Raw: 11_git1 p221 ("How do you prepare this patient for a CECT?"). The raw notes reuse it across cancer work-ups, but the lessons have only scattered mentions (metformin/contrast in topic 34, contrast nephropathy in 44/45). The CT IVU preparation regimen (06 p136) is also missing from L764, so one shared "contrast study preparation" home would cover both.
5. **Smaller concept-level items with no lesson text:**
   - The definition of "paraneoplastic syndrome" (06 p134). L765 lists the syndromes but never defines the term.
   - Colorectal TNM T/N/M definitions (13 p281). L853 names TNM and teaches only Dukes'.
   - Two oesophageal-cancer viva extras (11 p221): passing a cooled/frozen NG tube through a tight stricture, and why a brain-metastasis headache worsens on straining. Low priority.

Detail per slice, as each reader recorded it:

#### Orthopaedics + Trauma/Burns (01, 02 · p1–57)

- Genitourinary trauma (renal, bladder, urethral injury) — raw: 02_trauma p30 (Urological Injuries / Renal / Bladder / Urethral Injury) — no lesson for it; only scattered mentions in 63/65/56 and the urethral-stricture lesson 774, so exam-standard injury management is absent.

#### Breast + Thyroid/Parathyroid (03, 05 · p58–78, p101–123)

- None. Every condition the two raw files teach has a live lesson (topics 38, 39).

#### Hernia/Scrotum + Genito-urinary (04, 06 · p79–100, p124–145)

- No whole condition is missing. Every condition in both raw files has a lesson.
- Definition of paraneoplastic syndrome — raw: 06 p134 ("What is a Para-Neoplastic Syndrome?") — a viva definition; lesson 765 lists the syndromes but never defines the term.

#### Head & Neck/Lumps + Paediatric Surgery (07, 08 · p146–169)

- Vesico-ureteric junction (VUJ) obstruction / primary megaureter — raw: 08_paediatric_surgery.txt p165–166 (Obstructive Uropathy table) — raw gives its own features (recurrent UTI, unilateral flank mass), complications (unilateral hydroureter + hydronephrosis, renal damage), investigations (USS KUB, MCUG to exclude VUR, DTPA/MAG3, DMSA) and treatment (ureteric re-implantation). Lessons only name it as a one-line differential in L925 and L927.

#### Peri-op/Anaesthesia/ENT/Eye/Skin + Vascular (09, 10 · p170–212)

- None. Every condition in 09 and 10 has a live lesson (skin cancers and leg ulcers sit in topic 41; compartment syndrome in topic 70, lesson 81).

#### Upper GI + Small bowel/Appendix/Obstruction/IBD (11, 12 · p213–256)

- Upper GI endoscopy (OGD) — patient preparation and procedure steps — raw: 11_git1 p220 ("How do you prepare this patient for the UGIE and what is the procedure?": 6 h fasting, consent, remove dentures, left lateral position, lignocaine spray to pharynx, IV midazolam sedation after saturation probe, mouth guard, 4–6 biopsies) — a common viva/OSCE procedure question; no OGD procedure lesson exists (colonoscopy 856 and ERCP 887 do).
- CECT preparation — raw: 11_git1 p221 ("How do you prepare this patient for a CECT?": consent, exclude contrast allergy/asthma with steroid cover, serum creatinine/electrolytes, hydration before and after, omit metformin, IV access, FBC, PT/INR, fasting) — generic pre-investigation prep asked across all cancers; only scattered mentions (metformin/contrast in 34, contrast nephropathy in 44/45).
- Viva extras in oesophageal cancer — raw: 11_git1 p221 (NG tube cooled/frozen to pass a tight stricture; why brain metastases headache worsens on straining — peri-lesional oedema, Valsalva) — small, low priority.

#### Colorectal + HPB (13, 14 · p257–319)

- None. Every condition the raw notes teach has its own live lesson. The only gap at concept level is the colorectal TNM staging table; it is listed under (b), lesson 853.

## (b) Existing lessons missing important facts

Grouped by raw slice. The lesson id comes first, then the missing points, then the raw page. The raw notes teach SIRS, Alvarado, Gastrografin and Crohn's/UC twice (GIT 2 p239–255 and GIT 3 p261–275), so those lessons appear under both of the last two slices.

### Orthopaedics + Trauma/Burns (01, 02 · p1–57)

- Lesson 65 "Pelvic fracture" (or a new GU-trauma lesson): missing renal injury (linked to lower rib #, CECT, non-operative if stable); intraperitoneal bladder rupture = direct blow to a full bladder → surgery vs extraperitoneal (pelvic #) → non-operative; cystogram to assess bladder injury; penetrating urological injury needs surgical exploration; haematuria common; anterior (bulbar, falling astride) vs posterior (membranous, pelvic #) urethral injury; scrotal/perineal haematoma sign; urethral injury Rx = IV antibiotics, analgesia, suprapubic catheter, complete tear → surgery, partial tear → non-operative (raw 02_trauma p30).
- Lesson 80 "Principles of fracture treatment and plaster casts": missing the list of indications for operative fixation — open #, displaced intra-articular #, pathological #, failed conservative Rx, multiple injury, growth-plate # at risk of arrest, avulsion # compromising ligament/tendon (e.g. olecranon), established non-union/malunion (raw 02_trauma p32).
- Lesson 622 "Developmental dysplasia of the hip": missing von Rosen splint and POP as < 6-month options alongside Pavlik harness; "most resolve spontaneously" (raw 01_orthopaedics p12).
- Lesson 623 "Perthes' disease": conservative list missing bed rest, short-term traction and gentle exercise (lesson has analgesia, activity modification, abduction bracing) (raw 01_orthopaedics p12).

### Breast + Thyroid/Parathyroid (03, 05 · p58–78, p101–123)

- Lesson 299 "Treatment" (breast): missing the 3 treatment goals (local control/less local recurrence; regional nodal control; lower risk of metastatic spread); MDT list leaves out anaesthesiologist and counsellor; mastectomy indications leave out late presentation with ulceration, recurrent cancer after wide local excision, and diffuse in-situ carcinoma; BCS "ensure clear margins / not for retro-areolar" not stated as BCS criteria (raw 03_breast p66–67).
- Lesson 299 "Treatment": sentinel-node principle missing (if the sentinel node is clear, the rest of the axillary nodes should be clear); axillary options list does not name axillary clearance vs axillary node sampling as separate options side by side (sampling only as "four-node sampling") (raw 03_breast p68).
- Lesson 299 "Treatment": CMF regimen (cyclophosphamide, methotrexate, 5-FU) not named, nor the note that CMF is no longer adequate adjuvant therapy; surgical bilateral oophorectomy as a hormone option missing (only LHRH "medical oophorectomy"); radiotherapy for brain metastases missing (only painful bony deposits) (raw 03_breast p69, p66).
- Lesson 644 "Treatment of thyrotoxicosis — drugs and radioiodine": aplastic anaemia as a side effect of carbimazole and PTU missing; carbimazole liver contraindication threshold (transaminases > 5× upper limit) missing; carbimazole "suppresses the autoimmune process / reduces antibodies" given but "does not reduce gland size" only as general note — fine; β-blocker contraindication in hypoglycaemia-prone diabetics missing; RAI worsening eye disease mechanism (TRAb levels rise after RAI) missing (raw 05_thyroid p108–109).
- Lesson 657 "Thyroidectomy — indications, operations and preparation": hemithyroidectomy definition lacks "+ cuff of the opposite lobe" (raw 05_thyroid p107).
- Lesson 658 "Complications of thyroidectomy": keloid/hypertrophic scar more likely if the incision overlies the sternum and in dark-skinned people — missing (raw 05_thyroid p111).
- Lesson 641 "Graves' disease" (hyperthyroid signs/symptoms): missing hollow cheeks (cheek muscle wasting), tremor of the tongue, wasting of small hand muscles and shoulder girdle, palmar erythema, rapid speech, increased linear growth in children, increased urinary frequency (polydipsia/hypercalciuria), pallor/anaemia (raw 05_thyroid p105).
- Lesson 646 "Hypothyroidism": missing puffy spade-like hands, cold hands, inverted supinator jerk, slow movements, stunting of growth in children, angina if pre-existing heart disease, hair loss, gynaecomastia (rarer than in hyperthyroidism) (raw 05_thyroid p105).
- Lesson 651 "Thyroid cancer — classification, risk features and staging": F:M = 3:1 in thyroid malignancy missing; raw T3 definition ("> 4 cm or minimal extrathyroid extension") differs from lesson's updated wording (not an omission, note only) (raw 05_thyroid p115–116).
- Lessons 651/652 (differentiated thyroid cancer medical treatment): replacement doses missing (T4 100–200 µg/day; T3 20 µg tds); TSH target < 0.1 stated only "in high risk" — raw says for all patients except selected low-risk lobectomy patients; purpose of pre-ablation isotope scan (assess remnant after total thyroidectomy; metastatic tissue cannot compete with normal thyroid for iodine) only partly; follow-up schedule missing (diagnostic radioiodine scan at 6 months, then 1 year if negative; if Tg/scan positive → whole-body radioiodine scan, CT, MRI, PET-CT); Tg interval "every 6 months" given as 6–12 months (raw 05_thyroid p118).
- Lesson 662 "Primary hyperparathyroidism": sestamibi localises adenoma accurately in ~50% and allows minimally invasive approach — accuracy figure missing (raw 05_thyroid p122).

### Hernia/Scrotum + Genito-urinary (04, 06 · p79–100, p124–145)

- Lesson 310 "Groin hernias compared": raw says inguinal hernias are 75% and femoral 8% of all hernias. The lesson labels femoral as "8% of groin hernias", which clashes with the 4% given in lessons 305 and 728. The 75% figure for inguinal is absent. (raw 04 p84)
- Lesson 736 "Hydrocele": missing the fluid description, "clear yellow fluid rich in proteins", for a primary vaginal hydrocele. (raw 04 p92)
- Lesson 758 "Renal and ureteric calculi":
  - Missing aetiologies: vitamin A deficiency; hyperthyroidism; Cushing's disease; disseminated malignancy; thiazides causing uric acid stones; spinal injury/paraplegia named as the immobility cause. (raw 06 p126)
  - Missing X-ray KUB preparation: bisacodyl 3 tablets over 3 nights, a low-fibre diet for 3 days, and a morning drink of water. Missing adequacy criteria: fewer than 3 bowel shadows, psoas shadow faintly seen. (raw 06 p127)
  - Missing IVU entirely: it locates stones, shows a radiolucent uric acid stone as a filling defect, and shows proximal obstruction. (raw 06 p127)
  - Missing USS requirements: full bladder needed, clamp the catheter if present, poor view of the ureters, less sensitive than CT. Also missing that USS can measure the post-void residual and prostate size. (raw 06 p127)
  - Follow-up X-ray timing: raw says 6-8 weeks; the lesson says 4-6 weeks. (raw 06 p128)
- Lesson 762 "Treatment options for urinary stones": missing the ESWL energy sources (ultrasonic and electrohydraulic shock waves) and that no anaesthesia is needed. Missing ESWL complications: perineal haematoma, renal or adjacent organ damage. Missing that NSAIDs treat post-ESWL colic. Missing open nephrostomy as an alternative drainage. (raw 06 p128-129)
- Lesson 761 "Obstructed infected kidney": raw gives IV ciprofloxacin 500 mg bd as the antibiotic. The lesson gives other regimens, so the raw regimen is not stated. (raw 06 p129)
- Lesson 760 "Types of urinary stone": missing that calcium stones are often black from altered blood, struvite stones present late, uric acid stones are "hard, smooth, multiple, multifaceted", and pyruvate stones (under "others"). Missing that potassium citrate is preferred over sodium bicarbonate in cystinuria. (raw 06 p130)
- Lesson 765 "Renal cell carcinoma":
  - Missing risk factors: tobacco chewing; urban dwelling; low socioeconomic status; chronic hepatitis C. (raw 06 p133)
  - Missing spread features: ipsilateral pleural effusion; brain metastases (early-morning headache, vomiting); bone metastases that are warm and pulsatile. (raw 06 p134)
  - Missing that MRI shows extension into the vasculature and CECT shows perinephric or hilar extension. (raw 06 p135)
- Lesson 766 "Bladder cancer":
  - Missing commonest sites: trigone and lateral walls. Missing that concomitant CIS carries a worse prognosis. Missing the CIS categories: primary, concomitant, secondary. (raw 06 p132)
  - Missing nerve spread: referred pain to the suprapubic region, groins, perineum, anus and thighs. (raw 06 p134)
  - Missing NMIBC rule "avoid open surgical excision". Missing external beam radiotherapy as an MIBC option and "no good evidence for adjuvant chemotherapy". (raw 06 p137)
- Lesson 764 "Haematuria — approach", CT IVU preparation: missing the specific regimens. These are oral prednisolone 10 mg tds for 3 days, or methylprednisolone 32 mg at 12 h and 2 h before. Hydration is 1 L saline over 6 h before and 12 h after. Also missing 6 h fasting, a PT/INR check, and the need for written informed consent. (raw 06 p136)
- Lesson 772 "Prostate cancer":
  - Missing PSA cut-offs: 15-20% of men with PSA 1-4 ng/ml have cancer; 3-15 means BPH or early cancer; above 3 needs biopsy at age 50-69; below 10-15 suggests confined disease; above 30 suggests metastatic disease. Missing the definition of PSA: a glycoprotein from prostatic epithelium that liquefies semen. (raw 06 p141)
  - Missing TRUS with Tru-cut biopsy, 12 cores from 6 areas. The lesson teaches only MRI and transperineal biopsy. (raw 06 p141)
  - Missing nodal spread chain: internal and external iliac, retroperitoneal, mediastinal, supraclavicular. Missing that prostate is the commonest primary for bone metastasis, and the bone sites (femoral head, rib cage, skull). (raw 06 p139)
  - Missing treatment by life expectancy: under 10 years (age over 70) gets watchful waiting with 3-6-monthly DRE, PSA and TRUS; over 10 years gets radical prostatectomy or radiotherapy. (raw 06 p142)
  - Missing anti-androgens: cyproterone acetate (steroidal) and flutamide (non-steroidal). Missing that oestrogen (DES) is reserved for younger men with no CVS disease because of Na and water retention. (raw 06 p142)
  - Raw teaches screening with PSA and DRE annually over 50 (high risk over 45). The lesson says there is no UK screening, so the raw teaching is absent. (raw 06 p143)
- Lesson 769 "Benign prostatic hyperplasia": missing that BPH affects the submucous glands of the transition zone. Missing prazosin (causes postural hypotension) versus tamsulosin (less). Missing TUNA and HIFU among the minimally invasive options. (raw 06 p142-143)
- Lesson 773 "TURP syndrome and complications of TURP": missing intraoperative priapism as an immediate complication. (raw 06 p143)
- Lesson 740 "Testicular torsion":
  - Age 10-25 is not stated.
  - Missing risk factors: family history; inversion of the testis (lies transversely or upside down); separation of the epididymis from the body of the testis. (raw 06 p144)
  - Missing triggers: coitus, straining at defecation, rapid testicular growth at puberty. (raw 06 p144)
  - Missing sign: tender, twisted, thickened cord. (raw 06 p144)
  - Missing that the testis rotates towards the septum. Salvage figures differ: raw says 100% within 6 h vs 20% at 24 h; the lesson says over 90% at 6 h and near nil after 24 h. (raw 06 p145)
- Lesson 742 "Epididymo-orchitis":
  - Missing age peaks of 15-30 and over 60. (raw 06 p144)
  - Missing filaria as a parasitic cause. Missing risk factors: urethral stricture, meatal stenosis, bladder or prostate surgery. (raw 06 p144)
  - Missing the raw antibiotic regimen. For STI: doxycycline 100-200 mg/day for 7 days, continued for at least 2 weeks, plus IM ceftriaxone 250 mg. For UTI: ciprofloxacin 500 mg for 10-14 days. The lesson uses BASHH doses instead. (raw 06 p145)
  - Missing ice packs, lying with the scrotum elevated, and avoiding urethral instrumentation. (raw 06 p145)
  - Missing that about 3 in 10 boys who get mumps after puberty develop orchitis, and that isolated epididymitis or orchitis is uncommon in adults. (raw 06 p145)

### Head & Neck/Lumps + Paediatric Surgery (07, 08 · p146–169)

- Lesson 675 "Thyroglossal cyst": missing M:F = 1:1; the reason many don't transilluminate is given only briefly (thick contents from desquamated epithelial cells / debris of past infection) — minor (raw 07 p147).
- Lesson 676 "Branchial cyst": missing the parotid gland as an "other site" (others listed); M:F = 1:1 (raw 07 p148).
- Lesson 695 "Oral cancer": risk factors miss herpes virus (chronic viral infection) and Li-Fraumeni syndrome (Fanconi anaemia is present) (raw 07 p152).
- Lesson 703 "Ganglion": raw says "a true ganglion should not connect with or empty into a joint"; the lesson describes a one-way valve letting joint fluid in. Not stated the raw way, and possibly contradicts it — check (raw 07 p155).
- Lesson 907 "Oesophageal atresia and TOF": raw says the NG tube cannot pass more than 10–15 cm; the lesson says 10–12 cm (number differs) (raw 08 p158).
- Lesson 911 "Neonatal intestinal obstruction — approach": raw says term babies pass meconium within 36 h (>48 h is suspicious); the lesson says 24 h. Also missing blood culture from the general-state workup (raw 08 p160–161).
- Lesson 917 "Hirschsprung's disease": missing that it may be diagnosed in childhood or even adult life (older-child presentation is present) (raw 08 p164).
- Lesson 920 "Intussusception": missing weaning (changed peristalsis) as an aetiological factor (raw 08 p162).
- Lesson 925 "PUJ obstruction" (or a uropathy overview): missing the definition of obstructive uropathy and the 4-cause list (PUJ, VUJ, PUV, meatal stenosis) as one frame (raw 08 p165).
- Lesson 927 "Vesicoureteric reflux": missing the low-dose prophylaxis duration of 6–12 months (raw 08 p167).
- Lesson 750 "Undescended testis": complications list misses epididymo-orchitis, and does not name seminoma as the tumour (raw mnemonic T-E-S-T-I-S); missing "secondary sexual characteristics are normal"; raw birth incidence 4% vs lesson 3–5% (fine) (raw 08 p169).

### Peri-op/Anaesthesia/ENT/Eye/Skin + Vascular (09, 10 · p170–212)

- Lesson 795 "Varicose veins": missing stocking ankle pressure 30-40 mmHg, worn whenever out of bed, replaced every 6 months; STD strengths (3%, diluted 0.1-3% by vein size) and the reasons foam works (larger effective volume, more endothelial contact, pushes out blood); after sclerotherapy, stockings worn all the time for 48 h, then by day for 2 weeks; injection technique (US-guided needle placed with patient standing, vein emptied before injecting); post-op dressings/bandage (metatarsal heads to upper thigh) kept 3 days, then stockings by day only; common peroneal nerve injury as a complication; prevalence ~20% of population (raw 10 p205-207).
- Lesson 797 "Deep vein thrombosis": missing IVC filter for major DVT with CNS injury or massive fractures (lesson gives only contraindication and recurrent PE); streptokinase as a systemic/local thrombolytic; contrast venography (rarely used now; contrast allergy, nephrotoxicity); coagulation work-up incl. APTT for a hypercoagulable state; paraproteinaemia as a hypercoagulable cause; M:F 1:1 (raw 10 p211-212).
- Lesson 785 "Acute limb ischaemia": causes table missing popliteal entrapment, thoracic outlet compression and low-flow state as causes of native arterial thrombosis (raw 10 p201).
- Lesson 713 "Venous leg ulcer" (+712/715): missing the named theories of venous ulceration — fibrin cuff and leucocyte trapping (venous stasis/hypoxia is the main one); four-layer bandage layers (orthopaedic wool, crepe, elastic, cohesive); 712 missing ulcer (internal cause) vs wound (external force) definition; 715 missing NCS as the second non-invasive test (with ABPI) to tell neuropathic from ischaemic ulcer (raw 10 p208-210).
- Lesson 781 "Vascular examination, ABPI and arterial imaging": DSA prep missing the steroid regimen for asthma/allergy (prednisolone 10 mg tds for 3 days before), 6 h fasting, shaving the groin and cancelling if the groin is infected; DSA cons missing "expensive / not widely available" (raw 10 p197-198).
- Lesson 782 "Intermittent claudication": past history to ask about missing mesenteric ischaemia and renal artery stenosis (raw 10 p194).
- Lesson 81 "Compartment syndrome": missing that pulse oximetry is insensitive and should not be relied on (raw 10 p202).
- Lesson 574 "Transfusion reactions": infective list missing toxoplasmosis (and malaria sits only in other lessons, check); depletion list missing 2,3-DPG depletion (acidosis/hypocalcaemia covered in 575) (raw 09 p179).
- Lesson 573 "Blood components and transfusion practice": missing that autologous pre-donation can be up to 3 weeks before surgery (raw 09 p179).
- Lesson 572 "Intravenous fluid prescribing": missing children's maintenance Na+ and K+ 2-3 mmol/kg/day (adult 1 mmol/kg is present) (raw 09 p176).
- Lesson 550 "Pre-operative investigations": echo indications missing BMI > 35, hypertension, DM; raw says ward urine test (sugar, blood, protein) for all patients, lesson limits it to urinary symptoms/urological/prosthetic surgery (raw 09 p171).
- Lesson 932 "Otitis media with effusion": missing steam inhalation and T-tubes (as well as grommets) (raw 09 p187).
- Lesson 931 "Acute otitis media": raw lists steroid nasal drops; lesson does not mention them (raw 09 p187).
- Lesson 941 "Epistaxis": arterial ligation options missing maxillary artery ligation in the pterygopalatine fossa, posterior ethmoidal artery, and the level of ECA ligation (above the lingual artery origin) (raw 09 p188).

### Upper GI + Small bowel/Appendix/Obstruction/IBD (11, 12 · p213–256)

- Lesson 802 "Gastro-oesophageal reflux disease": missing mucosal protectants (sucralfate, bismuth) in the drug ladder (protect mucosa / neutralise / suppress / promotility framework); raw uses age 45 as the cut-off for empirical treatment vs OGD (lesson uses NICE ≥ 55) — discrepancy, not a gap (raw 11_git1 p215).
- Lesson 812 "Oesophageal carcinoma": missing leucoplakia as SCC premalignant condition; local-spread consequences (bronchial invasion → empyema/lung abscess/pneumonia, pericardium → pericarditis/effusion, aorta); transperitoneal spread from intra-abdominal oesophageal tumours; staging extras (USS abdomen for liver/para-aortic nodes/ascites, bone scan, CT brain); radiotherapy for post-cricoid/uppermost SCC and post-op radiotherapy when margins inadequate; palliative options ethanol injection, argon plasma coagulation, bipolar diathermy, photodynamic therapy, balloon dilatation; "only one-third fit for surgery" (raw 11_git1 p219, p220, p222, p224).
- Lesson 813 "Oesophagectomy and perioperative care": minor — steam inhalation, intercostal tube placement and catheter before theatre in pre-op list; contrast study timing raw 7–10 days vs lesson 5–7 (raw 11_git1 p223–224).
- Lesson 820 "Gastric carcinoma": missing direct spread to pancreas, transverse colon, liver, spleen; liver metastases often with raised serum ALP; double-contrast barium meal as an alternative to OGD (raw 11_git1 p228–229).
- Lesson 814 "Peptic ulcer disease": missing GU pain relieved by vomiting; GU erosion into pancreas / left gastric or splenic artery, and erosion into transverse colon as a complication; "kissing" (anterior + posterior) duodenal ulcers; double-contrast barium meal if OGD contraindicated; rapid urease (CLO) test principle (ammonia raises pH, phenol red turns yellow); sucralfate, bismuth and antacids in the drug ladder; "atypical ulceration" as a named category (multiple ulcers, distal duodenum/jejunum, Meckel's ectopic mucosa, failure of maximal medical therapy) (raw 11_git1 p234–236).
- Lesson 816 "Acute upper gastrointestinal bleeding": missing dengue fever and congenital/acquired coagulopathy (liver disease, poorly controlled warfarin) as causes; vasoactive drugs octreotide/somatostatin/vasopressin (only terlipressin given, also in 904); variceal sclerotherapy; argon plasma coagulation and bipolar diathermy for ulcers; surgical options beyond under-running — left gastric / gastroduodenal artery ligation, partial/total gastrectomy, oesophageal resection for varices; resuscitation items catheter, fluid balance chart, inform ICU, nil by mouth (raw 12_git2 p238).
- Lesson 825 "Acute appendicitis": missing Alvarado interpretation bands (< 5 unlikely, 5–6 equivocal, 7–8 probable, 9–10 very probable) and cut-offs (temperature 37.3 °C, WBC > 10,000); reasons perforation is commoner at extremes of age (underdeveloped omentum in children; blunted response and late presentation in elderly) (raw 12_git2 p239, p241).
- Lesson 593 "Surgical sepsis and source control" (or 829): missing SIRS criteria numbers (temp < 36 or > 38 °C, HR > 90, RR > 20 or PaCO2 < 32 mmHg, WBC < 4 or > 12 ×10⁹/L or > 10% bands), definitions of severe sepsis (≥ 1 organ dysfunction) and MODS (≥ 2 organ dysfunction) — lesson notes SIRS "still taught" but gives no criteria (raw 12_git2 p245).
- Lesson 830 "Adhesive small bowel obstruction" / 829: missing why Gastrografin works (osmolarity ~6× ECF draws water into lumen, reduces bowel-wall oedema, stimulates smooth-muscle contraction; faster resolution and shorter stay); WBC > 20,000 suggests peritonitis; low Na⁺/Cl⁻ and K⁺/H⁺ loss from vomiting. AXR cut-offs differ (raw SB > 2.5 cm, LB > 8 cm, caecum > 10 cm vs lesson 3/6/9) — discrepancy (raw 12_git2 p248–249).
- Lesson 842 "Crohn's disease": missing string sign of Kantor (terminal ileum on barium follow-through / small bowel enema), labelled white cell scan (ileal hot spots), low Mg²⁺/Ca²⁺/K⁺; pathology — marked lymphoid reaction ("Crohn's rosary"), deep knife-like ulcers, thick wall, marked fibrosis (raw 12_git2 p254–255).
- Lesson 843 "Ulcerative colitis": missing backwash ileitis; barium enema lead-pipe/pseudopolyps; pathology contrasts (thin wall, no healthy mucosa between ulcers, broad superficial ulcers, strictures rare, marked pseudopolyps); men > women in later life; EIMs conjunctivitis, chronic active hepatitis, pancreatitis, nephrotic syndrome, renal calculi (Crohn's) and statement that EIMs are commoner in Crohn's (raw 12_git2 p252, p254–255).

### Colorectal + HPB (13, 14 · p257–319)

- Lesson 853 "Colon cancer": **TNM staging is missing**. The lesson names TNM but never defines it. Raw gives Tx/T0/Tis; T1 = submucosa; T2 = muscularis propria; T3 = through the muscularis propria into pericolorectal tissue; T4 = visceral peritoneum or other organs; N1 = 1–3 nodes; N2 = ≥4 nodes; M0/M1 (raw 13 p281).
- Lesson 853 "Colon cancer": the spread pattern is incomplete:
  - Local invasion: ureter, duodenum, posterior and anterior abdominal wall; for rectal cancer also prostate, seminal vesicles, vagina/uterus, sacrum and sacral plexus.
  - Symptoms of lung, brain and bone metastases.
  - Transcoelomic spread to omentum, peritoneum and ovary.
  (raw 13 p279)
- Lesson 853 "Colon cancer": prognosis by site is missing (right-sided tumours do worse; hepatic and splenic flexure tumours do worst). Also missing: a high pre-operative CEA predicts worse survival (raw 13 p280, p283).
- Lesson 853/873 "Colon cancer" / "Common colorectal operations":
  - Missing transfusion thresholds before surgery: Hb > 7 g/dL with no cardiovascular disease, > 10 g/dL with it.
  - Missing: a single pre-op antibiotic dose works as well as several. Book an ICU bed. Mark the stoma site sitting and lying with a senior present.
  - Palliation of obstructing tumours: transanal ablation (rectal), external-beam radiotherapy, and surgery for bleeding or untreatable obstruction (only stenting is given).
  (raw 13 p282–283)
- Lesson 856 "Colonoscopy": bowel prep is given without amounts or timing. Raw: 3 sachets of PEG, each 1 L drunk over 1 h with a 1 h gap between sachets, starting 2 pm the day before; admit the day before; fast 6 h. Also missing: proctoscopy needs no prep and sigmoidoscopy needs a phosphate enema (raw 13 p280).
- Lesson 593 / 829: SIRS has no numeric criteria. Raw: temperature < 36 or > 38 °C; HR > 90; RR > 20 or PaCO2 < 32 mmHg; WBC < 4 or > 12 ×10⁹/L or > 10% bands. Also missing: older definitions of sepsis, severe sepsis (≥1 organ dysfunction) and MODS (≥2 organs) (raw 13 p265).
- Lesson 829/830 "Intestinal obstruction" / "Adhesive SBO": the Gastrografin mechanism is not explained. Raw: osmolarity 6× ECF draws water into the lumen, reduces bowel-wall oedema and stimulates smooth-muscle contraction, giving quicker resolution and a shorter stay. Also: barium can turn a partial obstruction into a complete one (raw 13 p269).
- Lesson 832 "Sigmoid volvulus": missing the primary vs secondary split. Primary = congenital malrotation, abnormal mesenteric attachments or bands (volvulus neonatarum). Secondary (commoner) = twist around an acquired adhesion or a stoma (raw 13 p270).
- Lesson 825 "Acute appendicitis": Alvarado interpretation bands are missing (< 5 unlikely, 5–6 equivocal, 7–8 probable, 9–10 very probable); only "≥ 7" is given. The temperature cut-off of 37.3 °C is also absent (raw 13 p261).
- Lesson 843 "Ulcerative colitis":
  - **Backwash ileitis** is missing.
  - Pathology contrasts with Crohn's are missing: superficial broad-based ulcers, no healthy mucosa between ulcers, thin wall, more pseudopolyps, little fibrosis or lymphoid reaction.
  - Men outnumber women in later life.
  (raw 13 p272, p274)
- Lesson 842 "Crohn's disease":
  - Missing pathology: deep knife-like fissuring ulcers; marked lymphoid reaction ("Crohn's rosary"); marked fibrosis; thick wall.
  - Missing investigations: string sign of Kantor on barium follow-through or small-bowel enema; labelled white-cell scan (ileal hot spots); fistulography; low K⁺, Mg²⁺, Ca²⁺.
  - Missing: extra-intestinal features are commoner in Crohn's. Further features not listed: conjunctivitis, chronic active hepatitis, nephrotic syndrome, pancreatitis.
  (raw 13 p272–275)
- Lesson 858/857 "Diverticular disease / diverticulitis": missing that small bowel can stick to an inflamed sigmoid and cause SBO. Also missing: purulent peritonitis comes from a ruptured pericolic abscess, faeculent peritonitis from perforation of the diverticular segment itself (raw 13 p286).
- Lesson 862 "Haemorrhoids": missing complications of gangrene and portal pyaemia (raw 13 p288).
- Lesson 875 "Gallstones": missing risk factors of vagotomy (bile stasis) and multiparity (high progesterone causing gallbladder stasis) (raw 14 p295).
- Lesson 884 "Obstructive jaundice — approach":
  - Missing signs of chronic liver disease: parotid enlargement, Dupuytren's contracture, leukonychia, testicular atrophy, loss of hair, ankle oedema, ecchymoses.
  - Missing definition: conjugated hyperbilirubinaemia = > 20% of total bilirubin conjugated.
  - Missing: HIDA scan as a test of biliary excretion.
  (raw 14 p300, p302)
- Lesson 887 "ERCP": prep lacks:
  - Omit metformin.
  - Asthma: oral prednisolone 10 mg tds for 3 days beforehand (lesson only says "steroid premedication").
  - Admit the day before.
  (raw 14 p304)
- Lesson 893 "Pancreatic carcinoma":
  - Occupational risk factors missing (naphthylamine, benzidine).
  - Surgical biliary bypass for palliation (cholecystojejunostomy, choledochojejunostomy) is not named; the lesson gives stents only.
  - Curability criterion missing: no invasion of splenic artery, splenic vein or aorta.
  (raw 14 p305, p307)
- Lesson 890 "Acute pancreatitis":
  - Other severity systems not named: Ranson (admission + 48 h), APACHE II, CT severity index (Balthazar).
  - Missing X-ray signs: **sentinel loop** and **colon cut-off sign** on AXR; **renal halo sign** on CECT.
  - **Fox sign** missing (bruising below the inguinal ligament).
  - Missing: pleural effusion in 10–20%; age peaks of men 30–40 and women ~50.
  - Systemic complications missing: visual disturbance, confusion/irritability, subcutaneous fat necrosis, arthralgia.
  (raw 14 p313–315)
- Lesson 892 "Chronic pancreatitis": missing the prevention step of an antioxidant-rich diet (vitamins A, C, E, selenium). Treating gallstones and autoimmune causes is also not stated as part of preventing progression (raw 14 p318).

## (c) Priority list: what to add first

1. **New lesson: genito-urinary trauma** (02 p30). This is a whole missing condition and is safety-critical (no urethral catheter, suprapubic catheter, cystogram).
2. **New lesson: VUJ obstruction / megaureter** (08 p165–166). It is the only raw paediatric condition without a lesson, and the raw notes compare it side by side with PUJ and PUV.
3. **Investigation-preparation answers.** These are frequent "how will you prepare this patient" viva questions, and some include drug regimens:
   - OGD preparation and procedure (11 p220)
   - CECT/contrast preparation (11 p221) and CT IVU steroid/hydration regimens (06 p136), for L764
   - X-ray KUB preparation and adequacy criteria (06 p127), for L758
   - Colonoscopy bowel-prep amounts and timing (13 p280), for L856
   - ERCP preparation (14 p304), for L887
4. **SIRS numeric criteria and the severe sepsis/MODS definitions, into L593** (12 p245, 13 p265). These standard exam numbers are absent from every lesson, and the raw notes teach them twice.
5. **L853 colon cancer:** TNM definitions, spread by route, and prognosis by site (13 p279–283).
6. **L772 prostate cancer** (06 p139–143): PSA definition and cut-offs, TRUS 12-core biopsy, treatment by life expectancy, anti-androgens and nodal chain. It is the thinnest lesson against its raw source.
7. **L644 antithyroid drug safety** (05 p108–109): aplastic anaemia, the carbimazole liver threshold, beta-blockers in diabetics prone to hypoglycaemia, and why radioiodine worsens eye disease (TRAb rises).
8. **L80 indications for operative fracture fixation** (02 p32). This classic list question is absent everywhere.
9. **L890 acute pancreatitis named signs and scores** (14 p313–315): sentinel loop, colon cut-off, renal halo, Fox sign, Ranson, APACHE II and Balthazar/CTSI.
10. **Settle the conflicting figures** listed below, starting with L911 (meconium 36 h vs 24 h), L740 (torsion salvage figures), L310 (femoral hernia 8% vs 4% in L305/L728) and L703 (whether a ganglion connects with the joint).

After these come L299 breast treatment (03 p66–69), L842/L843 Crohn's and UC signs and pathology (12 p252–255, 13 p272–275), L816 upper GI bleed options (12 p238), L758/L766 urology details, and L795/L797 varicose veins and DVT (10 p205–212).

## Raw notes vs lessons: disagreements (settle before editing)

These are not gaps; they are places where the raw notes and a lesson give different facts. Some raw statements are older than current guidance, which the lesson follows. A reviewer should decide which to keep. Do not copy the raw version over the lesson without checking.

- **L911** neonatal obstruction: meconium is passed within **36 h** in the raw notes (>48 h suspicious) vs **24 h** in the lesson (08 p160).
- **L907** OA/TOF: the NG tube stops at **10–15 cm** in the raw notes vs **10–12 cm** in the lesson (08 p158).
- **L703** ganglion: the raw notes say a true ganglion should **not** connect with a joint; the lesson describes a one-way valve from the joint (07 p155).
- **L310** groin hernias: femoral is "8% of groin hernias" in L310 vs 4% in L305 and L728. The raw notes say 8% of **all** hernias, and 75% inguinal (04 p84).
- **L740** torsion: the raw notes give 100% salvage at 6 h vs 20% at 24 h; the lesson gives >90% and near nil (06 p145).
- **L758** stones: follow-up X-ray at 6–8 weeks in the raw notes vs 4–6 weeks in the lesson (06 p128).
- **L772** prostate: the raw notes teach annual PSA + DRE screening over 50; the lesson says there is no UK screening programme (06 p143).
- **L742 / L761** antibiotic regimens: the raw notes give doxycycline/ceftriaxone/ciprofloxacin doses; the lessons use BASHH and other current regimens (06 p129, p145).
- **L802** GORD: the raw notes use age 45 as the cut-off for endoscopy; the lesson uses NICE ≥55 (11 p215).
- **L807** corrosives: the raw notes say to neutralise (vinegar or bicarbonate); the lesson says no neutralising agents, which is current practice (11 p225).
- **L813** oesophagectomy contrast study: 7–10 days in the raw notes vs 5–7 days in the lesson (11 p223–224).
- **L829** AXR dilatation cut-offs: the raw notes give small bowel >2.5 cm, large bowel >8 cm and caecum >10 cm; the lesson gives 3/6/9 cm (12 p248, 13 p268).
- **L890** pancreatitis: the raw notes say no morphine, ranitidine and antibiotic prophylaxis, and ERCP within 72 h for any gallstone cause; the lesson follows current guidance (14 p313–315).
- **L862** haemorrhoids: investigation age >55 in the raw notes vs ≥50 in the lesson (13 p288).
- **IBD association:** the raw notes say "primary biliary cirrhosis"; the lessons say PSC (13 p274).
- **L651** thyroid cancer T3 wording differs (the lesson uses newer TNM); **L652** TSH target <0.1 is "high risk only" in the lesson vs all patients except selected low-risk lobectomy in the raw notes (05 p116, p118).
- **Known raw errors that the lessons already flag:** "trisomy 15" (should be 18) in L621, and "male > female" for carpal tunnel syndrome in L89.

## Notes

- **Raw topics not taught as prose,** where the lessons cover them anyway: spinal injury, crush injury/fat embolism, trauma in pregnancy, and inhalational/chemical/electrical burns. The raw notes have only MCQs on these.
- **Lesson L299** has a garbled header line ("Lesson / Surgical considerations and risk factors") instead of a treatment title. This is outside the gap scope; noted only.
- Raw p309–312 repeat p305–308 (pancreatic cancer).

## Appendix: per-section summary tables

### Orthopaedics + Trauma/Burns (01, 02 · p1–57)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| Bone & joint infection: acute/chronic osteomyelitis, TB spine, septic arthritis (01, p2–5) | 70 (91, 92, 93) | 4 | 4 | 0 | 0 |
| Osteoarthritis (01, p6) | 70 (94) | 1 | 1 | 0 | 0 |
| Bone tumours: clinical approach, benign vs malignant X-ray, osteo/chondro/Ewing, Ix, Rx (01, p7–9) | 70 (96, 97, 98, 99, 625–627) | 6 | 6 | 0 | 0 |
| Metastatic bone disease (01, p10) | 70 (100) | 1 | 1 | 0 | 0 |
| Paediatric: CTEV, DDH, Perthes, SUFE (01, p11–12) | 70 (621–624, 101) | 4 | 2 | 2 | 0 |
| Triage, trimodal deaths, golden hour (02, p14) | 35 (47) | 2 | 2 | 0 | 0 |
| ATLS primary survey cABCDE, airway/LEMON/C-spine, breathing, shock classes, resuscitation/TXA/MT, response, hypotensive resus, GCS/AVPU, exposure, adjuncts, secondary survey (02, p15–21) | 35 (48, 50, 51, 53, 54, 55, 56); 34 (575) | 12 | 12 | 0 | 0 |
| Head injury: raised ICP, basal skull #, EDH/acute SDH/chronic SDH/SAH, CT indications + findings, ICP Rx, primary vs secondary injury (02, p23–24) | 35 (58, 598–600) | 10 | 10 | 0 | 0 |
| Chest trauma: tension PTX, haemothorax, tamponade, rib/flail, safe triangle, pulmonary + myocardial contusion, diaphragm, aorta, surgical emphysema (02, p25–27) | 35 (60, 601–605) | 10 | 10 | 0 | 0 |
| Abdominal trauma (02, p28–29) | 35 (63, 609) | 1 | 1 | 0 | 0 |
| Pelvic fracture + urological injuries (renal, bladder, urethral) (02, p30) | 35 (65, 63, 56); 44 (774) | 4 | 1 | 2 | 1 |
| Fracture principles: definitions, mechanisms, stress/pathological #, clinical, rule of 2s, 3 Rs/traction, indications for surgery, POP, compartment syndrome, complications, compound # (02, p31–34) | 70 (76, 77, 79, 80, 81, 82, 83) | 9 | 8 | 1 | 0 |
| Upper limb #: supracondylar, scaphoid, Colles/Smith, Bennett/Rolando, Barton, Monteggia/Galeazzi, clavicle, UL casts (02, p35–37) | 70 (84, 614–616) | 8 | 8 | 0 | 0 |
| Lower limb #: hip # vs post. dislocation, intra/extracapsular Rx, ankle, tibia/fibula, LL casts (02, p38–39) | 70 (85, 617, 618) | 5 | 5 | 0 | 0 |
| Dislocations: directions, anterior + posterior shoulder, posterior hip (02, p40) | 70 (86, 619, 620) | 4 | 4 | 0 | 0 |
| Nerve injuries: Seddon, ulnar/median/radial, ulnar paradox, PIN, Jones transfer (02, p41–44) | 70 (87, 88) | 5 | 5 | 0 | 0 |
| Carpal tunnel syndrome + CTD complications, Dupuytren's (02, p45–47) | 70 (89, 90) | 3 | 3 | 0 | 0 |
| Vascular injury (02, p48) | 35 (66) | 1 | 1 | 0 | 0 |
| Burns: pre-hospital, admission criteria, survey, depth, Parkland/initial Rx, wound care/SSD, complications (02, p49–52) | 68 (74, 610, 611) | 7 | 7 | 0 | 0 |
| MCQ answer facts: massive-transfusion complications, secondary haemorrhage/Pringle, lethal triad/DIC, cord syndromes/C4/3 columns, thoracotomy criteria, diaphragm rupture with coiled NG (02, p53–57) | 35 (54, 59, 60); 34 (575, 585); 49 (874) | 6 | 6 | 0 | 0 |
| **Total** | | **103** | **97** | **5** | **1** |

### Breast + Thyroid/Parathyroid (03, 05 · p58–78, p101–123)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| Breast cancer intro/epidemiology (03_breast p59) | 38 (294) | 1 | 1 | 0 | 0 |
| Breast cancer clinical features (03_breast p60–61) | 38 (296, 284) | 6 | 6 | 0 | 0 |
| Risk factors + benign-disease risk table (03_breast p61) | 38 (294, 285) | 5 | 5 | 0 | 0 |
| Spread / metastasis (03_breast p62) | 38 (296) | 3 | 3 | 0 | 0 |
| Investigations: imaging, FNAC/Tru-cut, BIRADS, MRI, staging, fitness (03_breast p63–64, p66) | 38 (297, 284) | 12 | 12 | 0 | 0 |
| TNM / UICC / treatment stage groups (03_breast p65) | 38 (298) | 3 | 3 | 0 | 0 |
| Treatment: MDT, local, axilla, systemic, reconstruction (03_breast p66–70) | 38 (299, 298) | 12 | 6 | 6 | 0 |
| Histology, grading, pathological types (03_breast p71) | 38 (295) | 4 | 4 | 0 | 0 |
| Post-op complications, prognosis, NPI (03_breast p72) | 38 (300, 301) | 6 | 6 | 0 | 0 |
| Paget's, Paget vs eczema, inflammatory carcinoma (03_breast p73) | 38 (632, 633) | 3 | 3 | 0 | 0 |
| Benign classification / ANDI (03_breast p74) | 38 (285) | 2 | 2 | 0 | 0 |
| Fibroadenoma, fibroadenosis (03_breast p75) | 38 (286, 628) | 2 | 2 | 0 | 0 |
| Lactational mastitis/abscess, duct ectasia (03_breast p76) | 38 (290, 289) | 2 | 2 | 0 | 0 |
| Phyllodes, cysts, fat necrosis (03_breast p77) | 38 (288, 287, 629) | 3 | 3 | 0 | 0 |
| Nipple discharge, mastalgia/Mondor's (03_breast p78) | 38 (291, 292) | 3 | 3 | 0 | 0 |
| Thyroid overview: WHO grades, goitre causes, pain, swallowing (05_thyroid p102–103) | 39 (637, 639, 636) | 7 | 7 | 0 | 0 |
| Thyrotoxicosis definitions, causes, Graves vs Plummer (05_thyroid p104) | 39 (641, 642) | 3 | 3 | 0 | 0 |
| Thyroid status symptom/sign tables (05_thyroid p105) | 39 (641, 646, 645) | 5 | 1 | 4 | 0 |
| Investigations: TFT table, USS, antibodies, isotope, FNAC, Thy grades (05_thyroid p106) | 39 (638) | 7 | 7 | 0 | 0 |
| Treatment of hyperthyroidism: drugs, Lugol's, RAI, surgery types (05_thyroid p107–109) | 39 (644, 657) | 9 | 5 | 4 | 0 |
| Pre-op preparation; hypothyroidism causes (05_thyroid p110) | 39 (657, 646) | 2 | 2 | 0 | 0 |
| Post-op care, complications, storm, stridor, clinic review (05_thyroid p111–113) | 39 (658–661) | 6 | 5 | 1 | 0 |
| Thyroid tumours: classification, features, staging, Rx, follow-up, comparison table, MEN (05_thyroid p114–120) | 39 (651–655, 671, 672) | 19 | 15 | 4 | 0 |
| Long-standing MNG / compressive features (05_thyroid p121) | 39 (639, 640) | 2 | 2 | 0 | 0 |
| Primary hyperparathyroidism + hypercalcaemic crisis (05_thyroid p122) | 39 (662–665) | 5 | 4 | 1 | 0 |
| **Total** | | **132** | **112** | **20** | **0** |

### Hernia/Scrotum + Genito-urinary (04, 06 · p79–100, p124–145)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| Hernia intro, parts, definitions, aetiology (04, p81-82) | 42 (304, 305) | 8 | 8 | 0 | 0 |
| Groin hernias: direct/indirect/femoral, Ix, Rx, DDx, complications, children, femoral ring (04, p83-86) | 42 (306, 310, 311, 312, 313, 727, 728) | 14 | 13 | 1 | 0 |
| Ventral hernias: epigastric/umbilical/paraumbilical (04, p87-88) | 42 (314, 729-731) | 5 | 5 | 0 | 0 |
| Incisional hernia (04, p89) | 42 (315) | 1 | 1 | 0 | 0 |
| Other hernias, post-op advice, divarication (04, p90) | 42 (316, 317, 318, 732) | 7 | 7 | 0 | 0 |
| Scrotal lumps: hydrocele, epididymal cyst, varicocele (04, p91-95) | 43 (735-738) | 6 | 5 | 1 | 0 |
| Testicular tumours (04, p96-98) | 43 (744-749) | 10 | 10 | 0 | 0 |
| Ganglion, lipoma, sebaceous cyst, dermoids (04, p99-100) | 41 (702-706) | 5 | 5 | 0 | 0 |
| Urinary calculi (06, p125-130) | 44 (758-762) | 15 | 12 | 3 | 0 |
| Haematuria causes, stone vs UTI (06, p131) | 44 (764) | 2 | 2 | 0 | 0 |
| RCC and bladder cancer, CT IVU prep (06, p132-137) | 44 (764, 765, 766) | 17 | 9 | 7 | 1 |
| LUTS, BPH, prostate cancer, TURP (06, p138-143) | 44 (768-773) | 22 | 15 | 7 | 0 |
| Testicular torsion vs epididymo-orchitis (06, p144-145) | 43 (739, 740, 742) | 12 | 4 | 8 | 0 |
| **Total** | | **124** | **96** | **27** | **1** |

### Head & Neck/Lumps + Paediatric Surgery (07, 08 · p146–169)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| 07 p147–148 Thyroglossal cyst, branchial cyst/sinus/fistula/abscess | 40 (675, 676) | 2 | 0 | 2 | 0 |
| 07 p149–151 Salivary calculi, benign/malignant parotid tumours (MEC, ACC), parotidectomy complications, 80% rule | 40 (684, 689, 690, 692, 693, 694) | 7 | 7 | 0 | 0 |
| 07 p152–153 Oral SCC, risk factors, premalignant lesions (leukoplakia, erythroplakia, CHC, OSMF, lichen planus, DLE), workup/treatment | 40 (695–698, 700) | 8 | 7 | 1 | 0 |
| 07 p154–155 Ganglion, lipoma, sebaceous cyst, sequestration and implantation dermoid | 41 (703–706) | 5 | 4 | 1 | 0 |
| 08 p157–158 Oesophageal atresia / TOF | 50 (907) | 1 | 0 | 1 | 0 |
| 08 p159 Infantile hypertrophic pyloric stenosis | 50 (919) | 1 | 1 | 0 | 0 |
| 08 p160–161 Neonatal intestinal obstruction (approach, atresia/stenosis/stricture definitions, duodenal atresia, J-I/colonic atresia, malrotation, meconium ileus, meconium plug, NEC) | 50 (911–916) | 8 | 7 | 1 | 0 |
| 08 p162–163 Intussusception | 50 (920) | 1 | 0 | 1 | 0 |
| 08 p164 Anorectal anomalies, Hirschsprung's | 50 (917, 918) | 2 | 1 | 1 | 0 |
| 08 p165–166 Obstructive uropathy (overview, PUJ, VUJ, PUV, meatal stenosis) | 50 (925, 926); 43/44 (meatal stenosis) | 5 | 3 | 1 | 1 |
| 08 p167 Vesicoureteric reflux | 50 (927) | 1 | 0 | 1 | 0 |
| 08 p168 Hypospadias, epispadias | 50 (928) | 2 | 2 | 0 | 0 |
| 08 p169 Undescended / ectopic testis | 43 (750) | 1 | 0 | 1 | 0 |
| **Total** | | **44** | **32** | **11** | **1** |

### Peri-op/Anaesthesia/ENT/Eye/Skin + Vascular (09, 10 · p170–212)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| Peri-operative care: pre-op Ix, ASA, risk, fasting, DM, VTE, antibiotics, wound classes (09, p171-174) | 34 | 8 | 7 | 1 | 0 |
| Nutrition, TPN/enteral (09, p175) | 34 | 2 | 2 | 0 | 0 |
| Fluids: compartments, maintenance/losses/deficit (09, p176) | 34 | 2 | 1 | 1 | 0 |
| Peri-op drugs, analgesia (09, p177-178) | 34 | 2 | 2 | 0 | 0 |
| Blood transfusion: components, complications, 1:1:1 (09, p179) | 34 | 3 | 1 | 2 | 0 |
| Post-op complications + 5 Ws pyrexia (09, p180) | 34 | 2 | 2 | 0 | 0 |
| Local anaesthesia + toxicity (09, p181) | 34 | 2 | 2 | 0 | 0 |
| Sutures, drains, sterilisation/disinfection, day case (09, p182-184) | 34 | 4 | 4 | 0 | 0 |
| ENT ear: deafness + tuning forks, AOM, OME, CSOM, cholesteatoma (09, p185-187) | 51 | 5 | 3 | 2 | 0 |
| ENT nose/throat: epistaxis, tonsillitis (09, p188-189) | 51 | 2 | 1 | 1 | 0 |
| Eye: red eye, painful/painless visual loss, POAG vs AACG (09, p190) | 51 | 3 | 3 | 0 | 0 |
| Surgical dermatology: BCC, SCC/Marjolin, melanoma (09, p191) | 41 | 3 | 3 | 0 | 0 |
| Chronic ischaemia: claudication DDs, occlusion level, risk, exam/ABPI, IC Rx (10, p194-195) | 45 | 5 | 4 | 1 | 0 |
| CLI: Fontaine, Buerger angle, duplex vs DSA, DSA prep, PTA/bypass/sympathectomy, Buerger's disease (10, p196-199) | 45 | 6 | 5 | 1 | 0 |
| Acute limb ischaemia, reperfusion injury, compartment syndrome (10, p200-202) | 45, 70 | 5 | 3 | 2 | 0 |
| AAA, true vs false aneurysm (10, p203-204) | 45 | 2 | 2 | 0 | 0 |
| Varicose veins, thrombophlebitis (10, p205-207) | 45 | 2 | 1 | 1 | 0 |
| Leg ulcers arterial/venous/neuropathic (10, p208-210) | 41 | 3 | 2 | 1 | 0 |
| DVT + prophylaxis (10, p211-212) | 45, 34 | 2 | 1 | 1 | 0 |
| **Total** | | **63** | **49** | **14** | **0** |

### Upper GI + Small bowel/Appendix/Obstruction/IBD (11, 12 · p213–256)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| GORD, hiatus hernia, fundoplication, GORD complications (git1 p214–216) | 46 (802, 803) | 4 | 3 | 1 | 0 |
| Dysphagia causes (git1 p217) | 46 (801) | 1 | 1 | 0 | 0 |
| Oesophageal carcinoma: epidemiology, risks, spread, work-up, UGIE/CECT prep, nutrition, SPIKES, treatment, surgery, peri-op care, prognosis (git1 p218–224) | 46 (812, 813); 34 (560) | 16 | 8 | 4 | 4 |
| Achalasia (git1 p225) | 46 (805) | 1 | 1 | 0 | 0 |
| Benign stricture / corrosive (git1 p225) | 46 (806, 807) | 2 | 2 | 0 | 0 |
| Gastric carcinoma incl. Lauren, spread, EGC, treatment (git1 p227–231) | 46 (820, 821, 822) | 10 | 8 | 2 | 0 |
| Post-gastrectomy complications (git1 p232) | 46 (819) | 1 | 1 | 0 | 0 |
| Peptic ulcer, GU vs DU, H. pylori tests, treatment, complications, atypical ulceration, ZES (git1 p233–236) | 46 (814, 815, 817, 818) | 8 | 5 | 3 | 0 |
| Acute upper GI bleeding (git2 p238) | 46 (816); 49 (904) | 6 | 2 | 4 | 0 |
| Acute appendicitis, Alvarado, mass, abscess (git2 p239–241) | 47 (825, 826) | 8 | 6 | 2 | 0 |
| Meckel's diverticulum (git2 p242) | 47 (828) | 1 | 1 | 0 | 0 |
| Intestinal obstruction, SIRS/sepsis, volvulus, strangulation, perforation (git2 p243–251) | 47 (829–835); 34 (593) | 16 | 14 | 2 | 0 |
| IBD: UC vs Crohn's, severity, EIMs, pathology, investigations, treatment (git2 p252–256) | 47 (842, 843, 844) | 9 | 6 | 3 | 0 |
| **Total** | | **83** | **58** | **21** | **4** |

### Colorectal + HPB (13, 14 · p257–319)

| Raw section (file, pages) | Lesson topic(s) | Raw items | Covered | Partly | Missing |
|---|---|---|---|---|---|
| Upper GI bleed management (13, p258) | 46 (UGIB, varices) | 1 | 1 | 0 | 0 |
| Appendicitis, appendix mass/abscess, Meckel's (13, p259–262) | 47 (824–826, 828) | 10 | 9 | 1 | 0 |
| Intestinal obstruction, shock/SIRS, volvulus, strangulation/perforation (13, p263–271) | 47 (829–835), 34 (593) | 21 | 18 | 3 | 0 |
| IBD — UC vs Crohn's (13, p272–276) | 47 (842–844) | 11 | 7 | 4 | 0 |
| Polyps, FAP, HNPCC (13, p277) | 48 (850–852) | 6 | 6 | 0 | 0 |
| Colorectal cancer, colonoscopy, staging, peri-op, stomas, screening (13, p278–284) | 48 (853–856, 872–873) | 23 | 15 | 7 | 1 |
| Diverticular disease (13, p285–287) | 48 (857–858) | 7 | 6 | 1 | 0 |
| Haemorrhoids, fissure, fistula, perianal abscess, pilonidal (13, p288–292) | 48 (862, 864–867) | 5 | 4 | 1 | 0 |
| Gallstones — formation, types, risk, entities (14, p294–295) | 49 (874–875, 883) | 8 | 7 | 1 | 0 |
| Biliary colic, cholecystitis, acalculous, complications, cholecystectomy (14, p296–297) | 49 (876–881) | 6 | 6 | 0 | 0 |
| Obstructive jaundice, Courvoisier, ERCP (14, p298–304) | 49 (883–887) | 16 | 13 | 3 | 0 |
| Carcinoma pancreas (14, p305–312; p309–312 duplicate p305–308) | 49 (893–895) | 12 | 10 | 2 | 0 |
| Acute pancreatitis (14, p313–315) | 49 (890) | 12 | 7 | 5 | 0 |
| Pancreatic pseudocyst (14, p316) | 49 (891) | 4 | 4 | 0 | 0 |
| Chronic pancreatitis (14, p317–319) | 49 (892, 874) | 9 | 8 | 1 | 0 |
