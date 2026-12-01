# ECG Learn — plan

Started 2026-11-24. Status: **phases 1–6 + real ECGs done locally; nothing deployed or committed.**

Source to copy: `~/Desktop/data xyn/ecg/ECG_Study_Lab_Learn_and_Lab_Only.html` (one HTML file, 14 interactive lessons, no quizzes).
Images it uses: `~/Desktop/data xyn/ecg/assets/lead-placement/chest-precordial-placement-corrected.png`, `limb-lead-placement.png`.

The phone app must look and behave **exactly like the source file**. Open the source in a browser next to the app when building each screen.

---

## 1. Decisions (agreed 2026-11-24)

| # | Decision | Choice |
|---|---|---|
| D1 | Where the lessons go | New **"Learn"** section on the ECG home screen. The existing Library (image cards) and Quiz stay as they are. |
| D2 | Which clients | **Phone app only.** The student website ECG page shows "Continue in the app" and makes **no API call** (student web premium rule). |
| D3 | How the app copies the file | **Native Flutter rebuild.** Same strip maths, same layout, same controls. A dark-mode version is added. |
| D4 | Where the content lives | **Server JSON, editable in admin.** One JSON document per lesson holds the text and the strip settings. The drawing, calipers and sliders stay in app code. |
| D5 | Who can open it | Students with an **active plan** only. Checked on the server. |
| D6 | Progress | "Completed" ticks are saved **on the phone only**. No new requests and no DB writes. Each lesson shows a "Mark lesson complete" button next to "Next module" (Q1). |
| D7 | Launch | Built behind the existing `LaunchFlags.ecg` flag. Turning it on for students is a separate release decision. |

## 2. Aims

- Students learn ECG by touching, dragging and measuring. The strips are not static pictures.
- The app matches the source file screen by screen.
- Students make no extra calls to the database: the server sends the lessons from memory, once per content version.
- You can fix lesson text in admin without a new app build.
- There are no medical mistakes. Every fact is checked before it is ported.

## 3. Before (what exists today)

**Existing ECG feature (stays as it is):**
- Server: `backend/src/modules/ecg/` (`ecg.controller.ts`, `ecg-admin.controller.ts`, `ecg.service.ts`).
  - Tables: `ecg_topics`, `ecg_cards`, `ecg_quiz_questions` (`ensureEcgTables` in `schema-sync.service.ts`).
  - Images are base64 strings in `image_url`, served through the signed route `GET ecg/:cardId/image?sig=` (in `osce.controller.ts`).
  - The student endpoints call only `requireStudent`. There is **no plan check** today.
- Web student: `frontend/src/surfaces/app/student/ecg/` (topic list, topic page, quiz). Hidden by `ecg: false` in `shared/config/launchFlags.js`.
- Web admin: `frontend/src/surfaces/admin/pages/ecg/AdminEcgPage.jsx` (topics, cards, quiz).
- Flutter: `mobile/lib/features/ecg/` (hub with 3 tiles: Basics of ECG / Rhythm Library / Practice Cases, plus the topic list, topic page and quiz).
  - Hidden by `LaunchFlags.ecg = false` and `hiddenRoutePrefixes`.
  - Routes are in `router/app_router.dart` (around lines 334–356 and 439).
- OPTIMIZE 10.19 (study tools calls deferred) covers ECG list caching. This plan follows the same rule: keep it per content version.

**Source file — the 14 lessons:**

| # | id | Title | Main interactive parts |
|---|---|---|---|
| 1 | basics | ECG Basics | Draggable ECG strip with 2 caliper handles; heart rate, gain, move and zoom sliders; 25 / 50 mm/s switch; "Lead placement" tab; how-to-read card |
| 2 | leadplacement | Lead Placement | Chest V1–V6 photo with labels; limb electrode photo; lead groups table; common mistakes |
| 3 | waves | Wave Anatomy | Tap P / PR / QRS / ST / T / QT / R–R on the beat; beat animation player |
| 4 | rate | Heart Rate & Rhythm | R–R calipers; ways to calculate rate; 50 mm/s; irregular rhythm; rhythm checklist |
| 5 | normal | Normal Sinus Rhythm | Lead II reference strip; compare the pattern; key differences |
| 6 | compare | Brady vs Tachy | Two sinus rhythms side by side; why they look different |
| 7 | atrial | Atrial Rhythms | AF, atrial flutter 2:1, regular narrow-complex SVT |
| 8 | ventricular | Ventricular Rhythms | PVC, monomorphic VT, VF, torsades |
| 9 | heartblocks | Heart Blocks | First degree, Mobitz I, Mobitz II, complete; P waves marked on scrolling strips |
| 10 | axis | Axis Interpretation | Leads I / aVF / II; normal, left, right and extreme axis; step-by-step teacher; memory cards |
| 11 | conduction | Bundle Branch Blocks | RBBB vs LBBB in V1 and V6 |
| 12 | chambers | Chamber Abnormalities | LVH, RVH, LAE, RAE lead strips |
| 13 | ischemia | STEMI & Ischemia | Territory tabs (inferior / anterior / lateral); heart map; ST depression, T inversion, posterior clue |
| 14 | guided | Guided Interpretation | Six-step reading workspace |

- All strips are drawn by code. A strip is a sum of curves per beat, with settings such as rate, rhythm, ST shift, gain and paper speed (`window.ECG.strip/plot/times` in the file).
- Progress and notes are saved in the browser (`localStorage` key `ecg-study-lab-v1`).

**Numbers before:** to be measured at the start of phase 2, on the phone against the local backend (`PORT=3200 DEV_QUERY_TRACE=1 SCHEMA_SYNC=0`), opening the ECG home screen.
- Requests · Queries · Rows examined · Rows returned: _to fill_

## 4. Plan

### Phase 1 — Medical check of the source content
- Read every lesson's text and every strip setting. Check:
  - intervals (PR, QRS, QT)
  - AV block rules
  - LVH / RVH / LAE / RAE criteria
  - axis rules
  - BBB patterns in V1 / V6
  - STEMI territories and lead groups
  - rate methods (300 / 1500 / 6-second)
  - lead placement positions
- Fix wrong or unclear facts. List each fix in §5 Changes (old → new).
- Remove any source words ("lecture", "as taught"). Keep the "teaching tracings are simulated" note.
- Output: 14 clean JSON lesson documents (`docs/ecg/lessons/*.json`).

### Phase 2 — Server
- **New table** `ecg_learn_lessons` with these columns:
  - `id`
  - `slug` (unique)
  - `position`
  - `is_active`
  - `title`
  - `short`
  - `icon`
  - `tone`
  - `doc_json` (LONGTEXT)
  - `updated_at`
  - Created in `ensureCriticalTables`; **bump `CRITICAL_SCHEMA_VERSION`**.
- **Images table** `ecg_learn_images` (`id`, `lesson_slug`, `slot`, `data` LONGTEXT base64). Served by a signed route like the ECG card images.
- **Student endpoint:** `GET /ecg/learn`
  - Returns all active lessons in one answer: the list plus every doc.
  - Kept in server memory per `content_version`, so it reads 0 DB rows after the first load.
  - Checks for an active plan. Without one it returns a small "needs plan" answer.
- **Admin endpoints:** `admin/ecg/learn`
  - Get the list and one lesson.
  - Save a lesson doc (validated by schema).
  - Reorder, show or hide.
  - Upload an image into a slot.
  - Every save bumps the content version.
- Edit the `.ts` files **and** the compiled `dist`, as the deploy rule requires.
- Import script: load the 14 JSON files from phase 1 into the table (guarded and repeatable).

### Phase 3 — Admin
- Add a **"Learn"** tab to the ECG Library page (`AdminEcgPage.jsx`).
- It shows the 14 lessons in a list, with drag to reorder and a show / hide switch.
- Editing a lesson opens a JSON editor with a schema check, an image slot uploader and a simple preview of the text.

### Phase 4 — Flutter (in batches; compare each screen with the source file)
- **Batch A — the shared parts:**
  - `ecg_wave.dart`: a Dart copy of the strip maths (`times`, `amplitude`, `plot`) that gives the same numbers as the file.
  - `EcgStripPainter`: grid (small and big boxes, 25 / 50 mm/s), trace, R–R marks and play line.
  - Drag calipers, sliders, segment buttons and the beat player.
  - "Learn" tile on the ECG hub → Learn list (14 cards with icon, tone colour and completed tick).
  - `ecg_learn_repository.dart`: keeps one copy per content version (same pattern as the other ECG calls), plus the "needs plan" screen.
- **Batch B:** Basics, Lead Placement, Wave Anatomy, Heart Rate & Rhythm.
- **Batch C:** Normal Sinus Rhythm, Brady vs Tachy, Atrial Rhythms, Ventricular Rhythms.
- **Batch D:** Heart Blocks, Axis, Bundle Branch Blocks.
- **Batch E:** Chamber Abnormalities, STEMI & Ischemia, Guided Interpretation.
- **Throughout:**
  - Light mode copies the source colours exactly; dark mode uses the app dark ladder.
  - Portrait layout copies the source "phone" layout; landscape and iPad copy the two-column layout.
  - Completed ticks are saved on the phone (shared preferences) under one key per student.

### Phase 5 — Website
- The student ECG page shows the "Continue in the app" card with no API call. This applies even when the ECG flag is on.

### Phase 6 — Test and measure
- Test on the iPhone only (never the simulator), against the local backend with the trace on.
- Measure before and after: **Requests · Queries · Rows examined · Rows returned**.
- Test with a student with a plan and a student without one.
- Check every lesson side by side with the source file: same text, same strips, same controls.

## 5. Changes

Each phase adds its changes here: files, tables, endpoints and medical fixes (old → new).

### Phase 1 — medical check (2026-11-24) — text done, 1 image left

**Files**
- `docs/ecg/build_lessons.py`: builds the lesson files. Each fix is marked `FIX Cn` in the code. Run `python3 docs/ecg/build_lessons.py`.
- `docs/ecg/lessons/01-basics.json` … `14-guided.json`: one file per lesson. Each file becomes one row of `ecg_learn_lessons`:
  - `{ schema, slug, position, title, short, icon, tone, content }`
  - `content` holds only text and strip settings; the drawing stays in app code.
- `docs/ecg/lessons/00-home.json`: the Learn list header, disclaimer, and the two image slots with their label positions.

**What was checked**
- Every text string and every strip setting in all 14 lessons:
  - P / PR / QRS / QT / R–R values
  - box counts at 25 and 50 mm/s
  - rate rules (300 / 1500 / 600 / 3000 / ×6)
  - AV block PR values and rates
  - Sokolow–Lyon, RVH, LAE and RAE criteria
  - axis quadrants and causes
  - RBBB / LBBB shapes in V1 and V6
  - flutter, SVT, VT and torsades rates
  - territories and arteries
  - V1–V6 positions
  - limb lead poles
  - IEC electrode colours
- I also looked at the two images at full size.

**Medical fixes (old → new)**

