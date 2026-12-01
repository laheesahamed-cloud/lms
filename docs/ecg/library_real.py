"""ECG Library real ECGs (docs/ecg/ECG_LEARN_PLAN.md "Library real ECGs").

96 PTB-XL records (CC BY 4.0), each look-checked against its PTB-XL label,
the cardiologist's report and the tracing; rates, ST levels and voltages were
measured on the record (scratchpad meas100.json / stmeas.py).

Builds:
  <DATA>/tracings/real-<id>.ecg          ECG2 data (lossless, gzip of sample differences)
  <DATA>/pictures/real-<id>-p.webp       12-lead picture, 1200 px, WebP 85 (card image)
  <DATA>/sql/ecg-library-real.sql          guarded: data + pictures into
                                         ecg_learn_images, cards into ecg_cards
                                         (insert only when no card shows that
                                         ECG's picture yet; never deletes)

usage: python3 library_real.py <ptbxl rec dir> <incart dir> <chapman dir> [<mimic dir>]
DATA = $ECG_DATA or ~/Desktop/data xyn/ecg/ECG files. Records already converted are reused; REBUILD=1 redoes them.
(not -I: it needs the wfdb package from the user site)
"""
import io, json, os, struct, sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
# Bulky files live outside the repo (owner, 2026-11-29): tracings, pictures, SQL.
DATA = os.environ.get("ECG_DATA") or os.path.expanduser("~/Desktop/data xyn/ecg/ECG files")
PIC_WIDTH, PIC_QUALITY = 1200, 85
from convert_ptbxl import UV, convert, load  # noqa: E402

BASICS, NORMAL, RATE, ATRIAL, SVT, VENT, COND, MI, CHAMBER, ELEC, DRUG = 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13
# The SQL finds each topic by its title (ids can differ between databases).
TOPIC_TITLES = {3: "Basics of Ecg", 4: "Normal Ecg", 5: "Rate and Rhythm abnormalities", 6: "Atrial Arrhythmias",
                7: "Supraventricular Tachycardias", 8: "Ventricular Arrhythmias", 9: "Conduction Blocks",
                10: "Ischemia & Myocardial Infarction", 11: "Axis & Chamber Abnormalities",
                12: "Electrolyte & Metabolic Changes", 13: "Drug / QT Abnormalities"}
PACED = {1641, 1674, 14609}

# Teaching points added after each card's tracing points (slot -> [[label, text]]),
# 2026-11-30: what the finding means, causes and next steps. Medical review done.
TEACHING = json.load(open(os.path.join(HERE, "library-teaching.json")))


def all_points(slot, points):
    return list(points) + [tuple(p) for p in TEACHING.get(slot, [])]

# Quiz answer for each card title (Quick Quiz choices; the Practice reveal shows the title).
DX = {
    "A normal 12-lead to learn the layout": "Normal ECG", "Normal 12-lead: R-wave progression": "Normal ECG",
    "Normal ECG": "Normal ECG", "Normal ECG in a 5-year-old": "Normal ECG", "Normal ECG in a teenager": "Normal ECG",
    "Normal ECG in a young adult": "Normal ECG", "Normal sinus rhythm": "Normal sinus rhythm",
    "Normal variant: T inversion in III and V1": "Normal ECG", "Early repolarisation in a teenager": "Early repolarisation",
    "Sinus arrhythmia": "Sinus arrhythmia", "Sinus bradycardia": "Sinus bradycardia",
    "Sinus bradycardia in a young adult": "Sinus bradycardia", "Sinus bradycardia in an older adult": "Sinus bradycardia",
    "Sinus tachycardia": "Sinus tachycardia", "Sinus tachycardia in a young adult": "Sinus tachycardia",
    "Sinus tachycardia, just over 100": "Sinus tachycardia",
    "Atrial ectopic beats": "Atrial ectopic beats", "Atrial ectopics in trigeminy": "Atrial ectopic beats",
    "Atrial fibrillation": "Atrial fibrillation", "Atrial fibrillation with incomplete RBBB": "Atrial fibrillation",
    "Atrial fibrillation with left axis deviation": "Atrial fibrillation", "Atrial fibrillation, fast rate": "Atrial fibrillation",
    "Atrial fibrillation, slow rate": "Atrial fibrillation", "Atrial fibrillation, very irregular": "Atrial fibrillation",
    "Atrial flutter with 2:1 block": "Atrial flutter", "Atrial flutter with 4:1 block": "Atrial flutter",
    "Atrial flutter with variable block": "Atrial flutter", "Regular narrow tachycardia: flutter 2:1": "Atrial flutter",
    "AV nodal re-entry tachycardia (AVNRT)": "AVNRT", "AV re-entry tachycardia (AVRT)": "AVRT",
    "AV re-entry tachycardia (AVRT), very fast": "AVRT", "Atrial tachycardia": "Atrial tachycardia",
    "Supraventricular tachycardia": "Supraventricular tachycardia",
    "Supraventricular tachycardia in a young adult": "Supraventricular tachycardia",
    "A single PVC": "Ventricular ectopic beats", "PVCs": "Ventricular ectopic beats",
    "Ventricular ectopic beats (PVCs)": "Ventricular ectopic beats", "Ventricular bigeminy": "Ventricular bigeminy",
    "Ventricular bigeminy, large PVCs": "Ventricular bigeminy", "Ventricular trigeminy": "Ventricular trigeminy",
    "Ventricular quadrigeminy": "Ventricular quadrigeminy", "Non-sustained ventricular tachycardia": "Non-sustained VT",
    "Ventricular tachycardia (sustained, monomorphic)": "Ventricular tachycardia",
    "Ventricular fibrillation": "Ventricular fibrillation", "Ventricular flutter": "Ventricular flutter",
    "First-degree AV block": "First-degree AV block", "Second-degree AV block, Mobitz I": "Mobitz I (Wenckebach)",
    "Second-degree AV block, Mobitz I (Wenckebach)": "Mobitz I (Wenckebach)",
    "Third-degree (complete) AV block": "Complete heart block", "Complete heart block, narrow escape": "Complete heart block",
    "Complete heart block, ventricular escape": "Complete heart block", "Complete heart block, paced": "Paced rhythm",
    "Junctional escape rhythm": "Junctional rhythm", "Right bundle branch block": "Right bundle branch block",
    "Incomplete right bundle branch block": "Incomplete RBBB", "Left bundle branch block": "Left bundle branch block",
    "Left bundle branch block with left axis": "Left bundle branch block",
    "Bifascicular block (RBBB + LAFB)": "Bifascicular block", "Wolff–Parkinson–White pattern": "WPW pattern",
    "Wolff–Parkinson–White pattern (positive delta in V1)": "WPW pattern", "Ventricular paced rhythm": "Paced rhythm",
    "Inferior STEMI": "Inferior STEMI", "Early inferior STEMI": "Inferior STEMI",
    "Inferolateral STEMI with posterior involvement": "Inferolateral STEMI", "Anterior STEMI": "Anterior STEMI",
    "Anterior MI": "Anterior STEMI", "Anterior MI, recent": "Anterior MI, evolving",
    "Anterior (anteroseptal) MI, evolving": "Anterior MI, evolving", "Old inferior MI": "Old inferior MI",
    "Old anterior MI": "Old anterior MI", "Old anteroseptal MI": "Old anterior MI",
    "Ischaemic T-wave inversion": "Ischaemic T-wave inversion",
    "Widespread ST elevation (pericarditis pattern)": "Pericarditis pattern",
    "Left axis deviation": "Left axis deviation", "Left axis deviation (LAFB)": "Left axis deviation",
    "Left axis deviation in a young adult": "Left axis deviation", "Right axis deviation": "Right axis deviation",
    "Left ventricular hypertrophy": "Left ventricular hypertrophy",
    "Left ventricular hypertrophy (voltage)": "Left ventricular hypertrophy",
    "LVH by voltage in a young adult": "Left ventricular hypertrophy",
    "LVH with repolarisation changes": "Left ventricular hypertrophy",
    "Right ventricular hypertrophy": "Right ventricular hypertrophy",
    "Low QRS voltage": "Low QRS voltage", "Low QRS voltage in the limb leads": "Low QRS voltage",
    "Tall, peaked T waves (hyperkalaemia pattern)": "Hyperkalaemia (peaked T waves)",
    "Digoxin effect": "Digoxin effect", "Digoxin effect (AF on digoxin)": "Digoxin effect",
    "Long QT": "Long QT", "Long QT with deep T-wave inversion": "Long QT",
}


