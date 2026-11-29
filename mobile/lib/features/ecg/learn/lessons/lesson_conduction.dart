import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';

/// Lessons 9–11: Heart Blocks, Axis, Bundle Branch Blocks — one example per
/// step, then Recap (plan Phase 5, R3).

String _lbl(BuildContext context, String key, String fb) => LessonChrome.of(context)?.label(key, fb) ?? fb;

// ── 9 · Heart Blocks: 1st → Mobitz I → Mobitz II → Complete → Recap ──────────

class HeartBlocksLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const HeartBlocksLesson({super.key, required this.lesson});

  static String _short(String id) => switch (id) {
        'first' => '1st degree',
        'mobitz1' => 'Mobitz I',
        'mobitz2' => 'Mobitz II',
        'third' => 'Complete',
        _ => id,
      };

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final labels = c['labels'];
    final blocks = c['blocks'].list;
    return LessonStepper(steps: [
      for (final (i, b) in blocks.indexed)
        LessonStep(
          label: _short(b['id'].s()),
          heading: b['title'].s(),
          lead: b['summary'].s(),
          children: [
            if (i == 0) LInfoBox(c['howTo']['text'].s()),
            _AvBlock(block: b, labels: labels),
            FactBoxes([(labels['clue'].s('ECG clue'), b['clue'].s()), (labels['clinical'].s('Clinical note'), b['clinical'].s())]),
          ],
        ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [
          RecapPoints(c['recap']),
          LInfoBox(c['howTo']['text'].s()),
          Muted(c['footnote'].s(), top: 0),
        ],
      ),
    ]);
  }
}

class _AvBlock extends StatefulWidget {
  final J block;
  final J labels;
  const _AvBlock({required this.block, required this.labels});
  @override
  State<_AvBlock> createState() => _AvBlockState();
}

class _AvBlockState extends State<_AvBlock> {
  late AvModel model;
  late PlottedStrip plot;

  @override
  void initState() {
    super.initState();
    _build();
  }

  @override
  void didUpdateWidget(_AvBlock old) {
    super.didUpdateWidget(old);
    if (old.block.v != widget.block.v) _build();
  }

  void _build() {
    final m = widget.block['model'];
    final qrs = m['qrs'].list.map((x) => x.d()).toList();
    model = avModel(
      pCount: m['pCount'].i(8),
      pStart: m['pStart'].d(0.2),
      pp: m['pp'].d(0.75),
      pr: m['pr'].list.map((x) => x.d()).toList(),
      dropEvery: m['dropEvery'].i(0),
      qrs: qrs.isEmpty ? null : qrs,
    );
    plot = avPlot(model);
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final l = widget.labels;
    double x(double t) => t * 150;
    final amber = c.warning;
    SchematicPainter painter({double x0 = 0, double w = 900}) => SchematicPainter(
          plot: plot, w: w, h: 212, mm: 6, colors: c, x0: x0,
          label: '',
          // Dropped beats: amber band + "no QRS", under the trace.
          overlay: (canvas, boost) {
            for (final t in model.dropped) {
              final r = RRect.fromRectAndRadius(Rect.fromLTWH(x(t) - 10, 40, 34, 112), const Radius.circular(9));
              canvas.drawRRect(r, Paint()..color = amber.withValues(alpha: c.dark ? 0.18 : 0.14));
              canvas.drawRRect(r, Paint()..style = PaintingStyle.stroke..strokeWidth = 1.5..color = amber.withValues(alpha: 0.6));
              drawSvgText(canvas, l['dropped'].s('no QRS'), Offset(x(t + 0.05), 34), amber, 11 * boost);
            }
          },
          // PR brackets and P marks, over the trace.
          topLayer: (canvas, boost) {
            final blue = Paint()..style = PaintingStyle.stroke..color = c.blue..strokeWidth = 1.6;
            for (final (p, q, label) in model.pr) {
              canvas.drawPath(Path()..moveTo(x(p), 157)..lineTo(x(p), 165)..lineTo(x(q), 165)..lineTo(x(q), 157), blue);
              drawSvgText(canvas, label, Offset((x(p) + x(q)) / 2, 152), c.blue, 9.5 * boost);
            }
            for (final t in model.p) {
              final dropped = model.dropped.contains(t);
              drawSvgText(canvas, 'P', Offset(x(t + 0.052), 200), dropped ? amber : c.blue, 11 * boost, weight: FontWeight.w900);
            }
          },
        );
    return LayoutBuilder(builder: (context, box) {
      final caption = StripNote(l['strip'].s('Lead II · 25 mm/s · schematic'));
      if (box.maxWidth >= 600) {
        return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [ScrollStrip(aspect: 900 / 212, painter: painter()), caption]);
      }
      // Phone: the 6-second strip as two stacked 3-second halves, so the PR
      // brackets and P marks stay readable.
      return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        ScrollStrip(aspect: 450 / 212, painter: painter(w: 450)),
        const SizedBox(height: 6),
        ScrollStrip(aspect: 450 / 212, painter: painter(x0: 450, w: 450)),
        caption,
      ]);
    });
  }
}

