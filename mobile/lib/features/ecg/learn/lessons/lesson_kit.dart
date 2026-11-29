import 'package:flutter/material.dart';

import '../../../../widgets/saved_network_image.dart';
import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';

/// Lesson building blocks in the app's flat style (plan Phase 5, R7): one
/// surface level, grouped rows, tinted callouts, strips straight on the page.

/// Safe JSON access: `J(content)['move']['labels'].s('bpm')`.
class J {
  final dynamic v;
  const J(this.v);
  J operator [](Object key) {
    if (key is int && v is List && key < (v as List).length) return J((v as List)[key]);
    if (key is String && v is Map) return J((v as Map)[key]);
    return const J(null);
  }

  String s([String fallback = '']) => v is String ? v as String : (v == null ? fallback : '$v');
  double d([double fallback = 0]) => v is num ? (v as num).toDouble() : fallback;
  int i([int fallback = 0]) => v is num ? (v as num).toInt() : fallback;
  bool b([bool fallback = false]) => v is bool ? v as bool : fallback;
  List<J> get list => v is List ? (v as List).map(J.new).toList() : const [];
  bool get isNull => v == null;
}

/// home.images (slot → {labels, alt}) as a map.
Map<String, dynamic> homeImages(EcgLearnBundle b) =>
    b.home['images'] is Map ? Map<String, dynamic>.from(b.home['images'] as Map) : const {};

/// A table as grouped rows: first column bold, others below / beside.
class LTable extends StatelessWidget {
  final List<String> head;
  final List<List<String>> rows;
  const LTable({super.key, required this.head, required this.rows});

  factory LTable.fromJson(J t) => LTable(
        head: t['head'].list.map((h) => h.s()).toList(),
        rows: t['rows'].list.map((r) => r.list.map((c) => c.s()).toList()).toList(),
      );

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    // Short keys (V1, RA) sit in a narrow column; longer ones (Inferior) head the row.
    final stacked = rows.any((r) => r.isNotEmpty && r[0].length > 3);
    if (stacked) {
      return GroupedList([
        for (final r in rows)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text.rich(TextSpan(children: [
                TextSpan(text: r.isNotEmpty ? r[0] : '', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: c.blue)),
                if (r.length > 1) TextSpan(text: '   ${r[1]}', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: c.navy)),
              ])),
              if (r.length > 2) ...[
                const SizedBox(height: 3),
                Text(r[2], style: TextStyle(fontSize: 12.5, color: c.muted, height: 1.45)),
              ],
            ]),
          ),
      ]);
    }
    return GroupedList([
      for (final r in rows)
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            SizedBox(
              width: 44,
              child: Text(r.isNotEmpty ? r[0] : '', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: c.blue, height: 1.45)),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                if (r.length > 1) Text(r[1], style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: c.navy, height: 1.45)),
                if (r.length > 2) ...[
                  const SizedBox(height: 2),
                  Text(r[2], style: TextStyle(fontSize: 12.5, color: c.muted, height: 1.45)),
                ],
              ]),
            ),
          ]),
        ),
    ]);
  }
}

/// Numbered rows (title, note, optional answer on the right) in one group.
class AnalysisList extends StatelessWidget {
  final List<(String title, String note, String? answer)> items;
  const AnalysisList(this.items, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return GroupedList([
      for (var i = 0; i < items.length; i++)
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            NumberBadge(i + 1),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(items[i].$1, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: c.navy)),
                const SizedBox(height: 2),
                Text(items[i].$2, style: TextStyle(fontSize: 12.5, color: c.muted, height: 1.4)),
              ]),
            ),
            if (items[i].$3 != null) ...[
              const SizedBox(width: 8),
              Text(items[i].$3!, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: c.success)),
            ],
          ]),
        ),
    ]);
  }
}

/// Small number tile.
class NumberBadge extends StatelessWidget {
  final int n;
  const NumberBadge(this.n, {super.key});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Container(
      width: 26, height: 26,
      decoration: BoxDecoration(color: c.blueSoft, borderRadius: BorderRadius.circular(8)),
      alignment: Alignment.center,
      child: Text('$n', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: c.blue)),
    );
  }
}

/// Two blocks side by side when wide, stacked on a phone.
class Comparison extends StatelessWidget {
  final List<Widget> panels;
  final double breakpoint;
  const Comparison(this.panels, {super.key, this.breakpoint = 560});

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, box) {
        if (box.maxWidth < breakpoint) {
          return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            for (var i = 0; i < panels.length; i++) ...[if (i > 0) const SizedBox(height: 18), panels[i]],
          ]);
        }
        return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (var i = 0; i < panels.length; i++) ...[if (i > 0) const SizedBox(width: 18), Expanded(child: panels[i])],
        ]);
      });
}

