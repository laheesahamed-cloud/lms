#!/usr/bin/env python3
"""Builds docs/ecg/lessons/*.json — the 14 ECG Learn lessons (phase 1 output).

Text and strip settings come from the source file
~/Desktop/data xyn/ecg/ECG_Study_Lab_Learn_and_Lab_Only.html, with the medical
fixes listed in docs/ecg/ECG_LEARN_PLAN.md §5 (marked "FIX Cn" below).

Each file = one row of ecg_learn_lessons:
  { schema, slug, position, title, short, icon, tone, content }
`content` holds only text and settings. The drawing (strips, calipers, sliders,
players) is app code; it reads these values.

Run:  python3 docs/ecg/build_lessons.py
"""
import json, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lessons")
SCHEMA = 1

# ---------------------------------------------------------------- shared text
LIMB_ROLES = {  # FIX C2, C3, C4
    "RA": "Negative pole for leads I and II; positive pole for aVR.",
    "LA": "Positive pole for leads I and aVL; negative pole for lead III.",
    "RL": "Ground electrode; helps reduce electrical noise.",
    "LL": "Positive pole for leads II, III and aVF; important for the inferior leads.",
}
CHEST_PLACEMENT = [
    ["V1", "4th intercostal space at the right sternal border"],
    ["V2", "4th intercostal space at the left sternal border"],
    ["V3", "Midway between V2 and V4"],
    ["V4", "5th intercostal space at the left midclavicular line"],
    ["V5", "Same horizontal level as V4 at the left anterior axillary line"],
    ["V6", "Same horizontal level as V4 at the left midaxillary line"],
]
IMAGES = {
    # Image slots (uploaded in admin, served signed). Label x/y = % of image;
    # an empty list = the picture carries its own labels.
    "chest": {
        "slot": "chest",
        "alt": "Chest lead placement V1–V6, front and left side views",
        "labels": [],
        "aspect": 1.3333,
        "status": "redrawn 2026-11-25 (ChatGPT), checked: V1/V2 4th ICS at the sternal borders, V4 5th ICS MCL, V3 midway, V5 AAL / V6 MAL level with V4, IEC colours",
    },
    "limb": {
        "slot": "limb",
        "alt": "Teaching illustration of ECG limb electrode placement",
        "labels": [["RA", 29, 30], ["LA", 72, 30], ["RL", 39, 76], ["LL", 66, 76]],
        "aspect": 1.4545,
        "status": "checked OK (IEC colours, correct sides)",
    },
    "territories": {
        "slot": "territories",
        "alt": "ECG territories of the heart: anterior (LAD), lateral (LCx or diagonal), inferior (usually RCA)",
        "labels": [],
        "aspect": 1.3333,
        "status": "drawn 2026-11-25 (ChatGPT); replaces the app-drawn heart map in STEMI & Ischemia",
    },
}

lessons = []


def add(slug, title, short, icon, tone, content):
    lessons.append({"schema": SCHEMA, "slug": slug, "position": len(lessons) + 1,
                    "title": title, "short": short, "icon": icon, "tone": tone, "content": content})


# ------------------------------------------------------------------ 1 basics
add("basics", "ECG Basics", "ECG paper, 12 leads, and ECG paper movement", "grid", "blue", {
    "tabs": [["move", "Move ECG"], ["leads", "Lead placement"]],
    "move": {
        "panelTitle": "Moveable ECG basics",
        "defaults": {"bpm": 75, "gain": 1.0, "offset": 0, "zoom": 1.0, "speed": 25, "calipers": [0.34, 0.49]},
        "ranges": {"bpm": [40, 160, 1], "gain": [0.5, 1.8, 0.1], "offset": [-35, 35, 1], "zoom": [0.8, 1.8, 0.1]},
        "labels": {"bpm": "Heart rate", "gain": "Wave height / gain", "offset": "Move strip left/right",
                   "zoom": "Zoom strip", "interval": "Caliper interval", "rate": "Estimated rate",
                   "boxes": "Paper boxes", "hint": "drag strip"},
        "tip": {"title": "Move it:", "text": "drag the ECG strip, drag the blue calipers, play the cursor, and change rate, paper speed, zoom, and gain. This is for learning basics only."},
    },
    "leads": {
        "images": ["chest", "limb"],
        "info": {"title": "12-lead ECG placement:", "text": "a standard ECG uses 10 electrodes. Six chest electrodes create V1–V6. Four limb electrodes create the frontal-plane leads: I, II, III, aVR, aVL, and aVF."},
        "chestTable": {"head": ["Chest lead", "Exact placement", "View"], "rows": [
            CHEST_PLACEMENT[0] + ["Septal / right ventricular view"],
            CHEST_PLACEMENT[1] + ["Septal / anterior transition"],
            CHEST_PLACEMENT[2] + ["Anterior transition lead"],
            CHEST_PLACEMENT[3] + ["Anterior / apical view"],
            CHEST_PLACEMENT[4] + ["Lateral view"],
            CHEST_PLACEMENT[5] + ["Lateral view"],
        ]},
        "limbTable": {"head": ["Limb electrode", "Placement", "Role"], "rows": [
            ["RA", "Right arm / right wrist or proximal right limb", LIMB_ROLES["RA"]],
            ["LA", "Left arm / left wrist or proximal left limb", LIMB_ROLES["LA"]],
            ["RL", "Right leg / lower right limb", LIMB_ROLES["RL"]],
            ["LL", "Left leg / lower left limb", LIMB_ROLES["LL"]],
        ]},
        "tip": {"title": "Memory tip:", "text": "RA and LA sit on the arms, RL is the ground, and LL helps create the inferior-view leads. Keep V5 and V6 level with V4, not sloping downward."},
    },
    "overview": {"title": "Lead overview", "items": [
        ["6 limb leads", "I, II, III, aVR, aVL, aVF · frontal plane"],
        ["6 chest leads", "V1–V6 · horizontal plane"],
    ]},
    "aside": {
        "title": "How to read the strip",
        "points": [
            ["Time is horizontal", "At 25 mm/s, each small box equals 40 ms. At 50 mm/s, each small box equals 20 ms."],
            ["Voltage is vertical", "At a gain of 10 mm/mV, each small box equals 0.1 mV. The gain slider exaggerates or reduces the waveform for practice."],
            ["Calipers measure distance", "Drag the blue handles across one R–R interval to estimate rate."],
        ],
        "info": "Use **Move ECG** to learn paper movement and calipers. Use **Lead placement** here to learn both chest and limb electrode positions.",
        "reset": "Reset basics ECG",
    },
})

# ----------------------------------------------------------- 2 leadplacement
add("leadplacement", "Lead Placement", "Chest leads, limb electrodes, lead groups, and placement mistakes", "target", "teal", {
    "callout": "**Key idea:** the 12 leads are views of electrical activity, not 12 separate stickers. The limb electrodes create I, II, III, aVR, aVL, and aVF; the six chest electrodes create V1–V6.",
    "images": ["chest", "limb"],
    "chestTable": {"title": "Chest leads V1–V6: exact placement", "head": ["Lead", "Placement", "Why it matters"], "rows": [
        CHEST_PLACEMENT[0] + ["Septal / right ventricular view; common error is placing it too high."],
        CHEST_PLACEMENT[1] + ["Septal / anterior transition; pair it with V1 after counting ribs carefully."],
        CHEST_PLACEMENT[2] + ["Anterior transition lead; place after V4 so the midpoint is accurate."],
        CHEST_PLACEMENT[3] + ["Anterior/apical view; this is the anchor for V5 and V6 level."],
        CHEST_PLACEMENT[4] + ["Lateral view; do not let it drift downward along the ribs."],
        CHEST_PLACEMENT[5] + ["Lateral view; should be level with V4 and V5, not lower."],
    ]},
    "limbTable": {"title": "Limb electrodes: placement and role", "head": ["Electrode", "Placement", "Role"], "rows": [
        ["RA", "Right arm or right wrist / proximal right limb", LIMB_ROLES["RA"]],
        ["LA", "Left arm or left wrist / proximal left limb", LIMB_ROLES["LA"]],
        ["RL", "Right leg / lower right limb", LIMB_ROLES["RL"]],
        ["LL", "Left leg / lower left limb", LIMB_ROLES["LL"]],
    ]},
    "groupsTable": {"title": "Lead groups and what they view", "head": ["Region", "Leads", "Clinical meaning"], "rows": [
        ["Inferior", "II, III, aVF", "Looks at the inferior wall."],
        ["Lateral", "I, aVL, V5, V6", "Looks at the lateral left ventricle."],
        ["Septal", "V1, V2", "Looks across the septal/right ventricular region."],
        ["Anterior", "V3, V4", "Looks at the anterior wall."],
    ]},
    "mistakes": {"title": "Common placement mistakes", "items": [
        ["V1 and V2 placed too high", "This can mimic anterior T-wave inversion or poor R-wave progression."],
        ["V5 and V6 slide downward", "Keep them horizontal with V4 at the anterior and midaxillary lines."],
        ["Limb leads reversed", "Right-arm/left-arm reversal can invert lead I and confuse axis interpretation."],
        ["Poor skin contact", "Dry skin, hair, sweat, or loose stickers add artifact and baseline noise."],
    ]},
})

