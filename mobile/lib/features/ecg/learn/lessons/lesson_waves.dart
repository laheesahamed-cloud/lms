import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';

/// Lesson 3 — Wave Anatomy: Explore (tap a wave) → Learn (watch a beat) → Recap (reference values).
class WavesLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  final EcgLearnBundle bundle;
  const WavesLesson({super.key, required this.lesson, required this.bundle});

  @override
  State<WavesLesson> createState() => _WavesLessonState();
}

class _WavesLessonState extends State<WavesLesson> with SingleTickerProviderStateMixin {
  late final J c = J(widget.lesson.content);
  String? part;
  String rhythm = 'normal';
  final player = EcgPlayerController(seconds: 4.8);

  @override
  void initState() {
    super.initState();
    player.attach(this);
    player.reset(seconds: _rhythm['seconds'].d(4.8));
  }

  @override
  void dispose() {
    player.dispose();
    super.dispose();
  }

  J get _rhythm => c['beat']['rhythms'].list.firstWhere((r) => r['id'].s() == rhythm, orElse: () => const J(null));

  void _select(String id) {
    LearnHaptics.tap();
    setState(() => part = part == id ? null : id);
  }

  @override
  Widget build(BuildContext context) {
    final chrome = LessonChrome.of(context);
    final parts = c['parts'].list;
    final sel = part == null ? null : parts.firstWhere((p) => p['id'].s() == part, orElse: () => const J(null));
    final lc = LearnColors.of(context);
    final b = c['beat'];
    return LessonStepper(steps: [
      LessonStep(
        label: chrome?.label('explore', 'Explore') ?? 'Explore',
        heading: c['panelTitle'].s('Tap a waveform feature'),
        lead: c['diagram']['caption'].s(),
        children: [
          _AnatomyDiagram(part: part, onSelect: _select, speedNote: c['diagram']['note'].s('50 mm/s · 10 mm/mV')),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final p in parts) PillButton(p['title'].s(), selected: part == p['id'].s(), onTap: () => _select(p['id'].s())),
          ]),
          if (sel != null && !sel.isNull)
            LPanel(
              title: sel['title'].s(),
              child: FactBoxes([
                (c['refTitle'].s('Typical adult reference'), sel['ref'].s()),
                (c['pearlTitle'].s('Clinical pearl'), sel['pearl'].s()),
              ]),
            )
          else
            Text('Tap a part of the beat, or a button above.', style: TextStyle(fontSize: 13.5, color: lc.muted)),
        ],
      ),
      LessonStep(
        label: chrome?.label('learn', 'Learn') ?? 'Learn',
        heading: b['panelTitle'].s('Watch a complete beat'),
        children: _beat(context),
      ),
      LessonStep(
        label: chrome?.label('recap', 'Recap') ?? 'Recap',
        heading: chrome?.label('recap', 'Recap') ?? 'Recap',
        children: [
          RecapPoints(c['recap']),
          LPanel(
            title: c['refTitle'].s('Typical adult reference'),
            child: GroupedList([
              for (final p in parts)
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(p['title'].s(), style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: lc.navy)),
                    const SizedBox(height: 2),
                    Text(p['ref'].s(), style: TextStyle(fontSize: 12.5, color: lc.muted, height: 1.4)),
                  ]),
                ),
            ]),
          ),
        ],
      ),
    ]);
  }

  List<Widget> _beat(BuildContext context) {
    final b = c['beat'];
    final r = _rhythm;
    final lc = LearnColors.of(context);
    final labels = b['summaryLabels'].list.map((x) => x.s()).toList();
    String label(int i, String fb) => i < labels.length ? labels[i] : fb;
    final seconds = r['seconds'].d(4.8);
    final plot = rhythmPlot(rhythm, clampD(r['bpm'].d(75), 35, 230), seconds);
    return [
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(14),
          child: AspectRatio(
            aspectRatio: kBeatW / kBeatH,
            child: AnimatedBuilder(
              animation: player.progress,
              builder: (_, _) => CustomPaint(
                painter: _BeatPainter(plot: plot, kind: rhythm, progress: player.progress.value, colors: lc),
              ),
            ),
          ),
        ),
        EcgPlayerBar(player),
      ]),
      Wrap(spacing: 8, runSpacing: 8, children: [
        for (final x in b['rhythms'].list)
          PillButton(
            x['button'].s(),
            solid: true,
            danger: x['danger'].b(),
            selected: x['id'].s() == rhythm,
            onTap: () => setState(() {
              rhythm = x['id'].s();
              player.reset(seconds: x['seconds'].d(4.8));
            }),
          ),
      ]),
      FactBoxes([
        (label(0, 'Selected rhythm'), r['label'].s()),
        (label(1, 'What to notice'), r['notice'].s()),
        (label(2, 'Teaching point'), r['desc'].s()),
      ]),
      LInfoBox(b['note']['text'].s(), title: b['note']['title'].s(), tone: BoxTone.mint),
    ];
  }
}

