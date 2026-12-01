import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';
import 'real_ecg.dart';

/// Content-driven steps (plan Phase 6): a step is `{label, heading, lead,
/// blocks[]}` in the lesson JSON. Used for the extra steps of existing
/// lessons (`content.extraSteps`) and for whole new lessons (`content.steps`).
///
/// Block types: text · callout · label · facts · points · table · lead ·
/// leads · axisWheel · qtTool · realEcg.

List<LessonStep> stepsFromJson(J steps) => [
      for (final s in steps.list)
        LessonStep(
          label: s['label'].s('Step'),
          heading: s['heading'].s(s['label'].s()),
          lead: s['lead'].isNull ? null : s['lead'].s(),
          children: [for (final b in s['blocks'].list) ContentBlock(b)],
        ),
    ];

/// The Recap step every lesson ends with: key points + optional extra blocks.
LessonStep recapStep(BuildContext context, J content, {List<Widget> extra = const []}) {
  final label = LessonChrome.of(context)?.label('recap', 'Recap') ?? 'Recap';
  return LessonStep(
    label: label,
    heading: label,
    children: [
      RecapPoints(content['recap']),
      for (final b in content['recapBlocks'].list) ContentBlock(b),
      ...extra,
    ],
  );
}

/// A whole lesson made of JSON steps + Recap (the new lessons).
class StepsLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const StepsLesson({super.key, required this.lesson});

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    return LessonStepper(steps: [...stepsFromJson(c['steps']), recapStep(context, c)]);
  }
}

class ContentBlock extends StatelessWidget {
  final J b;
  const ContentBlock(this.b, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    switch (b['type'].s()) {
      case 'text':
        return Muted(b['text'].s(), top: 0);
      case 'callout':
        final tone = switch (b['tone'].s()) { 'mint' => BoxTone.mint, 'rose' => BoxTone.rose, _ => BoxTone.blue };
        return LInfoBox(b['text'].s(), title: b['title'].isNull ? null : b['title'].s(), tone: tone);
      case 'label':
        return SectionLabel(b['text'].s());
      case 'facts':
        return FactBoxes(b['rows'].list.map((r) => (r[0].s(), r[1].s())).toList());
      case 'points':
        return PointList(b['rows'].list.map((r) => (r[0].s(), r[1].s())).toList());
      case 'table':
        return ComparisonTable(b);
      case 'lead':
        return PatternLead(b);
      case 'leads':
        return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          for (final (i, l) in b['items'].list.indexed) ...[if (i > 0) const SizedBox(height: 16), PatternLead(l)],
        ]);
      case 'axisWheel':
        return const AxisWheel();
      case 'qtTool':
        return QtTool(b);
      case 'realEcg':
        return RealEcg(b);
      default:
        return Text('Unknown block "${b['type'].s()}"', style: TextStyle(color: c.muted, fontSize: 12));
    }
  }
}

/// A labelled pattern strip: `{lead, note, title?, pattern{}, ruler?{beat}, caption?}`.
class PatternLead extends StatefulWidget {
  final J b;
  const PatternLead(this.b, {super.key});
  @override
  State<PatternLead> createState() => _PatternLeadState();
}

class _PatternLeadState extends State<PatternLead> {
  late PatternStrip strip;
  late PlottedStrip plot;

  @override
  void initState() {
    super.initState();
    _build();
  }

  @override
  void didUpdateWidget(PatternLead old) {
    super.didUpdateWidget(old);
    if (old.b.v != widget.b.v) _build();
  }