# ------------------------------------------------------------------- 3 waves
add("waves", "Wave Anatomy", "Tap P, QRS, T, and interval landmarks", "pulse", "red", {
    "panelTitle": "Tap a waveform feature",
    "diagram": {"speed": 50, "note": "50 mm/s · 10 mm/mV",
                "caption": "This diagram is drawn at 50 mm/s, so each small box here is 20 ms."},  # FIX C1
    "parts": [
        {"id": "p", "title": "P wave", "desc": "Atrial depolarization. Look for an organized wave before each QRS in sinus rhythm.",
         "pearl": "Typical P-wave duration is under 120 ms.",
         "ref": "<0.12 s · <3 small boxes at 25 mm/s (<6 at 50 mm/s)"},  # FIX C1
        {"id": "prseg", "title": "PR segment", "desc": "The flat baseline from the end of the P wave to the first deflection of the QRS complex.",
         "pearl": "The PR segment is part of the PR interval; it can help show the isoelectric baseline.",
         "ref": "No fixed duration · included in the PR interval"},
        {"id": "pr", "title": "PR interval", "desc": "Time from the beginning of atrial depolarization to the beginning of ventricular depolarization.",
         "pearl": "Normal PR interval in adults: 120–200 ms.",
         "ref": "0.12–0.20 s · 3–5 small boxes at 25 mm/s (6–10 at 50 mm/s)"},  # FIX C1
        {"id": "qrs", "title": "QRS complex", "desc": "Ventricular depolarization produces the rapid, sharp QRS complex.",
         "pearl": "Normal adult QRS duration is generally under 120 ms.",
         "ref": "<0.12 s · <3 small boxes at 25 mm/s (<6 at 50 mm/s)"},  # FIX C1
        {"id": "st", "title": "ST segment", "desc": "The near-flat segment from the end of the QRS complex (J point) to the start of the T wave.",
         "pearl": "Evaluate the ST segment against the isoelectric baseline, across contiguous leads.",
         "ref": "No fixed duration · assess ST level and shape"},
        {"id": "t", "title": "T wave", "desc": "Ventricular repolarization. Its morphology and direction vary across ECG leads.",
         "pearl": "Always interpret T waves in their lead and clinical context.",
         "ref": "No fixed duration · assess shape and direction"},
        {"id": "qt", "title": "QT interval", "desc": "Beginning of QRS through the end of the T wave, reflecting depolarization plus repolarization.",
         "pearl": "QT varies with heart rate; clinicians often assess a corrected QT (QTc).",
         "ref": "Raw QT varies with rate · use QTc; no fixed box cutoff"},
        {"id": "rr", "title": "R–R interval", "desc": "The time from the peak of one R wave to the peak of the next R wave.",
         "pearl": "Here the R peaks are 0.80 seconds apart, about 75 bpm for a regular rhythm.",
         "ref": "0.60–1.00 s at rest (60–100 bpm) · 15–25 small boxes at 25 mm/s (30–50 at 50 mm/s)"},  # FIX C1
    ],
    "refTitle": "Typical adult reference",
    "pearlTitle": "Clinical pearl",
    "beat": {
        "panelTitle": "Watch a complete beat", "chip": "Animated beat",
        "rhythms": [
            {"id": "normal", "button": "Normal", "label": "Normal sinus rhythm", "bpm": 75, "seconds": 4.8, "notice": "P → QRS → T", "desc": "Organized P-QRS-T sequence with a regular rate."},
            {"id": "brady", "button": "Brady", "label": "Sinus bradycardia", "bpm": 48, "seconds": 6, "notice": "P → QRS → T", "desc": "Same sinus morphology, but the R-R interval is longer."},
            {"id": "tachy", "button": "Tachy", "label": "Sinus tachycardia", "bpm": 125, "seconds": 3.6, "notice": "P → QRS → T", "desc": "Same sinus morphology, but the R-R interval is shorter."},
            {"id": "st", "button": "ST elevation", "danger": True, "label": "ST elevation concept", "bpm": 75, "seconds": 4.8, "notice": "ST elevation after QRS", "desc": "Sinus rhythm with an elevated ST segment after the QRS."},
            {"id": "af", "button": "AF", "label": "Atrial fibrillation", "bpm": 110, "seconds": 4.8, "notice": "Irregular R-R, no clear P", "desc": "Irregularly irregular R-R spacing without consistent sinus P waves."},
            {"id": "vt", "button": "VT", "danger": True, "label": "Ventricular tachycardia", "bpm": 165, "seconds": 3.2, "notice": "Wide-complex tachycardia", "desc": "Fast regular wide-complex rhythm without organized preceding P waves."},
            {"id": "vf", "button": "VF", "danger": True, "label": "Ventricular fibrillation", "bpm": 220, "seconds": 3.5, "notice": "Chaotic waveform", "desc": "Chaotic waveform without organized P-QRS-T complexes."},
        ],
        "summaryLabels": ["Selected rhythm", "What to notice", "Teaching point"],
        "note": {"title": "Educational simulation:", "text": "This strip is generated for visual learning. Use it to compare waveform shape, regularity, rate, and ST changes."},
    },
})

# -------------------------------------------------------------------- 4 rate
add("rate", "Heart Rate & Rhythm", "Calculate heart rate and compare regular and irregular rhythms", "ruler", "teal", {
    "calipers": {"panelTitle": "Move the R–R calipers", "bpm": 75, "seconds": 6, "start": [0.3333, 0.4667],
                 "caption": ["Lead II · simulated rhythm", "25 mm/s · 10 mm/mV"],
                 "hint": "Drag either blue handle to measure.",
                 "methods": [["300", "300 Rule"], ["1500", "1500 Rule"]],
                 "resultLabel": "Calculated heart rate", "chip": "Synthetic regular rhythm"},
    "speed50": {"panelTitle": "50 mm/s paper speed", "panels": [
        {"tone": "blue", "title": "25 mm/s regular rhythm", "speed": 25, "seconds": 6, "bpm": 75,
         "boxes": "1 small box = 0.04 s · 1 large box = 0.20 s", "shortcut": "300 ÷ large boxes, or 1500 ÷ small boxes."},
        {"tone": "red", "title": "50 mm/s regular rhythm", "speed": 50, "seconds": 3, "bpm": 75,
         "boxes": "1 small box = 0.02 s · 1 large box = 0.10 s", "shortcut": "600 ÷ large boxes, or 3000 ÷ small boxes."},
    ]},
    "irregular": {"panelTitle": "Irregular rhythm: do not use one R–R interval", "title": "Irregular rhythm example",
                  "strip": {"rhythm": "af", "bpm": 96, "seconds": 10, "seed": 3},
                  "note": "R–R intervals are uneven, so one R–R interval can mislead.",
                  "steps": [["Use a timed strip", "Count all QRS complexes in 10 seconds, then multiply by 6."],
                            ["Example here", "{count} QRS complexes in 10 seconds → about {rate} bpm."],
                            ["For more accuracy", "Average several R–R intervals if you need a second estimate."]]},
    "rhythm": {"panelTitle": "Rhythm analysis", "bpm": 76, "modes": [["measure", "Measure"], ["compare", "Compare"]],
               "text": {"measure": "R–R intervals are nearly equal in this simulated normal rhythm, indicating regularity.",
                        "compare": "Atrial fibrillation has variable R–R intervals; compare it with the regular example shown below."},
               "compare": [
                   {"tone": "blue", "title": "Regular rhythm", "strip": {"bpm": 76, "seconds": 5}, "note": "R–R intervals stay nearly equal. P waves are organized before each QRS."},
                   {"tone": "red", "title": "Irregularly irregular rhythm", "strip": {"rhythm": "af", "bpm": 85, "seconds": 5}, "note": "R–R intervals vary. No consistent repeating R–R pattern."},
               ]},
    "checklist": {"title": "Systematic rhythm checklist", "items": [
        ["Rate", "About 76 bpm", "R–R interval near 790 ms"],
        ["Rhythm", "Regular", "Similar R–R intervals"],
        ["P waves", "Present", "Organized P before each QRS"],
        ["PR interval", "Appears stable", "Measure from P onset to QRS onset on a calibrated ECG"],
        ["QRS width", "Narrow", "Less than 120 ms"],
    ]},
    "measuring": {"title": "What are we measuring?", "paras": [
        "R–R measures the time between two successive ventricular depolarizations. For a regular rhythm, heart rate is approximately 60 divided by R–R time in seconds.",
        "For irregular rhythms, count QRS complexes over a timed strip. Use a 10-second strip and multiply by 6 for a smoother estimate.",
    ]},
    "aside": {"title": "Ways to calculate rate", "points": [
        ["25 mm/s regular", "300 ÷ large boxes, or 1500 ÷ small boxes."],
        ["50 mm/s regular", "600 ÷ large boxes, or 3000 ÷ small boxes."],
        ["Irregular rhythm", "Count QRS in 10 seconds × 6, or average several intervals."],
    ], "warn": "For irregular rhythms, a single R–R interval may not represent the average ventricular rate. Use a timed strip or average several intervals."},
})

# ------------------------------------------------------------------ 5 normal
add("normal", "Normal Sinus Rhythm", "Inspect the reference pattern beat by beat", "heart", "red", {
    "strip": {"panelTitle": "Normal sinus rhythm · Lead II", "bpm": 75, "seconds": 6, "color": "#e94d66"},
    "pattern": {"title": "Recognize the normal pattern", "points": [
        ["P before every QRS", "Sinus P waves are generally upright in lead II."],
        ["Consistent PR interval", "Typical adult range is 120–200 ms."],
        ["Narrow QRS", "Usually less than 120 ms."],
        ["Regular R–R intervals", "The cycle repeats with similar spacing."],
        ["Resting rate", "Typically 60–100 bpm in adults."],
    ]},
    "compare": {"title": "Compare the pattern", "panels": [
        {"tone": "blue", "title": "Regular sinus", "strip": {"bpm": 75, "seconds": 4}, "note": "Organized P–QRS–T sequence"},
        {"tone": "red", "title": "Irregular AF", "strip": {"rhythm": "af", "bpm": 85, "seconds": 4}, "note": "Irregularly irregular R–R"},
    ]},
    "aside": {"title": "First learn normal",
              "text": "Normal sinus rhythm is a reference pattern: a sinus P wave before each QRS, stable conduction, and an appropriate rate.",
              "info": "Normal features vary with age, medication, activity, and clinical context. A sinus ECG does not by itself rule out disease.",
              "button": {"label": "Compare slow and fast", "open": "compare"}},
})

# ----------------------------------------------------------------- 6 compare
add("compare", "Brady vs Tachy", "Compare slow and fast sinus rhythms", "layers", "blue", {
    "panelTitle": "Two sinus rhythms",
    "sliders": [
        {"id": "brady", "tone": "blue", "title": "Sinus bradycardia", "bpm": 48, "range": [35, 59]},
        {"id": "tachy", "tone": "red", "title": "Sinus tachycardia", "bpm": 122, "range": [101, 160]},
    ],
    "sliderLabel": "Change the rate",
    "table": {"title": "Key differences", "head": ["Feature", "Bradycardia", "Tachycardia"], "rows": [
        ["Heart rate", "< 60 bpm", "> 100 bpm"],
        ["Regularity", "Regular", "Regular"],
        ["Sinus P wave", "Present", "Present"],
        ["PR interval", "Usually stable", "Usually stable"],
        ["QRS", "Usually narrow", "Usually narrow"],
    ]},
    "tip": "Change the sliders to see how the time between beats changes while the overall sinus morphology stays familiar.",
    "aside": {"title": "Clinical context", "paras": [
        ["Bradycardia:", "Can be physiologic during sleep or in well-conditioned athletes, but may also occur with medications or conduction problems."],
        ["Tachycardia:", "May be a response to exercise, fever, pain, anemia, or other physiologic stressors."],
    ], "warn": "Rate alone does not determine clinical urgency. Symptoms, blood pressure, perfusion, and context are essential."},
})