/// Beat animator: grey trace, red reveal up to the play position, P/QRS/T tags.
class _BeatPainter extends CustomPainter {
  final PlottedStrip plot;
  final String kind;
  final double progress;
  final LearnColors colors;
  _BeatPainter({required this.plot, required this.kind, required this.progress, required this.colors});

  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / kBeatW, sy = size.height / kBeatH;
    canvas.drawRect(Offset.zero & size, Paint()..color = colors.paper);
    final small = Paint()..color = colors.gridSmall..strokeWidth = 1;
    final big = Paint()..color = colors.gridBig..strokeWidth = 1.5;
    var i = 0;
    for (double x = 0; x <= kBeatW; x += 15, i++) {
      canvas.drawLine(Offset(x * sx, 0), Offset(x * sx, size.height), i % 5 == 0 ? big : small);
    }
    i = 0;
    for (double y = 0; y <= kBeatH; y += 15, i++) {
      canvas.drawLine(Offset(0, y * sy), Offset(size.width, y * sy), i % 5 == 0 ? big : small);
    }
    final path = Path()..moveTo(plot.xs[0] * sx, plot.ys[0] * sy);
    for (var k = 1; k < plot.xs.length; k++) {
      path.lineTo(plot.xs[k] * sx, plot.ys[k] * sy);
    }
    canvas.drawPath(path, Paint()..style = PaintingStyle.stroke..strokeWidth = 2.4..color = const Color(0xD1AEB8C8)..strokeJoin = StrokeJoin.round);
    canvas.save();
    canvas.clipRect(Rect.fromLTWH(0, 0, progress * size.width, size.height));
    canvas.drawPath(path, Paint()..style = PaintingStyle.stroke..strokeWidth = 2.1..color = const Color(0xFFE64C62)..strokeJoin = StrokeJoin.round);
    canvas.restore();

    if (const {'normal', 'brady', 'tachy', 'st'}.contains(kind)) {
      const scale = 58.0;
      final pY = kind == 'tachy' ? 162.0 : 142 - 0.16 * scale - 12;
      const tY = 142 - 0.35 * scale - 12;
      double px(double t) => t / plot.seconds * kBeatW * sx;
      final shown = plot.beats.where((b) => b > 0.2 && b < plot.seconds - 0.25).take(4).toList();
      for (var b = 0; b < shown.length; b++) {
        final t = shown[b];
        _text(canvas, 'P', Offset(px(t - 0.18), pY * sy), const Color(0xFF0B84C6), 12);
        _text(canvas, 'QRS', Offset(px(t), 31 * sy), const Color(0xFFD13F58), 13);
        _text(canvas, 'T', Offset(px(t + 0.3), tY * sy), const Color(0xFF16854F), 12);
        if (b < 3) _text(canvas, 'Beat ${b + 1}', Offset(px(t + 0.07), 239 * sy), const Color(0xFF657997), 10);
      }
    }
  }

  void _text(Canvas canvas, String s, Offset baseline, Color color, double size) {
    final tp = TextPainter(
      text: TextSpan(text: s, style: TextStyle(fontFamily: kLearnFont, color: color, fontSize: size, fontWeight: FontWeight.w900)),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, baseline - Offset(tp.width / 2, tp.height * 0.8));
  }

  @override
  bool shouldRepaint(_BeatPainter old) => old.plot != plot || old.progress != progress || old.colors != colors || old.kind != kind;
}

// ── the tap-a-wave diagram (source anatomyGraph, 1200 × 300 at 50 mm/s) ─────

const double _aw = 1200, _ah = 300;
const double _box = 15;
const double _pStart = 6 * _box, _pEnd = 10 * _box, _qrsStart = 13.5 * _box, _qrsEnd = 17.5 * _box;
const double _tStart = 21.5 * _box, _tEnd = 31.5 * _box, _rPeak = 229, _beat = 600;

