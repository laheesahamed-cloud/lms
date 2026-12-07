# SEO plan — xyndrome website

Started 2026-11-18. Kept apart from `docs/OPTIMIZE.md` (that file is speed and database work; this one is about being found on Google).
Each section: Decisions · Aims · Before · Plan · Changes · Targets. Items move to **Changes** only when built.

---

## S0. Where we stand (research, 2026-11-18)

### Google searches (Sri Lanka setting, browser outside Sri Lanka, so order may differ slightly)

**"erpm sri lanka"**

| # | Site | What it is |
|---|---|---|
| 1 | slmc.gov.lk/en/news/announcements | Official SLMC notices |
| 2 | facebook.com/groups/erpmsrilanka | Facebook group |
| 3 | erpm360.lk | Classes |
| 4 | slmc.gov.lk/en/services/check-erpm-results | Official results |
| 5 | reccampus.com/erpm-preparation-programme | REC Campus programme |
| 6 | reddit.com/r/srilanka | Foreign graduate pathways post |
| 7 | scribblingsofamedic.com | Blog post |

**"erpm preparation sri lanka"**: reccampus.com · panthi.lk (tutor list) · slmc.gov.lk guidelines PDF · erpm360.lk · mcqmed.lk/erpm-mcq-question-bank-sri-lanka · erpmmaster.online · Facebook group · imcedu.com

**"erpm mcq"**: mcqmed.lk · erpm.lk/free-mcq-practice · panthi.lk · instagram.com/mcqmedlk · erpm360.lk · x.com/mcqmedlk

**xyndrome does not appear in any of them.**

### Competitors that matter

| Site | Why it matters |
|---|---|
| mcqmed.lk | #1 for "erpm mcq". Free Final MBBS + ERPM bank, a dedicated ERPM page, Instagram and X accounts that also rank |
| erpm.lk | Free MCQ practice page ranks #2 for "erpm mcq" |
| erpmmaster.online | ERPM Part 1 Q-Bank and mock exams |
| erpm360.lk | Classes; ranks for all three searches |
| slmc.gov.lk | Official body; we do not try to outrank it |

**Our edge:** none of them combine write-on notes, a teaching Q-Bank, flashcards, timed mock exams and a phone app in one place.

### Facts about the exam (from SLMC documents)

- ERPM is the SLMC exam for doctors whose primary medical qualification is from outside Sri Lanka.
- It tests basic sciences, clinical knowledge and decision making, and clinical skills, at the level of a general medical practitioner working in Sri Lanka.
- It runs in parts (A and D, then B and C). Format and dates change; always link to slmc.gov.lk for current details.
- **Rule:** every exam fact on our pages is checked against the SLMC guidelines before it goes live. No pass marks, dates or paper counts unless the user confirms them.

### Our site today

| Item | State |
|---|---|
| Homepage title | "Your All-in-One MBBS Study Partner \| xyndrome" (2026-11-20, option A; replaced "xyndrome, your all in one MBBS partner"; not committed) |
| Homepage description | "Your notes, Q-Bank, flashcards, mock exams and study planner in one app. Built for Sri Lankan medical students preparing for finals and the ERPM." (share cards: same without "preparing for finals and the ERPM") |
| Pages in sitemap | /, /auth/login, /auth/register, 5 legal pages |
| Missing from sitemap | /try |
| Duplicate URLs | /login and /auth/login both open sign-in; /register and /auth/register both open sign-up |
| Page text before the app's code runs | empty `<div id="root">` (only tags) |
| Share image | 512 px square app icon (too small for wide previews) |
| Pages about ERPM / finals | none |
| Google Search Console | not set up |

---

## S1. Google Search Console (user does it)

**Decisions:** pending.
**Aims:** see real searches, positions and clicks; tell Google about new pages.
**Plan:**
1. Add property `xyndrome.lk` (domain property, verified with a DNS TXT record in Cloudflare).
2. Submit `https://xyndrome.lk/sitemap.xml`.
3. After each new page, use "Request indexing".
**Targets:** property verified, sitemap read without errors.