# ------------------------------------------------------------------ 7 atrial
add("atrial", "Atrial Rhythms", "Compare AF, atrial flutter, and regular SVT", "pulse", "purple", {
    "af": {"panelTitle": "Atrial fibrillation", "strip": {"rhythm": "af", "bpm": 85, "seconds": 6},
           "modes": [["observe", "Observe"], ["highlight", "Highlight R–R"], ["explain", "Explain"]],
           "text": {"highlight": "Each highlighted R–R interval has a different duration; the pattern is irregularly irregular.",
                    "explain": "In atrial fibrillation, coordinated P waves are absent. Atrial electrical activity is disorganized, while the ventricular response is often irregular."}},
    "features": {"title": "AF features worth noticing", "items": [
        ["No distinct sinus P waves", "Instead of repeating organized P waves, the baseline may have fibrillatory activity."],
        ["Irregularly irregular R–R intervals", "No consistent repeating beat-to-beat spacing."],
        ["Variable ventricular response", "The mean rate may be fast, normal, or slow."],
    ]},
    "note": "The image is a **simulated** AF-like strip. Genuine rhythm diagnosis requires a sufficiently clear clinical ECG and appropriate assessment.",
    "cards": [
        {"title": "Atrial flutter · 2:1 conduction",
         "summary": "Organized atrial flutter waves repeat about every 0.20 seconds (about 300/min). Every second wave conducts, giving a regular ventricular rate near 150 bpm.",
         "leads": [["II", "flutter", "Sawtooth flutter waves between narrow QRS complexes"]],
         "clue": "Look between the QRS complexes for repeating flutter waves. A regular rate near 150 bpm is a clue to 2:1 flutter, not proof of it.",
         "context": "The number of flutter waves conducted to the ventricles can vary; the ventricular rhythm is not always regular."},
        {"title": "Regular narrow-complex SVT",
         "summary": "A rapid, regular narrow-QRS rhythm is typical of many supraventricular tachycardias. The precise mechanism is not established by this teaching strip.",
         "leads": [["II", "svt", "Regular QRS complexes; P waves may be hidden or retrograde"]],
         "clue": "Compare the even R–R spacing with AF. Look for atrial activity before or just after each QRS.",
         "context": "AVNRT is a common cause, but other SVTs can look similar. Interpret a real 12-lead ECG and the clinical history."},
    ],
    "aside": {"title": "Why the rhythm looks different", "paras": [
        "Chaotic atrial activation does not create a single consistent sinus P wave. Variable AV conduction leads to irregular ventricular intervals.",
        "Compare with normal sinus rhythm, where P–QRS sequences and R–R intervals are typically more regular.",
    ], "button": {"label": "Review normal sinus", "open": "normal"}},
})

# ------------------------------------------------------------- 8 ventricular
add("ventricular", "Ventricular Rhythms", "Recognize PVCs, VT, VF, and torsades", "activity", "red", {
    "banner": "Start with the QRS: an **isolated early wide beat** suggests a PVC; a **run of wide beats** suggests VT; a **chaotic trace without QRS** suggests VF. These are schematic teaching strips, not diagnostic ECGs.",
    "cards": [
        {"title": "Premature ventricular complex (PVC)",
         "summary": "One beat arrives early, has a broad and different QRS shape, then is followed here by a longer pause.",
         "leads": [["II", "pvc", "Early wide beat among otherwise sinus beats"]],
         "clue": "Find the premature wide complex without a preceding sinus P wave; compare its timing and shape with the surrounding beats.",
         "context": "PVCs can occur in healthy people or with heart disease. Their significance depends on frequency, symptoms, and context."},
        {"title": "Monomorphic ventricular tachycardia (VT)",
         "summary": "A run of rapid, broad complexes with a similar shape from beat to beat.",
         "leads": [["II", "vt", "Regular wide-complex run"]],
         "clue": "The repeated wide QRS complexes are organized, unlike VF. A wide-complex tachycardia needs prompt clinical assessment.",
         "context": "This schematic shows one monomorphic pattern; real VT can have different shapes, rates, and clinical effects."},
        {"title": "Ventricular fibrillation (VF)",
         "summary": "Disorganized electrical activity with no repeating, identifiable QRS complexes.",
         "leads": [["II", "vf", "Chaotic waveform, no organized QRS"]],
         "clue": "There is no measurable organized ventricular rhythm and no stable R–R interval.",
         "context": "VF is a cardiac-arrest rhythm requiring immediate emergency response."},
        {"title": "Torsades de pointes",
         "summary": "A polymorphic ventricular tachycardia whose wide-complex amplitude and polarity change over successive beats.",
         "leads": [["II", "torsades", "Wide complexes appear to twist around the baseline"]],
         "clue": "Look for a changing QRS direction rather than identical repeated wide complexes.",
         "context": "Torsades is associated with prolonged QTc; assess the QTc on an ECG outside the tachycardia when possible."},
    ],
})

# ------------------------------------------------------------- 9 heartblocks
add("heartblocks", "Heart Blocks", "See first-degree, Mobitz I, Mobitz II, and complete AV block", "activity", "orange", {
    "howTo": {"title": "How to read AV block", "text": "**Follow the P waves:** Are all P waves followed by QRS? If not, compare the PR intervals of conducted beats. If P and QRS run independently, think complete block."},
    "blocks": [
        {"id": "first", "title": "First-degree AV block",
         "summary": "Every P wave conducts, but the PR interval is long.",
         "clue": "Each P has a QRS. PR stays at 0.28 s (>0.20 s); no beat is dropped.",
         "clinical": "Often asymptomatic. Review symptoms, medication effects, and the wider ECG context.",
         "model": {"pCount": 7, "pStart": 0.25, "pp": 0.82, "pr": [0.28], "dropEvery": 0}},
        {"id": "mobitz1", "title": "Second-degree AV block · Mobitz I",
         "summary": "The PR interval gets longer, then a P wave has no QRS.",
         "clue": "PR: 0.16 → 0.24 → 0.28 s → dropped QRS; the next conducted PR resets short.",  # FIX C7
         "clinical": "Also called Wenckebach. It may occur with high vagal tone or AV-nodal disease; symptoms and context matter.",
         "model": {"pCount": 8, "pStart": 0.2, "pp": 0.75, "pr": [0.16, 0.24, 0.28], "dropEvery": 4}},  # FIX C7
        {"id": "mobitz2", "title": "Second-degree AV block · Mobitz II",
         "summary": "Some P waves fail to conduct without preceding PR lengthening.",
         "clue": "Conducted PR stays at 0.18 s, then a QRS drops suddenly.",
         "clinical": "Can progress to complete block. This pattern needs prompt clinical assessment and pacing evaluation.",
         "model": {"pCount": 8, "pStart": 0.22, "pp": 0.75, "pr": [0.18], "dropEvery": 4}},
        {"id": "third", "title": "Third-degree AV block · complete",
         "summary": "P waves and QRS complexes follow separate rhythms.",
         "clue": "P waves march through at about 86/min; escape QRS complexes are regular at 40/min. No fixed PR relationship.",
         "clinical": "Complete AV dissociation is serious and needs urgent clinical assessment; pacing is often required.",
         "model": {"pCount": 9, "pStart": 0.22, "pp": 0.7, "qrs": [0.55, 2.05, 3.55, 5.05]}},
    ],
    "labels": {"clue": "ECG clue", "clinical": "Clinical note", "dropped": "no QRS", "strip": "Lead II · 25 mm/s · schematic"},
    "footnote": "Schematic strips for teaching.",  # FIX C15 (external links removed)
})

# -------------------------------------------------------------------- 10 axis
add("axis", "Axis Interpretation", "Use leads I, aVF, and II to classify the frontal QRS axis", "target", "purple", {
    "cards": [
        {"tone": "teal", "title": "Normal axis", "leadI": 4, "avf": 4.2, "spot": "Lead I ↑ + aVF ↑",
         "condition": "Both arrows up. Normal frontal axis.",
         "clinical": "Usually normal axis. Still check rhythm, intervals, QRS width, ST-T changes, and symptoms."},
        {"tone": "orange", "title": "Leftward axis", "leadI": 4, "avf": -2.2, "spot": "Lead I ↑ + aVF ↓",
         "condition": "Lovers leaving: check Lead II. II ↓ confirms left axis deviation; II ↑ can still be normal.",
         "clinical": "When Lead II is down, possible links include LAFB, LVH, inferior MI, paced rhythm, and conduction disease."},
        {"tone": "red", "title": "Right axis deviation", "leadI": -2.5, "avf": 4.4, "spot": "Lead I ↓ + aVF ↑",
         "condition": "Lovers returning: arrows point toward each other. Right axis deviation pattern.",
         "clinical": "Clinical links: RVH/right-heart strain, pulmonary hypertension/COPD pattern, PE pattern, lateral MI, LPFB, normal variant."},
        {"tone": "purple", "title": "Extreme axis", "leadI": -3.2, "avf": -3.8, "spot": "Lead I ↓ + aVF ↓",
         "condition": "Both arrows down. Extreme / northwest axis pattern.",
         "clinical": "First check limb-lead reversal. Clinical links: VT/wide-complex rhythm, severe conduction disease, hyperkalemia, toxic-metabolic causes."},
    ],
    "labels": {"up": "net upright", "down": "net downward", "clinical": "Clinical conditions"},
})

# -------------------------------------------------------------- 11 conduction
add("conduction", "Bundle Branch Blocks", "Compare RBBB and LBBB in leads V1 and V6", "layers", "blue", {
    "banner": "**AV block** affects conduction between the atria and ventricles. **Bundle branch block** delays activation within the ventricles. Compare QRS width and the shapes in V1 and V6.",
    "cards": [
        {"title": "Right bundle branch block (RBBB)",
         "summary": "Delayed right ventricular activation widens the QRS to at least 0.12 seconds in an adult.",
         "leads": [["V1", "rbbb", "Terminal R′ makes an rSR′-like shape"], ["V6", "rbbb", "Broad terminal S wave"]],
         "clue": "Check QRS width first, then compare the terminal positive deflection in V1 with the terminal S in a lateral lead.",
         "context": "RBBB may be incidental or accompany cardiac or pulmonary disease; the ECG and clinical setting both matter."},
        {"title": "Left bundle branch block (LBBB)",
         "summary": "Delayed left ventricular activation widens the QRS to at least 0.12 seconds in an adult.",
         "leads": [["V1", "lbbb", "Predominantly negative QRS"], ["V6", "lbbb", "Broad, notched positive QRS"]],
         "clue": "Look for a broad lateral R wave and a predominantly negative V1 complex, often with ST–T changes opposite the main QRS.",
         "context": "LBBB changes how ischemia is assessed; compare with prior ECGs and use appropriate clinical criteria."},
    ],
})