| # | Where | Old | New | Why |
|---|---|---|---|---|
| C1 | Wave Anatomy, reference box | P "<6 small boxes", PR "6–10 small boxes", QRS "<6", R–R "30–50 small boxes" | "<3 small boxes at 25 mm/s (<6 at 50 mm/s)", "3–5 at 25 mm/s (6–10 at 50 mm/s)", "<3 (<6)", "15–25 (30–50)". Diagram caption added: "drawn at 50 mm/s, each small box here is 20 ms" | The counts were for 50 mm/s and didn't say so. Students learn 25 mm/s, where PR is 3–5 small boxes, not 6–10. |
| C2 | Lead Placement + Basics, RA | "Negative pole for lead I and reference for augmented leads" / "used in I, II, aVR" | "Negative pole for leads I and II; positive pole for aVR." | RA is the positive pole of aVR, not its reference. |
| C3 | Lead Placement + Basics, LA | "Positive pole for lead I and part of leads I, III, aVL" | "Positive pole for leads I and aVL; negative pole for lead III." | Gives the correct pole for each lead. |
| C4 | Lead Placement + Basics, LL | "Positive pole for lead II and aVF" | "Positive pole for leads II, III and aVF" | Lead III was missing. |
| C7 | Heart Blocks, Mobitz I | PR 0.16 → 0.22 → 0.28 (equal +0.06 steps) | PR 0.16 → 0.24 → 0.28 (steps get smaller) | Classic Wenckebach: the PR gets longer by a smaller amount each beat. Strip setting and clue text both changed. |
| C9 | Chambers, LVH | "above the 35 mm Sokolow–Lyon threshold"; V5 note did not mention the inverted T that is drawn | "meets the Sokolow–Lyon voltage criterion (≥ 35 mm)"; V5 note adds "inverted T (strain pattern)"; clinical note adds "especially in young, thin adults" | The criterion is ≥ 35 mm, and the strip already draws strain. RVH V1 note also adds "inverted T", to match what is drawn. |
| C15 | Heart Blocks, footnote | Links to the MSD Manual and the American Heart Association | "Schematic strips for teaching." | No source mentions in lessons, and no external links in the app. |
| C16 | STEMI & Ischemia, heart map (app drawing) | "Inferior" shaded over the viewer's left half of the heart (the patient's right side); "lateral" a lower-right wedge | Inferior = the lower, diaphragmatic border; lateral = the patient's left border (viewer's right); anterior = the front of the left ventricle. Same heart outline and vessels, curved region borders | On a front view the inferior wall is the bottom border, not one side. Found at batch E (2026-11-25); the lesson text was already correct |

**Small wording changes (not medical)**
- The rate calipers hint drops "use ← / → with a handle focused", because a phone has no keyboard.
- The flutter summary adds "(about 300/min)".
- The "AI-created teaching images" wording becomes "Teaching illustration" in the image alt text.

**Checked and kept as they are:** everything else.
- Intervals, rate rules and AV block rates.
- Sokolow–Lyon / RVH / LAE (≥ 0.12 s, V1 terminal ≥ 1 mm × 0.04 s) / RAE (> 2.5 mm).
- Axis rules ("lovers leaving / returning", lead II check) and causes.
- BBB ≥ 0.12 s with V1 / V6 shapes.
- Territories and arteries.
- V1–V6 placement text.
- Posterior V7–V9.
- The limb image (IEC colours on the correct patient side).

**Still open**
- **C6 — chest image must be redrawn before release.**
  - In `chest-precordial-placement-corrected.png`, V1 and V2 sit well above nipple level (about the 3rd intercostal space), and V4 sits at nipple level.
  - V6 is on the front of the chest, not on the midaxillary line.
  - This shows the very mistake the lesson warns about ("V1 and V2 placed too high").
  - The colours are correct (IEC red / yellow / green / brown / black / violet).
  - Fix: a new front view with V1 and V2 at the 4th intercostal space and V4 at the 5th intercostal space on the midclavicular line. Add a second left-side view so V5 (anterior axillary line) and V6 (midaxillary line) can be seen level with V4.
  - The label positions in `00-home.json` are updated after the redraw.
- ~~Q1 — "Mark lesson complete" button~~ **Decided 2026-11-24:** show the source's own button ("Mark lesson complete" / "Lesson completed", green when done) next to "Next module" on every lesson, Guided included. It saves the tick on the phone only (D6). Labels are in `00-home.json` → `markComplete`.

## 6. Targets

| What | Target |
|---|---|
| Opening ECG Learn (first time per content version) | 1 request · 0 DB rows on a warm server (1 query only after a content change) |
| Opening a lesson | 0 requests (doc already on the phone) |
| Images | Loaded once, then cached on the phone |
| Marking a lesson completed | 0 requests |
| Website ECG page | 0 requests |
| Match with source | All 14 lessons pass a side-by-side check |
| Medical | Every fact checked in phase 1; fixes listed in §5 |

### Phase 2 — server (2026-11-24) — code built, not yet run or measured

**Files**
- `backend/src/modules/schema/schema-sync.service.ts`: adds the step `ecg learn tables` (`ecg_learn_lessons`, `ecg_learn_images`) and raises `CRITICAL_SCHEMA_VERSION` to `2026-11-24.1`. This file also has another session's uncommitted OSCE changes, so commit only these hunks.
- `backend/src/modules/ecg/ecg-learn.service.ts` (new):
  - Keeps the student bundle in memory per content version and drops it when the content version goes up.
  - Rebuilding it takes 3 statements.
  - Also holds the admin CRUD, import, and image upload (PNG / JPEG / WebP, 4 MB max, stored as binary).
- `backend/src/modules/ecg/ecg.controller.ts`:
  - `GET /ecg/learn` (the phone calls `/student/ecg/learn`). It checks for an active plan using the signed token, with no SQL; without a plan it answers `{needsPlan}`. `?v=` answers `{unchanged}` when nothing changed. Otherwise it returns `{version, home, lessons, images}`.
  - `GET /ecg/learn/image/:slot?s=&v=`: signed, cached for 7 days.
- `backend/src/modules/ecg/ecg-learn-admin.controller.ts` (new), under `admin/ecg/learn`:
  - `GET /` and `GET /:slug`
  - `PUT /:slug`
  - `PATCH /:slug/toggle`
  - `PUT /reorder` `{slugs}`
  - `PUT /home`
  - `PUT /images/:slot` `{dataUrl}`
  - `POST /import` `{home, lessons}`
  - Every write raises the content version through `main.ts`.
- `ecg.module.ts` registers both.
- `dist` was rebuilt with `npm run build`.
- `docs/ecg/build_lessons.py` now also writes:
  - `docs/ecg/ecg-learn-import.sql`: guarded (creates the table if missing, upserts by slug, never deletes) and raises `content_version`.
  - `docs/ecg/ecg-learn-images.sql`: the limb image as a 50 KB WebP. The chest image waits for its redraw (C6).
- **Local database:** both SQL files are imported (14 lessons, plus the limb image).

**Tested locally (2026-11-25)**
- Backend on port 3210 (a separate copy; the copy on 3200 was left running). The `ecg learn tables` step ran, and `critical_schema_version` = `2026-11-24.1`.
- Student with a plan: 200, 14 lessons, 34.5 KB, plus the signed `limb` image URL.
- `?v=<current>`: `{unchanged: true}` (33 B).
- Student without a plan: `{needsPlan: true}`.
- No token: 401.
- Image: 200, `image/webp`, 50.9 KB. A wrong signature gives 404.
- Admin hide / show of "guided": the version went up each time (1391 → 1392 → 1393), and the student list went 14 → 13 → 14.
- An empty title gives 400. A student token on the admin route gives 401.

**Measured** (MariaDB slow log, `long_query_time = 0`, statements tagged per request)

| Request | Requests | Queries | Rows examined | Rows returned |
|---|---|---|---|---|
| ECG Learn, first request after a content change (cold) | 1 | 3 | 30 | 16 |
| ECG Learn, warm (every later student) | 1 | 0 | 0 | 0 |
| ECG Learn, no plan | 1 | 0 | 0 | 0 |
| ECG Learn, `?v=` unchanged | 1 | 0 | 0 | 0 |
| One lesson image (then cached on the phone for 7 days) | 1 | 1 | 1 | 1 |

- Before: there was no ECG Learn, so no requests.
- The cold lesson query examines 28 rows for 14 lessons, because of the sort. It runs once per content version, not once per student, so I added no index.
- These targets are met: 1 request · 0 rows warm; 0 requests to open a lesson (it is already in the bundle).

**Left in phase 2**
- Production: run `docs/ecg/ecg-learn-import.sql` and `docs/ecg/ecg-learn-images.sql`, then deploy `dist` (commit only the ECG hunks of `schema-sync.service.ts`).
- Upload the chest image after its redraw (C6).

### Phase 3 — admin (2026-11-25) — built and checked in the browser, not deployed

**Files**
- `frontend/src/surfaces/admin/pages/ecg/EcgLearnManager.jsx` (new): the **Learn** tab on ECG Library.
  - **Lesson list:** number in the lesson's colour, title, subtitle, id and size; ↑ / ↓ reorder (1 request); Hide / Show.
  - **Edit:** title, subtitle, icon, colour, and the content JSON with a live JSON check and a text preview. It warns if a part the app reads is missing.
  - **Edit list text:** the home JSON, including the image label positions.
  - **Import lesson files:** pick every file in `docs/ecg/lessons`. It upserts by id and deletes nothing; this is the way to load production without SQL.
  - **Images:** a thumbnail per slot (`chest`, `limb`), with Upload / Replace. Images are optimised in the browser (1400 px wide).
  - The editors open through a portal, because the admin route wrapper's transform put fixed modals off-screen. The older ECG modals on this page have the same problem; they were left unchanged.
- `frontend/src/surfaces/admin/pages/ecg/AdminEcgPage.jsx`: adds the third tab, "Learn".
- `AdminEcgPage.css`: `.ael-*` styles, with a phone-width layout.
- `frontend/src/shared/api/ecg.api.js`: 8 admin calls.
- `backend/src/modules/ecg/ecg-learn-admin.controller.ts`: the admin list now includes signed image URLs for the thumbnails. `dist` was rebuilt.

**Checked** (local web on 127.0.0.1:5181 → backend on 3210, test admin token)
- The tab lists all 14 lessons.
- The editor opens in view, and saving shows "Lesson saved".
- Moving a lesson down and back up worked, and the order came back as before.
- The limb thumbnail loads (1200 px). The `chest` slot shows "No image yet".
- Lint is clean. No ECG errors in the console. The only errors were the marketing pop-up file failing CORS and returning 404, because the test web server ran on an unusual port (5181); that is unrelated to ECG.

**Left:** deploy (web build + backend `dist`); upload the chest image after its redraw (C6).

### Phase 4 — Flutter, batch A (2026-11-25) — shared parts built, analyze clean, not yet on the iPhone

**Files** (all new unless noted; folder `mobile/lib/features/ecg/learn/`)
- `ecg_wave.dart`: a Dart copy of the source strip maths.
  - Covers `times`, `amplitude`, `plot`, R–R marks, the caliper reading and the clock text.
  - Pure Dart. **Checked against the source**: the source's own `plot()` and the Dart code give identical beat times and identical trace points (to 0.01) in 5 cases:
    - sinus 75
    - AF 85 / 4 s
    - AF 96 / 10 s seed 3
    - ST 0.43 / 3 s
    - 50 mm/s
