# Psychiatry topics 5, 6 & 12 — lesson build report

**SQL:** `~/Desktop/updates/psychiatry/2-psychiatry-topics-5-6-12.sql` (run `0-psychiatry-course-topics.sql` first). Not imported; not run on `lms_db`.

**Result:** 73 new lessons in 18 new subtopics — Depression 17 lessons / 4 subtopics; Anxiety, Phobia, PTSD, Stress & Adjustment 26 / 8; Psychopharmacology & ECT 30 / 6. Every lesson is `is_public=1`, `status=active`, `engine_key=gemini`, sort_order 1000, 2000, … per topic in teaching order; every lesson ends with an **Exam focus** card. 720 cards in total.

**Test (2026-11-29, scratch DB `psy5612_scratch` copied from `lms_db`):** 0 file → this file → 0 file → this file. Run 1 added 72 lessons + 18 subtopics; run 2 added 0 / 0. Topic and course `lesson_count`/`subtopic_count` match the real rows (raised only by rows actually inserted). All 72 `note_data` are valid JSON (MariaDB `JSON_VALID` and Python), 0 ASCII `->`, 0 forbidden words (lecture/notes/module/slides/book-provenance, MCQ/SBA, person or institute names). `content_version` is raised once, only when rows are added. The file has no DELETE/DROP/TRUNCATE/ALTER.

**Method:** 5 writer agents (one per batch) read every source page themselves, plus a question-bank digest (all 155 pages, ~600 items, used for exam focus only — no questions copied). Each batch was then checked by an independent reviewer agent for medical accuracy (A 11 fixes, B 14, C 25, D 18, E 24), and the reviewers' open points were settled in the final file (see §4).

**Scope additions** (no other Psychiatry topic owns them; noted in the shared notes folder): perinatal mood disorders and adolescent depression → topic 5; OCD-related disorders (BDD, trichotillomania), dissociative/conversion, somatoform/MUS, hypochondriasis, factitious disorder, malingering, bereavement, coping/defence mechanisms and psychological therapies (CBT, behavioural techniques, problem-solving, crisis intervention) → topic 6; aggression + rapid tranquillisation, metabolic monitoring → topic 12.

## 1. Lesson list (teaching order)

### Depression
**Depressive disorder**
1. Depression: definition, epidemiology & causes
2. Clinical features & depressive cognitions
3. Diagnosis & severity (ICD-11, DSM-5-TR, ICD-10)
4. Subtypes: melancholic, atypical, psychotic & seasonal
5. Dysthymia (persistent depressive disorder)
6. Differential diagnosis
7. Assessment & suicide risk
**Treatment of depression**
8. Management principles & psychological therapies
9. Antidepressant treatment & treatment-resistant depression
10. Prognosis & relapse prevention
**Depression in special groups**
11. Depression in older adults & pseudodementia
12. Depression with physical illness
13. Depression in children & adolescents
**Perinatal mood disorders**
14. Depression in pregnancy
15. Maternity blues
16. Postnatal depression
17. Puerperal psychosis

### Anxiety, Phobia, PTSD, Stress & Adjustment
**Anxiety disorders: foundations**
1. Anxiety: normal vs pathological, classification & causes
2. Treatment principles & drug choice in anxiety disorders
**Generalised anxiety & panic**
3. Generalised anxiety disorder
4. Panic disorder & panic attacks
**Phobic anxiety disorders**
5. Phobias: overview, causes & graded exposure
6. Agoraphobia
7. Social anxiety disorder (social phobia)
8. Specific phobias
**Obsessive-compulsive & related disorders**
9. Obsessive-compulsive disorder
10. Body dysmorphic disorder
11. Olfactory reference disorder
12. Trichotillomania & body-focused repetitive behaviours
**Reactions to severe stress**
13. Acute stress reaction
14. Post-traumatic stress disorder
15. Adjustment disorder
16. Comparing stress reactions, grief & depression
17. Coping strategies & defence mechanisms
**Bereavement & grief**
18. Normal grief & bereavement
19. Abnormal (prolonged) grief
**Dissociative & somatic symptom disorders**
20. Dissociative (conversion) disorders
21. Somatoform disorders & medically unexplained symptoms
22. Hypochondriasis (health anxiety disorder)
23. Factitious disorder & Munchausen syndrome
24. Malingering
**Psychological therapies**
25. Cognitive behavioural therapy & behavioural techniques
26. Problem-solving therapy, crisis intervention & supportive techniques

### Psychopharmacology & ECT
**Principles of psychopharmacology**
1. Pharmacokinetics & safe prescribing of psychotropics
2. Psychotropics in pregnancy, breastfeeding & the newborn
3. Psychotropics in older adults
4. Key interactions & cardiac (QT) risk
**Antidepressants**
5. Antidepressants: classes & how to choose
6. Selective serotonin reuptake inhibitors (SSRIs)
7. Tricyclic antidepressants (TCAs) & TCA overdose
8. Serotonin–noradrenaline reuptake inhibitors (SNRIs)
9. MAOIs & moclobemide
10. Mirtazapine, trazodone & other antidepressants
11. Starting, switching & stopping antidepressants
12. Serotonin syndrome
**Mood stabilisers**
13. Lithium
14. Lithium toxicity
15. Valproate, carbamazepine & lamotrigine
**Antipsychotics**
16. Dopamine pathways, mechanism & classification
17. Side effects by receptor
18. Extrapyramidal side effects
19. Neuroleptic malignant syndrome
20. Atypical antipsychotics compared
21. Clozapine
22. Metabolic syndrome & physical health monitoring
23. Depot (long-acting injectable) antipsychotics
24. Rapid tranquillisation & managing aggression
**Anxiolytics & hypnotics**
25. Benzodiazepines
26. Benzodiazepine dependence & withdrawal
27. Z-drugs & drug treatment of insomnia
28. Buspirone, β-blockers, pregabalin & antihistamines
**Electroconvulsive therapy**
29. ECT: indications & contraindications
30. ECT: procedure, consent & side effects

## 2. Coverage — every source page mapped to a lesson

Source keys: MOD = Depression/Anxiety/Phobia/PTSD/Acute stress/Adjustment PDF (30 p); PP = Psychopharmacology Updated PDF (25 p; blank fill-in boxes on p4/5/8/12/15/19/21/24 were rendered and checked — empty); PPX = PSYCHOPHARMACOLOGY.pptx (18 true/false slides; slide 15 image read); MECH = Psychopharmacology mechanisms.pptx (6 image slides read visually: dopamine pathways, FGA potency, receptor side effects, SGA D2/5-HT2A, SGA receptor map); BOOK = psychiatry updated 2021 PDF; CHECK = Important topics checklist; PAST = past-exam discussion; QB = question book (exam focus only). Lesson numbers in each table are within that batch.

### Batch A — Topic 5 · Depression