def dx_of(title):
    return DX[title]  # KeyError = a new card title needs its quiz answer above


# (record, topic, title, focus leads ("rhythm" = open on the rhythm strip), gain, points)
CARDS = [
    # ── Basics of ECG ──
    (3779, BASICS, "A normal 12-lead to learn the layout", ["II"], 1, [
        ("Layout", "Three rows of four leads, 2.5 s each: I, II, III · aVR, aVL, aVF · V1–V3 · V4–V6. The long strip at the bottom is lead II for 10 s."),
        ("Rate", "About 63 bpm, regular."),
        ("Normal signs", "Upright P and QRS in I and II; aVR is negative; R waves grow from V1 to V5.")]),
    (18055, BASICS, "Normal 12-lead: R-wave progression", ["V1", "V2", "V3", "V4", "V5", "V6"], 1, [
        ("Chest leads", "Small r and deep S in V1–V2; the R grows and the S shrinks towards V5–V6."),
        ("Transition", "R and S are about equal around V3–V4."),
        ("Rate", "About 70 bpm, regular.")]),
    # ── Normal ECG ──
    (317, NORMAL, "Normal sinus rhythm", ["II"], 1, [
        ("Rate", "About 65 bpm and regular."),
        ("P waves", "Upright in lead II, one before every QRS."),
        ("QRS and ST", "Narrow QRS; ST segments on the baseline.")]),
    (18460, NORMAL, "Normal ECG", ["II"], 1, [
        ("Rate", "About 62 bpm, regular."),
        ("P–QRS–T", "Every P is followed by a narrow QRS and an upright T in I, II and V4–V6."),
        ("aVR", "Everything points down in aVR — normal.")]),
    (11698, NORMAL, "Normal ECG in a young adult", ["V2", "V5"], 1, [
        ("Rate", "About 69 bpm, regular."),
        ("Voltage", "Tall chest-lead complexes are common in young, slim people and are not LVH on their own."),
        ("Otherwise", "Normal P waves, intervals and ST segments.")]),
    (13806, NORMAL, "Normal ECG in a teenager", ["II"], 1, [
        ("Rate", "About 66 bpm, regular."),
        ("Shape", "Upright P, narrow QRS and upright T in II; tall R waves in V4–V6."),
        ("Otherwise", "Normal.")]),
    (9971, NORMAL, "Normal variant: T inversion in III and V1", ["III", "V1"], 1, [
        ("T waves", "Inverted in III and V1 — both can be normal."),
        ("Rest", "Upright T waves in I, II and V3–V6; normal QRS and ST."),
        ("Rate", "About 77 bpm, sinus rhythm.")]),
    # ── Rate and rhythm ──
    (12, RATE, "Sinus bradycardia", ["II"], 1, [
        ("Rate", "About 48 bpm — under 60."),
        ("Rhythm", "Regular, with a P wave before every QRS.")]),
    (11247, RATE, "Sinus bradycardia", ["II"], 1, [
        ("Rate", "About 47 bpm — under 60."),
        ("P waves", "Upright in II, one before every QRS.")]),
    (2339, RATE, "Sinus bradycardia in an older adult", ["II"], 1, [
        ("Rate", "About 49 bpm."),
        ("Rhythm", "Regular sinus rhythm: same P shape and PR every beat.")]),
    (17388, RATE, "Sinus bradycardia in a young adult", ["II"], 1, [
        ("Rate", "About 47 bpm."),
        ("Context", "Common and normal in fit young people.")]),
    (698, RATE, "Sinus tachycardia", ["II"], 1, [
        ("Rate", "About 113 bpm — over 100."),
        ("Rhythm", "Regular, with a P wave still in front of every QRS.")]),
    (6443, RATE, "Sinus tachycardia", ["II"], 1, [
        ("Rate", "About 109 bpm."),
        ("P waves", "Clear upright P waves before every QRS in II.")]),
    (3420, RATE, "Sinus tachycardia", ["II"], 1, [
        ("Rate", "About 113 bpm."),
        ("Rhythm", "Regular, with a P wave before every QRS.")]),
    (1329, RATE, "Sinus tachycardia", ["II"], 1, [
        ("Rate", "About 103 bpm."),
        ("P waves", "Upright in II before each QRS.")]),
    (12411, RATE, "Sinus tachycardia, just over 100", ["II"], 1, [
        ("Rate", "About 101 bpm."),
        ("Rhythm", "Regular sinus rhythm.")]),
    (8594, RATE, "Sinus tachycardia in a young adult", ["II"], 1, [
        ("Rate", "About 101 bpm."),
        ("Rhythm", "Regular, P before every QRS.")]),
    (13647, RATE, "Sinus arrhythmia", ["rhythm", "II"], 1, [
        ("Rhythm", "The RR interval changes gradually (about 0.70–0.94 s) with breathing."),
        ("P waves", "Same shape every beat — it is still sinus."),
        ("Context", "Normal, especially in the young.")]),
    (149, RATE, "Sinus arrhythmia", ["rhythm", "II"], 1, [
        ("Rhythm", "RR varies from about 0.67 to 1.0 s."),
        ("P waves", "Identical before every QRS.")]),
    # ── Atrial arrhythmias ──
    (8215, ATRIAL, "Atrial fibrillation", ["II"], 1, [
        ("Rhythm", "Irregularly irregular — no two RR intervals match."),
        ("Baseline", "No P waves; a fine, wavy fibrillation baseline instead."),
        ("Rate", "About 80 bpm (controlled).")]),
    (12147, ATRIAL, "Atrial fibrillation, fast rate", ["rhythm", "II"], 1, [
        ("Rhythm", "Irregularly irregular; RR from about 0.39 to 0.86 s."),
        ("Rate", "About 103 bpm."),
        ("P waves", "None.")]),
    (2673, ATRIAL, "Atrial fibrillation, fast rate", ["rhythm", "II"], 1, [
        ("Rate", "About 128 bpm — rapid ventricular response."),
        ("Rhythm", "Irregularly irregular, no P waves.")]),
    (2035, ATRIAL, "Atrial fibrillation", ["II", "V1"], 1, [
        ("Rhythm", "Irregular RR intervals."),
        ("Baseline", "Wavy fibrillation waves, no P waves."),
        ("Rate", "About 91 bpm.")]),
    (866, ATRIAL, "Atrial fibrillation with incomplete RBBB", ["II", "V1"], 1, [
        ("Rhythm", "Irregularly irregular, about 92 bpm."),
        ("V1", "Small rSr′ — incomplete right bundle branch block.")]),
    (13911, ATRIAL, "Atrial fibrillation, slow rate", ["rhythm", "II"], 1, [
        ("Rate", "About 62 bpm."),
        ("Rhythm", "Still irregular (RR about 0.77–1.06 s) with no P waves — AF even when slow.")]),
    (16016, ATRIAL, "Atrial fibrillation, very irregular", ["rhythm", "II"], 1, [
        ("Rhythm", "RR varies widely, from about 0.66 to 1.73 s."),
        ("P waves", "None; low limb-lead voltage.")]),
    (17794, ATRIAL, "Atrial fibrillation with left axis deviation", ["II", "aVF"], 1, [
        ("Rhythm", "Irregularly irregular, about 74 bpm, no P waves."),
        ("Axis", "Negative QRS in II, III and aVF — left axis deviation.")]),
    (23, ATRIAL, "Atrial flutter with 2:1 block", ["II", "III", "aVF"], 1, [
        ("Flutter waves", "Sawtooth baseline in II, III and aVF."),
        ("Conduction", "Two flutter waves for every QRS (2:1)."),
        ("Rate", "Ventricular rate about 128 bpm; the atrial rate is twice that.")]),
    (12986, ATRIAL, "Atrial flutter with 2:1 block", ["II", "III", "aVF"], 1, [
        ("Rate", "About 151 bpm and regular — think flutter 2:1 at about 150."),
        ("Flutter waves", "Sawtooth in II, III and aVF."),
        ("Also", "Incomplete RBBB.")]),
    (6179, ATRIAL, "Atrial flutter with variable block", ["II"], 1, [
        ("Rhythm", "RR changes (about 0.46–0.71 s) because the block ratio varies."),
        ("Flutter waves", "Regular flutter waves between the QRS complexes in II.")]),
    (16401, ATRIAL, "Atrial flutter with 4:1 block", ["II", "III", "aVF"], 1, [
        ("Flutter waves", "Four sawtooth waves for each QRS, clearest in II, III and aVF."),
        ("Rate", "Ventricular rate about 66 bpm.")]),
    (4478, ATRIAL, "Atrial ectopic beats", ["rhythm", "II"], 1, [
        ("Early beats", "Narrow QRS complexes that come early — atrial (supraventricular) ectopics."),
        ("Pause", "A short pause follows each early beat.")]),
    (16425, ATRIAL, "Atrial ectopics in trigeminy", ["rhythm", "II"], 1, [
        ("Pattern", "Two normal beats, then an early narrow beat — repeating."),
        ("QRS", "The early beat's QRS looks like the normal ones (supraventricular).")]),
    # ── SVTs ──
    (2051, SVT, "Supraventricular tachycardia", ["II"], 1, [
        ("Rate", "About 155 bpm and perfectly regular."),
        ("QRS", "Narrow."),
        ("P waves", "Not seen clearly — hidden in or just after the QRS.")]),
    (3134, SVT, "Supraventricular tachycardia", ["II"], 1, [
        ("Rate", "About 169 bpm, regular."),
        ("QRS", "Narrow, with no visible P waves.")]),
    (7889, SVT, "Supraventricular tachycardia", ["II", "V1"], 1, [
        ("Rate", "About 160 bpm, regular, narrow QRS."),
        ("ST", "Some ST depression — common during a fast tachycardia.")]),
    (8818, SVT, "Supraventricular tachycardia in a young adult", ["II"], 1, [
        ("Rate", "About 141 bpm, regular."),
        ("QRS", "Narrow.")]),
    (1173, SVT, "Regular narrow tachycardia: flutter 2:1", ["II", "III", "aVF"], 1, [
        ("Rate", "About 165 bpm, perfectly regular."),
        ("Clue", "Flutter waves in II, III and aVF — a regular narrow tachycardia can be flutter with 2:1 block.")]),
    # ── Ventricular arrhythmias ──
    (17300, VENT, "Ventricular ectopic beats (PVCs)", ["rhythm", "II"], 1, [
        ("PVC", "Two early, wide, oddly shaped beats with no P wave in front."),
        ("Pause", "A longer pause follows each one.")]),
    (10291, VENT, "Ventricular ectopic beats (PVCs)", ["rhythm", "II"], 1, [
        ("PVC", "Early wide beats; their T wave points the opposite way to the QRS."),
        ("Rest", "Sinus rhythm in between.")]),
    (18969, VENT, "A single PVC", ["rhythm", "II"], 1, [
        ("PVC", "One early, wide QRS with a deep opposite T wave."),
        ("Pause", "The next sinus beat comes after a longer pause.")]),
    (8569, VENT, "PVCs", ["rhythm", "II"], 1, [
        ("PVC", "Tall, wide early beats in II, III and aVF."),
        ("Rest", "Narrow sinus beats between them.")]),
    (628, VENT, "Ventricular bigeminy", ["II"], 1, [
        ("Pattern", "Every second beat is a premature ventricular complex (PVC)."),
        ("PVC", "Early, wide, bizarre QRS with no P wave in front; the T wave points the opposite way."),
        ("Pause", "A longer pause follows each PVC.")]),
    (4079, VENT, "Ventricular bigeminy", ["rhythm", "II"], 1, [
        ("Pattern", "Normal beat, PVC, normal beat, PVC…"),
        ("PVC", "Wide and early, followed by a pause.")]),
    (10355, VENT, "Ventricular bigeminy", ["rhythm", "II"], 1, [
        ("Pattern", "Every other beat is a wide PVC."),
        ("Coupling", "Each PVC comes the same short time after the beat before it.")]),
    (14501, VENT, "Ventricular bigeminy", ["V1", "V2", "V3"], 1, [
        ("Pattern", "Alternating narrow and wide beats, clearest in V1–V3."),
        ("PVC", "Wide, with no P wave in front.")]),
    (8872, VENT, "Ventricular bigeminy, large PVCs", ["rhythm", "II"], 1, [
        ("PVC", "Very large, wide complexes after each sinus beat."),
        ("T wave", "Points the opposite way to the PVC's QRS.")]),
    (16356, VENT, "Ventricular trigeminy", ["rhythm", "II"], 1, [
        ("Pattern", "Two normal beats, then a wide PVC — repeating."),
        ("PVC", "Tall, wide and early in II, III and aVF.")]),
    (9266, VENT, "Ventricular quadrigeminy", ["rhythm", "II"], 1, [
        ("Pattern", "Three normal beats, then a PVC — every fourth beat."),
        ("PVCs", "Same shape each time (uniform)."),
        ("Rate", "Sinus tachycardia in between.")]),
    # ── Conduction blocks ──
    (3496, COND, "First-degree AV block", ["V1", "II"], 1, [
        ("PR interval", "About 0.30 s — longer than 0.20 s (5 small squares)."),
        ("Conduction", "Every P wave is followed by a QRS; no beats are dropped.")]),
    (4780, COND, "First-degree AV block", ["II"], 1, [
        ("PR interval", "About 0.24 s — over 0.20 s."),
        ("Rest", "Otherwise normal; rate about 56 bpm.")]),
    (14009, COND, "Second-degree AV block, Mobitz I (Wenckebach)", ["rhythm", "V1"], 2, [
        ("Group beating", "Runs of beats, each run ended by a pause."),
        ("Dropped beat", "In each pause a P wave arrives on time but has no QRS after it."),
        ("PR interval", "Shortest after a pause, then longer with each beat (about 0.22 → 0.28 s). Small here: look at V1 with Gain ×2.")]),
    (959, COND, "Third-degree (complete) AV block", ["rhythm", "II"], 2, [
        ("Atria", "P waves regular at about 98 per minute."),
        ("Ventricles", "Slow, regular escape rhythm at about 40 bpm."),
        ("No link", "The PR keeps changing — P waves march through the QRS complexes.")]),
    (621, COND, "Right bundle branch block", ["V1", "I", "V6"], 1, [
        ("V1", "rSR′ (an 'M' shape) with an inverted T wave."),
        ("I and V6", "Wide, slurred S wave."),
        ("QRS", "120 ms or more.")]),
    (13015, COND, "Right bundle branch block", ["V1", "V6"], 1, [
        ("V1", "rSR′ with a tall R′."),
        ("I and V6", "Broad S wave.")]),
    (13100, COND, "Right bundle branch block", ["V1", "I"], 1, [
        ("V1", "rSR′."),
        ("Lead I", "Wide S wave.")]),
    (17167, COND, "Incomplete right bundle branch block", ["V1"], 1, [
        ("V1", "Small rSr′."),
        ("QRS", "Under 120 ms — so incomplete; often a normal finding.")]),
    (286, COND, "Left bundle branch block", ["V1", "I", "V6"], 1, [
        ("V1", "Deep, wide negative complex."),
        ("I and V6", "Broad, notched R wave with no septal q wave."),
        ("ST–T", "Points the opposite way to the QRS — expected in LBBB.")]),
    (8332, COND, "Left bundle branch block", ["V1", "I", "aVL", "V6"], 1, [
        ("V1–V3", "Deep, wide QS complexes."),
        ("I and aVL", "Broad, notched R waves."),
        ("Axis", "Left axis deviation.")]),
    (5871, COND, "Left bundle branch block", ["V1", "V6"], 1, [
        ("V1–V3", "Deep, wide negative complexes with ST elevation that follows from the LBBB."),
        ("V5–V6", "Broad R waves with ST depression and T inversion.")]),
    (13115, COND, "Bifascicular block (RBBB + LAFB)", ["V1", "I", "II", "aVF"], 1, [
        ("V1", "rSR′ — right bundle branch block."),
        ("Limb leads", "Positive in I and aVL, negative in II, III and aVF — left anterior fascicular block.")]),
    (16389, COND, "Bifascicular block (RBBB + LAFB)", ["V1", "II", "aVF"], 1, [
        ("V1", "RSR′."),
        ("Axis", "Left axis deviation (deep S in II, III, aVF)."),
        ("PR", "Normal.")]),
    (2145, COND, "Wolff–Parkinson–White pattern", ["I", "aVL"], 1, [
        ("PR interval", "Short — under 0.12 s."),
        ("Delta wave", "Slurred upstroke at the start of the QRS, clearest in lead I."),
        ("QRS", "Starts early and is broadened by the delta wave.")]),
    (13415, COND, "Wolff–Parkinson–White pattern (positive delta in V1)", ["V1", "V2", "II"], 1, [
        ("PR", "Short."),
        ("Delta wave", "Slurred start to the QRS; V1–V2 are positive (tall R)."),
        ("Rhythm", "Sinus arrhythmia, about 50 bpm.")]),
    (1641, COND, "Ventricular paced rhythm", ["II", "V1"], 1, [
        ("Spikes", "A sharp pacing spike just before each QRS."),
        ("QRS", "Wide with an LBBB-like shape — the right ventricle is paced first."),
        ("Rate", "Regular at about 70 bpm.")]),
    (1674, COND, "Ventricular paced rhythm", ["V1", "II"], 1, [
        ("Spikes", "Pacing spikes before every wide QRS, easy to see in V1–V3."),
        ("Rate", "Regular, about 70 bpm.")]),
    (14609, COND, "Ventricular paced rhythm", ["II", "V1"], 1, [
        ("Spikes", "Tall pacing spikes before each QRS."),
        ("QRS", "Wide; T waves point the opposite way.")]),
    # ── Ischaemia & MI ──
    (532, MI, "Inferior STEMI", ["II", "III", "aVF", "aVL"], 1, [
        ("ST elevation", "About 2–2.5 mm in II, III and aVF."),
        ("Reciprocal", "ST depression in aVL."),
        ("Q waves", "Deep Q waves in III and aVF.")]),
    (8075, MI, "Inferior STEMI", ["II", "III", "aVF", "I", "aVL"], 1, [
        ("ST elevation", "About 1.5–2 mm in II, III and aVF."),
        ("Reciprocal", "ST depression in aVL (and slightly in I).")]),
    (12899, MI, "Early inferior STEMI", ["II", "III", "aVF", "aVL"], 1, [
        ("ST elevation", "About 1.5–3 mm in II, III and aVF."),
        ("Reciprocal", "ST depression in I and aVL (about 1–2 mm).")]),
    (2993, MI, "Inferolateral STEMI with posterior involvement", ["III", "aVF", "V2", "V3", "V6"], 1, [
        ("Inferior", "ST elevation in II, III and aVF."),
        ("Lateral", "ST elevation in V5–V6."),
        ("Posterior", "ST depression in V1–V3 (about 2.5 mm in V2–V3) — the mirror image of posterior ST elevation.")]),
    (11944, MI, "Anterior (anteroseptal) MI, evolving", ["V1", "V2", "V3", "V4"], 1, [
        ("Q waves", "QS complexes in V1–V3."),
        ("ST elevation", "About 1.5–2.5 mm in V1–V4."),
        ("T waves", "Deeply inverted across V1–V4 — the infarct is evolving.")]),
    (20139, MI, "Anterior MI, recent", ["V1", "V2", "V3", "V4"], 1, [
        ("Q waves", "QS complexes in V1–V3 (no R-wave progression)."),
        ("ST and T", "ST elevation in V1–V4 with T inversion in V1–V5."),
        ("Also", "Long PR (first-degree AV block).")]),
    (13858, MI, "Anterior STEMI", ["V1", "V2", "V3", "V4"], 1, [
        ("ST elevation", "About 1.5–3 mm in V1–V4."),
        ("Q waves", "QS complexes in V1–V3.")]),
    (4106, MI, "Old inferior MI", ["III", "aVF"], 1, [
        ("Q wave", "Deep Q (QS) in III with a q in aVF."),
        ("ST", "Back on the baseline — the infarct is old.")]),
    (11125, MI, "Old inferior MI", ["II", "III", "aVF"], 1, [
        ("Q waves", "In II, III and aVF."),
        ("ST", "No elevation now.")]),
    (14094, MI, "Old inferior MI", ["II", "III", "aVF"], 1, [
        ("Q waves", "In II, III and aVF."),
        ("ST and T", "Near normal.")]),
    (1577, MI, "Old inferior MI", ["III", "aVF"], 1, [
        ("Q wave", "Deep Q in III."),
        ("Rate", "Sinus, about 90 bpm.")]),
    (4380, MI, "Old anteroseptal MI", ["V1", "V2", "V3"], 1, [
        ("Q waves", "QS complexes in V1–V3 — the R waves are lost."),
        ("Also", "Low limb-lead voltage.")]),
    (10281, MI, "Old anterior MI", ["V2", "V3", "V4"], 1, [
        ("R waves", "Absent in V2–V3 (QS) — poor R-wave progression."),
        ("ST", "No acute elevation.")]),
    (8125, MI, "Ischaemic T-wave inversion", ["V3", "V4", "V5", "V6"], 1, [
        ("T waves", "Inverted in V3–V6 and flat in the limb leads."),
        ("Meaning", "Likely ischaemia (subendocardial, lateral).")]),
    # ── Axis & chambers ──
    (41, CHAMBER, "Left axis deviation", ["I", "II", "aVF"], 1, [
        ("Lead I", "Positive."),
        ("II and aVF", "Negative — deep S waves."),
        ("Axis", "Beyond −30°. Here the cause is left anterior fascicular block.")]),
    (6476, CHAMBER, "Left axis deviation (LAFB)", ["I", "aVL", "II", "aVF"], 1, [
        ("I and aVL", "Positive."),
        ("II, III and aVF", "Negative."),
        ("Axis", "Beyond −30°.")]),
    (12177, CHAMBER, "Left axis deviation (LAFB)", ["I", "II", "aVF"], 1, [
        ("Lead I", "Positive."),
        ("II, III, aVF", "Negative.")]),
    (13693, CHAMBER, "Left axis deviation (LAFB)", ["I", "II", "aVF"], 1, [
        ("Lead I", "Positive; aVL positive."),
        ("II, III and aVF", "Small r and deep S.")]),
    (9195, CHAMBER, "Left axis deviation in a young adult", ["I", "II", "aVF"], 1, [
        ("Lead I", "Positive."),
        ("II and aVF", "Negative.")]),
    (7419, CHAMBER, "Right axis deviation", ["I", "aVF"], 1, [
        ("Lead I", "Negative overall (small r, deeper S)."),
        ("aVF", "Positive."),
        ("Axis", "Beyond +90°. Here the cause is left posterior fascicular block.")]),
    (3425, CHAMBER, "Left ventricular hypertrophy (voltage)", ["V1", "V5"], 1, [
        ("Voltage", "S in V1 + R in V5 ≈ 46 mm — over 35 mm (Sokolow–Lyon)."),
        ("Repolarisation", "No strain pattern here: voltage criteria alone.")]),
    (16813, CHAMBER, "Left ventricular hypertrophy (voltage)", ["V1", "V6"], 1, [
        ("Voltage", "S in V1 + R in V6 ≈ 51 mm — over 35 mm."),
        ("ST–T", "No strain pattern.")]),
    (5911, CHAMBER, "Left ventricular hypertrophy (voltage)", ["V1", "V2", "V5"], 1, [
        ("Voltage", "Very deep S in V1–V2; S in V1 + R in V5 ≈ 48 mm."),
        ("Rate", "Sinus tachycardia, about 105 bpm.")]),
    (20286, CHAMBER, "Left ventricular hypertrophy", ["V1", "V5"], 1, [
        ("Voltage", "S in V1 + R in V5 ≈ 36 mm — just over 35 mm."),
        ("Chest leads", "Tall R waves in V4–V5.")]),
    (3077, CHAMBER, "LVH with repolarisation changes", ["I", "aVL", "V5", "V6"], 1, [
        ("ST–T", "ST depression and T inversion in I, aVL, V5 and V6."),
        ("Meaning", "Strain pattern of LVH — ischaemia can look the same.")]),
    (2417, CHAMBER, "Right ventricular hypertrophy", ["V1", "V2", "V3"], 1, [
        ("V1", "Dominant R wave — taller than the S wave."),
        ("T waves", "Inverted in V1–V3 (right ventricular strain)."),
        ("Axis", "Normal here: right axis deviation is common in RVH but not required.")]),
    (16462, CHAMBER, "Right ventricular hypertrophy", ["V1"], 1, [
        ("V1", "R wave (about 9 mm) taller than the S wave, with T inversion."),
        ("Also", "Incomplete RBBB pattern.")]),
    # ── Drug / QT ──
    (10109, DRUG, "Long QT", ["V2", "II"], 1, [
        ("QT", "About 0.55 s at about 76 bpm."),
        ("Quick check", "The QT is longer than half the RR interval (0.79 s)."),
        ("QTc", "About 0.62 s by Bazett — well above the upper limit.")]),
    (16487, DRUG, "Digoxin effect (AF on digoxin)", ["V4", "V5", "V6"], 1, [
        ("ST", "Sloping ST depression in V4–V6 (the 'reverse tick')."),
        ("Rhythm", "Atrial fibrillation with a controlled rate."),
        ("Meaning", "Digoxin effect, not toxicity on its own.")]),
    # ── Round 3 (2026-11-29): INCART (VT, AIVR) + Chapman-Shaoxing/Ningbo ──
    ("I42@470", VENT, "Ventricular tachycardia (sustained, monomorphic)", ["rhythm", "V1"], 1, [
        ("Rate", "About 179 bpm and regular."),
        ("QRS", "Wide and the same shape beat after beat (monomorphic)."),
        ("P waves", "Not seen — the ventricles drive the rhythm.")]),
    ("I25@447", VENT, "Non-sustained ventricular tachycardia", ["V1", "V2", "V3"], 1, [
        ("Run", "Five wide beats in a row at about 160 bpm, clearest in V1–V3."),
        ("Around it", "Narrow sinus beats before and after."),
        ("Name", "Three or more ventricular beats at over 100 bpm lasting under 30 s = non-sustained VT.")]),
    ("JS10189", SVT, "AV nodal re-entry tachycardia (AVNRT)", ["II", "V1"], 1, [
        ("Rate", "About 179 bpm, perfectly regular."),
        ("QRS", "Narrow."),
        ("P waves", "Hidden in the QRS — typical of AVNRT.")]),
    ("JS10382", SVT, "AV nodal re-entry tachycardia (AVNRT)", ["II", "V1"], 1, [
        ("Rate", "About 179 bpm, regular, narrow QRS."),
        ("ST", "ST depression in the chest leads — common during a fast tachycardia.")]),
    ("JS10361", SVT, "AV re-entry tachycardia (AVRT)", ["II", "V1"], 1, [
        ("Rate", "About 176 bpm, regular, narrow QRS."),
        ("Circuit", "An accessory pathway carries the impulse back to the atria.")]),
    ("JS10493", SVT, "AV re-entry tachycardia (AVRT), very fast", ["II", "V4"], 1, [
        ("Rate", "About 195 bpm."),
        ("ST", "ST depression in II and V2–V4 during the tachycardia.")]),
    ("JS10174", SVT, "Atrial tachycardia", ["II"], 1, [
        ("Rate", "About 135 bpm, regular, narrow QRS.")]),
    ("JS03611", ATRIAL, "Atrial flutter with 2:1 block", ["II", "III", "aVF"], 1, [
        ("Rate", "About 134 bpm, regular."),
        ("Flutter waves", "Sawtooth waves in II, III and aVF.")]),
    ("JS09577", COND, "Second-degree AV block, Mobitz I", ["rhythm", "II"], 2, [
        ("Group beating", "RR varies from about 0.96 to 1.82 s."),
        ("Dropped beat", "In each pause a P wave has no QRS after it."),
        ("PR", "Shortest after the pause, then longer (also first-degree block).")]),
    ("JS03956", NORMAL, "Early repolarisation in a teenager", ["V2", "V3", "V4"], 1, [
        ("ST", "Concave ST elevation of about 1.5–2.3 mm in V2–V4, with tall upright T waves."),
        ("Context", "Common and benign in young people; rate about 56 bpm."),
        ("Not a STEMI", "No reciprocal ST depression and no Q waves.")]),
    # ── Round 4 (2026-11-29): 42 more, look-checked (Chapman gaps + PTB-XL practice) ──
    ("JS11517", VENT, "Ventricular fibrillation", ["rhythm", "II"], 1, [
        ("Waves", "Chaotic, irregular waves that change in shape and size."),
        ("No QRS", "No clear QRS complexes and no P waves — no organised beats."),
        ("Meaning", "Cardiac arrest rhythm: defibrillate.")]),
    ("JS11518", VENT, "Ventricular flutter", ["rhythm", "II"], 1, [
        ("Waves", "Regular, large sine-like waves; QRS and T cannot be told apart."),
        ("Note", "Chest leads were not recorded in this tracing.")]),
    ("JS10650", COND, "Junctional escape rhythm", ["rhythm", "II"], 1, [
        ("Rate", "About 40 bpm, regular."),
        ("QRS", "Narrow."),
        ("P waves", "None before the QRS — the AV junction is pacing the heart.")]),
    ("JS12506", COND, "Complete heart block, narrow escape", ["rhythm", "II", "V2"], 2, [
        ("Ventricles", "Regular, narrow QRS at about 44 bpm (junctional escape)."),
        ("Atria", "More P waves than QRS complexes; they are not linked to the QRS.")]),
    ("JS12509", COND, "Complete heart block, narrow escape", ["rhythm", "II"], 2, [
        ("Ventricles", "Regular, narrow QRS at about 44 bpm."),
        ("Atria", "P waves at a faster, independent rate, some hidden in the QRS or T.")]),
    ("JS12525", COND, "Complete heart block, ventricular escape", ["rhythm", "II"], 2, [
        ("Rate", "Very slow — about 22 bpm."),
        ("QRS", "Wide: the escape rhythm comes from the ventricles."),
        ("Urgency", "Needs pacing.")]),
    ("JS12483", COND, "Complete heart block, paced", ["II", "V1"], 1, [
        ("Spikes", "A pacing spike before each wide QRS."),
        ("Rate", "Regular at about 60 bpm, set by the pacemaker.")]),
    ("JS18951", MI, "Anterior STEMI", ["V2", "V3", "V4"], 1, [
        ("ST elevation", "About 4–5 mm in V2–V4."),
        ("Rate", "Fast, about 133 bpm.")]),
    ("JS18953", MI, "Anterior MI", ["V1", "V2", "V3", "V4"], 1, [
        ("ST elevation", "About 1–2 mm in V1–V4."),
        ("QRS", "Small or absent R waves in V1–V3.")]),
    ("JS04120", ELEC, "Low QRS voltage", ["V1", "V3", "V5"], 1, [
        ("Chest leads", "Every QRS is under 10 mm tall (about 6–7 mm)."),
        ("Limb leads", "Small complexes too; sinus tachycardia about 116 bpm."),
        ("Causes", "Pericardial effusion, hypothyroidism, obesity, COPD.")]),
    ("JS10450", CHAMBER, "Right ventricular hypertrophy", ["V1", "V2"], 1, [
        ("V1", "Tall, dominant R wave."),
        ("Rate", "Narrow-complex tachycardia, about 143 bpm.")]),
    (14332, COND, "First-degree AV block", ["II", "V2"], 1, [
        ("PR interval", "Longer than 0.20 s, the same every beat."),
        ("Conduction", "Every P is followed by a QRS.")]),
    (330, ATRIAL, "Atrial fibrillation", ["rhythm", "II"], 1, [
        ("Rhythm", "Irregularly irregular; RR about 0.71–1.37 s."),
        ("P waves", "None.")]),
    (759, ATRIAL, "Atrial fibrillation", ["rhythm", "II"], 1, [
        ("Rhythm", "Irregular, about 90 bpm."),
        ("Baseline", "Fibrillation waves instead of P waves.")]),
    (10407, ATRIAL, "Atrial fibrillation, fast rate", ["rhythm", "II"], 1, [
        ("Rate", "About 100 bpm; RR about 0.41–0.78 s."),
        ("Also", "Low limb-lead voltage.")]),
    (12542, ATRIAL, "Atrial fibrillation, slow rate", ["rhythm", "II"], 1, [
        ("Rate", "About 48 bpm."),
        ("Rhythm", "Still irregular (RR about 0.94–1.63 s), no P waves.")]),
    (18109, ATRIAL, "Atrial fibrillation", ["rhythm", "II"], 1, [
        ("Rhythm", "Irregular, about 82 bpm."),
        ("QRS", "Narrow.")]),
    (492, MI, "Old anteroseptal MI", ["V2", "V3"], 1, [
        ("Q waves", "QS complex in V2 and only a tiny r in V3."),
        ("ST", "No acute elevation.")]),
    (4659, MI, "Old anteroseptal MI", ["V1", "V2", "V3", "V4"], 1, [
        ("Q waves", "Q waves in V1–V4; small q waves in II, III and aVF too."),
        ("Rate", "Sinus, about 51 bpm.")]),
    (12605, MI, "Old anteroseptal MI", ["V2", "V3"], 1, [
        ("Q waves", "QS in V2, tiny r in V3."),
        ("ST", "Back to baseline.")]),
    (1373, MI, "Old inferior MI", ["III", "aVF"], 1, [
        ("Q waves", "Q waves in III and aVF."),
        ("Rate", "Sinus, about 55 bpm.")]),
    (7781, MI, "Old inferior MI", ["III", "aVF"], 1, [
        ("Lead III", "Q wave with an inverted T wave."),
        ("ST", "No acute elevation.")]),
    (3304, COND, "Left bundle branch block", ["V1", "V2", "V6"], 1, [
        ("V1–V3", "Deep, wide negative complexes."),
        ("V5–V6", "Broad R waves, no septal q.")]),
    (10999, COND, "Left bundle branch block with left axis", ["V1", "I", "II"], 1, [
        ("V1–V3", "Deep, wide QS complexes."),
        ("Axis", "Left axis deviation.")]),
    (1123, COND, "Right bundle branch block", ["V1", "I"], 1, [
        ("V1", "rSR′."),
        ("Lead I", "Wide S wave.")]),
    (8758, COND, "Right bundle branch block", ["V1", "V6"], 1, [
        ("V1", "rSR′ ('M' shape)."),
        ("V6", "Slurred S wave.")]),
    (10359, COND, "Right bundle branch block", ["V1", "V2", "V3"], 1, [
        ("V1–V3", "rSR′ complexes."),
        ("Rate", "Sinus, about 61 bpm.")]),
    (6161, COND, "Incomplete right bundle branch block", ["V1", "V2", "V3"], 1, [
        ("V1–V3", "Small rSr′."),
        ("QRS", "Under 120 ms.")]),
    (9188, CHAMBER, "Left axis deviation (LAFB)", ["I", "II", "aVF"], 1, [
        ("Lead I", "Positive."),
        ("II, III, aVF", "Negative.")]),
    (12562, CHAMBER, "Left axis deviation (LAFB)", ["I", "aVL", "II", "aVF"], 1, [
        ("I and aVL", "Positive."),
        ("II, III, aVF", "Deep S waves.")]),
    (1370, CHAMBER, "LVH by voltage in a young adult", ["V1", "V5"], 1, [
        ("Voltage", "S in V1 + R in V5/V6 ≈ 37 mm — over 35 mm."),
        ("Caution", "High voltage alone is common in fit young people.")]),
    (6347, CHAMBER, "Left ventricular hypertrophy (voltage)", ["V1", "V5"], 1, [
        ("Voltage", "S in V1 + R in V5/V6 ≈ 42 mm."),
        ("Rest", "Otherwise normal.")]),
    (18190, CHAMBER, "Left ventricular hypertrophy (voltage)", ["V1", "V5"], 1, [
        ("Voltage", "S in V1 + R in V5/V6 ≈ 44 mm."),
        ("Rate", "Sinus, about 66 bpm.")]),
    (1631, NORMAL, "Normal ECG", ["II"], 1, [
        ("Rate", "About 63 bpm, regular sinus."),
        ("Everything else", "Normal axis, intervals, QRS and ST–T.")]),
    (13089, NORMAL, "Normal ECG", ["II"], 1, [
        ("Rate", "About 80 bpm."),
        ("P–QRS–T", "Normal.")]),
    (13945, NORMAL, "Normal ECG in a 5-year-old", ["V2", "V5"], 1, [
        ("Rate", "About 92 bpm — normal for a child."),
        ("Voltage", "Tall chest-lead complexes are normal at this age.")]),
    (4786, VENT, "A single PVC", ["rhythm", "II"], 1, [
        ("PVC", "One early, wide beat with no P wave in front."),
        ("Pause", "A longer pause follows it.")]),
    (7577, VENT, "PVCs", ["rhythm", "II"], 1, [
        ("PVCs", "Two early, wide, tall beats."),
        ("Rest", "Sinus rhythm.")]),
    (13408, VENT, "PVCs", ["rhythm", "II"], 1, [
        ("PVCs", "Wide early beats among narrow sinus beats."),
        ("Rate", "About 83 bpm.")]),
    (11155, RATE, "Sinus bradycardia", ["II"], 1, [
        ("Rate", "About 50 bpm."),
        ("P waves", "Normal, before every QRS.")]),
    (19738, RATE, "Sinus bradycardia", ["II"], 1, [
        ("Rate", "About 56 bpm."),
        ("Rhythm", "Regular sinus.")]),
    (1214, RATE, "Sinus tachycardia", ["II"], 1, [
        ("Rate", "About 111 bpm."),
        ("P waves", "Upright before every QRS.")]),
    # ── Round 5 (2026-11-29): MIMIC-IV-ECG for the thin topics, look-checked + measured ──
    ("M42565531", ELEC, "Tall, peaked T waves (hyperkalaemia pattern)", ["II", "V3", "V4"], 1, [
        ("T waves", "Tall, narrow-based and pointed — taller than the QRS in II, V3 and V4."),
        ("Rest", "Sinus rhythm about 82 bpm; QRS narrow, P waves still present."),
        ("Next step", "Check the potassium now. Peaked T waves can also be the first sign of a STEMI (hyperacute T).")]),
    ("M47775256", ELEC, "Low QRS voltage in the limb leads", ["I", "II", "III"], 1, [
        ("Limb leads", "Every QRS under 5 mm in I, II, III, aVR, aVL and aVF."),
        ("Chest leads", "Normal size."),
        ("Causes", "Pericardial effusion, hypothyroidism, obesity, COPD, infiltrative disease.")]),
    ("M40115793", DRUG, "Digoxin effect", ["II", "V5", "V6"], 1, [
        ("ST", "Scooped, sloping ST depression straight after the QRS ('reverse tick'), clearest in II, V5 and V6."),
        ("QT", "Short — about 0.33 s."),
        ("Rhythm", "Atrial fibrillation at about 74 bpm. Digoxin effect is expected on treatment; it is not toxicity on its own.")]),
    ("M44207606", DRUG, "Long QT with deep T-wave inversion", ["II", "V5"], 1, [
        ("QT", "About 0.50 s at about 77 bpm — QTc about 0.56 s (Bazett)."),
        ("T waves", "Broad and deeply inverted across many leads."),
        ("Risk", "Long QT raises the risk of torsades de pointes: check drugs, potassium, magnesium and calcium.")]),
    ("M43069295", DRUG, "Long QT", ["II", "V3"], 1, [
        ("QT", "About 0.51 s at about 63 bpm — QTc about 0.52 s."),
        ("Quick check", "The T wave ends past the middle of the RR interval."),
        ("T waves", "Large and broad.")]),
    ("M48145591", MI, "Widespread ST elevation (pericarditis pattern)", ["II", "aVR", "V3", "V5"], 1, [
        ("ST", "Concave ST elevation in I, II and V2–V6."),
        ("aVR", "ST depression — the mirror image."),
        ("Pericarditis vs STEMI", "No reciprocal ST depression in other leads and no Q waves. The history decides between pericarditis and early repolarisation.")]),
]

