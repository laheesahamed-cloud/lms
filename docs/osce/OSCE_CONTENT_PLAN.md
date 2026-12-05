# OSCE content build — plan

Turn the papers and case books in `~/Desktop/case reso/` into OSCE stations in
the app, for every course, with real or checked images.

Read with `docs/OSCE_HANDOVER.md` (how the OSCE feature works) and
`docs/osce/validate_case.py` (the case checker).

Started 2026-11-23. Status: **Phase 1 done — 525 stations approved in `CASE_LIST.md`. Phase 2 built 2026-11-23 (design option A), waiting for local test with MySQL and the iPhone check.**

Phase 1 tools (work folder `tools/`): `render` (PDF page → JPG, macOS
PDFKit) and `ocr` (macOS Vision text recognition) for the scanned papers.

---

## 1. Decisions (agreed with the owner, 2026-11-23)

| # | Decision |
|---|---|
| D1 | **Three station types.** Picture stations from the OSCE/OSPE papers, short cases (examination) and long cases (history) from the case books. All three go in one case list. |
| D2 | **New station type: `picture`.** Image(s) plus stem, then the questions **one at a time**, student taps to reveal the model answer and marks, then key notes and checklist at the end. No timer for now. |
| D3 | **Scope:** Medicine, Surgery, Paediatrics, O&G, **a new Psychiatry course**, and **Procedures** as a subject in each course (D12: cannula, IC tube, drains, catheter, NG tube, tracheostomy, gowning/gloving, BLS…). |
| D4 | **Every station has:** examiner questions + model answers, a marking checklist, short notes/key points, and exam tips. |
| D5 | **One station per topic.** A condition or picture asked in several papers becomes ONE station with every question merged in. How often it was asked sets the order (most asked first). |
| D6 | **Order of work:** full case list first → owner approves → fill one whole course → owner checks → next course. **Medicine first.** |
| D7 | **Loading:** each station is a JSON file → a guarded `.sql` per course → local DB as **draft** → owner checks in admin preview → same guarded `.sql` run on live by the owner in phpMyAdmin → publish from admin. |
| D8 | **Free stations:** 2 per course (one picture station + one short/long case). |
| D9 | **Images, mixed sources:** open-licence web first (Wikimedia Commons, open-access journals), crop from the source PDFs only when nothing open exists (owner accepts that risk). AI (ChatGPT) only for drawings: instruments, procedure steps, diagrams, patient-sign illustrations. |
| D10 | **ChatGPT:** Claude drives ChatGPT in the app's browser pane (owner signs in there), downloads each image and checks it for medical errors before use. |
| D11 | **No fake images.** A real-world diagnostic (ECG, CTG, partogram trace, X-ray, CT, MRI, USS, blood film, ABG printout, fundus photo, histology, clinical photograph of a real sign) is **never** AI-generated. |
| D12 | **Procedures = a "Procedures" subject inside Surgery, Paeds and Medicine**, not a separate course. **Exception (2026-11-23): O&G has no Procedures subject** — its procedure stations stay in Obstetrics / Gynaecology. |
| D13 | **Psychiatry course is created by the owner in admin** (live and local, same names), with its subjects. The `.sql` finds it by name. |
| D14 | **Course order:** Medicine → O&G → Surgery → Paediatrics → Psychiatry (last). |
| D15 | **Paeds short-case videos are skipped.** No videos in this build. |
| D16 | **No timer mode**, ever, for picture stations. |
| D17 | **App only.** The student website shows "Continue in the app" for OSCE, with no API call. No web student OSCE view is built. |
| D18 | **One station per topic per type.** Each station has exactly one type: **picture** (the paper shows an item/trace/image and asks about it), **short** (examine a patient, find signs), **long** (history and presentation). One topic may have up to three stations (e.g. thyroid: goitre short case, thyrotoxicosis long case, thyroid-scan picture station), joined by `related` links. D5 merging applies within a type. Procedures are mostly picture stations with a step checklist. |

---

## 2. Hard rules (apply to every station)

1. **No university, faculty, batch or author names anywhere the student can
   see.** Not in titles, tips, notes, answers, image captions or slugs.
   Write "Commonly asked: …" or "Examiners often ask …", never
   "<University> 2020 asked …". Source names live **only** in the internal
   source log (`sources.csv`, §6), never in the station JSON shown to students.