# ---------------------------------------------------------------- 12 chambers
add("chambers", "Chamber Abnormalities", "Compare LVH, RVH, LAE, and RAE ECG patterns", "heart", "teal", {
    "intro": "These lead pairs show what to look for on an **adult 12-lead ECG**. “LAH” and “RAH” are sometimes used, but ECG interpretation usually calls these **atrial enlargement or abnormality**. ECG findings suggest a pattern; imaging assesses actual chamber size and mass.",
    "cards": [
        {"id": "lvh", "title": "Left ventricular hypertrophy (LVH)",
         "summary": "Look for deep right-precordial S waves and tall left-precordial R waves.",
         "leads": [{"name": "V1", "note": "Deep S wave ≈ 18 mm", "r": 2, "s": 18, "t": 2, "p": "normal"},
                   {"name": "V5", "note": "Tall R wave ≈ 22 mm; inverted T (strain pattern)", "r": 22, "s": 2, "t": -3, "p": "normal"}],  # FIX C9
         "rule": "S in V1 (18 mm) + R in V5 (22 mm) = 40 mm → meets the Sokolow–Lyon voltage criterion (≥ 35 mm).",  # FIX C9
         "clue": "Measure the S depth in V1 and the taller R in V5 or V6; add their millimeters.",
         "clinical": "Often seen with long-standing hypertension or aortic valve disease. Voltage can be high without anatomical LVH (especially in young, thin adults), so assess the full ECG and consider imaging."},  # FIX C9
        {"id": "rvh", "title": "Right ventricular hypertrophy (RVH)",
         "summary": "Compare the right and left chest leads rather than judging V1 alone.",
         "leads": [{"name": "V1", "note": "Dominant R wave: R 12 mm, S 3 mm; inverted T", "r": 12, "s": 3, "t": -2, "p": "normal"},
                   {"name": "V6", "note": "Persistent deep S: R 4 mm, S 9 mm", "r": 4, "s": 9, "t": 2, "p": "normal"}],
         "rule": "V1 R > S and V6 S > R suggest rightward ventricular forces; right-axis deviation adds support.",
         "clue": "Check V1, V6, frontal QRS axis, QRS width, and lead placement together.",
         "clinical": "Consider pulmonary hypertension, chronic lung disease, or congenital heart disease in context. ECG has limited sensitivity for RVH; RBBB and posterior MI can mimic aspects of this pattern."},
        {"id": "lae", "title": "Left atrial enlargement (LAE / “LAH”)",
         "summary": "Focus on a broad P wave, not QRS voltage.",
         "leads": [{"name": "II", "note": "Broad, notched P wave ≈ 0.13 s", "r": 6, "s": 2, "t": 2.5, "p": "laeII"},
                   {"name": "V1", "note": "Biphasic P with broad, deep terminal negative part", "r": 6, "s": 2, "t": 2.5, "p": "laeV1"}],
         "rule": "Lead II: broad/notched P ≥ 0.12 s. V1: terminal negative P about ≥ 1 mm deep and ≥ 0.04 s wide.",
         "clue": "Measure P-wave duration in II, then inspect the late negative P component in V1.",
         "clinical": "May accompany mitral valve disease, hypertension, or LV diastolic dysfunction. The ECG suggests atrial abnormality; it does not prove anatomical enlargement."},
        {"id": "rae", "title": "Right atrial enlargement (RAE / “RAH”)",
         "summary": "Focus on P-wave height in the inferior leads.",
         "leads": [{"name": "II", "note": "Tall, peaked P wave ≈ 3 mm", "r": 6, "s": 2, "t": 2.5, "p": "raeII"},
                   {"name": "V1", "note": "Prominent initial positive P component", "r": 6, "s": 2, "t": 2.5, "p": "raeV1"}],
         "rule": "A peaked P wave in lead II above about 2.5 mm supports right atrial abnormality; V1 can show a prominent initial positive part.",
         "clue": "Measure P height above baseline in II; check III, aVF, and the early P component in V1.",
         "clinical": "May accompany pulmonary hypertension, tricuspid disease, or chronic lung disease. Confirm the clinical context and assess chamber size with imaging."},
    ],
    "labels": {"clue": "How to read it", "clinical": "Clinical context"},
})

# ---------------------------------------------------------------- 13 ischemia
add("ischemia", "STEMI & Ischemia", "Connect ST changes to lead territories", "target", "orange", {
    "territories": [
        {"id": "inferior", "name": "Inferior", "leads": "II, III, aVF", "strips": ["II", "III", "aVF"],
         "vessel": "Often RCA; sometimes LCx", "color": "#ed5a72", "st": 0.36,
         "desc": "Look for ST changes in II, III, and aVF. Reciprocal changes may appear in I and aVL; anatomy and coronary dominance vary."},
        {"id": "anterior", "name": "Anterior", "leads": "V1–V4", "strips": ["V2", "V3", "V4"],
         "vessel": "Often LAD", "color": "#2e8aef", "st": 0.43,
         "desc": "Anterior changes typically appear in the precordial leads, often V1–V4. The involved lead distribution can be wider."},
        {"id": "lateral", "name": "Lateral", "leads": "I, aVL, V5–V6", "strips": ["I", "aVL", "V5"],
         "vessel": "Often LCx or diagonal branch", "color": "#11ad9f", "st": 0.31,
         "desc": "Lateral changes may be seen in I, aVL, V5, and V6. Lead distribution alone cannot definitively determine the culprit artery."},
    ],
    "explore": {"panelTitle": "Explore lead territories", "stripTitle": "Simulated {name} ST elevation", "chip": "Concept illustration",
                "caption": ["Illustrative ST patterns, not validated diagnostic examples", "25 mm/s"]},
    "anatomy": {"panelTitle": "Connect anatomy and electrodes", "leadsLabel": "leads:", "vesselLabel": "Typical association:"},
    "beyond": {"panelTitle": "Beyond ST elevation", "cards": [
        {"title": "Horizontal ST depression",
         "summary": "The ST segment sits below the baseline in this illustrative lead. Assess the amount, shape, and distribution in a real 12-lead ECG.",
         "leads": [["V5", "stdepression", "Horizontal depression after the QRS"]],
         "clue": "Compare the ST level with the PR or TP baseline, then check neighboring leads and previous ECGs.",
         "context": "ST depression may occur with ischemia, but can also have other causes; it does not by itself diagnose NSTEMI."},
        {"title": "T-wave inversion",
         "summary": "The T wave points below baseline here. New, deep, or symmetric inversion in a relevant lead pattern may raise concern.",
         "leads": [["V3", "tinversion", "Inverted T wave after the ST segment"]],
         "clue": "Identify the T wave after the QRS and compare its direction with the expected pattern for that lead.",
         "context": "T inversion is not specific for ischemia. Lead distribution, symptoms, serial changes, and other findings are important."},
        {"title": "Posterior involvement clue",
         "summary": "ST depression in anterior leads V1–V3 can be a reciprocal clue; posterior leads V7–V9 can show ST elevation.",
         "leads": [["V2", "posteriorv2", "Anterior ST depression; tall R may be seen"], ["V8", "posteriorv8", "Posterior lead may show ST elevation"]],
         "clue": "If the clinical picture fits, record posterior leads and evaluate the complete ECG, rather than labeling V2 depression alone as posterior MI.",
         "context": "Posterior leads, symptoms, serial ECGs, and troponin help determine whether an acute coronary syndrome is present."},
    ]},
    "warn": "ST elevation alone is not sufficient to diagnose STEMI. Thresholds, morphology, contiguous leads, reciprocal changes, symptoms, serial ECGs, and clinical context matter.",
    "aside": {"title": "See the patterns", "points": [["Inferior", "II, III, aVF"], ["Anterior", "V1–V4 (often)"], ["Lateral", "I, aVL, V5–V6"]],
              "info": "Territory–artery relationships are common associations, not guaranteed localizations. This lesson is for learning lead patterns."},
})

# ------------------------------------------------------------------ 14 guided
add("guided", "Guided Interpretation", "Follow the six-step ECG reading approach", "clipboard", "teal", {
    "panelTitle": "Your step-by-step reading workspace",
    "strip": {"bpm": 75, "seconds": 6},
    "steps": [
        ["Rate", "Estimate the ventricular rate.", "Measure R–R interval (0.8 s) → 60 / 0.8 = 75 beats per minute."],
        ["Rhythm", "Check whether R–R intervals are regular.", "Similar intervals and repeated P waves before QRS complexes indicate regular, organized sinus rhythm."],
        ["Axis", "Assess frontal-plane QRS direction.", "The sample is a single-lead strip. A frontal QRS axis cannot be determined reliably without limb leads such as I and aVF."],
        ["Intervals", "Inspect PR, QRS and QT timing.", "Measure PR, QRS and QT on a calibrated recording. When appropriate, calculate QTc rather than relying on QT alone."],
        ["Morphology", "Review P waves, QRS, ST segment and T waves.", "Look for abnormal depolarization, repolarization, ST shifts, pathological Q waves, and changes across related leads."],
        ["Impression", "Write a concise ECG summary.", "Example: “Synthetic regular sinus-like tracing, approximately 75 bpm, with organized P–QRS–T complexes.” A full 12-lead clinical impression requires a complete ECG."],
    ],
    "tip": "**Repeatable practice:** Work in the same order every time, then read the complete 12-lead ECG as a whole.",
})

# ------------------------------------------------------------ recap (R5)
# Short "Key points" for the Recap step. Each line restates a fact the lesson
# already teaches (checked 2026-11-25; see plan §5 "Recap lines").
RECAP = {
    "basics": [
        "At 25 mm/s a small box is 0.04 s and a large box is 0.20 s.",
        "At 10 mm/mV a small box is 0.1 mV.",
        "10 electrodes make 12 leads: 6 limb leads (frontal plane) and 6 chest leads (horizontal plane).",
    ],
    "leadplacement": [
        "V1 and V2: 4th intercostal space, right and left of the sternum.",
        "V4: 5th intercostal space, midclavicular line; V3 sits midway between V2 and V4.",
        "V5 and V6 stay level with V4 (anterior and midaxillary lines).",
        "RL is the ground; LL is the positive pole for II, III and aVF.",
    ],
    "waves": [
        "PR interval 0.12–0.20 s (3–5 small boxes at 25 mm/s).",
        "QRS under 0.12 s (under 3 small boxes at 25 mm/s).",
        "QT changes with heart rate — use the corrected QT (QTc).",
    ],
    "rate": [
        "Regular rhythm at 25 mm/s: 300 ÷ large boxes, or 1500 ÷ small boxes.",
        "Irregular rhythm: count the QRS complexes in 10 s and multiply by 6.",
        "At 50 mm/s the numbers double: 600 ÷ large boxes, or 3000 ÷ small boxes.",
    ],
    "normal": [
        "A sinus P wave before every QRS, upright in lead II.",
        "PR 120–200 ms, QRS under 120 ms, regular R–R intervals.",
        "Resting rate 60–100 bpm in adults.",
    ],
    "compare": [
        "Sinus bradycardia is under 60 bpm; sinus tachycardia is over 100 bpm.",
        "Both keep a normal P wave before each QRS.",
        "Symptoms, blood pressure and perfusion decide urgency — not the rate alone.",
    ],
    "atrial": [
        "AF: no organised P waves and irregularly irregular R–R intervals.",
        "Atrial flutter 2:1: sawtooth waves about 300/min with a regular ventricular rate near 150.",
        "Regular narrow-complex SVT: even R–R spacing; P waves hidden or just after the QRS.",
    ],
    "ventricular": [
        "PVC: an early, wide beat with no sinus P wave before it.",
        "Monomorphic VT: a run of regular wide complexes that look alike.",
        "VF: chaotic activity with no QRS — a cardiac-arrest rhythm.",
        "Torsades: polymorphic VT that twists around the baseline, linked to a long QTc.",
    ],
    "heartblocks": [
        "1st degree: PR over 0.20 s, every P wave conducts.",
        "Mobitz I: the PR gets longer until a P wave has no QRS.",
        "Mobitz II: the PR stays the same, then a QRS drops suddenly.",
        "Complete block: P waves and QRS complexes run independently.",
    ],
    "axis": [
        "Lead I up and aVF up: normal axis.",
        "Lead I up, aVF down: look at lead II — II down means left axis deviation.",
        "Lead I down, aVF up: right axis deviation.",
        "Both down: extreme axis — first rule out limb-lead reversal.",
    ],
    "conduction": [
        "Both bundle branch blocks widen the QRS to 0.12 s or more.",
        "RBBB: rSR′ in V1 and a broad terminal S wave in V6.",
        "LBBB: a predominantly negative QRS in V1 and a broad, notched R wave in V6.",
    ],
    "chambers": [
        "LVH (Sokolow–Lyon): S in V1 + R in V5 or V6 of 35 mm or more.",
        "RVH: R > S in V1 and S > R in V6, often with right axis deviation.",
        "LAE: broad, notched P (0.12 s or more) in II and a deep negative end to the P in V1.",
        "RAE: a peaked P wave taller than about 2.5 mm in II.",
    ],
    "ischemia": [
        "Inferior: II, III, aVF (often RCA).",
        "Anterior: V1–V4 (often LAD).",
        "Lateral: I, aVL, V5–V6 (often LCx or a diagonal branch).",
        "ST elevation needs contiguous leads, the right thresholds and the clinical picture.",
    ],
    "guided": [
        "Read in the same order every time: rate, rhythm, axis, intervals, morphology, impression.",
        "A single-lead strip cannot give the axis — use the limb leads.",
        "Finish with a short written impression.",
    ],
}
for l in lessons:
    l["content"]["recap"] = {"title": "Key points", "points": RECAP[l["slug"]]}