LEADS = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"]


# A record is an int (PTB-XL ecg_id), "I42@475" (INCART record I42 from
# 475 s, 10 s window) or "JS01234" (Chapman-Shaoxing / Ningbo).
def slot_of(rid):
    if isinstance(rid, int):
        return f"real-{rid:05d}"
    if "@" in rid:
        rec, t0 = rid.split("@")
        return f"real-{rec.lower()}-{t0}"
    return f"real-{rid.lower()}"  # JS01234 (Chapman) or M40115793 (MIMIC-IV-ECG study id)


def source(rid):
    if isinstance(rid, int):
        return f"Source: PTB-XL #{rid}, PhysioNet, CC BY 4.0, filtered"
    if "@" in rid:
        return f"Source: INCART 12-lead DB #{rid.split('@')[0]}, PhysioNet, ODC-BY 1.0, filtered"
    if rid.startswith("M"):
        return f"Source: MIMIC-IV-ECG #{rid[1:]}, PhysioNet, ODbL 1.0, filtered"
    return f"Source: Chapman-Shaoxing/Ningbo #{rid}, PhysioNet, CC BY 4.0, filtered"


WFDB_LEADS = {"I": 0, "II": 1, "III": 2, "AVR": 3, "AVL": 4, "AVF": 5, "V1": 6, "V2": 7, "V3": 8, "V4": 9, "V5": 10, "V6": 11}


