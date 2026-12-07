/*
 * Content for the public ERPM page (/erpm). Plain data, no imports, so the
 * build step scripts/build/prerender-exam-pages.mjs can read the same text and
 * write it into dist/erpm/index.html for search engines (docs/SEO.md S3).
 *
 * Exam facts: SLMC wording only. No dates, pass marks or paper counts here.
 * Sample questions: written for this page in our own words (not copied from
 * books or past papers), checked for accuracy 2026-12-05. The page makes no API calls and reads no database rows.
 */

export const ERPM_META = {
  path: '/erpm',
  title: 'ERPM MCQs & Notes Sri Lanka | Free SBA Questions | xyndrome',
  description:
    'Free ERPM MCQs with explanations. SBA and True/False questions, notes and timed mock exams for the SLMC ERPM in Sri Lanka. Try 5 now, no sign-up.',
};

export const ERPM_HERO = {
  titleAccent: 'ERPM',
  titleRest: 'MCQs, notes and model papers in one app.',
  lead: 'For Sri Lankans who studied medicine abroad. Exam-style questions, notes you can write on and timed mock exams, in one app.',
  points: [
    'Every answer explained, not just marked',
    'Built around Sri Lankan guidelines',
    'Study on your phone, wherever you are',
  ],
  quizTitle: '5 free ERPM-style MCQs',
  quizLabel: 'Practice MCQ',
};

export const ERPM_FACTS = {
  title: 'What is the ERPM?',
  text:
    'The ERPM (Examination for Registration to Practise Medicine) is the Sri Lanka Medical Council exam for doctors whose primary medical degree is from outside Sri Lanka. It tests basic sciences, clinical knowledge and clinical skills at the level of a general practitioner working in Sri Lanka.',
  slmcNote: 'For exam dates and the latest updates, always check the',
  slmcLinkLabel: 'SLMC examinations page',
  slmcUrl: 'https://slmc.gov.lk/en/education/examinations',
};

export const ERPM_KIT = {
  title: 'ERPM MCQs, notes and mock exams',
  features: [
    { title: 'Q-Bank that teaches', text: 'SBA and True/False questions. Every option explained, not just the answer.' },
    { title: 'Write-on notes', text: 'Highlight and scribble on every lesson, like paper.' },
    { title: 'Mock exams and model papers', text: 'Sit a timed paper, then see it marked and reviewed.' },
    { title: 'Flashcards', text: 'Cards come back just before you forget.' },
  ],
  stats: [
    { value: '20,000+', label: 'Questions' },
    { value: '1,744+', label: 'Lessons and notes' },
    { value: '5', label: 'Subjects' },
    { value: '3', label: 'Platforms: web, iOS, Android soon' },
  ],
};

// Topic names from the live lesson structure (topics with lessons), 2026-12-05.
export const ERPM_SUBJECTS = {
  title: 'ERPM notes and MCQs by subject',
  items: [
    { name: 'Medicine', lessons: '300+', topics: ['Cardiology', 'Haematology', 'Gastroenterology', 'Neurology', 'Endocrinology', 'Nephrology', 'Respiratory', 'Infectious diseases'] },
    { name: 'Surgery', lessons: '500+', topics: ['Breast', 'Thyroid and parathyroid', 'Hepatobiliary', 'Colorectal', 'Urology', 'Trauma', 'Orthopaedics', 'Vascular'] },
    { name: 'Paediatrics', lessons: '500+', topics: ['Neonatology', 'Growth and development', 'Cardiology', 'Neurology', 'Nephrology', 'Infectious diseases', 'Haematology', 'Genetics'] },
    { name: 'Obstetrics and Gynaecology', lessons: '150+', topics: ['Antenatal care', 'Hypertensive disorders', 'Antepartum haemorrhage', 'Labour', 'Menstrual problems', 'Fertility', 'Contraception', 'Gynae-oncology'] },
    { name: 'Psychiatry', lessons: '200+', topics: ['Depression', 'Schizophrenia and psychosis', 'Bipolar disorder', 'Anxiety and PTSD', 'Substance misuse', 'Delirium and dementia', 'Child psychiatry', 'Psychopharmacology'] },
  ],
};