- `ecg_learn_repository.dart`: `GET /student/ecg/learn`.
  - Kept per content version with `keptPerVersion(..., needsPlan: true)`. A "needs plan" answer is never saved, so a new subscriber sees the lessons on the next open.
  - Completed ticks are kept in SharedPreferences (`ecg_learn_completed_v1`), with no request.
- `ecg_learn_ui.dart`: the source CSS as widgets.
  - Panel, info box (blue / mint / rose), chip, segmented control, range control card, list point, mini tool, buttons (primary / secondary / soft / green / plain), lesson icon.
  - Strip painter: paper, small / large grid at 25 or 50 mm/s, trace, R–R marks, R–R highlight, dashed playhead.
  - Calipers in two styles: basic (32 px knob plus Start / End tag) and rate (18 px).
  - A looping player with seek bar and "0:00 / 0:06", and the toast.
  - Light colours are copied exactly from the source; dark uses the app's dark ladder.
- `ecg_learn_page.dart`:
  - The Learn list: heading, "14 modules" chip, and lesson cards in 1 / 2 / 3 columns by width, with "✓ Completed".
  - The lesson screen: crumb, title, subtitle, body, then **Next module** and **Mark lesson complete** (Q1). Next module is not shown on Guided, as in the source.
  - Without a plan it shows the lock screen (`LockedView`, which has View plans on iOS).
- `lessons/lesson_bodies.dart`: lesson bodies by slug. A lesson not built yet shows all its text in reading order, under an "Interactive version coming" chip.
- Changed: `features/ecg/ecg_page.dart` adds an **Interactive Lessons** card under the hero. `router/app_router.dart` adds `/app/ecg/learn` and `/app/ecg/learn/:slug`; both stay behind `LaunchFlags.ecg`, as before.

**Notes**
- The font is the app's Plus Jakarta Sans, not the source's DM Sans / Outfit, so no new font files are needed.
- Completed ticks are per phone, not per account. Planned "one key per student" if accounts switch on one phone; left for batch B.

**Next:** batch B (Basics, Lead Placement, Wave Anatomy, Heart Rate & Rhythm), then the first iPhone test.

### Phase 4 — Flutter, batch B (2026-11-25) — 4 lessons built, render-tested, not yet on the iPhone

**Files** (folder `mobile/lib/features/ecg/learn/`)
- `lessons/lesson_kit.dart` (new): shared lesson parts.
  - Safe JSON reader `J`.
  - Two-column layout (main and aside side by side at 900 px or wider, otherwise stacked).
  - Lead table, numbered analysis list, comparison panels, muted paragraph.
  - Lead figure with label pills (shows "Picture coming soon" when a slot has no image).
  - Placement callout and pill buttons.
- `lessons/lesson_basics.dart` (new):
  - **ECG Basics**:
    - Move ECG / Lead placement tabs.
    - A strip you can drag (−35 % to +35 %), plus Start / End calipers (kept within 2–98 %) and a shaded band between them.
    - Readouts: interval, rate, large and small boxes.
    - Sliders for rate, gain, move (with Left / Right ±5) and zoom, plus 25 / 50 mm/s.
    - Reset, the overview cards, and the aside.
  - **Lead Placement**: callout, both pictures with labels, chest / limb / group tables, and the mistakes list.
- `lessons/lesson_waves.dart` (new): **Wave Anatomy**.
  - The 1200 × 300 hand-drawn two-beat diagram, copied curve for curve, with tap zones for P / PR segment / QRS / ST / T on both beats and R–R along the top.
  - The highlights, the Q / R / S, P and T tags, and the 8 part buttons.
  - The reference and pearl panel, plus the 50 mm/s caption (C1).
  - "Watch a complete beat": 7 rhythms with a grey trace and a red reveal that follows the player, P / QRS / T and Beat 1–3 tags, the summary card and the note.
- `lessons/lesson_rate.dart` (new): **Heart Rate & Rhythm**.
  - R–R calipers with the 300 / 1500 rule, the result card and the calculation line.
  - 25 vs 50 mm/s panels.
  - The irregular example (17 QRS in 10 s → about 102 bpm, worked out from the strip itself).
  - Rhythm analysis (Measure with R–R marks / Compare), the checklist, "What are we measuring?" and the aside.
- `ecg_wave.dart`: adds `rhythmPlot` (the beat animator). **Checked against the source**: the source's own `rhythmPlot` and the Dart one give identical points in 6 cases:
  - normal 75 / 4.8 s
  - AF 110
  - VT 165 / 3.2 s
  - VF 220 / 3.5 s
  - ST
  - tachy 125
- `ecg_learn_ui.dart`:
  - Text drawn by painters now names the app font (a TextPainter does not inherit the theme font).
  - The caliper reading pill sits under the calipers.
- `ecg_learn_repository.dart`: completed ticks are now **per signed-in student** (`ecg_learn_completed_v1_<userId>`).
- `lessons/lesson_bodies.dart`: registers the 4 lessons.
- `mobile/test/ecg_learn_lessons_test.dart` (new):
  - Renders every built lesson from the real `docs/ecg/lessons` files at phone (390) and tablet (1024) width, light and dark. All 16 pass with no layout errors.
  - `flutter test --update-goldens test/ecg_learn_lessons_test.dart` writes pictures to `test/goldens/ecg_learn/` (git-ignored) for a visual check.

**Checked in the pictures**
- Basics shows the same readings as the source at its defaults: 0.90 s · 67 bpm · 4.5 large / 22 small.
- The rate calipers default to 0.80 s → 75 bpm.
- Tables, panels and the dark versions look right.
- The icons show as squares only in the test (no icon font there).

**Differences from the source (deliberate)**
- Basics has a play bar under the strip. The source draws the play line but has no play button, although its tip says "play the cursor".
- On the rate strip, the "0.80s R–R" pill sits in its own row above the strip. Over the strip, as in the source, a caliper knob covers it at phone width.
- On a phone, the source's side-by-side pairs (25 / 50 mm/s, the two pictures, groups / mistakes) stack below 520 px wide, so the strips stay readable.
- The keyboard arrow controls are not copied: a phone has no keyboard.

**Next:** test on the iPhone (needs a build with `LaunchFlags.ecg` turned on locally), then batch C.

### Phase 4 — Flutter, batch C (2026-11-25) — 4 lessons built, render-tested, not yet on the iPhone

**Files** (folder `mobile/lib/features/ecg/learn/`)
- `ecg_wave.dart`: adds the concept strips (`conceptSignal` / `conceptPlot`).
  - Covers **all 12 kinds** used by batches C–E: flutter, SVT, PVC, VT, VF, torsades, RBBB, LBBB, ST depression, T inversion, posterior V2, posterior V8.
  - **Checked against the source**: the source's own `conceptStrip` signal and the Dart one give identical points in 14 cases (each kind, with RBBB and LBBB in both V1 and V6).
- `lessons/lesson_kit.dart` adds:
  - `SchematicPainter` (a reusable grid + trace + label painter, for the AV block and chamber strips in batches D and E).
  - `ScrollStrip`, which keeps the source's 650 px minimum width and scrolls sideways on a phone.
  - `ConceptCard` (title, summary, labelled lead strips, clue and context boxes), `FactBoxes`, `ConceptBanner` and `ComparisonTable`.
- `lessons/lesson_rhythms.dart` (new):
  - **Normal Sinus Rhythm**:
    - Red lead II strip with its caption.
    - The 5-point pattern and the regular vs AF comparison.
    - The aside, and "Compare slow and fast", which opens Brady vs Tachy.
  - **Brady vs Tachy**: two panels, each with a big bpm number, a strip and a slider (35–59 and 101–160), plus the key differences table, the tip, clinical context and the warning.
  - **Atrial Rhythms**:
    - AF strip with Observe / Highlight R–R / Explain.
    - The feature list and note.
    - Flutter 2:1 and SVT concept cards.
    - The aside, and "Review normal sinus".
  - **Ventricular Rhythms**: the banner, plus PVC, monomorphic VT, VF and torsades cards.
- `lessons/lesson_bodies.dart` registers the 4 lessons.

**Checked**
- `flutter analyze` is clean.
- The render test is now 32 of 32 (8 lessons × phone / tablet × light / dark), with no layout errors.
- In the pictures:
  - PVC: early wide beat, then a longer pause.
  - VT: regular wide run.
  - VF: chaotic.
  - Torsades: twisting.
  - Flutter: sawtooth with 2:1 narrow QRS.
  - SVT: regular narrow.
  - Brady 48 / tachy 122.
  - Tablet width shows the aside beside the main column.

**Next:** batch D (Heart Blocks, Axis, Bundle Branch Blocks).

### Phase 4 — Flutter, batch D (2026-11-25) — 3 lessons built, render-tested, not yet on the iPhone

**Files** (folder `mobile/lib/features/ecg/learn/`)
- `ecg_wave.dart` adds:
  - `avModel` / `avPlot`: the AV block strips. The model is built from the lesson JSON (`pCount`, `pStart`, `pp`, `pr[]`, `dropEvery`, `qrs[]`), and the PR brackets follow the source rules.
  - `axisLeadPlot`: the lead I / aVF strips.
  - **Checked against the source**: the source's own maths and the Dart code give identical points in 11 cases (4 AV blocks with the fixed Mobitz I PR, plus 7 axis nets). The number of QRS complexes, dropped beats and PR labels also matches.
- `lessons/lesson_conduction.dart` (new):
  - **Heart Blocks**: the "How to read" box, then four cards. Each card has:
    - A strip (680 px minimum width, scrolls sideways on a phone).
    - An amber "no QRS" box on dropped P waves.
    - Blue PR brackets with their labels, and blue / amber P marks.
    - Clue and clinical note boxes.
    - The footnote at the end.
  - **Axis Interpretation**: four cards. Each card has:
    - The coloured border for its tone.
    - Lead I / aVF arrow chips (red when down).
    - Two strips on 10 / 50 px paper, each with a "net upright / downward" pill.
    - The condition box and the "Clinical conditions" box.
    - Strips and details sit side by side when wide and stack on a phone.
  - **Bundle Branch Blocks**: the banner, plus RBBB and LBBB concept cards (V1 and V6 each).
- `lessons/lesson_bodies.dart` registers the 3 lessons.

**Checked**
- `flutter analyze` is clean.
- The render test is 44 of 44 (11 lessons × phone / tablet × light / dark), with no layout errors.
- The pictures checked medically:
  - First-degree: PR stays 0.28 s and every P conducts.
  - Mobitz I: 0.16 → 0.24 → 0.28 → dropped, then repeats.
  - Mobitz II: fixed 0.18 then dropped.
  - Complete block: P waves march through on their own, with escape QRS at 40/min.
  - Axis: polarities right in all 4 quadrants.
  - RBBB: V1 rsR′ with inverted T, V6 broad final S.
  - LBBB: V1 deep broad negative QRS with upright T, V6 broad notched R with inverted T.

**Next:** batch E (Chamber Abnormalities, STEMI & Ischemia, Guided Interpretation). It is the last one.

### Phase 4 — Flutter, batch E (2026-11-25) — last 3 lessons built; **all 14 lessons done**, render-tested, not yet on the iPhone

