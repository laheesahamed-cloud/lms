import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';

/// Lessons 5–8: Normal Sinus Rhythm, Brady vs Tachy, Atrial Rhythms,
/// Ventricular Rhythms — in steps (plan Phase 5, R2–R4).

StripSpec _specFrom(J s, {bool compact = false, bool highlightRR = false}) => StripSpec(
      rhythm: s['rhythm'].s('sinus'),
      bpm: s['bpm'].d(75),
      duration: s['seconds'].d(6),
      compact: compact,
      highlightRR: highlightRR,
    );

Color? _hex(String s) {
  final m = RegExp(r'^#([0-9a-fA-F]{6})$').firstMatch(s);
  return m == null ? null : Color(0xFF000000 | int.parse(m.group(1)!, radix: 16));
}

/// A titled strip with a note (no card).
Widget _comparePanel(J p) => ComparePanel(children: [
      PanelTitle(p['title'].s()),
      const SizedBox(height: 10),
      EcgStrip(_specFrom(p['strip'], compact: true)),
      Muted(p['note'].s()),
    ]);

/// Opens another lesson in place of this one.
void _open(BuildContext context, String slug) {
  if (slug.isNotEmpty) context.pushReplacement('/app/ecg/learn/$slug');
}

String _lbl(BuildContext context, String key, String fb) => LessonChrome.of(context)?.label(key, fb) ?? fb;

// ── 5 · Normal Sinus Rhythm ──────────────────────────────────────────────────

class NormalLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const NormalLesson({super.key, required this.lesson});

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final strip = c['strip'];
    final spec = StripSpec(bpm: strip['bpm'].d(75), duration: strip['seconds'].d(6));
    final aside = c['aside'];
    final red = LearnColors.of(context).dark ? null : _hex(strip['color'].s());
    return LessonStepper(steps: [
      LessonStep(
        label: _lbl(context, 'explore', 'Explore'),
        heading: strip['panelTitle'].s('Normal sinus rhythm · Lead II'),
        children: [
          EcgStrip(spec, color: red, caption: stripCaption(spec)),
          LPanel(title: c['compare']['title'].s(), child: Comparison([for (final p in c['compare']['panels'].list) _comparePanel(p)])),
        ],
      ),
      LessonStep(
        label: _lbl(context, 'learn', 'Learn'),
        heading: c['pattern']['title'].s('Recognize the normal pattern'),
        children: [
          PointList(c['pattern']['points'].list.map((p) => (p[0].s(), p[1].s())).toList()),
          LPanel(title: aside['title'].s(), child: Muted(aside['text'].s(), top: 0)),
          LInfoBox(aside['info'].s()),
        ],
      ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [
          RecapPoints(c['recap']),
          LButton(aside['button']['label'].s(), icon: Icons.layers_outlined, kind: LButtonKind.soft, full: true,
              onTap: () => _open(context, aside['button']['open'].s())),
        ],
      ),
    ]);
  }
}

// ── 6 · Brady vs Tachy ───────────────────────────────────────────────────────

class CompareLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  const CompareLesson({super.key, required this.lesson});
  @override
  State<CompareLesson> createState() => _CompareLessonState();
}

class _CompareLessonState extends State<CompareLesson> {
  late final J c = J(widget.lesson.content);
  late final Map<String, double> bpm = {for (final s in c['sliders'].list) s['id'].s(): s['bpm'].d(75)};