| Source page | Content | Lesson(s) |
|---|---|---|
| MOD p1 | Title page only | — (no content) |
| MOD p2 | Introduction, risk factors, epidemiology, Sri Lanka context | 1 Definition/epidemiology/causes; 3 Diagnosis |
| MOD p3 | ICD-10 severity table; emotional and cognitive symptoms | 3 Diagnosis; 2 Clinical features; 11 Older adults (pseudodementia) |
| MOD p4 | Physical and behavioural symptoms; subtypes table (melancholic, atypical, psychotic, SAD, dysthymia/double depression); start of DDx | 2 Clinical features; 4 Subtypes; 5 Dysthymia; 6 DDx |
| MOD p5 | DDx table (bipolar, dysthymia, grief, adjustment, pseudodementia, hypothyroidism, Parkinson's, substances); history checklist; MSE start | 6 DDx; 5 Dysthymia; 7 Assessment |
| MOD p6 | MSE, physical exam, investigations, management aims, general principles | 7 Assessment; 8 Management principles |
| MOD p7 | Non-drug table (psychoeducation, supportive, CBT, IPT, problem-solving, lifestyle, ECT); antidepressant class table | 8 Management principles; 9 Antidepressants/TRD |
| MOD p8 | Treatment durations; switching/augmentation (lithium, antipsychotic, T3); taper; ECT indications/course/AEs; elderly; pregnancy; postpartum depression | 9 Antidepressants/TRD; 11 Older adults; 14 Pregnancy; 16 Postnatal depression |
| MOD p9 | Differentiate from postpartum psychosis; physical illness; prognosis; relapse prevention (image checked — nothing extra) | 16 PND; 17 Puerperal psychosis; 12 Physical illness; 10 Prognosis |
| BOOK p12 (ECT line ~323) | ECT first-line in catatonic schizophrenia; effective in puerperal psychosis | 9 Antidepressants/TRD (ECT card); 17 Puerperal psychosis; 4 Subtypes (catatonia specifier) |
| BOOK p14 | Epidemiology (20%, F>M, urban, low SES, onset 27, 4 episodes/25 y, 50% residual); biological and psychological aetiology | 1 Definition/epidemiology/causes; 10 Prognosis; 12 Physical illness |
| BOOK p15 | Social factors; theories (monoamine, psychological mediating process, cortisol); course; assessment step 1 | 1; 10 Prognosis; 7 Assessment |
| BOOK p16 | ICD-10 core/associated symptoms; somatic syndrome; 2-week rule; mild | 3 Diagnosis |
| BOOK p17 | Moderate/severe; somatic syndrome threshold; psychotic symptoms (delusion types, 2nd-person/olfactory hallucinations, stupor); recurrent disorder; depressive cognitions (present) | 3 Diagnosis; 2 Clinical features; 4 Subtypes |
| BOOK p18 | Cognitions (future/past), depressive cognitions list; DDx list 1–9 + physical illness | 2 Clinical features; 6 DDx; 11 Older adults; 12 Physical illness |
| BOOK p19 | Severity; risk assessment; high suicide-risk indicators; social support; first episode vs relapse | 7 Assessment & suicide risk |
| BOOK p20 | Three phases; setting factors; general aspects; drug list (TCA/SSRI/SNRI/MAOI); ECT indications start | 8 Management principles; 9 Antidepressants/TRD |
| BOOK p21 | ECT indications cont.; psychological treatments (supportive, CBT, IPT, dynamic); other physical treatments (light, TMS, VNS, DBS); continuation; relapse prevention | 9; 8; 10 Prognosis |
| BOOK p88 | Three puerperal disorders; table epidemiology, onset, aetiology | 15 Blues; 16 PND; 17 Puerperal psychosis |
| BOOK p89 | Clinical features of the three (psychosis 3 types; PND tiredness/irritability/anxiety, phobic symptoms) | 15; 16; 17 |
| BOOK p90 | Management of the three (blues reassurance/anxiolytic; psychosis setting, mother-baby unit, antipsychotics, lithium + stop breastfeeding, ECT of choice; PND assessment, EPDS, setting, psychological, antidepressants, imipramine, 9 months) | 15; 16; 17 |
| BOOK p91 | Prognosis and recurrence; referral in future pregnancies; EPDS (10 items, 4 responses, 7 days, ≥9 or suicidal ideas) | 15; 16; 17 |
| BOOK p110 | Bereavement/grief definitions, normal grief stages, grief vs depression (start) | 6 DDx (grief rows only; full grief lessons = Batch C) |
| BOOK p111 | Grief vs depression (external vs internal, self-worth, suicidal ideas); abnormal grief (intensity, >6 months, delayed 2 weeks) | 6 DDx |
| BOOK p158 | Principles of antidepressant use (mild vs moderate–severe, choice factors, TCA/SSRI first, hyponatraemia, review 1–2 weeks, ≥4 weeks / 6 elderly, partial +2 weeks, continue 4–6 months / 1 year elderly, recurrent ≥5 years, lithium 2nd line, no two antidepressants, taper ≥4 weeks after ≥8 weeks) | 9 Antidepressants/TRD; 10 Prognosis; 11 Older adults |
| BOOK p159 | MAOI washout 2 weeks / 1–2 weeks; fail 2nd drug → lithium, psychotherapy, ECT | 9 Antidepressants/TRD |
| CHECK §1 | All 11 items: grief/adjustment DDx; mild/moderate/severe; drug choice elderly/cardiac; post-MI; PPD vs blues vs psychosis; somatic complaints; suicidality; pseudodementia; CBT/SSRI/ECT; adolescents; psychotic features | 6; 3; 11, 12; 12; 15–17 (3-way table in 15 and 17); 12; 7; 11; 8, 9; 13; 2, 4 |
| PAST p2–4 | Exam focus only: depression vs acute stress vs adjustment vs grief vs PTSD vs normal sadness; break-up stems; bereavement stem; scolding-stress stem | 6 DDx (grief/adjustment/normal reaction rows + exam focus). PTSD/ASR stems → Batch C |
| QB digest (qbook_exam_focus.md §1) | 69 depression facts | All added: lessons 1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17 |

**Handed to another batch (covered there):**

- Grief stages in full, abnormal grief management (grief work, secure base), prolonged grief disorder → **Batch C** lessons 6–7 (only the DDx rows used here).
- Acute stress reaction, PTSD, adjustment disorder full lessons and the PAST p2–4 PTSD/ASR stems → **Batch C** lessons 1–4.
- Detailed pharmacology of each antidepressant class, MAOI tyramine reaction ("cheese reaction" persists up to 2 weeks after stopping — BOOK p158 top), lithium mechanism/levels (BOOK p159), ECT procedure → **Batch D**. Lesson 9 here only applies the principles to depression.
- BOOK p12 lines 302–321 (antipsychotic side-effect lists) → Batch E (not used here).

### Batch B — Topic 6 · Anxiety (part 1: anxiety, phobias, OCD)

| Source page | Content | Lesson(s) |
|---|---|---|
| MOD p10 | Anxiety intro, epidemiology table, aetiology bio/psych/social | L1 |
| MOD p11 | Lack of social support; pathophysiology theories table; ICD-10 major anxiety disorders list (GAD, panic, phobias, mixed, OCD, PTSD) | L1 (theories table, classification), L3, L4, L5, L9 |
| MOD p12 | Clinical features (psych/autonomic/behavioural, safety behaviours); DDx table; prognosis | L1 |
| MOD p13 | General management, psychological therapies, drug class table, stepwise approach | L2 (drug table, stepped approach), L3, L4, L5 |
| MOD p14 | High-yield points; summary table of anxiety disorders | L2 (summary table, exam focus), L3, L4, L9 |
| MOD p15 | Phobia intro, F40 list, epidemiology table, aetiology | L5 (+ L6/L7/L8 epidemiology) |
| MOD p16 | Fear-circuit pathophysiology; ICD-10 criteria agoraphobia/social/specific | L5 (flow), L6, L7, L8 |
| MOD p17 | Phobia DDx table, prognosis, psychoeducation, psychological therapy | L5, L7 (social-skills, role-play, video feedback) |
| MOD p18 | Drug table by phobia, stepwise approach, high-yield, summary table (part 1) | L5, L6, L7 |
| MOD p19 | Summary table (part 2: onset, avoidance, first-line) | L5. PTSD section from mid-page → handoff to Batch C |
| BOOK p48 | OCD ICD-10 criteria (2 weeks, 4 features), onset, obsession/compulsion definitions, depression link, obsessional thought themes | L9 |
| BOOK p49 | Themes cont., ruminations, doubts, impulses, phobias, images, slowness; covert/overt compulsions; sex ratio, washing vs slowness; ICD-10 subtypes | L9 |
| BOOK p50 | OCD management: information, stressors, self-help, SSRI, clomipramine, venlafaxine, 12 weeks, 1–2 years, taper, augmentation; ERP (13–20 sessions); thought habituation/loop tape | L9 (doses omitted) |
| BOOK p51 | Normal anxiety; symptoms psychological/physiological by system; pathological anxiety criteria; definition of anxiety disorders | L1 |
| BOOK p52 | ICD-10 F40–48 list; usual history (depression co-existence, thyroid, personality) | L1 |
| BOOK p53 | Phobic disorder features; general management steps; hierarchy example (cockroach, part) | L5 |
| BOOK p54 | Hierarchy (end); agoraphobia features, diagnostic guidelines, aetiology | L5 (embedded flow), L6 |
| BOOK p55 | Agoraphobia management (CBT, hierarchy, thought diary, alprazolam pack, SSRI/BZD); social phobia features & guidelines | L6, L7 |
| BOOK p56 | Social phobia guidelines cont., specific vs general, comorbidity; aetiology (cognitive factors); management incl. 5-minute talk | L7 |
| BOOK p57 | Social phobia drugs (SSRI, MAOI, BZD, β-blockers); specific phobia features, guidelines, blood-injury bradycardia, disease fear → hypochondriasis, 5 DSM types | L7, L8 |
| BOOK p58 | Specific phobia aetiology & treatment; F41 definition; panic disorder definition & symptoms (start) | L8, L4 |
| BOOK p59 | Panic symptoms, secondary fears, duration, ICD-10 criteria, biological model, panic-attack assessment, organic exclusion (TFT/FBS/ECG), co-existing disorders, "4 months" line | L4 (4-month figure replaced, see review) |
| BOOK p60 | Panic management (education, CBT, breathing/relaxation/restructuring/exposure, SSRI low dose 6 weeks, BZD short-term); GAD definition & symptoms (start) | L4, L3 |
| BOOK p61 | GAD symptoms, worry content, female, chronic stress, ICD-10 guidelines (apprehension/motor/autonomic), DDx, aetiology, management (SSRI, SNRI, buspirone, β-blockers, relaxation) | L3 |
| BOOK p113 | Somatoform disorders intro, ICD-10 subtypes, epidemiology, predisposing factors | Handoff to Batch C (only hypochondriasis/somatisation rows used in L2 comparison table) |
| BOOK p114 | Maintaining factors; somatisation disorder criteria; hypochondriacal disorder criteria incl. "presumed deformity" | L10 (deformity clause, ICD-10 placement); rest → Batch C |
| BOOK p115 | Hypochondriacal disorder includes BDD/dysmorphophobia; autonomic dysfunction; pain disorder; DSM-5 BDD separate; "subjective description of ugliness"; overvalued idea; management list | L10 (BDD + management principles); autonomic dysfunction/pain disorder → Batch C |
| BOOK p146 | Anxiolytic drug groups; general principles of treating anxiety; GAD drug strategy | L2, L3 |
| BOOK p147 | GAD duration, BZD in non-responders; panic, social phobia, PTSD, OCD strategies; benzodiazepine actions (start) | L2 (strategy table), L3, L4, L7, L9. Benzodiazepine pharmacology → Batch E |
| PP p4 | B1 strategy-by-disorder table (first-line, alternatives, duration) | L2 (strategy table), L3, L4, L7, L9. A2 box is blank (Batch D) |
| CHECK §4 | GAD vs panic vs social vs agoraphobia; physical symptoms; best management; public speaking; separation anxiety | L1 (symptoms, separation anxiety card), L2 (comparison table), L3, L4, L6, L7 (performance-anxiety card) |
| CHECK §5 | Obsessions vs compulsions; insight; sexual intrusive thoughts; treatment in children; trichotillomania; BDD | L9 (insight/intrusive-thought card, children card), L10, L11 |
| PAST p4 | Q5, Q6 (stress/adjustment) → Batch C; Q7 (agoraphobia, fine with husband) | L6 (classic-stem callout, exam focus) |
| PAST p5 | Comparison table GAD/social/panic/agoraphobia/hypochondriac/somatisation; Q8 (social phobia with insight); Q9 (panic disorder, episodes at home) | L2 (comparison table), L4, L7 |
| QB digest (qbook_exam_focus.md, §2 anxiety items + niche list) | All anxiety/phobia/OCD facts checked and added | L1, L3, L4, L6, L7, L8, L9 |

**Handed to another batch (covered there):**

- MOD p19 onward (PTSD) → Batch C.
- BOOK p113–115 somatoform disorders: somatisation criteria, hypochondriacal disorder (non-BDD), somatoform autonomic dysfunction, persistent somatoform pain disorder, predisposing/maintaining factors → Batch C (L9/L10 there). The p115 management list was used for BDD; Batch C should also use it for somatoform disorders.
- BOOK p147 benzodiazepine actions/mechanism → Batch E (L10 Benzodiazepines).
- PP p4 A2 "general prescribing rules" (blank box) → Batch D L1.
- PTSD rows of the drug-strategy table appear in L2 for comparison only; full PTSD drug detail (≈12 months) belongs to Batch C L2.
- PAST p2–4 Q1–Q6 (PTSD, adjustment, grief, normal stress reaction) → Batch C. Q1 used only as a DDx line in L6 (agoraphobia vs PTSD).
- Digest anxiety items on ASR/PTSD/adjustment/grief/dissociative/somatoform/psychological therapies → Batch C; benzodiazepine/buspirone pharmacology items → Batch E.

### Batch C — Topic 6 · Stress, grief, somatic, therapies (part 2)

| Source page | Content | Lesson(s) |
|---|---|---|
| MOD p19 | Phobia comparison table (top) | HANDOFF → Batch B (phobias) |
| MOD p19 | PTSD intro, epidemiology table, DSM-5 classification (ASD / PTSD / delayed onset), criterion A start | L2, L4 |
| MOD p20 | DSM-5 criteria A–G | L2 (table, + criterion H added) |
| MOD p21 | PTSD clinical features, aetiology, differential, better prognosis | L2 |
| MOD p22 | Poor prognosis, management (general, TF-CBT, EMDR, supportive counselling, SSRIs/SNRI/prazosin, avoid antipsychotics), drug table | L2, L14 (EMDR) |
| MOD p23 | Monitoring (CAPS-5, AEs, risk, adherence), high-yield points; ASR intro + epidemiology | L2, L1 |
| MOD p24 | ASR aetiology/pathophysiology, ICD-10 criteria, clinical features | L1 |
| MOD p25 | ASR vs adjustment vs grief vs depression table; prognosis; immediate/supportive management, avoid debriefing | L1, L4 |
| MOD p26 | Early TF-CBT, re-exposure, drug points, high-yield, summary comparison table | L1, L4 |
| MOD p27 | Adjustment intro, epidemiology, aetiology | L3 |
| MOD p28 | ICD-10 criteria, subtypes table, DDx table | L3 (subtypes labelled DSM-5-TR specifiers; ICD-10 F43.20–28 added), L4 |
| MOD p29 | DDx (GAD, bereavement), prognosis, management | L3, L14 |
| MOD p30 | High-yield points; OSCE heading (empty); promo line | L3 (promo line not used — forbidden content) |
| BOOK p74 | Dissociative intro, F>M, definitions, ICD-10 synonym vs DSM, ICD-10 criteria | L8 |
| BOOK p75 | Motor, sensory, pseudoseizures, amnesia, fugue | L8 |
| BOOK p76 | Stupor, trance/possession, mixed, Ganser, multiple personality, management start | L8 |
| BOOK p77 | Management continued (physio, CBT, hypnosis, reinforcement by type, follow-up); factitious definition + aetiology | L8, L11 |
| BOOK p78 | Munchausen, by proxy, malingering vs MUS | L11, L12, L9 |
| BOOK p79 | F43 list; ASR definition, ICD-10 criteria, emotional features | L1, L4 |
| BOOK p80 | Somatic/dissociative features, stressors, physical exhaustion risk, adaptive coping (problem-solving) | L1, L5 |
| BOOK p81 | Emotion-reducing and maladaptive coping; 6 defence mechanisms | L5, L1 |
| BOOK p82 | ASR medications; emotional + practical support; residual problems | L1 |
| BOOK p83 | Psychological support, crisis intervention, debriefing (72 h, not recommended), CBT ~5 sessions, 20–50% reduction | L1 |
| BOOK p84 | Anxiolytics 3–5 days, temazepam, SSRI indications; long-term consequences; PTSD definition and symptoms | L1, L2 |
| BOOK p85 | PTSD predisposition, latency, course, general measures, watchful waiting <4 weeks, TF-CBT first line | L2 |
| BOOK p86 | Exposure therapy, cognitive therapy, EMDR | L2, L14 |
| BOOK p87 | PTSD drugs (hypnotics ≤3 weeks, SSRI 60%, ≥12 months, non-response steps, antipsychotic add-on); adjustment disorder causes, management like ASR | L2, L3 |
| BOOK p110 | Bereavement/grief/mourning definitions, stage I–II | L6 |
| BOOK p111 | Grief vs depression, stage III, abnormal grief 3 ways, management start | L6, L7, L4 |
| BOOK p112 | Grief work (rest), drug advice; MUS intro | L7, L9 |
| BOOK p113 | Somatoform definition, ICD-10 7 types, epidemiology, predisposing factors | L9 |
| BOOK p114 | Maintaining factors, somatisation criteria, hypochondriacal criteria | L9, L10 |
| BOOK p115 | Hypochondriasis includes BDD etc., autonomic dysfunction, pain disorder, DSM BDD, management start | L9, L10 (BDD detail → Batch B) |
| BOOK p116 | Treat depression, SSRI, CBT 10–12 sessions | L9 |
| BOOK p179 | Core techniques, formal treatments, problem-solving aims/uses, decision | L14 |
| BOOK p180 | Adjustment/change uses, 30-min sessions, 4–8 sessions, steps, crisis + crisis intervention | L14, L1, L3, L5 |
| BOOK p181 | Behaviour therapy maintaining factors | L13 |
| BOOK p182 | 8 techniques; distraction; relaxation | L13 |
| BOOK p183 | Relaxation procedures, session times, disadvantages | L13 |
| BOOK p184 | Graded exposure / flooding stages | L13 |
| BOOK p185 | Response prevention, thought stopping, assertiveness | L13 |
| BOOK p186 | Self-control, contingency management | L13 |
| BOOK p187 | Cognitive therapy outline, CBT agoraphobia example, overt/covert avoidance, behavioural experiments, generalists | L13 |
| BOOK p188 | CBT principles, CBT for anxiety, stepped-care step 1 | L13 |
| BOOK p189 | Steps 2–3, panic, depression (cognitive errors, assumptions, activity scheduling) | L13 |
| BOOK p190 | Everyday CBT approach (recording thoughts, ABC, monitoring — text truncated at end) | L13 |
| CHECK §6 | PTSD vs ASR vs adjustment; flashbacks/avoidance/hypervigilance; PTSD after sexual abuse, elderly post-assault; break-up adjustment; dissociative fugue/amnesia/conversion | L1–L4, L8 |
| CHECK §13 | Conversion after trauma; somatisation vs hypochondriasis vs factitious; malingering for stress avoidance; amnesia/fugue; health anxiety non-response to reassurance | L8–L12 |
| CHECK §1 | Depression vs grief/adjustment (shared) | L4, L6 |
| PAST p2–5 | Vignettes: elderly robbery 9 months (PTSD), break-up 2 weeks (adjustment), sexual abuse 3 weeks, father's death 1 month (normal grief), scolded boy, break-up 3 months | Turned into facts in Exam focus of L2, L3, L4, L6 (no questions copied). Anxiety/phobia/personality vignettes → Batches A/B/other |
| QB digest (qbook_exam_focus.md) §2 stress/grief/dissociative/somatoform/therapies + niche list | All Batch-C facts added (ASR immediate onset, apparent disorientation, verbal aggression, no antipsychotics, antidepressants don't prevent PTSD, man-made > natural for PTSD, NET, ERP is OCD, normal stress reactions, funeral helps, BZD may block grieving, grief 6–12 months, elderly death less risk, aphonia, suggestibility, no wheelchair, fugue no LOC, depersonalisation classification, somatoform onset <30, placebo not treatment, behaviour vs cognitive technique lists, DBT, supportive therapy goals) | L1–L3, L5–L9, L13, L14 |

**Handed to another batch (covered there):**

- MOD p19 phobia comparison table (agoraphobia/social/specific onset, avoidance, first-line) → Batch B.
- BOOK p115 BDD detail (DSM-5 separate category, overvalued idea) mentioned briefly in L9/L10; full lesson is Batch B L10.
- QB niche: "thought habituation vs thought postponement/worry time" (OCD/GAD) → Batch B.
- CBT for panic/social phobia/OCD specifics (ERP detail) also belong in Batch B condition lessons; L13 carries the technique-level content.

### Batch D — Topic 12 · Psychopharmacology part 1 (principles, antidepressants, mood stabilisers, ECT)

| Source page | Lesson(s) |
|---|---|
| PP p1 (title) | — (title page, no content) |
| PP p2 (contents) | — (contents list) |
| PP p3 A1 pharmacokinetic pillars + table | L1 (L4 for lithium excretion links) |
| PP p7 C1 classes + class table | L5 (classes, comparison table); L6–L10 |
| PP p8 C2 TCA mechanism/uses/PK (AE box blank) | L7 (AEs written from BOOK p155 + standard) |
| PP p9 TCA overdose, interactions/contraindications | L7; L4 |
| PP p10 C3 SSRI mechanism, indications, PK, AEs, contraindications | L6; L4; L12 |
| PP p11 SSRI drug table; C4 MAOI enzymology | L6; L9 |
| PP p12 MAOI uses/AEs/interactions/tyramine list; C5 SNRI (blank box); C6 others | L9; L4; L8 (standard knowledge); L10 |
| PP p13 C7 algorithms; D1 lithium | L5, L11; L13, L14 |
| PP p14 lithium monitoring, pregnancy; D2 valproate/carbamazepine; lithium summary table | L13, L14; L15; L2 |
| PP p15 (OSCE box, blank) | — |
| PP p21 F1 pregnancy, F2 neonatal, F3 breastfeeding (blank), F4 elderly | L2; L3 |
| PP p22 pregnancy/neonate/breastfeeding table | L2 |
| PP p23 G1–G5 serotonin syndrome, QT, lithium interactions, MAOI rules, CNS depression | L12; L4; L13; L9 |
| PP p24 (Miscellaneous, blank) | — |
| PP p25 further points (TCA overdose, lithium, clozapine, MAOI washout, SSRI+NSAID) | L7, L13/L14, L9/L11, L4/L6. Clozapine WCC schedule → handoff to Batch E |
| PPX slide 1 (title) | — |
| PPX slide 2 (PK: gut absorption, carbamazepine induces, liver, brain, empty stomach) | L1 |
| PPX slide 3 (SSRIs inhibit, renal excretion, lithium passive filtration, diurnal variation, chlorpromazine bile) | L1 |
| PPX slide 4 (pregnancy: BZD, imipramine, fluoxetine licence, paroxetine cardiac, SSRI PPHN) | L2 (also L6 fluoxetine licence) |
| PPX slides 5–8 (anxiolytics, long-acting BZDs, BZD AEs, BZD withdrawal) | Handoff to Batch E (BZD lessons). Only BZD pregnancy/older-adult/interaction facts used in L2–L4 |
| BOOK p12 (ECT line: first-line in catatonic schizophrenia; puerperal psychosis) | L16 |
| BOOK p29 (mood stabiliser list, rapid cycling, SJS, combinations) | L15, L13 |
| BOOK p30 (acute mania drug use, lithium level, bipolar depression, maintenance, drug selection) | L15, L13 (lithium 1–2 mmol/L handled as older guidance) |
| BOOK p117 (psychiatric emergencies list) | L12/L14 (serotonin syndrome, lithium toxicity). Aggression content on p117 → Batch E (RT lesson) |
| BOOK p121 (serotonin syndrome, lithium toxicity levels; NMS management lines at top) | L12, L14 (NMS lines → Batch E; used only in L12 comparison table) |
| BOOK p122 (lithium toxicity signs, management) | L14 |
| BOOK p154 (antidepressant types, TCA mechanism/actions/uses) | L5, L7, L10 |
| BOOK p155 (TCA PK, side effects, overdose features and treatment) | L7, L1 |
| BOOK p156 (SSRI mechanism, actions, uses, PK, side effects) | L6 |
| BOOK p157 (SSRI side effects/contraindications; MAOI types, cheese reaction, uses) | L6, L9 |
| BOOK p158 (MAOI side effects; principles of antidepressant use) | L9, L5, L11, L3 |
| BOOK p159 (MAOI washout, 2nd-antidepressant failure; antimanic drugs; lithium uses/PK) | L9, L11, L13, L15 |
| BOOK p160 (lithium side effects, toxicity, precipitants, treatment) | L13, L14 |
| BOOK p161 (lithium monitoring, baseline tests, withdrawal, adjuncts in mania) | L13 |
| BOOK p176 (ECT indications, safety, mortality, ASA IV/V, contraindications) | L16 |
| BOOK p177 (pre-ECT, electrodes, bilateral placement) | L17 |
| BOOK p178 (unilateral/d'Elia, procedure, seizure duration, side effects, consent) | L17 |
| MOD p7 (non-drug table ECT row; antidepressant class table) | L5, L6, L8, L10, L16 (doses omitted; rest of non-drug table belongs to Batch A) |
| MOD p8 (durations, switching/augmentation, ECT course/AEs, elderly/pregnancy/postpartum drug points) | L11, L16/L17, L3, L2 |
| QB exam-focus digest (Section 3 + niche psychopharm list) | Added to L2, L5–L7, L8, L9, L13, L15, L16, L17, L12 |

**Handed to another batch (covered there):**

- PPX slides 5–9 (anxiolytics, long-acting BZD list incl. lorazepam = intermediate, alprazolam = short; BZD AEs; withdrawal incl. seizures, suicidal thinking) → Batch E lessons 10–11.
- PP p25 clozapine WCC monitoring (weekly ×18 w → fortnightly → monthly; myocarditis first 2 months; restart if gap > 48 h) → Batch E clozapine lesson.
- PP p23 G2 SGA QT (ziprasidone/amisulpride) — used in L4, detail belongs to Batch E atypicals.
- BOOK p117 aggression types/warning signs/causes and BOOK p121 NMS management lines → Batch E (RT and NMS lessons).
- MOD p7 non-drug table rows other than ECT, MOD p8 postpartum onset 4–6 weeks → Batch A.
- Digest items on antipsychotics/clozapine/EPS/benzodiazepines → Batch E.

### Batch E — Topic 12 · Psychopharmacology part 2 (antipsychotics, anxiolytics & hypnotics)

| Source page | Content | Lesson(s) |
|---|---|---|
| PP p4 | A2 header (blank box); B1 strategy-by-disorder table | L13 (table "Drug strategy by anxiety disorder"); also Batch B L2 |
| PP p5 | BZD mechanism, actions, PK, short/intermediate/long, dependence/withdrawal, AEs, cautions, flumazenil (indications box blank) | L10, L11 |
| PP p6 | Oral/IM administration (lorazepam RT, chlordiazepoxide alcohol, alprazolam panic/GAD), buspirone, β-blockers, Z-drugs, pregabalin, BZD summary table | L10, L9, L12, L13 |
| PP p16 | Dopamine/glutamate/serotonin hypotheses; FGA/SGA classification & potency; receptor → effect table | L1, L2, L5 |
| PP p17 | EPS syndromes; NMS; SGA comparative profile table | L3, L4, L5, L6 |
| PP p18 | Clozapine protocol (indication, start, >48 h restart, FBC, baseline, stop thresholds, risks, hypersalivation, contraindications); depot list; RT drug list incl. lorazepam/olanzapine timing | L6, L8, L9 |
| PP p19 | Metabolic box (blank); EPS table | L3 (L7 metabolic content from BOOK p173) |
| PP p20 | Atypical AEs table | L5 |
| PPX slides 9–17 (incl. 8) | BZD withdrawal ×2; antipsychotic uses; which are antipsychotics (sertraline not); clozapine AEs ×2; risperidone AEs (+ slide 15 image list); olanzapine AEs; EPS list (dry mouth not EPS) | L11 (slides 8–9), L1 (9–10), L6 (11–12), L5 (13–15), L5 (16), L2/L3 (17) |
| PPX slides 4–7 (BZD statements) | dependence, tolerance, lorazepam half-life, long-acting list, unwanted effects | L10, L11 |
| MECH (brief) | 4 pathways; FGA block effects; potency; SGA 5-HT2A; SGA receptor map | L1, L2, L5, L7 |
| BOOK p117 | Psychiatric emergencies list; aggression definition, types, warning signs, causes | L9 |
| BOOK p118 | Immediate/intermediate management; general rules; collateral information | L9 |
| BOOK p119 | Steps (prediction, prevention, de-escalation, further steps, post-incident review); oral → parenteral drugs (doses omitted) | L9 |
| BOOK p120 | RT risks; post-RT monitoring/ECG; NMS definition, setting, duration 7–10 d (21 d LAI), risk factors, features | L9, L4 |
| BOOK p121 | NMS management; serotonin syndrome (comparison only); lithium toxicity levels | L4 (NMS + SS comparison table); SS full lesson and lithium toxicity = Batch D |
| BOOK p146 | Anxiolytic/hypnotic groups; general principles; GAD drugs | L13, L10 |
| BOOK p147 | Durations; panic, social phobia, PTSD, OCD drugs; BZD actions | L13, L10 |
| BOOK p148 | BZD mechanism, PK, uses list | L10 |
| BOOK p149 | Dependence/withdrawal symptoms & timing; side effects; flumazenil | L11, L10 |
| BOOK p150 | AEs in younger patients, dry mouth/blurred vision; dependence rare at 1–2 weeks | L10, L11 |
| BOOK p151 | One-third long-term; onset 2–3 d alprazolam vs 2–3 wk diazepam; substance history; tolerance mainly sedative; none to anxiolytic in 6–12 months | L11 |
| BOOK p152 | Flumazenil; BZD duration table (incl. oxazepam); buspirone; β-blockers | L10, L13 |
| BOOK p153 | Buspirone mechanism, no effect on BZD withdrawal; zolpidem/zopiclone mechanism, PK, AEs, paradoxical reactions, hepatic caution | L13, L12 |
| BOOK p162 | Antipsychotic names, limits, dopamine/glutamate/serotonin hypotheses, mechanism, other receptors | L1 |
| BOOK p163 | PK; uses; general and drug-specific contraindications incl. clozapine list | L1, L6 |
| BOOK p164 | Cautions; hepatic/renal/pregnancy/breastfeeding; typical vs atypical; potency | L1 |
| BOOK p165 | Equal efficacy; non-psychiatric uses; chemical classes table; phenothiazine table (start) | L1, L2 |
| BOOK p166–168 | Phenothiazine table; receptor/adverse-effect table incl. EPS timing/treatment, TD risk, prolactin, α1, H1 | L2, L3 |
| BOOK p169 | Muscarinic; NMS; CVS; cholestatic jaundice; weight; sexual dysfunction causes/management | L2, L4 |
| BOOK p170 | Atypical mechanism, first-line list (incl. zotepine), efficacy/tolerability | L5, L1 |
| BOOK p171–172 | Risperidone, olanzapine, clozapine (receptors, FBC schedule, thresholds, myocarditis, GI obstruction, hypersalivation, weight, glucose, DM, seizures >600 mg, constipation), amisulpride, newer atypicals | L5, L6 |
| BOOK p173 | Metabolic syndrome criteria table; SGA side-effect grid | L7, L5 |
| BOOK p174 | Lipid/glucose grid; aripiprazole partial agonism; newer SGAs; administration principles; depot definition | L5, L7, L1, L8 |
| BOOK p175 | Depot indications, FGA/SGA depots; RT antipsychotics | L8, L9 |
| BOOK p10–12 (lines ~255–321) | Typical vs atypical AEs, TRS definition, clozapine basics, atypical list & AE grades, typical list & AEs | L1, L2, L3, L5, L6, L7 |

**Handed to another batch (covered there):**

- Serotonin syndrome full lesson, lithium toxicity levels (BOOK p121) → Batch D (L4 here has only the NMS-vs-serotonin syndrome comparison table).
- Per-disorder anxiety drug strategy (PP p4 / BOOK p146–147) is also owned by Batch B lesson 2; repeated here in L13 as a summary table only.
- Antidepressants as anxiolytics (SSRIs/SNRIs/TCAs/MAOIs) → Batch D antidepressant lessons.
- BZD/antipsychotics in pregnancy & breastfeeding detail (PPX slide 4) → Batch D L2; brief mention only in L1/L10.
- ECT for NMS/catatonia mentioned only; ECT lessons → Batch D.

## 3. Lines needing clinical review

Medical text written by Claude: every lesson should get a clinician read before the course is switched on. Points flagged by writers (W) and reviewers (R) per batch:

### Batch A — Topic 5 · Depression

**Writer flags (W)**

1. **Imipramine "safer in breastfeeding" (BOOK p90)** → written as: sertraline preferred; paroxetine also low in milk; "older texts call imipramine the safest in breastfeeding". Pregnancy: sertraline usually preferred, TCAs have long experience (both stated).
2. **Benzodiazepine for blues (BOOK p90)** → put in an "Older practice" note; current text says avoid routine use.
3. **Lithium in puerperal psychosis "breastfeeding has to be stopped"** → written as "breastfeeding is usually stopped (if continued, only as a specialist decision with infant monitoring)".
4. **ECT "treatment of choice" in puerperal psychosis** → kept as "treatment of choice in severe cases" (matches QB digest).
5. **Continue antidepressants "4–6 months" (BOOK p158) vs "≥6 months" (MOD, NICE)** → ≥6 months after remission given as the main figure, 4–6 months as "some texts". PND "9 months" (BOOK) → "at least 6 months (some texts 9 months)". Elderly 1 year kept.
6. **Recurrent depression maintenance "≥5 years" (BOOK) / "2–5 years or lifelong" (MOD)** → main figure ≥2 years (NICE), others as "some texts".
7. **BOOK p158 "Two antidepressants should be given simultaneously"** — clearly a typo for "should NOT"; written as "do not routinely combine (serotonin syndrome, drowsiness); specialist combinations e.g. adding mirtazapine".
8. **MOD DDx "Parkinson's: motor symptoms precede mood symptoms"** → not accurate (depression can be a prodrome). Written as: motor signs on examination; masked face mimics flat affect; depression is common and can precede motor signs.
9. **T3 augmentation** → listed as "specialist-only option" (NICE no longer advises routine liothyronine).
10. **Adjustment disorder onset** → MOD "within 3 months" given as DSM-5-TR; ICD-10 "within 1 month" added.
11. **Puerperal psychosis onset** → BOOK "2–3 days"; QB digest "days 3–7, rarely <48 h". Both given ("some texts 2–3 days, others days 3–7; rarely in the first 48 hours"). Recurrence "about 1 in 2 (some texts 50–65%, others 1 in 2–3)". The BOOK p91 recurrence cell is ambiguous between columns; PND recurrence written as 1 in 2–3.
12. **EPDS cut-off** → ≥9 or any self-harm answer (BOOK) as the main rule; note card adds "≥10 possible / ≥13 probable" used elsewhere; not valid in the first 2 weeks.
13. **Mother-and-baby unit** → place name removed; written "in Sri Lanka, at the national specialist mental health hospital". Check this is still true.
14. **Added standard facts (not in the given pages), please verify**: ICD-11 10-symptom/3-cluster criteria; DSM-5-TR criteria and specifiers; PHQ-9 bands; recurrence 50/70/90%; post-MI ~1 in 5, post-stroke ~1 in 3, Parkinson's ~40%; tamoxifen + fluoxetine/paroxetine interaction; NICE NG134 children (fluoxetine licensed age 8+; avoid paroxetine, venlafaxine, TCAs); SSRI late-pregnancy PPHN, neonatal adaptation, slight PPH increase; dysthymia lifetime 3–6%; light-box ~10,000 lux (not a drug dose).
15. Eponyms removed from student text (Freud, Beck, Hamilton, Cotard, Brown & Harris): scales written as HAM-D, BDI-II, MADRS; the vulnerability factors kept without the authors' names.

**Reviewer — unsure (R)**

1. **L0 epidemiology numbers don't add up.** The lesson says overall lifetime risk is ~20% ("one in five", also in the summary and key points), but gives women 10–20% and men 5–10%. Those sex figures cannot average to 20%. Two ways to fix it: (a) raise the sex figures, e.g. women ~20–25% and men ~10–12% (closer to recent US/UK lifetime data), or (b) lower the overall figure to ~10–15%. I left it as it is because the figures may follow a set reference.
2. **L16 puerperal psychosis onset.** The card says "some texts 2–3 days, others days 3–7; rarely in the first 48 hours". Day 2 is inside 48 hours, so this partly contradicts itself. The exam focus and key points use "days 2–3". Pick one teaching figure, e.g. "usually within the first 2 weeks, often in the first few days".
3. **L15 EPDS cut-off ≥9.** This matches the local validated threshold, and the note gives the UK ≥10/≥13 figures. Confirm ≥9 is the intended local figure.
4. **L8 "Review every 1–2 weeks at the start".** NG222 says review within 2 weeks of starting, or within 1 week for people aged 18–25 or at risk. The lesson says "under 25". That is consistent with the MHRA warning but slightly broader than NICE's age band. Left as it is.
5. **L0 "Middle to older age" as a risk factor** sits awkwardly next to the peak onset of 20–40 years. It is not wrong (late-life depression is common), but it could confuse students.
6. **L8/L9 maintenance "≥2 years".** This is from older NICE guidance (CG90). NG222 does not give a fixed duration; it says to discuss continuing based on relapse risk. Consider adding "Older guidance:" if strict NG222 alignment is wanted.

### Batch B — Topic 6 · Anxiety (part 1: anxiety, phobias, OCD)

**Writer flags (W)**

- Panic disorder: BOOK p59 "panic attacks should last more than 4 months" replaced by ICD-10 "several severe attacks within about 1 month" and DSM-5-TR "≥1 month worry/behaviour change"; an "Other figures" note says older texts give longer periods.
- Benzodiazepines in panic: the BOOK suggests a short initial course with an SSRI. Lesson states this AND the NICE advice against benzodiazepines in panic disorder (worse long-term outcome). Same approach for GAD (BZD only short-term crisis / specialist).
- Agoraphobia "keep a pack of alprazolam but don't use it every time": kept, with a warning that regular use becomes a safety behaviour.
- Social phobia sex ratio: BOOK says equal, MOD says F>M 1.5:1. Written as "community slight female excess, clinic samples roughly equal".
- Doses omitted: clomipramine, fluoxetine, antipsychotic augmentation (BOOK p50), propranolol 10–40 mg (MOD p18), alprazolam/clonazepam "1/day" (BOOK p60).
- Durations: GAD/panic/social "further 6 months if response at 6 weeks" kept; added "often up to 12 months" for GAD (BAP/NICE practice). OCD "1–2 years" kept and aligned with NICE "≥12 months after remission".
- OCD augmentation with lithium (BOOK p50): written as "tried, evidence weak, not standard"; antipsychotic augmentation kept as second line. Please confirm wording.
- Thought stopping: written as an older technique, rarely recommended for OCD (rebound of suppressed thoughts) and NOT a phobia treatment (digest).
- OCD prognosis "about two-thirds improve within a year" taken from the digest (older follow-up data), qualified as such.
- ICD-10 OCD vs depression priority rule (whichever came first; if neither predominates, depression primary) added from ICD-10 text.
- Paediatric licences: sertraline from 6 years, fluvoxamine from 8 years (UK) — please verify against current BNF-C; fluoxetine described as "also used" (not stated as licensed for paediatric OCD).
- Added standard knowledge not in the pages (please check): separation anxiety disorder card (checklist item; DSM-5-TR ≥4 weeks children); GAD-7 cut-offs (5/10/15; ≥10); NICE stepped care for GAD/panic/social anxiety (CBT 7–14 h for panic; sertraline first for GAD; escitalopram/sertraline for social anxiety); applied tension for blood–injection–injury phobia; paper-bag rebreathing not recommended; propranolol test dose before an event; pregabalin UK controlled-drug status; buspirone no benefit in panic/BZD withdrawal.
- BDD: prevalence (1–2%, ~10% in cosmetic/dermatology clinics), muscle dysmorphia, DSM-5-TR criteria and the NICE line that people with BDD should be assessed by mental health services before cosmetic procedures — standard knowledge, please verify phrasing.
- Trichotillomania lesson (L11) is entirely standard knowledge (no source pages; checklist item only) — FLAG FOR FULL CLINICAL REVIEW: prevalence 1–2%, adult F:M ~10:1, habit reversal first-line, NAC/olanzapine small trials, Rapunzel syndrome, alopecia areata vs tinea DDx.
- Invented mnemonics (check acceptable): GAD "WATCHERS", panic "3 Ds", ICD-10 obsession features "MIND".
- Lesson 9 (OCD) is long (14 cards, ~130 bullets) because of full source + digest coverage; could be split if the build prefers shorter lessons.

**Reviewer — unsure (R)**

1. NICE opened consultation on an updated OCD/BDD guideline in September 2026, with final publication expected February 2027. The NICE OCD/BDD callouts may need re-checking then.
2. Treatment principles, social phobia alternatives list "clonazepam, bromazepam, gabapentin, olanzapine". NICE CG159 advises against routine benzodiazepines, anticonvulsants and antipsychotics for social anxiety. I left them as "alternatives" because L6 already calls gabapentin and olanzapine "rarely used". Consider adding "(not NICE-recommended)".
3. Agoraphobia management has a "rescue" benzodiazepine supply (alprazolam) for rare use. That is defensible, but it is at odds with NICE's no-benzodiazepine stance when panic disorder co-exists. Alprazolam is also not prescribable on the NHS. Left as is because the card already limits it to short-term, rare use.
4. Panic diagnostic criteria: "attacks are common in depression, especially in men" comes from the ICD-10 text tradition. I could not confirm the "especially in men" qualifier and left it.
5. OCD: "13–20 weekly ERP sessions" is not a NICE figure. NICE describes intensity as more or less than 10 therapist hours. Left as is because it is plausible.
6. BDD: "Antipsychotic augmentation may help when insight is absent" has weak evidence (the pimozide trial was negative). Left as is because the card says "specialist" and "may help".

### Batch C — Topic 6 · Stress, grief, somatic, therapies (part 2)

**Writer flags (W)**

- Debriefing: written as NOT recommended (NICE); the 72-hour single-session practice kept only as "Older practice" note.
- EMDR: written per NICE 2018 (offered to adults with PTSD >3 months after non-combat trauma); "reserved for severe/CBT failures" kept as "Some texts".
- "Paroxetine best in UK" kept only as "Some texts"; current: sertraline and paroxetine both UK-licensed, venlafaxine alternative; NICE says do not offer benzodiazepines or drugs to prevent PTSD.
- Prazosin for nightmares: labelled off-label with mixed evidence (NICE does not recommend it).
- Adjustment subtypes table on MOD p28 matches DSM-5-TR specifiers; labelled as such and the true ICD-10 F43.20–F43.28 subtypes added.
- ASR duration: ICD-10 "usually diminishing within 24–48 h, gone within 2–3 days"; DSM-5-TR ASD 3 days–1 month; ICD-11 ASR = normal reaction (not a disorder).
- Past-paper 3-week post-assault vignette: answer depends on system — written as DSM-5-TR acute stress disorder; ICD terms point towards PTSD. Clinical reviewer may wish to confirm the intended key.
- Grief drugs: BOOK's "diazepam nocte PRN" kept (dose omitted) as short-term only; QB digest says BZDs not routinely recommended (may block grieving) — both stated consistently.
- Mummification: BOOK says "remove all reminders including clothes"; written as discouraging an untouched shrine and helping gradual sorting of belongings (keeping some belongings is normal).
- Dissociative disorder communication: BOOK "do not inform diagnosis on first encounter" rewritten as "do not label as psychiatric/hysteria before assessment is complete" plus current practice of clear positive explanation once assessed.
- Hoover's sign described without the eponym (forbidden person names); Guillain–Barré and Korsakoff replaced by descriptive terms. Ganser and Munchausen retained because PLAN names them.
- Additions from standard knowledge (flag for review): defence mechanisms beyond BOOK's six (sublimation, suppression, humour/altruism, regression, splitting, intellectualisation, isolation of affect, undoing, dissociation, conversion, acting out, identification) and maturity levels; ICD-11 complex PTSD and prolonged grief disorder criteria; DSM-5-TR PGD; DSM-5-TR somatic symptom/illness anxiety disorders; ICD-11 bodily distress disorder; factitious methods (insulin/low C-peptide), FII safeguarding; malingering clues (DSM list) and ethical points; IPT four areas; DBT; NET; pseudoseizure vs epilepsy table extended (eyes closed, pelvic thrusting, video-EEG).
- PTSD epidemiology: MOD 1–3% lifetime kept; "Other figures" note gives ~4–8% in some high-income surveys.
- Crisis intervention drug line in BOOK p180 is garbled ("for new drugs"); written as "anxiolytic or hypnotic for a few nights only".
- BOOK p190 text is truncated after "monitor and record their pro..."; completed as "problems".

**Reviewer — unsure (R)**

1. **Acute stress reaction, Prognosis:** "About 20–30% progress to PTSD". Data on people with DSM acute stress disorder give about 50% going on to PTSD. For the wider group exposed to trauma, PTSD rates are lower. The figure was left as it is. Consider "up to about half of those with acute stress disorder".
2. **Acute stress reaction, Management:** "early TF-CBT reduces PTSD by 20–50%". This is plausible from acute stress disorder trials, but the range is soft.
3. **PTSD, Epidemiology:** lifetime prevalence "about 1–3%" is low compared with WHO World Mental Health data (about 3.9%) and UK/US surveys (4–8%). A note card does give 4–8%. Consider "about 1–4%".
4. **Acute stress reaction, Drug treatment:** a short benzodiazepine course "never beyond 2 weeks" is kept as good practice (BNF says 2–4 weeks). Be aware that NICE NG116 advises against benzodiazepines to prevent PTSD.
5. **Abnormal grief, drugs:** "diazepam at night" as the example hypnotic is acceptable (BNF lists it for insomnia with anxiety), but a short-acting hypnotic is more usual.
6. **Malingering / factitious disorder:** the "unconscious motive" for factitious disorder is the traditional teaching. DSM-5-TR only requires deception without obvious external reward. Left as it is.

### Batch D — Topic 12 · Psychopharmacology part 1 (principles, antidepressants, mood stabilisers, ECT)

**Writer flags (W)**

- Lithium acute-mania level: BOOK p30 "1–2 mmol/L" and PP "0.8–1.2" written as current 0.8–1.0 with an "Older guidance" note (0.8–1.2, older texts higher; BOOK p159 "0.5–1 mEq/L" also in that note).
- Lithium monitoring: sources say levels "3-monthly"; written as NICE CG185 (1 week after start/change, 3-monthly in year 1, then 6-monthly for many, staying 3-monthly in higher-risk groups); RFT/TFT every 6 months (sources 6–12 months, both stated).
- Lithium older-adult target "0.4–0.8" is my wording for "lower end of range" — please confirm.
- Lithium haemodialysis: source "> 2.0 mmol/L"; written as "> 2.0 with severe features or renal failure; discuss with poisons service" plus a TOXBASE callout. Added: charcoal does not bind lithium; whole bowel irrigation for modified-release.
- Serotonin syndrome: PP p23 suggests dantrolene/bromocriptine. Written as NMS treatments not recommended in serotonin syndrome (bromocriptine may worsen it), in an "Other figures" note. Added Hunter criteria and cyproheptadine (from BOOK).
- Imipramine "better than new drugs" in pregnancy (PPX slide 4 / PP p21): written as sertraline usually preferred now, TCAs longest experience, with an "Older guidance" note.
- BOOK p158 sentence about giving two antidepressants together: written as "avoid routinely combining two antidepressants (specialist combinations only)".
- BOOK p155 lists hyponatraemia under alpha-adrenergic effects and "postural hypotension mainly in adults": written as hyponatraemia separately and postural hypotension especially in older adults. NMS kept as a rare TCA effect.
- ECT contraindication "MI within 6 months": written as "within 6 months in many protocols; about 3 months in others"; stated there are no absolute contraindications (raised ICP closest).
- ECT mortality 1/10,000 kept; modern lower estimate (about 2 per 100,000 treatments) added.
- ECT in catatonia: BOOK p12 "first-line only in catatonic schizophrenia" vs BOOK p176 "catatonia not responding to benzodiazepines" — written as benzodiazepines first, ECT if they fail and first-line in malignant catatonia; older-text wording kept in the indications table.
- d'Elia placement: source says "one inch below" the tragus–tragus/nasion–inion intersection; written as "about one inch from the vertex" over the right parietal cortex — please check wording.
- Consent for incapacitous patients: source (family involvement) kept; UK MHA s58A/SOAD added as context.
- MAOI washout: added ≥5 weeks after fluoxetine and ~3 weeks after clomipramine/imipramine (BNF); moclobemide interval left as "much shorter — check BNF" (not given a number).
- SNRI lesson (PP p12 box blank) written from standard UK knowledge (BNF/NICE): venlafaxine BP, discontinuation, duloxetine hepatic caution, neuropathic pain, stress incontinence.
- Valproate: MHRA 2024 rules (not started under 55 without two specialists; PPP; advice for men) and NICE "do not offer to women of childbearing potential" used. "About 1 in 10" malformations and "up to 3–4 in 10" neurodevelopmental figures are standard MHRA figures — please confirm wording.
- Carbamazepine HLA-B*1502 testing and lamotrigine SJS/valproate interaction are standard additions, not in the sources.
- Lithium mechanism: sources say "inhibits inositol-1-phosphate (IP3) signalling"; written as inositol monophosphatase inhibition → reduced IP3 signalling + GSK-3; the digest's "sodium substitution" statement added.
- No drug doses included (mg grep clean); kept only lithium levels/timing, washout periods, durations, ECT seizure durations.

**Reviewer — unsure (R)**

1. **L16 Pre-ECT investigations**: "chest X-ray" and "echocardiogram in older adults" as routine. In UK practice neither is routine; they are done only when indicated. This may be standard local practice, so I left it.
2. **L16 Seizure adequacy**: "≥ 20 s adequate; < 15 s restimulate" leaves 15–20 s undefined. L16 card 5 says "about 15–25 seconds or more". Current RCPsych guidance weighs EEG quality and clinical response over a fixed duration. Consider adding "15–20 s: judge on EEG quality and response".
3. **L15 ASA grade**: "ECT should not be given to ASA IV/V except as a life-saving last resort" is stricter than most guidance, which treats it as a high-risk anaesthetic decision. I left it because it already allows an exception.
4. **L5 SSRIs, cardiac disease**: "fluoxetine and paroxetine acceptable; no need to avoid them within 2 months of an MI" is an unusual claim. Sertraline is the evidence-based choice (SADHART), so this could be simplified.
5. **L9 Reboxetine**: "panic in some guidance". It is not UK-licensed for panic and is not in NICE CG113, so this could be removed.
6. **L1 Pregnancy**: "chlorpromazine reported malformations" rests on old, weak data. Current reviews show no consistent signal for first-generation antipsychotics.
7. **L6 TCAs, enuresis**: amitriptyline is no longer UK-licensed for nocturnal enuresis (imipramine and nortriptyline are).
8. **L14 Maintenance**: "continue at least 2 years after a single episode" is a common teaching figure but is not explicit in NICE CG185.

### Batch E — Topic 12 · Psychopharmacology part 2 (antipsychotics, anxiolytics & hypnotics)

**Writer flags (W)**

- Acute dystonia treatment: source "IM benztropine/benzhexol" — benzhexol has no IM form; written as IM/IV procyclidine or IM benztropine, then oral benzhexol/procyclidine.
- Akathisia: source "treated with benzhexol" — written as dose reduction/switch, propranolol, benzodiazepine first; anticholinergics "used but less effective".
- Clozapine "first dose hypertension" (BOOK p11) written as first-dose **hypotension**/collapse (current fact).
- TRS duration: written "about 6–8 weeks each (NICE)", with "Some texts: at least 8 weeks".
- Clozapine start dose (12.5 mg) and max (900 mg) omitted as doses; restart rule written as "restart at the initial starting dose and re-titrate". Seizure threshold >600 mg/day kept (allowed).
- Clozapine amber thresholds (WCC 3.0–3.5, ANC 1.5–2.0), troponin/CRP baseline, benign ethnic neutropenia, CYP1A2/smoking — standard UK practice added, not in source.
- Metabolic syndrome fasting glucose: source 110 mg/dL → written ≥100 mg/dL with "older criteria used ≥110"; South Asian waist cut-offs (≥90/≥80 cm) added.
- Physical health monitoring schedule (weekly weight 6 weeks, 12 weeks, 1 year, annually) and ≥7% weight-gain threshold — from NICE/standard practice, not source.
- NMS: incidence (0.01–0.2%), mortality (5–10%), rechallenge ≥2 weeks — standard knowledge added. Source "first 10 days" written as "first days to 2 weeks (most within 10 days to a month)".
- RT: doses omitted (lorazepam, olanzapine, haloperidol, promethazine, midazolam). Monitoring frequency (every 15 min first hour) and NICE "IM lorazepam not within 1 hour of IM olanzapine" added; zuclopenthixol acetate flagged as not for naïve patients.
- Depot: "limited to high-potency antipsychotics" and "involuntary treatment" kept but framed with modern indications (patient preference, adherence); pipotiazine noted as discontinued in many countries; olanzapine pamoate 3-hour observation added.
- BZD withdrawal taper fraction (1/8–1/10 every 1–2 weeks) from BNF — a proportion, not an mg dose.
- Buspirone: source "partial agonist at dopamine receptors" written as "weak activity at dopamine D2 receptors" (it is mainly a D2 antagonist) — please confirm wording.
- Propranolol dose (20–40 mg tds) omitted. Added NICE: β-blockers not routinely for social anxiety/GAD; overdose danger.
- Pregabalin: UK controlled-drug status, respiratory depression with opioids added (MHRA).
- Hydroxyzine QT warning (MHRA) added; daridorexant and melatonin (≥55 years) added to insomnia table — standard current UK practice, not in source.
- QB exam-focus digest checked after first draft — see section 4.

**Reviewer — unsure (R)**

1. **Chlorpromazine contraindicated in hypothyroidism** (Lesson 1, Contraindications): older BNF wording; current BNF lists hypothyroidism under cautions. Left as is; consider "caution".
2. **Clozapine monitoring after 2 years**: some countries (US FDA REMS removed 2025; Australia, others) have relaxed long-term FBC monitoring. UK schedule as written is still the standard I can confirm; check for any 2025–26 MHRA/UK monitoring-service change before publishing.
3. **IM olanzapine** (Lessons 5 and 9): short-acting IM olanzapine is no longer marketed in the UK (import only). It is still used in Sri Lanka and in Maudsley protocols, so left in.
4. **Hypersalivation — "benzhexol in some protocols"** (Clozapine): unusual choice; standard options are hyoscine, pirenzepine, glycopyrronium, atropine drops. Left in because it is qualified.
5. **"Pharmacological rapid tranquillisation is preferred to physical methods"** and the flow order RT → seclusion/restraint (Rapid tranquillisation): NICE NG10 treats restraint, RT and seclusion all as restrictive interventions without such a ranking, and restraint is often needed to give IM RT. Consider softening.
6. **"Little evidence of tolerance to the anxiolytic effect within 6–12 months"** (BZD dependence): older figure; current view is that anxiolytic tolerance does develop in some patients. Left in.
7. **Midazolam "sleep onset"** use (Benzodiazepines table): not a UK use for insomnia (licensed as a hypnotic in some countries). Left in.
8. **"Agitation in the elderly — olanzapine, risperidone"** (Lesson 1, Indications): in the UK only risperidone is licensed (short-term, up to 6 weeks, for persistent aggression in Alzheimer's dementia).

## 4. Reviewer points settled in the final file

- A: lifetime risk now "roughly 10–20%, women about twice men"; puerperal psychosis onset now consistent ("usually days 3–7, almost always within 2 weeks"); recurrent-depression maintenance "at least 2 years … NICE now individualises". EPDS cut-off ≥9 kept (local figure) with ≥10/≥13 in a note.
- B: agoraphobia "rescue alprazolam" rewritten as older practice, now avoided (safety behaviour, dependence). "Panic attacks in depression, particularly in men" kept — ICD-10 F41.0 wording.
- C: PTSD lifetime prevalence now 4–8% (UK/US; WHO ~4%; some texts 1–3%); ASR/ASD → PTSD now "about 20–50%" rather than a fixed 20–30%.
- D: ECT seizure "≥15–20 s adequate, <15 s restimulate" (gap closed); chest X-ray/echo before ECT "when indicated", not routine; post-MI line now "sertraline first choice; avoid TCAs; caution venlafaxine/high-dose citalopram" (unsupported fluoxetine/paroxetine claim removed).
- E: agitation in dementia — risperidone is the UK-licensed option (short-term, ≤6 weeks); RT/seclusion/restraint now "least restrictive option after de-escalation fails" (no ranking).

Build kit (briefs, batch JSON, coverage and review files, `build.py`): side-session-notes/local_8884fd86…/psy_5_6_12/.

## 5. Deliberate overlaps with the other Psychiatry files (check when reviewing the whole course)
- Topic 3 (schizophrenia) teaches antipsychotics *as used in schizophrenia*; topic 12 has the full drug lessons (pathways, receptor side effects, EPS, NMS, clozapine, metabolic, depot).
- Topic 4 has "Lithium in bipolar disorder" and a "Valproate, carbamazepine & lamotrigine" lesson; topic 12 has the full Lithium, Lithium toxicity and Valproate/carbamazepine/lamotrigine lessons (same facts; check the numbers agree — topic 12 uses NICE 0.6–0.8 maintenance, 0.8–1.0 acute, older 0.8–1.2; toxicity >1.5, severe >2.0; dialysis by EXTRIP criteria with "older guidance >2.0").
- Topic 8 has benzodiazepine misuse/dependence; topic 12 has "Benzodiazepine dependence & withdrawal" (pharmacology angle).
- Topic 11 has insomnia + hypnotics in insomnia; topic 12 has "Z-drugs & insomnia drugs".
- Topic 2 has depressive pseudodementia; topic 5 has "Depression in older adults & pseudodementia".
- Topic 7 has suicide risk assessment; topic 5 "Assessment & suicide risk" covers the depression-specific risk list.

## 6. ICD-11 update (2026-11-29, user-approved)
Rule applied to every lesson: ICD-11 first as the current system; ICD-10 kept where useful for exams but labelled "ICD-10 (older, still asked in exams)" or moved into an "Older classification (ICD-10)" note; DSM-5-TR given where it differs.
- ICD-11 names/codes added across topics 5 and 6 (6A70–6A73, 6B00–6B06, 6B20–6B25, 6B40–6B43, QE84, 6B60–6B66, 6C20, 6D50/6D51, QC30, 6E20/6E21); every ICD-10 F-code labelled older (~120 card changes, list in kit `out/icd11_changes.md`).
- Anxiety treatment-principles, phobias overview, malingering lessons reframed ICD-11 first (malingering = QC30, not a mental disorder; compared with factitious 6D50/6D51).
- NEW lesson: Olfactory reference disorder (ICD-11 6B22), OCD-related subtopic, after BDD (topic 6 now 26 lessons).
- "Multiple personality" → dissociative identity disorder 6B64 / partial DID 6B65 (old term labelled).
- "Catatonic schizophrenia" (3 places) → subtypes removed in ICD-11/DSM-5, catatonia coded separately; old term labelled ICD-10.
- Titles renamed ICD-11-first: "Diagnosis & severity (ICD-11, DSM-5-TR, ICD-10)", "Social anxiety disorder (social phobia)", "Hypochondriasis (health anxiety disorder)".
- Independent reviewer checked every changed line + the new lesson: all codes verified, 21 fixes (e.g. ECT in catatonia wording, bodily distress duration, 3 lost ICD-10 phobia descriptions restored in the older note).
- Retest on fresh scratch copy: run 1 = 73 lessons + 18 subtopics, run 2 = 0/0; counts match; 73 valid JSON; 0 forbidden words; 0 `->`.

### ICD-11 review — unsure
— needs clinical review
- **Lesson titles still put ICD-10 first or use ICD-10 names.** These are "[A] Diagnosis & severity (ICD-10, ICD-11, DSM-5-TR)", "[C] Hypochondriacal disorder (health anxiety)" and "[B] Social phobia (social anxiety disorder)". Titles were not changed because they may be used to match lessons on import. Rename only if titles are not match keys: suggested "Diagnosis & severity (ICD-11, DSM-5-TR, ICD-10)" and "Hypochondriasis (health anxiety)".
- **Dissociative table, ICD-11 column.** Dissociative stupor (F44.2) and mixed (F44.7) show "—". I could not confirm a specific ICD-11 home for dissociative stupor, so "—" was left.
- **Remaining ICD-10 sub-bullets.** These are the ICD-10 research criteria lines in GAD and Panic, the ICD-10 typical complaints in Social anxiety, and two lines in BDD. Each sits under a parent bullet or heading marked "ICD-10 (older, still asked in exams)", so they were left without their own label.
- **D ECT row.** It says schizophrenia subtypes are "now symptom specifiers". That is exact for ICD-11. DSM-5 instead uses dimensional severity ratings plus a "with catatonia" specifier. Left as is.
- **[C] Factitious disorder.** It says the "motive is unconscious". That is the traditional teaching, not an ICD-11 requirement (ICD-11 needs only identified deception, without obvious external reward). This was outside the ICD-11 diff, so it was not changed.

## 7. Import warning — existing "Psychiatry" course in lms_db
At the 2026-11-29 retest, `lms_db` already had an **active** course titled "Psychiatry" (id 17, no topics). `0-psychiatry-course-topics.sql` finds the course by title, so it would attach the 12 topics (and all lessons) to that active course instead of creating a new hidden one — the lessons would be visible to students at once. Decide before import: rename/retire course 17, or point the files at it on purpose.

## 8. Final audit fixes (2026-11-30, audit report `~/Desktop/updates/psychiatry/_audit/report_g2.md`)
- Both major items fixed: OCD has no current "≥2 weeks" rule (ICD-11 6B20: time-consuming, e.g. >1 h/day, or distress/impairment; 2 weeks only as ICD-10 older); puerperal psychosis onset worded the same in all 6 places ("usually in the first week (often from day 2–3), almost always within 2 weeks").
- All 18 minor accuracy items fixed, incl. PTSD ICD-11 first (≥ several weeks; re-experiencing, avoidance, sense of current threat) with DSM-5-TR "4 clusters, >1 month" labelled; acute stress reaction ICD-10 limits labelled older (ICD-11 QE84 = non-disorder); peptic ulcer as a stress illness removed; appearance preoccupation → BDD 6B21; clozapine "not a licensed mood stabiliser, but used in refractory bipolar disorder" in both lessons; ECT seizure "≥20 s on EEG adequate, ≥15 s acceptable, <15 s → restimulate" everywhere; pre-ECT chest X-ray "when indicated (many units do it routinely)".
- All 24 "some/older/many texts", "older teaching" leaks reworded (older guidance / other figures / older practice); 0 left.
- 9 non-dose coverage gaps added; dose items skipped (T5-C1, T12-C1, plus OCD/propranolol/clozapine/amisulpride doses) per the dose rule.
- Reviewer checked all 91 added / 79 removed lines: 9 further fixes (e.g. lithium steady-state line restored, hypnotic limit 2–4 weeks consistent with E, seasonal qualifier recurrent-only).
- Retest on fresh scratch copy: run 1 = 73 lessons + 18 subtopics, run 2 = 0/0; counts match; 73 valid JSON; 0 forbidden words; 0 `->`. Change log + review: kit `out/audit_g2_changes.md`, `out/audit_g2_review.md`.
