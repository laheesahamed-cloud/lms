# Psychiatry — topics 10 (Child & Adolescent Psychiatry) and 11 (Eating, Sleep & Sexual Disorders)

Built 2026-11-29. SQL: `~/Desktop/updates/psychiatry/4-psychiatry-topics-10-11.sql` (776 KB, 44 new lessons, 9 subtopics, 510 cards).
Run `0-psychiatry-course-topics.sql` first. Add-only: INSERTs guarded by NOT EXISTS (topic + subtopic name / lesson title), no
DELETE / DROP / TRUNCATE / ALTER, `content_version` raised once if anything was added. **Not imported anywhere; not run on `lms_db`.**

Tested on scratch DB `psy1011_scratch` (copy of lms_db): 0 + 4 run twice → run 1 added 44 lessons, run 2 added 0;
topic `lesson_count` / `subtopic_count` and course `lesson_count` match the real rows; every lesson has a subtopic and a unique
sort_order; all note_data JSON parses; no banned wording.

Kit (internal): side-session-notes/…/psy_10_11/ — `lessons/*.md` (markup), `build.py`, `test.sh`, `review/*.md` (6 reviewer reports).

## Sources used
- The Child psychiatry / eating / sleep / sex resource — 54 pages (main source, all pages).
- The second Psychiatry resource — eating p92–98, sleep p99–103 (p99 figure read from the PDF), sexual p104–109, child p123–145.
- Exam focus only (no questions copied): the question bank (~600 Qs; every child/eating/sleep/sexual item listed in
  `psy_10_11/raw/exam_focus.md`), the checklist (child section + eating/sexual/sleep section) and the past-paper discussion
  (its questions are on stress/anxiety/personality — no topic 10–11 item).

## Lessons in order
| # | Topic | Subtopic | Lesson | Cards |
|---|---|---|---|---|
| 1 | 10 | Assessment & classification | Assessment of the child and adolescent | 17 |
| 2 | 10 | Neurodevelopmental disorders | Intellectual disability | 12 |
| 3 | 10 | Neurodevelopmental disorders | Autism spectrum disorder | 18 |
| 4 | 10 | Neurodevelopmental disorders | Asperger's syndrome (older term, now autism spectrum disorder) | 10 |
| 5 | 10 | Neurodevelopmental disorders | Rett syndrome | 11 |
| 6 | 10 | Neurodevelopmental disorders | Developmental language disorder | 12 |
| 7 | 10 | Neurodevelopmental disorders | Specific learning disorder (dyslexia, dyscalculia, dysgraphia) | 11 |
| 8 | 10 | Neurodevelopmental disorders | Attention-deficit/hyperactivity disorder (ADHD) | 19 |
| 9 | 10 | Neurodevelopmental disorders | Tic disorders and Tourette syndrome | 11 |
| 10 | 10 | Disruptive behaviour disorders | Oppositional defiant disorder | 12 |
| 11 | 10 | Disruptive behaviour disorders | Conduct disorder | 14 |
| 12 | 10 | Emotional disorders & school problems | Anxiety and emotional disorders in children | 13 |
| 13 | 10 | Emotional disorders & school problems | Separation anxiety disorder | 11 |
| 14 | 10 | Emotional disorders & school problems | School refusal | 12 |
| 15 | 10 | Emotional disorders & school problems | Selective mutism | 11 |
| 16 | 10 | Elimination disorders | Enuresis | 10 |
| 17 | 10 | Elimination disorders | Encopresis | 11 |
| 18 | 10 | Child protection | Child abuse and neglect | 11 |
| 1 | 11 | Eating disorders | Overview and classification | 10 |
| 2 | 11 | Eating disorders | Anorexia nervosa | 17 |
| 3 | 11 | Eating disorders | Medical risk and refeeding syndrome in anorexia | 12 |
| 4 | 11 | Eating disorders | Bulimia nervosa | 13 |
| 5 | 11 | Eating disorders | Binge eating disorder | 9 |
| 6 | 11 | Eating disorders | Avoidant/restrictive food intake disorder and pica | 9 |
| 7 | 11 | Sleep disorders | Normal sleep and classification | 12 |
| 8 | 11 | Sleep disorders | Insomnia | 13 |
| 9 | 11 | Sleep disorders | Hypersomnolence and excessive daytime sleepiness | 9 |
| 10 | 11 | Sleep disorders | Narcolepsy | 11 |
| 11 | 11 | Sleep disorders | Obstructive sleep apnoea | 12 |
| 12 | 11 | Sleep disorders | Circadian rhythm sleep–wake disorders | 9 |
| 13 | 11 | Sleep disorders | Sleepwalking and night terrors (NREM parasomnias) | 11 |
| 14 | 11 | Sleep disorders | Nightmare disorder | 10 |
| 15 | 11 | Sleep disorders | REM sleep behaviour disorder | 9 |
| 16 | 11 | Sleep disorders | Restless legs syndrome | 11 |
| 17 | 11 | Sexual disorders | Sexual dysfunction: overview, causes and assessment | 13 |
| 18 | 11 | Sexual disorders | Erectile dysfunction | 12 |
| 19 | 11 | Sexual disorders | Premature ejaculation | 10 |
| 20 | 11 | Sexual disorders | Low sexual desire and delayed ejaculation | 11 |
| 21 | 11 | Sexual disorders | Vaginismus | 9 |
| 22 | 11 | Sexual disorders | Dyspareunia | 9 |
| 23 | 11 | Sexual disorders | Female orgasmic disorder | 10 |
| 24 | 11 | Sexual disorders | Drug-induced sexual dysfunction | 11 |
| 25 | 11 | Sexual disorders | Gender dysphoria | 12 |
| 26 | 11 | Sexual disorders | Paraphilic disorders | 10 |

