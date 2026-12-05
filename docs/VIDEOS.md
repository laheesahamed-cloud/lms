# Lesson videos: xyndrome teaching style

Started 2026-12-05. These are short teaching videos made from LMS lessons, for socials and the app.
Keep video plans here, not in `docs/OPTIMIZE.md` or `docs/SEO.md`.

---

## 0. Master prompt (GLOBAL: paste this at the start of every new lesson video)

> **Rule:** every time the owner changes or adds a rule, update this prompt **and** add a dated line to the change log below, **before** making the next video. Never make a video from memory of older rules.

```
Make a xyndrome lesson teaching video from LMS lesson <id> (<title>).
FORMAT: horizontal only, 1920×1080, 60 fps. Length: as long as the teaching needs, aim for about 5 minutes; going over is FINE. Voice ALWAYS at
1x speed: never speed it up (no atempo). No vertical version.
CONTENT: facts only from that LMS lesson; check every fact; no drug doses; never mention sources
("lecture", "as taught"); MNEMONICS: give the student ways to remember the disease - the lesson's
mnemonic if it has one, otherwise short memory hooks that match the lesson facts exactly (e.g.
"tap before you zap" = aspirate before antibiotics; "P for pseudogout, P for positive"); reuse them
on the revision page; one idea per page;
on-screen words = short notes of what the voice says.
VOICE: OpenAI API, model gpt-4o-mini-tts-2025-12-15 (pinned), voice marin (default) or cedar,
SENIOR-FRIEND vibe (an older med student friend helping you revise: chill, casual, flowing); script: promo2/make_voice_api.py (key in ~/.config/xyndrome/openai.env, never in a repo).
One API request per page. Voice only, NO background music.
LESSON FIRST + COVERAGE CHECK: read the WHOLE lesson before writing. Make a coverage table: every
lesson section -> which page + voice line covers it, or "left out" + why (time / too detailed / doses).
Show the owner this table with the script BEFORE recording. After recording, check the Whisper
transcript against the table so nothing planned was dropped.
OPENING (owner 2026-12-05): NEVER start a video (or a page) with a filler like "Okay, so...", "So...",
"Right...", "Hi everyone", "Today we'll learn". The first line is a HOOK: a scene in the present tense
("Crushing chest pain at rest, and the GTN does nothing."), a surprising fact ("Up to half of these
patients have no blocked artery at all.") or a question the student wants answered. Still casual.
CASUAL FLOWING VOICE (owner 2026-12-05): the voice is NOT short choppy lines. It teaches casually,
like a friend explaining, in long joined-up sentences with linkers: so, because, which means, such as,
like, that's why, okay, right?, yep. Never telegraph ("Hot joint. Swollen. Painful."). A script line
can hold 2-3 sentences (one thought). The SCREEN keeps the short clue words (as in septic arthritis);
the clue appears when the voice says it (time it with K(page, word), not line starts). PAUSES (owner
2026-12-05): a tiny pause after EVERY script line (= each point on screen), about a second after
each question, and 1.3 s between pages; never pauses inside a line.
SHORT ON SCREEN, FULL IN THE VOICE: the heading/notes are short ("Daily weights"); the voice says
clearly what it is, how to do it and what to act on (weigh every morning; more than 2 kg gain in
3 days = fluid building up, tell your doctor).
EVERY POINT GETS ITS REASON: if a point has a "why", say it. The lesson usually gives it in
brackets ("salt/fluid moderation (prevents volume overload)", "daily weights (sign of fluid
retention)") - use those reasons, never invent new ones.
TEACH LIKE A CONVERSATION (style to keep in mind): the voice talks WITH the student, like a teacher
in class. Lead into each page with the question a student would ask ("So how do we treat this?",
"How do we confirm it?", "Why does it get worse?"), pause, then answer and EXPLAIN why, linking back
to earlier pages ("remember the body fighting back? these drugs block exactly that"). Not a list read
out; every item gets a short "because".
PAUSES (made by the TTS itself, NO breath sounds): owner found stitched per-sentence clips choppy.
make_voice_api.py sends ONE request per page (the page's lines). It ends every line but the last with
' ...' and the vibe pauses there (tiny pause per line) and about 1 s after questions. Our code only
joins pages (1.3 s gap, the camera pans inside it). --legacy = old vibe, no line pauses (old videos). Check every word is there with Whisper; re-record a page if anything is dropped.
DRUGS: for every drug group the lesson names, say at least one example drug from the lesson
(names/classes only, no doses), e.g. "beta-blocker, like bisoprolol".
OUTRO (same for every video): never "Learn it on xyndrome". The last line is the shared clip
public/outro-voice-<voice>.wav (same voice as the video: -marin or -cedar; "Thanks for watching!
Keep learning on Xyndrome." Never say ".lk"), appended by the build, and the
end card shows "Keep learning on" + the xyndrome logo (orb morph).
LESSON ORDER: follow the lesson's own card order (section 1, 2, 3...) and cover most of the lesson.
LOOK: heart-failure clean background (#FAFAFC + soft glows). NO cards, boxes or panels.
Headings Plus Jakarta Sans bold; notes/labels handwriting (Shantell Sans).
Words rise in one by one, timed to the voice. Arrows are HAND-DRAWN (curved, uneven head). The marker NEVER writes text, only circles,
underlines, arrows, ticks, crosses, highlighter sweeps.
Pictures: approved PNGs from ~/Desktop/medical/ai-illustrations/render, floating, no frame/tape.
CONNECT EVERY FACT: never show numbers, values or a classification on their own. Each one gets
three beats, said and shown: WHAT it is (e.g. EF = % of blood the left ventricle pumps out each
beat) -> the VALUES -> WHY it matters for this disease (e.g. reduced EF = systolic failure, the
heart can't squeeze, and this is the type the four pillars are proven for; preserved EF = diastolic
dysfunction, so HF can exist with a normal EF). Later pages that use it point back
("remember: reduced EF").
CLASSIFICATIONS (a guide to keep in mind, not a fixed template): a nice way in is the purpose,
"How do we classify <disease>? By <measure>.", then the measure, each class (value, name, meaning)
and why the split matters. Adapt or skip it when the topic flows better another way.
HEADINGS: every page heading names its topic so a student knows what the page is about at a glance
(Clinical features, Left vs right heart failure, Investigations, Treatment: the four pillars).
The voice may use a softer link ("Now, the patient", "To confirm it") but the heading on screen
never does; a short handwriting line under the heading can carry the link.
PAGE LAYOUT (MIXED, owner 2026-12-05 evening): the problem was the LEFT side crowded and the RIGHT
side empty. So BALANCE every page: spread content across the whole width, use the right side and
top-right too (picture, small diagram, mnemonic box, key-number chip, or move a column/flow there).
ALWAYS MIX the designs: no two pages in a row with the same layout. Rotate between e.g. heading
top-left + list left/picture right; centred heading + two balanced columns; centred heading + big
centred diagram/number; picture left + text right; flow across the full width. ~80 px margins,
nothing touching the edges, not crowded. Column headers centred in their own half, below the page
heading. Check contact sheets for crowded-left/empty-right AND overlaps.
HEADINGS (owner 2026-12-05 evening): NO underline (no `under=` on page headings). Give the heading
a COLOUR instead (`c=` on the heading Txt, from C: BL, RD, GR, OR, PU, PK, CY), and do NOT use that
colour for anything else on the same page, so the heading stands apart. Change the colour from page
to page. Heading alone at the top (y 60), top-left or centred to suit the page's layout.
DRAWINGS + CONNECTIONS (owner 2026-12-05 evening): connect ideas with hand-drawn arrows, flows and
links like a MIND MAP (cause → effect → sign, a centre topic with branches, links back to earlier
points). Draw whatever helps: simple mechanism sketches (e.g. blood flow through a valve, a re-entry
circuit), small charts (a rising/falling curve, a bar comparison, a timeline), boxes and brackets.
They must look HAND-DRAWN by a student with a marker: wobbly lines (arrow(), ell(), box() and Draw
in Board.tsx), uneven heads, handwriting labels. NOT AI-generated-looking art, no perfect geometric
or clean vector diagrams. Keep each sketch simple (a few strokes), drawn stroke by stroke in time
with the voice. Floating pictures are still fine alongside.
CENTRE → ASIDE OPENER (owner 2026-12-05, ONLY where needed, never on every page): on a page with a
strong opener, that thing first sits alone in the page centre, bigger, while the voice asks the page
question; when the answer starts it glides (~1 s) to its normal left-aligned place and the page
builds around it. Use it for: the opening scene picture (page 1: picture centre → right), a key
number the page is about (">70%": centre → left, explanation beside it), or a page whose spoken
question is the hook (heading centre → top left). Plain list/compare pages open normally. Aim for
about 3-4 pages per video. Part: Glide + textW in Board.tsx (example in its comment).
TRANSITIONS: one big canvas of 1920×1080 pages; the camera pans page to page (no cuts/fades).
REVISION: at the end zoom out to the full notes; circle the 3 key points in orange with chips.
END CARD: "Keep learning on" on top, then the ORB MORPH from the promo film: a gradient orb pops in,
shrinks and spins into the square dot of "xyndrome." as the letters rise, landing when the voice says
"Xyndrome". No website text. Use <EndCard t o f u/> from Board.tsx (f = "Keep", u = "Xyndrome").
BUILD: Remotion promo2 project, parts from src/Board.tsx; render in 1800-frame chunks
(--muted --concurrency=2, retry), join + add wav with ffmpeg. ONE render at a time on this Mac: after the owner's OK and a
checked build, add a line to promo2/queue.txt and run ./render_queue.sh (renders queued videos back to back). Ask the owner whenever unsure.
```