  void _build() {
    final p = widget.b['pattern'].v;
    strip = PatternStrip.fromJson(p is Map ? p : const {});
    plot = strip.plot();
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final b = widget.b;
    final mm = strip.mmUnit;
    final ruler = b['ruler'];
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (!b['title'].isNull) ...[PanelTitle(b['title'].s()), const SizedBox(height: 8)],
      if (!b['lead'].isNull) ...[LeadCaption(lead: b['lead'].s(), note: b['note'].s()), const SizedBox(height: 8)],
      LayoutBuilder(builder: (context, box) {
        SchematicPainter painter({double x0 = 0, double w = kStripW}) => SchematicPainter(
          plot: plot, w: w, x0: x0, h: strip.drawHeight, mm: mm, colors: c, label: '',
          topLayer: ruler.isNull
              ? null
              : (canvas, boost) {
                  // Marks the ST height at the J point (+ a few ms) of one beat.
                  final qrsBeats = strip.beats.where((x) => x.hasQrs).toList();
                  final i = ruler['beat'].i(1).clamp(0, qrsBeats.length - 1);
                  if (qrsBeats.isEmpty) return;
                  final beat = qrsBeats[i];
                  final tJ = beat.time + beat.morph.qrsDur + 0.01;
                  final x = tJ / strip.seconds * kStripW;
                  final yBase = strip.baseMm * mm;
                  final st = beat.morph.st;
                  final yJ = (strip.baseMm - st) * mm;
                  final paint = Paint()..color = c.error..strokeWidth = 2 / (kStripW / 900);
                  canvas.drawLine(Offset(x - 40, yBase), Offset(x + 40, yBase), Paint()..color = c.error.withValues(alpha: 0.5)..strokeWidth = 1.2);
                  canvas.drawLine(Offset(x + 14, yBase), Offset(x + 14, yJ), paint);
                  canvas.drawLine(Offset(x + 8, yBase), Offset(x + 20, yBase), paint);
                  canvas.drawLine(Offset(x + 8, yJ), Offset(x + 20, yJ), paint);
                  final mmText = st.abs().toStringAsFixed(1);
                  drawSvgText(canvas, ruler['label'].s('$mmText mm'), Offset(x + 24, (yBase + yJ) / 2 + 5 * boost), c.error, 11 * boost, anchorStart: true);
                },
        );
        // Long rhythm strips on a phone: two stacked halves, so waves stay readable.
        if (box.maxWidth < 600 && strip.seconds > 4) {
          return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            ScrollStrip(aspect: (kStripW / 2) / strip.drawHeight, painter: painter(w: kStripW / 2)),
            const SizedBox(height: 6),
            ScrollStrip(aspect: (kStripW / 2) / strip.drawHeight, painter: painter(x0: kStripW / 2, w: kStripW / 2)),
          ]);
        }
        return ScrollStrip(aspect: kStripW / strip.drawHeight, painter: painter());
      }),
      StripNote(b['caption'].s('25 mm/s · 10 mm/mV · schematic')),
    ]);
  }
}

/// Hexaxial reference wheel: lead angles + axis zones (Phase 6 facts).
class AxisWheel extends StatelessWidget {
  const AxisWheel({super.key});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 340),
          child: AspectRatio(aspectRatio: 1, child: CustomPaint(painter: _AxisWheelPainter(c))),
        ),
      ),
      const SizedBox(height: 12),
      GroupedList([
        for (final (name, range, color) in [
          ('Normal', '−30° to +90°', c.success),
          ('Left axis deviation', '−30° to −90°', c.warning),
          ('Right axis deviation', '+90° to +180°', c.error),
          ('Extreme axis', '−90° to ±180°', const Color(0xFF8B5CF6)),
        ])
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            child: Row(children: [
              Container(width: 12, height: 12, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
              const SizedBox(width: 10),
              Expanded(child: Text(name, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: c.navy))),
              Text(range, style: TextStyle(fontSize: 13.5, color: c.muted, fontWeight: FontWeight.w600)),
            ]),
          ),
      ]),
    ]);
  }
}

class _AxisWheelPainter extends CustomPainter {
  final LearnColors c;
  _AxisWheelPainter(this.c);

  // Screen angle: 0° = 3 o'clock (lead I), +90° = 6 o'clock (aVF); clockwise positive.
  Offset _at(Offset centre, double r, double deg) => centre + Offset(math.cos(deg * math.pi / 180), math.sin(deg * math.pi / 180)) * r;

  @override
  void paint(Canvas canvas, Size size) {
    final centre = size.center(Offset.zero);
    final r = size.width * 0.36;
    final rect = Rect.fromCircle(center: centre, radius: r);
    void zone(double from, double to, Color color) {
      canvas.drawArc(rect, from * math.pi / 180, (to - from) * math.pi / 180, true, Paint()..color = color.withValues(alpha: c.dark ? 0.28 : 0.2));
    }

    zone(-30, 90, c.success); // normal
    zone(-90, -30, c.warning); // LAD
    zone(90, 180, c.error); // RAD
    zone(180, 270, const Color(0xFF8B5CF6)); // extreme (−90 to ±180)
    canvas.drawCircle(centre, r, Paint()..style = PaintingStyle.stroke..color = c.border..strokeWidth = 1.5);

    final spoke = Paint()..color = c.ink.withValues(alpha: 0.55)..strokeWidth = 1.4;
    for (final (lead, deg) in [('I', 0.0), ('II', 60.0), ('III', 120.0), ('aVF', 90.0), ('aVL', -30.0), ('aVR', -150.0)]) {
      canvas.drawLine(centre, _at(centre, r, deg), spoke);
      canvas.drawCircle(_at(centre, r, deg), 3.5, Paint()..color = c.ink);
      final label = '$lead ${deg >= 0 ? '+' : '−'}${deg.abs().round()}°';
      final tp = TextPainter(
        text: TextSpan(text: label, style: TextStyle(fontFamily: kLearnFont, fontSize: 12.5, fontWeight: FontWeight.w800, color: c.navy)),
        textDirection: TextDirection.ltr,
      )..layout();
      final pos = _at(centre, r + 22, deg);
      tp.paint(canvas, pos - Offset(tp.width / 2, tp.height / 2));
    }
    canvas.drawCircle(centre, 4, Paint()..color = c.navy);
  }

