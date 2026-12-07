/*
 * Content for the public Final MBBS page (/final-mbbs, docs/SEO.md S7.4 item 2).
 * Same shape as ERPM_PAGE so the shared ExamLandingPage and the build step
 * scripts/build/prerender-exam-pages.mjs can use it.
 *
 * Exam facts: general only (each faculty runs its own Final MBBS). No dates,
 * pass marks or paper formats. We never claim to have faculty past papers.
 * Sample questions: written for this page in our own words (not copied from
 * books or past papers), different from the /erpm set, checked 2026-12-05.
 */
import { ERPM_KIT, ERPM_SUBJECTS } from './erpmContent.js';

const FAQ = [
  {
    q: 'What is the Final MBBS?',
    a: 'The last examination of the MBBS degree. In Sri Lanka, each medical faculty sets and runs its own Final MBBS on the main clinical subjects, with written papers and clinical examinations.',
  },
  {
    q: 'Is xyndrome for KDU and state university students?',
    a: 'Yes. It is made for medical students at Sri Lankan state universities and KDU. It covers five core clinical subjects (Medicine, Surgery, Paediatrics, Obstetrics and Gynaecology, and Psychiatry). Each faculty sets its own syllabus and exams, so use it alongside your faculty’s own teaching.',
  },
  {
    q: 'Do you have local papers or KDU past papers?',
    a: 'Many students call the Final MBBS papers "local papers". We do not copy them. You get local-paper style SBA and True/False questions and timed model papers on the same subjects.',
  },
  {
    q: 'Are the questions SBA or True/False?',
    a: 'Both. The Q-Bank has Single Best Answer (SBA) and True/False questions, and every question is explained.',
  },
  {
    q: 'Are there Final MBBS notes?',
    a: 'Yes. Over 1,744 lessons across the five subjects, as notes you can highlight and write on.',
  },
  {
    q: 'Which subjects does xyndrome cover?',
    a: 'The five core clinical subjects: Medicine, Surgery, Paediatrics, Obstetrics and Gynaecology, and Psychiatry.',
  },
  {
    q: 'Can I use it on my phone?',
    a: 'Yes. Use the app on iPhone, iPad or the web, wherever you study. Android is coming soon.',
  },
  {
    q: 'Is there a free trial?',
    a: 'Yes. Try the sample questions on this page, or give the full app a free try.',
  },
  {
    q: 'Does it help with the ERPM too?',
    a: 'Yes. The same notes and questions cover the clinical subjects of the ERPM, and we have a separate ERPM page.',
  },
  {
    q: 'Where do I find exam dates?',
    a: "For exam dates and the latest updates, always check your faculty's notices. We don't copy dates that change.",
  },
];