## S2. Site basics

**Decisions:** pending.
**Aims:** Google reads every public page once, with no duplicates.
**Plan:**
1. Add `/try` (and later `/erpm`) to `frontend/public/sitemap.xml`, with `lastmod`.
2. Canonical for `/login` → `/auth/login` and `/register` → `/auth/register` (or list only one in the sitemap; both already do this).
3. Wide 1200 × 630 share image for the homepage (`og:image`), same black and blue as the site.
4. Short real text inside `<div id="root">` on the homepage (headline, one line, link to /try and /erpm). Sits behind the loader; React replaces it. No visual change.
5. Store badges served from our own files (small speed win).
**Targets:** sitemap lists every public page; no duplicate-page warnings in Search Console.

## S3. ERPM page `/erpm`

**Decisions (2026-12-05):** linked from the site footer only, not the homepage header; no app store buttons on the page; look of the /try page (white, plain header, flat question panel) but one scrolling page, not one part per screen; no card boxes and only one Get Started action; 5 sample questions from the Q-Bank (ids 9262, 11794, 15810, 17834, 11096; no Psychiatry SBA available); exam facts in SLMC wording only, no dates or pass marks.
**Aims:** rank on page 1 for "erpm mcq", "erpm preparation", "erpm sri lanka" (after SLMC).
**Who it's for:** Sri Lankans studying medicine abroad (Russia, China, Armenia, Bangladesh, …) preparing for the ERPM.
**Plan:**
- Head: title "ERPM preparation, xyndrome"; description "Prepare for the ERPM with exam-style MCQs, clear explanations, notes and timed mock exams. Try free sample questions."; canonical `https://xyndrome.lk/erpm`; wide share image.
- Structure: h1 "Pass the ERPM with xyndrome" · h2 What the ERPM is and who sits it · h2 How xyndrome helps · h2 Free ERPM sample questions (5, with explanations) · h2 Subjects covered · h2 ERPM questions answered (FAQ).
- About 600–900 words of real text, written into the HTML Google downloads first (prerendered at build time), not only after JavaScript.
- Structured data: FAQPage, Course, BreadcrumbList.
- Links in: homepage "Preparing for ERPM?" link, footer, /try, sitemap. Link out: slmc.gov.lk examinations page.
- Look matches the homepage and /try (black, blue gradient text links, "Give it a free try").
- Page size and requests measured before/after (public page: no API calls, 0 database rows).
**Targets:** indexed within 2 weeks of deploy; top 10 for "erpm mcq" within 8 weeks (a target, not a promise).

### S3 check (research, 2026-12-05): is the built page enough?

**How people search for the ERPM** (Google results + competitor titles, Sri Lanka):

| Search intent | Phrases people use | Who ranks now |
|---|---|---|
| Practice questions | erpm mcq, erpm mcq question bank, erpm sba, erpm true false | mcqmed.lk, erpm.lk, erpmmaster.online |
| Preparation / classes | erpm preparation sri lanka, erpm classes, erpm part 1 | reccampus.com, erpm360.lk, panthi.lk |
| Past papers | erpm past papers, erpm past papers sri lanka | SLMC PDFs only (notices, timetables, results forms); no public paper archive found |
| Exam info | erpm sri lanka, erpm new format, erpm part A / part I, erpm dates, erpm results | slmc.gov.lk (we never try to outrank it) |
| Subject | erpm medicine mcq, erpm surgery mcq, … | mcqmed.lk subject pages |

**Competitor pages, as Google reads them:**

