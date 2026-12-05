# Psychiatry topics 1–4 — new lessons (built 2026-11-29)

New course (hidden, created by `0-psychiatry-course-topics.sql`). This file: `~/Desktop/updates/psychiatry/1-psychiatry-topics-1-4.sql` — 9 subtopics, **57 lessons, 456 cards**. Not imported live; never run on `lms_db`.

**Test (scratch DB `psy14_scratch`, copy of lms_db):** file 0 then this file, twice → run 1 added 66 rows (9 subtopics + 57 lessons), run 2 added 0; all note_data valid JSON; topic/course lesson_count and subtopic_count match; content_version raised once per run; no banned words; no DELETE/DROP/TRUNCATE/ALTER.

**Sources:** *Core* = the basic concepts / delirium / dementia / schizophrenia / bipolar PDF (pages `main pN`, SBA items Q1–Q32 on p35–44; the OSCE boxes on p9/14/19/28/34 are blank). *Textbook* = the 2021 psychiatry PDF chapters (schizophrenia + delusional disorder + morbid jealousy, bipolar, delirium, dementia, psychiatric emergencies p117–122, lithium p159–161; `tb_*`). *Exam focus only* = the question PDF (Q1–Q600, `qbook`), the important-topics checklist and the past-paper discussion (no items on these topics). No question is copied into lessons.

**Independent audit (fresh agents, read-only):** Core 586 facts → 579 present, 7 present-corrected, **0 missing**. Textbook 1007 facts → 966 present, 10 corrected, 31 'missing' → the 9 content items were then added (aggression definition/steps/collateral checklist, onset peaks 20/33, trial-length labels); the remaining 22 are drug doses left out on purpose (dose rule: haloperidol ceilings, AChEI/memantine start/target table, rapid-tranquillisation doses), plus 'insulin resistance' and 'cause unknown in 75%' in delirium, judged unreliable.

## Lesson list (teaching order; sort_order in 1000 gaps per topic)

### Basic Concepts & Mental State Examination
| sort | Subtopic | Lesson | Cards |
|---|---|---|---|
| 1000 | Psychopathology | Delusions | 8 |
| 2000 | Psychopathology | Thought interference & passivity phenomena | 9 |
| 3000 | Psychopathology | Hallucinations | 10 |
| 4000 | Psychopathology | Illusions, pseudohallucinations, depersonalisation & derealisation | 8 |
| 5000 | Psychopathology | Formal thought disorder | 7 |
| 6000 | Psychopathology | Mood & affect | 7 |
| 7000 | Psychopathology | Catatonia & abnormal movements | 7 |
| 8000 | Psychopathology | Insight & judgement | 8 |
| 9000 | Mental state examination | Principles, appearance & behaviour | 9 |
| 10000 | Mental state examination | Speech, mood & affect | 7 |
| 11000 | Mental state examination | Thought & perception | 7 |
| 12000 | Mental state examination | Cognition, insight & judgement | 7 |
| 13000 | Mental state examination | Bedside cognitive tests | 8 |
| 14000 | Mental state examination | Documentation & OSCE approach | 7 |

### Delirium & Dementia
| sort | Subtopic | Lesson | Cards |
|---|---|---|---|
| 1000 | Delirium | Definition & diagnostic criteria | 7 |
| 2000 | Delirium | Causes & risk factors | 7 |
| 3000 | Delirium | Clinical features & subtypes | 7 |
| 4000 | Delirium | Assessment & differential diagnosis | 8 |
| 5000 | Delirium | Management & prevention | 7 |
| 6000 | Dementia | Definition, epidemiology & classification | 7 |
| 7000 | Dementia | Clinical features & assessment | 8 |
| 8000 | Dementia | Alzheimer's disease | 9 |
| 9000 | Dementia | Vascular dementia | 9 |
| 10000 | Dementia | Lewy body dementia | 7 |
| 11000 | Dementia | Frontotemporal dementia | 8 |
| 12000 | Dementia | Normal pressure hydrocephalus | 7 |
| 13000 | Dementia | Reversible & rarer causes | 7 |
| 14000 | Dementia | Depressive pseudodementia | 7 |
| 15000 | Dementia | Drug treatment of cognitive symptoms | 7 |
| 16000 | Dementia | Behavioural & psychological symptoms and care | 9 |

### Schizophrenia & Psychosis
| sort | Subtopic | Lesson | Cards |
|---|---|---|---|
| 1000 | Schizophrenia | Clinical features & symptom domains | 9 |
| 2000 | Schizophrenia | First-rank symptoms | 8 |
| 3000 | Schizophrenia | Epidemiology & aetiology | 8 |
| 4000 | Schizophrenia | Diagnosis & subtypes | 8 |
| 5000 | Schizophrenia | Assessment, differential diagnosis & risk | 8 |
| 6000 | Schizophrenia | Prognosis | 8 |
| 7000 | Treatment | Acute phase & hospital admission | 9 |
| 8000 | Treatment | First- and second-generation antipsychotics | 8 |
| 9000 | Treatment | Antipsychotic side effects & monitoring | 8 |
| 10000 | Treatment | Clozapine & treatment-resistant schizophrenia | 8 |
| 11000 | Treatment | Maintenance, depot & rehabilitation | 8 |
| 12000 | Other psychotic disorders | Delusional disorder | 8 |
| 13000 | Other psychotic disorders | Morbid jealousy | 8 |
| 14000 | Other psychotic disorders | Schizoaffective disorder | 8 |
| 15000 | Other psychotic disorders | Acute and transient psychotic disorder | 8 |
| 16000 | Other psychotic disorders | Organic and substance-induced psychosis | 8 |

### Bipolar Disorder & Mania
| sort | Subtopic | Lesson | Cards |
|---|---|---|---|
| 1000 | Bipolar affective disorder | Classification, epidemiology & aetiology | 9 |
| 2000 | Bipolar affective disorder | Mania | 8 |
| 3000 | Bipolar affective disorder | Hypomania | 8 |
| 4000 | Bipolar affective disorder | Cyclothymia | 8 |
| 5000 | Bipolar affective disorder | Mixed features & rapid cycling | 8 |
| 6000 | Bipolar affective disorder | Assessment, differential diagnosis & prognosis | 12 |
| 7000 | Treatment | Acute mania | 9 |
| 8000 | Treatment | Bipolar depression | 8 |
| 9000 | Treatment | Maintenance & prophylaxis | 8 |
| 10000 | Treatment | Lithium | 10 |
| 11000 | Treatment | Valproate, carbamazepine & lamotrigine | 8 |

## Coverage — every source page / item → lesson