2. **Medical accuracy first.** For every station write the facts first
   (accuracy brief), then the content, then re-check the content against the
   brief. Where two sources disagree, use current standard guidance and note
   it in the source log. Anything not verified is flagged, never presented as
   correct.
3. **No drug doses or strengths in images.** Drug names and classes only.
   Doses may appear in the written answer only when the paper asks for them.
4. **Draw every instrument a station names** (masks, tubes, drains,
   catheters, specula, forceps…) — no generic stand-ins.
5. **Generic drug names**, British spelling, plain words.
6. **Add and update only, never delete.** Every `.sql` is guarded (see §7).
7. **AI images follow the master prompt** (memory: medical image master
   prompt). After any image mistake, add a rule there before the next image.

---

## 3. The sources

`~/Desktop/case reso/` — 325 files, ~3 GB.

| Folder | What it is | How to read it |
|---|---|---|
| `medicine/` | End Appointment OSCEs (54 p, **scanned**), OSCEs for Medical Finals (312 p, text), short/long case books, topic PDFs (`Long cases/Colombo`, `Long cases/Kaveesha - 39th`) | text extract; scanned pages read as images |
| `surgery/` | Long/short case books, Bailey & Love (reference only), `Long caes/Colombo` topic PDFs, `Emergency viva- ospe/` (24 OSPE topic PDFs) | text extract + page images |
| `peads/` | Short/long case books, `Long cases/Colombo` topic PDFs (~60), `To print-Paed/`, 2 short-case videos (`.mp4`, skipped — D15), `Long cases Ragama.zip` | text extract + page images; zip opened into its own folder |
| `gyn and obs/` | O&G OSCEs (40 p, **scanned**), case templates, case books | page images |
| `psychiatry/` | Case books, `Long cases - Colombo/` topic PDFs (13) | text extract |
| `full cases all subject/` | One all-subject past exam case book (87 p) | text extract |
| `Final MBBS Case Templates/` | Templates per subject (many duplicate files above) | dedupe by name first |

Some files are duplicates across folders — Phase 1 hashes files and reads
each unique file once.

Scanned papers (no text layer) are read page by page by viewing each page
image. Page refs are logged so every question can be traced back.

Internet is used to **fill gaps** only (missing answers, current guidance,
open-licence images), recorded in the source log.

---

## 4. The `picture` station type (code work)

Picture stations need a third `station_type`. This is the documented
"adding a section" path (`OSCE_HANDOVER.md` §10), all five steps.

### Document shape (proposal, confirm in Phase 2)

```ts
// added to CaseDocument, used when station_type = 'picture'
picture?: {
  stem: string;                 // "A 26-year-old primigravida at 9 weeks, PV bleeding. USS shown."
  images: [{ slot: string;      // "pic:1", "pic:2" …  (normal osce_media slots)
             caption?: string;  // shown under the image, never the diagnosis
             kind: 'real' | 'drawn' }];
  questions: [{ q: string;
                a: string;                 // model answer
                marks?: number;
                points?: string[];         // what earns the marks
                image?: string }];         // optional: question-specific image slot
};
credits?: { [slot: string]: { source: string; author?: string;
                              licence: string; url?: string } };
```

Re-used from the existing document: `summary.keyPoints` (short notes),
`summary.osceTips` (exam tips), `practice.checklist` (marking checklist),
`related` (links to the matching short/long case).

`credits` is shown under open-licence images (CC BY needs attribution).
PDF crops get an internal entry only, never a university name.

### Five steps

1. `osce.service.ts` — `picture` field, `credits`, `'picture'` allowed in
   `station_type`, `EMPTY_DOC`, `declaredSlots()` walks `pic:*`.
2. `osce-generator.service.ts` — prompt schema + normaliser for picture
   stations (or explicitly not supported by the generator).
3. `AdminOscePage.jsx` — `PICTURE_TABS = Preview, Images, Questions, Practice, Summary, Links`
   + a Questions editor.
4. `CasePreview.jsx` — Picture → Question 1…n (reveal) → Notes → Checklist.
5. Flutter — `OscePictureCase` in `osce_repository.dart`, new
   `osce_picture_case_page.dart`, route `?type=picture`, station cards show
   the type. No web student view (D17).