**Files** (folder `mobile/lib/features/ecg/learn/`)
- `ecg_wave.dart` adds `chamberPlot`, for the LVH / RVH strips (4 units per mm) and the LAE / RAE strips (8 units per mm).
  - **Checked against the source**: the source's own maths and the Dart code give identical points for all 8 leads.
  - **Drawn voltages measured** so they agree with the rule text:
    - LVH V1 S 17.8 mm + V5 R 21.7 mm ≈ 40 mm (≥ 35).
    - RVH V1 R 11.8 / S 2.9, V6 R 3.8 / S 8.9.
    - RAE II P 3.1 mm (> 2.5).
    - LAE II P about 0.13–0.145 s wide (≥ 0.12).
- `lessons/lesson_final.dart` (new):
  - **Chamber Abnormalities**: the intro, then four cards. Each card has two lead strips (650 px minimum width, scroll on a phone), the source highlight (the QRS for LVH / RVH, the P wave for LAE / RAE), the blue rule box, and the "How to read it" / clinical context boxes.
  - **STEMI & Ischemia**:
    - Territory tabs (solid blue when selected) with three simulated ST-elevation strips: II / III / aVF, V2–V4, I / aVL / V5.
    - The heart map (with **fix C16**, see the medical fixes table) and the territory buttons.
    - The info box, the three "Beyond ST elevation" concept cards, the warning and the aside.
  - **Guided Interpretation**: the strip with its caption, the 6 steps as an accordion (step 1 open, chevron turns) and the tip. As in the source, there is no Next module button here, only Mark complete.