export const FINAL_MBBS_PAGE = {
  meta: {
    id: 'final-mbbs',
    path: '/final-mbbs',
    title: 'Final MBBS MCQs & Notes Sri Lanka | Free SBA Questions | xyndrome',
    description:
      'Free Final MBBS MCQs with explanations. SBA and True/False questions, notes and timed model papers for students at Sri Lankan medical faculties and KDU.',
  },
  hero: {
    titleAccent: 'Final MBBS',
    titleRest: 'MCQs, notes and model papers in one app.',
    lead: 'Made for medical students at Sri Lankan state universities and KDU. SBA and True/False questions with explanations. Try 5 free below, no sign-up.',
    quizTitle: '5 free Final MBBS-style MCQs',
    quizLabel: 'Past-paper style MCQ',
  },
  facts: {
    title: 'What is the Final MBBS?',
    text: 'The Final MBBS is the last examination of the MBBS degree. In Sri Lanka, each medical faculty sets and runs its own Final MBBS on the main clinical subjects, usually with written papers and clinical examinations, so the format can differ from one faculty to another. Many students simply call these the "local papers".',
    note: "For exam dates and the latest updates, always check your faculty's notices.",
  },
  faculties: {
    title: 'Where students study medicine in Sri Lanka',
    text: 'Medicine is taught at state universities including Colombo, Peradeniya, Kelaniya, Sri Jayewardenepura, Ruhuna, Jaffna, Rajarata, Eastern, Wayamba, Sabaragamuwa, Uva Wellassa and Moratuwa, and at General Sir John Kotelawala Defence University (KDU). xyndrome covers five core clinical subjects: Medicine, Surgery, Paediatrics, Obstetrics and Gynaecology, and Psychiatry. Each faculty sets its own syllabus, so always check yours.',
  },
  kit: { ...ERPM_KIT, title: 'Final MBBS MCQs, notes and model papers' },
  subjects: { ...ERPM_SUBJECTS, title: 'Final MBBS notes and MCQs by subject' },
  // Written for this page in our own words (not copied from books or papers).
  questions: [
    {
      subject: 'Medicine',
      question:
        'A 35-year-old paddy farmer has had fever, severe calf pain and red eyes for 5 days, and is now passing little urine. WBC 14 × 10⁹/L with neutrophilia, platelets 70 × 10⁹/L. What is the most likely diagnosis?',
      options: ['Dengue fever', 'Leptospirosis', 'Typhoid fever', 'Scrub typhus', 'Malaria'],
      answer: 1,
      explanation:
        'Calf muscle pain, red eyes (conjunctival suffusion), kidney injury, a neutrophil leucocytosis and low platelets after work in paddy fields point to leptospirosis, caught from water contaminated by rodent urine. Dengue usually lowers the white cell count. Start antibiotics early, such as penicillin or doxycycline, and watch kidney function closely.',
    },
    {
      subject: 'Surgery',
      question:
        'A 16-year-old had a midline neck lump cut out last year. Now a small opening just below the hyoid bone keeps discharging mucus. What is the most likely cause?',
      options: ['Branchial sinus', 'Dermoid cyst', 'Thyroglossal fistula', 'Tuberculous sinus', 'Salivary fistula'],
      answer: 2,
      explanation:
        "A midline lump near the hyoid in a young person is usually a thyroglossal cyst. If only the cyst is removed, the tract left behind can form a discharging fistula. Sistrunk's operation removes the cyst, the whole tract and the middle part of the hyoid bone, which makes recurrence uncommon.",
    },
    {
      subject: 'Paediatrics',
      question:
        'A term baby is born limp, blue and not breathing. She has been dried and kept warm, and her airway is open with the head in the neutral position. What should you do next?',
      options: ['Start chest compressions', 'Give 5 inflation breaths', 'Give naloxone', 'Deep suction of the mouth', 'Give adrenaline'],
      answer: 1,
      explanation:
        'If a newborn is not breathing after drying and opening the airway, give 5 inflation breaths, then check the heart rate and chest movement. Continue with ventilation breaths. Chest compressions start only if the heart rate stays very slow despite good ventilation. Routine deep suction is not advised.',
    },
    {
      subject: 'Obstetrics and Gynaecology',
      question:
        'During a vaginal birth, the head delivers but the shoulders do not follow with gentle traction. You have called for help. What is the first manoeuvre?',
      options: ['Fundal pressure', 'Woods screw manoeuvre', 'Zavanelli manoeuvre', 'McRoberts position', 'Emergency caesarean section'],
      answer: 3,
      explanation:
        'This is shoulder dystocia. Lie the mother flat and bring her thighs up towards her abdomen (McRoberts position), often with suprapubic pressure. These simple steps free most shoulders. Internal manoeuvres come next if needed. Never use fundal pressure, and avoid strong pulling on the head.',
    },
    {
      subject: 'Medicine',
      question:
        'A 60-year-old man has heart failure with a reduced ejection fraction of 30%. Which of these drugs should be avoided?',
      options: ['Enalapril', 'Bisoprolol', 'Spironolactone', 'Verapamil', 'Dapagliflozin'],
      answer: 3,
      explanation:
        'Verapamil (like diltiazem) weakens heart muscle contraction and can make heart failure with reduced ejection fraction worse. The other four all improve outcomes: an ACE inhibitor, a heart-failure beta-blocker, a mineralocorticoid receptor antagonist and an SGLT2 inhibitor.',
    },
  ],
  statement: {
    kicker: 'For local Final MBBS students',
    line1: 'Prepare for your Final MBBS',
    line2: 'with xyndrome.',
  },
  faqTitle: 'FAQ about Final MBBS examinations',
  faq: FAQ,
  closing: {
    title: 'Start preparing for your Final MBBS today.',
    text: 'Notes, questions, flashcards and mock exams in one app.',
  },
  disclaimerLabel: 'A quick note.',
  disclaimer:
    "xyndrome is here to make your study easier, but your own effort and hard work are what get you through the Final MBBS, and no app can promise a pass. We check every question and note with care, and medicine keeps moving, so it's always worth confirming with current guidelines and your textbooks. For exam dates and the latest updates, always check your faculty's notices. xyndrome is an independent study app and is not connected with any university or the SLMC.",
  keywords: 'Final MBBS, Final MBBS Sri Lanka, local papers, local past papers, local model papers, Final MBBS MCQ, Final MBBS notes, Final MBBS model papers, KDU medicine, medical faculty Sri Lanka, MBBS notes Sri Lanka, medicine notes, surgery notes',
  about: 'Final MBBS examination, medical faculties in Sri Lanka',
  breadcrumb: 'Final MBBS preparation',
};