| Page | Title / H1 | Words | Free questions on page | What helps it |
|---|---|---|---|---|
| mcqmed.lk/erpm-mcq-question-bank-sri-lanka | "Free ERPM MCQ Question Bank Sri Lanka \| SBA & True/False Practice" / "Free ERPM MCQ Question Bank for Sri Lanka" | ~550 | none (button to app) | phrase-exact title, SBA + True/False, 5 subject pages linked, FAQ, blog, Instagram + X accounts that also rank |
| erpm360.lk | "ERPM 360 - Medical Classes" | ~1,300 | none (YouTube sessions) | long FAQ, subject list, prices; one page, no inner links |
| erpmmaster.online | "Unified ERPM Part 1 Qbank & MockMaster Exam Simulation" | text loads by JavaScript only | — | "Part 1", "mock exam" in title |
| erpm.lk/free-mcq-practice | "free MCQ practice" | could not read (blocks bots) | yes, by its name | free practice page, ranks #2 for "erpm mcq" |

**Our /erpm now:** title "ERPM Preparation in Sri Lanka \| xyndrome", H1 "Pass the ERPM.", ~760 words (525 of them the 5 questions), FAQPage + Breadcrumb data, full text prerendered.

**Verdict:** a good base, not enough alone.
- Ahead: the only ERPM page with real free questions on the page itself (unique text Google likes); prerendered; FAQ data.
- Behind:
  1. Words people type are missing: "MCQ" only in the description; no "SBA", "True/False", "Part 1", "past papers", "mock exam" in the title or headings.
  2. H1 has neither "MCQ" nor "Sri Lanka" (short is fine, but one key word helps).
  3. No links in from other sites (the biggest factor; mcqmed has social profiles linking in). See S5.
  4. No subject pages yet (mcqmed has 5). See S6, only after Search Console data.
  5. Search Console not set up, so the page can't be submitted (S1).

**Plan (decisions pending, nothing built):**
1. Title → "ERPM MCQ & Preparation Sri Lanka \| Free SBA Questions \| xyndrome" (under 65 characters; check it fits).
2. H1 stays short: "Pass the ERPM." → user picks: keep, or "ERPM MCQ practice." / "Pass the ERPM, Sri Lanka."
3. Add 3 FAQs (closed by default, so no crowding; each answers one search):
   - "What does ERPM stand for?" → Examination for Registration to Practise Medicine, run by the SLMC.
   - "Are the questions SBA and True/False?" → only if the Q-Bank has ERPM-style T/F live (Phase 4 T/F is built, not imported); otherwise SBA only.
   - "Do you have ERPM past papers?" → honest answer: exam-style questions and mock papers, not copied papers. Never claim "past papers".
4. One plain line under the stats: "SBA questions, mock exams and notes for Medicine, Surgery, Paediatrics, O&G and Psychiatry." (brings back the subject words in one line).
5. New format (Part I / Part II, 2025 guideline): mention only after the user confirms the facts against the SLMC guideline PDF. Unofficial sites quote paper counts; we don't copy them.
6. S1 Search Console + S5 links are worth more than any further page text: do these right after deploy.
**Targets:** same as S3.

## S4. App store listings

**Plan:** add "ERPM", "MBBS", "Sri Lanka" to the App Store subtitle/keywords and the Play Store short description. Store pages also show in Google.

## S5. Links from other sites (user and team)

**Plan:** posts in the ERPM Sri Lanka Facebook group, answers on r/srilanka, university society pages, short YouTube or Instagram sample-question videos that link to /erpm. Each real link from a Sri Lankan medical site helps.

## S6. Later pages (after Search Console data)

- `/finals` — Final MBBS for local students (state universities and KDU).
- Subject pages: `/erpm/medicine`, `/erpm/surgery`, `/erpm/paediatrics`, `/erpm/obstetrics` — only for searches Search Console shows people actually use.

## S7. Full SEO scan (research, 2026-12-05)

**Decisions:** pending — user reads this, then says which items to apply.
**Aims:** show up for what Sri Lankan medical students actually type, ERPM and local Final MBBS, without fake or thin pages.

### 7.1 How students search (two groups)