- `lessons/lesson_bodies.dart`: all 14 lessons are now registered. The text-only placeholder is no longer used by any lesson but stays as a safety net (for example, if admin adds a lesson the app doesn't know yet).

**Checked**
- `flutter analyze` is clean.
- The render test is **56 of 56** (14 lessons × phone / tablet × light / dark), with no layout errors.
- The pictures:
  - Inferior / anterior / lateral ST elevation is visible.
  - V5 shows horizontal ST depression, and V3 an inverted T.
  - Posterior: V2 ST depression with a tall R, and V8 ST elevation.
  - The chamber highlights sit on the right waves.
  - The heart map regions are correct after C16.

**Next:** the iPhone test. It needs a build with `LaunchFlags.ecg` turned on locally, pointed at a local backend that has the lessons imported. A clean build takes about 19 min. Then deploy (server `dist` + SQL, admin web build) and upload the chest image after its redraw (C6).

---

## Phase 5 — redesign in the app's style (decided 2026-11-25)

The iPhone test showed that the copy matched the source but not the app: the source's colours, card-inside-card panels and long pages. Mockups: `tools/mockups/ecg-learn.html` (3 options × list / lesson / iPad, dark and light).

**Decisions**

| # | Decision | Choice |
|---|---|---|
| R1 | Learn list | **A · grouped list** in 4 chapters (Foundations · Rate & rhythm · Conduction & axis · Clinical patterns), app grouped rows, ticks on done lessons. Chapters are kept in `home.chapters` so admin can change them. |
| R2 | Lesson screen | **B · short steps**: a progress bar, step tabs (tap to jump, swipe between), and a fixed bottom bar ("Next: …"; the last step shows Mark complete + Next lesson). |
| R3 | Lessons that are a list of examples (Ventricular, Heart Blocks, Axis, Bundle Branch Blocks, Chambers) | **One example per step**, then Recap. For example: 1st degree → Mobitz I → Mobitz II → Complete → Recap. |
| R4 | Other lessons | Explore (the interactive part) → Learn (explanations, tables, extra strips) → Recap. |
| R5 | Recap step | The lesson's own key parts (checklists, rules, warnings) **plus a short new "Key points" list** (3–4 lines per lesson). It is stored in the lesson JSON (`content.recap`) so admin can edit it, and each line is medically checked (§5). |
| R6 | Big screens (iPad, ≥ 900 px wide) | **C · lesson list beside the lesson**: the grouped list as a left rail and the stepped lesson on the right. |
| R7 | Look | App tokens in both modes (Apple-grouped light, app dark ladder) and Plus Jakarta Sans. **No card inside a card**: one surface level, plain uppercase section labels, grouped rows. The ECG paper stays pink-on-white in light and dim red-on-black in dark. Phone strips fit the width (no sideways scroll). |
| R8 | Unchanged | All strip maths, interactions and medical text (the content only gains `recap` and `chapters`). Server, admin, and the 1-request / 0-rows loading stay as they are. |

### Phase 5 — changes (2026-11-25) — built and render-tested, not yet on the iPhone

**Content** (`docs/ecg/build_lessons.py`, re-imported locally with `ecg-learn-import.sql`)
- Every lesson gets `content.recap = {title: "Key points", points: […]}` (3–4 lines each, 47 lines in total).
- `home` gets `chapters` (4 groups) and `steps` (step and button labels).
- **Recap lines checked:** each line restates a fact the lesson already teaches. Re-read against the lesson text, for example:
  - Sokolow–Lyon ≥ 35 mm; RAE > 2.5 mm; LAE P ≥ 0.12 s.
  - Mobitz I / II rules; axis quadrants with the lead II check.
  - Flutter about 300/min with a ventricular rate near 150.
  - V1–V6 positions; territories and arteries.
- No new medical claims were added.

**App** (`mobile/lib/features/ecg/learn/`)
- `ecg_learn_ui.dart`:
  - Colours now come from the app tokens: Apple-grouped light, the dark ladder, `DashAccents` for chapter tints.
  - New flat pieces: `SectionLabel`, `Surface`, `GroupedList`, `PointList`.
  - Callouts are tinted with an icon and no border; iOS segmented control; app buttons.
  - The ECG paper is pink-on-white in light and dim red-on-black in dark.
- `lessons/lesson_kit.dart` was rewritten in the flat style:
  - Tables become grouped rows; the analysis, fact and recap lists become grouped rows.
  - Example "cards" are now flat content.
  - `SchematicPainter` fits strips to the width, scales its labels up on phones, and can draw a window of a wider strip.
- `lessons/lesson_stepper.dart` (new):
  - `LessonStepper`: progress segments, step tabs (tap to jump, auto-scroll), swipe between steps, each step keeps its state.
  - Fixed bottom bar: "Next: …" with a back arrow; on the last step, Mark complete + Next lesson. On big screens the column is capped at 720 px.
  - `LessonChrome` carries completion and labels from the page.
- **All 14 lessons split into steps:**
  - ECG Basics, Lead Placement, Wave Anatomy, Heart Rate & Rhythm, Normal Sinus Rhythm, Brady vs Tachy, STEMI & Ischemia: Explore → Learn → Recap.
  - Atrial Rhythms: AF → Flutter → SVT → Recap.
  - Ventricular: PVC → VT → VF → Torsades → Recap.
  - Heart Blocks: 1st degree → Mobitz I → Mobitz II → Complete → Recap.
  - Axis: Normal → Left → Right → Extreme → Recap.
  - Bundle Branch Blocks: RBBB → LBBB → Recap.
  - Chambers: LVH → RVH → LAE → RAE → Recap.
  - Guided Interpretation: Read → Recap.
- **Heart block strips on phones:** the 6-second strip is shown as two stacked 3-second halves, so the PR brackets, P marks and "no QRS" can be read. The strip label moves under the strip.
- `ecg_learn_page.dart` was rewritten:
  - App nav bar (‹ ECG / ‹ Lessons, centred title).
  - Grouped Learn list by `home.chapters`, with chapter-tinted icons and a green tick when done.
  - Lesson view inside `LessonChrome`.
  - At ≥ 900 px wide: a 320 px list rail plus the lesson. With none chosen, it opens the first unfinished lesson, and rail taps replace the open lesson.
- `mobile/test/ecg_learn_lessons_test.dart`:
  - Walks **every step of every lesson** with the Next button (14 lessons × phone / tablet × light / dark), checks Next lesson is on the last step, and renders the list at phone and iPad size.
  - **60 of 60 pass**, with no layout errors.
  - Pictures include the icon font now.

**Checked in the pictures**
- The list matches mockup A in light and dark.
- Steps match mockup B.
- The iPad split matches mockup C.
- Heart blocks read correctly on a phone (0.16 → 0.24 → 0.28 → no QRS).

**Note:** the full app test run has 3 failures in `test/saved_first_refresh_test.dart` (lessons repository / saved-first). It imports nothing changed here and was left alone.

**Next:** iPhone test build (ECG flag on for the build only, backend on 3210), then deploy.

### Phase 5 — alignment and polish pass (2026-11-25)

All 50 phone steps were reviewed in light and dark (contact sheets from the render test).

**Fixed**
- **One left edge.** Section labels, paragraphs, slider labels and lead captions had 2–4 px extra indent compared with headings, strips and lists, which made them look "pushed in". Everything now starts at the 16 px page edge; text inside grouped rows starts at 14 px.
- **Step names.** They now sit under their own progress segment, aligned to the page edge, and long names shrink to fit. Before, the tab row started 2 px off and with 5 steps cut names off ("st degree", "5 Reca"). The step numbers were dropped, because the bar already shows the position.
- **Bottom button.** It reads "Mark complete" / "Completed" instead of the cut-off "Mark lesson c…". New `markComplete.shortTodo` / `shortDone` in `home`; re-imported.
- **Strip notes.** "25 mm/s · 10 mm/mV · schematic" was drawn on top of the trace in the concept and chamber strips; it now sits under the strip. One `StripNote` style is used for every strip caption (11.5 px).
- **ECG Basics → Lead overview.** Its rows had different spacing (ListTile); they are now the standard grouped rows.
- **Dark mode.** Primary buttons and selected rhythm pills use dark text on the light blue, as the app's `AppButton` does (white on #60A5FA was hard to read). The STEMI heart map is dimmed in dark mode.

**Checked:** `flutter analyze` is clean; the render test is 60 of 60.

### Images (2026-11-25) — C6 closed; new heart-territory picture

Both images were made in ChatGPT and checked at full size, with one correction round each. Files are in `docs/ecg/images/`; `ecg-learn-images.sql` now carries all 3 slots (WebP: chest 77 KB, limb 49 KB, territories 78 KB). Imported locally; the server serves all three.

**`chest-lead-placement.png`** (slot `chest`, labels inside the picture, so `home.images.chest.labels = []`)
- Front view plus left side view. IEC colours.
- V1 / V2: 4th ICS at the right / left sternal border, at nipple level.
- V4: 5th ICS, midclavicular line, below the nipple; V3 midway.
- V5 / V6: anterior / midaxillary lines, level with V4.
- Sternal angle marked at the 2nd rib.
- The first try had the sternal-angle tick on the jugular notch, a "4th ICS" arrow on V3, V5 / V6 bunched toward the middle, and the side-view MCL behind the nipple. All four were fixed in the second try.
- **C6 is closed.**

**`heart-territories.png`** (new slot `territories`, used in STEMI & Ischemia in place of the app-drawn map; the drawn map stays as a fallback)
- Front view: RCA in the right AV groove, LAD down the anterior groove to the apex with a diagonal, LCx on the left. Anterior = blue (front of the LV and septum), lateral = teal.
- From below (true diaphragmatic view): RCA continuing down the middle groove; inferior = pink over the LV half.
- Legend: Anterior V1–V4 · usually LAD; Lateral I, aVL, V5–V6 · LCx or diagonal; Inferior II, III, aVF · usually RCA. This matches the lesson text.
- The first try drew "From below" as a second front view (misleading). It was fixed.

**App**
- Lead pictures use each slot's `aspect` (chest is 4:3). A picture with its own labels is shown whole (`contain`) with no extra pills.
- The STEMI anatomy step shows the territory picture above the territory buttons.

Both new image rules were added to the image mistake log (rules 57–58).

### Haptics (2026-11-25)

A single `LearnHaptics` helper in `ecg_learn_ui.dart` uses Flutter `HapticFeedback`, as the rest of the app does (no on/off setting exists in the app).

| Action | Feel |
|---|---|
| Pick up a caliper or the ECG Basics strip; play / pause; buttons | light impact |
| A caliper crosses a large box (0.20 s, zoom-aware in Basics) | selection click |
| Each slider notch (rate, gain, move, zoom, brady / tachy rate) | selection click (light impact when the drag starts) |
| Segmented controls, rhythm and part pills, Wave Anatomy diagram taps, territory buttons, Guided steps, Learn list rows | selection click |
| Moving to another step (swipe, tab or Next) | selection click (the Next / back buttons add no second tap) |
| Mark complete | medium impact the first time; a click if the lesson was already completed |

Only on a real phone: the simulator and the render tests have no haptics.

---

## Phase 6 — fill the teaching gaps (asked 2026-11-25: "fix the gaps")

A gap check against a standard undergraduate ECG course found content missing inside 8 lessons and 5 common topics with no lesson. Everything stays **illustrated (synthetic, labelled "schematic")**, like the rest of ECG Learn.

**Design**
- **Pattern strips.** A strip is described in the lesson JSON, not in code:
  - `rhythm`:
    - regular
    - sinus arrhythmia
    - P every *pp* with a conduction pattern (2:1, 3:1)
    - independent P and QRS rates
    - an explicit beat list with per-beat shapes
    - none (asystole)
  - `morph`:
    - P (normal / bifid / inverted / retrograde / none) and PR
    - PR depression and delta wave
    - Q, R, S, R′ and QRS width
    - J (Osborn) wave
    - ST height and shape (flat, concave, coved, sagging)
    - T height and width (peaked), QT and U wave
    - atrial / ventricular pacing spikes
    - a sine-wave baseline
  - Optional `ruler`: marks the J-point ST height in mm.
- **Step blocks.** A step is `{label, heading, lead, blocks[]}`. The block types are text, callout, label, facts, points, table, lead, leads, axisWheel and qtTool.
- **Existing lessons** gain `extraSteps` (shown before Recap) and extra Recap lines.
- **New lessons** are only `steps` + `recap`, drawn by one generic lesson screen.

**Gaps filled**

| Lesson | Added |
|---|---|
| Wave Anatomy | J point, U wave, QT/QTc limits |
| Heart Rate & Rhythm | 6-second method |
| Normal Sinus Rhythm | Sinus arrhythmia |
| Atrial Rhythms | Atrial ectopic beat; junctional rhythm |
| Ventricular Rhythms | Ventricular escape rhythm; AIVR; asystole |
| Heart Blocks | 2:1 AV block; high-grade AV block |
| Axis | Hexaxial wheel with degrees |
| Bundle Branch Blocks | Incomplete RBBB; LAFB; LPFB; bifascicular block |
| STEMI & Ischemia | STEMI thresholds (ruler strip + table); evolution (hyperacute T → ST elevation → Q waves and T inversion); right ventricular infarction (V4R); ischaemia with LBBB (Sgarbossa) |
| **New** Electrolytes | Hyperkalaemia (3 stages); hypokalaemia; calcium (short / long QT) |
| **New** QT prolongation | Measure the QT with calipers → live QTc (Bazett); limits; causes |
| **New** WPW / pre-excitation | Short PR + delta wave + wide QRS; orthodromic AVRT; AF with pre-excitation |
| **New** Pericarditis & mimics | Pericarditis vs STEMI; PE pattern; digoxin effect; hypothermia; Brugada type 1 |
| **New** Paced rhythms | Atrial, ventricular and dual-chamber pacing; failure to capture |

**Facts used** (written before drawing; each restates standard teaching; no doses):
- **J point / U wave**
  - J point: where the QRS ends and the ST segment begins; ST deviation is measured here.
  - U wave: a small wave after the T, in the same direction as the T, best seen in V2–V3. It becomes prominent in hypokalaemia and bradycardia.
- **QTc**
  - Bazett: QTc = QT ÷ √(R–R in seconds).
  - Long QTc: above about 440 ms in men, above about 460 ms in women.
  - Above 500 ms: high risk of torsades. Below about 350 ms: short.
  - Measure in lead II or V5, from QRS start to T end.
- **6-second method:** count the QRS complexes in 6 s (30 large boxes at 25 mm/s) and multiply by 10.
- **Sinus arrhythmia:** the rate rises on inspiration and falls on expiration; a normal sinus P wave before every QRS; common and normal, especially in the young.
- **Atrial ectopic beat:** an early P wave of a different shape, usually followed by a normal narrow QRS, then a short pause that is usually not fully compensatory.
- **Junctional rhythm:** regular, narrow QRS at about 40–60 bpm; P waves absent, or inverted in II and close to the QRS (just before or just after).
- **Ventricular rhythms**
  - Ventricular escape rhythm: regular, wide QRS at about 20–40 bpm, with no related P waves.
  - AIVR: wide QRS at about 50–110 bpm, often during reperfusion; usually benign and self-limiting.
  - Asystole: no electrical activity. Confirm the leads, gain and more than one lead; it is a non-shockable arrest rhythm.
- **AV blocks**
  - 2:1 AV block: every second P wave is not conducted. Mobitz I and II cannot be told apart from a 2:1 strip alone; a longer strip and the QRS width help.
  - High-grade (advanced) AV block: two or more consecutive P waves not conducted (e.g. 3:1), with some conduction still present.
- **Axis:** lead angles I 0°, II +60°, III +120°, aVF +90°, aVL −30°, aVR −150°. Normal −30° to +90°; left axis deviation −30° to −90°; right axis deviation +90° to +180°; extreme −90° to ±180°.
- **Bundle and fascicular blocks**
  - Incomplete RBBB: RBBB shape (rSR′ in V1) with a QRS of 0.10–0.12 s.
  - LAFB: left axis deviation (−45° or more); qR in I and aVL; rS in II, III and aVF; QRS under 0.12 s.
  - LPFB: right axis deviation (about +90° to +180°); rS in I and aVL; qR in II, III and aVF; only after other causes of right axis deviation are excluded.
  - Bifascicular block: RBBB with LAFB (or with LPFB).
- **STEMI**
  - Thresholds: new ST elevation at the J point in 2 or more contiguous leads. At least 1 mm in all leads except V2–V3. In V2–V3: at least 2 mm in men aged 40 or over, at least 2.5 mm in men under 40, at least 1.5 mm in women.
  - Evolution: hyperacute (tall, broad) T waves → ST elevation → Q waves develop and the ST returns towards baseline → T waves invert. Q waves may persist.
  - RV infarction: record right-sided leads in every inferior STEMI. ST elevation of 1 mm or more in V4R suggests right ventricular involvement.
  - Ischaemia with LBBB (Sgarbossa): concordant ST elevation of 1 mm or more in any lead, or concordant ST depression of 1 mm or more in V1–V3, strongly suggests acute MI despite LBBB. Very discordant ST elevation (5 mm or more, or more than a quarter of the S-wave depth) also raises concern.
- **Electrolytes**
  - Hyperkalaemia: tall, narrow, peaked T waves first → PR lengthens and P waves flatten or disappear, QRS widens → sine-wave pattern → VF / asystole. The ECG does not always follow the potassium level.
  - Hypokalaemia: T waves flatten (or invert), prominent U waves, ST depression; the T–U merge can look like a long QT (it is a long QU).
  - Calcium: high calcium shortens the QT (short ST segment); low calcium lengthens the QT (long ST segment).
- **QT prolongation causes:** drugs (e.g. class Ia and III antiarrhythmics, macrolide antibiotics, some antipsychotics and antidepressants, methadone), low potassium, magnesium or calcium, congenital long-QT syndromes, hypothermia, raised intracranial pressure.
- **WPW / pre-excitation**
  - Pattern: short PR (under 0.12 s), delta wave (slurred QRS upstroke), wide QRS, ST–T changes opposite to the delta wave.
  - Orthodromic AVRT: regular narrow-complex tachycardia, with the delta wave lost during the tachycardia.
  - AF with pre-excitation: irregular, very fast, wide QRS complexes that vary in shape. Dangerous (can degenerate to VF); needs urgent expert care.
- **Pericarditis and mimics**
  - Pericarditis: widespread concave ("saddle") ST elevation, PR depression (PR elevation in aVR), no reciprocal ST depression apart from aVR and V1, no Q waves.
  - PE: sinus tachycardia is the commonest finding; also right heart strain (T inversion V1–V4), new RBBB, right axis deviation, S1Q3T3 (not sensitive or specific).
  - Digoxin effect: sagging ("reverse tick") ST depression, short QT, flattened T waves. This is drug effect, not toxicity.
  - Hypothermia: Osborn (J) waves at the J point, bradycardia, prolonged intervals, shivering artefact.
  - Brugada type 1: coved ST elevation of 2 mm or more followed by a negative T wave in V1–V2. Risk of sudden death; needs specialist referral.
- **Paced rhythms**
  - Atrial pacing: a spike before each P wave.
  - Ventricular pacing (RV): a spike before a wide QRS with an LBBB-like shape and discordant ST–T.
  - Dual-chamber: spikes before the P and before the QRS.
  - Failure to capture: a spike with no P or QRS after it.

**Chapters:** WPW and Paced rhythms join "Conduction & axis". Pericarditis & mimics, Electrolytes and QT prolongation join "Clinical patterns" before Guided Interpretation (which stays last). That makes 19 lessons.

### Phase 6 — changes (2026-11-25) — built, render-tested and look-checked; not yet on the iPhone

**App** (`mobile/lib/features/ecg/learn/`)
- `ecg_wave.dart` adds the **pattern-strip engine**: `BeatMorph`, `PatternBeat`, `PatternStrip.fromJson`, `beatVoltage`.
  - Rhythms: regular / sinusArrhythmia / av (conduction pattern) / dissociated / beats / none.
  - Baselines: flat / fib / sine.
  - Squares stay square (1 small box = 1 mm = 0.04 s).
- `lessons/lesson_blocks.dart` (new):
  - `ContentBlock` with 10 block types.
  - `PatternLead`: on phones, strips over 4 s split into two rows. The ST ruler shows the designed J-point height.
  - `AxisWheel`: lead angles and the 4 axis zones.
  - `QtTool`: QT calipers with a small-box haptic tick, live Bazett QTc, a rate slider and a normal / long QT switch.
  - `StepsLesson` and `recapStep`.
- `lessons/lesson_stepper.dart`:
  - `LessonExtras` adds JSON `extraSteps` before Recap.
  - **Fix:** the step bounds now count those extra steps. Before, Next could not go past the hand-built steps.
- `lessons/lesson_bodies.dart`: a lesson with `content.steps` and no hand-built screen uses `StepsLesson`, so admin can add a whole lesson in JSON.
- `mobile/test/ecg_learn_lessons_test.dart` now walks all 19 lessons (every step, including extra steps) with Next until the last step.
- New test `mobile/test/ecg_patterns_preview_test.dart`:
  - Builds all 54 pattern strips.
  - With `--update-goldens` it writes each one large to `test/goldens/ecg_patterns/` (git-ignored) for the medical look-check.
- **135 of 135 tests pass.** `flutter analyze` is clean.

**Content** (`docs/ecg/build_lessons.py` → 19 lesson files)
- Extra steps in 9 lessons, plus extra Recap lines:
  - Waves, Rate, Normal Sinus Rhythm.
  - Atrial ×2, Ventricular ×3, Heart Blocks ×2.
  - Axis, Bundle Branch Blocks ×4, STEMI ×4.
- 5 new lessons: `wpw`, `paced`, `mimics`, `electrolytes`, `qt`.
- New lesson order (Next lesson follows it): … conduction, **wpw, paced**, chambers, ischemia, **mimics, electrolytes, qt**, guided.
- Chapters updated. The build script now clears old numbered files.
- Re-imported locally: 19 lessons in that order.

**Medical look-check** (each strip viewed large; all match the Phase 6 facts):
- **Ectopic:** early, different P; the pause is not fully compensatory. **Junctional:** inverted P after a narrow QRS.
- **Incomplete RBBB:** narrow rSR′. **LAFB / LPFB:** qR / rS in the right leads. **Bifascicular:** wide rSR′ with left-axis limb leads.
- **Hyperkalaemia:** peaked T → wide QRS with flat P → sine wave. **Hypokalaemia:** flat T, U wave, ST depression. **Calcium:** short / long QT.
- **Blocks:** 2:1 and 3:1, with P waves visible.
- **STEMI:** 2.0 mm ruler. **Evolution:** hyperacute T → ST elevation → Q waves → T inversion. **V4R:** ST elevation. **LBBB:** concordant ST depression in V1 and elevation in V6.
- **Pericarditis:** concave ST elevation with PR depression; aVR shows ST depression with PR elevation.
- **PE:** sinus tachycardia, S1, Q3 with inverted T3, T inversion in V1.
- **Digoxin:** sagging ST, short QT. **Hypothermia:** J waves, bradycardia. **Brugada:** coved ST into a negative T.
- **Pacing:** atrial / ventricular / dual spikes, and failure to capture (beats 3 and 5).
- **Long QT. 6-second AF strip:** 9 QRS. **Escape** 32 bpm, **AIVR** 75 bpm, **asystole**.
- **U wave. WPW:** short PR and delta wave. **AVRT:** regular narrow. **AF with WPW:** irregular, wide and varying.
- **Fixed during the check:**
  - The ruler first read 2.3 mm (measured past the J point); it now shows the designed 2.0 mm.
  - Phone strips were too small; shape strips are now 3 s, and long strips split into two rows.

---

## Real ECGs (asked 2026-11-28: "we take the ECGs at the end of the explanation, a single line source")

### Decisions
- **Source:** PTB-XL 1.0.3 (PhysioNet), licence CC BY 4.0. No book figures (declined: copying book ECGs and hiding credits).
- **Where:** a "Real ECG" step just before each lesson's Recap.
- **Credit:** one line under each tracing — `Source: PTB-XL #<record>, PhysioNet, CC BY 4.0, filtered`. "filtered" marks the change, which CC BY requires.
- **Choice rule:**
  - Records validated by a person, label likelihood 100, few other codes; acute MIs Stadium I / I–II.
  - Each record was viewed as a full 12-lead and checked against its label **and** the cardiologist's report text.
  - Numbers in the points were measured on the converted file.

### Aims
- Every rhythm, block, axis and pattern lesson ends with a real tracing that shows its main sign.
- True paper scale (25 mm/s, 10 mm/mV) so students practise real measuring.

### Before
- All tracings were drawn (pattern strips); no real ECGs anywhere in Learn.

### Plan → changes (2026-11-28) — built, render-tested, imported locally; not yet on the iPhone

**Records** (21 files, about 1.5 MB in all; each is fetched only when its step opens, then kept on the phone)

| Lesson | Record → shows |
|---|---|
| normal | 317 normal sinus rhythm, 65 bpm, ST 0 mm |
| compare | 12 sinus bradycardia 48 · 698 sinus tachycardia 113 |
| atrial | 8215 AF (RR 0.60–0.93 s) · 23 flutter 2:1, 128 bpm · 2051 SVT 156 |
| ventricular | 628 ventricular bigeminy |
| heartblocks | 3496 first degree (PR about 0.30 s) · 14009 Mobitz I (PR 0.22 → 0.28 s, then a dropped P; report "typ I") · 959 complete block (P 98/min, escape 40) |
| axis | 41 left axis (LAFB; I +, II/aVF −) · 7419 right axis (LPFB; I −, aVF +) |
| conduction | 621 RBBB · 286 LBBB · 41 LAFB |
| wpw | 2145 short PR + delta wave |
| paced | 1641 ventricular paced, a spike before every QRS, 70 bpm |
| chambers | 3425 LVH (SV1 + RV5 = 4.6 mV) · 2417 RVH (R > S in V1, T inversion V1–V3) |
| ischemia | 532 inferior STEMI (ST +2.1 to +2.7 mm in II/III/aVF, −1.7 mm in aVL) · 11944 anterior MI, evolving (ST +1.6 to +2.7 mm in V1–V4) |
| qt | 10109 long QT (QT about 0.55 s, RR 0.79 s, Bazett QTc about 0.62 s) |

**Rejected during the look-check:**
- 4827: complete block, but no P waves can be seen. Replaced by 959.
- 16151: the report says Mobitz 3:1, not complete block.
- 144: paced, but fusion-looking first beats. Replaced by 1641.
- 320, 11916 and 9894: long QT not convincing by eye (flat T or borderline QTc).
- 6240: the report only says "possibly WPW".
- Left/right atrial enlargement and inferolateral MI (8652): too subtle at phone size. Skipped.

**Data** (`docs/ecg/convert_ptbxl.py`)
- Filters: 0.67 Hz zero-phase high-pass (AHA-accepted; checked that ST levels are unchanged — record 317 reads 0 mm), 50 Hz notch, 100 Hz low-pass.
- Sample rate: 250 Hz, except paced records, which keep 500 Hz and skip the low-pass so the spikes survive.
- **ECG1 binary:** `"ECG1"`, u16 fs, u16 leads, u32 samples, u16 µV per unit (5), then int16 lead by lead.
- Files live in `docs/ecg/real/real-<record>.ecg`.

**Server:** no change.
- The files go into `ecg_learn_images` as `application/octet-stream` slots `real-<record>`, written by `ecg-learn-images.sql` (generated by `build_lessons.py`).
- The bundle's signed image URLs carry them. Checked locally: 21 slots in the bundle, and the signed URL returns the file byte for byte.

**App** (`mobile/lib/features/ecg/learn/lessons/real_ecg.dart`, new)
- Block `{type: realEcg, slot, focus[], gain?, source}`.
- Phone: Limb / Chest / Rhythm II switch; each lead gets 4 s, and the rhythm strip is 10 s in two rows. The first focus entry picks the opening tab ("rhythm" opens the strip).
- iPad (≥ 640 px): the standard 3 × 4 layout in 2.5 s columns plus a 10 s lead II strip.
- Focus leads are drawn in blue. A **Gain ×1/×2** chip switches 10 ↔ 20 mm/mV; it opens at ×2 for the low-voltage 14009 and 959.
- `LessonMedia` (InheritedWidget) gives blocks the bundle's media URLs.
- Files download once through `savedImageFile` and are kept on the phone. ECG Learn media URLs are treated as unchanging (they carry `&v=`), so they are not downloaded again each session.

**Admin:** the Images section now shows only pictures. The real ECGs appear as one line (count + size).

**Tests**
- New `mobile/test/ecg_real_test.dart`: all 21 files decode (12 leads, 10 s, finite) and draw at phone width (limb / chest / rhythm, light and dark) and wide. Goldens go to `test/goldens/ecg_real/` (git-ignored).
- The lesson walk loads the real files from disk.
- **220 of 220 ECG tests pass.** `flutter analyze` is clean.

**Production:** re-run `ecg-learn-import.sql` and `ecg-learn-images.sql` (about 3 MB, so it needs `max_allowed_packet` of 8 MB or more), then ship the app build. No server deploy is needed for this part.

---

## Library real ECGs (asked 2026-11-29: "add them to the library topics too … around 100")

### Decisions
- **Where:** the ECG Library's 11 topics (`ecg_topics` / `ecg_cards`), in addition to the lessons' Real ECG steps.
- **How a card shows it ("both"):**
  - A rendered 12-lead **picture** (WebP), as Library cards work today.
  - The **interactive viewer** from the lessons (Limb / Chest / Rhythm, gain), shown by the new app build.
  - Note: ECG is switched off in the current store app, so students only see this in the new build.
- **Storage:** card pictures go in `ecg_learn_images` slots `real-<id>-p`. Each card's `image_url` holds `ecg-learn:<slot>`, which the server turns into a signed URL. This keeps the base64 out of the topic response (about 1 MB with 10 cards otherwise).
  - `annotations_json` = `{"realEcg": {slot, focus, gain}}`.
  - `source_credit` = the one-line source.
- **Source:** PTB-XL (CC BY 4.0) first. A second open dataset only where it gives a clear, labelled example PTB-XL lacks (e.g. VT). Same look-check rule: the label, the report and the tracing all agree.
- **Count:** about 100, reusing the 21 lesson ECGs.

### Aims
- Every Library topic has real tracings, about 100 in all, each with a short "what to look for" and one source line.

### Before
- 11 topics, **1 card in total** (Basics). Cards are a base64 picture plus explanation; `annotations_json` and `source_credit` exist but the app doesn't use them.

### Plan (targets per topic)

| Topic | About | What |
|---|---|---|
| 3 Basics of ECG | 2 | normal 12-leads for lead review |
| 4 Normal ECG | 6 | normal adults, a young normal, sinus arrhythmia |
| 5 Rate & rhythm | 8 | sinus brady ×3, sinus tachy ×3, sinus arrhythmia ×2 |
| 6 Atrial arrhythmias | 12 | AF ×5 (fast / controlled / slow), flutter ×4, atrial ectopics ×3 |
| 7 SVTs | 6 | PSVT / SVT |
| 8 Ventricular arrhythmias | 8 | PVCs, bigeminy, trigeminy (+ VT if a clear open example exists) |
| 9 Conduction blocks | 18 | 1st/2nd/3rd degree, RBBB, LBBB, iRBBB, LAFB, LPFB, bifascicular, WPW, paced |
| 10 Ischaemia & MI | 20 | acute inferior / anterior / lateral / inferolateral / posterior, old inferior and anterior (Q waves), ischaemic T inversion, ST depression |
| 11 Axis & chambers | 12 | LAD, RAD, LVH (voltage, strain), RVH, LAE, RAE |
| 12 Electrolyte & metabolic | 3 | only clearly labelled ones (low voltage, electrolyte-coded) |
| 13 Drug / QT | 6 | long QT, digoxin effect |

Steps:
1. Pick candidates (validated, likelihood 100).
2. Look-check each at 12-lead size against its label and report; measure the numbers quoted.
3. Convert (ECG1) and render the picture.
4. Write the guarded SQL (`docs/ecg/ecg-library-real.sql`: insert cards only, never delete).
5. Server: resolve `ecg-learn:` image URLs.
6. App: the topic card shows the viewer when `annotations.realEcg` is set, plus the source line.
7. Test; check in the admin; then build for iPhone.

### Changes (2026-11-29) — built, render-tested, imported locally, checked in the admin; not yet on the iPhone

**Look-check:** about 180 candidates viewed at 12-lead size (two rounds). **96 kept**, including the 21 lesson ECGs.
- Rejected:
  - the label and report disagreed (e.g. "AV tachycardia" labelled flutter, LBBB labelled WPW);
  - the key sign was not visible (atrial enlargement, borderline QT, subtle T changes, unclear P waves);
  - noise.
- The MI captions use measured ST levels:
  - 8075: II/III/aVF +1.6 to +2.0 mm, aVL −1.3 mm.
  - 12899: +1.7 to +2.8 mm, aVL −2.0 mm.
  - 13858: V1–V4 +1.6 to +3.0 mm.
  - 2993: inferior and lateral ST elevation, V2–V3 −2.6 to −2.8 mm.
- The LVH captions use the measured S V1 + R V5/V6: 46, 51, 48 and 36 mm.

| Topic | Cards |
|---|---|
| 3 Basics | 2 new (3 with the old card) |
| 4 Normal | 5 |
| 5 Rate & rhythm | 12 |
| 6 Atrial | 14 (AF ×7, flutter 2:1 / 2:1 / variable / 4:1, atrial ectopics, atrial trigeminy) |
| 7 SVT | 5 |
| 8 Ventricular | 11 (PVCs, bigeminy ×5, trigeminy, quadrigeminy) |
| 9 Conduction | 18 (1st ×2, Wenckebach, CHB, RBBB ×3, iRBBB, LBBB ×3, bifascicular ×2, WPW ×2, paced ×3) |
| 10 Ischaemia & MI | 14 (acute inferior ×3, inferolateral + posterior, anterior ×3, old inferior ×4, old anterior ×2, ischaemic T inversion) |
| 11 Axis & chambers | 13 (LAD ×5, RAD, LVH ×5, RVH ×2) |
| 12 Electrolyte | **0**: no PTB-XL record clear enough (electrolyte-coded ones were non-specific) |
| 13 Drug / QT | 2 (long QT, digoxin effect) |

- **No VT/VF:** PTB-XL has none, and no second dataset was added yet.

**Content** (`docs/ecg/library_real.py` → `ecg-library-real.sql`, about 30 MB, needs `max_allowed_packet` of 64 MB; `library-cards.json` for tests and review)
- Media upserts by slot: `real-<id>` is the ECG1 data, `real-<id>-p` is a 1600 px WebP picture with the source printed on it.
- Cards are inserted only when their `source_credit` is not there yet, so re-running is safe; nothing is deleted.
- Recounts the stored `ecg_topics.card_count` for the touched topics and raises `content_version`.

**Server**
- `EcgLearnService.resolveCardMedia`: `ecg-learn:<slot>` becomes a signed URL, and a card with `annotations.realEcg` gets `real_ecg_url`. Stamps come from the in-memory bundle, so this adds no SQL when warm.
- Used by `GET /ecg/topics/:id` and by the admin card list and get endpoints.
- Admin `updateCard` stores a signed URL back as `ecg-learn:<slot>`.
- Measured locally: topic 9 reply is 10.7 KB for 18 cards; the picture and data URLs both answer 200.

**App**
- `EcgCard` gains `realEcg`, `realEcgUrl` and `sourceCredit`.
- A topic card with a real ECG shows the lessons' `RealEcg` viewer (via `LessonMedia`), the source line and the points.
- Topic cards are now separate list items, so each tracing loads only when scrolled to.
- New test `mobile/test/ecg_library_real_test.dart`: every topic scrolled end to end at phone and iPad size, light and dark (41 tests).
- **261 of 261 ECG tests pass.**

**Production:** run `docs/ecg/ecg-library-real.sql` and deploy the server `dist` (the ECG files only), then ship the app build.

### Source field + picture change (2026-11-29)
- **Admin:** the ECG card editor has a **Source** field (one line, up to 255 characters). The card list shows each source line, or "No source line" in orange.
- **Server:**
  - Create, update and list handle `source_credit`.
  - Update only changes it when the editor sends it, so older admin builds don't wipe it.
- **App:** picture cards also show their source line under the picture (real ECG cards already show it under the viewer).
- **Pictures:** redrawn **without the printed source** (owner's choice); the one source line under the ECG is the credit. They keep "25 mm/s, 10 mm/mV".
- **Fix:** `ecg-library-real.sql` decided whether a card already existed by its `source_credit`. A card whose source had been cleared in admin was therefore added twice. The duplicate (#100) was removed and that card's source restored. The check now uses the card's picture (`image_url = 'ecg-learn:real-<id>-p'`), so a re-run adds nothing (checked: 97 cards before and after).

### Learn = illustrated only; more Library ECGs (2026-11-29)
**Decision (owner):** "move all them to topics and ECG Learn only has the illustrated things".
- The Real ECG steps were removed from the 12 lessons. `build_lessons.py` no longer adds them and `ecg-learn-images.sql` no longer carries their tracings.
- All real ECGs are in the ECG Library topics only.
- The admin Learn tab no longer shows a Real ECGs gallery (`RealEcgGallery.jsx` deleted), and its Images list hides `real-*` slots.
- The app's `RealEcg` viewer stays; the Library cards use it.
- Re-imported locally: 19 lessons, 0 with real ECGs.

**New sources** (each with its own source line):
- **INCART 12-lead DB** (ODC-BY 1.0, 257 Hz, 30 min): 10 s windows chosen from the beat annotations (`V` runs).
- **Chapman-Shaoxing/Ningbo** (CC BY 4.0, 500 Hz, 10 s). Labels are SNOMED codes; `251166008` = AVNRT.

`library_real.py` takes the record as an int (PTB-XL), `"I42@470"` (INCART) or `"JS10189"` (Chapman), and resamples to 250 Hz with the same filters.

**Added (10):**
- Sustained monomorphic VT 179 bpm (I42@470).
- NSVT, 5 beats (I25@447).
- AVNRT ×2 (179 bpm).
- AVRT ×2 (176 and 195 bpm).
- Atrial tachycardia 135 bpm.
- Flutter 2:1 at 134 bpm.
- Mobitz I with group beating.
- Early repolarisation in a 15-year-old (V2–V4 +1.5 to +2.3 mm).

**Rejected in the look-check:**
- AIVR (I05@115): the chest leads looked narrow.
- Chapman complete block: chest leads were flat.
- Two WPW: one with a flat lead, one unclear.
- "QT prolonged" in sinus: measured QT 0.42 s at 61 bpm, not long.
- AF/U-wave pairs.
- Junctional escape (unclear).
- Bigeminy (unclear).

**Now 107 cards:**

| Topic | Cards |
|---|---|
| Basics | 3 |
| Normal | 6 |
| Rate | 12 |
| Atrial | 15 |
| SVT | 10 |
| Ventricular | 13 |
| Conduction | 19 |
| MI | 14 |
| Axis & chambers | 13 |
| Electrolyte | 0 |
| Drug/QT | 2 |

- Tests: 546 of 546 pass.

### Round 4: 42 more (2026-11-29)
**Chapman-Shaoxing:** the whole label list was scanned (20,000 headers).
- Kept 11:
  - VF
  - ventricular flutter (chest leads missing; noted in its caption)
  - junctional escape 40 bpm
  - complete block ×4 (narrow escape ×2, ventricular escape 22 bpm, paced)
  - anterior STEMI (V2–V4 +3.8 to +5.4 mm)
  - anterior MI (V1–V4 +1.0 to +1.8 mm)
  - low QRS voltage (chest QRS 6–7 mm), the first Electrolyte & Metabolic card
  - RVH
- Rejected:
  - Every record whose chest leads were flat: sinus arrest, AIVR ×2, ventricular escape ×3, one Mobitz II.
  - The "Mobitz II" JS12440: PR measured 0.20 → 0.23 → 0.27 s before the dropped P, i.e. Mobitz I. Label and tracing disagree.
  - "Brugada" with no coved ST.
  - "QT prolonged" with QTc 0.44–0.46.
  - U waves not visible.
  - Unclear blocked APCs, junctional tachycardia and AV dissociation.

**PTB-XL extras for practice:** 31 kept from 45.
- AF ×5, LBBB ×2, RBBB ×3, iRBBB, LAFB ×2.
- LVH ×3 (S V1 + R V5/V6 measured: 37, 42, 44 mm).
- Old anteroseptal ×3, old inferior ×2, 1st-degree block.
- Normal ×3 (including a 5-year-old), PVCs ×3, sinus brady ×2, sinus tachy.

**Now 148 Library ECG cards:**

| Topic | Cards |
|---|---|
| Basics | 3 |
| Normal | 9 |
| Rate | 15 |
| Atrial | 20 |
| SVT | 10 |
| Ventricular | 18 |
| Conduction | 31 |
| MI | 21 |
| Axis & chambers | 19 |
| Electrolyte | 1 |
| Drug/QT | 2 |

- `ecg-library-real.sql` is about 46 MB.
- Imported locally; 718 of 718 tests pass.

### Round 5: thin topics from MIMIC-IV-ECG (2026-11-29)
**Source:** MIMIC-IV-ECG 1.0 (PhysioNet, ODbL 1.0; about 800,000 ECGs, 500 Hz, 10 s; US recordings, so the notch is 60 Hz).
- Searched the machine reports (`machine_measurements.csv`) for:
  - hyperkalaemia / tall T
  - digitalis
  - pericarditis
  - long QT (QTc ≥ 540–600, narrow QRS, sinus)
  - hypo/hypercalcaemia
  - low voltage
- 88 candidates downloaded and viewed.
- **QT was measured by hand on the trace**, not taken from the machine: most "prolonged QT" reads had flat T waves (machine over-call). Rejected.

**Kept 6:**

| Record | Topic | Finding |
|---|---|---|
| M42565531 | Electrolyte | Tall, narrow, peaked T > QRS in II, V3, V4 ("hyperkalaemia pattern"; potassium is not known, so the caption says check K⁺ and names hyperacute STEMI as the mimic) |
| M47775256 | Electrolyte | Low limb-lead voltage, normal chest leads |
| M40115793 | Drug/QT | Digoxin effect: AF, scooped "reverse tick" ST, QT about 0.33 s |
| M44207606 | Drug/QT | Long QT about 0.50 s at 77 bpm, QTc about 0.56, deep T inversion |
| M43069295 | Drug/QT | Long QT about 0.51 s at 63 bpm, QTc about 0.52 |
| M48145591 | Ischaemia & MI | Widespread concave ST elevation with ST depression in aVR ("pericarditis pattern"; the caption notes the history decides vs early repolarisation) |

**Rejected:**
- "Hypercalcaemia" reads: noisy, with no visible short ST.
- "Hypocalcaemia" reads: T-U fusion only.
- Most "tall T" reads: LVH, LBBB or ischaemic-looking.
- Pericarditis reads whose ST/PR pattern was not clear.

**`library_real.py`:** accepts `M<study_id>` and uses mains=60 for MIMIC. Already-converted records are reused from `docs/ecg/real/` and `real-pics/` (the raw downloads are temporary); `REBUILD=1` forces a rebuild.

**Now 154 cards:**

| Topic | Cards |
|---|---|
| Ischaemia & MI | 22 |
| Electrolyte | 3 |
| Drug/QT | 5 |

**Still not found as a clear open example:** marked hyperkalaemia (wide QRS / sine wave), hypokalaemia U waves, hypercalcaemia, Brugada, hypothermia (Osborn J waves), torsades.

**Local import:** done (155 cards with the old Basics card).

### Compression + files moved out of the repo (2026-11-29)
**Decision (owner):** "WebP 85, compress them, and move all the files to data xyn."

**Where the files live now:** `~/Desktop/data xyn/ecg/ECG files/`, or `$ECG_DATA` if set:
- `tracings/`: 154 ECG2 files.
- `pictures/`: 154 card pictures.
- `lesson images/`: limb, chest and territory pictures, plus sources.
- `sql/`: `ecg-library-real.sql`, `ecg-learn-images.sql`, `ecg-learn-import.sql`.

The repo keeps only code and text: `build_lessons.py`, `library_real.py`, `convert_ptbxl.py`, `lessons/*.json`, `library-cards.json` and this plan. Both scripts write to the new folder, and the Flutter tests read the tracings from it.

**ECG2 tracing format:** the ECG1 header with magic `ECG2`, then gzip of each lead's sample-to-sample differences (int16).
- Lossless: every file is round-trip checked when written.
- The app's `RealEcgData.decode` reads both ECG1 and ECG2 (`dart:io` gzip).

**Pictures:** 1200 px, WebP quality 85.

| | Before | After |
|---|---|---|
| Tracings | 9.0 MB (60 KB each) | 2.6 MB (18 KB each) |
| Pictures | 13.8 MB (91 KB each) | 11.0 MB (73 KB each) |
| Lesson pictures | 0.2 MB | 0.2 MB |
| Total media | about 23 MB | about 13.8 MB |
| DB table after OPTIMIZE | 25.5 MB | 17.5 MB |
| Library import SQL | 47.8 MB | 28.8 MB |

- Checked: the topic API answers with the 1200 px WebP and the ECG2 tracing (22.9 KB for M47775256).
- 797 of 797 ECG tests pass.
- **Needs the new app build:** the current store app does not show these ECGs. The install from earlier today on the iPhone reads only ECG1, so rebuild it before testing the Library on the phone.

### ECG media served like uploads (2026-11-29)
**Decision (owner):** "make it like the upload method". Serving pictures and tracings from the database cost one query each, competing for the 7 DB connections.

**How it works now:**
- Files sit in `backend/uploads/ecg/<slot>-<12 hex>.<ext>`. The name carries a content hash, so a new file is a new URL.
- `ecg_learn_images` keeps only `slot, mime, byte_size, file_path` (`data` is empty).
- New column `file_path`: added by the boot schema step (`CRITICAL_SCHEMA_VERSION` 2026-11-29.1) and by the SQL files (guarded).
- URLs: `/api/uploads/ecg/<file>?s=<sig>`, with the same signature check as lesson PDFs/videos (`SIGNABLE_UPLOAD` and main.ts now include `ecg`). Cache-Control is one year, immutable.
- Rows without a file (older ones) still go through `/api/ecg/learn/image/:slot`.

**Other changes:**
- Admin picture upload (Learn tab) writes the file to `uploads/ecg` too.
- Admin card save maps a `/uploads/ecg/` link back to `ecg-learn:<slot>`.
- The Learn bundle now lists only the lesson pictures (`chest`, `limb`, `territories`): 64 KB instead of 76 KB.
- The app keeps `/uploads/ecg/` files without re-checking them.

**Generators:** `library_real.py` and `build_lessons.py` write the files to `~/Desktop/data xyn/ecg/ECG files/uploads/ecg/` (311 files, 14 MB) and the small SQL files.

**Result:**

| | Before | After |
|---|---|---|
| Library SQL | 28.8 MB | **171 KB** |
| Lesson images SQL | 422 KB | **1.7 KB** |
| `ecg_learn_images` table | 17.5 MB | **48 KB** |

- Checked locally: card picture and tracing answer 200 from `/api/uploads/ecg/` with immutable caching; 742 tests pass.

**Going live:**
1. Copy `ECG files/uploads/ecg/` to the server's `backend/uploads/ecg/`.
2. Run `ecg-learn-import.sql`, `ecg-learn-images.sql` and `ecg-library-real.sql`.
3. Deploy the server `dist`.
4. Ship the app build.

Order matters: put the files in place before running the SQL, or the links point at missing files.

---

## Practice + Quiz with real ECGs (asked 2026-12-01)

### Decisions (owner)
- **App only.** The ECG home keeps its tiles; only what's inside changes.
- **Library (Basics of ECG, Rhythm Library):** real ECGs open **plain black**. A **Highlight** switch colours the key leads blue. The choice is remembered on the phone; off by default.
- **Practice Cases:** pick a topic or **All topics**. ECGs then come one at a time in a shuffled order:
  1. A black ECG with no title.
  2. **Show answer** reveals the diagnosis, the blue key leads and the points.
  3. **Next.**
  No scoring.
- **Quick Quiz:** 10 random questions from all topics.
  - Each question shows an ECG with "What does this ECG show?" and **4 diagnosis choices**. The wrong choices come from similar topics.
  - No blue leads, before or after. Right/wrong only.
  - At the end: the score plus a list of the ones missed.
  - The pool is the **real ECGs plus the illustrated strips from ECG Learn**. The strips fill gaps open datasets lack (torsades, Brugada, severe hyperkalaemia, hypothermia J waves, pacing failure…) and are marked "Illustration". Admin-written quiz questions are not used.

### Plan
1. **Data:**
   - Each real ECG card gets a clean `dx` (the quiz answer, e.g. "Atrial fibrillation") in `annotations.realEcg.dx`, set by `library_real.py`. The SQL updates existing cards by picture slot.
   - `build_lessons.py` adds `home.quizStrips`: about 25 curated lesson strips, each with dx, topic and pattern.
2. **Server:** `GET /api/ecg/practice` returns every active real-ECG card (EcgCard shape plus dx, topic id and title), built from memory per content version. Plan holders only; it uses no SQL once warm.
3. **App:**
   - `RealEcg(highlight:)`.
   - Library: a Highlight switch in the topic header, saved in SharedPreferences.
   - Practice topic picker plus a session page.
   - Quick Quiz rebuilt on the practice pool plus `home.quizStrips`.
4. **Tests** for every page at phone and iPad size; a local check; an iPhone build.

### Changes (2026-12-01): built and tested locally; no build or deploy (owner: "no build for now")
**Data**
- `library_real.py`: `DX` gives each card title its quiz answer (47 answers) in `annotations.realEcg.dx`. The SQL also UPDATEs existing cards' annotations by picture slot, leaving titles, text and sources alone.
- `build_lessons.py`:
  - `home.quizStrips`: 23 lesson strips, each with dx, topic and pattern. The single-lead pericarditis strip was dropped, as it is too ambiguous on its own.
  - `home.quizConflicts`: 18 groups of answers that must never be offered together (e.g. hyperacute T vs hyperkalaemia peaked T, SVT vs AVNRT/AVRT, AF vs digoxin effect, complete block vs junctional escape).

**Server:** `GET /api/ecg/practice`, plan holders only.
- Returns every active real-ECG card with topic and dx.
- Built from one join per content version, then held in memory (0 rows warm).
- Locally: 154 cards, 116 KB.

**App**
- **ECG home:** the random-ECG card plus a 2×2 grid in the Study/OSCE hub style: Interactive Lessons · ECG Library · Practice Cases · Quick Quiz. The "Basics of ECG" tile is removed; Basics topics are in the Library, which now lists all topics.
- **Library topic page:** "Highlight key leads" switch (`ecg_highlight.dart`, saved in SharedPreferences, off by default) → `RealEcg(highlight:)`.
- **Practice Cases** (`ecg_practice_page.dart`): topic list with counts plus "All topics" → a shuffled run.
  - Each ECG shows black with "What does this ECG show?".
  - Show answer reveals the title, blue leads and points; then Next ECG.
  - At the end, Start again.
- **Quick Quiz** (`ecg_real_quiz_page.dart`, replaces the admin-question quiz on `/app/ecg/quiz`):
  - 10 questions with distinct answers.
  - Real ECGs, or strips marked "Illustration".
  - 4 choices: wrong ones from the same topic first, never from the answer's conflict group, and never two that mean the same thing.
  - No blue; green/red after each answer; score plus a Missed list at the end.
- New test `mobile/test/ecg_practice_quiz_test.dart`: topic list, a practice run and a full quiz round at phone and iPad size, light and dark. It also asserts no question shows two choices from one conflict group.
- **851 of 851 ECG tests pass.**

**Known:** on a phone the quiz choices sit below the ECG, so the student scrolls. To revisit in the ECG section redesign (mockups next).

### ECG section redesign: option C (2026-12-01): built, tested, no build
**Owner's choices and asks:**
- Option C from `tools/mockups/ecg-section.html` (featured ECG plus quiet tiles).
- Buttons in the app theme, not black.
- Fix iPad portrait and landscape; no side menu on an upright iPad.

**Home** (`ecg_home_parts.dart`, `ecg_page.dart`)
- **ECG of the day:** a real tracing, the same for everyone that day. It shows lead II for 4 s on paper (92 px tall on a phone, 150 on an iPad) with "Can you read it?" and a blue **Read** pill that opens Practice with that ECG first (`?start=<card id>`).
- **Four quiet tiles:**
  - Lessons (19 interactive)
  - Library (154 real ECGs)
  - Practice (read, then reveal)
  - Quiz (10 questions)
  Each is a white or dark card with a small tinted icon. Two per row on a phone; one row of four on an iPad.
- **Recently viewed:** the last 3 Library topics opened, kept on this phone (recorded when a topic opens).
- Without the practice pool (no plan or offline), the old "open a random topic" card shows instead.

**Practice:** one full-width ECG, then "What does this ECG show?", a blue **Show answer** button and a ghost **Skip**. After the reveal: the diagnosis and topic, the points in a card, and **Next ECG**.

**Quiz:** a thin progress bar with "3 / 10" in the header, the question, the ECG and 4 choices, then **Next question**. The results screen shows a large score, a MISSED list and **New quiz**.

**Buttons:** the app's own `AppButton` (brand blue primary, ghost).

**iPad**
- The topic page (ECG list beside the open ECG) and ECG Learn (lesson list beside the lesson) use the side layout **only in landscape**. An upright iPad gets the phone layout with no side menu.
- The app's main side bar already shows only in landscape.

**Tests:** `ecg_practice_quiz_test.dart` now also covers the ECG home and iPad landscape (25 tests). **All ECG tests pass.**