Plus: `validate_case.py` learns the picture shape; a `json → sql` builder
script (§7).

---

## 5. Phases

### Phase 1 — Source sweep and full case list  ← NEXT

For each course:
1. List and dedupe the files.
2. Read every unique source (text or page images). For each station/case
   found, log: topic, type (picture/short/long), what was shown, questions
   asked, source file + page.
3. Merge by topic (D5). Count how often each was asked.
4. Write `docs/osce/CASE_LIST.md`: per course → subject → stations, with
   type, times asked, image needs (real/drawn), and free picks (D8).
5. **Owner approves the case list** before Phase 3.

Existing 6 Medicine cases (heart failure, mitral stenosis, CVS basics,
pleural effusion, decompensated liver cirrhosis, congestive heart failure)
are kept and mapped into the list; they get updated, not replaced.

### Phase 2 — Picture station code (built 2026-11-23, design option A)

Done: server, importer, admin editor + preview, Flutter page, validator. Details in `docs/OSCE_HANDOVER.md` §11. Sample station: `~/Desktop/osce-build/stations/medicine/af-ecg.json`. Left: local end-to-end test, iPhone check, deploy.

Loading note: the admin **Import JSON** panel already creates/updates drafts and never touches published stations, so it can replace the guarded `.sql` step (D7) — owner to decide.


The five steps in §4, tested on local web admin + **on iPhone** (not the
simulator). Done when one hand-made picture station walks correctly in the
app.

### Phase 3 — Content, one course at a time (Medicine first)

For each station:
1. Accuracy brief (facts first).
2. JSON written from the sources: stem, merged questions, model answers,
   marking points, checklist, key notes, exam tips (no names, rule 1).
3. Gaps filled from the internet, logged.
4. `validate_case.py` passes.

Long cases follow the existing long-case shape (patient, cast, sections,
differentials, initial management, treatment). Short cases follow the
existing short-case shape (scenes, signs, chain, investigations, summary,
practice).

### Phase 4 — Images, same course

For each image slot:
- **Real** (D11): search open-licence sources → save file + licence +
  author + URL in `credits.csv`. Nothing open → crop from the source PDF,
  logged as a PDF crop.
- **Drawn**: write the accuracy brief, generate in ChatGPT (browser pane),
  download, inspect at full size against the brief, redo if wrong.
- File named after its slot (`pic-1.jpg`, `sign-malar-flush.jpg`) for the
  admin inbox.

### Phase 5 — Load, check, go live (per course)

1. Build `osce_<course>.sql` from the JSON files (guarded, §7).
2. Run on local DB twice — second run must change nothing.
3. Upload images locally through the inbox; owner checks every station in
   admin preview and on iPhone.
4. Owner runs the same `.sql` on live in phpMyAdmin, images go up through
   the live admin inbox, owner publishes. 2 stations per course set free.
5. Next course.

**Course order (D14):** Medicine → O&G → Surgery → Paediatrics →
Psychiatry. Each course includes its own Procedures subject (D12).
Before Psychiatry starts, the owner creates the course in admin (D13).

---

## 6. Work folder

Outside the repo (the sources are copyrighted books):

```
~/Desktop/osce-build/
  sources.csv            file, hash, pages, read? (internal only — names allowed here)
  findings/<course>.csv  every station found: topic, type, questions, file, page
  stations/<course>/<slug>.json
  images/<course>/<slug>/<slot>.jpg
  credits.csv            slot, kind (web/pdf/ai), source, author, licence, url
  sql/osce_<course>.sql
```

Repo keeps only this plan, `CASE_LIST.md`, the validator and the builder
script.

---

## 7. SQL rules

- `INSERT … SELECT … WHERE NOT EXISTS (slug)` for new stations; course and
  subject found by name, never hard-coded ids.
- Updates to the 6 existing cases guarded by `MD5(case_data)` so a case
  edited live since is skipped.
- `status = 'draft'`, `is_public = 1`, `is_free` only on the 2 chosen.
- No `DELETE`, `DROP`, `TRUNCATE`, `ALTER` in content files. Schema changes
  (if any) ship in the backend code path, not here.
- Bump the content stamps/version at the end so the app picks it up without
  a restart.

---

## 8. Open questions

None. All six were answered on 2026-11-23 (D12–D17).