Every lesson: definition/epidemiology → causes → pathophysiology → clinical features → criteria → red flags → differential →
assessment → management → prognosis → **🎯 Exam focus** (with an "Exam trap" callout). Sort order 1000 gaps per topic.

## Coverage — main resource (54 pages)
| Page(s) | Content | Lesson |
|---|---|---|
| 1 | Title page | — (no content) |
| 2–5 | ASD: core features, associated features, epidemiology, aetiology, DSM-5 criteria, clinical profile, DDx, management (ABA/EIBI, PECS, eye-contact games, parenting, schooling), drugs + side effects, prognosis | Autism spectrum disorder |
| 6–7 | Asperger's: ICD-10 criteria, epidemiology 8:1, features, assessment tools, management, prognosis | Asperger's syndrome |
| 8–9 | Rett: MECP2, onset, regression, hand movements, motor, feeding/autonomic, neuro, investigations, management | Rett syndrome |
| 10–13 | ADHD: ICD-10 / DSM-5 criteria, features, associated, epidemiology, aetiology, DDx, prognosis, management, stimulants, non-stimulants, monitoring | ADHD |
| 14–15 | Tics / Tourette: definitions, epidemiology, aetiology (PANDAS), features, DSM-5, HRT/CBIT, drugs, prognosis | Tic disorders and Tourette syndrome |
| 16–18 | Separation anxiety: epidemiology, aetiology, DSM-5, features, DDx, CBT/parents/school, SSRIs, prognosis | Separation anxiety disorder |
| 19–21 | ODD: all sections | Oppositional defiant disorder |
| 22–25 | Conduct disorder: all sections incl. subtypes, MST | Conduct disorder |
| 25–27 | School refusal: all sections incl. truancy | School refusal |
| 28–29 | Enuresis: definition, classification, epidemiology, aetiology, assessment, management, prognosis | Enuresis |
| 30–31 | Encopresis: all sections | Encopresis |
| 31, 40, 46, 54 | "How does this appear in OSCE?" headers (no content) | — |
| 32–34 | Anorexia: all sections; hospitalisation criteria, refeeding | Anorexia nervosa; Medical risk and refeeding syndrome |
| 35–37 | Bulimia: all sections | Bulimia nervosa |
| 38–40 | Binge eating disorder: all sections | Binge eating disorder |
| 41–42 | Sleep: introduction, epidemiology, classification | Normal sleep and classification |
| 42–43 | Insomnia, sleep hygiene | Insomnia |
| 43 | Hypersomnolence | Hypersomnolence and excessive daytime sleepiness |
| 43–44 | Narcolepsy | Narcolepsy |
| 44 | OSA, AHI | Obstructive sleep apnoea |
| 44–45 | Circadian rhythm disorders | Circadian rhythm sleep–wake disorders |
| 45 | Parasomnias: nightmares, night terrors, sleepwalking, RBD, RLS, sleep paralysis + management | NREM parasomnias; Nightmare disorder; RBD; Restless legs syndrome |
| 45–46 | Prognosis, exam pearls, comparison table | Normal sleep and classification (table) + each sleep lesson |
| 47 | Sexual disorders introduction, 3P factors, epidemiology | Sexual dysfunction: overview |
| 48–49 | Classification (dysfunctions, paraphilias, gender dysphoria), aetiology, phase table | Overview; Paraphilic disorders; Gender dysphoria |
| 50 | Erectile dysfunction | Erectile dysfunction |
| 51 | Premature ejaculation; vaginismus | Premature ejaculation; Vaginismus |
| 52 | Vaginismus management; female orgasmic dysfunction | Vaginismus; Female orgasmic disorder |
| 53 | Gender dysphoria; paraphilias | Gender dysphoria; Paraphilic disorders |
| 54 | Paraphilia investigations/management | Paraphilic disorders |
| 47–48 (classification list) | Male hypoactive desire, female interest/arousal, delayed ejaculation, genito-pelvic pain, substance-induced | Low sexual desire and delayed ejaculation; Dyspareunia; Drug-induced sexual dysfunction |