| Group | Typical searches | What Google shows today |
|---|---|---|
| ERPM (studied abroad) | erpm sri lanka, erpm mcq, erpm notes, erpm past papers, erpm sba / true false, erpm part 1, erpm new format, erpm classes | SLMC, mcqmed.lk, erpm.lk, erpmmaster, erpm360, Facebook group. "erpm notes" has **no good answer at all** (only an old blog post) → easiest win. |
| Local Final MBBS (state faculties + KDU) | kdu past papers, colombo / peradeniya / kelaniya final mbbs past papers, final mbbs mcq sri lanka, medicine notes, surgery notes, cardio past papers, "heart failure notes" | Faculty PDFs (handbooks, results, timetables), faculty VLE notices ("past papers on the VLE", login only), mcqmed.lk final MBBS pages. **No public KDU or faculty past-paper archive exists**, so nobody owns these searches. Topic searches ("heart failure notes") are owned by big global sites unless "sri lanka" is added. |

Faculties students name: Colombo, Peradeniya, Kelaniya, Sri Jayewardenepura, Ruhuna, Jaffna, Rajarata, Eastern, Sabaragamuwa, Wayamba, Uva Wellassa, KDU.

### 7.2 Competitors for local searches

| Site | What it has | Gap we can use |
|---|---|---|
| mcqmed.lk | Final MBBS + ERPM bank, 5 subject pages ("medicine-mcqs-final-mbbs-erpm" …), FAQ, blog, socials | No notes, no write-on lessons, no mock exams, no free questions on its pages |
| Faculty sites (kln, pdn, sjp, kdu) | Handbooks, results, VLE links | Not study material; outsiders can't use them |
| Global note sites | Topic notes | Not Sri Lankan; don't follow local practice or exam style |

### 7.3 Our site, scanned

| Area | State | Fix |
|---|---|---|
| Pages Google can read | /, /erpm (prerendered), legal pages | Homepage has no real text in the HTML yet (S2.4) |
| Sitemap | /, /erpm, /auth/login, /auth/register, 5 legal | Add /try (still missing) |
| robots.txt | OK (app areas blocked, sitemap listed) | — |
| Share image | 512 px app icon | 1200 × 630 image for / and /erpm (S2.3) |
| Duplicate sign-in URLs | /login + /auth/login, /register + /auth/register | Canonical (S2.2) |
| Search Console | not set up | S1, first thing after deploy |
| AI search (ChatGPT, Perplexity) | nothing for them | `public/llms.txt`: short plain-text summary + page links |
| Links from other sites | none | S5 |
| Final MBBS page | built 2026-12-05 (`/final-mbbs`), not live | 7.4 item 2 |
| Subject / topic pages | none | 7.4 items 3–4 |

### 7.4 Plan (pick items; nothing built)

1. **Homepage basics (S2)**: real text in `#root`, /try in sitemap, 1200 × 630 share image, canonicals, `llms.txt`. Small, safe, helps every page.
2. **One `/final-mbbs` page**, same build as /erpm (prerendered, 5 free questions, FAQ). Title "Final MBBS MCQs & Notes Sri Lanka | Free Questions | xyndrome". FAQ names the faculties once ("Is it for KDU, Colombo, Peradeniya…?" → "Yes, the five clinical subjects every faculty examines"). **One page, not one per university**: twelve near-copies (kdu-past-papers, colombo-past-papers, …) are what Google calls doorway pages and can push the whole site down.
3. **Five subject pages** (`/notes/medicine`, `/notes/surgery`, `/notes/paediatrics`, `/notes/obstetrics-gynaecology`, `/notes/psychiatry`): title like "Medicine Notes & MCQs for Final MBBS and ERPM | Sri Lanka". Each: topic list from the real lesson titles, 3 free questions, links to /erpm and /final-mbbs. Answers "medicine notes", "surgery notes sri lanka", "cardio notes".
4. **Topic pages, later, only for topics Search Console shows** (e.g. "heart failure notes", "cardiology mcq"): short free preview of one real lesson + 3 questions. Needs a decision first: how much lesson text is free.
5. **Past papers, honest wording everywhere**: never "KDU past papers" or "Colombo past papers" as if we have them. Say "past-paper style questions" and "timed mock papers".
6. **Links (S5)** matter more than any of the above: share /erpm and /final-mbbs in ERPM and batch groups, r/srilanka, Instagram reels of one question.