/// A titled block (no card): title, then its children.
class ComparePanel extends StatelessWidget {
  final String tone; // kept for callers; the block itself is flat
  final List<Widget> children;
  const ComparePanel({super.key, this.tone = 'blue', required this.children});

  @override
  Widget build(BuildContext context) =>
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: children);
}

/// Bold block title.
class PanelTitle extends StatelessWidget {
  final String text;
  const PanelTitle(this.text, {super.key});
  @override
  Widget build(BuildContext context) =>
      Text(text, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: LearnColors.of(context).navy));
}

/// Body paragraph.
class Muted extends StatelessWidget {
  final String text;
  final double top;
  const Muted(this.text, {super.key, this.top = 8});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Padding(
      padding: EdgeInsets.only(top: top),
      child: BoldText(text, style: TextStyle(fontSize: 14, height: 1.55, color: c.ink)),
    );
  }
}

/// A teaching picture with dark label pills at x/y %.
class LeadFigure extends StatelessWidget {
  final String? url;
  final List<(String, double, double)> labels;
  final double aspect;
  const LeadFigure({super.key, required this.url, required this.labels, this.aspect = 16 / 10});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return ClipRRect(
      borderRadius: BorderRadius.circular(16),
      child: ColoredBox(
        color: c.card,
        child: AspectRatio(
          aspectRatio: aspect,
          child: url == null || url!.isEmpty
              ? Center(child: Text('Picture coming soon', style: TextStyle(fontSize: 12, color: c.muted)))
              : LayoutBuilder(builder: (context, box) {
                  return Stack(children: [
                    // A picture with its own labels is shown whole; photos get our pills.
                    Positioned.fill(child: SavedNetworkImage(url!, fit: labels.isEmpty ? BoxFit.contain : BoxFit.cover, decodeWidth: 1448)),
                    for (final (text, x, y) in labels)
                      Positioned(
                        left: box.maxWidth * x / 100,
                        top: box.maxHeight * y / 100,
                        child: FractionalTranslation(translation: const Offset(-0.5, -0.5), child: _LeadLabel(text)),
                      ),
                  ]);
                }),
        ),
      ),
    );
  }
}

class _LeadLabel extends StatelessWidget {
  final String text;
  const _LeadLabel(this.text);
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
        decoration: BoxDecoration(
          color: const Color(0xE610182F),
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: Colors.white, width: 1.5),
        ),
        child: Text(text, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w800)),
      );
}

/// Both lead pictures (chest + limb).
class LeadFigures extends StatelessWidget {
  final Map<String, dynamic> homeImages;
  final Map<String, String> urls;
  const LeadFigures({super.key, required this.homeImages, required this.urls});

  @override
  Widget build(BuildContext context) {
    LeadFigure fig(String slot, double fallbackAspect) {
      final meta = J(homeImages)[slot];
      final labels = meta['labels'].list.map((l) => (l[0].s(), l[1].d(), l[2].d())).toList();
      return LeadFigure(url: urls[slot], labels: labels, aspect: meta['aspect'].d(fallbackAspect));
    }

    return Comparison([fig('chest', 4 / 3), fig('limb', 16 / 11)], breakpoint: 600);
  }
}

/// Key-idea callout.
class PlacementCallout extends StatelessWidget {
  final String text;
  const PlacementCallout(this.text, {super.key});
  @override
  Widget build(BuildContext context) => LInfoBox(text, tone: BoxTone.mint);
}

/// Pill button (part chips, rhythm buttons).
class PillButton extends StatelessWidget {
  final String label;
  final bool selected;
  final bool danger;
  final bool solid;
  final VoidCallback onTap;
  const PillButton(this.label, {super.key, required this.selected, required this.onTap, this.danger = false, this.solid = false});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final Color bg, fg, border;
    if (selected) {
      final accent = danger && solid ? c.error : c.blue;
      bg = solid ? accent : c.blueSoft;
      fg = solid ? (c.dark && !danger ? const Color(0xFF04121F) : Colors.white) : c.blue;
      border = solid ? accent : c.blue.withValues(alpha: 0.45);
    } else {
      bg = c.card;
      fg = c.ink;
      border = c.border;
    }
    return GestureDetector(
      onTap: () {
        LearnHaptics.tap();
        onTap();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 140),
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 8),
        decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(999), border: Border.all(color: border)),
        child: Text(label, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: fg)),
      ),
    );
  }
}

// ── schematic strips ─────────────────────────────────────────────────────────

/// A schematic strip (grid of [mm] units, trace, small label) on the app's
/// ECG paper. Labels drawn by [overlay] / [topLayer] get a [boost] so they stay
/// readable when a 900-unit strip is fitted to a phone.
class SchematicPainter extends CustomPainter {
  final PlottedStrip plot;
  final double w, h, mm;
  final String label;
  final LearnColors colors;
  final double traceWidth;
  final void Function(Canvas canvas, double boost)? overlay; // under the trace
  final void Function(Canvas canvas, double boost)? topLayer; // over the trace
  /// Draw only the window [x0, x0 + w] of a wider drawing (null = from 0).
  final double x0;