## Coverage — second resource (matching chapters)
| Page(s) | Content | Lesson |
|---|---|---|
| 92 | Eating disorder classification (DSM-5 vs ICD-10), AN epidemiology | Overview and classification; Anorexia nervosa |
| 93 | AN criteria, subtypes, BMI severity, aetiology table | Anorexia nervosa |
| 94 | AN features, precipitants, physical features by system | Anorexia nervosa |
| 95–96 | AN DDx (incl. Kleine–Levin), assessment, endocrine, urgent parameters, management | Anorexia nervosa; Medical risk and refeeding syndrome |
| 96–98 | Bulimia epidemiology, criteria, aetiology, features, physical effects, management; BED definition | Bulimia nervosa; Binge eating disorder |
| 99 | Normal sleep stages table, dyssomnia/parasomnia tree (figure) | Normal sleep and classification |
| 100–101 | Insomnia types, assessment, treatment, sleep hygiene | Insomnia |
| 101 | Hypersomnia causes table | Hypersomnolence and excessive daytime sleepiness |
| 101–102 | Narcolepsy | Narcolepsy |
| 102 | OSA | Obstructive sleep apnoea |
| 102–103 | Parasomnias, nightmares, night terrors | NREM parasomnias; Nightmare disorder |
| 104 | Sexual dysfunction definition, phase table, causes, 3P factors | Sexual dysfunction: overview |
| 105–107 | ED: causes, investigations, sex therapy (4 steps), PDE-5 inhibitors, alprostadil, devices | Erectile dysfunction; Overview (sex therapy) |
| 107 | Premature ejaculation; vaginismus | Premature ejaculation; Vaginismus |
| 108 | Vaginismus management; female orgasmic dysfunction; gender identity disorders; paraphilias | Vaginismus; Female orgasmic disorder; Gender dysphoria; Paraphilic disorders |
| 109 | Paraphilia definitions | Paraphilic disorders |
| 123–124 | Child disorder classification, assessment of the child, psychometrics, family/teacher info | Assessment of the child and adolescent; Anxiety and emotional disorders in children |
| 124–126 | Intellectual disability: ICD-10 table, aetiology | Intellectual disability |
| 126–131 | Autism: ICD-10 F84 list, criteria, features, epidemiology, aetiology, DDx, M-CHAT/CARS, EIBI, parenting, schooling, family, prognosis | Autism spectrum disorder |
| 132–133 | Asperger's criteria, management | Asperger's syndrome |
| 133 | Rett features | Rett syndrome |
| 134–139 | ADHD: criteria, associated problems, aetiology, epidemiology, DDx, prognosis, parent/teacher advice, behaviour modification, medication | ADHD |
| 140–141 | Conduct disorder | Conduct disorder |
| 142 | ODD | Oppositional defiant disorder |
| 143 | Juvenile delinquency | Conduct disorder |
| 143–145 | Tic disorders: types table, transient/chronic/Tourette, associations, aetiology, drugs, behavioural | Tic disorders and Tourette syndrome |

Resource items deliberately not copied as written (corrected or labelled older): ASD 1/1000 and "M:F 1:4"; methylphenidate
"increases dopamine release" (it blocks reuptake) and "reduction of BP" (stimulants raise BP); yearly WBC count (older);
"ICD-10 divides anorexia into two types" (DSM-5 subtypes); bulimia "2/week" (DSM-IV); "SSRIs prevent relapse" in AN;
night terrors "benzodiazepines and imipramine treatment of choice" (older); RLS dopamine agonists first-line (older);
tadalafil "12 hours before" (lasts up to 36 h); sildenafil "increases NO production"; PE "fluoxetine 60 mg" (conflicting dose
left out); candle-flame eye-contact game (made safe); named therapy ward/day (removed). Doses kept only for familiar drugs.

## Lines needing clinical review
- ADHD: "~25% still symptomatic at 30"; ICD-10 prevalence 2.2% boys / 0.7% girls; atomoxetine "preferred" with tics/anxiety/
  substance risk; atomoxetine liver injury "some texts: ~1 in 50 000" (kept from a resource).