**Rules for every page:** prerendered text, no API calls, exam facts from official sources only, no pass promises, no fake past papers, one page per real search group.
**Targets:** /erpm + /final-mbbs indexed 2 weeks after deploy; "erpm notes" top 5 in 4 weeks; "final mbbs mcq sri lanka" top 10 in 8 weeks (targets, not promises).

---

## Changes

- 2026-11-18 — Homepage title and description (S0), title no longer doubled by PageMeta. Commit e5fceaf7 on v7. Not live.
- 2026-11-20 — Homepage title changed to "Your All-in-One MBBS Study Partner \| xyndrome" (user picked option A), new description and keywords. Files: frontend/index.html (title, description, keywords, og/twitter tags) and LandingPage.jsx PageMeta. Checked on the dev server. Not committed, not live.
- 2026-12-05 — S3 `/erpm` page built, plus S2 sitemap entry. Files: pages/ErpmPage.jsx, erpm-page.css (on top of try-page.css), erpmContent.js (all text, shared with the prerender), router.jsx route, publicRoutes.js, AppFrame.jsx (no marketing popup), api/client.js (no login redirect), SiteFooter.jsx "ERPM preparation" link, public/sitemap.xml, public/.htaccess (`/erpm` → `erpm/index.html`), scripts/build/prerender-erpm.mjs (postbuild: own title, description, canonical, share tags, FAQPage/Breadcrumb JSON-LD, full page text in #root). No API calls, 0 database rows. Checked on the dev server (desktop + 375 px phone, the 5 questions work). Prerender not yet run (needs `npm run build`). Not committed, not live.
- 2026-12-05 — S3 check plan items 1–5 built on /erpm (user: "make it 100% SEO, it's on you"). Title "ERPM MCQ & Preparation Sri Lanka \| Free SBA Questions \| xyndrome" (64 chars); description names MCQ, SBA, True/False, mock exams, SLMC, Sri Lanka (145 chars); H1 kept "Pass the ERPM.", line under it "Free ERPM MCQ practice for Sri Lanka. Try 5, no sign-up."; question label "Free ERPM MCQ 1 of 5"; H2s "What is the ERPM?", "ERPM MCQs, notes and mock exams", "ERPM FAQ"; subjects line under the stats; 4 new FAQs (what ERPM stands for; SBA or True/False — local Q-Bank has 5,915 SBA + 7,378 T/F; past papers — honest "we do not copy past papers"; format changed — only what SLMC notice titles show, no Part I/II details because the SLMC guideline PDFs could not be read, 404/unreadable). Keywords meta updated. Design: gradient stat numbers, accent line above each exam fact, quote-style subjects line, FAQ hover. Prerender test run (then removed): 865 words, FAQPage with 9 Q&As, WebPage, BreadcrumbList. Not committed, not live.
- 2026-12-05 — H1 changed from "Pass the ERPM." to "ERPM MCQ practice for Sri Lanka." (user: we describe the ERPM, we can't promise a pass). Line under it: "Free SBA questions with explanations. Try 5, no sign-up." Rule: no pass promises anywhere on ERPM pages.
- 2026-12-05 — Sample questions moved down into their own group "Try it · 5 free ERPM MCQs", after "What is the ERPM?" (user request). Top is now H1 + one line only. Prerender order matches.
- 2026-12-05 — /erpm: title "ERPM MCQs & Notes Sri Lanka \| Free SBA Questions \| xyndrome", H1 "ERPM MCQs and notes for Sri Lanka.", FAQ "Are there ERPM notes?" (10 FAQs), stat "Lessons and notes". Design: stats as homepage tiles (white, pastel border), exam facts as pastel tiles, no lines anywhere. SLMC link changed to slmc.gov.lk/en/education/examinations (old /en/examinations gave Page Not Found). S7 full scan written.
- 2026-12-05 — /erpm: two new sections (user picked): features inside "Inside the app" (Q-Bank that teaches, Write-on notes, Timed mock exams, Flashcards; wording from /try) and "ERPM notes and MCQs by subject" (5 pastel tiles, lesson counts rounded down, 8 real topic names each from the live topics/subtopics tables). Subjects line removed (features + subjects cover it). Top made bigger (H1 52px desktop). Prerender includes both.
- 2026-12-05 — SLMC wording (user rule): whenever we point to SLMC, say "For exam dates and the latest updates, always check the SLMC examinations page." Used in the facts note and two FAQs.
- 2026-12-05 — /erpm "What is the ERPM?": the 3 fact tiles became one paragraph (user request), same SLMC facts: full name, SLMC, primary degree from outside Sri Lanka, basic sciences + clinical knowledge + clinical skills, GP level. Prerender matches.
- 2026-12-05 — /erpm: small blue labels above headings removed (About the exam, Try it, Inside the app, Subjects, Questions); headings only (user request).
- 2026-12-05 — /erpm: question label "Past-paper style MCQ 1 of 5 · Subject" ("free" stays in the heading "5 free ERPM MCQs"); feature "Mock exams and model papers"; FAQ "Do you have ERPM past papers or model papers?" (still: we do not copy past papers). "model papers" is the Sri Lankan word for practice papers; keywords tag updated.
- 2026-12-05 — FAQ heading now "FAQ about ERPM examinations" (user wording).
- 2026-12-05 — H1 now "ERPM MCQs, notes and model papers in one app." (user picked); "Sri Lanka" moved to the line under it: "Made for doctors preparing for the ERPM in Sri Lanka. SBA and True/False questions with explanations. Try 5 free below, no sign-up."
- 2026-12-05 — Disclaimer added above the footer (and in prerender): study aid, no guaranteed pass, mistakes possible, guidelines change, confirm with current guidelines/textbooks and the SLMC page, use at own risk. Helps trust on a medical page; not in FAQ data.
- 2026-12-05 — Disclaimer reworded friendly (user: "own risk" puts buyers off): label "A quick note.", text: helps you study, no app can promise a pass, checked with care, medicine keeps moving so confirm with current guidelines and textbooks, SLMC line. No "at your own risk".
- 2026-12-05 — Note now credits the student: "your own effort and hard work are what get you through the ERPM".
- 2026-12-05 — S7.4 item 2 built: `/final-mbbs`. /erpm turned into a shared template: pages/ExamLandingPage.jsx renders both pages from one content object (ERPM_PAGE in erpmContent.js, FINAL_MBBS_PAGE in finalMbbsContent.js); ErpmPage.jsx and FinalMbbsPage.jsx are thin wrappers. The Final MBBS page adds a "For medical students across Sri Lanka" section with 12 name tiles: Colombo, Peradeniya, Kelaniya, Sri Jayewardenepura, Ruhuna, Jaffna, Rajarata, Eastern, Sabaragamuwa, Wayamba, Uva Wellassa, KDU. It does not claim faculty papers ("We do not copy faculty past papers"), and it is one page, not one per university (doorway rule). Exam facts are general only (each faculty runs its own Final MBBS); for dates it says "always check your faculty's notices". The 5 sample questions differ from /erpm (Q-Bank ids 10012, 1401, 13645, 16247, 10466), checked for accuracy. Title "Final MBBS MCQs & Notes Sri Lanka | Free SBA Questions | xyndrome" (65 chars), description 152 chars. Wiring: router `final-mbbs`, publicRoutes, AppFrame (no popup), api/client.js (no login redirect), SiteFooter "Final MBBS preparation", sitemap, .htaccess rule. scripts/build/prerender-erpm.mjs renamed to prerender-exam-pages.mjs (package.json postbuild updated) and now writes both pages (test run: /erpm 1,119 words, /final-mbbs 1,081 words, both with Organization/WebPage/Breadcrumb/FAQPage JSON-LD; test output removed). Page footer now links ERPM ↔ Final MBBS. Checked on the dev server: desktop and 375 px phone (no sideways scroll), quiz works, /erpm unchanged. Not committed, not live.
- 2026-12-05 — Legal/claims clean-up (user asked "any copyright or legal problems?"). (1) Question count: 13,293 in the bank, so "20,000+" changed to "13,000+" on /erpm, /final-mbbs, the homepage stats tile and the comparison table. Raise it only after the Phase 4 imports. (2) Platforms: Android isn't live (`PLAY_STORE_URL = null`), so "3 platforms / iOS & Android" is now "2 · Web and iOS · Android soon" on the exam pages, homepage stats, comparison table, final call to action and homepage FAQ; exam-page FAQs say "Android is coming soon". "Updated for 2025 exams" changed to "Updated regularly". (3) Both disclaimers end with "xyndrome is an independent study app and is not connected with the SLMC" (Final MBBS: "…with any university or the SLMC"). (4) All 10 public sample questions rewritten in our own words, new stems and option orders, no Q-Bank ids; Final MBBS Q5 is now "which drug to avoid in HFrEF" (verapamil), so only one answer is right under current guidance. University names: the 12 tiles were replaced by a small grey note under the subjects, "Where students study medicine in Sri Lanka" (h2 kept for SEO). It lists the 12 state programmes the University Grants Commission counts, adding Moratuwa (missing before), plus KDU. Prerender writes the same note. Checked: every question has an explanation and a why-wrong note for each option, so "every option explained" is true.
- 2026-12-05 — Quiz headings now "5 free Final MBBS-style MCQs" / "5 free ERPM-style MCQs" (user: makes clear they are not real exam questions). Titles and descriptions keep "MCQs" for search.
- 2026-12-05 — User: the landing-page numbers are correct, keep them. Reverted to 20,000+ questions and 3 platforms (homepage stats and comparison table, both exam pages). Android still shows "soon". (The local DB has 13,293 questions; the user's count stands.)
- 2026-12-05 — Students call Final MBBS papers "local papers" (user). Added to /final-mbbs: one sentence in "What is the Final MBBS?", the past-papers FAQ is now "Do you have local papers or KDU past papers?" (we do not copy them; local-paper style questions and model papers), and keywords. Prerender picks it up from the content file; FAQPage JSON-LD includes the new question.
- 2026-12-05 — Lessons now 1,744+ (user): homepage stats tile, exam-page stats and both "Are there notes?" FAQs.
- 2026-12-05 — /erpm hero (user text): H1 kept for search; line under it now "For Sri Lankans who studied medicine abroad. Exam-style questions, notes you can write on and timed mock exams, in one app."; 3 tick points added (Every answer explained, not just marked · Built around Sri Lankan guidelines (user confirmed true) · Study on your phone, wherever you are). Template shows hero.points when present (Final MBBS has none); prerender writes them as a list. The "Try 5 free below, no sign-up" line was dropped with the old lead.
- 2026-12-05 — Big mid-page statement (user), between the free questions and the study-kit section, also in prerender as an h2: /erpm "For the SLMC ERPM / Prepare for the ERPM / with xyndrome."; /final-mbbs "For local Final MBBS students / Prepare for your Final MBBS / with xyndrome.". Also: the end screen after the free questions now asks for sign-up ("Want to keep going?" + Create your free account; demo link second).
- 2026-12-06 — S2 homepage basics built (user: "Yes, build basics").
  - (1) **Real text in the first HTML:** `frontend/index.html` has an off-screen `<article id="lms-prerender" class="lms-prerender">` in #root. It holds the homepage H1 "Master medical exams with xyndrome.", the hero line, who it's for (Final MBBS at local faculties and KDU, and ERPM), 5 features (the homepage's own H2 wording) and links to /try, /erpm, /final-mbbs, register and sign in. About 210 words. It is hidden by a class in the head `<style>`, so its hash goes into the CSP (no inline style attribute). React's createRoot replaces it on boot. `prerender-exam-pages.mjs` now swaps this block for each exam page's text, so each page has one article and they use the same class.
  - (2) **Share image:** `public/og-image.jpg`, 1200 × 630, 87 KB. It is dark like the site: logo, "Master medical exams / with xyndrome.", "Notes, 20,000+ MCQs, flashcards and mock exams for Sri Lankan medical students.", tags Final MBBS · ERPM · Web & iOS, and the app picture. It is used in index.html og:image (with width, height and alt) and twitter:image, and as PageMeta's default image, so /erpm and /final-mbbs use it too.
  - (3) **Sitemap:** /try added (lastmod 2026-12-06), and the homepage got a lastmod. /try now has its own PageMeta: title "Try xyndrome Free | Lesson, MCQs and Flashcard Demo", its own description, and canonical /try. Before this, its canonical pointed to the homepage.
  - (4) **`public/llms.txt`:** a plain summary for AI search, covering who it's for, subjects, counts, "independent, not connected with the SLMC or any university, no copied past papers", and page links.
  - `sync-root-index.mjs` also copies llms.txt and og-image.jpg to the repo root, like robots.txt and sitemap.xml.
  - **Checked:** a test build into a scratch folder, so the tracked frontend/dist was not touched. The homepage article is 210 words and the exam pages have 1,179 and 1,181 words, one article each, with the right canonicals. On the dev server the article is gone after boot, /try has its own title and canonical, og-image.jpg and llms.txt return 200, and there are no console errors.
  - Not committed, not live. Next: deploy, then S1 Search Console.
- 2026-12-06 — Share image: the app picture's edges now fade into the dark background (no visible rectangle), user request.
- 2026-12-07 — **SLMC Code of Conduct & Guidelines for Professional Colleges and Institutions (1 Oct 2026)**. Source: slmc.gov.lk announcement, PDF code-of-conduct-erpm-mock-osce.pdf, 3 pages.
  - **What it says:**
    - 3.2 bans advertising with "ERPM past paper questions", "ERPM predicted questions", "likely ERPM stations", or any phrase implying access to or alignment with official exam content.
    - 3.1 requires this exact disclaimer, prominently, on course materials and promotional communications: "This mock examination is not affiliated with the official Sri Lanka Medical Council (SLMC) ERPM and does not guarantee any similarity to or prediction of actual examination content."
    - 4.1 sets a 30-day blackout before the ERPM for ERPM-specific mock OSCEs and clinical assessments (not MCQs).
    - 7.3 lets the SLMC compel promotional literature.
  - **/erpm changes (user: "fix it"):**
    - Question label "Past-paper style MCQ" changed to "Practice MCQ".
    - The FAQ "Do you have ERPM past papers or model papers?" is replaced by "Are the questions taken from the real ERPM?" with the answer "No. Every question is written by our team for practice…".
    - Keyword "ERPM model papers" changed to "ERPM practice papers".
    - The verbatim SLMC disclaimer (`ERPM_SLMC_DISCLAIMER`, never reword it) is shown at 13px under the 5 practice questions and added to the bottom note. It is in the prerender too, twice.
    - /final-mbbs is unchanged; the code covers the ERPM only.
  - **Rules from now on:**
    - Never use "past paper(s)", "predicted", "likely stations", "ERPM-standard", "based on/matches the real ERPM" or "official" for ERPM content.
    - Never call app OSCE stations "ERPM stations".
    - Every ERPM ad or post carries the disclaimer.
  - Checked on the dev server and in a scratch prerender. Not committed.