  @override
  bool shouldRepaint(_AxisWheelPainter old) => old.c != c;
}

/// Measure the QT with calipers on one beat → live QTc (Bazett).
/// Block: `{type: qtTool, bpm, qt, labels{}}`.
class QtTool extends StatefulWidget {
  final J b;
  const QtTool(this.b, {super.key});
  @override
  State<QtTool> createState() => _QtToolState();
}

class _QtToolState extends State<QtTool> {
  late double bpm = widget.b['bpm'].d(75);
  late double qt = widget.b['qt'].d(0.46);
  late PatternStrip strip;
  late PlottedStrip plot;
  late List<double> calipers;

  @override
  void initState() {
    super.initState();
    _build();
  }

  void _build() {
    strip = PatternStrip.fromJson({
      'seconds': 3,
      'rhythm': {'type': 'regular', 'bpm': bpm, 'start': 0.35},
      'morph': {'qt': qt, 'tWidth': 0.075},
    });
    plot = strip.plot();
    // Start the calipers loosely around the first complete beat.
    final b0 = strip.beats.first.time;
    calipers = [(b0 - 0.03) / strip.seconds, (b0 + qt * 0.8) / strip.seconds];
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final measuredQt = (calipers[1] - calipers[0]).abs() * strip.seconds;
    final rr = 60 / bpm;
    final qtc = measuredQt / math.sqrt(rr);
    final ms = (qtc * 1000).round();
    final long = ms > 460 ? 'long' : (ms > 440 ? 'long in men' : (ms < 350 ? 'short' : 'normal'));
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      CaliperOverlay(
        style: CaliperStyle.rate,
        positions: calipers,
        tickStep: 0.04 / strip.seconds, // one small box
        onChanged: (p) => setState(() => calipers = p.map((x) => clampD(x, 0.01, 0.99)).toList()),
        child: Padding(
          padding: const EdgeInsets.only(top: 12),
          child: ScrollStrip(
            aspect: kStripW / strip.drawHeight,
            painter: SchematicPainter(plot: plot, w: kStripW, h: strip.drawHeight, mm: strip.mmUnit, colors: c, label: ''),
          ),
        ),
      ),
      StripNote('Lead II · 25 mm/s · drag the handles to the QRS start and the T end', right: '${bpm.round()} bpm'),
      const SizedBox(height: 14),
      IntrinsicHeight(child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Expanded(child: LMiniTool(label: 'QT', value: '${(measuredQt * 1000).round()}', unit: ' ms')),
        const SizedBox(width: 8),
        Expanded(child: LMiniTool(label: 'R–R', value: rr.toStringAsFixed(2), unit: ' s')),
        const SizedBox(width: 8),
        Expanded(child: LMiniTool(label: 'QTc', value: '$ms', unit: ' ms', note: long)),
      ])),
      const SizedBox(height: 10),
      LInfoBox('**QTc = QT ÷ √(R–R)** · ${(measuredQt * 1000).round()} ÷ √${rr.toStringAsFixed(2)} ≈ $ms ms'),
      const SizedBox(height: 14),
      LRange(
        label: 'Heart rate',
        valueText: '${bpm.round()} bpm',
        min: 50, max: 120, step: 5, value: bpm,
        onChanged: (v) => setState(() {
          bpm = v.roundToDouble();
          _build();
        }),
      ),
      LSegmented(
        options: const [('0.38', 'Normal QT'), ('0.46', 'Long QT')],
        selected: qt <= 0.4 ? '0.38' : '0.46',
        onChanged: (v) => setState(() {
          qt = double.parse(v);
          _build();
        }),
      ),
    ]);
  }
}