# ------------------------------------------------------- Phase 6: gap fills
# Facts: docs/ecg/ECG_LEARN_PLAN.md "Phase 6 — Facts used". Strips are pattern
# specs (app: ecg_wave.dart PatternStrip): rhythm + beat shape, mm and seconds.

def lead(lead_name, note, pattern, **kw):
    b = {"type": "lead", "lead": lead_name, "note": note, "pattern": pattern}
    b.update(kw)
    return b

def titled(title, lead_name, note, pattern, **kw):
    return lead(lead_name, note, pattern, title=title, **kw)

def facts(*rows):
    return {"type": "facts", "rows": [list(r) for r in rows]}

def points(*rows):
    return {"type": "points", "rows": [list(r) for r in rows]}

def text(t):
    return {"type": "text", "text": t}

def callout(t, tone="blue", title=None):
    b = {"type": "callout", "text": t, "tone": tone}
    if title:
        b["title"] = title
    return b

def label(t):
    return {"type": "label", "text": t}

def step(lbl, heading, blocks, lead_text=None):
    s = {"label": lbl, "heading": heading, "blocks": blocks}
    if lead_text:
        s["lead"] = lead_text
    return s

def reg(bpm, secs=3, **m):
    # Shape strips are 3 s (bigger waves on a phone); rhythm strips set secs.
    return {"seconds": secs, "rhythm": {"type": "regular", "bpm": bpm, "start": 0.3}, "morph": m}

WIDE = {"pShape": "none", "q": 0, "r": 6, "s": 4, "qrsDur": 0.16, "t": -3, "tWidth": 0.09, "qt": 0.48}

EXTRA = {
    "waves": [
        step("J & U", "J point, U wave and QTc", [
            lead("II", "Small U wave after each T wave", reg(60, t=2.2, u=0.7)),
            facts(("J point", "Where the QRS ends and the ST segment begins. ST elevation or depression is measured here."),
                  ("U wave", "A small wave after the T, in the same direction as the T, best seen in V2–V3. Prominent in hypokalaemia and bradycardia.")),
            label("QT and QTc"),
            facts(("Measure", "From the start of the QRS to the end of the T wave, in lead II or V5."),
                  ("Correct for rate", "Bazett: QTc = QT ÷ √(R–R in seconds)."),
                  ("Long", "QTc above about 440 ms in men or 460 ms in women. Above 500 ms: high risk of torsades."),
                  ("Short", "QTc below about 350 ms.")),
            callout("The **QT Prolongation** lesson lets you measure a QT and see the QTc change with the rate."),
        ]),
    ],
    "rate": [
        step("6-second", "The 6-second method", [
            text("Quick and good for irregular rhythms: count the QRS complexes in 6 seconds (30 large boxes at 25 mm/s) and multiply by 10."),
            lead("II", "Irregular rhythm · 6 seconds", {
                "seconds": 6, "baseline": "fib",
                "rhythm": {"type": "beats", "times": [0.3, 0.95, 1.45, 2.2, 2.75, 3.6, 4.1, 4.9, 5.5]},
                "morph": {"pShape": "none"}}),
            facts(("Count", "9 QRS complexes in these 6 seconds."), ("Rate", "9 × 10 ≈ 90 bpm.")),
        ]),
    ],
    "normal": [
        step("Sinus arrhythmia", "Sinus arrhythmia", [
            lead("II", "R–R gaps shorten and lengthen with breathing", {
                "seconds": 8, "rhythm": {"type": "sinusArrhythmia", "bpm": 70, "swing": 0.22, "period": 4.5}, "morph": {}}),
            facts(("What changes", "The rate rises on breathing in and falls on breathing out, so the R–R gaps vary in a smooth, repeating way."),
                  ("What stays", "A normal sinus P wave before every QRS, with a constant PR interval."),
                  ("Meaning", "Common and normal, especially in young people.")),
        ]),
    ],
    "atrial": [
        step("Ectopic", "Atrial ectopic beat", [
            lead("II", "Beat 4 comes early with a differently shaped P wave", {
                "seconds": 5, "rhythm": {"type": "beats", "times": [0.4, 1.25, 2.1, 2.62, 3.55, 4.4], "morphIndex": [0, 0, 0, 1, 0, 0]},
                "morph": {}, "morphs": [{"p": 0.8, "pDur": 0.06, "pr": 0.14, "pShape": "inverted"}]}),
            facts(("ECG clue", "An early P wave of a different shape, usually followed by a normal narrow QRS."),
                  ("After it", "A short pause that is usually not fully compensatory."),
                  ("Meaning", "Common and often harmless; frequent ectopics can trigger AF or SVT.")),
        ]),
        step("Junctional", "Junctional rhythm", [
            lead("II", "Narrow QRS, about 50 bpm, inverted P just after each QRS", reg(50, secs=5, pShape="retro", p=1.0)),
            facts(("ECG clue", "Regular narrow QRS at about 40–60 bpm."),
                  ("P waves", "Absent, or inverted in lead II and close to the QRS (just before or just after)."),
                  ("Why", "The AV junction takes over as the pacemaker when the sinus node is slower.")),
        ]),
    ],
    "ventricular": [
        step("Escape", "Ventricular escape rhythm", [
            lead("II", "Slow, regular, wide complexes · no P waves", reg(32, secs=6, **WIDE)),
            facts(("ECG clue", "Regular wide QRS at about 20–40 bpm, with no related P waves."),
                  ("Why", "A back-up pacemaker in the ventricles when higher pacemakers fail (for example complete heart block).")),
        ]),
        step("AIVR", "Accelerated idioventricular rhythm (AIVR)", [
            lead("II", "Wide complexes at about 75 bpm", reg(75, secs=5, **WIDE)),
            facts(("ECG clue", "Regular wide QRS at about 50–110 bpm."),
                  ("Context", "Often seen during reperfusion after a heart attack; usually benign and self-limiting.")),
        ]),
        step("Asystole", "Asystole", [
            lead("II", "No electrical activity", {"seconds": 5, "rhythm": {"type": "none"}, "morph": {}}),
            facts(("ECG clue", "A flat or almost flat line with no QRS complexes."),
                  ("Check first", "Leads attached, the gain turned up, and more than one lead."),
                  ("Meaning", "A cardiac-arrest rhythm (non-shockable).")),
        ]),
    ],
    "heartblocks": [
        step("2:1", "2:1 AV block", [
            lead("II", "Every second P wave has no QRS", {"seconds": 5, "rhythm": {"type": "av", "pp": 0.6, "conduct": [1, 0]}, "morph": {"pr": 0.18}}),
            facts(("ECG clue", "Every second P wave is not conducted; the conducted PR stays the same."),
                  ("Mobitz I or II?", "Cannot be told from a 2:1 strip alone. A longer strip and the QRS width help.")),
        ]),
        step("High-grade", "High-grade AV block", [
            lead("II", "Two P waves in a row without a QRS", {"seconds": 5, "rhythm": {"type": "av", "pp": 0.6, "conduct": [1, 0, 0]}, "morph": {"pr": 0.2}}),
            facts(("ECG clue", "Two or more consecutive P waves are not conducted (for example 3:1), but some P waves still conduct."),
                  ("Meaning", "Advanced AV block: needs prompt assessment, like Mobitz II.")),
        ]),
    ],
    "axis": [
        step("Wheel", "The axis wheel", [
            {"type": "axisWheel"},
            text("Each limb lead looks at the heart from its own angle. Lead I and aVF together tell you the quadrant; lead II separates normal from left axis deviation."),
        ]),
    ],
    "conduction": [
        step("Incomplete", "Incomplete RBBB", [
            lead("V1", "rSR′ shape but the QRS is not wide", reg(70, q=0, r=2.5, s=2.5, rPrime=4, qrsDur=0.105, t=-1)),
            facts(("ECG clue", "The RBBB shape (rSR′ in V1) with a QRS of 0.10–0.12 s."),
                  ("Meaning", "Often a normal variant; also seen with right ventricular strain.")),
        ]),
        step("LAFB", "Left anterior fascicular block (LAFB)", [
            {"type": "leads", "items": [
                lead("I", "qR", reg(70, q=0.8, r=8, s=0.5)),
                lead("aVL", "qR", reg(70, q=0.8, r=8, s=0.5)),
                lead("II", "rS", reg(70, q=0, r=2, s=7, t=1)),
                lead("aVF", "rS", reg(70, q=0, r=2, s=7, t=1)),
            ]},
            facts(("ECG clue", "Left axis deviation (−45° or more); qR in I and aVL; rS in II, III and aVF; QRS under 0.12 s.")),
        ]),
        step("LPFB", "Left posterior fascicular block (LPFB)", [
            {"type": "leads", "items": [
                lead("I", "rS", reg(70, q=0, r=2, s=6, t=1)),
                lead("aVL", "rS", reg(70, q=0, r=2, s=6, t=1)),
                lead("II", "qR", reg(70, q=0.8, r=8, s=0.5)),
                lead("aVF", "qR", reg(70, q=0.8, r=8, s=0.5)),
            ]},
            facts(("ECG clue", "Right axis deviation (about +90° to +180°); rS in I and aVL; qR in II, III and aVF."),
                  ("Before calling it", "Other causes of right axis deviation must be excluded first (for example RVH, lateral MI).")),
        ]),
        step("Bifascicular", "Bifascicular block", [
            {"type": "leads", "items": [
                lead("V1", "RBBB: wide rSR′", reg(70, q=0, r=2.4, s=2.6, rPrime=6, qrsDur=0.13, t=-2)),
                lead("I", "qR with a broad S (left axis)", reg(70, q=0.8, r=7, s=2.5, qrsDur=0.13)),
                lead("aVF", "rS (left axis)", reg(70, q=0, r=2, s=7, qrsDur=0.13, t=1)),
            ]},
            facts(("ECG clue", "RBBB together with LAFB (or with LPFB)."),
                  ("Meaning", "Two of the three conduction pathways are blocked; watch for progression to complete heart block.")),
        ]),
    ],
    "ischemia": [
        step("Thresholds", "STEMI thresholds", [
            text("New ST elevation at the J point in **2 or more contiguous leads**, at least:"),
            {"type": "table", "head": ["Leads", "Men ≥ 40", "Men < 40", "Women"],
             "rows": [["V2–V3", "2 mm", "2.5 mm", "1.5 mm"], ["All other leads", "1 mm", "1 mm", "1 mm"]]},
            lead("V2", "ST elevation measured at the J point", reg(72, st=2.0, t=3.2), ruler={"beat": 1}),
            callout("Measure from the baseline (the PR or TP segment) to the J point, in millimetres (1 small box = 1 mm at 10 mm/mV)."),
        ]),
        step("Evolution", "How an infarct evolves", [
            {"type": "leads", "items": [
                titled("Minutes: hyperacute T waves", "V3", "Tall, broad T waves", reg(72, t=5.5, tWidth=0.085)),
                titled("Hours: ST elevation", "V3", "ST elevation", reg(72, st=3, t=3.5)),
                titled("Hours to days: Q waves", "V3", "Q waves develop, ST returns towards baseline", reg(72, q=4, r=2.5, s=1, st=1.2, t=1)),
                titled("Days to weeks: T inversion", "V3", "T waves invert; Q waves may persist", reg(72, q=4, r=3, s=1, st=0, t=-2.5)),
            ]},
        ]),
        step("RV infarct", "Right ventricular infarction", [
            {"type": "leads", "items": [
                lead("II", "Inferior ST elevation", reg(72, st=2.2, t=3)),
                lead("V4R", "Right-sided lead: ST elevation", reg(72, q=0, r=3, s=6, st=1.5, t=2)),
            ]},
            facts(("When", "Record right-sided leads in every inferior STEMI."),
                  ("ECG clue", "ST elevation of 1 mm or more in V4R suggests right ventricular involvement.")),
        ]),
        step("With LBBB", "Ischaemia with LBBB", [
            {"type": "leads", "items": [
                lead("V1", "LBBB with concordant ST depression", reg(70, q=0, r=1, s=12, qrsDur=0.14, st=-1.5, t=-1)),
                lead("V6", "LBBB with concordant ST elevation", reg(70, q=0, r=10, s=0, qrsDur=0.14, st=1.5, t=2)),
            ]},
            facts(("Sgarbossa", "Concordant ST elevation of 1 mm or more in any lead, or concordant ST depression of 1 mm or more in V1–V3, strongly suggests acute MI despite LBBB."),
                  ("Also", "Very discordant ST elevation (5 mm or more, or more than a quarter of the S-wave depth) raises concern.")),
            callout("In LBBB the ST–T normally goes the opposite way to the QRS. ST going the SAME way (concordant) is the warning sign."),
        ]),
    ],
}
for l in lessons:
    if l["slug"] in EXTRA:
        l["content"]["extraSteps"] = EXTRA[l["slug"]]

