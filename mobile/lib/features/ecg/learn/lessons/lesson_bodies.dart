import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import 'lesson_basics.dart';
import 'lesson_blocks.dart';
import 'lesson_kit.dart';
import 'lesson_conduction.dart';
import 'lesson_final.dart';
import 'lesson_rate.dart';
import 'lesson_rhythms.dart';
import 'lesson_stepper.dart';
import 'lesson_waves.dart';
import 'real_ecg.dart';

/// The body of each lesson, by slug. Built in batches (plan phase 4):
///   B: basics, leadplacement, waves, rate
///   C: normal, compare, atrial, ventricular
///   D: heartblocks, axis, conduction
///   E: chambers, ischemia, guided
/// A lesson not built yet shows its text in reading order, so it is never empty.
typedef LessonBodyBuilder = Widget Function(BuildContext context, EcgLearnLesson lesson, EcgLearnBundle bundle);

final Map<String, LessonBodyBuilder> lessonBodies = {
  // Batch B
  'basics': (context, l, b) => BasicsLesson(lesson: l, bundle: b),
  'leadplacement': (context, l, b) => LeadPlacementLesson(lesson: l, bundle: b),
  'waves': (context, l, b) => WavesLesson(lesson: l, bundle: b),
  'rate': (context, l, b) => RateLesson(lesson: l, bundle: b),
  // Batch C
  'normal': (context, l, b) => NormalLesson(lesson: l),
  'compare': (context, l, b) => CompareLesson(lesson: l),
  'atrial': (context, l, b) => AtrialLesson(lesson: l),
  'ventricular': (context, l, b) => VentricularLesson(lesson: l),
  // Batch D
  'heartblocks': (context, l, b) => HeartBlocksLesson(lesson: l),
  'axis': (context, l, b) => AxisLesson(lesson: l),
  'conduction': (context, l, b) => ConductionLesson(lesson: l),
  // Batch E
  'chambers': (context, l, b) => ChambersLesson(lesson: l),
  'ischemia': (context, l, b) => IschemiaLesson(lesson: l, territoriesUrl: b.images['territories']),
  'guided': (context, l, b) => GuidedLesson(lesson: l),
};

/// Every lesson body sees the bundle's media URLs (real ECG slots, pictures).
Widget lessonBody(BuildContext context, EcgLearnLesson lesson, EcgLearnBundle bundle) =>
    LessonMedia(urls: bundle.images, child: _lessonBody(context, lesson, bundle));

Widget _lessonBody(BuildContext context, EcgLearnLesson lesson, EcgLearnBundle bundle) {
  final c = J(lesson.content);
  final build = lessonBodies[lesson.slug];
  if (build != null) {
    // Hand-built lesson + any extra JSON steps (before its Recap).
    return LessonExtras(steps: stepsFromJson(c['extraSteps']), child: Builder(builder: (ctx) => build(ctx, lesson, bundle)));
  }
  // A lesson made only of JSON steps (Phase 6 lessons, or one added in admin).
  if (c['steps'].list.isNotEmpty) return StepsLesson(lesson: lesson);
  return _TextOnlyBody(lesson: lesson);
}

/// Placeholder until the interactive screen lands: every string, in order.
class _TextOnlyBody extends StatelessWidget {
  final EcgLearnLesson lesson;
  const _TextOnlyBody({required this.lesson});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final lines = <String>[];
    _collect(lesson.content, lines);
    return LessonStepper(steps: [
      LessonStep(
        label: 'Read',
        heading: lesson.title,
        children: [
          const Align(alignment: Alignment.centerLeft, child: LChip('Interactive version coming', tone: 'orange')),
          for (final l in lines) BoldText(l, style: TextStyle(fontSize: 14, height: 1.55, color: c.ink)),
        ],
      ),
    ]);
  }

  static const _skip = {'id', 'tone', 'icon', 'color', 'rhythm', 'p', 'slot', 'open', 'kind', 'button', 'danger'};

  void _collect(dynamic v, List<String> out) {
    if (v is String) {
      if (v.length > 2 && !RegExp(r'^#[0-9a-f]{3,8}$', caseSensitive: false).hasMatch(v) && !RegExp(r'^[a-z0-9]+$').hasMatch(v)) out.add(v);
    } else if (v is List) {
      for (final x in v) {
        _collect(x, out);
      }
    } else if (v is Map) {
      v.forEach((k, x) {
        if (!_skip.contains(k)) _collect(x, out);
      });
    }
  }
}