def convert_any(x, fs, paced=False, mains=50):
    """Same display filters as PTB-XL (0.67 Hz zero-phase high-pass, 50 Hz
    notch, 100 Hz low-pass when fs allows), then 250 Hz."""
    from scipy.signal import butter, filtfilt, iirnotch, resample_poly
    b, a = butter(2, 0.67 / (fs / 2), "high"); x = filtfilt(b, a, x, axis=0)
    b, a = iirnotch(mains, 30, fs); x = filtfilt(b, a, x, axis=0)
    if not paced and fs / 2 > 100:
        b, a = butter(4, 100 / (fs / 2), "low"); x = filtfilt(b, a, x, axis=0)
    if fs != 250:
        x = resample_poly(x, 250, fs, axis=0)
    return 250, x


def wfdb_12(rec, sampfrom=None, sampto=None):
    """Read a WFDB record and return (fs, mV array in I..V6 order)."""
    import wfdb
    r = wfdb.rdrecord(rec, sampfrom=sampfrom or 0, sampto=sampto)
    order = [WFDB_LEADS[n.upper()] for n in r.sig_name]
    x = np.zeros_like(r.p_signal)
    for col, lead in enumerate(order):
        x[:, lead] = r.p_signal[:, col]
    return int(r.fs), np.nan_to_num(x)