/// id → (from, to, label, fill, stroke) — source waveAnatomyModel().features.
const Map<String, (double, double, String, Color, Color)> _features = {
  'p': (_pStart, _pEnd, 'P wave', Color(0xFF38BDF8), Color(0xFF0284C7)),
  'prseg': (_pEnd, _qrsStart, 'PR segment', Color(0xFF5EEAD4), Color(0xFF0F766E)),
  'pr': (_pStart, _qrsStart, 'PR interval', Color(0xFFFBBF24), Color(0xFFB45309)),
  'qrs': (_qrsStart, _qrsEnd, 'QRS complex', Color(0xFFF87171), Color(0xFFB91C1C)),
  'st': (_qrsEnd, _tStart, 'ST segment', Color(0xFFC084FC), Color(0xFF7E22CE)),
  't': (_tStart, _tEnd, 'T wave', Color(0xFF4ADE80), Color(0xFF15803D)),
  'qt': (_qrsStart, _tEnd, 'QT interval', Color(0xFFFB923C), Color(0xFFC2410C)),
  'rr': (_rPeak, _rPeak + _beat, 'R–R interval', Color(0xFFF9A8D4), Color(0xFFBE185D)),
};

class _AnatomyDiagram extends StatelessWidget {
  final String? part;
  final ValueChanged<String> onSelect;
  final String speedNote;
  const _AnatomyDiagram({required this.part, required this.onSelect, required this.speedNote});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return ClipRRect(
      borderRadius: BorderRadius.circular(14),
      child: AspectRatio(
        aspectRatio: _aw / _ah,
        child: LayoutBuilder(builder: (context, box) {
          final sx = box.maxWidth / _aw, sy = box.maxHeight / _ah;
          // Tap zones: P, PR segment, QRS, ST, T on both beats; R–R along the top.
          final zones = <Widget>[];
          for (final off in [0.0, _beat]) {
            for (final id in const ['p', 'prseg', 'qrs', 'st', 't']) {
              final f = _features[id]!;
              zones.add(Positioned(
                left: (f.$1 + off) * sx, top: 0, width: (f.$2 - f.$1) * sx, height: box.maxHeight,
                child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: () => onSelect(id)),
              ));
            }
          }
          zones.add(Positioned(
            left: _rPeak * sx, top: 0, width: _beat * sx, height: 35 * sy,
            child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: () => onSelect('rr')),
          ));
          return Stack(children: [
            Positioned.fill(child: CustomPaint(painter: _AnatomyPainter(part: part, colors: c, speedNote: speedNote))),
            ...zones,
          ]);
        }),
      ),
    );
  }
}

class _AnatomyPainter extends CustomPainter {
  final String? part;
  final LearnColors colors;
  final String speedNote;
  _AnatomyPainter({required this.part, required this.colors, required this.speedNote});

  Path _wave() => Path()
    ..moveTo(25, 170)
    ..lineTo(_pStart, 170)
    ..cubicTo(99, 170, 103, 152, 114, 149)
    ..cubicTo(125, 145, 137, 151, 143, 162)
    ..cubicTo(147, 168, 149, 170, _pEnd, 170)
    ..lineTo(_qrsStart, 170)
    ..cubicTo(207, 170, 209, 178, 213, 178)
    ..cubicTo(217, 178, 222, 108, 229, 42)
    ..lineTo(246, 205)
    ..cubicTo(251, 184, 256, 170, _qrsEnd, 170)
    ..lineTo(_tStart, 170)
    ..cubicTo(342, 170, 358, 153, 376, 143)
    ..cubicTo(391, 136, 405, 139, 419, 148)
    ..cubicTo(437, 162, 452, 170, _tEnd, 170)
    ..lineTo(535, 170);

  double _boost = 1;