  SchematicPainter({
    required this.plot, required this.w, required this.h, required this.mm, required this.label, required this.colors,
    this.traceWidth = 2.2, this.overlay, this.topLayer, this.x0 = 0,
    // Old colour knobs are accepted and ignored: the app paper is used in both modes.
    Color? bg, Color? small, Color? big, Color? trace,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / w;
    final boost = (0.95 / sx).clamp(1.0, 2.6);
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    canvas.scale(sx, size.height / h);
    canvas.drawRect(Rect.fromLTWH(0, 0, w, h), Paint()..color = colors.paper);
    canvas.translate(-x0, 0);
    final sp = Paint()..color = colors.gridSmall..strokeWidth = 0.8 / sx;
    final bp = Paint()..color = colors.gridBig..strokeWidth = 1.1 / sx;
    var i = 0;
    for (double x = 0; x <= x0 + w + 0.01; x += mm, i++) {
      if (x >= x0 - 0.01) canvas.drawLine(Offset(x, 0), Offset(x, h), i % 5 == 0 ? bp : sp);
    }
    i = 0;
    for (double y = 0; y <= h + 0.01; y += mm, i++) {
      canvas.drawLine(Offset(x0, y), Offset(x0 + w, y), i % 5 == 0 ? bp : sp);
    }
    overlay?.call(canvas, boost);
    final path = Path()..moveTo(plot.xs[0], plot.ys[0]);
    for (var k = 1; k < plot.xs.length; k++) {
      path.lineTo(plot.xs[k], plot.ys[k]);
    }
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = traceWidth * 0.8 / sx
        ..color = colors.trace
        ..strokeJoin = StrokeJoin.round
        ..strokeCap = StrokeCap.round,
    );
    topLayer?.call(canvas, boost);
    if (label.isNotEmpty) {
      drawSvgText(canvas, label, Offset(x0 + 12, 14 + 11 * boost), colors.caption, 11 * boost, anchorStart: true, weight: FontWeight.w700);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(SchematicPainter old) => old.plot != plot || old.colors != colors || old.label != label || old.x0 != x0;
}

/// SVG-like text: baseline at [at]; anchored middle (default) or start.
void drawSvgText(Canvas canvas, String s, Offset at, Color color, double size, {bool anchorStart = false, FontWeight weight = FontWeight.w800}) {
  final tp = TextPainter(
    text: TextSpan(text: s, style: TextStyle(fontFamily: kLearnFont, color: color, fontSize: size, fontWeight: weight)),
    textDirection: TextDirection.ltr,
  )..layout();
  final base = tp.computeDistanceToActualBaseline(TextBaseline.alphabetic);
  tp.paint(canvas, Offset(anchorStart ? at.dx : at.dx - tp.width / 2, at.dy - base));
}

/// A strip fitted to the width (R7), with rounded paper corners.
class ScrollStrip extends StatelessWidget {
  final double aspect;
  final CustomPainter painter;
  final double minWidth; // 0 = always fit the width
  const ScrollStrip({super.key, required this.aspect, required this.painter, this.minWidth = 0});

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, box) {
        final width = box.maxWidth < minWidth ? minWidth : box.maxWidth;
        final strip = ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: SizedBox(width: width, height: width / aspect, child: CustomPaint(painter: painter)),
        );
        if (width == box.maxWidth) return strip;
        return SingleChildScrollView(scrollDirection: Axis.horizontal, child: strip);
      });
}

/// One example (concept): summary, labelled lead strips, clue + context rows.
/// Flat: used as the content of one lesson step (R3).
class ConceptCard extends StatelessWidget {
  final J card;
  final String clueLabel, contextLabel;
  final bool showTitle;
  const ConceptCard(this.card, {super.key, this.clueLabel = 'ECG clue', this.contextLabel = 'Clinical context', this.showTitle = false});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (showTitle) ...[
        Text(card['title'].s(), style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: c.navy, letterSpacing: -0.3)),
        const SizedBox(height: 4),
      ],
      Muted(card['summary'].s(), top: 0),
      const SizedBox(height: 14),
      for (final (i, lead) in card['leads'].list.indexed) ...[
        if (i > 0) const SizedBox(height: 14),
        ConceptLead(lead: lead[0].s(), kind: lead[1].s(), note: lead[2].s()),
      ],
      const SizedBox(height: 16),
      FactBoxes([(clueLabel, card['clue'].s()), (contextLabel, card['context'].s())]),
    ]);
  }
}