### Basic Concepts & Mental State Examination
| Source page / item | Lesson title | Covered how (card heading) |
|---|---|---|
| main p2 — 1. Introduction | Principles, appearance & behaviour | Definition; General principles |
| main p2 — 2.1 Delusion definition, cultural beliefs | Delusions | Definition |
| main p2 — content types: persecutory, grandiose, reference, somatic, nihilistic, erotomanic, jealousy (+examples) | Delusions | T: Types by content |
| main p3 — control delusions; thought insertion/withdrawal/broadcasting | Thought interference & passivity phenomena | Definition; T: Thought interference |
| main p3 — 3.1 Hallucination definition, key features | Hallucinations | Definition |
| main p3 — auditory 2nd/3rd person, running commentary | Hallucinations | B: Auditory hallucinations; Clinical features |
| main p3 — visual (simple/complex, organic, intoxication, withdrawal), olfactory (TLE), gustatory, tactile/formication (cocaine), somatic | Hallucinations | T: Types by sensory modality; Clinical features |
| main p4 — 4. Illusion (coat example), pseudohallucination (veteran example) | Illusions, pseudohallucinations, depersonalisation & derealisation | Definition; Illusions; Pseudohallucinations; T: Telling perceptual disturbances apart |
| main p4 — 5.1 Thought disorder: derailment/LOA, flight of ideas, blocking | Formal thought disorder | Definition; T: Abnormalities of thought form and stream; Clinical features |
| main p4 — 5.2 Insight complete/partial/absent | Insight & judgement | Clinical features (simplified grading) |
| main p4 — 5.3 Judgement | Insight & judgement | Definition; Judgement |
| main p4 — 6. Clinical importance (psychiatric vs organic, diagnostic markers, risk) | Delusions; Hallucinations | Clinical importance; Clinical features / Exam focus |
| main p5 — MSE introduction, complement to history, snapshot | Principles, appearance & behaviour | Definition |
| main p5 — 2. General principles (first contact, observation, verbal, collateral, quiet/private/safe) | Principles, appearance & behaviour | General principles |
| main p5 — 3.1 general appearance, signs of illness, behavioural cues, facial expression (depression/anxiety/parkinsonism), retardation | Principles, appearance & behaviour | T: Appearance; Facial signs & behavioural cues; T: Behaviour and motor activity |
| main p6 — agitation, tremors, tics, myoclonus, stereotypies, mannerisms, catatonic signs, EPS, social behaviour | Principles, appearance & behaviour; Catatonia & abnormal movements | T: Behaviour and motor activity; T: Catatonic signs; T: Other abnormal movements in the MSE |
| main p6 — 3.2 Speech: spontaneity, rate, volume, quantity, coherence/clarity | Speech, mood & affect | Speech: what to assess; T: Speech findings |
| main p6 — 3.3 Mood subjective/objective + 7 categories; affect range/stability/reactivity | Mood & affect; Speech, mood & affect | T: Types of mood; T: Describing affect; Mood in the MSE; Affect in the MSE |
| main p7 — congruity | Mood & affect; Speech, mood & affect | T: Describing affect; Affect in the MSE |
| main p7 — 3.4 thought form list (flight, LOA, tangentiality, circumstantiality, blocking, perseveration, neologisms) | Formal thought disorder; Thought & perception | T: Abnormalities of thought form and stream; Thought form in the MSE |
| main p7 — thought content: delusion list incl. guilt, bizarre, misidentification, thought possession, passivity | Delusions; Thought interference & passivity phenomena; Thought & perception | T: Types by content; Classification; T: Passivity experiences; Thought content: delusions |
| main p7 — obsessions, overvalued ideas, phobias, suicidal/homicidal thoughts (plan, intent, means) | Thought & perception | Thought content: other abnormalities; Risk thoughts |
| main p7 — 3.5 perception: hallucinations, illusions, depersonalisation, derealisation | Thought & perception; Illusions… | Perception in the MSE; Depersonalisation & derealisation |
| main p7–8 — 3.6 cognition: orientation, attention (serial 7s, months backward), memory (immediate/recent/remote), abstraction, general knowledge | Cognition, insight & judgement | Cognitive domains in the MSE; F: Quick bedside cognition sequence |
| main p8 — 3.7 graded insight 1–4 | Insight & judgement; Cognition, insight & judgement | T: Grading insight; Insight |
| main p8 — 3.8 judgement | Insight & judgement; Cognition, insight & judgement | Judgement |
| main p8 — 4. Documentation principles + worked example | Documentation & OSCE approach | Principles of documentation; T: Example MSE entry |
| main p8–9 — 5. Clinical importance (diagnosis, risk, baseline, monitoring, urgent: suicidal intent, command hallucinations) | Documentation & OSCE approach | Clinical importance |
| main p9 — OSCE box (blank) | Documentation & OSCE approach | F: OSCE MSE station flow; OSCE tips (written from scratch) |
| main p21 — FRS table (audible thoughts, voices arguing/commenting; thought interference; passivity made feelings/impulses/actions/somatic; delusional perception) | Thought interference & passivity phenomena | B: First-rank symptoms (ABCD); T: Passivity experiences; Diagnostic significance |
| tb_schizophrenia p4 — positive symptoms: LOA, neologisms, word salad | Formal thought disorder | T: Abnormalities…; Clinical features |
| tb_schizophrenia p5 — primary delusions list, control, possession of thought; AH 2nd/3rd person, thought echo, running commentary | Delusions; Thought interference…; Hallucinations | Classification; T: Thought interference; B: Auditory hallucinations |
| tb_schizophrenia p6 — catatonic schizophrenia signs | Catatonia & abnormal movements | T: Catatonic signs; Causes & associations |
| tb_bipolar p22 — 7 types of mood | Mood & affect | T: Types of mood |
| tb_dementia p41 — MMSE bands 21–24 / 10–20 / ≤9 | Bedside cognitive tests | Interpreting the MMSE |
| tb_dementia p45 — evaluation scales (NuCOG, ADAS-Cog, CAMCOG, Hopkins, 6-CIT, GPCOG, 7-min, MoCA>MMSE for MCI, MOUSEPAD, BEHAVE-AD, Bristol, DAD, Hamilton, Cornell) | Bedside cognitive tests | T: Other bedside tools; Detailed scales in specialist assessment |
| tb_delirium p36 — screening (MSE, clock, AMTS, MMSE), CAM 94%/89% nursing 4 questions, AMTS 10 items 2-point drop, MDAS | Bedside cognitive tests | Delirium tools; ::flow CAM diagnostic algorithm; T: Other bedside tools |
| Q1 nihilistic delusion | Delusions | Exam focus |
| Q2 grief — thought echo needs referral | Hallucinations; Thought interference… | N: Hallucinations that are often normal; Exam focus |
| Q3, Q4 3rd-person AH | Hallucinations | Exam focus |
| Q5 thought broadcasting | Thought interference… | Clinical features; Exam focus |
| Q6 flight of ideas | Formal thought disorder | B: Clang associations; Exam focus |
| Q7 positive symptoms (word salad etc.) | Formal thought disorder | Clinical features (detail in t3) |
| Q8 morbid jealousy delusional feature | Delusions | Exam focus |
| Q9 derealisation | Illusions… | Exam focus |
| Q10 olfactory aura → temporal lobe | Hallucinations | Clinical features (sticky); Exam focus |
| Q11 thought echo as FRS | Thought interference… | Exam focus |
| Q21 delusion of reference | Delusions | Exam focus |
| Q22 pentagons → constructional apraxia | Bedside cognitive tests | Interpreting the MMSE; Exam focus |
| Q26 MoCA most useful tool | Bedside cognitive tests | Purpose of cognitive testing; Exam focus |
| Q29 nihilistic delusion + forgetting → dementia | Delusions | Exam focus |
| qbook §1 psychosis vs neurosis, normality, classification, defences | Insight & judgement; Principles, appearance & behaviour | T: Psychosis versus neurosis; N: Defence mechanisms; Normal or abnormal?; ::table Psychiatric classification systems |
| qbook §1 perception points | Hallucinations; Illusions… | B: Disorders of perception; Differential diagnosis; Illusions; Exam focus |
| qbook §1 thought form/stream | Formal thought disorder | Definition; Exam focus |
| qbook §1 delusions, overvalued ideas | Thought & perception | ::table Delusion facts examiners test; Exam focus |
| qbook §1 obsessions, intrusive thoughts, hoarding | Thought & perception | Thought content: other abnormalities |
| qbook §1 insight, capacity | Insight & judgement | Clinical features; Judgement; Exam focus |
| qbook §1 depersonalisation/derealisation (ICD-11 dissociative) | Illusions… | ::table Causes…; Exam focus |
| qbook §1 affect, motor signs, catatonia ECT/lorazepam | Mood & affect; Catatonia & abnormal movements | Clinical features; Management; Exam focus |
| qbook §1 memory and amnesia; orientation, digit span | Cognition, insight & judgement | Memory & amnesia; T: Interpreting cognitive findings |
| qbook §1 MSE and interviewing (facial signs, rapport, premorbid personality, mute patient) | Principles, appearance & behaviour; Catatonia…; Documentation & OSCE approach | Facial signs; Rapport & interviewing; Assessing the mute patient |
| qbook §1 cognitive testing and psychometrics | Bedside cognitive tests | Interpreting the MMSE; Detailed scales; Investigations |