EXTRA_RECAP = {
    "waves": ["QTc is long above about 440 ms in men or 460 ms in women."],
    "rate": ["6-second method: QRS complexes in 6 seconds × 10."],
    "normal": ["Sinus arrhythmia: the rate varies with breathing; it is normal, especially in the young."],
    "atrial": ["Junctional rhythm: narrow QRS at about 40–60 bpm with absent or inverted P waves near the QRS."],
    "ventricular": ["Escape rhythm 20–40 bpm, AIVR 50–110 bpm, both with wide QRS complexes."],
    "heartblocks": ["2:1 block cannot be labelled Mobitz I or II from the strip alone."],
    "axis": ["Normal axis is −30° to +90°."],
    "conduction": ["LAFB: left axis deviation with qR in I/aVL and rS in II, III, aVF."],
    "ischemia": ["V2–V3 thresholds: 2 mm (men ≥ 40), 2.5 mm (men < 40), 1.5 mm (women); other leads 1 mm."],
}
for l in lessons:
    for line in EXTRA_RECAP.get(l["slug"], []):
        l["content"]["recap"]["points"].append(line)

# ── new lessons ──
def new_lesson(slug, title, short, icon, tone, steps, recap):
    add(slug, title, short, icon, tone, {"steps": steps, "recap": {"title": "Key points", "points": recap}})

new_lesson("wpw", "WPW & Pre-excitation", "Short PR, delta wave and wide QRS", "pulse", "purple", [
    step("Pattern", "The pre-excitation pattern", [
        {"type": "leads", "items": [
            titled("Pre-excitation", "II", "Short PR, slurred upstroke (delta wave), wide QRS", reg(72, pr=0.10, delta=3, qrsDur=0.12, r=8, s=1, t=-1)),
            titled("Normal for comparison", "II", "Normal PR and narrow QRS", reg(72)),
        ]},
        facts(("Short PR", "Under 0.12 s: an accessory pathway lets the impulse bypass the AV node."),
              ("Delta wave", "A slurred start to the QRS as the ventricle begins to activate early."),
              ("Wide QRS", "Plus ST–T changes that go opposite to the delta wave.")),
    ]),
    step("AVRT", "Orthodromic AVRT", [
        lead("II", "Regular narrow-complex tachycardia; no delta wave", {"seconds": 3, "rhythm": {"type": "regular", "bpm": 190, "start": 0.2},
                                                                      "morph": {"pShape": "retro", "p": 0.7, "t": 1.5, "qt": 0.26, "tWidth": 0.045}}),
        facts(("ECG clue", "A regular narrow-complex tachycardia; the delta wave disappears during the tachycardia."),
              ("Why", "The impulse goes down the AV node and back up the accessory pathway.")),
    ]),
    step("AF + WPW", "AF with pre-excitation", [
        lead("II", "Irregular, very fast, wide complexes that vary in shape", {
            "seconds": 4, "baseline": "fib",
            "rhythm": {"type": "beats", "times": [0.25, 0.5, 0.82, 1.05, 1.4, 1.62, 1.9, 2.25, 2.48, 2.8, 3.05, 3.4, 3.7],
                       "morphIndex": [0, 1, 2, 0, 1, 2, 1, 0, 2, 1, 0, 2, 1]},
            "morph": {"pShape": "none", "delta": 3, "qrsDur": 0.14, "r": 9, "s": 1, "t": -2, "qt": 0.28, "tWidth": 0.04},
            "morphs": [{"delta": 1, "qrsDur": 0.10, "r": 7}, {"delta": 4, "qrsDur": 0.16, "r": 10, "t": -2.5}]}),
        facts(("ECG clue", "Irregularly irregular, very fast, wide QRS complexes that change shape from beat to beat."),
              ("Meaning", "Dangerous: can degenerate to VF.")),
        callout("AF with pre-excitation needs urgent expert care.", tone="rose"),
    ]),
], [
    "Pre-excitation: PR under 0.12 s, delta wave, wide QRS.",
    "Orthodromic AVRT: regular narrow tachycardia, delta wave lost.",
    "AF with pre-excitation: irregular, very fast, varying wide QRS — dangerous.",
])

new_lesson("paced", "Paced Rhythms", "Pacing spikes and what follows them", "activity", "blue", [
    step("Atrial", "Atrial pacing", [
        lead("II", "A spike before each P wave", reg(70, paceA=True)),
        facts(("ECG clue", "A sharp pacing spike, then a P wave and a normal narrow QRS.")),
    ]),
    step("Ventricular", "Ventricular pacing", [
        lead("V1", "A spike before each wide QRS", reg(70, pShape="none", paceV=True, q=0, r=1.5, s=9, qrsDur=0.16, st=1, t=3, tWidth=0.08, qt=0.44)),
        facts(("ECG clue", "A spike followed by a wide QRS with an LBBB-like shape (pacing from the right ventricle)."),
              ("ST–T", "Goes the opposite way to the QRS (discordant) — expected with pacing.")),
    ]),
    step("Dual", "Dual-chamber pacing", [
        lead("V1", "Spikes before the P wave and before the QRS", reg(70, paceA=True, paceV=True, q=0, r=1.5, s=9, qrsDur=0.16, st=1, t=3, tWidth=0.08, qt=0.44)),
        facts(("ECG clue", "Two spikes per beat: one before the P wave and one before the wide QRS.")),
    ]),
    step("No capture", "Failure to capture", [
        lead("V1", "Beat 3 and beat 5: a spike with nothing after it", {
            "seconds": 5, "rhythm": {"type": "beats", "times": [0.4, 1.25, 2.1, 2.95, 3.8, 4.65], "morphIndex": [0, 0, 1, 0, 1, 0]},
            "morph": {"pShape": "none", "paceV": True, "q": 0, "r": 1.5, "s": 9, "qrsDur": 0.16, "st": 1, "t": 3, "tWidth": 0.08, "qt": 0.44},
            "morphs": [{"q": 0, "r": 0, "s": 0, "st": 0, "t": 0}]}),
        facts(("ECG clue", "A pacing spike that is not followed by a P wave or QRS complex."),
              ("Meaning", "The pacemaker fires but does not capture the heart: needs prompt pacemaker check.")),
    ]),
], [
    "Atrial pacing: spike before the P wave.",
    "Ventricular pacing: spike before a wide, LBBB-like QRS with discordant ST–T.",
    "Failure to capture: a spike with no complex after it.",
])

