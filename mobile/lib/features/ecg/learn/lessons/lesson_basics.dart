import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';

/// Lesson 1 — ECG Basics: Explore (move the strip) → Learn (paper + leads) → Recap.
class BasicsLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  final EcgLearnBundle bundle;
  const BasicsLesson({super.key, required this.lesson, required this.bundle});

  @override
  State<BasicsLesson> createState() => _BasicsLessonState();
}

class _BasicsLessonState extends State<BasicsLesson> with SingleTickerProviderStateMixin {
  late final J c = J(widget.lesson.content);
  late final J d = c['move']['defaults'];
  late double bpm, gain, offset, zoom;
  late int speed;
  late List<double> calipers;
  final player = EcgPlayerController(seconds: 6);
  double? _panStartX, _panStartOffset;

  @override
  void initState() {
    super.initState();
    player.attach(this);
    _reset();
  }

  void _reset() {
    bpm = d['bpm'].d(75);
    gain = d['gain'].d(1);
    offset = d['offset'].d(0);
    zoom = d['zoom'].d(1);
    speed = d['speed'].i(25);
    final cal = d['calipers'].list;
    calipers = cal.length == 2 ? [cal[0].d(0.34), cal[1].d(0.49)] : [0.34, 0.49];
    player.reset(seconds: speed == 50 ? 3 : 6);
  }

  @override
  void dispose() {
    player.dispose();
    super.dispose();
  }

  double get duration => speed == 50 ? 3 : 6;

  @override
  Widget build(BuildContext context) {
    final chrome = LessonChrome.of(context);
    final aside = c['aside'];
    final leads = c['leads'];
    return LessonStepper(steps: [
      LessonStep(
        label: chrome?.label('explore', 'Explore') ?? 'Explore',
        heading: c['move']['panelTitle'].s('Moveable ECG basics'),
        lead: '${c['move']['tip']['title'].s()} ${c['move']['tip']['text'].s()}'.trim(),
        children: _move(context),
      ),
      LessonStep(
        label: chrome?.label('learn', 'Learn') ?? 'Learn',
        heading: aside['title'].s('How to read the strip'),
        children: [
          PointList(aside['points'].list.map((p) => (p[0].s(), p[1].s())).toList()),
          LPanel(
            title: c['overview']['title'].s('Lead overview'),
            child: FactBoxes([for (final item in c['overview']['items'].list) (item[0].s(), item[1].s())]),
          ),
          LPanel(title: 'Lead placement', child: LeadFigures(homeImages: homeImages(widget.bundle), urls: widget.bundle.images)),
          LInfoBox(leads['info']['text'].s(), title: leads['info']['title'].s()),
          LTable.fromJson(leads['chestTable']),
          LTable.fromJson(leads['limbTable']),
        ],
      ),
      LessonStep(
        label: chrome?.label('recap', 'Recap') ?? 'Recap',
        heading: chrome?.label('recap', 'Recap') ?? 'Recap',
        children: [
          RecapPoints(c['recap']),
          LInfoBox(leads['tip']['text'].s(), title: leads['tip']['title'].s(), tone: BoxTone.mint),
        ],
      ),
    ]);
  }