  @override
  Widget build(BuildContext context) {
    final lc = LearnColors.of(context);
    final aside = c['aside'];
    return LessonStepper(steps: [
      LessonStep(
        label: _lbl(context, 'explore', 'Explore'),
        heading: c['panelTitle'].s('Two sinus rhythms'),
        lead: c['tip'].s(),
        children: [
          for (final s in c['sliders'].list)
            Builder(builder: (context) {
              final id = s['id'].s();
              final r = s['range'].list;
              final double lo = r.isNotEmpty ? r[0].d() : 35.0, hi = r.length > 1 ? r[1].d() : 160.0;
              final v = bpm[id] ?? 75;
              return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                  Expanded(child: PanelTitle(s['title'].s())),
                  Text.rich(TextSpan(children: [
                    TextSpan(text: '${v.round()}', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, letterSpacing: -1, color: lc.navy)),
                    TextSpan(text: ' bpm', style: TextStyle(fontSize: 13, color: lc.muted)),
                  ])),
                ]),
                const SizedBox(height: 8),
                EcgStrip(StripSpec(bpm: v, duration: 6, compact: true)),
                const SizedBox(height: 4),
                LRange(
                  label: c['sliderLabel'].s('Change the rate'),
                  valueText: '${lo.round()}–${hi.round()} bpm',
                  min: lo, max: hi, step: 1, value: v,
                  onChanged: (x) => setState(() => bpm[id] = x.roundToDouble()),
                ),
              ]);
            }),
        ],
      ),
      LessonStep(
        label: _lbl(context, 'learn', 'Learn'),
        heading: c['table']['title'].s('Key differences'),
        children: [ComparisonTable(c['table'])],
      ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [
          RecapPoints(c['recap']),
          LPanel(
            title: aside['title'].s(),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (final (i, p) in aside['paras'].list.indexed) Muted('**${p[0].s()}** ${p[1].s()}', top: i == 0 ? 0 : 10),
            ]),
          ),
          LInfoBox(aside['warn'].s(), tone: BoxTone.rose),
        ],
      ),
    ]);
  }
}

// ── 7 · Atrial Rhythms: AF → Flutter 2:1 → SVT → Recap ─────────────────────

class AtrialLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  const AtrialLesson({super.key, required this.lesson});
  @override
  State<AtrialLesson> createState() => _AtrialLessonState();
}

class _AtrialLessonState extends State<AtrialLesson> {
  late final J c = J(widget.lesson.content);
  String mode = 'observe';

  @override
  Widget build(BuildContext context) {
    final af = c['af'];
    final spec = _specFrom(af['strip'], highlightRR: mode == 'highlight');
    final aside = c['aside'];
    return LessonStepper(steps: [
      LessonStep(
        label: 'AF',
        heading: af['panelTitle'].s('Atrial fibrillation'),
        children: [
          Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            LSegmented(
              options: af['modes'].list.map((m) => (m[0].s(), m[1].s())).toList(),
              selected: mode,
              onChanged: (v) => setState(() => mode = v),
            ),
            const SizedBox(height: 14),
            EcgStrip(spec, caption: stripCaption(spec)),
            if (mode != 'observe') ...[const SizedBox(height: 12), LInfoBox(af['text'][mode].s())],
          ]),
          LPanel(
            title: c['features']['title'].s(),
            child: AnalysisList(c['features']['items'].list.map((i) => (i[0].s(), i[1].s(), null as String?)).toList()),
          ),
          LInfoBox(c['note'].s()),
        ],
      ),
      for (final card in c['cards'].list)
        LessonStep(
          label: card['title'].s().startsWith('Atrial flutter') ? 'Flutter' : 'SVT',
          heading: card['title'].s(),
          children: [ConceptCard(card)],
        ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [
          RecapPoints(c['recap']),
          LPanel(
            title: aside['title'].s(),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (final (i, p) in aside['paras'].list.indexed) Muted(p.s(), top: i == 0 ? 0 : 10),
            ]),
          ),
          LButton(aside['button']['label'].s(), icon: Icons.favorite_border_rounded, kind: LButtonKind.soft, full: true,
              onTap: () => _open(context, aside['button']['open'].s())),
        ],
      ),
    ]);
  }
}

// ── 8 · Ventricular Rhythms: PVC → VT → VF → Torsades → Recap ────────────────

class VentricularLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const VentricularLesson({super.key, required this.lesson});

  static String _short(String title) {
    if (title.contains('PVC')) return 'PVC';
    if (title.contains('(VT)')) return 'VT';
    if (title.contains('(VF)')) return 'VF';
    if (title.toLowerCase().contains('torsades')) return 'Torsades';
    return title;
  }

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final cards = c['cards'].list;
    return LessonStepper(steps: [
      for (final (i, card) in cards.indexed)
        LessonStep(
          label: _short(card['title'].s()),
          heading: card['title'].s(),
          children: [
            if (i == 0) ConceptBanner(c['banner'].s()),
            ConceptCard(card),
          ],
        ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [RecapPoints(c['recap']), ConceptBanner(c['banner'].s())],
      ),
    ]);
  }
}