new_lesson("mimics", "Pericarditis & Mimics", "When ST and T changes are not a STEMI", "heart", "orange", [
    step("Pericarditis", "Pericarditis", [
        {"type": "leads", "items": [
            lead("II", "Concave ST elevation with PR depression", reg(80, st=1.6, stShape="concave", prDep=0.8, t=2.6)),
            lead("aVR", "ST depression with PR elevation", reg(80, p=-1.0, q=0, r=1.5, s=7, st=-1.2, prDep=-0.8, t=-2)),
        ]},
        {"type": "table", "head": ["Feature", "Pericarditis", "STEMI"],
         "rows": [["ST shape", "Concave (saddle)", "Often convex"],
                  ["Where", "Widespread", "One territory"],
                  ["Reciprocal ST depression", "Only aVR and V1", "Yes"],
                  ["PR depression", "Yes", "No"],
                  ["Q waves", "No", "May develop"]]},
    ]),
    step("PE", "Pulmonary embolism pattern", [
        {"type": "leads", "items": [
            lead("I", "S wave", reg(110, q=0, r=5, s=4, qt=0.32)),
            lead("III", "Q wave and inverted T", reg(110, q=2, r=4, s=0.5, t=-1.8, qt=0.32)),
            lead("V1", "T inversion (right heart strain)", reg(110, q=0, r=2, s=6, t=-2, qt=0.32)),
        ]},
        facts(("Commonest", "Sinus tachycardia."),
              ("Right heart strain", "T inversion in V1–V4, new RBBB, right axis deviation."),
              ("S1Q3T3", "Possible, but neither sensitive nor specific.")),
    ]),
    step("Digoxin", "Digoxin effect", [
        lead("V5", "Sagging ST depression (reverse tick), short QT", reg(70, st=-1.5, stShape="sagging", qt=0.32, t=1.2, tWidth=0.05)),
        facts(("ECG clue", "Sagging (reverse tick) ST depression, short QT, flattened T waves."),
              ("Meaning", "Drug effect, not toxicity.")),
    ]),
    step("Hypothermia", "Hypothermia", [
        lead("II", "J (Osborn) waves, slow rate, long intervals", reg(45, secs=5, j=3, qt=0.5, pr=0.22)),
        facts(("ECG clue", "Osborn (J) waves at the J point, bradycardia, prolonged intervals, shivering artefact.")),
    ]),
    step("Brugada", "Brugada pattern (type 1)", [
        lead("V1", "Coved ST elevation into a negative T wave", reg(70, q=0, r=2, s=3, st=3, stShape="coved", t=-2)),
        facts(("ECG clue", "Coved ST elevation of 2 mm or more followed by a negative T wave in V1–V2."),
              ("Meaning", "Risk of sudden cardiac death.")),
        callout("A type 1 Brugada pattern needs specialist referral.", tone="rose"),
    ]),
], [
    "Pericarditis: widespread concave ST elevation with PR depression; reciprocal change only in aVR/V1.",
    "PE: sinus tachycardia is commonest; right heart strain and S1Q3T3 can occur.",
    "Digoxin effect: sagging ST depression and short QT.",
    "Hypothermia: Osborn (J) waves. Brugada type 1: coved ST elevation in V1–V2.",
])

new_lesson("electrolytes", "Electrolytes", "Potassium and calcium on the ECG", "activity", "teal", [
    step("High K⁺", "Hyperkalaemia", [
        {"type": "leads", "items": [
            titled("Early: peaked T waves", "V3", "Tall, narrow, peaked T waves", reg(75, t=6.5, tWidth=0.045)),
            titled("Later: flat P, wide QRS", "V3", "Long PR, flattened P, wider QRS", reg(75, p=0.4, pr=0.24, qrsDur=0.13, r=6, s=3, t=6, tWidth=0.05)),
            titled("Severe: sine-wave pattern", "V3", "Wide complexes merge into a sine wave", {"seconds": 5, "rhythm": {"type": "none"}, "baseline": "sine", "sineRate": 110, "sineAmp": 6}),
        ]},
        facts(("Order", "Peaked T → PR lengthens, P flattens or disappears, QRS widens → sine wave → VF or asystole."),
              ("Caution", "The ECG does not always follow the potassium level.")),
    ]),
    step("Low K⁺", "Hypokalaemia", [
        lead("V2", "Flat T, prominent U wave, ST depression", reg(75, t=0.6, u=1.4, st=-0.8)),
        facts(("ECG clue", "T waves flatten (or invert), prominent U waves, ST depression."),
              ("Watch out", "The T and U merge and can look like a long QT — it is really a long QU.")),
    ]),
    step("Calcium", "Calcium", [
        {"type": "leads", "items": [
            titled("High calcium", "II", "Short ST segment, short QT", reg(70, qt=0.30)),
            titled("Low calcium", "II", "Long ST segment, long QT", reg(70, qt=0.50)),
        ]},
        facts(("High calcium", "Shortens the QT (short ST segment)."), ("Low calcium", "Lengthens the QT (long ST segment).")),
    ]),
], [
    "Hyperkalaemia: peaked T first, then flat P and wide QRS, then a sine wave.",
    "Hypokalaemia: flat T, U waves, ST depression (long QU).",
    "High calcium shortens the QT; low calcium lengthens it.",
])

new_lesson("qt", "QT Prolongation", "Measure the QT and work out the QTc", "clock", "red", [
    step("Measure", "Measure the QT", [
        {"type": "qtTool", "bpm": 75, "qt": 0.46},
        text("Put one handle at the start of the QRS and the other where the T wave returns to the baseline. Change the rate and watch the QTc."),
    ]),
    step("Limits", "QTc limits", [
        facts(("Long", "QTc above about 440 ms in men or 460 ms in women."),
              ("Danger", "Above 500 ms: high risk of torsades de pointes."),
              ("Short", "QTc below about 350 ms."),
              ("Where to measure", "Lead II or V5, from the QRS start to the T end.")),
        lead("II", "Long QT", reg(70, qt=0.52, tWidth=0.08)),
    ]),
    step("Causes", "Causes of a long QT", [
        points(("Drugs", "For example class Ia and III antiarrhythmics, macrolide antibiotics, some antipsychotics and antidepressants, methadone."),
               ("Electrolytes", "Low potassium, magnesium or calcium."),
               ("Congenital", "Long-QT syndromes."),
               ("Other", "Hypothermia, raised intracranial pressure.")),
    ]),
], [
    "QTc = QT ÷ √(R–R) (Bazett).",
    "Long QTc: above about 440 ms (men) or 460 ms (women); above 500 ms, high risk of torsades.",
    "Common causes: drugs, low K⁺/Mg²⁺/Ca²⁺, congenital long-QT syndromes.",
])

# Real ECGs are not in the lessons (owner, 2026-11-29: "ECG Learn only has the
# illustrated things"). They live in the ECG Library topics: docs/ecg/library_real.py.

# Lesson order follows the chapters (Next lesson walks this order).
ORDER = ["basics", "leadplacement", "waves", "rate", "normal", "compare", "atrial", "ventricular",
         "heartblocks", "axis", "conduction", "wpw", "paced",
         "chambers", "ischemia", "mimics", "electrolytes", "qt", "guided"]
lessons.sort(key=lambda l: ORDER.index(l["slug"]))
for i, l in enumerate(lessons):
    l["position"] = i + 1

# Chapters for the Learn list (R1).
CHAPTERS = [
    {"title": "Foundations", "tone": "cyan", "slugs": ["basics", "leadplacement", "waves"]},
    {"title": "Rate & rhythm", "tone": "rose", "slugs": ["rate", "normal", "compare", "atrial", "ventricular"]},
    {"title": "Conduction & axis", "tone": "violet", "slugs": ["heartblocks", "axis", "conduction", "wpw", "paced"]},
    {"title": "Clinical patterns", "tone": "amber", "slugs": ["chambers", "ischemia", "mimics", "electrolytes", "qt", "guided"]},
]
assert sorted(s for c in CHAPTERS for s in c["slugs"]) == sorted(l["slug"] for l in lessons)

# --------------------------------------------------------------- home + write
HOME = {
    "schema": SCHEMA,
    "title": "Interactive ECG lessons",
    "subtitle": "Learn by touching, playing, comparing and measuring ECGs. Every module is a mini-workspace, not a static explanation.",
    "chip": "{count} modules",
    "nextLabel": "Next module",
    "backLabel": "All lessons",
    "completedLabel": "✓ Completed",
    # Q1 (2026-11-24): show the source's own button next to "Next module" on every lesson.
    "markComplete": {"todo": "Mark lesson complete", "done": "Lesson completed",
                     "toastDone": "Lesson marked completed", "toastAgain": "Already completed",
                     "shortTodo": "Mark complete", "shortDone": "Completed"},
    "disclaimer": "For medical education only. All tracings are synthesized and are not clinical-grade ECGs. This app does not diagnose, triage, or replace clinical assessment.",
    "images": IMAGES,
    "chapters": CHAPTERS,
    # Step labels for lesson style B (R2/R4).
    "steps": {"explore": "Explore", "learn": "Learn", "recap": "Recap", "next": "Next", "nextLesson": "Next lesson", "back": "Back"},
}

# Quick Quiz: illustrated strips from these lessons, mixed with the real ECGs
# (docs/ecg/ECG_LEARN_PLAN.md "Practice + Quiz"). They fill what open datasets
# lack. (lesson, step heading, strip title or None, lead, quiz answer, topic)
QUIZ_STRIPS = [
    ("atrial", "Junctional rhythm", None, "II", "Junctional rhythm", "Atrial Arrhythmias"),
    ("atrial", "Atrial ectopic beat", None, "II", "Atrial ectopic beats", "Atrial Arrhythmias"),
    ("ventricular", "Ventricular escape rhythm", None, "II", "Ventricular escape rhythm", "Ventricular Arrhythmias"),
    ("ventricular", "Accelerated idioventricular rhythm (AIVR)", None, "II", "Accelerated idioventricular rhythm", "Ventricular Arrhythmias"),
    ("ventricular", "Asystole", None, "II", "Asystole", "Ventricular Arrhythmias"),
    ("heartblocks", "2:1 AV block", None, "II", "2:1 AV block", "Conduction Blocks"),
    ("heartblocks", "High-grade AV block", None, "II", "High-grade AV block", "Conduction Blocks"),
    ("wpw", "The pre-excitation pattern", "Pre-excitation", "II", "WPW pattern", "Conduction Blocks"),
    ("wpw", "AF with pre-excitation", None, "II", "AF with pre-excitation", "Supraventricular Tachycardias"),
    ("paced", "Atrial pacing", None, "II", "Atrial pacing", "Conduction Blocks"),
    ("paced", "Dual-chamber pacing", None, "V1", "Dual-chamber pacing", "Conduction Blocks"),
    ("paced", "Failure to capture", None, "V1", "Pacemaker failure to capture", "Conduction Blocks"),
    ("ischemia", "How an infarct evolves", "Minutes: hyperacute T waves", "V3", "Hyperacute T waves", "Ischemia & Myocardial Infarction"),
    ("ischemia", "Right ventricular infarction", None, "V4R", "Right ventricular infarction", "Ischemia & Myocardial Infarction"),
    ("mimics", "Digoxin effect", None, "V5", "Digoxin effect", "Drug / QT Abnormalities"),
    ("mimics", "Hypothermia", None, "II", "Hypothermia (J waves)", "Electrolyte & Metabolic Changes"),
    ("mimics", "Brugada pattern (type 1)", None, "V1", "Brugada pattern", "Ischemia & Myocardial Infarction"),
    ("electrolytes", "Hyperkalaemia", "Early: peaked T waves", "V3", "Hyperkalaemia (peaked T waves)", "Electrolyte & Metabolic Changes"),
    ("electrolytes", "Hyperkalaemia", "Severe: sine-wave pattern", "V3", "Severe hyperkalaemia (sine wave)", "Electrolyte & Metabolic Changes"),
    ("electrolytes", "Hypokalaemia", None, "V2", "Hypokalaemia", "Electrolyte & Metabolic Changes"),
    ("electrolytes", "Calcium", "High calcium", "II", "Hypercalcaemia", "Electrolyte & Metabolic Changes"),
    ("electrolytes", "Calcium", "Low calcium", "II", "Hypocalcaemia", "Electrolyte & Metabolic Changes"),
    ("qt", "QTc limits", None, "II", "Long QT", "Drug / QT Abnormalities"),
]