def ecg2(blob):
    """ECG1 (raw int16) -> ECG2: same 14-byte header with magic "ECG2", then
    gzip of each lead's sample-to-sample differences (int16). Lossless."""
    import gzip
    if blob[:4] == b"ECG2":
        return blob
    fs, n, ns, uv = struct.unpack("<HHIH", blob[4:14])
    x = np.frombuffer(blob[14:], "<i2").reshape(n, ns).astype(np.int32)
    d = np.diff(x, axis=1, prepend=0)
    assert np.abs(d).max() < 32768, "difference too large for int16"
    out = b"ECG2" + blob[4:14] + gzip.compress(d.astype("<i2").tobytes(), 9, mtime=0)
    back = np.cumsum(np.frombuffer(gzip.decompress(out[14:]), "<i2").reshape(n, ns).astype(np.int32), axis=1)
    assert np.array_equal(back, x), "ECG2 round trip failed"
    return out


def shrink_pic(webp):
    """Card picture at PIC_WIDTH px, WebP quality PIC_QUALITY."""
    from PIL import Image
    im = Image.open(io.BytesIO(webp)).convert("RGB")
    if im.width > PIC_WIDTH:
        im = im.resize((PIC_WIDTH, round(im.height * PIC_WIDTH / im.width)), Image.LANCZOS)
    out = io.BytesIO(); im.save(out, "WEBP", quality=PIC_QUALITY, method=6)
    return out.getvalue()