- Conduct disorder: "~90% of recidivist delinquents meet CD criteria". Tics: comorbidity ranges (ADHD ≤60%, OCD 30–40%).
- ASD: "~3% in recent US surveys" (CDC 2025); savant skills ~10%. Asperger: "structured checklist of 11 qualities" matches no
  recognised tool (kept neutrally; ASSQ/AQ/ADOS-2/ADI-R named). Rett onset 7–24 months vs classic 6–18 months.
- Assessment: "≤10 words at 4 years" as abnormal (exam-bank fact; concern should start much earlier).
- ID: Down syndrome life expectancy ~60 y; dementia tool name (DMR, since renamed).
- Emotional: anxiety ~5–10% commonest; childhood depression rates; separation anxiety peak 7–9 years; school refusal peak ages;
  child-abuse "torn frenulum" indicator; encopresis prevalence 1–3%. Sri Lanka services (NCPA 1929, police bureau, JMO) were
  checked by the reviewer.
- Eating: exact MEED 2022 red/amber cut-offs not stated (two resource threshold sets + MEED framing given); MEED start
  1400–2000 kcal/day; "MANTRA" acronym; bulimia crude mortality ~2–3%.
- Sleep: primary insomnia ~15%; night terrors more common in boys, peak 5–6 y; OSA 4% men / 2% women (symptomatic OSAHS);
  narcolepsy type 1 key-point simplification.
- Sexual: dysfunction prevalence ranges; older phase-table grouping (vaginismus/dyspareunia under plateau); "delayed
  ejaculation least common"; SSRI sexual side effects "up to half"; gender dysphoria UK puberty-blocker/hormone policy is
  changing — re-check before each release; "~0.5% of adults" transgender figure.
- All 44 lessons were drafted with Claude and reviewed by independent reviewer passes (70 fixes in total); a clinician should
  still read them before the course is switched on (it stays `inactive` until then).

## ICD-11-first update (2026-11-29, user-approved)
- All 44 lessons now give ICD-11 first as the current system, then DSM-5-TR, then ICD-10 labelled "older, still asked in exams".
- Old terms only as labelled older terms: Asperger's syndrome (lesson renamed "Asperger's syndrome (older term, now autism
  spectrum disorder)"; ICD-11 6A02.0), hyperkinetic disorder (→ ADHD 6A05 with its presentations), mental retardation
  (→ disorders of intellectual development 6A00).
- ICD-11 codes/placement added: 6A00–6A05, tics 8A05, 6C00/6C01, 6C90/6C91, 6B05/6B06, 6B80–6B85 (BED 6B82, ARFID 6B83),
  sleep–wake disorders as their own chapter 7 (7A00, 7A01, 7A20, 7A41, 7A6x, 7A80, 7B00, 7B01), sexual dysfunctions and gender
  incongruence in chapter 17 "conditions related to sexual health" (HA00–HA03, HA20, HA60/HA61; not mental disorders),
  paraphilic disorders 6D30–6D3Z, Rett LD90.4. Eating classification table reordered to ICD-11 | DSM-5-TR | ICD-10 (older).
- ~228 lines changed (log: kit review/icd11-changes.md); independent reviewer checked every changed line (5 fixes).
- Still for clinical check: ICD-11 duration wording for separation anxiety ("several months" not stated) and the vague ICD-11
  conduct-dissocial duration ("over an extended period").
- Rebuilt and re-tested on psy1011_scratch: run 1 adds 44, run 2 adds 0; JSON parses; no banned words.

## Final-audit fixes (2026-11-30)
Independent audit verdict READY (no critical/major errors). Applied: prevalence bullet trap removed (kept in Exam focus);
Enuresis callout/Exam focus aligned with NICE (no general fluid restriction; with desmopressin no fluids 1 h before–8 h after);
ASD motor delay = "may be associated, not diagnostic"; MECP2 added to ASD genes; RLS oral iron ferritin ≤75 µg/L and TSAT <45%
(AASM 2024); paedophilic disorder child "generally 13 years or younger"; primary insomnia "the minority (~15%)"; night-terror
older practice reworded; ED study name removed; all "some texts"/"older texts" → "other/older figures", "in some studies",
"older descriptions". Optional dose additions skipped (dose rule). Rett ICD-11 LD90.4 confirmed. Reviewer checked every changed
line (no changes needed). Rebuilt (776 KB); scratch test: run 1 adds 44, run 2 adds 0; JSON parses; no banned words.