def quiz_strips():
    by_slug = {l["slug"]: l for l in lessons}
    out = []
    for slug, heading, title, lead, dx, topic in QUIZ_STRIPS:
        found = []

        def walk(v, h=""):
            if isinstance(v, dict):
                h = v.get("heading", h) if isinstance(v.get("heading"), str) else h
                if isinstance(v.get("pattern"), dict) and v.get("lead") == lead and h == heading \
                        and (title is None or v.get("title") == title):
                    found.append(v)
                for x in v.values():
                    walk(x, h)
            elif isinstance(v, list):
                for x in v:
                    walk(x, h)

        walk(by_slug[slug]["content"])
        assert len(found) >= 1, f"quiz strip not found: {slug} / {heading} / {title} / {lead}"
        b = found[0]
        out.append({"id": f"strip-{slug}-{len(out) + 1}", "dx": dx, "topic": topic,
                    "lead": lead, "note": b.get("note", ""), "pattern": b["pattern"]})
    return out


HOME["quizStrips"] = quiz_strips()
# Quiz choices that could both be right for one ECG never appear together
# (the answer's group-mates are left out of its wrong choices).
HOME["quizConflicts"] = [
    ["Normal ECG", "Normal sinus rhythm", "Sinus arrhythmia", "Early repolarisation"],
    ["Supraventricular tachycardia", "AVNRT", "AVRT", "Atrial tachycardia", "Atrial flutter"],
    ["Ventricular ectopic beats", "Ventricular bigeminy", "Ventricular trigeminy", "Ventricular quadrigeminy"],
    ["Ventricular tachycardia", "Non-sustained VT", "Ventricular flutter", "Accelerated idioventricular rhythm", "AF with pre-excitation"],
    ["Atrial fibrillation", "AF with pre-excitation", "Digoxin effect", "Low QRS voltage", "Incomplete RBBB", "Left axis deviation"],
    ["Complete heart block", "Junctional rhythm", "Paced rhythm", "Ventricular escape rhythm", "High-grade AV block"],
    ["First-degree AV block", "Mobitz I (Wenckebach)", "2:1 AV block", "High-grade AV block"],
    ["Left axis deviation", "Bifascicular block", "Left bundle branch block"],
    ["Right bundle branch block", "Incomplete RBBB", "Bifascicular block"],
    ["Anterior STEMI", "Anterior MI, evolving", "Hyperacute T waves", "Hyperkalaemia (peaked T waves)", "Early repolarisation"],
    ["Inferior STEMI", "Inferolateral STEMI", "Right ventricular infarction", "Pericarditis pattern"],
    ["Long QT", "Hypocalcaemia", "Hypokalaemia", "Ischaemic T-wave inversion"],
    ["Hypercalcaemia", "Digoxin effect"],
    ["Paced rhythm", "Atrial pacing", "Dual-chamber pacing", "Pacemaker failure to capture"],
    ["Left ventricular hypertrophy", "Sinus tachycardia"],
    ["WPW pattern", "Sinus arrhythmia", "Sinus bradycardia"],
    ["Old anterior MI", "Low QRS voltage"],
    ["Severe hyperkalaemia (sine wave)", "Ventricular tachycardia", "Ventricular flutter"],
]

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    assert len(lessons) == 19 and len({l["slug"] for l in lessons}) == 19
    for old in os.listdir(OUT):  # positions change: clear old numbered files
        if old.endswith(".json"):
            os.remove(os.path.join(OUT, old))
    for l in lessons:
        with open(os.path.join(OUT, f"{l['position']:02d}-{l['slug']}.json"), "w") as f:
            json.dump(l, f, ensure_ascii=False, indent=2)
            f.write("\n")
    with open(os.path.join(OUT, "00-home.json"), "w") as f:
        json.dump(HOME, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"wrote {len(lessons)} lessons + home to {OUT}")


# ------------------------------------------------------------- import SQL
# Guarded: creates the tables if missing, upserts by slug (adds/updates only,
# never deletes), then raises content_version so phones and the server's
# in-memory bundle pick it up within 30 s (no restart).
def sql_str(text):
    return "'" + text.replace("\\", "\\\\").replace("'", "\\'") + "'"


def write_sql(path):
    out = ["-- ECG Learn lessons import (generated by docs/ecg/build_lessons.py — do not edit by hand)",
           "-- Safe to run more than once. Adds/updates by slug; deletes nothing.",
           "SET NAMES utf8mb4;",
           """CREATE TABLE IF NOT EXISTS ecg_learn_lessons (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(40) NOT NULL,
  position INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  title VARCHAR(120) NOT NULL,
  short_text VARCHAR(255) NOT NULL DEFAULT '',
  icon VARCHAR(30) NOT NULL DEFAULT 'pulse',
  tone VARCHAR(20) NOT NULL DEFAULT 'blue',
  doc_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_ecg_learn_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;""",
           "START TRANSACTION;"]
    for l in lessons:
        doc = json.dumps(l["content"], ensure_ascii=False, separators=(",", ":"))
        out.append(
            "INSERT INTO ecg_learn_lessons (slug, position, is_active, title, short_text, icon, tone, doc_json) VALUES ("
            + ", ".join([sql_str(l["slug"]), str(l["position"]), "1", sql_str(l["title"]), sql_str(l["short"]),
                         sql_str(l["icon"]), sql_str(l["tone"]), sql_str(doc)])
            + ")\n  ON DUPLICATE KEY UPDATE position = VALUES(position), title = VALUES(title), short_text = VALUES(short_text),"
              " icon = VALUES(icon), tone = VALUES(tone), doc_json = VALUES(doc_json);")
    home = json.dumps(HOME, ensure_ascii=False, separators=(",", ":"))
    out.append("INSERT INTO system_settings (setting_key, setting_value) VALUES ('ecg_learn_home', "
               + sql_str(home) + ")\n  ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);")
    out.append("INSERT INTO system_settings (setting_key, setting_value) VALUES ('content_version', '2')\n"
               "  ON DUPLICATE KEY UPDATE setting_value = CAST(setting_value AS UNSIGNED) + 1;")
    out.append("COMMIT;")
    with open(path, "w") as f:
        f.write("\n".join(out) + "\n")


def media_row(upload_dir, slot, mime, data, ext):
    """Writes <upload_dir>/<slot>-<12 hex>.<ext> (copy that folder to the
    server's backend/uploads/ecg) and returns the row: name, type and size
    only — the bytes stay in the file."""
    import hashlib
    name = f"{slot}-{hashlib.sha256(data).hexdigest()[:12]}.{ext}"
    os.makedirs(upload_dir, exist_ok=True)
    open(os.path.join(upload_dir, name), "wb").write(data)
    return (f"INSERT INTO ecg_learn_images (slot, mime, data, byte_size, file_path) VALUES ('{slot}', '{mime}', '', {len(data)}, 'ecg/{name}')\n"
            "  ON DUPLICATE KEY UPDATE mime = VALUES(mime), data = '', byte_size = VALUES(byte_size), file_path = VALUES(file_path);")


def write_image_sql(path, slots, raw=None):
    """slots = {slot: png_path}. Re-encodes to WebP (1200 px wide) and writes hex."""
    from PIL import Image
    import io
    out = ["-- ECG Learn images (generated by docs/ecg/build_lessons.py). Safe to re-run.",
           """CREATE TABLE IF NOT EXISTS ecg_learn_images (
  slot VARCHAR(40) NOT NULL PRIMARY KEY,
  mime VARCHAR(40) NOT NULL,
  data LONGBLOB NOT NULL,
  byte_size INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;""",
           "SET @c := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'ecg_learn_images' AND column_name = 'file_path');\n"
               "SET @s := IF(@c = 0, 'ALTER TABLE ecg_learn_images ADD COLUMN file_path VARCHAR(255) NULL', 'SELECT 1');\n"
               "PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;"]
    upload_dir = os.path.join(os.path.dirname(path), os.pardir, "uploads", "ecg")
    for slot, src in slots.items():
        im = Image.open(src).convert("RGB")
        if im.width > 1200:
            im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=82, method=6)
        data = buf.getvalue()
        out.append(media_row(upload_dir, slot, "image/webp", data, "webp"))
        print(f"  image {slot}: {len(data)//1024} KB webp")
    for slot, src in (raw or {}).items():
        data = open(src, "rb").read()  # ECG1 binary (real ECG), served as-is
        out.append(f"INSERT INTO ecg_learn_images (slot, mime, data, byte_size) VALUES ('{slot}', 'application/octet-stream', 0x{data.hex()}, {len(data)})\n"
                   "  ON DUPLICATE KEY UPDATE mime = VALUES(mime), data = VALUES(data), byte_size = VALUES(byte_size);")
    print(f"  real ECGs: {len(raw or {})}")
    out.append("INSERT INTO system_settings (setting_key, setting_value) VALUES ('content_version', '2')\n"
               "  ON DUPLICATE KEY UPDATE setting_value = CAST(setting_value AS UNSIGNED) + 1;")
    with open(path, "w") as f:
        f.write("\n".join(out) + "\n")


if __name__ == "__main__":
    # Bulky files live outside the repo (owner, 2026-11-29).
    data = os.environ.get("ECG_DATA") or os.path.expanduser("~/Desktop/data xyn/ecg/ECG files")
    os.makedirs(os.path.join(data, "sql"), exist_ok=True)
    write_sql(os.path.join(data, "sql", "ecg-learn-import.sql"))
    # Only images that passed the medical check (plan §5: C6 chest redrawn 2026-11-25).
    img = os.path.join(data, "lesson images")
    slots = {"limb": os.path.join(img, "limb-lead-placement.png"), "chest": os.path.join(img, "chest-lead-placement.png")}
    if os.path.exists(os.path.join(img, "heart-territories.png")):
        slots["territories"] = os.path.join(img, "heart-territories.png")
    write_image_sql(os.path.join(data, "sql", "ecg-learn-images.sql"), slots)
    print("wrote ecg-learn-import.sql + ecg-learn-images.sql")