  List<Widget> _move(BuildContext context) {
    final m = c['move'];
    final labels = m['labels'];
    final ranges = m['ranges'];
    final spec = StripSpec(bpm: bpm, duration: duration, speed: speed, gain: gain);
    final r = caliperReading(calipers[0], calipers[1], duration: duration, speed: speed, zoom: zoom);

    (double, double, double) range(String k, List<double> fb) {
      final l = ranges[k].list;
      return l.length == 3 ? (l[0].d(), l[1].d(), l[2].d()) : (fb[0], fb[1], fb[2]);
    }

    final (bMin, bMax, bStep) = range('bpm', [40, 160, 1]);
    final (gMin, gMax, gStep) = range('gain', [0.5, 1.8, 0.1]);
    final (oMin, oMax, oStep) = range('offset', [-35, 35, 1]);
    final (zMin, zMax, zStep) = range('zoom', [0.8, 1.8, 0.1]);

    return [
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        // Drag the strip; drag the two calipers.
        LayoutBuilder(builder: (context, box) {
          final w = box.maxWidth;
          return ClipRRect(
            borderRadius: BorderRadius.circular(14),
            // No paper behind the label row: the strip draws its own paper,
            // so the Start/End labels sit on the page, not on a dark band.
            child: ColoredBox(
              color: Colors.transparent,
              child: GestureDetector(
                onHorizontalDragStart: (e) {
                  LearnHaptics.grab();
                  _panStartX = e.localPosition.dx;
                  _panStartOffset = offset;
                },
                onHorizontalDragUpdate: (e) {
                  if (_panStartX == null) return;
                  setState(() => offset = clampD(_panStartOffset! + (e.localPosition.dx - _panStartX!) / w * 100, oMin, oMax).roundToDouble());
                },
                onHorizontalDragEnd: (_) => _panStartX = null,
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 34),
                  child: CaliperOverlay(
                    style: CaliperStyle.basic,
                    positions: calipers,
                    labels: const ['Start', 'End'],
                    tickStep: 0.2 / duration * zoom, // one large box
                    onChanged: (p) => setState(() => calipers = p.map((x) => clampD(x, 0.02, 0.98)).toList()),
                    child: Transform(
                      alignment: Alignment.center,
                      transform: Matrix4.identity()
                        ..translateByDouble(offset / 100 * w, 0, 0, 1)
                        ..scaleByDouble(zoom, 1, 1, 1),
                      child: EcgStrip(spec, playhead: player.progress, playing: player.playing),
                    ),
                  ),
                ),
              ),
            ),
          );
        }),
        EcgPlayerBar(player),
      ]),
      IntrinsicHeight(child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Expanded(child: LMiniTool(label: labels['interval'].s('Interval'), value: r.seconds.toStringAsFixed(2), unit: ' s')),
        const SizedBox(width: 8),
        Expanded(child: LMiniTool(label: labels['rate'].s('Rate'), value: '${r.bpm}', unit: ' bpm')),
        const SizedBox(width: 8),
        Expanded(child: LMiniTool(label: labels['boxes'].s('Boxes'), value: r.largeBoxes.toStringAsFixed(1), unit: ' large', note: '${r.smallBoxes.toStringAsFixed(0)} small')),
      ])),
      LSegmented(
        options: const [('25', '25 mm/s'), ('50', '50 mm/s')],
        selected: '$speed',
        onChanged: (v) => setState(() {
          speed = int.parse(v);
          player.reset(seconds: duration);
        }),
      ),
      Column(children: [
        LRange(label: labels['bpm'].s('Heart rate'), valueText: '${bpm.round()} bpm', min: bMin, max: bMax, step: bStep, value: bpm,
            onChanged: (v) => setState(() => bpm = v.roundToDouble())),
        LRange(label: labels['gain'].s('Wave height / gain'), valueText: '${gain.toStringAsFixed(1)}×', min: gMin, max: gMax, step: gStep, value: gain,
            onChanged: (v) => setState(() => gain = (v * 10).round() / 10)),
        LRange(label: labels['offset'].s('Move strip'), valueText: '${offset.round()}%', min: oMin, max: oMax, step: oStep, value: offset,
            onChanged: (v) => setState(() => offset = v.roundToDouble())),
        LRange(label: labels['zoom'].s('Zoom strip'), valueText: '${zoom.toStringAsFixed(1)}×', min: zMin, max: zMax, step: zStep, value: zoom,
            onChanged: (v) => setState(() => zoom = (v * 10).round() / 10)),
      ]),
      LButton(c['aside']['reset'].s('Reset'), icon: Icons.refresh_rounded, kind: LButtonKind.soft, full: true, onTap: () => setState(_reset)),
    ];
  }
}

/// Lesson 2 — Lead Placement: Explore (pictures) → Learn (where each goes) → Recap (mistakes + key points).
class LeadPlacementLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  final EcgLearnBundle bundle;
  const LeadPlacementLesson({super.key, required this.lesson, required this.bundle});

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final chrome = LessonChrome.of(context);
    Widget table(J t) => LPanel(title: t['title'].s(), child: LTable.fromJson(t));
    return LessonStepper(steps: [
      LessonStep(
        label: chrome?.label('explore', 'Explore') ?? 'Explore',
        heading: 'See the electrodes',
        children: [
          PlacementCallout(c['callout'].s()),
          LeadFigures(homeImages: homeImages(bundle), urls: bundle.images),
        ],
      ),
      LessonStep(
        label: chrome?.label('learn', 'Learn') ?? 'Learn',
        heading: 'Where each one goes',
        children: [table(c['chestTable']), table(c['limbTable']), table(c['groupsTable'])],
      ),
      LessonStep(
        label: chrome?.label('recap', 'Recap') ?? 'Recap',
        heading: chrome?.label('recap', 'Recap') ?? 'Recap',
        children: [
          RecapPoints(c['recap']),
          LPanel(
            title: c['mistakes']['title'].s(),
            child: AnalysisList(c['mistakes']['items'].list.map((m) => (m[0].s(), m[1].s(), null)).toList()),
          ),
        ],
      ),
    ]);
  }
}