### Delirium & Dementia
| Source page / item | Lesson title | Covered how (card heading) |
|---|---|---|
| main p10 introduction (definition, core features, older terms, hospitalised/elderly/ICU, emergency) | Definition & diagnostic criteria | Definition |
| main p10 epidemiology table (10–20%, ICU 30–80%, elderly/postop/ICU, mortality 25–33% at 1 y) | Definition & diagnostic criteria | Epidemiology |
| main p10 DSM-5 criteria A–E | Definition & diagnostic criteria | T: DSM-5-TR criteria A–E |
| main p11 clinical features (onset, sundowning, core symptoms list, reversibility) | Clinical features & subtypes | Clinical features |
| main p11 subtypes table (hyper/hypo/mixed, DTs, elderly missed, mixed commonest) | Clinical features & subtypes | B: Psychomotor subtypes; T: Hyperactive versus hypoactive |
| main p11 aetiology 1–5 (medical, substance, medication, neurological, postoperative) | Causes & risk factors | T: Precipitating causes by system |
| main p11–12 pathophysiology (↓ACh, ↑DA, cytokines, neuronal stress) | Causes & risk factors | Pathophysiology; also Definition & diagnostic criteria F: Why the brain fails |
| main p12 risk factors predisposing/precipitating | Causes & risk factors | Causes & risk factors |
| main p12 differential (dementia, psychosis, depression) | Assessment & differential diagnosis | Differential diagnosis |
| main p12 complications (falls, aspiration, pressure sores, stay, decline, mortality) | Clinical features & subtypes | Complications |
| main p12 management general + non-pharmacological list | Management & prevention | Management; Non-pharmacological care |
| main p12–13 pharmacological (haloperidol 0.5–1 mg, avoid in PD/DLB, atypicals, benzodiazepines for withdrawal, avoid otherwise) | Management & prevention | Pharmacological treatment |
| main p13 monitoring; prognosis | Management & prevention | Monitoring; Prognosis |
| main p13 MCQ points (infection commonest, visual hallucinations, ↓ACh, acute+fluctuating, hypoactive missed/worse, haloperidol vs quetiapine) | L2, L3, L4, L5 | Exam focus cards of Causes, Clinical features, Assessment, Management |
| main p14 delirium vs dementia table | Assessment & differential diagnosis | Diagnosis (embedded table Delirium versus dementia) |
| main p14 drugs & delirium table | Causes & risk factors | T: Drugs that cause delirium |
| main p14 OSCE box (blank) | Assessment & differential diagnosis | OSCE approach (written new) |
| main p15 dementia introduction | Definition, epidemiology & classification; Clinical features & assessment | Definition; Clinical features (distinction from delirium) |
| main p15 epidemiology table (5–8%, doubling, sex, onset <60 exceptions, burden) | Definition, epidemiology & classification | Epidemiology |
| main p15 aetiology primary vs secondary lists | Definition, epidemiology & classification | T: Primary and secondary dementias; details in Reversible & rarer causes |
| main p16 core clinical features (memory, language, executive, visuospatial, personality, neuropsychiatric, motor) | Clinical features & assessment | Clinical features |
| main p16 characteristic features by type table | Alzheimer's / Vascular / Lewy / FTLD / NPH lessons | Clinical features cards of each; VaD vs AD table; DLB comparison table; FTD vs AD table |
| main p16 investigations core (CBC, ESR, renal/liver, TFT, B12/folate, Ca, glucose, syphilis/HIV, MRI, MMSE/MoCA) | Clinical features & assessment | Investigations |
| main p17 supportive imaging (AD MRI/PET, VaD MRI, DLB SPECT/PET occipital) | Clinical features & assessment (+ each type lesson) | Investigations (embedded table Supportive imaging findings) |
| main p17 management general principles | Behavioural & psychological symptoms and care | Management |
| main p17 AChEIs (agents, indications, side effects), memantine | Drug treatment of cognitive symptoms | T: The four drugs; Indications; Complications |
| main p17 neuropsychiatric drugs (antipsychotics, SSRIs, avoid benzodiazepines) | Behavioural & psychological symptoms and care | Pharmacological treatment |
| main p17 non-pharmacological list + caregiver education/respite | Behavioural & psychological symptoms and care | Management; Carer support |
| main p18 prognosis (progressive, AD 8–10 y, faster VaD/DLB/mixed, burden) | Alzheimer's disease; Behavioural & psychological symptoms and care | Prognosis (both) |
| main p18 MCQ points (AD commonest, stepwise VaD, DLB triad, reversible first, donepezil, memantine, DLB sensitivity) | L6, L8, L9, L10, L13, L15 | Exam focus cards |
| main p19 dementia vs delirium table | Assessment & differential diagnosis | Diagnosis (embedded table, merged with p14 and tb p37) |
| main p19 pharmacological table (donepezil once daily, rivastigmine patch, galantamine nicotinic, memantine combine) | Drug treatment of cognitive symptoms | T: The four drugs |
| main p19 OSCE box (blank) | Clinical features & assessment | OSCE approach (written new) |
| tb_delirium p32 definition, 4 weeks, up to 6 months (liver, carcinoma, SBE) | Definition & diagnostic criteria | Definition; Course & duration |
| tb_delirium p32 ICD-10 a–e, rapid, diurnal, <6 months | Definition & diagnostic criteria | Diagnostic criteria |
| tb_delirium p32 DDx a–f (dementia, ATPD, schizophrenia, alcohol/amphetamine, withdrawal, mania) | Assessment & differential diagnosis | Differential diagnosis |
| tb_delirium p33 predisposing (age, dementia 30%, comorbidity, alcohol, male, sensory) | Causes & risk factors | Causes & risk factors |
| tb_delirium p33–34 precipitant table (CNS, metabolic, systemic incl. cerebral malaria, altitude; medications incl. NMS/serotonin; cardiac; pulmonary; endocrine; haematological; postoperative; renal incl. SIADH; hepatic; neoplasm; drugs of abuse; toxins/heavy metals/aluminium) | Causes & risk factors | T: Precipitating causes by system |
| tb_delirium p34 multifactorial 16% / 27% / 90%, unknown up to 75% | Causes & risk factors | Causes & risk factors |
| tb_delirium p35 inattention 97% | Clinical features & subtypes | Clinical features |
| tb_delirium p35 subtypes (hyper 25%, hypo >50%, mixed) + symptom table | Clinical features & subtypes | B: Psychomotor subtypes; T: Hyperactive versus hypoactive features |
| tb_delirium p35 sundowning, morning 47% vs 37% | Clinical features & subtypes | Examination findings |
| tb_delirium p36 screening/diagnosis/severity (MSE, clock, AMTS, MMSE, CAM 94/89, AMTS 2-point drop, MDAS) | Assessment & differential diagnosis | Screening & rating tools |
| tb_delirium p36 establishing diagnosis (commoner on medical units; psychiatric vs delirium) | Definition & diagnostic criteria; Assessment & differential diagnosis | Epidemiology; Differential diagnosis callout; T: Delirium versus primary psychiatric illness and intoxication |
| tb_delirium p37 intoxication vs delirium | Assessment & differential diagnosis | T: Delirium versus primary psychiatric illness and intoxication |
| tb_delirium p37 dementia vs delirium table (onset, duration, attention, memory, speech, sleep, thoughts, awareness, alertness) | Assessment & differential diagnosis | Diagnosis (embedded table) |
| tb_delirium p38 management (setting, staff education, treat cause e.g. SDH, communication, family, medication review, environment) | Management & prevention | Management |
| tb_delirium p38 haloperidol (drug of choice, smaller dose elderly, QT/anticholinergic/EPS, tail off), SGAs never depot, benzodiazepines (alcohol withdrawal, lorazepam paradoxical) | Management & prevention | Pharmacological treatment |
| tb_delirium p38 re-evaluate, follow up, assess for dementia | Management & prevention | Management |
| tb_delirium p39–40 prevention (cognition/orientation incl. 24-h clock, sleep, immobility, sensory, dehydration/constipation incl. HF/CKD, hypoxia, infection) | Management & prevention | Prevention |
| tb_dementia p41 MMSE bands 21–24 / 10–20 / ≤9 | Clinical features & assessment | Cognitive assessment tools |
| tb_dementia p41 Latin origin, definition, domains, consciousness preserved, delirium concurrence, MCI, a–e | Definition, epidemiology & classification | Definition |
| tb_dementia p41–42 classical features 1–9 | Clinical features & assessment | T: Classical features of dementia (management side in BPSD lesson Definition) |
| tb_dementia p42 ICD-10 guidelines (memory, thinking, flow of ideas, processing, clear consciousness, 6 months) | Definition, epidemiology & classification | Diagnostic criteria |
| tb_dementia p42 DDx (pseudodementia, delirium, mental retardation) | Definition, epidemiology & classification; Clinical features & assessment; Depression presenting with memory loss | Diagnostic criteria; Differential diagnosis; Definition |
| tb_dementia p43 epidemiology (1% 65–74, 10% 75+, doubling 5.1 y, 30–50% 85+) | Definition, epidemiology & classification | Epidemiology |
| tb_dementia p43 AD (commonest, genetic, F>M, plaques, tangles, Hirano bodies) | Alzheimer's disease | Causes & risk factors; Pathophysiology |
| tb_dementia p43 FTD (behaviour, social awareness, decreased speech, primitive reflexes, incontinence) | Frontotemporal lobar degeneration | Clinical features |
| tb_dementia p43 VaD (2nd, M>F, acute onset, small strokes) | Vascular cognitive impairment | Epidemiology; Clinical features; Causes & risk factors |
| tb_dementia p43 Parkinson's disease, DLB (early falls, parkinsonism, VH) | Lewy body disease | Definition; Clinical features |
| tb_dementia p43–44 Huntington's, Wilson's, pseudodementia, later-life schizophrenia, NPH, B12/folate, hypothyroidism, tumour, boxer's, post-traumatic, SDH, CJD, AIDS, neurosyphilis, MS, alcohol, heavy metals, irradiation, anticholinergic pseudodementia, CO | Reversible & rarer causes (overview in Definition, epidemiology & classification B: Wider aetiological groups; NPH lesson) | T: Treatable and potentially reversible causes; Rarer degenerative and genetic causes; Prion disease; Traumatic, toxic and other causes |
| tb_dementia p45 evaluation a–e | Clinical features & assessment | F: Evaluation of dementia |
| tb_dementia p45 scales (NUCOG, ADAS-Cog, CAMCOG, HVLT, 6-CIT, GPCOG, 7-minute screen, MoCA > MMSE for MCI, MOUSEPAD, BEHAVE-AD, Bristol, DAD, Hamilton, Cornell), MRI/CT | Clinical features & assessment | Cognitive assessment tools; Investigations |
| tb_dementia p46 three aspects of medical management | Drug treatment of cognitive symptoms | Management |
| tb_dementia p46 non-drug: safety (falls, accidents, fire), reorientation, calendars, minimising relocation, environment, assistive technology, OT/psychologist | Behavioural & psychological symptoms and care | Management |
| tb_dementia p46 learning disability (AMPS, DMR, Dalton's BPT) | Behavioural & psychological symptoms and care | Management |
| tb_dementia p46 lowest acquisition cost; alternative by side effects, concordance, comorbidity, interactions | Drug treatment of cognitive symptoms | Management |
| tb_dementia p47 AChEIs (early, AD and vascular, mild–moderate, behaviour, adverse effects, donepezil fewer, BPSD, severe AD/VaD/LBD) | Drug treatment of cognitive symptoms | Indications; Complications; Management |
| tb_dementia p47 memantine (MMSE 3–14, neuroprotective in theory, moderate–severe) | Drug treatment of cognitive symptoms | T: The four drugs; F: How the drugs work |
| tb_dementia p47 dose table | Drug treatment of cognitive symptoms | T: The four drugs (donepezil 5→10 mg pattern only; titration pattern for others, no numbers) |
| Q22 pentagons | Clinical features & assessment | Cognitive assessment tools (embedded MMSE table); Exam focus |
| Q23 attention in febrile confusion | Clinical features & subtypes; Assessment & differential diagnosis | Exam focus (both) |
| Q24 dementia + 3 days confusion/ghosts → exclude delirium | Assessment & differential diagnosis; Behavioural & psychological symptoms and care | Diagnosis; Exam focus (both) |
| Q25 delirium features (sleep–wake, lucid intervals, clouding, tactile hallucinations, recent memory) | Clinical features & subtypes | Clinical features; Exam focus |
| Q26 most useful tool for dementia diagnosis | Clinical features & assessment | Exam focus |
| Q27 sudden then stepwise, HTN/dyslipidaemia | Vascular cognitive impairment | Exam focus |
| Q28 / Q31 widow(er), 6 months forgetful, alert but disoriented | Depression presenting with memory loss | Differential diagnosis; Exam focus |
| Q29 rotten bowels + forgetting names | Depression presenting with memory loss | Differential diagnosis; Exam focus |
| Q30 wandering searching for dead husband | Behavioural & psychological symptoms and care | Wandering; Exam focus |
| Q32 gradual forgetfulness, ADLs, newspaper/bread, long-term antidepressant | Depression presenting with memory loss | Differential diagnosis; Exam focus |
| qbook section 2 (delirium definition/features/causes/management, DTs, Wernicke–Korsakoff, dementia general, AD, VaD, drugs/BPSD) and memory/orientation/cognitive-testing points | All 16 lessons | Exam focus cards; Alcohol-related delirium (L2); Wernicke–Korsakoff syndrome (L13); Checks before AChEI table (L15) |

### Schizophrenia & Psychosis
| Source page / item | Lesson title | Covered how (card heading) |
|---|---|---|
| main p2 — delusional jealousy (Othello syndrome) definition | Morbid jealousy | Definition |
| main p20 — introduction (severe chronic disorder of thought, perception, emotion, behaviour; FRS exam-important) | Clinical features & symptom domains | Definition; History of the concept |
| main p20 — positive symptoms (delusions, hallucinations, disorganised speech, disorganised/catatonic behaviour) | Clinical features & symptom domains | Clinical features; Positive versus negative symptoms |
| main p20 — negative symptoms (flattening, alogia, avolition, anhedonia, asociality) | Clinical features & symptom domains | Clinical features (+ mnemonic); Positive versus negative symptoms |
| main p20 — cognitive symptoms; predictors of functional outcome | Clinical features & symptom domains | Clinical features; Exam focus |
| main p21 — FRS table (auditory, thought interference, passivity, delusional perception + examples) | First-rank symptoms | The first-rank symptoms (table) |
| main p21 — epidemiology (0.7%, incidence 15–30/100,000, equal sex, male 20–24 vs female 26–30, childhood) | Epidemiology & aetiology | Epidemiology |
| main p21 — genetics (MZ 40–50%, DZ 10–15%, first-degree 10×) | Epidemiology & aetiology | Causes & risk factors; Genetic risk by relationship |
| main p21 — neurodevelopment (maternal infection, malnutrition, hypoxia, LBW) | Epidemiology & aetiology | Causes & risk factors; Stress-vulnerability model |
| main p21 — dopamine (mesolimbic ↑, mesocortical ↓), glutamate/NMDA, GABA | Epidemiology & aetiology | Pathophysiology (+ four dopamine pathways table) |
| main p21 — environment (urban, migration, cannabis, trauma) | Epidemiology & aetiology | Causes & risk factors |
| main p22 — ICD-10 subtypes (paranoid, hebephrenic, catatonic, undifferentiated, residual) | Diagnosis & subtypes | ICD-10 subtypes (table) |
| main p22 — ICD-10 criteria (≥1 / ≥2 groups, ≥1 month) | Diagnosis & subtypes | Diagnostic criteria |
| main p22 — DDx: schizoaffective, bipolar with psychosis, substance-induced (resolves with abstinence), organic | Assessment, differential diagnosis & risk; Schizoaffective disorder; Organic and substance-induced psychosis | Differential diagnosis; Telling the psychotic disorders apart; Definition |
| main p23 — better/poor prognosis lists; suicide ~10% | Prognosis | Prognostic factors (table); Prognosis (suicide corrected to ~5%) |
| main p23 — acute phase (hospitalisation, SGA preferred, benzodiazepines, monitor) | Acute phase & hospital admission | Management |
| main p23 — maintenance (1–2 years first episode, lifelong recurrent; psychoeducation, CBTp, social skills, supported employment) | Maintenance, depot & rehabilitation | Management; Rehabilitation |
| main p23 — TRS: clozapine after ≥2 failed trials | Clozapine & resistant schizophrenia | Definition |
| main p23 — MCQ: auditory/3rd-person commonest; clozapine agranulocytosis, myocarditis, seizures | First-rank symptoms; Clozapine & resistant schizophrenia | Clinical features; Adverse effects of clozapine |
| main p24 — cannabis 2–3×; FRS not pathognomonic; dopamine pathways | Epidemiology & aetiology; First-rank symptoms | Causes & risk factors; Definition/Differential diagnosis; Pathophysiology |
| main p24 — general principles of pharmacological management | Acute phase & hospital admission | Management (general principles) |
| main p24 — FGA: D2, high/low potency examples, advantages, disadvantages, side effects | First- and second-generation antipsychotics; Antipsychotic side effects & monitoring | Definition; Pharmacology; Extrapyramidal side effects |
| main p25 — SGA: D2+5-HT2A, examples, advantages, metabolic; agent-specific points | First- and second-generation antipsychotics | Definition; First vs second generation; Key agents at a glance |
| main p25 — clozapine indication, benefits (↓ suicide), agranulocytosis 0.8%, weekly ×18 weeks, seizures, myocarditis, constipation, sedation, hypersalivation, metabolic | Clozapine & resistant schizophrenia | Definition; Pharmacology; Adverse effects of clozapine; Clozapine blood count monitoring |
| main p26 — acute strategy (SGA low dose, avoid rapid escalation, 2–4 weeks; lorazepam; IM haloperidol/olanzapine ± BZD) | Acute phase & hospital admission | Management; Managing acute disturbance |
| main p26 — maintenance duration (6–12 months stated → corrected), SGA preferred, LAI FGA/SGA | Maintenance, depot & rehabilitation | Management; Long-acting injectable antipsychotics |
| main p26 — monitoring table (weight, glucose/HbA1c/lipids, BP, EPS, prolactin, clozapine CBC) | Antipsychotic side effects & monitoring | Investigations (monitoring table) |
| main p27 — special situations (pregnancy, elderly, substance misuse) | Maintenance, depot & rehabilitation | Special situations (table) |
| main p27 — MCQ drug facts (TRS, metabolic, prolactin, least weight, negative symptoms, depot SGAs) | First- and second-generation antipsychotics | Most and least (table) |
| main p27–28 — comparison table (haloperidol, chlorpromazine, risperidone, olanzapine, quetiapine, aripiprazole, amisulpride, ziprasidone, clozapine incl. cholinergic rebound, food with ziprasidone) | First- and second-generation antipsychotics; Clozapine & resistant schizophrenia | Key agents at a glance; Management (stopping) |
| main p28 — OSCE box (blank) | Assessment, differential diagnosis & risk | OSCE approach (written fresh) |
| tb p4 — definition, clear consciousness, Kraepelin/Bleuler/Schneider, positive symptoms (neologisms, word salad) | Clinical features & symptom domains | Definition; History of the concept; Clinical features |
| tb p5 — primary, persecutory, reference, control delusions, thought possession; auditory 2nd/3rd person, echo, commentary; negative; cognitive | Clinical features & symptom domains; First-rank symptoms | Psychotic symptoms seen in schizophrenia; Clinical features; The first-rank symptoms |
| tb p6 — cognitive cont.; mood symptoms; subtypes (paranoid commonest, catatonic list, hebephrenic giggling, undifferentiated) | Clinical features & symptom domains; Diagnosis & subtypes | Clinical features; ICD-10 subtypes |
| tb p6 — epidemiology 2–7/1000, onset 15–54, male peak 20–24, two peaks, multifactorial, birth complications, cannabis/stress, 40–60% good outcome, lifetime 1%, M:F 1:4 (error) | Epidemiology & aetiology; Prognosis | Epidemiology (+ note correcting 1:4); Causes & risk factors; Prognosis |
| tb p7 — prognosis (varies, higher mortality, suicide 10%), poor-prognosis predictors | Prognosis | Prognosis; Prognostic factors |
| tb p7 — 7 assessment steps | Assessment, differential diagnosis & risk | Seven steps of assessment |
| tb p7–8 — ICD-10 criteria a–h, rule, ≥1 month | Diagnosis & subtypes | Diagnostic criteria |
| tb p8 — DDx list (mania, depression, substances, delusional, schizoaffective, Cushing, SLE, tumour); confirming diagnosis, longitudinal course, family history, characteristic features | Assessment, differential diagnosis & risk | Differential diagnosis; Clinical features |
| tb p8–9 — presentation-based DDx (fever → encephalitis; low mood; elevated mood; substances) | Assessment, differential diagnosis & risk; Organic and substance-induced psychosis | Differential by presentation (table); Organic causes |
| tb p9 — depression vs schizophrenia table | Assessment, differential diagnosis & risk | Depression with psychosis versus schizophrenia |
| tb p9 — severity (BPRS, PANSS), function, risk (inward/involuntary admission), social support, relapse reasons, previous episodes | Assessment, differential diagnosis & risk | Seven steps; Clinical features; Red flags |
| tb p10 — treatment setting, admission indications, supportive environment, minimise harm, education | Acute phase & hospital admission | Management; Indications for admission |
| tb p10 — typical vs atypical, equal efficacy except clozapine; typical side effects (prolactin, dystonia, akathisia, parkinsonism, TD) | First- and second-generation antipsychotics; Antipsychotic side effects & monitoring | Definition (callout); Extrapyramidal side effects |
| tb p11 — atypical side effects; acute phase single drug; response 2 weeks; switch 6–8 weeks; TRS definition; 30% respond | Antipsychotic side effects & monitoring; First- and second-generation antipsychotics; Clozapine & resistant schizophrenia | Clinical features; Management (timing); Time course; Definition; Pharmacology |
| tb p11 — clozapine (indication, agranulocytosis, "first dose hypertension" error, WBC <3000/neutrophil <1500 stop, ECG/echo/FBC, tail off, 12.5 mg) | Clozapine & resistant schizophrenia | Investigations; Clozapine blood count monitoring; Management; Exam focus |
| tb p11–12 — atypical list incl. ziprasidone; metabolic high/none; sedation; EPS & prolactin risperidone; QT, postural hypotension, arrhythmias | First- and second-generation antipsychotics; Antipsychotic side effects & monitoring | Most and least; Clinical features |
| tb p12 — typical list (chlorpromazine, haloperidol, pimozide, trifluoperazine); EPS, anticholinergic, anti-adrenergic, CVS, prolactin, NMS | First- and second-generation antipsychotics; Antipsychotic side effects & monitoring | Definition; Pathophysiology (receptor table); Complications (NMS) |
| tb p12 — ECT first line only in catatonic; poor response; puerperal psychosis; follow-up; rehabilitation | Maintenance, depot & rehabilitation | Electroconvulsive therapy; Management; Rehabilitation |
| tb p13 — rehabilitation list (social skills, education, employment, high EE, compliance, carers) | Maintenance, depot & rehabilitation | Rehabilitation |
| tb p13 — delusional disorder (features, types hypochondriacal/grandiose/litigation/jealousy) | Delusional disorder | Definition; Types of delusional disorder |
| tb p13 — morbid jealousy (features, forms, alcohol, impotence, checking, restricting; treatment CBT vs risperidone) | Morbid jealousy | Definition; Causes & risk factors; Clinical features; Management |
| tb_emergencies p117 — aggression types, warning signs, causes | Acute phase & hospital admission | Warning signs of imminent aggression; Types and causes of aggression |
| tb_emergencies p118 — immediate/intermediate management, general rules, collateral | Acute phase & hospital admission | Managing acute disturbance |
| tb_emergencies p119 — oral first line, IM second line; seclusion, restraint; de-escalation; post-incident review | Acute phase & hospital admission | Managing acute disturbance |
| tb_emergencies p120 — RT risks, post-RT monitoring; NMS risk factors and features | Acute phase & hospital admission; Antipsychotic side effects & monitoring | Complications; Complications (NMS) |
| tb_emergencies p121 — NMS management (stop, hydration, BZD, dantrolene, bromocriptine, CPK) | Antipsychotic side effects & monitoring | Complications (NMS) |
| Q7 — positive symptoms | Clinical features & symptom domains | Exam focus |
| Q8 — morbid jealousy, delusional feature | Morbid jealousy | Telling the forms apart; Exam focus |
| Q11 — thought echo as FRS | First-rank symptoms | Exam focus |
| Q12 — stable on clozapine, normal MSE, poor sleep/concentration | Clozapine & resistant schizophrenia | Management (stable patient); Exam focus |
| Q17 — 2-week psychosis, single cannabis use | Acute and transient psychotic disorder; Organic and substance-induced psychosis | Exam focus; Differential diagnosis |
| Q18 — insects crawling, 60-year-old | Delusional disorder | Clinical features (delusional parasitosis); Exam focus |
| Q19 — persecutory "torturers", self-injury, no other psychopathology | Delusional disorder | Exam focus |
| Q20 — 20-year jealousy, alcohol, ED, assault | Morbid jealousy; Delusional disorder | Exam focus (both) |
| qbook §3 epidemiology (1%, point prevalence, onset, men earlier, worldwide variation, WHO better prognosis in developing countries, commonest psychosis, violence) | Epidemiology & aetiology; Prognosis | Epidemiology; note; Prognosis |
| qbook §3 aetiology (MZ, neurodevelopment, ventricles, dopamine excess, migration, CSA, high EE, family psychoeducation) | Epidemiology & aetiology | Causes & risk factors; Exam focus |
| qbook §3 clinical features (acute vs chronic, not features, against schizophrenia, poor insight) | Clinical features & symptom domains | Clinical importance; Exam focus |
| qbook §3 FRS and DDx (not FRS list; vs depression; vs mania; tactile) | First-rank symptoms | Differential diagnosis; Exam focus |
| qbook §3 diagnosis & course (clinical diagnosis, 1 vs 6 months, ATPD, outcomes, 20–30% recover, ⅓ TRS, suicide 5%, relapse off meds, positive respond better, late-onset responds) | Diagnosis & subtypes; Prognosis | Exam focus; Prognosis; Pathophysiology |
| qbook §3 prognostic factors | Prognosis | Prognostic factors |
| qbook §3 treatment principles (maintenance 1–2 years, low start, clozapine not first-line, SGA young, depot, rehab, CBTp, no group therapy, valproate/lithium not antipsychotic, ECT, no prophylactic anticholinergics) | Acute phase & hospital admission; Maintenance, depot & rehabilitation; First- and second-generation antipsychotics; Antipsychotic side effects & monitoring | Management; Exam focus; Pharmacology; Clinical features |
| qbook §3 rapid tranquillisation | Acute phase & hospital admission | Managing acute disturbance; Complications |
| qbook §3 antipsychotic pharmacology (chlorpromazine profile, porphyria, Parkinson's, EPS switch, clozapine weak D2, risperidone, olanzapine, SGA vs FGA, weight gain switch, sedation at night, children, ED, no dependence) | First- and second-generation antipsychotics; Antipsychotic side effects & monitoring | Pharmacology; Management; Key agents; Exam focus |
| qbook §3 EPS and NMS | Antipsychotic side effects & monitoring | Extrapyramidal side effects; Complications |
| qbook §3 delusional disorder | Delusional disorder | Definition; Epidemiology; Clinical features; Management |
| qbook §3 morbid jealousy | Morbid jealousy | all cards |
| qbook §3 schizoaffective | Schizoaffective disorder | Definition; Management |
| qbook §3 substance-induced (cannabis, formication) | Organic and substance-induced psychosis | Substances table; Exam focus |
| qbook §3 puerperal psychosis | Maintenance, depot & rehabilitation | Postpartum (puerperal) psychosis note |
| qbook §3 catatonia (ECT, lorazepam first-line) | Diagnosis & subtypes; Maintenance, depot & rehabilitation | ICD-10 subtypes; Electroconvulsive therapy |
| qbook §3 pregnancy (continue lowest dose, ECT safe, postpartum peak) | Maintenance, depot & rehabilitation | Special situations; Electroconvulsive therapy |

### Bipolar Disorder & Mania
| Source page / item | Lesson title | Covered how (card heading) |
|---|---|---|
| main p29 intro (mood disorder, remission, Kraepelin manic–depressive, chronic relapsing, suicide) | Classification, epidemiology & aetiology | Definition |
| main p29 epidemiology table (1% / 2–3%, sex, BP-II females, onset 15–25, divorce, suicide 15–20%) | Classification, epidemiology & aetiology | Epidemiology (suicide figure updated, older figure kept) |
| main p29 DSM-5 classification (BP-I, BP-II, cyclothymic ≥2 y / ≥1 y, other specified) | Classification, epidemiology & aetiology; Cyclothymia | Classification; Definition, Diagnostic criteria |
| main p30 mania criteria (≥1 week/any if admitted, ≥3 or ≥4 if irritable, 7 symptoms, functional impact, psychosis) | Mania | Diagnostic criteria; T: The seven DSM symptoms explained |
| main p30 hypomania (≥4 days, less severe, no marked impairment, no psychosis) | Hypomania | Definition; Diagnostic criteria; T: Hypomania versus mania |
| main p30 bipolar depression (full MDE, more disabling, suicide) | Bipolar depression | Definition |
| main p30 specifiers (psychotic, mixed, rapid cycling ≥4/yr, seasonal) | Mixed features & rapid cycling | Definition; T: How the systems define a mixed state |
| main p30 aetiology genetics (5–10×, MZ ~70%), neurobiology (monoamines, circadian, GSK-3) | Classification, epidemiology & aetiology | Causes & risk factors |
| main p31 environmental triggers (life events, sleep, postpartum, substances) | Classification, epidemiology & aetiology | T: Triggers and exacerbating factors |
| main p31 differential diagnosis list (unipolar, schizoaffective, schizophrenia with mood, borderline PD, substance, thyroid/CNS) | Assessment, differential diagnosis & prognosis | Differential diagnosis |
| main p31 prognosis better/poor | Assessment, differential diagnosis & prognosis; Mixed features & rapid cycling | Prognosis (both) |
| main p31 management general principles | Acute mania | Definition |
| main p32 acute mania table (lithium/valproate/atypicals; euphoric vs mixed; benzodiazepine adjunct; add antipsychotic; avoid antidepressants) | Acute mania | T: Drug options in acute mania; F: Stepped drug plan; Management |
| main p32 acute bipolar depression (quetiapine, lurasidone, OFC, lithium; lamotrigine BP-II; no AD monotherapy) | Bipolar depression | Management |
| main p32 maintenance table (lithium, valproate, lamotrigine, carbamazepine, atypicals) | Maintenance & prophylaxis | T: Maintenance drugs at a glance |
| main p33 pharmacology comparison table (all 7 rows, all columns) | Maintenance & prophylaxis; Valproate, carbamazepine & lamotrigine | T: Comparison across phases; T: Roles of the three drugs |
| main p33 monitoring (lithium, valproate, carbamazepine, atypicals) | Maintenance & prophylaxis; Lithium; Valproate, carbamazepine & lamotrigine | Investigations (each) |
| main p33–34 MCQ points (suicide → lithium; rapid cycling → valproate; depression prophylaxis → lamotrigine; AD switch; teratogens; rapid cycling ≥4) | Maintenance & prophylaxis; Mixed features & rapid cycling; Valproate, carbamazepine & lamotrigine | Exam focus; Complications |
| main p34 OSCE box (blank) | — | nothing to cover |
| tb_bipolar p21 tail (relapse prevention: maintenance 2 y, cognitive therapy, life changes, early signs) | Maintenance & prophylaxis | Management |
| tb_bipolar p22 types of mood (7), ICD-10 mood disorders | Classification, epidemiology & aetiology | Definition; T: ICD-10 mood disorders |
| tb_bipolar p23 three degrees of manic episode | Mania; Classification… | Definition; T: ICD-10 mood disorders |
| tb_bipolar p23 diagnosis ≥2 episodes; single episode = manic episode; mixed episode; rapid cycling ≥4/12 m | Classification…; Mixed features & rapid cycling | Classification, T: ICD-10 mood disorders; Definition, T: How the systems define a mixed state |
| tb_bipolar p23 ≥3 of 9 features list | Mania | Diagnostic criteria (ICD-10 bullet) |
| tb_bipolar p24 F31 definition; episode durations (2 wk–4–5 m, median 4 m; depression 6 m) | Classification… | T: ICD-10 mood disorders; T: Episode course |
| tb_bipolar p24 hypomania features + ICD-10 criteria | Hypomania | Clinical features; Diagnostic criteria |
| tb_bipolar p24 mania features | Mania | Clinical features |
| tb_bipolar p25 mania ≥1 week; psychotic mania (grandiose/persecutory/AH, incomprehensible, congruent/incongruent) | Mania | Diagnostic criteria; B: Mania with psychotic symptoms |
| tb_bipolar p25 depression ≥2 weeks, appearance, typical + other symptoms | Bipolar depression | Diagnostic criteria |
| tb_bipolar p25 epidemiology (0.3–1.5%, M=F, onset ~17) | Classification… | Epidemiology |
| tb_bipolar p25–26 aetiology (multifactorial, 50–80% MZ, 5–10×, pregnancy/postpartum, stress, alcohol, life changes, antidepressants, steroids, Cushing) | Classification… | Causes & risk factors; T: Triggers and exacerbating factors |
| tb_bipolar p26 five assessment steps; establish diagnosis (history, MSE, current, past) | Assessment… | F: Five steps of assessment; Clinical features |
| tb_bipolar p26 how manic patient presents; MSE | Mania | Clinical features; T: Mental state examination in mania |
| tb_bipolar p27 DDx of mania (schizophrenia/schizoaffective, intoxication, SLE/MS/frontal tumour, medication, FTD) | Assessment… | Differential diagnosis |
| tb_bipolar p27 mania vs schizophrenia table (all rows) | Assessment… | T: Mania versus schizophrenia |
| tb_bipolar p27 intoxication / dementia / unipolar discriminators | Assessment… | T: Other key discriminators |
| tb_bipolar p27 risk assessment list (7 items) | Assessment…; Mania | Red flags; Complications |
| tb_bipolar p28 reasons for relapse (6) | Assessment… | Causes & risk factors |
| tb_bipolar p28 previous episodes; social support | Assessment… | Management |
| tb_bipolar p28 goals of treatment; admission criteria (5) | Acute mania | Definition; Management |
| tb_bipolar p29 MHA, supportive environment, sedation, confrontation, restrict money, rapid tranquillisation, education (all items) | Acute mania | Management |
| tb_bipolar p29 pharmacological/psychological/ECT; mood stabiliser list; failure → 2 MS/clozapine/ECT; acute mania combo; depression MS ± AD | Acute mania; Bipolar depression; Valproate… | Definition, F: Stepped drug plan; Management; T: Roles of the three drugs |
| tb_bipolar p30 antipsychotics fast, tailed off; mood stabilisers slow; acute lithium level (corrected); benzodiazepines; severe; resistant | Acute mania | T: Drug options; Using the drugs safely; F: Stepped drug plan |
| tb_bipolar p30 depressive episode treatment (caution, not alone, with MS, SSRIs < TCAs switch, tail off, quetiapine/olanzapine) | Bipolar depression | Management; F: Why antidepressants are risky |
| tb_bipolar p30 maintenance (1 or 2 MS, ≥2 y, lithium both poles, renal failure/pregnancy/breastfeeding, valproate PCOS, carbamazepine less effective + interactions, lamotrigine 2nd line SJS, atypicals) | Maintenance & prophylaxis; Valproate… | Management; T: Maintenance drugs at a glance; Complications |
| tb_bipolar p31 ECT indications | Acute mania | Indications for ECT |
| tb_bipolar p31 exercise; patient advice (relapse, relatives, lifelong, higher functioning than schizophrenia) | Bipolar depression; Maintenance & prophylaxis; Assessment… | Management; Management; Prognosis |
| tb_lithium p159 antimanic drug list (carbamazepine/valproate if lithium-unresponsive) | Valproate… | T: Roles of the three drugs |
| tb_lithium p159 mechanism (IP3), uses, review after 3–5 y, kinetics (oral, narrow index 0.5–1 / >1.5, renal) | Lithium | Definition; Pathophysiology; T: Target serum levels |
| tb_lithium p160 side effects (GI, fine tremor, renal, nephrogenic DI, weight, hypothyroid, hyperparathyroid, cognitive) | Lithium | Clinical features |
| tb_lithium p160 intoxication features; overdose >1.5, severe >2.0; toxicity features list | Lithium | Red flags; T: Target serum levels |
| tb_lithium p160 causes of toxicity (long-term, dehydration, renal, thiazides, sodium, ACEi, ARB, NSAIDs, deliberate) | Lithium | Red flags; T: Drug interactions that matter |
| tb_lithium p160 treatment (haemodialysis >2, fluids in early overdose, no diuretics) | Lithium | F: Managing lithium toxicity |
| tb_lithium p161 levels 7–10 days then 3-monthly; 12 h; maintenance 0.6–0.8; acute 0.8–1.2 | Lithium | Investigations (::table schedule, updated to NICE); T: Target serum levels |
| tb_lithium p161 pre-start tests (electrolytes, RFT, TFT, ECG, pregnancy); RFT/TFT 6–12-monthly | Lithium | Investigations |
| tb_lithium p161 sodium/fluid intake; gradual withdrawal; with benzodiazepines/antipsychotics in mania | Lithium; Acute mania | Management; Using the drugs safely |
| tb_emergencies p119 aggression steps; rapid tranquillisation oral 1st line / IM 2nd line; seclusion, restraint; prediction, prevention, de-escalation, post-incident review | Acute mania | F: Rapid tranquillisation for severe agitation (doses omitted) |
| tb_emergencies p120 RT risks (over-sedation, arrhythmia, hypotension, respiratory depression, dystonia, NMS); monitoring vital signs, ECG | Acute mania | Complications; F: Rapid tranquillisation |
| tb_emergencies p120–121 NMS, serotonin syndrome | — (topic 3 antipsychotic lesson) | only lithium as serotonergic / NMS risk noted in Lithium T: interactions and Acute mania Complications |
| tb_emergencies p121 lithium toxicity levels 1.2/1.5/2.0 | Lithium | Red flags; T: Target serum levels |
| tb_emergencies p122 early signs; signs with increasing level; management (educate, monitor, stop, hydrate, haemodialysis) | Lithium | Red flags; F: Managing lithium toxicity |
| Q13 (lithium + mild hypothyroidism) | Lithium | Management; Exam focus |
| Q14 (prophylaxis drug → lithium) | Maintenance & prophylaxis | Exam focus |
| Q15 (vomiting/diarrhoea, tremor, ataxia on lithium → withhold) | Lithium | Red flags; F: Managing lithium toxicity; Exam focus |
| Q16 (4 days, functionally normal, remote cannabis, euthyroid → hypomania) | Hypomania | Differential diagnosis (::table); Exam focus |
| Q17 (irritable, rapid speech, persecutory/reference delusions, single cannabis 1 month ago → manic episode with psychotic symptoms) | Assessment… | Diagnostic criteria (cannabis-induced vs true mania); Exam focus |
| Checklist: prophylaxis; lithium SEs & monitoring incl. hypothyroidism; toxicity; hypomania vs mania; cannabis vs true mania; atypicals | Maintenance; Lithium; Hypomania; Assessment…; Acute mania | as above |
| qbook topic 4 (~69 points: features, not-typical features, memory intact, course/epidemiology, acute treatment, prophylaxis, lithium pharmacology/monitoring/SEs/toxicity/interactions/contraindications/pregnancy, ECT) | all 11 lessons | Exam focus cards + Clinical features / Epidemiology / Lithium cards |

## Corrected source errors (current fact taught; old figure labelled 'older guidance' / 'some texts' where it matters)

**Basic Concepts & Mental State Examination**
- main p4 lists derailment/loosening as "common in mania"; taught as the classic schizophrenia sign (flight of ideas = mania), with a note on loose usage.
- Q-bank facial signs swap depression and anxiety, and call the down-turned mouth the "Veraguth fold"; taught: depression = omega sign, down-turned mouth and Veraguth upper-eyelid fold; anxiety = horizontal furrows.
- Q-bank swaps retrograde/anterograde amnesia definitions; correct definitions taught.
- Depersonalisation-derealisation disorder placed with dissociative disorders (ICD-11/DSM-5-TR); ICD-10 neurotic placement given as older guidance.
- Catatonia: lorazepam first line, ECT for resistant/malignant cases and stupor (older teaching put ECT first).

**Delirium & Dementia**
- tb_dementia p47 dose table: memantine target "10 mg o.d." → current full dose is reached by weekly titration to 20 mg daily (written without numbers as "titrated over 4 weeks"); galantamine "4 mg o.d. → 8–12 mg o.d." is the twice-daily immediate-release regimen, so numbers were left out.
- tb_dementia p47 "AChEIs effective in vascular dementia": NICE does not recommend AChEIs/memantine for pure vascular dementia (only if mixed dementia suspected); stated both.
- tb_dementia p47 memantine "partial antagonist / may be disease modifying": written as uncompetitive low-affinity antagonist, symptomatic only.
- tb_delirium p38 haloperidol "0.5 mg bd, max 5 mg bd, usually 1.5–3 mg bd; 5–10 mg IM if very restless": too high for frail elderly; written as start ~0.5 mg, titrate cautiously, a few mg/day at most, shortest time (about a week).
- tb_delirium p34 "aetiology unknown in up to 75%": implausibly high; softened to "in a substantial minority no single definite cause is proven".
- main p11 "mixed most common" vs tb p35 "hypoactive >50%": reconciled (hyperactive ~25%; hypoactive and mixed both common, figures vary by setting).
- tb_dementia p43 ">=85 prevalence 30–50%": kept with the note that recent UK figures are lower.
- tb_dementia p43 "NPH = dementia, ataxia, incontinence": gait disturbance is apraxic/magnetic rather than cerebellar ataxia; both terms given.
- main p17 "SSRIs for depression" in dementia: added NICE caveat (not routinely for mild–moderate depression in mild–moderate dementia).

**Schizophrenia & Psychosis**
- tb p6 "Male : female = 1 : 4" → prevalence is equal; men have slightly higher incidence and earlier onset.
- tb p11 clozapine "first dose hypertension" → first-dose **hypotension** (with tachycardia, collapse).
- main p23 / tb p7 suicide "10%" → about 5% die by suicide (often quoted 10%); attempts 20–40%.
- main p26 maintenance "6–12 months after first episode" → at least 1–2 years after remission (NICE); main p23 already says 1–2 years.
- tb p11 TRS "at least 8 weeks each" → adequate trials of at least 6–8 weeks (at least one SGA).
- main p26 weight monitoring "monthly × 3 then quarterly" kept, with NICE schedule added alongside.
- Plan title "Clozapine & treatment-resistant schizophrenia" changed to "Clozapine & resistant schizophrenia": build.py rejects any title containing the subtopic name ("Treatment"). Page title keeps the full wording.

**Bipolar Disorder & Mania**
- tb_bipolar p30: acute lithium level "1–2 mmol/L" → current 0.8–1.0 mmol/L (max 1.2); older figure marked as outdated (Acute mania, Lithium).
- main p29: lifetime suicide "~15–20%" kept as older figure; newer population data ~5–8% stated alongside.
- tb_bipolar p30: lithium "should not be used in pregnancy" → caution / specialist risk–benefit decision, avoid first trimester where possible; Ebstein absolute risk small.
- tb_bipolar p30: valproate avoided in women of childbearing age "as it can cause PCOS" → main reason is teratogenicity and neurodevelopmental harm (MHRA pregnancy prevention programme); PCOS kept as an additional effect.
- tb_lithium p161: first level "7–10 days" and RFT/TFT "6–12-monthly" → NICE: 1 week after start/dose change, 3-monthly year 1 then 6-monthly; renal/thyroid/calcium 6-monthly.
- tb_lithium p160: haemodialysis "Li > 2 mmol/L" → presented as older rule; current decision based on clinical severity, renal function and level.
- tb_lithium p159: "continue only 3–5 years if benefit persists" presented as older guidance; current practice long-term with regular review.
- main p30: MZ concordance ~70% presented within 50–80% range with newer 40–70% estimates.

## Lines needing clinical review

Accuracy review: one consultant-level reviewer agent per topic read every line (fixes: t1 7, t2 14, t3 9, t4 11, plus follow-ups). Items below were left for a clinician.

### Basic Concepts & Mental State Examination
*Reviewer flags*
- Bedside cognitive tests: AMTS "fall of 2 points … sensitivity 93%, specificity 84%" — figures not verified against a primary study; AMTS cut-off "below 8" (some services use ≤ 6).
- Bedside cognitive tests: "structured bedside cognitive assessment (e.g. MoCA) is the single most useful tool in diagnosing dementia" — exam-key phrasing; in practice history with collateral is central. Left as is.
- Principles lesson table: "ICD-10 still used in Sri Lanka, with a transition to ICD-11 under way" — confirm current Sri Lanka MoH status.
- Catatonia: "neuroleptic malignant syndrome" listed as a drug-related cause of catatonia — reflects the view of NMS as drug-induced malignant catatonia; acceptable but debatable.
- Insight & judgement: capacity criteria (understand, retain, weigh, communicate) follow the UK MCA model; Sri Lanka has no equivalent statute.
- Delusions: "Mood-incongruent → points towards schizophrenia" — acceptable shorthand; mood-incongruent psychotic features also occur in mood disorders.
*Writer flags*
- AMTS "fall of 2 points ... sensitivity 93%, specificity 84%" and CAM 94%/89%: figures as given in the raw text; published values vary.
- AMTS cut-off (<8), 6-CIT scoring (0–28), MoCA ≥26 with +1 education point: standard but versions differ.
- ICD-11 catatonia grouping wording and DSM-5-TR "3 of 12 signs".
- 4AT described as widely used in UK practice (guideline-dependent).
- Veraguth fold description (upper-eyelid fold) — differs from the Q-bank's wording.
- Q26 key (MoCA as "single most useful tool") — taught as structured cognitive assessment; imaging for cause.

### Delirium & Dementia
*Reviewer flags*
- Dementia definition/epidemiology: "about 1% at 65–74 and about 10% at 75 and above" — rule-of-thumb from the source; current age-band data are roughly 2–3% at 65–69 rising to ~20% at 85–89. Left as an exam rule of thumb.
- Delirium definition: 1-year mortality "25–33%" — some cohorts report ~35–40% in older inpatients; acceptable range.
- Delirium causes: "16% single cause, 27% two, 90% up to four" — single-study figures, kept as "one study".
- AMTS cut-off "7 or less" (consistent with t1 "below 8"; some services use ≤6) and "93% sensitivity / 84% specificity" for a 2-point fall — not verified.
- Delirium: "lucid intervals" / sundowning "47% morning vs 37%" — single-study figure, kept with that wording.
- Korsakoff "about 20% recover substantially" — classical figure (Victor ~20–25%).
- Pseudodementia: "recent and remote memory equally" and "poor effort" are classical (Wells) discriminators; modern data show overlap. Kept as teaching discriminators.
- Drug treatment "Not used: ... naltrexone" — odd inclusion, harmless; consider deleting.
- Lecanemab/donanemab: NICE status worded "not recommended for NHS use" — re-check at publication in case guidance changes.
*Writer flags*
- AMTS 2-point drop sensitivity 93% / specificity 84% (source wording garbled; one-study figure).
- Hypoactive vs mixed subtype proportions; postoperative hip-fracture delirium "up to about half".
- AD median survival 8–10 years (many series give 4–8 years from diagnosis); FTD survival 6–10 years.
- MCI conversion "roughly 10% per year"; modifiable risk "about 45%" (2024 Lancet Commission).
- Prevalence at 85+ and global "over 55 million".
- Lecanemab/donanemab funding status (NICE final position; Sri Lanka availability).
- Q28/Q31 interpretation: taught that gradual 6-month forgetfulness with disorientation in an alert patient favours Alzheimer's over depression; the original key may differ.
- Q29 interpretation follows the t1 Delusions lesson (dementia with psychotic features; psychotic depression as alternative).
- Risperidone licensed up to 6 weeks for persistent aggression in AD (UK licence wording).
- Melatonin vs clonazepam for REM sleep behaviour disorder in DLB.

### Schizophrenia & Psychosis
*Reviewer flags*
- Acute phase lesson, "Types and causes of aggression" table: two separate lists placed side by side, so each row looks like a pairing (e.g. "Aggression towards self | Epilepsy"). Not restructured. Better as two separate bullet lists, or add a header note that the rows are not paired.
- Clozapine monitoring: Sri Lanka's local thresholds and service are unconfirmed. Benign ethnic neutropenia (ADNP/Duffy-null) uses lower thresholds in UK practice and is not mentioned.
- Clozapine myocarditis screen: "weekly troponin and CRP early on (UK practice)". This is a UK protocol (usually the first 4 weeks); local availability varies.
- Acute phase: adequate trial "4–6 weeks", but switch "after 6–8 weeks", and the TRS definition says "at least 6–8 weeks". Each is defensible (NICE gives 4–6 weeks at optimum dose; TRRIP consensus says ≥6 weeks), but students may notice the mismatch.
- Rapid tranquillisation: oral benzodiazepine ± olanzapine and IM olanzapine follow UK practice. NICE NG10 names IM lorazepam or IM haloperidol + promethazine.
- NMS: "alkalinise urine" for rhabdomyolysis is debated; acceptable.
- Delusional disorder "slightly more common in women overall": DSM-5-TR reports no major sex difference overall (jealous type commoner in men).
- Historical eponyms (Kraepelin, Bleuler, Schneider, de Clérambault, Ekbom) are kept as standard psychopathology terms. They are not source or author citations, but confirm this is acceptable under the "no author/doctor names" rule (t1 kept Schneider).
- Maintenance after first episode "1–2 years after remission (NICE)": NICE CG178 frames this as the relapse risk of stopping within 1–2 years rather than a fixed duration.
*Writer flags*
- Clozapine thresholds: stop at WBC <3.0 or ANC <1.5 ×10⁹/L, amber 3.0–3.5 / 1.5–2.0 (UK scheme); local Sri Lankan protocol may differ (and benign ethnic neutropenia ranges).
- Myocarditis screening with weekly troponin/CRP in the first 4 weeks — UK practice, not universal.
- Clozapine response figure (~30% early, up to about half or more over 6–12 months).
- Incidence/onset figures (female peak 26–30 with menopausal second peak; incidence 15–30/100,000).
- NMS rechallenge advice (wait ≥2 weeks, different low-potency drug, slow titration).
- Olanzapine pamoate 3-hour observation; FGA depot test dose.
- Puerperal psychosis numbers (1–2/1000, recurrence ~50%).
- ATPD ICD-10 subtype list and "usually within 1 month" wording for ICD-11.
- Delusional disorder prevalence (0.02–0.03%) and "about half improve".
- Lifetime schizoaffective prevalence ~0.3%.

### Bipolar Disorder & Mania
*Reviewer flags*
- Bipolar depression: lurasidone listed as "first line" alongside quetiapine/OFC — matches international (e.g. CANMAT) practice but is not in NICE CG185 and is not licensed for bipolar depression in the UK; confirm availability in Sri Lanka.
- Mixed features & rapid cycling: "NICE advises … a longer trial (about 6 months)" — wording from NICE CG185 rapid-cycling advice, not re-verified verbatim.
- Lithium monitoring table: calcium "every 6 months" follows BNF/UK practice; some versions of NICE list calcium annually.
- Lithium target table: older people "often 0.4–0.6 mmol/L" — UK practice ranges 0.4–0.8; acceptable as a lower-end guide.
- Maintenance: Ebstein anomaly "around 1 in 1000–2000 in recent data" — order of magnitude correct; exact figure varies by study.
- Epidemiology: postpartum psychosis "about 1 in 4 to 1 in 5 women with BPAD" — commonly quoted ~1 in 4 (overall postpartum relapse risk higher, ~1 in 2); acceptable.
- Lithium (Red flags): ">1.5 mmol/L some symptoms" vs table "Toxic >1.5" — consistent enough, but some UK sources treat >1.2 as the start of toxicity in older people (already noted in text).
*Writer flags*
- Suicide figures (Epidemiology card, lesson 1): "about 20 times" general population, 5–8% lifetime death, a third to a half attempt.
- Postpartum relapse/psychosis "about 1 in 4 to 1 in 5" in women with BPAD.
- Cyclothymia prevalence 0.4–1% and progression to bipolar I/II "about 15–50%".
- Rapid cycling prevalence 10–20%; NICE "about 6 months" trial for rapid cycling.
- Ebstein anomaly absolute risk "around 1 in 1000–2000"; valproate neurodevelopmental harm "up to about 30–40%".
- MHRA 2024 valproate rules (two specialists under 55; men contraception precaution) and the statement that Sri Lankan practice follows the same principle.
- Older-adult lithium target 0.4–0.6 mmol/L; acute "up to 1.2 at most".
- Lithium withdrawal "at least 4 weeks"; lamotrigine restart rule "more than about 5 days missed".
- Mental health law line: "in Sri Lanka, the Mental Diseases Ordinance".
- HLA-B*1502 ancestry statement for carbamazepine.

Resolved after review: t1 MoCA wording and NMS-catatonia line reworded; t2 'naltrexone' removed; t3 aggression table turned into bullets, benign ethnic neutropenia line added; t4 lurasidone kept with a NICE/UK-licence line.

## ICD-11 update (2026-11-29, approved)
ICD-11 now comes first as the current system; ICD-10 is kept as "older, still asked in exams"; DSM-5-TR given where it differs. Changed lines checked by a reviewer agent (review/review_icd11.md in the kit); file rebuilt and re-tested twice on scratch (66 rows, then 0).
- Bipolar depression: ICD-11 bipolar type I (6A60) / type II (6A61), current episode depressive; ICD-11 depressive episode (≥2 weeks, ≥5 of 10 symptoms in affective / cognitive-behavioural / neurovegetative clusters; psychotic symptoms only with moderate or severe); DSM-5-TR MDE; ICD-10 F31.3–F31.5 labelled older. Exam focus line updated.
- Bipolar classification: ICD-11 codes 6A60/6A61/6A62 and episode coding by type; ICD-10 F30–F34 table labelled older.
- "Mental retardation" → disorder of intellectual development (ICD-11 6A00), old term labelled.
- "Multiple personality" → dissociative identity disorder (6B64), partial DID (6B65), old term labelled.
- Schizophrenia: ICD-11 6A20 criteria first (≥2 symptoms, one core, ≥1 month); subtypes removed in ICD-11 and DSM-5, replaced by symptom-domain and course qualifiers; ICD-10 criteria and subtypes labelled older in criteria card, table, exam focus, summary and key points; hebephrenic mention labelled.
- Catatonia: ICD-11 6A40 / 6A41, secondary catatonia syndrome 6E69; lorazepam first, ECT if it fails (older "ECT first line" labelled).

## Final audit fixes (2026-11-30)
From the independent final audit; changed lines checked by a reviewer agent; rebuilt and re-tested twice on fresh scratch (66 rows, then 0).
- A1: ATPD exam focus now uses a stem with no mood features; the irritable/rapid-speech stem is taught as a manic episode with psychotic symptoms (DSM-5-TR: irritable-only mood needs ≥4 B symptoms) in the bipolar assessment lesson.
- A2/L5: catatonia — lorazepam first; ECT if it fails or if malignant or life-threatening (exam focus, key point, ECT line).
- A3: insight in early Alzheimer's unified (variable early, some anosognosia, lost later; collateral essential), incl. comparison tables.
- A4: MMSE "≤ 24 suggests impairment (mild 21–24)" everywhere. A5: ICD-11 dementia by cause 6D80–6D85, 6D86 = behavioural/psychological disturbances. A6: CAM feature 1 positive if either acute onset or fluctuation.
- C1: nihilistic delusions + months of forgetting names → dementia with psychotic features; without memory history → psychotic depression (Delusions and Depressive pseudodementia lessons).
- C3: new OSCE card in the bipolar assessment lesson (manic-patient station; lithium counselling). C2 (dose) skipped by rule.
- L1–L4: source-pointing phrases reworded ("some texts", "older teaching", "older texts").