// Written for this page in our own words (not copied from books or papers).
export const ERPM_QUESTIONS = [
  {
    subject: 'Medicine',
    question:
      'A 78-year-old man has become forgetful over 6 months. He now walks with a broad-based gait, as if his feet are stuck to the floor, and wets himself without noticing. Which diagnosis fits best?',
    options: ["Alzheimer's disease", "Parkinson's disease", 'Normal pressure hydrocephalus', 'Dementia with Lewy bodies', 'Motor neurone disease'],
    answer: 2,
    explanation:
      'A "magnetic" gait, urinary incontinence and memory loss developing together is the classic triad of normal pressure hydrocephalus. CT or MRI shows enlarged ventricles. It matters because it can improve with a shunt, especially the walking, unlike Alzheimer\u2019s disease, where gait and continence stay normal until late.',
  },
  {
    subject: 'Surgery',
    question:
      'A 30-year-old motorcyclist with a closed femoral fracture is being watched on the ward after resuscitation. Which change is usually the first sign that he is bleeding again?',
    options: ['Fall in blood pressure', 'Rising pulse rate', 'Fall in urine output', 'Drowsiness', 'Pale conjunctivae'],
    answer: 1,
    explanation:
      'When blood is lost, the body first speeds up the heart to keep blood pressure up, so a rising pulse rate is usually the earliest change you can measure. Blood pressure often holds until about 30% of the blood volume is lost, so low blood pressure, low urine output and confusion are later signs. A closed femoral fracture can hide a large amount of blood.',
  },
  {
    subject: 'Paediatrics',
    question:
      'A 5-year-old boy had bloody diarrhoea a week ago. He is now pale and passing very little urine. Platelets 60 × 10⁹/L. What is the blood film most likely to show?',
    options: ['Spherocytes', 'Target cells', 'Heinz bodies', 'Fragmented red cells', 'Toxic granulation'],
    answer: 3,
    explanation:
      'Bloody diarrhoea followed by anaemia, low platelets and kidney injury is haemolytic uraemic syndrome, often after E. coli O157 infection. Red cells are torn as they pass through damaged small vessels, so the film shows fragmented red cells (schistocytes). Care is supportive, with close fluid balance and dialysis if needed.',
  },
  {
    subject: 'Obstetrics and Gynaecology',
    question:
      'A woman in her first pregnancy, with dates confirmed by an early scan, is 32 weeks pregnant. Her symphysis\u2013fundal height is 28 cm. What should be done next?',
    options: ['Repeat the measurement in 2 weeks', 'Ultrasound for foetal growth and liquor volume', 'Give antenatal steroids', 'Cardiotocography', 'Induce labour'],
    answer: 1,
    explanation:
      'After 24 weeks, the symphysis\u2013fundal height in centimetres should roughly match the weeks of pregnancy. A reading well below that, as here, needs an ultrasound to measure the baby and the liquor. Doppler studies and decisions about delivery follow only if the baby is confirmed to be small.',
  },
  {
    subject: 'Surgery',
    question:
      'A 20-year-old woman has found a smooth, rubbery, freely mobile 2 cm lump in her right breast. What is the first imaging test?',
    options: ['Mammogram', 'Breast ultrasound', 'MRI of the breast', 'CT of the chest', 'Bone scan'],
    answer: 1,
    explanation:
      'Breast lumps are assessed with examination, imaging and, if needed, a needle biopsy. Under about 35, ultrasound is the imaging of choice because young breast tissue is dense and mammograms are hard to read. A smooth, mobile lump in a young woman is most often a fibroadenoma.',
  },
];

export const ERPM_FAQ_TITLE = 'FAQ about ERPM examinations';