### Rule change log

| Date | Change (owner's words in short) |
|---|---|
| 2026-12-05 | Centre → aside opener, ONLY on pages that need it (opening picture, key number, question-hook heading; ~3-4 per video): starts alone in the centre, glides to its normal place when the answer starts. Pages otherwise stay left-aligned. Shared part `Glide` + `textW` in Board.tsx. Mockup: chat (center_then_aside_video_mockup). |
| 2026-12-05 | Centre-aligned layout tried (4 mockups) and then UNDONE by the owner: pages stay left-aligned (heading top left). |
| 2026-12-05 | Every script opened with "Okay, so picture...": boring. Never open with fillers (Okay / So / Right / Hi / Today we'll...); the first line is a hook (present-tense scene, surprising fact, or a question). Angina + DCM already made with "Okay, so"; ACS + HF scripts fixed before recording. |
| 2026-12-05 | Videos ran on without gaps (angina: 0.5 s page gaps, longest pause 0.96 s, the voice started the next page before the camera arrived). Owner chose from `voice-tests/pauses/pause-test.m4a`: **1.3 s page gaps + new vibe** (about 1 s stop after questions) **+ a tiny pause after every line on screen** ('...' added by make_voice_api.py, vibe pauses there). Still one request per page, still 1x. `--legacy` rebuilds old voices. Test: `voice-tests/pauses/newrule.m4a`. |
| 2026-12-05 | Drawings + connections: mind-map style hand-drawn arrows/flows/links, plus simple hand-drawn mechanism sketches and small charts (wobbly marker strokes, not AI-gen or clean vector). From #8 on. |
| 2026-12-05 | Mixed + balanced page layout (owner: left side crowded, right empty): spread across full width, always vary layout page to page; headings without underline, in a colour not used elsewhere on that page, changing per page; top-left or centred to suit. From #8 on. |
| 2026-12-05 | Cardiology #8 onward: no plan approval; each session plans, records, builds, checks and queues by itself; lessons one at a time. Owner reviews finished videos. |
| 2026-12-05 | Render speed-up (owner OK after test): `src/Overview.tsx` `sp()` uses `springExact()` (`src/springExact.ts`), an exact cached copy of remotion `spring()` (which re-simulated from frame 0 every frame and kept every step in RAM). 27,300 values bit-identical, stills AE 0, same file MD5; 120 zoom-out frames 630 s → 12 s; whole ACS ~5.5 h → ~35–40 min. Queue default concurrency 2 → 4 (fastest, identical). Report: `speedtest/REPORT.md`. |
| 2026-12-05 | Page culling (owner OK after test): `Stage` shares the camera view (+400 px margin) and `At` skips pages fully outside it. Tested on SA2: 8 stills (holds, pans, vertical move, revision zoom-out, end card) + a 120-frame pan chunk, all 0-pixel difference; that chunk 12 s → 8 s. Off switch: `--props '{"nocull":true}'`. `At` is only for page origins (1920×1080 box). |
| 2026-12-05 | Render queue (owner OK): `promo2/render_queue.sh` + `queue.txt` (`<CompositionId> <public/voice.wav> <output.mp4>`). Renders approved videos one at a time, back to back, fresh bundle each, resumes from kept chunks; lines become `done`/`failed`. Sessions add their line instead of rendering themselves. |
| 2026-12-05 | Voice ALWAYS at 1x, never sped up. If the video goes over 5 minutes, that is fine. (Septic arthritis v2 was sped 1.07x before this rule.) |
| 2026-12-05 | Faster renders (owner: "do 1 2 3"): fonts embedded in the bundle (no more fonts timeouts), concurrency 2, 1,800-frame chunks. GPU (`--gl=angle`) tested: no gain, not used. |
| 2026-12-05 | Ending must not say only "videos" (xyndrome has more): voice "Thanks for watching! Keep learning on Xyndrome.", screen "Keep learning on" + logo. The logo comes in with the orb morph from the promo film (orb → spins into the logo dot). |
| 2026-12-05 | End card back to the earlier layout: "For more videos, visit" on top, xyndrome wordmark below; remove the xyndrome.lk text. Logo lands when the voice says "Xyndrome". Outro clips re-cut with 0.3 s lead. |
| 2026-12-05 | End card text in ONE row "For more videos, visit xyndrome.lk". Outro voice now says "Thanks for watching! For more videos, visit Xyndrome." (no ".lk" spoken). Clips re-recorded (marin, cedar). |
| 2026-12-05 | End card: xyndrome logo comes FIRST, then "For more videos, visit xyndrome.lk" (mockup B of 3). xyndrome.lk in the same font/style as the line (not blue), underlined in the xyndrome gradient. Shared `EndCard` in Board.tsx; outro clips re-recorded with 1.4 s lead. |
| 2026-12-05 | Arrows must be hand-drawn (curved, slight wobble, uneven head), not ruler-straight. `arrow()` in Board.tsx now draws them; `arrowClean` = old. |
| 2026-12-05 | Vibe: owner picked **Senior friend** (older med student helping you revise; chill, casual, flowing) for marin and cedar. Replaces podcast. Outro clips re-recorded in it. |
| 2026-12-05 | Voice was short, choppy lines that stop every 2-3 phrases: the voice must teach casually and flow (even more casual than "podcast"), long sentences joined with so / because / such as / that's why; the screen keeps the short clue words exactly like septic arthritis. Pauses only at idea changes and after questions. Length max 5 min. Vibe chosen from 5 casual marin samples (`voice-tests/casual/`). |
| 2026-12-05 | Voice: after 17 tests the owner chose **marin podcast** and **cedar podcast**. Default = marin, cedar = the other voice; both use the podcast vibe (friendly, curious host, relaxed, a little playful). Outro re-recorded in each voice (`outro-voice-marin.wav`, `-cedar.wav`). Coral/energetic teacher retired. |
| 2026-12-05 | Horizontal only, no vertical. |
| 2026-12-05 | No cards. Mix HF clean design + whiteboard fonts. Marker only for circling/underlining. Connected transitions. Revision = full notes with summary circles. |
| 2026-12-05 | Remove background music; teaching voice very active and energetic. |
| 2026-12-05 | Add pauses and breathing to the voice (same recording). |
| 2026-12-05 | Breath sound looked artificial: removed. Keep the pauses. |
| 2026-12-05 | Plan the pauses when making each new voiceover (script + TTS prompt), then check and pad them. |
| 2026-12-05 | EF page told the values but not how they connect to HF: every number/classification must say what it is, the values, and why it matters for the disease. Video not re-made. |
| 2026-12-05 | EF is the basis of the HF classification: a good way in is "How do we classify heart failure? By the ejection fraction", then EF, each class, why it matters. Owner: a guide to keep in mind, not a hard rule. Video not re-made. |
| 2026-12-05 | Pillars page should start "So how do we treat this?" and explain each drug like a teacher in conversation: question → pause → answer → why, linking back to earlier pages. Style to keep in mind. Video not re-made. |
| 2026-12-05 | Length: max 4 minutes for now (conversational teaching takes longer than 2:40). |
| 2026-12-05 | Always read the whole lesson and check the voiceover covers it (coverage table, owner sees it before recording). Screen = short heading; voice explains clearly (e.g. what "teach daily weights" means). Every point that has a reason gets it. |
| 2026-12-05 | Add mnemonics / memory hooks for remembering the disease (lesson's own, or short hooks that match the lesson facts) and reuse them in the revision. |
| 2026-12-05 | Our stitched pauses sound broken: let the TTS make pauses itself (one request per page). At least one drug from the lesson for each drug group. Ending = shared "For more videos, visit xyndrome.lk" clip for all videos (not "Learn it on xyndrome"). Follow the lesson's card order and cover most of it. |
| 2026-12-05 | Voice moves from openai.fm to the OpenAI API (gpt-4o-mini-tts, pinned 2025-12-15): one request per sentence, exact pauses (1.0 s / 1.4 s question / 2.0 s page), make_voice_api.py. |
| 2026-12-05 | "Now, the patient" means nothing to a student: page headings must name the topic (e.g. Left vs right heart failure, Investigations). Voice can keep the link phrase. Video not re-made. |
| 2026-12-05 | "Now, the patient" page was crowded: every page must look like Ejection fraction / three symptoms / causes. |

---

## 1. Videos made so far

| Video | LMS lesson | Length | Voice | File (in `~/Desktop/xyndrome-promo-renders/`) |
|---|---|---|---|---|
| Heart failure in two minutes | id 52 *Heart failure* | 2:40 | Coral, calm, with teacher pauses (no breaths) | `xyndrome-lesson-heart-failure-16x9-1080p60.mp4` |
| Iron deficiency anaemia | id 320 *Iron deficiency anaemia (IDA)* | 2:00 | Nova, energetic | `xyndrome-lesson-iron-deficiency-anaemia-16x9-1080p60.mp4` |
| Septic arthritis | id 1078 *Septic arthritis* (Rheumatology) | 3:59 | Coral via OpenAI API (one request per page), memory hooks, new outro | `xyndrome-lesson-septic-arthritis-16x9-1080p60.mp4` |
| Septic arthritis v2 (remake) | id 1078 | 4:56 | Marin, senior-friend vibe, casual flowing script, sped 1.07x (made before the 1x rule); hand-drawn arrows; logo-first end card; near-full lesson coverage (`lesson-sa2/coverage.md`) | `xyndrome-lesson-septic-arthritis-v2-16x9-1080p60.mp4` |
| Stable angina & chronic coronary syndrome | id 975 (Cardiology #1) | 5:35 | Marin, senior friend, 1x; 14 pages, hooks count to three / thick cap stays put / block + block = heart block / ABCDS; new outro + orb end card (`lesson-angina/coverage.md`) | `xyndrome-lesson-stable-angina-16x9-1080p60.mp4` |

Earlier drafts, kept for comparison, are in `older/`: heart failure in the **card** design and iron deficiency in the **pen-writing whiteboard** design. Both were replaced by the mixed style below.

---

## 1b. Cardiology series (owner 2026-12-05)

One video per lesson, Medicine course, topic 15 *Cardiology*, in the LMS order below (subtopic order, then lesson order). Each video: casual script + coverage table in `lesson-<slug>/`, then record/build/check and add to the render queue. **From #8 on (owner 2026-12-05): NO plan approval** — each session goes straight to the end and the owner asks for fixes after watching. One lesson at a time, one session per lesson. Mark each row when done.

| # | Lesson id | Lesson | Status |
|---|---|---|---|
| 1 | 975 | Stable angina & chronic coronary syndrome | **done** 2026-12-05: 5:35, marin 1x, `xyndrome-lesson-stable-angina-16x9-1080p60.mp4` (`src/Angina.tsx`, `lesson-angina/`) |
| 2 | 260 | Acute coronary syndrome (ACS) | voice 11:31 (new pauses), scene `src/ACS.tsx` built + checked; **done** 2026-12-05, `xyndrome-lesson-acs-16x9-1080p60.mp4` (11:31) |
| 3 | 52 | Heart failure (remake in the new style) | voice 8:13 (new pauses), scene `src/HF4.tsx` (Hf4Wide) built + checked; **done** 2026-12-05, `xyndrome-lesson-heart-failure-v2-16x9-1080p60.mp4` (8:13, rendered in 25 min) |
| 4 | 976 | Dilated cardiomyopathy (DCM) | **done** 2026-12-05: 5:11, marin 1x, `xyndrome-lesson-dcm-16x9-1080p60.mp4` (`src/DCM.tsx`, `lesson-dcm/`); first queue render, 59 min; old pauses + "Okay, so" opener, left-aligned |
| 5 | 977 | Hypertrophic cardiomyopathy (HCM) | voice 7:11 (new pauses), scene `src/HCM.tsx` (HcmWide) built + checked; **done** 2026-12-05, `xyndrome-lesson-hcm-16x9-1080p60.mp4` (7:11, rendered in 21 min) |
| 6 | 978 | Myocarditis | voice 6:10 (new pauses), scene MyoWide built + checked; **done** 2026-12-05, `xyndrome-lesson-myocarditis-16x9-1080p60.mp4` (6:10, rendered in 28 min) |
| 7 | 1521 | Restrictive cardiomyopathy (RCM) | voice 5:49 (new pauses, keeps "like bortezomib"), scene `src/RCM.tsx` (RcmWide) built + checked; **done** 2026-12-05, `xyndrome-lesson-rcm-16x9-1080p60.mp4` (5:49, rendered in 17 min) |
| 8 | 266 | Atrial fibrillation (AF) | voice 10:13 (new pauses, 18 pages, no plan approval), scene `src/AF.tsx` (AfWide, 5x4 canvas) rebuilt to the mixed/balanced layout + coloured headings + hand-drawn sketches, checked; **done** 2026-12-05 23:49, `xyndrome-lesson-af-16x9-1080p60.mp4` (10:13, rendered in ~33 min) (`lesson-af/`) |
| 9 | 979 | Atrial flutter | voice 5:32 (new pauses, 13 pages, no plan approval), scene `src/Flutter.tsx` (FlutterWide, 4x3 canvas + end card below) in the mixed/balanced layout, coloured headings, hand-drawn sketches (circuit with a lapping wave, 2:1 block, saw-tooth + adenosine unmasking, ablation line), checked; **done** 2026-12-06 00:05 (5:32) → `xyndrome-lesson-atrial-flutter-16x9-1080p60.mp4` (`lesson-flutter/`) |
| 10 | 980 | Supraventricular tachycardia (SVT) | voice 6:17 (new pauses, 13 pages, no plan approval), scene `src/SVT.tsx` (SvtWide, 4x3 canvas + end card below) in the mixed/balanced layout, coloured headings, hand-drawn sketches (AVNRT/AVRT circuits, re-entry loop with an ectopic beat lapping and stopping at the blocked AV node, sudden on/off rate chart, broad complexes, normal vs WPW delta-wave beat, 95% bar), checked; **done** 2026-12-06 00:22 (6:17) → `xyndrome-lesson-svt-16x9-1080p60.mp4` (`lesson-svt/`) |
| 11 | 981 | Ventricular tachycardia (VT) | voice 6:47 (new pauses, 13 pages, no plan approval; p10 re-recorded), scene `src/VT.tsx` (VtWide, 4x3 canvas + end card below) in the mixed/balanced layout, coloured headings, hand-drawn sketches (3-beat run, monomorphic run, scar re-entry loop inside a ventricle, cannon-wave JVP, torsades twisting run, electrical-storm bursts, VT strip with capture/fusion beats + dissociated P waves, peaked T / pacing-spike minis, management decision tree, ICD), checked; **done** 2026-12-06 00:37 (6:47) → `xyndrome-lesson-vt-16x9-1080p60.mp4` (`lesson-vt/`) |
| 12 | 982 | Bradycardia & heart block | voice 7:27 (new pauses, 13 pages, no plan approval; transcript checked with base.en + small.en, nothing dropped), scene `src/Brady.tsx` (BradyWide, 4x3 canvas + end card below) in the mixed/balanced layout, coloured headings, hand-drawn sketches (first-degree long-PR strip, Wenckebach strip with growing PR brackets + dropped beat, Mobitz II strip, complete block with P waves marching through broad escape beats, conduction path SA → AV node with a block cross, junctional vs ventricular escape strips, cannon-wave JVP, pale → flushed faces, > 3 s pause strip, PPM can + lead), checked; **done** 2026-12-06 00:57 (7:27) → `xyndrome-lesson-bradycardia-heart-block-16x9-1080p60.mp4` (`lesson-brady/`) |
| 13 | 261 | Valvular heart disease: examination & murmurs | voice 7:51 (new pauses, 12 pages, no plan approval; p1/p2/p3/p9 re-recorded for a dropped page tail, tiny repeats and a garbled "Valsalva"; transcript checked with small.en + base.en), scene `src/ValveExam.tsx` (ValveExamWide, 4x3 canvas, end card in the last cell) in the mixed/balanced layout, coloured headings, hand-drawn sketches (S1 whoosh S2 opener, murmur shapes as hatch lines on S1–S2 timelines: AS diamond, MR flat pansystolic, AR early-diastolic fade, MS opening snap + rumble + loud S1; chest outlines with right 2nd ICS → carotids, left sternal edge, apex → axilla; handgrip mind map + HOCM vs AS grid; Levine grade bars with the thrill circled; innocent murmur timeline; six mini pulse waves; S2 split ticks breathing in/out; JVP waveform a/x/v/y), sets up the AS/AR/MS/MR videos; checked; **done** 2026-12-06 01:23 (7:50) → `xyndrome-lesson-valve-exam-murmurs-16x9-1080p60.mp4` (`lesson-valve-exam/`) |
| 14 | 983 | Aortic stenosis (AS) | voice 7:51 (new pauses, 15 pages, no plan approval; p9 re-recorded: the TTS read the line pauses out loud as "dot dot dot"; transcript checked with small.en + base.en), scene `src/AorticStenosis.tsx` (AorticStenosisWide, 4x4 canvas, end card in cell (1,3)) in the mixed/balanced layout, coloured headings, hand-drawn sketches (tight valve over the LV with a jet, thick-walled LV, cusp circles 3 vs 2 + calcium lumps, age timeline of causes, supravalvular waist, Williams mind map, collapsing/bisferiens/slow-rising pulse waves, diamond murmur, chest with aortic area → both carotids + heaving apex, reversed S2 split, loudness-falls-as-LV-fails chart, survival curve, red flags, valve-replacement decision tree, nitrate → ↓preload → syncope flow, complications mind map); hooks SAD · one, forty, four · soft can still be severe; links back to #13 and the angina video (GTN); checked; queued 2026-12-06 → `xyndrome-lesson-aortic-stenosis-16x9-1080p60.mp4` (`lesson-aortic-stenosis/`) |
| 15 | 984 | Aortic regurgitation (AR) | |
| 16 | 985 | Mitral stenosis (MS) | |
| 17 | 986 | Mitral regurgitation (MR) | |
| 18 | 264 | Infective endocarditis (IE) | |
| 19 | 265 | Acute rheumatic fever & rheumatic heart disease | |
| 20 | 1522 | Mitral valve prolapse (MVP) | |
| 21 | 1523 | Tricuspid regurgitation & right-sided valve disease | |
| 22 | 263 | Acute pericarditis | |
| 23 | 987 | Cardiac tamponade | |
| 24 | 988 | Constrictive pericarditis | |
| 25 | 262 | Congenital heart disease in adults: overview | |
| 26 | 989 | Ventricular septal defect (VSD) | |
| 27 | 990 | Atrial septal defect (ASD) | |
| 28 | 991 | Patent ductus arteriosus (PDA) | |
| 29 | 992 | Coarctation of the aorta | |
| 30 | 993 | Tetralogy of Fallot (TOF) | |
| 31 | 994 | Eisenmenger syndrome | |
| 32 | 267 | Systemic hypertension | |
| 33 | 995 | Aortic dissection | |

## 2. The style (decided 2026-12-05)

The mixed style takes the clean look from the heart failure video and the notes feel from the whiteboard video.

| Part | Rule |
|---|---|
| Format | **Horizontal only**: 1920×1080, 60 fps. No vertical versions. |
| Length | As long as the teaching needs, aim for about **5 minutes**; going over is fine (owner 2026-12-05). **Voice always at 1x: never speed it up.** |
| Background | Heart failure clean background: `#FAFAFC` with soft blue/pink glows. No whiteboard frame. |
| Cards | **None.** No glass cards, boxes or panels around content. |
| Fonts | **Mix.** Headings use Plus Jakarta Sans (bold). Notes, labels and lists use the handwriting font (Shantell Sans). |
| Text animation | Words **rise in one by one, timed to the voice**. The pen never writes text. |
| Marker | Used **only** for circling, underlining, arrows, ticks, crosses and highlighter sweeps. |
| Arrows | **Hand-drawn**: slightly curved, a little wobble, uneven flicked head (`arrow()` in Board.tsx). Never ruler-straight with a perfect chevron (old one kept as `arrowClean` for older videos). |
| Pictures | From `~/Desktop/medical/ai-illustrations/render/` (approved only). They **float freely** with a soft shadow and gentle bob, with no frame or tape. |
| Transitions | **Connected.** All notes sit on one big canvas (a grid of 1920×1080 "pages"). The camera pans to the next page; it never cuts or fades between scenes. Faint lines separate the pages. |
| Revision | At the end the camera **zooms out to show the full notes**. The key points are circled in orange, with an orange label chip on each. |
| End card | "Keep learning on" on top, then the xyndrome wordmark below it with the **orb morph** (gradient orb pops in, shrinks and spins into the logo dot while the letters rise), landing on the word "Xyndrome". **No website text.** Shared `EndCard` in Board.tsx. Voice: "Thanks for watching! Keep learning on Xyndrome." (xyndrome is more than videos; never say ".lk"), `public/outro-voice-marin.wav` or `-cedar.wav` matching the video, 0.3 s lead. |
| Drugs | At least **one example drug from the lesson for each drug group** (name only, no dose). |
| Lesson order | Follow the lesson's **card order** and cover most of the lesson. |
| Audio | **Voice only. No background music.** |
| Voice | OpenAI **marin** (default) or **cedar**, both with the **senior-friend vibe**: an older med student friend helping you revise, chill, casual and flowing. Chosen 2026-12-05 (voices from 17 tests in `voice-tests/`, vibe from 5 casual samples in `voice-tests/casual/`). |
| Pauses | **Made by the TTS itself**: one API request per page; the code adds ' ...' after every line, and the vibe makes a tiny pause there and about 1 s after questions (measured 0.5–1.2 s). Only the gap between pages (**1.3 s**, camera pans inside it) is ours. Stitching single sentences sounded broken. **No breath sounds.** |
| Connect every fact | No bare numbers or classifications. Say **what it is → the values → why it matters for this disease**, and point back to it later. |
| Conversation | The voice talks **with** the student: a question leads into each page ("So how do we treat this?"), a pause, then the answer **with the reason**, linking back to earlier pages. Never a list read out. |
| Lesson coverage | Read the **whole** lesson. A coverage table maps every lesson section to a page/voice line or "left out + why"; the owner sees it before recording; check the transcript against it after. |
| Voice flow | **Casual, flowing teaching**: long joined-up sentences with so / because / such as / that's why / right?; never short choppy lines. Sample: `voice-tests/casual/sample.txt`. |
| Screen vs voice | **Short on screen, full in the voice.** "Daily weights" on screen; the voice says what to do and when to act. |
| Reasons | Every point with a "why" gets it, taken from the lesson's own brackets. |
| Classifications | *Guide, not a hard rule:* a nice way in is **"How do we classify X? By Y."**, then Y, each class (value → name → meaning), and why the split matters. Adapt when another flow suits the topic. |
| Headings | Every page heading **names its topic** (e.g. *Left vs right heart failure*, *Investigations*), never a vague link phrase like "Now, the patient" or "To confirm it"; the voice may still say the link. |
| Page layout | MIXED + BALANCED (2026-12-05 evening): left was crowded, right empty — spread content across the full width, use right/top-right; ALWAYS vary the layout page to page (never two in a row the same). Headings: no underline, coloured (C.BL/RD/GR/OR/PU/PK/CY), that colour not used elsewhere on the page, colour changes per page; top-left or centred to suit. |

### Teaching rules

- Facts come **only from the LMS lesson** the video is about. Check medical accuracy before rendering.
- **No drug doses** on screen or in the script. Drug names and classes are fine.
- Never mention sources ("lecture", "as taught").
- One idea per page. The words on screen match what the voice says, as short notes rather than a transcript.
- Always give **memory hooks**: the lesson's mnemonic if it has one (e.g. BADD), otherwise short hooks that match the lesson facts (e.g. "tap before you zap"). Reuse them in the revision.
- The voice should sound like an older med-student friend helping you revise: casual, flowing, asking questions and pausing before the answers.

---

## 3. How a video is made

All code is in `~/Desktop/xyndrome-promo-renders/promo2/` (a Remotion 4 project).

1. **Script.** Pull the lesson: `mysql -uroot lms_db -e "SELECT note_data FROM lessons WHERE id=<id>"`. Write about 280 words in 3 parts, each under 999 characters, in `lesson-<slug>/script.txt`.
2. **Voice.** `python3 make_voice_api.py lesson-<slug>/script.txt public/lesson-<slug>.wav --voice marin --lead 0.3 --append public/outro-voice-marin.wav` (or `cedar` in both places)
   - Model `gpt-4o-mini-tts-2025-12-15` (pinned), one API request per page, so the TTS makes its own pauses.
   - Writes the wav (pages + shared outro) and `lesson-<slug>.timing.json` (start/end of every page, plus the outro).
   - Each page is cached; edit one page and re-run, and only that page is re-recorded.
   - API key: `~/.config/xyndrome/openai.env` (`OPENAI_API_KEY=...`). Never put it in a repo or in this file.
   - Vibe: the default inside the script (senior friend, casual and flowing); `--vibe file.txt` to change it.
   - **Voice speed: always 1x.** Never speed the wav up (owner 2026-12-05); a video over 5 minutes is fine. Run Whisper with `condition_on_previous_text=False` so it doesn't skip phrases.
3. **Word times.** Run faster-whisper on the wav (word timestamps → `lesson-<slug>/words.json`), then `python3 align_lines.py <script> <words.json> <timing.json> src/<x>Timing.ts <X>` gives every script line its start time (`L(page, line)` in the scene) plus a `K(page, "word")` lookup. Before that, faster-whisper (base.en, word timestamps) to produce `lesson-<slug>/words.json`. Whisper mishears names like "Xyndrome" and "koilonychia"; those are recognition errors, not voice errors.
4. **Audio.** Done by step 2 (openai.fm-era videos joined parts by hand: `make_ida_audio.py`).
4b. **Pauses (old openai.fm recordings only).** `make_hf_breath.py` lists each sentence end (old time, `S` = new page) and adds silence plus breaths, then writes `src/hfWarp.ts`. In the video file, keep every time on the **original** clock and wrap the parts (`Txt`, `Draw`, `Pic`, `Chip`, `tween`, camera keys) with `W()`. Each scene then moves with the pauses on its own (see `HF3.tsx`).
5. **Scenes.** Write a new `src/<Topic>.tsx` using the parts in `src/Board.tsx` and register it in `src/Root.tsx`. Board.tsx provides:
   - `Stage` + `Cam` keys: the canvas and camera, `[time, x, y, scale]`.
   - `Txt`: word-by-word text; `head` = heading font; `hl` = highlighter; `under` = marker underline.
   - `Draw` with `ell` / `arrow` (hand-drawn) / `tick` / `cross` / `box`: marker strokes.
   - `Pic`: floating picture.
   - `Cell`: red blood cell.
   - `Chip`: revision label.
6. **Check.** Render stills (`node stills.mjs <bundle> <outdir> <Comp> <seconds…>`) and contact sheets (`sheet.py`). Look for overlaps, clipped text and wrong timing.
7. **Render in chunks** (speed fixes, tested 2026-12-05 on a 120-frame chunk: concurrency 1 = 52 s, 2 = 36 s, 3 = 34 s, 2 + `--gl=angle` = 39 s):
   - **Fonts are inside the bundle** (`src/fontData.ts`, base64 of `public/*.ttf`, loaded in `Overview.tsx`), and the wait for them is `useFonts()` called inside `Stage`, never a `delayRender` at the top of a file (that hung whole chunks: the same chunk failed 10× even with embedded fonts). Every new scene must use `Stage` (or call `useFonts()`). If a font file changes, regenerate fontData.ts.
   - Bundle once (`npx remotion bundle src/index.ts --out-dir=<dir>`), then render **1,800-frame chunks** with `--muted --codec=h264 --crf=16 --concurrency=2 --timeout=240000`, retrying a failed chunk. Concurrency 3 gives no gain; `--gl=angle` gives no gain.
   - **One render at a time** on this 8 GB Mac; close heavy apps (browsers, Xcode, simulator) if swap is high.
   - **Page culling** is on in `Stage`/`At`: only pages near the camera are drawn (identical frames, faster). Keep using `At` only for whole pages; content may spill up to 400 px past its page.
   - **Long lines:** `arrow()` sags ~80 px on lines longer than ~1000 px; for long axes/timelines use a straight wobbly line (see `hline()` in `src/AF.tsx`).
   - **Springs:** in overview/zoom scenes use `springExact()` from `src/springExact.ts`, never remotion `spring()` directly (it re-simulates every frame and made zoom-outs take hours).
   - **Use the queue** instead of rendering by hand: add `<CompositionId> <public/voice.wav> <output.mp4>` to `promo2/queue.txt`, run `./render_queue.sh` (does the bundle, chunks at concurrency 4, retries, join + AAC 256k audio; one at a time; a second start just exits). Output goes to `~/Desktop/xyndrome-promo-renders/`.
   - Keep `<Audio>` out of the scene code.
   - Join the chunks with ffmpeg concat and add the wav.

### Voice vibe (senior friend; default inside make_voice_api.py, voices marin or cedar)

```
Voice: An older medical student friend helping you revise the night before. Chill, casual, supportive.
Tone: Very informal and relatable, like 'trust me, this one always comes up'. Little laughs and reactions are fine.
Delivery: Laid-back, conversational pace, words run together naturally the way people really talk.
Flow: Speak in smooth, joined-up sentences like natural speech, never choppy. Each new line is a new point on screen: where you see '...', take a small pause before going on. Whenever you ask a question, stop for about a second afterwards, as if letting the listener think before you answer.
Pronunciation: British medical English (anaemia, oedema, haem, coeliac). Xyndrome is said 'SIN-drome'.
```
Older videos (heart failure, IDA, septic arthritis) used coral or nova with the energetic-teacher vibe.

---

## 4. Files

| File | What |
|---|---|
| `promo2/src/Board.tsx` | Shared style parts (one place to change the look) |
| `promo2/src/SA2.tsx` | **Latest example to copy**: septic arthritis v2 (casual marin voice, `K()` word timings, hand-drawn arrows, shared `EndCard`) |
| `promo2/src/SA.tsx` | Septic arthritis v1: septic arthritis (API voice, line times from `align_lines.py`, `K()` word lookup, 4×3 canvas, new end card) |
| `promo2/align_lines.py` | Script lines → start times (matches script to Whisper words) → `src/<x>Timing.ts` |
| `promo2/public/outro-voice-marin.wav`, `-cedar.wav` | Shared outro "Thanks for watching! Keep learning on Xyndrome." in each voice, 0.3 s lead (append the one matching the video with `--append`); `-coral.wav` = old voice |
| `voice-tests/` | The 17 voice/vibe tests (2026-12-05) and `ALL-voices.m4a` |
| `lesson-<slug>/coverage.md` | Coverage table (lesson card → page, or left out + why) |
| `promo2/src/HF3.tsx` (paused voice), `promo2/src/IDA2.tsx` | Earlier lesson videos (`HF2.tsx` = heart failure before pauses) |
| `promo2/src/Lesson.tsx`, `promo2/src/IDA.tsx` | Older card and whiteboard versions (kept for reference) |
| `promo2/make_voice_api.py` | **Voices:** OpenAI API, marin/cedar senior-friend vibe, one request per page (TTS-made pauses), timing.json |
| `promo2/make_lesson_voice_only.py`, `promo2/make_hf_breath.py`, `promo2/make_ida_audio.py` | Build the voice tracks (`make_hf_breath.py` adds pauses + breaths) |
| `lesson-hf/`, `lesson-ida/` | Scripts, voice parts, word timings |

## 4b. Why this style works (teaching research)

These rules match Richard Mayer's multimedia learning principles, the best-known evidence on teaching with video:

| Principle | What it says | Our rule |
|---|---|---|
| Personalisation | People learn better from a conversational "you/we" voice than a formal one | Teach like a conversation |
| Signalling | Cues that show the structure help (questions, headings, highlights) | Question → pause → answer; marker circles |
| Segmenting | Learner-paced chunks beat one long stream | One idea per page; planned pauses |
| Redundancy | Don't put the full narration on screen as text | Short on screen, full in the voice |
| Coherence | Cut extra decoration and music | No cards, no BGM |
| Pre-training | Teach key terms before using them | Define EF before the classes |
| Spatial / temporal contiguity | Words appear next to, and at the same time as, what they describe | Words rise as spoken, labels beside pictures |

Engagement studies of online lectures (edX, 2014) also found that short videos hold attention best, which supports the 4-minute cap.

## 5. Ideas not yet built

- Add the same pauses and breaths to iron deficiency (wait until the heart failure version is approved).

- More topics: beta-thalassaemia, sickle cell disease, approach to anaemia.
- A "pause and think" question with a countdown (offered, not chosen yet).
