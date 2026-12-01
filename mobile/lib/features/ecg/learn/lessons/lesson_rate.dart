import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';

/// Lesson 4 — Heart Rate & Rhythm: Explore (R–R calipers) → Learn (other
/// speeds, irregular rhythm, rhythm analysis) → Recap (rules, checklist).
class RateLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  final EcgLearnBundle bundle;
  const RateLesson({super.key, required this.lesson, required this.bundle});

  @override
  State<RateLesson> createState() => _RateLessonState();
}

class _RateLessonState extends State<RateLesson> {
  late final J c = J(widget.lesson.content);
  late List<double> calipers;
  String method = '300';
  String rhythmMode = 'measure';

  @override
  void initState() {
    super.initState();
    final s = c['calipers']['start'].list;
    calipers = s.length == 2 ? [s[0].d(2 / 6), s[1].d(2.8 / 6)] : [2 / 6, 2.8 / 6];
  }

  @override
  Widget build(BuildContext context) {
    final chrome = LessonChrome.of(context);
    final cal = c['calipers'];
    final seconds = cal['seconds'].d(6);
    final sec = (calipers[1] - calipers[0]).abs() * seconds;
    final bpm = sec > 0 ? (60 / sec).round() : 0;
    final methods = cal['methods'].list.map((m) => (m[0].s(), m[1].s())).toList();
    final calculation = method == '300'
        ? '300 ÷ ${(sec / 0.2).toStringAsFixed(1)} large boxes ≈ $bpm bpm'
        : '1500 ÷ ${(sec / 0.04).toStringAsFixed(1)} small boxes ≈ $bpm bpm';
    final capt = cal['caption'].list;

    final irr = c['irregular'];
    final irrSpec = StripSpec(
      rhythm: irr['strip']['rhythm'].s('af'),
      bpm: irr['strip']['bpm'].d(96),
      duration: irr['strip']['seconds'].d(10),
      seed: irr['strip']['seed'].i(3),
      highlightRR: true,
      compact: true,
    );
    final count = beatTimes(bpm: irrSpec.bpm, rhythm: irrSpec.rhythm, duration: 10, seed: irrSpec.seed).where((t) => t >= 0 && t < 10).length;
    final irrRate = (count * 6).round();

    final rhythm = c['rhythm'];
    final rhythmSpec = StripSpec(bpm: rhythm['bpm'].d(76), duration: 6, markRR: rhythmMode == 'measure');

    Widget caption(String l, String r) => StripNote(l, right: r);

    return LessonStepper(steps: [
      LessonStep(
        label: chrome?.label('explore', 'Explore') ?? 'Explore',
        heading: cal['panelTitle'].s('Move the R–R calipers'),
        lead: cal['hint'].s(),
        children: [
          Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            CaliperOverlay(
              style: CaliperStyle.rate,
              positions: calipers,
              tickStep: 0.2 / seconds, // one large box
              onChanged: (p) => setState(() => calipers = p.map((x) => clampD(x, 0.02, 0.98)).toList()),
              child: Padding(
                padding: const EdgeInsets.only(top: 12),
                child: EcgStrip(StripSpec(bpm: cal['bpm'].d(75), duration: seconds, speed: 25)),
              ),
            ),
            caption(capt.isNotEmpty ? capt[0].s() : '', capt.length > 1 ? capt[1].s() : ''),
          ]),
          IntrinsicHeight(child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Expanded(child: LMiniTool(label: 'R–R', value: sec.toStringAsFixed(2), unit: ' s')),
            const SizedBox(width: 8),
            Expanded(child: LMiniTool(label: cal['resultLabel'].s('Heart rate'), value: '$bpm', unit: ' bpm')),
          ])),
          LSegmented(options: methods, selected: method, onChanged: (v) => setState(() => method = v)),
          LInfoBox('**$calculation**'),
        ],
      ),
      LessonStep(
        label: chrome?.label('learn', 'Learn') ?? 'Learn',
        heading: c['speed50']['panelTitle'].s('50 mm/s paper speed'),
        children: [
          Comparison([
            for (final p in c['speed50']['panels'].list)
              ComparePanel(children: [
                PanelTitle(p['title'].s()),
                const SizedBox(height: 10),
                EcgStrip(StripSpec(bpm: p['bpm'].d(75), duration: p['seconds'].d(6), speed: p['speed'].i(25), compact: true)),
                Muted(p['boxes'].s()),
                Muted('**Rate:** ${p['shortcut'].s()}', top: 4),
              ]),
          ]),
          LPanel(
            title: irr['panelTitle'].s(),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              EcgStrip(irrSpec),
              Muted(irr['note'].s()),
              const SizedBox(height: 12),
              AnalysisList(irr['steps'].list.map((s) => (
                    s[0].s(),
                    s[1].s().replaceAll('{count}', '$count').replaceAll('{rate}', '$irrRate'),
                    null as String?,
                  )).toList()),
            ]),
          ),
          LPanel(
            title: rhythm['panelTitle'].s('Rhythm analysis'),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              EcgStrip(rhythmSpec, caption: stripCaption(rhythmSpec)),
              const SizedBox(height: 12),
              LSegmented(
                options: rhythm['modes'].list.map((m) => (m[0].s(), m[1].s())).toList(),
                selected: rhythmMode,
                onChanged: (v) => setState(() => rhythmMode = v),
              ),
              const SizedBox(height: 12),
              Muted(rhythm['text'][rhythmMode].s(), top: 0),
              if (rhythmMode == 'compare') ...[
                const SizedBox(height: 14),
                Comparison([
                  for (final p in rhythm['compare'].list)
                    ComparePanel(children: [
                      PanelTitle(p['title'].s()),
                      const SizedBox(height: 10),
                      EcgStrip(StripSpec(
                        rhythm: p['strip']['rhythm'].s('sinus'),
                        bpm: p['strip']['bpm'].d(76),
                        duration: p['strip']['seconds'].d(5),
                        highlightRR: true,
                        compact: true,
                      )),
                      Muted(p['note'].s()),
                    ]),
                ]),
              ],
            ]),
          ),
          LPanel(
            title: c['measuring']['title'].s(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [for (final (i, p) in c['measuring']['paras'].list.indexed) Muted(p.s(), top: i == 0 ? 0 : 10)],
            ),
          ),
        ],
      ),
      LessonStep(
        label: chrome?.label('recap', 'Recap') ?? 'Recap',
        heading: chrome?.label('recap', 'Recap') ?? 'Recap',
        children: [
          RecapPoints(c['recap']),
          LPanel(
            title: c['aside']['title'].s(),
            child: PointList(c['aside']['points'].list.map((p) => (p[0].s(), p[1].s())).toList()),
          ),
          LPanel(
            title: c['checklist']['title'].s(),
            child: AnalysisList(c['checklist']['items'].list.map((i) => (i[0].s(), i[2].s(), i[1].s() as String?)).toList()),
          ),
          LInfoBox(c['aside']['warn'].s(), tone: BoxTone.rose),
        ],
      ),
    ]);
  }
}