export const ERPM_FAQ = [
  {
    q: 'Who has to sit the ERPM?',
    a: 'Doctors whose primary medical degree is from a medical school outside Sri Lanka, before they can register with the Sri Lanka Medical Council.',
  },
  {
    q: 'What does ERPM stand for?',
    a: 'Examination for Registration to Practise Medicine. It is conducted by the Sri Lanka Medical Council (SLMC).',
  },
  {
    q: 'Are the questions SBA or True/False?',
    a: 'Both. The Q-Bank has Single Best Answer (SBA) and True/False questions, and every question is explained.',
  },
  {
    // SLMC Code of Conduct (1 Oct 2026) 3.2: no "past paper", "predicted" or "likely station" claims,
    // and nothing that implies access to or alignment with official ERPM content.
    q: 'Are the questions taken from the real ERPM?',
    a: 'No. Every question is written by our team for practice, in SBA and True/False format, with a full explanation. Timed practice papers help you build exam technique.',
  },
  {
    q: 'Are there ERPM notes?',
    a: 'Yes. Over 1,744 lessons across the five subjects, as notes you can highlight and write on.',
  },
  {
    q: 'Which subjects does xyndrome cover?',
    a: 'The five core clinical subjects: Medicine, Surgery, Paediatrics, Obstetrics and Gynaecology, and Psychiatry.',
  },
  {
    q: "Can I use it while I'm still studying abroad?",
    a: 'Yes. Use the app on iPhone, iPad or the web from anywhere. Android is coming soon.',
  },
  {
    q: 'Is there a free trial?',
    a: 'Yes. Try the sample questions at the top of this page, or give the full app a free try.',
  },
  {
    q: 'Has the ERPM format changed?',
    a: 'Yes. The SLMC has issued a new ERPM guideline, and some sittings still run in the old format. For the latest updates and the format that applies to you, always check the SLMC examinations page.',
  },
  {
    q: 'Where do I find exam dates?',
    a: 'For exam dates and the latest updates, always check the SLMC examinations page. We link to it instead of copying dates that change.',
  },
];

export const ERPM_CLOSING = {
  title: 'Start preparing for the ERPM today.',
  text: 'Notes, questions, flashcards and mock exams in one app.',
};

// Shown small above the footer, and in the prerendered text.
export const ERPM_DISCLAIMER_LABEL = 'A quick note.';
export const ERPM_DISCLAIMER =
  "xyndrome is here to make your study easier, but your own effort and hard work are what get you through the ERPM, and no app can promise a pass. We check every question and note with care, and medicine keeps moving, so it's always worth confirming with current guidelines and your textbooks. For exam dates and the latest updates, always check the SLMC examinations page. xyndrome is an independent study app and is not connected with the SLMC.";

// SLMC Code of Conduct & Guidelines (1 Oct 2026) clause 3.1: this exact text, prominently,
// on course materials and promotional communications. Never reword it.
export const ERPM_SLMC_DISCLAIMER =
  'This mock examination is not affiliated with the official Sri Lanka Medical Council (SLMC) ERPM and does not guarantee any similarity to or prediction of actual examination content.';

// Everything above in the shape ExamLandingPage and the prerender step use.
// Big mid-page statement (user wording, 2026-12-05).
export const ERPM_STATEMENT = {
  kicker: 'For the SLMC ERPM',
  line1: 'Prepare for the ERPM',
  line2: 'with xyndrome.',
};

export const ERPM_PAGE = {
  statement: ERPM_STATEMENT,
  meta: { ...ERPM_META, id: 'erpm' },
  hero: ERPM_HERO,
  facts: { title: ERPM_FACTS.title, text: ERPM_FACTS.text, note: ERPM_FACTS.slmcNote, linkLabel: ERPM_FACTS.slmcLinkLabel, linkUrl: ERPM_FACTS.slmcUrl },
  faculties: null,
  kit: ERPM_KIT,
  subjects: ERPM_SUBJECTS,
  questions: ERPM_QUESTIONS,
  faqTitle: ERPM_FAQ_TITLE,
  faq: ERPM_FAQ,
  closing: ERPM_CLOSING,
  disclaimerLabel: ERPM_DISCLAIMER_LABEL,
  disclaimer: ERPM_DISCLAIMER,
  slmcDisclaimer: ERPM_SLMC_DISCLAIMER,
  keywords: 'ERPM, ERPM Sri Lanka, ERPM MCQ, ERPM notes, ERPM SBA, ERPM True False, ERPM preparation, ERPM mock exam, ERPM practice papers, SLMC exam, foreign medical graduates Sri Lanka',
  about: 'ERPM (Examination for Registration to Practise Medicine), Sri Lanka Medical Council',
  breadcrumb: 'ERPM preparation',
};