/// A lead label + note over its schematic strip.
class ConceptLead extends StatefulWidget {
  final String lead, kind, note;
  const ConceptLead({super.key, required this.lead, required this.kind, required this.note});
  @override
  State<ConceptLead> createState() => _ConceptLeadState();
}

class _ConceptLeadState extends State<ConceptLead> {
  late PlottedStrip plot = conceptPlot(widget.kind, widget.lead);

  @override
  void didUpdateWidget(ConceptLead old) {
    super.didUpdateWidget(old);
    if (old.kind != widget.kind || old.lead != widget.lead) plot = conceptPlot(widget.kind, widget.lead);
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      LeadCaption(lead: widget.lead, note: widget.note),
      const SizedBox(height: 8),
      ScrollStrip(
        aspect: kStripW / kStripH,
        painter: SchematicPainter(plot: plot, w: kStripW, h: kStripH, mm: kConceptMm, colors: c, label: ''),
      ),
      const StripNote('25 mm/s · 10 mm/mV · schematic'),
    ]);
  }
}

/// "V1  Terminal R′ makes an rSR′-like shape" above a strip.
class LeadCaption extends StatelessWidget {
  final String lead, note;
  const LeadCaption({super.key, required this.lead, required this.note});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Padding(
      padding: EdgeInsets.zero,
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
          decoration: BoxDecoration(color: c.blueSoft, borderRadius: BorderRadius.circular(7)),
          child: Text(lead, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: c.blue)),
        ),
        const SizedBox(width: 10),
        Expanded(child: Padding(padding: const EdgeInsets.only(top: 3), child: Text(note, style: TextStyle(fontSize: 13, color: c.muted, height: 1.4)))),
      ]),
    );
  }
}

/// Labelled facts as grouped rows.
class FactBoxes extends StatelessWidget {
  final List<(String, String)> facts;
  const FactBoxes(this.facts, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return GroupedList([
      for (final f in facts)
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(f.$1.toUpperCase(), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 0.6, color: c.muted)),
            const SizedBox(height: 4),
            BoldText(f.$2, style: TextStyle(fontSize: 14, height: 1.5, color: c.navy)),
          ]),
        ),
    ]);
  }
}

/// Intro callout.
class ConceptBanner extends StatelessWidget {
  final String text;
  const ConceptBanner(this.text, {super.key});
  @override
  Widget build(BuildContext context) => LInfoBox(text);
}

/// Comparison table (feature × columns) in one grouped surface.
class ComparisonTable extends StatelessWidget {
  final J table;
  const ComparisonTable(this.table, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final head = table['head'].list.map((h) => h.s()).toList();
    final rows = table['rows'].list.map((r) => r.list.map((x) => x.s()).toList()).toList();
    return Surface(
      child: Table(
        children: [
          TableRow(
            decoration: BoxDecoration(border: Border(bottom: BorderSide(color: c.border))),
            children: [
              for (final h in head)
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  child: Text(h.toUpperCase(), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 0.5, color: c.muted)),
                ),
            ],
          ),
          for (var r = 0; r < rows.length; r++)
            TableRow(
              decoration: BoxDecoration(border: r == rows.length - 1 ? null : Border(bottom: BorderSide(color: c.border))),
              children: [
                for (var i = 0; i < head.length; i++)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
                    child: Text(i < rows[r].length ? rows[r][i] : '',
                        style: TextStyle(fontSize: 13.5, color: i == 0 ? c.navy : c.ink, fontWeight: i == 0 ? FontWeight.w700 : FontWeight.w500)),
                  ),
              ],
            ),
        ],
      ),
    );
  }
}

/// The Recap "Key points" list from `content.recap` (R5), with ticks.
class RecapPoints extends StatelessWidget {
  final J recap;
  const RecapPoints(this.recap, {super.key});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final points = recap['points'].list;
    if (points.isEmpty) return const SizedBox.shrink();
    return LPanel(
      title: recap['title'].s('Key points'),
      child: GroupedList([
        for (final p in points)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Padding(padding: const EdgeInsets.only(top: 2), child: Icon(Icons.check_circle_rounded, size: 18, color: c.success)),
              const SizedBox(width: 10),
              Expanded(child: BoldText(p.s(), style: TextStyle(fontSize: 14, height: 1.5, color: c.navy))),
            ]),
          ),
      ]),
    );
  }
}

/// Small grey line under a strip ("25 mm/s · 10 mm/mV · schematic").
class StripNote extends StatelessWidget {
  final String text;
  final String? right;
  const StripNote(this.text, {super.key, this.right});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final style = TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.caption);
    return Padding(
      padding: const EdgeInsets.only(top: 7),
      child: Row(children: [
        Expanded(child: Text(text, style: style)),
        if (right != null) Text(right!, style: style),
      ]),
    );
  }
}