  @override
  void paint(Canvas canvas, Size size) {
    // Labels are drawn in 1200-unit space: scale them up on a phone.
    _boost = (0.9 / (size.width / _aw)).clamp(1.0, 2.6);
    canvas.save();
    canvas.scale(size.width / _aw, size.height / _ah);
    canvas.drawRect(const Rect.fromLTWH(0, 0, _aw, _ah), Paint()..color = colors.paper);
    final small = Paint()..color = colors.gridSmall..strokeWidth = 1;
    final big = Paint()..color = colors.gridBig..strokeWidth = 1.4;
    var i = 0;
    for (double x = 0; x <= _aw; x += 15, i++) {
      canvas.drawLine(Offset(x, 0), Offset(x, _ah), i % 5 == 0 ? big : small);
    }
    i = 0;
    for (double y = 0; y <= _ah; y += 15, i++) {
      canvas.drawLine(Offset(0, y), Offset(_aw, y), i % 5 == 0 ? big : small);
    }

    final trace = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3.3
      ..color = colors.trace
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final wave = _wave();
    canvas.drawPath(wave, trace);
    canvas.drawLine(const Offset(535, 170), const Offset(625, 170), trace);
    canvas.drawPath(wave.shift(const Offset(_beat, 0)), trace);

    final p = part;
    if (p == 'rr') {
      final f = _features['rr']!;
      final paint = Paint()..color = f.$5..strokeWidth = 3..strokeCap = StrokeCap.round;
      canvas.drawLine(const Offset(_rPeak, 31), const Offset(_rPeak + _beat, 31), paint);
      canvas.drawLine(const Offset(_rPeak, 25), const Offset(_rPeak, 38), paint);
      canvas.drawLine(const Offset(_rPeak + _beat, 25), const Offset(_rPeak + _beat, 38), paint);
      _text(canvas, f.$3, const Offset(_rPeak + _beat / 2, 20), f.$5, 18);
    } else if (p != null && _features.containsKey(p)) {
      final f = _features[p]!;
      final segment = p == 'prseg' || p == 'st';
      for (final off in [0.0, _beat]) {
        final l = f.$1 + off, r = f.$2 + off, mid = (l + r) / 2;
        final withLabel = off == 0;
        if (segment) {
          canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(l, 153, r - l, 34), const Radius.circular(6)),
              Paint()..color = f.$4.withValues(alpha: 0.35));
          final stroke = Paint()..color = f.$5..strokeWidth = 4..strokeCap = StrokeCap.round;
          canvas.drawLine(Offset(l, 170), Offset(r, 170), stroke);
          canvas.drawCircle(Offset(l, 170), 4, Paint()..color = f.$5);
          canvas.drawCircle(Offset(r, 170), 4, Paint()..color = f.$5);
          if (withLabel) _text(canvas, f.$3, Offset(mid, 211), f.$5, 18);
        } else {
          canvas.drawRect(Rect.fromLTWH(l, 0, r - l, _ah), Paint()..color = f.$4.withValues(alpha: 0.16));
          final edge = Paint()..color = f.$5.withValues(alpha: 0.75)..strokeWidth = 2;
          canvas.drawLine(Offset(l, 0), Offset(l, _ah), edge);
          canvas.drawLine(Offset(r, 0), Offset(r, _ah), edge);
          if (withLabel) _text(canvas, f.$3, Offset(mid, 268), f.$5, 18);
        }
        // Letter tags (source labelOne), on both beats.
        if (p == 'qrs') {
          const red = Color(0xFFB91C1C);
          _text(canvas, 'Q', Offset(213 + off, 198), red, 17);
          _text(canvas, 'R', Offset(229 + off, 27), red, 17);
          _text(canvas, 'S', Offset(246 + off, 226), red, 17);
        } else if (p == 'p') {
          _text(canvas, 'P', Offset(120 + off, 134), const Color(0xFF0284C7), 17);
        } else if (p == 't') {
          _text(canvas, 'T', Offset(396 + off, 126), const Color(0xFF15803D), 17);
        }
      }
    }
    _text(canvas, speedNote, const Offset(25, 58), colors.muted, 15, left: true);
    canvas.restore();
  }

  /// Text with its baseline at [at] (SVG text-anchor middle, or start).
  void _text(Canvas canvas, String s, Offset at, Color color, double size, {bool left = false}) {
    final tp = TextPainter(
      text: TextSpan(text: s, style: TextStyle(fontFamily: kLearnFont, color: color, fontSize: size * _boost, fontWeight: FontWeight.w800)),
      textDirection: TextDirection.ltr,
    )..layout();
    final base = tp.computeDistanceToActualBaseline(TextBaseline.alphabetic);
    tp.paint(canvas, Offset(left ? at.dx : at.dx - tp.width / 2, at.dy - base));
  }

  @override
  bool shouldRepaint(_AnatomyPainter old) => old.part != part || old.colors != colors;
}