def ecg1(rid, dirs):
    if isinstance(rid, int):
        fs, x = convert(load(os.path.join(dirs["ptbxl"], f"{rid:05d}_hr")), rid in PACED)
    elif "@" in rid:
        rec, t0 = rid.split("@")
        fs0, x0 = wfdb_12(os.path.join(dirs["incart"], rec), int(float(t0) * 257), int((float(t0) + 10) * 257))
        fs, x = convert_any(x0, fs0)
    elif rid.startswith("M"):
        fs0, x0 = wfdb_12(os.path.join(dirs["mimic"], rid[1:]))
        fs, x = convert_any(x0[: fs0 * 10], fs0, mains=60)  # recorded in the USA (60 Hz mains)
    else:
        fs0, x0 = wfdb_12(os.path.join(dirs["chapman"], rid))
        fs, x = convert_any(x0[: fs0 * 10], fs0)
    q = np.clip(np.round(x * 1000 / UV), -32768, 32767).astype("<i2")
    return fs, x, b"ECG1" + struct.pack("<HHIH", fs, 12, q.shape[0], UV) + q.T.tobytes()


def picture(fs, x, title, focus, rid):
    """Standard 12-lead on ECG paper (3 × 4 at 2.5 s + 10 s lead II), 1600 px WebP."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from PIL import Image
    fig = plt.figure(figsize=(16, 8.4), dpi=100)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 10); ax.set_ylim(-2.0, 13.4); ax.axis("off")
    fig.patch.set_facecolor("#fff8f8")
    for i, t in enumerate(np.arange(0, 10.001, 0.04)):
        ax.axvline(t, color="#f2c4c9" if i % 5 else "#e58f99", lw=0.35 if i % 5 else 0.7, zorder=0)
    for i, v in enumerate(np.arange(-2.0, 13.401, 0.1)):
        ax.axhline(v, color="#f2c4c9" if i % 5 else "#e58f99", lw=0.35 if i % 5 else 0.7, zorder=0)
    rows = [[0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11]]
    for r, leads in enumerate(rows):
        y0 = 10.6 - r * 3.2
        for c, l in enumerate(leads):
            s, e = int(c * 2.5 * fs), int((c + 1) * 2.5 * fs)
            on = LEADS[l] in focus
            ax.plot(np.arange(s, e) / fs, y0 + x[s:e, l], color="#2563eb" if on else "#111", lw=0.9)
            ax.text(c * 2.5 + 0.06, y0 + 1.05, LEADS[l], fontsize=13, weight="bold", color="#2563eb" if on else "#111")
            if c:
                ax.plot([c * 2.5, c * 2.5], [y0 - 0.4, y0 + 0.4], color="#111", lw=1)
    ax.plot(np.arange(x.shape[0]) / fs, 0.6 + x[:, 1], color="#111", lw=0.9)
    ax.text(0.06, 1.65, "II", fontsize=13, weight="bold")
    ax.text(0.06, 12.85, title, fontsize=15, weight="bold", color="#111")
    # The source is the card's own line under the ECG (source_credit), not printed here.
    ax.text(9.94, -1.75, "25 mm/s, 10 mm/mV", fontsize=10, ha="right", color="#555")
    buf = io.BytesIO(); fig.savefig(buf, format="png", facecolor=fig.get_facecolor()); plt.close(fig)
    out = io.BytesIO(); Image.open(buf).convert("RGB").save(out, "WEBP", quality=80, method=6)
    return out.getvalue()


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


def sql_str(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "''") + "'"


def main(dirs):
    import json
    real_dir = os.path.join(DATA, "tracings"); pic_dir = os.path.join(DATA, "pictures")
    os.makedirs(real_dir, exist_ok=True); os.makedirs(pic_dir, exist_ok=True)
    ids = [c[0] for c in CARDS]
    assert len(ids) == len(set(ids)), "a record is listed twice"
    out = ["-- ECG Library real ECGs (generated by docs/ecg/library_real.py). Safe to re-run:",
           "-- media upserts by slot; a card is added only if no card shows that ECG's picture yet.",
           "SET @c := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'ecg_learn_images' AND column_name = 'file_path');\n"
               "SET @s := IF(@c = 0, 'ALTER TABLE ecg_learn_images ADD COLUMN file_path VARCHAR(255) NULL', 'SELECT 1');\n"
               "PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;",
           "START TRANSACTION;"]
    upload_dir = os.path.join(DATA, "uploads", "ecg")
    pos = {}
    total = 0
    for rid, topic, title, focus, gain, points in CARDS:
        slot = slot_of(rid)
        ecg_path = os.path.join(real_dir, f"{slot}.ecg"); pic_path = os.path.join(pic_dir, f"{slot}-p.webp")
        if os.path.exists(ecg_path) and os.path.exists(pic_path) and not os.environ.get("REBUILD"):
            # Already converted (the source downloads are temporary): reuse the saved files.
            blob = open(ecg_path, "rb").read(); pic = open(pic_path, "rb").read()
            if blob[:4] == b"ECG1":
                blob = ecg2(blob); open(ecg_path, "wb").write(blob)
            from PIL import Image
            if Image.open(io.BytesIO(pic)).width > PIC_WIDTH:
                pic = shrink_pic(pic); open(pic_path, "wb").write(pic)
        else:
            fs, x, blob = ecg1(rid, dirs)
            blob = ecg2(blob)
            open(ecg_path, "wb").write(blob)
            pic = shrink_pic(picture(fs, x, title, set(focus) - {"rhythm"}, rid))
            open(pic_path, "wb").write(pic)
        total += len(blob) + len(pic)
        out.append(media_row(upload_dir, slot, "application/octet-stream", blob, "ecg"))
        out.append(media_row(upload_dir, f"{slot}-p", "image/webp", pic, "webp"))
        pos[topic] = pos.get(topic, 100) + 1
        expl = "\n".join(f"• {k}: {v}" for k, v in all_points(slot, points))
        ann = {"realEcg": {"slot": slot, "focus": focus, "dx": dx_of(title), **({"gain": gain} if gain != 1 else {})}}
        src = source(rid)
        out.append(
            "INSERT INTO ecg_cards (topic_id, title, image_url, explanation, annotations_json, source_credit, position, is_active)\n"
            f"  SELECT t.id, {sql_str(title)}, 'ecg-learn:{slot}-p', {sql_str(expl)}, {sql_str(json.dumps(ann, ensure_ascii=False))}, {sql_str(src)}, {pos[topic]}, 1\n"
            f"  FROM ecg_topics t WHERE t.title = {sql_str(TOPIC_TITLES[topic])}\n"
            # Already added = a card showing this ECG's picture (the source may have been edited in admin).
            f"    AND NOT EXISTS (SELECT 1 FROM ecg_cards WHERE image_url = 'ecg-learn:{slot}-p') LIMIT 1;")
        # Cards added before 2026-12-01 get the quiz answer (dx) too; title, text and source are left as edited.
        out.append(f"UPDATE ecg_cards SET annotations_json = {sql_str(json.dumps(ann, ensure_ascii=False))} WHERE image_url = 'ecg-learn:{slot}-p';")
    titles = ", ".join(sql_str(TOPIC_TITLES[t]) for t in sorted(pos))
    # ecg_topics.card_count is stored (OPTIMIZE 10.57): recount the topics touched.
    out.append(f"UPDATE ecg_topics t SET t.card_count = (SELECT COUNT(*) FROM ecg_cards c WHERE c.topic_id = t.id) WHERE t.title IN ({titles});")
    out.append("INSERT INTO system_settings (setting_key, setting_value) VALUES ('content_version', '2')\n"
               "  ON DUPLICATE KEY UPDATE setting_value = CAST(setting_value AS UNSIGNED) + 1;")
    out.append("COMMIT;")
    os.makedirs(os.path.join(DATA, "sql"), exist_ok=True)
    open(os.path.join(DATA, "sql", "ecg-library-real.sql"), "w").write("\n".join(out) + "\n")
    # Card text for tests and review (no media): docs/ecg/library-cards.json
    cards_json = [{"record": rid, "topic_id": topic, "title": title,
                   "explanation": "\n".join(f"• {k}: {v}" for k, v in all_points(slot_of(rid), points)),
                   "annotations": {"realEcg": {"slot": slot_of(rid), "focus": focus, "dx": dx_of(title), **({"gain": gain} if gain != 1 else {})}},
                   "source_credit": source(rid)} for rid, topic, title, focus, gain, points in CARDS]
    json.dump(cards_json, open(os.path.join(HERE, "library-cards.json"), "w"), ensure_ascii=False, indent=1)
    by = {}
    for c in CARDS:
        by[c[1]] = by.get(c[1], 0) + 1
    print(f"{len(CARDS)} cards, {total // 1024} KB media; per topic {dict(sorted(by.items()))}")


if __name__ == "__main__":
    # usage: library_real.py <ptbxl rec dir> [<incart dir> <chapman dir>]
    a = sys.argv[1:] + ["", "", ""]
    main({"ptbxl": a[0], "incart": a[1], "chapman": a[2], "mimic": a[3]})
