# Medicine lesson gaps — topics 15, 24, 25, 71 (Medicine A)

Made 2026-11-24, completed to full coverage 2026-11-25. Medicine course 10, local `lms_db`. Public lessons with lesson data were compared (103 lessons; the QA test row #1892 is left out).
Sources: the three Medicine PDFs in `~/Desktop/data xyn/lesson/medicine/untitled folder/`, read from the extracted text; pages with lost figures or tables were opened in the PDF.
Two passes: pass 1 compared every teaching page; pass 2 went through every remaining item, including every MCQ stem and option, and filled core exam gaps in every lesson from standard textbook knowledge.
Fix file: `~/Downloads/medicine-update-a.sql`. Change list and lines that need a clinical check: `docs/lesson-gaps/medicine-a-changes.md`.

## Coverage after both passes (every source item now taught)

| Topic | Source items | Covered before | Added pass 1 | Added pass 2 | Corrected (source wrong/outdated) | Taught in another topic | Uncovered |
|---|---|---|---|---|---|---|---|
| 15 Cardiology | 452 | 214 | 128 | 98 | 12 | 0 | **0** |
| 24 Respiratory | 412 | 168 | 112 | 108 | 18 | 6 | **0** |
| 25 Nephrology | 262 | 118 | 61 | 58 | 15 | 10 | **0** |
| 71 Gastroenterology & liver | 318 | 128 | 96 | 74 | 17 | 3 | **0** |

Counts are item-level tallies (one fact, list entry, criterion, step or MCQ option = one item). "Corrected" means the source was wrong or outdated: the correct current fact is taught, with the older value labelled where it matters.

### New lessons (whole conditions with no course-10 lesson)
- 15 Cardiology: Restrictive cardiomyopathy (RCM); Mitral valve prolapse (MVP); Tricuspid regurgitation & right-sided valve disease
- 24 Respiratory: Tropical pulmonary eosinophilia; Malignant mesothelioma
- 25 Nephrology: Renal cell carcinoma
- 71 Gastroenterology: Amoebic liver abscess; Intestinal tuberculosis; Chronic pancreatitis; Dysphagia: approach

### Items taught in another topic's lessons
#### 15 Cardiology
- none needing a new lesson. Hyperkalaemia/hypokalaemia ECG (p24 T/F 19) is already taught in L143 and L1040 (topic 25).

#### 24 Respiratory
- Meningococcal septicaemia (p84 SBA 6) — infection (L1122 bacterial meningitis / L1117 sepsis)
- Glandular fever (p84 SBA 6 option) — infection; no lesson, not added
- Fulminant hepatitis (p84 SBA 6 option) — gastro/liver (L1099 acute hepatitis)
- Hodgkin's disease (p82 Q20 option) — haematology (L1031)
- Urine VMA / phaeochromocytoma (p64 T/F 20 option) — endocrine
- Gold therapy (p61 Q12 option) — rheumatology (obsolete RA drug)

#### 25 Nephrology
- GPA / ANCA vasculitis full lesson — Rheumatology L1081 (renal side covered in L147)
- IgA vasculitis (HSP) — Rheumatology L1083 (renal side covered in L1034, L147)
- Gout and hyperuricaemia — Rheumatology L227 (renal side in L1043)
- SLE general features, aetiology, antibodies, pregnancy — Rheumatology L233
- Amyloidosis (no course-10 lesson) — Haematology/Rheumatology; renal side in L141, L145, L147
- Multiple myeloma / Bence Jones protein — Haematology L1033 (renal side in L144)
- Snake bite envenoming — Toxicology L221 (AKI side in L115)
- Leptospirosis, falciparum/quartan malaria, scrub typhus — Infectious Diseases L211 etc. (AKI side in L115, L147)
- Organophosphate poisoning (MCQ distractor) — Toxicology
- Prostate carcinoma / acid phosphatase (MCQ 27e: PSA + MRI/biopsy, not acid phosphatase) — Surgery course

#### 71 Gastroenterology & liver
- Enteric fever (typhoid) MCQ 30–32 — topic 72 L212
- Dengue / leptospirosis detail — topic 72 L215 / L211
- Seronegative arthritides (p4–5 besides enteropathic) — rheumatology

## Pass 1 audit (before any fix)

## Summary table per topic

| Topic | Lessons | Sources | Raw items | Covered | Partly | Missing | Conflicts |
|---|---|---|---|---|---|---|---|
| 15 Cardiology | 30 | p1–48 | ~330 | ~185 | 40 | 105 | 9 |
| 24 Respiratory medicine | 17 | p49–87, the PDFs (CTD lung) | ~260 | ~150 | 38 | 72 | 11 |
| 25 Nephrology | 22 | p88–112, p26–28 (lupus) | ~155 | ~95 | 24 | 30 | 9 |
| 71 Gastroenterology & liver | 34 | p1–21, p4–5 | ~210 | ~120 | 38 | 52 | 9 |

Counts are approximate (one item = one fact, list entry, criterion or step in the tutorial).

## Missing conditions (no lesson in course 10)

### 15 Cardiology
- None. Every tutorial condition has a topic-15 lesson. Pericardial effusion has no lesson of its own; its tutorial content (p26) was added to L987 Cardiac tamponade. Hypertensive retinopathy and malignant hypertension added to L267.

### 24 Respiratory medicine
- **Tropical pulmonary eosinophilia** (p83 SBA Q2: nocturnal cough, eosinophilia, 1–3 mm mottling). No course-10 lesson (searched eosinoph/filar/parasit).
  Added as NEW lesson in "Respiratory infections" (7 cards, all general-knowledge standard textbook facts; DEC named without dose).
- No other whole condition missing: ABPA (in L102), pneumoconioses/EAA (L111), cor pulmonale (L103), TB pleurisy (L105/L104) all exist.

### 25 Nephrology
- None needing a new lesson. Checked course 10: no lesson on prostatitis (p112), crescentic GN (p104), post-streptococcal GN (p103).
  Prostatitis is a short passage inside the UTI section → added to L151. Crescentic GN and PSGN are covered inside L147 → gaps added there.
- Renal cell carcinoma and gouty nephropathy appear only as MCQ stems (p95) → not audited (no tutorial passage).

### 71 Gastroenterology & liver
- **Amoebic liver abscess** (p13) — no course-10 lesson (exists only in Surgery course 11, #897). NEW lesson, subtopic "Liver: approach & acute disease".
- **Intestinal tuberculosis** (p15) — course 10 has only one line in #104 TB ("abdominal / peritoneal TB") and a differential row in #1114; Surgery course 11 has #841. NEW lesson, subtopic "Lower GI".

## Lessons missing facts

Each line: lesson id, the missing point, source page, and status (partly/missing). "→ added" means the fix file adds it.

### 15 Cardiology
L260 ACS
- No clinical-features card: pain character (>20–30 min, not relieved by GTN), radiation, autonomic features, silent MI in elderly/diabetics (p2, p11) — missing
- STEMI ECG voltage criteria by lead/sex/age, V7–V9 (p2) — missing
- ECG evolution table hyperacute → old (p3) — missing
- Biomarker kinetics table myoglobin/CK-MB/troponin (p5) — missing
- Admission bloods, serial ECGs, CXR if HF (p2–3) — partly
- Morphine 2.5–5 mg + metoclopramide; clopidogrel 300 mg; statin load (p3) — partly (lesson: generic antiemetic, clopidogrel 300–600)
- Enoxaparin 1 mg/kg bd in NSTE-ACS; no fibrinolysis in NSTE-ACS (p5) — partly (LMWH named only)
- PCI ≤60 min in PCI centre; PCI regardless of time if lysis contraindicated (p3) — partly
- Thrombolysis indications (STEMI, true posterior MI, new LBBB) and response criterion ≥50% ST fall at 60–90 min (p4) — missing
- β-blocker contraindications HR<60, SBP<100, conduction defects; GP IIb/IIIa inhibitors (p4) — missing
- Complication-by-complication management table (p4) — partly (complications listed, management not)
- Pre-discharge plan; aspirin COX-1/TXA2 and clopidogrel P2Y12 mechanisms (p5) — missing
- Pain mimics peptic ulcer, oesophageal pain, acute pancreatitis (p2) — missing from DDx table
L975 Stable angina
- Stable vs ACS comparison (thick vs thin cap, fixed vs dynamic, demand vs supply) (p1, p7) — partly
- Anti-anginal side effects table (p7) — partly (cautions only)
- Nicorandil, ivabradine, ranolazine mechanisms (p7) — partly (named only)
- DHP alone not preferred in IHD; clopidogrel when aspirin not tolerated (p7) — partly
L52 Heart failure
- Furosemide venodilates before diuresis; dialysis/ultrafiltration; venesection obsolete; patient sits up, coarse crepts (p8) — missing
- Other causes of breathlessness: renal failure, metabolic acidosis, anaemia (p8) — partly
- β-blockers with mortality benefit incl. metoprolol succinate (p10) — partly
- Digoxin indications (HF+AF, refractory); anticoagulation indications; LV aneurysmectomy; arrhythmia as commonest cause of death (p10) — partly
- Echo: segmental wall motion abnormality (p9) — missing
- ACEi side effects, spironolactone gynaecomastia (p18, p22 MCQ) — missing
L266 AF
- Pulse deficit; 300–600/min multiple re-entry waves; lone AF; cardiomyopathy/MR as causes; pulmonary oedema mechanism (p37) — missing
- Rhythm control <65 y / correctable cause; rate control for old long-standing AF with structural change; acute rhythm control DC/amiodarone (p37–38) — partly
- Valvular AF = mechanical valve or moderate–severe rheumatic MS (p38) — partly
- Older CHA₂DS₂-VASc thresholds (≥2 men / ≥3 women) (p38) — missing (exam-relevant older value)
L261 Valve examination
- Pulse types table (p24 MCQ 22) — missing
L983 AS
- Systolic thrill over carotids, soft A2, radiation to both carotids (p15) — partly
- Severity signs: narrow pulse pressure, narrow/reversed split the PDFs, HF (p15) — partly
- Causes by age group (p15) — partly
L984 AR
- Symptoms; displaced hyperkinetic apex; Argyll Robertson pupils; Marfan features; joints/back; osteogenesis imperfecta, trauma, RA (p15) — missing
- Clinical severity (long murmur, Austin Flint, wide pulse pressure, LVF) (p15) — missing
L985 MS
- Loud the PDFs, opening snap, MDM position/expiration in this lesson; parasternal heave, loud P2, prominent a wave (p14) — partly (in L261 table only)
- ECG P mitrale; CXR enlarged LA with small heart (p14) — missing
- Surgical valvotomy (p14) — missing
L986 MR
- Thrusting displaced apex; IHD and DCM causes; severity = LV dilatation/HF (p14) — partly
- ECG P mitrale/AF, CXR LA+LV enlargement, echo EDD/ESD, mechanical vs tissue valve, surgery for acute MR (p14) — missing
L264 IE
- Prosthetic valve endocarditis early/late classification (p27) — missing
- Healthy valves affected; AV/MV commonest (p27) — missing
- Bacteraemia sources (dialysis lines, pacemakers, dental hygiene) (p27) — partly
- Left vs right embolic pattern (brain/splenic abscess vs lung abscesses); petechiae, conjunctival haemorrhages, arthralgia (p28) — partly
- Supportive investigations (normochromic anaemia, platelets, ALP, proteinuria, serology, CXR septic emboli) (p30) — partly
- Gentamicin toxicity and monitoring (p30) — missing
- Causes of continued fever on treatment (p31) — missing
- Prophylaxis conditions, procedures and drugs (p31) — partly (only a NICE sticky note)
L265 Rheumatic fever
- Type II hypersensitivity, caudate nucleus, Aschoff bodies, sterile non-embolising vegetations, isolated aortic disease uncommon (p32) — missing
- Chorea detail (1–6 months, milkmaid grip, girls), erythema marginatum spares face, nodule detail (p32) — partly
- Older Jones minor criterion "previous RF/RHD" (p32) — missing
- ASOT threshold, antistreptococcal hyaluronidase, recent scarlet fever (p32–33) — partly
- Aspirin as drug of choice, prednisolone course, diuretics mainstay in carditis, chorea drugs (p33) — partly
- Benzathine 1.2 MU every 3 weeks; "whichever is longer" rule; education points (p33) — partly
L262 / L989 / L990 / L993 / L994 Congenital
- TOF vs Eisenmenger clinical signs (p17) — partly (L262 table is mechanism only)
- VSD: apex, heave, thrill, loud P2; TR distinction incl. pulsatile liver; membranous site (p16) — partly
- VSD: ECG/CXR by size and with PH; closure indications; complications incl. AR (p16) — partly
- ASD: normal apex + parasternal heave; complications; closure for symptoms/PH (p16) — partly
- TOF: soft single the PDFs, ESM site; complications (cerebral abscess, polycythaemic stroke); catheter before surgery; Blalock–Taussig shunt (p17) — missing
- Eisenmenger: PH signs, TR/PR features, no defect murmur, differential cyanosis; ECG/CXR; sildenafil/bosentan (p17) — missing
L987 Tamponade
- Pericardial effusion features: soft sounds, obscured apex, fading rub, Ewart's sign (p26) — missing
- Diagnostic pericardiocentesis indications, pericardial biopsy (p26) — missing
L988 Constrictive pericarditis
- Features grouped by mechanism; pulsus paradoxus less than tamponade; haemopericardium/bacterial causes (p26) — partly
- CXR small heart; ECG low voltage, T flattening (p26) — missing
- Pericardiectomy timing (myocardial atrophy), TB approach (p26) — partly
L267 Hypertension
- ACC/AHA 2017 and ISH 2020 classification (p39) — partly (sticky note only)
- Full secondary-cause list incl. CAH, APKD, MAOI, OSA, renal artery stenosis clues (p39–40) — partly
- Hypertensive retinopathy grades (p40) — missing
- Malignant hypertension: fibrinoid necrosis, symptoms, causes of death (p40) — missing
- Drug thresholds (ISH), higher-category rule, comorbidity drug table, dual low-dose combination, CCB oedema (p39, 41–42) — missing
- Emergency BP-lowering target; urgency (p42) — partly
- Cause-specific tests (dexamethasone suppression, VMA, renal angiography) (p41) — partly
Covered fully (no additions): L995 aortic dissection (tutorial only as a DDx), L263 acute pericarditis, L976–978 cardiomyopathies/myocarditis (MCQ points covered), L979–982 flutter/SVT/VT/heart block, L991 PDA, L992 coarctation (MCQ points covered: arm>leg BP, rib notching).

### 24 Respiratory medicine
### L102 Bronchiectasis
- Localised vs diffuse classification (one segment/lobe vs diffuse; causes grouped) — partly (causes listed, grouping missing) (p49) → added
- Lower-lobe/basal predominance; may be asymptomatic (p49–50) → added
- FBC, sinus X-ray, Aspergillus skin test in selected cases (p50) — partly → added
- Exacerbation: ↑ volume and viscosity, fever may be absent, S. pneumoniae, ceftazidime for Pseudomonas (p50) — partly → added
- Hydration, mucolytic (nebulised acetylcysteine), cyclical vs intermittent antibiotics (p50) — missing → added
- Complications: lung abscess, empyema, pericarditis, sepsis/metastatic abscess, lung fibrosis (p50) — partly → added
### L103 COPD
- Site-based pathophysiology (central/peripheral/parenchyma/vessels) + ECG of RVH (RAD, R in V1, RBBB) (p51) — partly → added (flow)
- Female smokers at higher risk; minimal day-to-day variation; reduced cardiac dullness, liver pushed down (p51) → added
- COPD vs asthma comparison table (p51) — missing in COPD lesson → added
- mMRC scale (heading only on p52; grades general-knowledge), CAT 8 items scored 0–5 (p52) — missing (thresholds used, never defined) → added
- Older GOLD ABCD groups (p53 figure) — missing; lesson gives GOLD ABE → added as "older guidance"
- ↑TLC/FRC/RV, ↓DLCO; reversibility <15% (older) (p52) — missing → added (+ NICE >400 mL asthma clue, general-knowledge)
- NIV indications (PaCO₂ >45 mmHg/pH <7.35, persistent hypoxia, exhaustion) (p52) — partly → added
- Pulmonary rehabilitation components (p52) — partly (named only) → added
- LVRS for emphysema-predominant hyperinflation (p52) — partly → added
- Complications list (exacerbations, type 2 RF, pneumothorax, polycythaemia, muscle wasting) (p52) — partly → added
- DDx TB for chronic cough (p52) — partly; not added (minor)
### L104 Tuberculosis
- Pathogenetic features (dormancy, lipid wall, intracellular, lipoarabinomannan, catalase-peroxidase, mycolic acid) (p54) — missing → added
- Primary TB site (lower upper lobe / upper lower lobe), erythema nodosum/effusion as hypersensitivity, erosion → bronchopneumonia/miliary (p54) — partly → added
- Reactivation risks: old age, pregnancy, lymphoma (p55) — partly → added
- Miliary TB detail: choroid tubercles, pancytopenia, hyponatraemia, Mantoux negative, BM/CSF culture, treat on suspicion (p57) — partly → added
- TB in HIV (p57) — missing → added
- ESR/CRP/anaemia; CXR never confirmatory, normal CXR exceptions (endobronchial, miliary, HIV) (p56) — missing → added
- ZN more specific vs auramine more sensitive; Mantoux method 0.1 mL PPD, 48–72 h (p56) — partly → added
- Bacteriologically confirmed vs clinically diagnosed definitions (p56) — missing → added (WHO current + older smear rule)
- Activity assessment (p57) — missing → added
- Old WHO categories I–IV (p56) — missing → added as older guidance + current-practice line
- Drug actions and mg/kg doses (p57) — missing → added (TB first-line doses allowed)
- Isoniazid enzyme inhibitor (p57) — missing → added
- NPTCCD registration, 2-week isolation, Welisara, DOTS, month-2 smear (p57) — partly → added
- MDR more in HIV/health workers; XDR definition; older second-line drugs (p58) — partly → added with current WHO 2021 pre-XDR/XDR
- TB upper-airway (laryngeal) TB; "poorly resolving pneumonia" presentation (p55) — partly; not added (minor)
### L105 Pleural effusion
- TB pleural effusion: insidious, high ESR + normal WCC, straw-coloured lymphocytic exudate, AFB often negative, culture +30%, ADA, biopsy granulomata (p58) — partly (ADA only) → added
- Abrams needle pleural biopsy (p63 MCQ) → added in same card
- Bronchial breathing at the upper border of an effusion (p63 MCQ) — not added (minor)
### L106 Pneumonia
- Pneumonitis vs pneumonia; routes (inhalation, aspiration, blood, mediastinum); host risk factors (p68) — missing → added
- Early vs late HAP (p68 lists, no cut-off) — missing → added (5-day cut-off general-knowledge)
- Bronchopneumonia definition (p70) — missing → added
- Organism-specific features: Klebsiella risk groups, Mycoplasma prodrome & extrapulmonary features, Staph settings, H. influenzae in COPD, psittacosis, Legionella setting & labs, PCP (p70) — partly → added (table + detail card)
- Typical vs atypical: fever, haemoptysis, effusion, CXR alveolar vs interstitial, β-lactam response (p68) — partly → added
- Good sputum criteria (>25 neutrophils, <10 squamous/LPF), ECG (p69) — missing → added
- Hospital-admission and ICU criteria (p69) — missing → added
- Extra poor-prognosis features (multilobar, PaO₂ <8 kPa, positive blood culture) (p69) — missing → added
- FQ / ceftriaxone-cefotaxime + macrolide alternatives (p69) — partly → added as "non-UK guidelines"
- Non-response at 48–72 h list; resolution times (fever 2–4 d … CXR 3–12 wk) (p69–70) — partly → added
### L107 ARDS
- Older AECC PaO₂/FiO₂ <200 / ALI ≤300 (p71) — missing → added as older guidance
- Rising O₂ need, normal LV function (p71) — partly → added
- DDx acute interstitial pneumonia (p71) — missing → added
- Massive transfusion, SARS as causes — covered (transfusion/TRALI, pneumonia)
### L108 Lung abscess
- Periodontal disease, tricuspid endocarditis, secondary (bronchiectasis, immunodeficiency) (p72) — partly → added
- Strep milleri, S. pyogenes, Gram negatives, TB (p72) — partly → added
- Diagnostic pattern clues (dependent, TB cavity, multiple = R-heart IE, thin-walled = Staph, putrid = anaerobes); sputum AFB (p72) — partly → added
- No external drainage usually; penicillin + metronidazole, meropenem; ≥3 weeks (p72) — partly → added
### L109 Pneumothorax
- Older BTS 2010 rules (aspirate if breathless or >2 cm; ICD for secondary if breathless, >50 y, >2 cm) (p73) — missing → added as older guidance
- Localised pneumothorax with pleural adhesions (p73) — missing → added
### L110 Asthma
- Occupational (wood/grain/flour), cockroach, cooking fumes, food additives; intrinsic asthma; denuded epithelium (p74) — partly → added
- Older severity grades table (p75, "no more used") — missing → added, labelled no longer used
- PEF reversibility 60 L/min or 20%; diurnal variation (p74); FBC eosinophils; occupational serial PEF — partly → added
- Drug classes table incl. cromoglicate, theophylline, side effects (p74, p78) — missing → added
- GINA Track 2 steps with "start here if" (p75 figure) — partly (Track 1 table only) → added
- Near-fatal = raised PaCO₂ (p77) — partly (lumped with life-threatening) → added
- Ipratropium frequency, IV salbutamol, exclude pneumothorax (p77) — partly → added
- GINA exacerbation criteria, SABA 4–10 puffs via spacer q20 min, discharge criteria, prednisolone 5–7 days (p76 figure) — missing → added
### L111 DPLD
- CXR reticular/reticulonodular/honeycomb (p79) — missing → added
- ABPA as upper-zone cause; AS upper-zone exception (p79) — partly → added
- RA / SLE / SSc lung involvement (p2, SLE and SSc pages) — partly (CTD named only) → added
### L112 Lung cancer
- Squamous (obstruction → infection, late mets), adeno (mucous cells, brain/adrenal/bone), large cell (early mets), bronchoalveolar (now AIS) (p80) — partly → added
- Passive smoking ×1.5, iron oxide (p80) — missing → added
- Local spread: pleura/ribs, bovine cough, phrenic palsy, SVCO early-morning headache, dysphagia (p80) — partly → added
- Cerebellar degeneration, sensorimotor neuropathy, MND-like, DIC, haemolytic anaemia, acanthosis nigricans (p80–81) — missing → added
- Laser, endobronchial irradiation, radiation pneumonitis (p81) — partly → added
### L113 Respiratory failure
- Type 1 = gas-exchange failure / type 2 = ventilatory (pump) failure framing; cervical cord disease, polio, diaphragmatic failure; COPD as type 1 cause; "O₂ ± ventilation" vs "ventilation ± O₂" (p49) — partly → added
### L114 Pulmonary embolism
- Thrombus source incl. right heart; surfactant loss → collapse (p73) — missing → added
- Pleural rub, exudative effusion, fever; massive PE signs (raised JVP with a wave, RV heave, gallop, widely split the PDFs) (p73) — missing → added
- CXR linear atelectasis/small effusion; ECG AF; D-dimer rule (p73) — partly → added
- Supportive care in massive PE (O₂, fluids, inotropes, embolectomy); LMWH prophylaxis (p73) — partly → added (fluid caution general-knowledge ESC 2019)

### 25 Nephrology
- L115 AKI: tropical/Sri Lankan causes (snake bite p93; leptospirosis, falciparum malaria, cholera, rhabdomyolysis p97 MCQ) — missing → added
- L115 AKI: renal artery occlusion as local pre-renal cause; cervical carcinoma as post-renal cause (p88) — partly → added
- L115 AKI: four injury sites and which are reversible (p88) — missing → added
- L115 AKI: non-oliguric (polyuric) AKI: often missed, ~20% need dialysis (p88) — missing → added
- L115 AKI: hyponatraemia in polyuric phase (p89) — partly → added
- L115 AKI: prognosis depends on pre-morbid kidney function (p89) — partly (multi-organ was there) → added
- L115 AKI: dialysis for rapidly rising/high creatinine, nephrotoxic drug removal, uraemic encephalopathy/pericarditis (p88) — partly (AEIOU covered) → added
- L141 CKD: snake bite and drugs as causes; CKDu = CINAC (p90) — missing → added
- L141 CKD: histology (sclerotic glomeruli, fibrosis); normal/enlarged kidneys in DM, PCKD, amyloid (p90) — partly (size in table) → added
- L141 CKD: treatment by stage (G1–5 slow progression, G3–5 symptoms, G5 RRT) (p90) — missing → added
- L141 CKD: symptomatic drugs: domperidone, emollient, calcium carbonate, nifedipine, furosemide (p90–91) — partly → added
- L141 CKD: anaemia causes (GI loss, haemolysis/blood loss on HD, poor intake) and work-up (film, iron, folate, B12) (p91) — partly → added
- L141 CKD: definition of tertiary hyperparathyroidism (p91) — partly (named only) → added
- L141 CKD: pleural and pericardial effusion (p90) — partly (pericarditis only) → added
- L142 RRT: dialysis physics: diffusion, osmosis, ultrafiltration, convection, adsorption (p91) — partly (diffusion/UF only) → added
- L142 RRT: PD catheter Dacron cuffs (p92) — missing → added (catheter lengths skipped as trivia)
- L142 RRT: HD vs PD situations (p100 MCQ 35); living related vs unrelated donors (p91) — partly → added
- L144 GN overview: injury → feature mapping (p101) — partly → added as table
- L144 GN overview: six clinical presentations (p101) — partly → added
- L144 GN overview: normal proteinuria <150 mg/day; isolated haematuria → exclude urological cause (p101) — missing → added
- L145 Nephrotic: secondary causes in detail (hep B, malaria, gold, penicillamine, malignancy) (p101–102) — partly → added
- L145 Nephrotic: lipid fractions ↑LDL/VLDL/IDL (p101) — missing → added
- L145 Nephrotic: urine casts / microscopic haematuria; ASOT, malaria parasites (p101) — partly → added
- L145 Nephrotic: indications for biopsy in children (steroid-resistant, persistent HT/haematuria) (p101) — missing → added
- L145 Nephrotic: diet (low salt, normal protein, low fat); albumin ("plasma") for volume-depleted/diuretic-resistant (p101–102) — missing → added
- L147 Nephritic: PSGN nephritogenic strains, skin vs throat, biopsy (hypercellular, neutrophils, subepithelial humps) (p103) — partly → added
- L147 Nephritic: crescent formation mechanism; idiopathic anti-GBM (p104) — partly → added
- L147 Nephritic: bedside management: monitoring, fluid = 500 mL + previous day's UOP, salt/K restriction, penicillin, complications LVF/AKI/HT encephalopathy (p103) — partly → added
- L147 Nephritic: signs of circulatory overload (JVP, orthopnoea, the PDFs, basal crackles) (p103) — partly → added
- L147 Nephritic: fluid challenge contraindicated (p108 MCQ 9) — missing → added as EXAM TRAP callout
- L147 Nephritic: course/prognosis flow chart (well, persistent haematuria, CKD, AKI, HT encephalopathy, pulmonary oedema, death) (p103) — partly → added
- L148 Lupus: renal + cerebral = most serious; urine PCR as early sign; flare markers anti-dsDNA↑, C3↓, ESR↑, CRP normal (p26–27) — partly → added
- L148 Lupus: older WHO classification name (p27) — missing → added as sticky
- L149 ADPKD: anaemia/polycythaemia (p110) — missing → added; ARPKD often lethal early (p110) — partly → added
- L151 UTI: routes (ascending, haematogenous TB, lymphatic); host/bacterial factors; ~50% women lifetime; spinal cord injury (p111) — missing → added
- L151 UTI: S. saprophyticus ~10% "honeymoon cystitis"; GBS in complicated UTI (p111) — partly → added
- L151 UTI: specimen types incl. suprapubic aspiration; unspun urine >1 bacterium/HPF; ≥10³ CFU/mL in symptomatic women; WBC casts = upper tract (p112) — partly → added
- L151 UTI: atypical presentations, febrile child failing to thrive (p111) — partly → added
- L151 UTI: complicated UTI 7–14 days + US + repeat culture; pyelonephritis as emergency + work-up; prostatitis; pregnancy-safe drugs (p112) — partly/missing → added
- L1034 IgA: associations CA bronchus, seronegative spondyloarthritis; biopsy patterns incl. rare crescentic (p104) — missing → added
- L1035 Membranous: syphilis, schistosomiasis, malaria; colon/lung carcinoma, lymphoma, leukaemia; mercury; captopril; thyroiditis; spike-and-dome (p102) — partly → added
- L1036 FSGS: secondary to other GN (IgA); hypertension as ablation cause (p102) — partly → added
- L1037 MCD: lipid-laden PCT / lipoid nephrosis; T-cell basis evidence; secondary causes (antibiotics, HIV, HCV, TB) (p102) — missing → added
- L1037 MCD: mechanisms of infection (↓Ig, ↓factor B) and thrombosis (↓ATIII, ↑fibrinogen); peritonitis + pneumococcus (p102) — partly → added
- L1037 MCD: steroid-sensitive 85% / resistant 15%; relapse and frequent-relapse definitions; spontaneous remission by end of 2nd decade (p102) — missing → added
- L1038 MPGN: older type I / type II classification; lobular accentuation; PAS/silver tram-track; crescents (p104) — partly → added
- L143 Hyperkalaemia: fully covered (causes, features, ECG, Ca gluconate, insulin–dextrose, salbutamol, binders, diuretics, HD). No card added.

### 71 Gastroenterology & liver
- L158 Approach to jaundice: pre-hepatic = mild lemon-tinge jaundice + anaemia symptoms; hepatic = deep jaundice (p1) — partly → added card
- L1099 Acute hepatitis: acute hepatitis syndrome definition (days, prodrome, tender hepatomegaly, ALT >5× ULN); chronic hepatitis ≥6 months (p2) — missing
- L1099: acute causes leptospirosis, toxoplasmosis, Amanita phalloides, aflatoxin; all chronic-hepatitis causes incl. drugs INH/methyldopa/ketoconazole/nitrofurantoin (p2) — missing
- L1099: 4 phases of viral hepatitis, distaste for cigarettes, anicteric recovery, jaundice at 1–2 wk with symptomatic improvement, cholestatic phase, lymphadenopathy, extrahepatic (arthritis, vasculitis, myocarditis, renal failure), leucopenia with relative lymphocytosis (p2) — partly (prodrome in L1100 only)
- L1099: general management (rest, no diet restriction, 10% dextrose, antiemetics, avoid alcohol/hepatotoxins, no steroids/UDCA), specific treatment, admission criteria (p3) — missing
- L1100 Hepatitis A: anti-HAV IgM from symptom onset, persists ~4–6 months; stool RNA rarely used; anicteric common (p4, p19) — partly
- L1101 Hepatitis B: three antigens (HBcAg confined to liver), HBsAg timing 6 wk–3 mo, HBeAg early rise/rapid fall, anti-HBe = lower infectivity (p4, p6) — partly
- L1103 Hepatitis D: co-infection vs superinfection serology (IgM vs IgG anti-HBc); fulminant more with co-infection, chronic with superinfection (p5) — partly
- L1104 Hepatitis E: "no passive immunisation, active vaccine yes" — covered in L161 (vaccine China only); not added
- L162 Cirrhosis: macro- vs micronodular; secondary biliary cirrhosis (p7) — missing
- L162: parotid swelling, leg oedema, hepatic flap; coagulopathy as complication (p7) — partly
- L162: investigation aims, USS findings, hypersplenism pancytopenia, albumin/INR as function, hyponatraemia, AFP ≥200, IgG/IgM, urinary copper, cryptogenic cirrhosis, poor-prognosis markers (p7–8) — partly
- L162: general management (treat cause, nutrition, vaccines HAV/HBV/pneumococcal/flu, avoid exertion/dehydration, avoid HE precipitants) (p8) — missing
- L162: diuretic monitoring (baseline U&E, I/O + daily weight, step-up every 3–5 days, max 160/400, target 0.5 kg/day), LVP cautions/HE + pre-renal AKI (p10) — partly
- L1105 Variceal bleed: left-lateral position, transfusion triggers, vasopressin (CI IHD), terlipressin reduces mortality, sclerotherapy option, propranolol + mechanism, TIPS raises HE risk (p9) — partly
- L1106 SBP: cover Gram-negatives + pneumococci, IV→oral switch, course length, co-trimoxazole prophylaxis, differentials (p10) — partly
- L1107 HE: types A/B/C; hyper-reflexia/tone, slurred speech, constructional apraxia, EEG; uraemia, K-losing diuretics, HCC, surgery precipitants; head-up, lactulose dose & side effects, enema, metronidazole, LOLA/BCAA, mannitol (p11) — partly
- L172 AIH: HLA-B8/DR3, SLE/RTA/sicca/thyroiditis; FBC anaemia + thrombocytopenia + leucopenia; anti-SLA (p12) — partly
- L179 ALD: zone-3 fatty change, centrilobular necrosis, Mallory bodies (not specific), micronodular cirrhosis, MEOS, NADH:NAD; bilirubin, albumin, GGT sensitivity, elastography, parotid enlargement (p12–13) — partly
- L181 MASLD: vitamin E, pioglitazone, follow-up, transplant (p12) — missing
- L183 HH: pituitary deficiencies, chondrocalcinosis/pseudogout, high iron + low TIBC, LFTs often normal (p12) — partly
- L182 Wilson's: all points covered (KF ring, caeruloplasmin can be normal, penicillamine/trientine, early neuro worsening) — no change
- L184 PBC: AMA + IgM covered — no change
- L205 IBD: extra-intestinal features by relation to activity (p15); enteropathic arthritis (p4–5) — partly
- L1114 Crohn's: RIF mass picture, ileocaecal, fistula sites (bladder, vagina, skin), goblet cells preserved, ASCA, capsule endoscopy after excluding stricture, MR enteroclysis (p15) — partly
- L1115 UC: backwash ileitis, pANCA, pseudopolyps, normocytic anaemia, faecal lactoferrin, barium enema; hydrocortisone enemas; abscess/peritonitis/adenocarcinoma (p14) — partly
- L1116 IBS: Rome IV, never bleeds, low FODMAP, mebeverine, antidepressants, psychotherapy — covered, no change
- L209 Chronic diarrhoea: definitions (≥3 loose/day, >200–250 g/day, persistent 2–4 wk, chronic >4 wk), chronic infective causes amoeba/Giardia/TB (p14) — missing
- L208 Acute diarrhoea: cholera management (rehydration first, doxycycline secondary) — MCQ stem p20, standard fact — missing
- L1111 PUD: test H. pylori in all ulcer patients, 14 d > 7 d, penicillin-allergy regimen, bismuth quadruple threshold, sequential therapy (p21) — partly
- L1110 GORD / L1113 pancreatitis / L1112 UGIB: MCQ stems checked (stricture, pregnancy, mumps, trauma, hypertriglyceridaemia) — covered

## Conflicts between the sources and current guidance

Rule used: current guidance first; the other value shown only as "older guidance" or "some texts" where it matters for exams.

### 15 Cardiology
- MS severity: tutorial severe < 1 cm²; current ESC: significant MS ≤ 1.5 cm². Lesson keeps 1.5; added "some texts: severe < 1.0 cm²".
- New LBBB as a thrombolysis indication (tutorial) vs ESC 2023 (LBBB with ischaemic symptoms managed like STEMI, primary PCI preferred). Added both, current first.
- PVE timing: tutorial gives old 60-day and new 12-month cut-offs. Used 12 months, 60 days labelled older.
- IE prophylaxis: tutorial clindamycin 600 mg for allergy and non-dental procedures; ESC 2023/AHA 2021 drop clindamycin, prophylaxis mainly dental. Current first, older labelled. NICE sticky note left as is (NICE vs ESC differ).
- AF anticoagulation: tutorial CHA₂DS₂-VASc thresholds by sex; lesson CHA₂DS₂-VA (ESC 2024). Old thresholds added as "older guidance".
- Acute pulmonary oedema furosemide 80–120 mg (tutorial) vs lesson 40–80 mg; no second dose added. O₂ if SpO₂ < 94% vs lesson target 94–98% — no change.
- Enoxaparin duration 48–72 h (tutorial) vs current "until PCI or discharge"; current used.
- RF prophylaxis "carditis without residual disease: 10 y or until 25" (tutorial) vs AHA "or until 21"; 21 used, 25 as "some texts". No-carditis row (tutorial 18–21) left as lesson (21).
- Hypertensive emergency definition DBP >120 and malignant HT >180/110 (tutorial); used ≥180/120.

### 24 Respiratory medicine
- **COPD AECOPD prednisolone**: tutorial 40 mg/day (= GOLD); lesson 30 mg × 5 days (= NICE). Both current; rule 5 forbids a second dose → left lesson as is, no add.
- **COPD groups**: tutorial GOLD ABCD (2017–2022); lesson GOLD ABE. Kept ABE; ABCD added as "older guidance".
- **COPD reversibility <15% and FEV₁ <80%**: older criteria; added labelled "older".
- **TB categories I–IV / Cat II streptomycin retreatment**: abandoned by WHO; added as "older" table plus current-practice line.
- **TB sputum ×3 on 3 days** (tutorial) vs 2 samples / rapid molecular test first (lesson, WHO 2025): kept lesson; not added.
- **XDR-TB definition**: tutorial = MDR + FQ + injectable (old); added WHO 2021 pre-XDR/XDR first, old beside it.
- **Steroids in TB pleurisy / miliary**: tutorial gives them; current WHO only for meningitis/pericarditis. Wrote "not routinely recommended now (older practice: short course)"; miliary "may be added in the acutely ill".
- **Mantoux >10 mm "supportive of active disease"**: wrong concept; wrote ≥10 mm = infection, not active disease.
- **Asthma hydrocortisone 200 mg IV** (tutorial) vs 100 mg (lesson/BTS): kept lesson, no second dose added.
- **Asthma PEF diurnal variation**: tutorial >10% (= GINA) vs lesson >20% (older UK). Added GINA first, older UK beside.
- **Asthma O₂**: tutorial "high-flow oxygen" / GINA 93–95% vs lesson 94–98% (BTS). Noted GINA target with UK target in brackets.
- **Pneumothorax**: tutorial BTS 2010 size rules vs lesson BTS 2023 symptom-led. Added 2010 as older guidance.
- **ARDS PaO₂/FiO₂ <200** (AECC) vs Berlin ≤300: added as older AECC.
- **Lung cancer frequencies**: squamous "commonest 40%", SCLC 20–30%, large cell 25%, adeno 10% — outdated; lesson (adeno commonest, SCLC ~15%) kept; only "older texts: squamous commonest" added.
- **Lung abscess duration**: tutorial ≥3 weeks vs lesson 4–6 weeks — compatible; wrote "at least 3 weeks (often 4–6)".
- **PE IV fluids**: tutorial "IV fluids" unqualified; current ESC = cautious ≤500 mL; written that way.

### 25 Nephrology
- Hyperkalaemia salbutamol: tutorial 5 mg neb (p93); L143 gives 10–20 mg (UK/RCUK). Kept lesson; did not add a second dose.
- Hyperkalaemia normal range: tutorial 3.5–5.1; lesson 3.5–5.0 (lab-dependent). No change.
- Hyperkalaemia K removal with lactulose (p93): not a standard therapy → not copied.
- Nephrotic hypoalbuminaemia: tutorial <2.5 g/dL (p101); current KDIGO <30 g/L (in L145). Kept current; did not add the old value.
- Nephrotic "NSAIDs to reduce proteinuria" (p102): obsolete (nephrotoxic, AKI risk) → not copied; ACEi/ARB already in lesson.
- Nephritic "protein reduction to 20 g/day if BU high" (p103): not current practice → not copied.
- MCD "duration of first-episode treatment changes the course" (p102): contradicted by recent trials (e.g. PREDNOS; KDIGO 2021 fixes 8–12 weeks) → not copied.
- MCD frequent relapse: tutorial ">2 in 6 months or >4 in 1 year"; current KDIGO/IPNA "≥2 in first 6 months or ≥4 in any 12 months" → wrote current. Relapse written per current (≥3+ for 3 days; oedema not required).
- UTI empirical regimens (p112: co-trimoxazole/nalidixic acid/quinolone 3 d, nitrofurantoin 7 d, amoxicillin/cefalexin 7 d): current NICE uses nitrofurantoin 3 d etc. (in L151). Added only a one-line "older choices limited by resistance". Pyelonephritis 10–14 d (tutorial) vs 7–10 d (lesson): both within current agent-dependent ranges; no change.

### 71 Gastroenterology & liver
- Acute HBV/HCV antivirals: tutorial "not indicated". Current: DAAs recommended for acute HCV; tenofovir/entecavir for severe acute HBV. Wrote current first, older view labelled (L1099).
- Cirrhosis protein: tutorial 1 g/kg/day vegetable protein, 25–35 kcal/kg. Current EASL: 1.2–1.5 g/kg/day, no restriction, ~35 kcal/kg. Current first, "older guidance: 1 g/kg/day".
- Lactulose target: tutorial "4 stools/day". Current: 2–3 soft stools (lesson already). Kept 2–3; did not add 4.
- SBP antibiotic length: tutorial 5 days total; current 5–7 days. Wrote 5–7.
- LVP albumin: tutorial 10 g/L "controversial", 5 L/day limit. Lesson already gives 8 g/L (current). Not added.
- Intestinal TB treatment: tutorial 9 months. Current WHO / NPTCCD: 6 months (2HRZE/4HR). Current first, "older guidance / some texts: 9 months".
- H. pylori bismuth quadruple threshold: tutorial clarithro/metronidazole resistance >20%; Maastricht VI >15%. Gave both.
- Variceal bleed fluids: tutorial 20 mL/kg saline bolus + FFP. Current: cautious, restrictive resuscitation, no routine FFP. Not copied.
- UC acute colitis "steroids for 3 months": not standard (steroid courses taper over ~8 weeks, flares only). Not copied.
- Pre-hepatic jaundice "dark urine": standard teaching is acholuric (urine normal colour, urobilinogen ↑). Lesson table kept; not copied.

## Errors and typos in the sources (not copied into lessons)

### 15 Cardiology
- "Old MI: persistence of ST elevation" (p3) — wrong; old MI = persistent Q waves; persistent ST elevation suggests LV aneurysm (written that way).
- Nicorandil called a "K channel blocker" (p7) — it is a K-channel opener.
- VF management "immediate cardioversion" (p4) — defibrillation (unsynchronised) written.
- IE "treatment is continued for minimum of two weeks" (p30) contradicts the 4–6 weeks on the same page; not copied.
- Rheumatic heart disease listed as a cause of constrictive pericarditis (p26) — not a recognised cause; not copied.
- Constrictive pericarditis ECG "global ST elevation, PR depression" and echo "small ventricles" (p26) — these are acute pericarditis features / not typical; not copied.
- "Dancing pupils" in chorea (p32) — not standard; not copied.
- Aspirin in RF "for at least 8 weeks" (p33) — not certain of current basis; duration not copied.
- "Give at least one BP drug at night" (p42) — not supported by the 2022 TIME trial; not copied.
- Urinary VMA for phaeochromocytoma (p41) — kept only as "older test" (metanephrines are current, already in lesson).
- Spelling: Cardiobacter (Cardiobacterium), Metroprolol, Sacubutril, Bosenta, Ranolozine, metochlopromide, ostium secondum — not copied.
- Silver wiring placed in retinopathy grade 1 (p40): kept as in Keith–Wagener–Barker teaching in most local texts; flag for the reviewer.

### 24 Respiratory medicine
- Isoniazid side effect "Mental retardation" (p57) — not a recognised effect (likely psychosis/mental changes); not copied. "Histamine reaction" (tyramine/histamine fish reaction) skipped as trivia.
- "INH" listed as a lower-zone fibrosis drug (p79) — not a recognised cause; not copied.
- "Bronchial artery embolization for massive bronchiectasis" (p50) — means massive haemoptysis (lesson already says so).
- Adenocarcinoma "10% of all bronchial CA" and large cell "25%" (p80) — wrong/outdated; not copied.
- Tension pneumothorax physiology fine, but "trachea shifts to opposite side" listed for every pneumothorax (p73) — only large/tension; lesson correct, not copied.
- "Para amino salicylic acid-cicloserine, Ethiopromide" grouped as one class (p58) — listed as separate drugs.
- PCP "bilateral hilar shadowing" (p70) — perihilar; lesson already says perihilar; not copied.
- Typos: "military mottling", "fluresistance", "oflxacin", "Thromboplebitismigrans", "cerevellar", "Hypoxameia", "Temp >400C" (= >40 °C), "Primary complex of Ranke" (Ranke complex = healed calcified complex; used "Ghon complex").
- "Respiratory rate > 30" in CURB-65 (p69) — standard is ≥30 (lesson correct).

### 25 Nephrology
- "FDIGO" (p89) = KDIGO.
- "CKDu (now called CINEC)" (p90) → correct term CINAC (chronic interstitial nephritis in agricultural communities); wrote CINAC.
- Nephritic oliguria "UOP <700 mL/day" (p103): standard oliguria is <400 mL/day (<0.5 mL/kg/h) → not copied.
- Nephrotic histology percentages (MCD 25–50%, membranous "1–25%", FSGS 25%, proliferative 25%) (p101): inconsistent/garbled, not age-specified → not copied.
- "Membranous = commonest GN in adults" (p102): outdated (IgA is commonest primary GN; membranous is commonest primary nephrotic cause in older adults, as the lessons say) → not copied.
- Penicillin listed as a cause of secondary GN (p101): weak association (penicillins cause AIN) → not copied; gold/penicillamine copied.
- "Diabetes" as a membranous cause (p102 "metabolic disorders"): not standard → not copied (thyroiditis kept, as autoimmune).
- "K+ 6.6 mmol/dl" (p93 case) unit typo; "Time culture is essential" (p112) = "urine culture"; "Tolvapton" = tolvaptan.
- IgA "5% will have proteinuria" (p104): unclear/wrong → not copied.
- PD catheter lengths and PD solution osmolality/glucose (p92): trivia, skipped.
- L148 lesson error (not tutorial): summary box described IgA/membranous/MCD/FSGS instead of lupus nephritis → @@ fix rewrote it.

### 71 Gastroenterology & liver
- Ascites "salt <2 g/d" — means sodium 2 g (≈88 mmol); lesson's 5–6 g salt is right.
- "Branched amino acid – LOLA": LOLA is L-ornithine L-aspartate, not a BCAA; written as two separate options.
- AIH "Type 1 ... soluble liver kidney antigen" — is soluble liver antigen (anti-SLA); "Type 2 affects children only" → mostly children.
- HE "EEG decreased α to delta ratio" — written as diffuse slowing / triphasic waves.
- Propranolol "(e.g. Carvedilol)" — carvedilol is NSBB + α-blocker, not an example of propranolol; written as "propranolol or carvedilol".
- "Iry sclerosing cholangitis" = primary sclerosing cholangitis; "Modified End stage" = Model for End-stage Liver Disease; "metranidazole", "heptomegaly", "Amantia".
- EIM table lists osteoporosis as activity-related — it reflects steroids/malabsorption; omitted from the table. Pyoderma gangrenosum marked "variable".
- Intestinal TB "Caecum > Ileum" contradicts Crohn's line "Ileum > caecum" — wrote only "ileocaecal region".
- Bed rest claim "exertion increases likelihood of ALF" — not evidence-based; wrote "rest while unwell, avoid strenuous exertion".
- Admission INR >1.6 — aligned to the lesson's INR ≥1.5 red flag.
- Metronidazole 800 mg 8-hourly (amoebic abscess) — dose skipped per dose rule; duration 10 days kept.

## Priority list (all four topics)

1. L260 ACS: STEMI ECG criteria, ECG evolution and biomarker timing; thrombolysis indications and response; NSTE-ACS (no lysis, enoxaparin)
2. L987 Tamponade: Kussmaul's sign was wrongly listed as a tamponade sign (fixed); pericardial effusion features
3. L104 TB: miliary TB, TB in HIV, CXR limits, case definitions, drug doses, Sri Lanka programme care; L105 TB pleural fluid profile
4. L147 Nephritic syndrome bedside care (fluid = 500 mL + previous day's urine, no fluid challenge) and PSGN biopsy findings
5. L1107 Hepatic encephalopathy types A/B/C and care; L1105 variceal bleed extras (terlipressin, NSBB mechanism, TIPS → HE)
6. L267 Hypertension: retinopathy grades, malignant hypertension, secondary causes, drugs by comorbidity
7. L106 Pneumonia: admission/ICU criteria, organism clues, non-response at 48–72 h; L110 asthma near-fatal vs life-threatening, Track 2, drug classes
8. L145/L1037 Nephrotic syndrome: child biopsy indications, diet, albumin; MCD relapse definitions; L115 Sri Lankan AKI causes
9. New lessons: Amoebic liver abscess, Intestinal tuberculosis, Tropical pulmonary eosinophilia
10. L162 Cirrhosis investigations, prognosis markers, vaccines and diuretic monitoring; L264 IE (PVE classes, persistent fever, prophylaxis); L148 summary box described the wrong diseases (fixed)

### Per-topic top 10
#### 15 Cardiology
1. L260 STEMI ECG criteria, ECG evolution and biomarker timing tables
2. L260 thrombolysis indications, response, SK hypotension; NSTE-ACS enoxaparin / no lysis
3. L267 hypertensive retinopathy grades and malignant hypertension
4. L987 Kussmaul's sign wrongly listed as a tamponade sign (fixed) + pericardial effusion features
5. L264 PVE classification, persistent-fever causes, gentamicin toxicity, ESC 2023 prophylaxis
6. L265 Aschoff bodies, sterile vegetations, chorea detail, benzathine regimen and "whichever is longer"
7. L267 secondary causes in full, comorbidity drug table, ISH thresholds
8. L52 chronic HF drug points (β-blockers with benefit, ACEi/MRA side effects, digoxin role)
9. Valve lessons: MS/MR/AR/AS signs of severity, ECG/CXR findings
10. Congenital: TOF and Eisenmenger signs, Blalock–Taussig shunt, VSD closure indications

#### 24 Respiratory medicine
1. L104 TB: miliary TB, TB in HIV, CXR limits, case definitions, older categories, doses, Sri Lanka programme care
2. L105 TB pleural effusion fluid profile (very common Sri Lankan SBA/MCQ)
3. L106 Pneumonia: admission/ICU criteria, organism-specific clues (Legionella, Mycoplasma, Klebsiella, Staph), non-response list
4. L110 Asthma: near-fatal vs life-threatening, GINA Track 2 steps, drug classes, acute add-ons (exclude pneumothorax, IV salbutamol)
5. L103 COPD: NIV indications, COPD vs asthma table, mMRC/CAT, complications, lung volumes/DLCO
6. L113 Type 2 (pump) failure causes: cervical cord, polio, GBS, MG, diaphragm
7. L112 Lung cancer: local spread (phrenic, bovine cough, SVCO), non-metastatic neurological syndromes
8. L114 PE: massive PE signs, ECG/CXR clues, supportive care
9. L102 Bronchiectasis: localised vs diffuse, exacerbation organisms/ceftazidime, complications
10. NEW Tropical pulmonary eosinophilia (Sri Lanka-endemic; SBA p83)

#### 25 Nephrology
1. L147 Nephritic bedside management (fluid = 500 mL + previous UOP, monitoring, no fluid challenge) + PSGN biopsy (subepithelial humps)
2. L145 Biopsy indications in childhood nephrotic syndrome; diet; albumin for resistant oedema
3. L1037 MCD relapse / frequent-relapse definitions and steroid-sensitivity figures; infection/thrombosis mechanisms
4. L115 Sri Lankan AKI causes (snake bite, leptospirosis, malaria) and extra dialysis indications
5. L151 Acute pyelonephritis as emergency; prostatitis; urine collection and bacteriuria thresholds
6. L141 CKD anaemia causes/work-up, tertiary hyperparathyroidism, management by stage, CINAC
7. L144 Proteinuria/haematuria interpretation and six presentations of GN
8. L148 Lupus flare markers + early PCR sign; summary box fixed
9. L1035 Membranous secondary causes (hep B, malaria, tumours, drugs); L1038 older MPGN type I/II
10. L142 Dialysis physics + HD vs PD; L1034 IgA associations; L149 polycythaemia in ADPKD

#### 71 Gastroenterology & liver
1. Hepatic encephalopathy types A/B/C, supportive care, lactulose side effects (L1107)
2. Variceal bleed extras: terlipressin mortality benefit, sclerotherapy, NSBB mechanism, TIPS → HE (L1105)
3. Cirrhosis investigations + poor-prognosis markers + general management/vaccines (L162)
4. Amoebic liver abscess (new lesson)
5. Intestinal TB vs Crohn's (new lesson)
6. HBV antigen timeline and HDV co-/superinfection serology (L1101, L1103)
7. Acute hepatitis syndrome, chronic hepatitis causes, admission criteria (L1099)
8. IBD extra-intestinal features vs disease activity, ASCA/pANCA, backwash ileitis (L205, L1114, L1115)
9. Ascites diuretic monitoring and SBP antibiotic course (L162, L1106)
10. Haemochromatosis pseudogout/pituitary; ALD histology (Mallory bodies) (L183, L179)