// ── 10 · Axis: Normal → Leftward → Right → Extreme → Recap ──────────────────

class AxisLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const AxisLesson({super.key, required this.lesson});

  static String _short(String title) {
    final t = title.toLowerCase();
    if (t.startsWith('normal')) return 'Normal';
    if (t.startsWith('left')) return 'Left';
    if (t.startsWith('right')) return 'Right';
    if (t.startsWith('extreme')) return 'Extreme';
    return title;
  }

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final labels = c['labels'];
    return LessonStepper(steps: [
      for (final card in c['cards'].list)
        LessonStep(
          label: _short(card['title'].s()),
          heading: card['title'].s(),
          lead: card['spot'].s(),
          children: [
            _AxisChips(leadI: card['leadI'].d(), avf: card['avf'].d()),
            _AxisStrip(label: 'Lead I', net: card['leadI'].d(), labels: labels),
            _AxisStrip(label: 'aVF', net: card['avf'].d(), labels: labels),
            LInfoBox(card['condition'].s(), tone: BoxTone.mint),
            FactBoxes([(labels['clinical'].s('Clinical conditions'), card['clinical'].s())]),
          ],
        ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [RecapPoints(c['recap'])],
      ),
    ]);
  }
}

class _AxisChips extends StatelessWidget {
  final double leadI, avf;
  const _AxisChips({required this.leadI, required this.avf});
  @override
  Widget build(BuildContext context) => Wrap(spacing: 8, children: [
        LChip('Lead I ${leadI >= 0 ? '↑' : '↓'}', tone: leadI < 0 ? 'red' : ''),
        LChip('aVF ${avf >= 0 ? '↑' : '↓'}', tone: avf < 0 ? 'red' : ''),
      ]);
}

/// Lead strip with the "net upright / downward" caption above it.
class _AxisStrip extends StatelessWidget {
  final String label;
  final double net;
  final J labels;
  const _AxisStrip({required this.label, required this.net, required this.labels});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final direction = net >= 0 ? labels['up'].s('net upright') : labels['down'].s('net downward');
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      LeadCaption(lead: label, note: direction),
      const SizedBox(height: 8),
      ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: SizedBox(height: 130, child: CustomPaint(painter: _AxisPainter(plot: axisLeadPlot(net), colors: c))),
      ),
    ]);
  }
}

class _AxisPainter extends CustomPainter {
  final PlottedStrip plot;
  final LearnColors colors;
  _AxisPainter({required this.plot, required this.colors});

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = colors.paper);
    final small = Paint()..color = colors.gridSmall..strokeWidth = 1;
    final big = Paint()..color = colors.gridBig..strokeWidth = 1;
    for (double x = 0; x <= size.width; x += 10) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), (x % 50 == 0) ? big : small);
    }
    for (double y = 0; y <= size.height; y += 10) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), (y % 50 == 0) ? big : small);
    }
    final sx = size.width / kAxisW, sy = size.height / kAxisH;
    canvas.drawLine(Offset(0, kAxisBase * sy), Offset(size.width, kAxisBase * sy), Paint()..color = colors.gridBig..strokeWidth = 1.2);
    final path = Path()..moveTo(plot.xs[0] * sx, plot.ys[0] * sy);
    for (var i = 1; i < plot.xs.length; i++) {
      path.lineTo(plot.xs[i] * sx, plot.ys[i] * sy);
    }
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.3
        ..color = colors.trace
        ..strokeJoin = StrokeJoin.round
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(_AxisPainter old) => old.plot != plot || old.colors != colors;
}

// ── 11 · Bundle Branch Blocks: RBBB → LBBB → Recap ──────────────────────────

class ConductionLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const ConductionLesson({super.key, required this.lesson});

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final cards = c['cards'].list;
    return LessonStepper(steps: [
      for (final (i, card) in cards.indexed)
        LessonStep(
          label: card['title'].s().contains('RBBB') ? 'RBBB' : (card['title'].s().contains('LBBB') ? 'LBBB' : card['title'].s()),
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
