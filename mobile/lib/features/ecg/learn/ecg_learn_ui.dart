import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../../../theme/tokens.dart';
import 'ecg_wave.dart';

/// ECG Learn look — the app's own tokens (mobile/lib/theme/tokens.dart) in
/// both modes, one surface level, no card inside a card (plan Phase 5, R7).
/// Every lesson is built from these pieces.

class LearnColors {
  final bool dark;
  final Color page, card, border, navy, ink, muted, blue, blueSoft;
  final Color infoBg, infoBorder, infoText;
  final Color mintBg, mintBorder, mintText;
  final Color roseBg, roseBorder, roseText;
  final Color segBg, segText, segSelText, segSel;
  final Color miniBg, miniBorder, controlBg, controlBorder;
  final Color checkBg, checkFg;
  final Color paper, paperBorder, gridSmall, gridBig, trace, caption;
  final Color seekTrack, seekFill;
  final Color success, warning, error;

  const LearnColors._({
    required this.dark,
    required this.page, required this.card, required this.border, required this.navy, required this.ink,
    required this.muted, required this.blue, required this.blueSoft,
    required this.infoBg, required this.infoBorder, required this.infoText,
    required this.mintBg, required this.mintBorder, required this.mintText,
    required this.roseBg, required this.roseBorder, required this.roseText,
    required this.segBg, required this.segText, required this.segSelText, required this.segSel,
    required this.miniBg, required this.miniBorder, required this.controlBg, required this.controlBorder,
    required this.checkBg, required this.checkFg,
    required this.paper, required this.paperBorder, required this.gridSmall, required this.gridBig,
    required this.trace, required this.caption, required this.seekTrack, required this.seekFill,
    required this.success, required this.warning, required this.error,
  });

  /// App light tokens (Apple grouped): gray page, white surfaces, system greys.
  static const light = LearnColors._(
    dark: false,
    page: Color(0xFFF2F2F7), card: Color(0xFFFFFFFF), border: Color(0xFFE5E5EA), navy: Color(0xFF1C1C1E),
    ink: Color(0xFF3A3A3C), muted: Color(0xFF6C6C70), blue: Color(0xFF2563EB), blueSoft: Color(0x142563EB),
    infoBg: Color(0x142563EB), infoBorder: Color(0x00000000), infoText: Color(0xFF1E40AF),
    mintBg: Color(0x1A2E7D32), mintBorder: Color(0x00000000), mintText: Color(0xFF1B5E20),
    roseBg: Color(0x14B3261E), roseBorder: Color(0x00000000), roseText: Color(0xFF8C1D18),
    segBg: Color(0x0F1C1C1E), segText: Color(0xFF6C6C70), segSelText: Color(0xFF1C1C1E), segSel: Color(0xFFFFFFFF),
    miniBg: Color(0xFFFFFFFF), miniBorder: Color(0xFFE5E5EA), controlBg: Color(0xFFFFFFFF), controlBorder: Color(0xFFE5E5EA),
    checkBg: Color(0x1F2E7D32), checkFg: Color(0xFF2E7D32),
    paper: Color(0xFFFFF8F8), paperBorder: Color(0xFFF3D4D8), gridSmall: Color(0x1FEF4444), gridBig: Color(0x47EF4444),
    trace: Color(0xFF1C1C1E), caption: Color(0xFF8E8E93), seekTrack: Color(0xFFE5E5EA), seekFill: Color(0xFF2563EB),
    success: Color(0xFF2E7D32), warning: Color(0xFFA16207), error: Color(0xFFB3261E),
  );

  /// App dark tokens (#0a0a0f, #111117, #16181f, #1c1f27 ladder), dim ECG paper.
  static const darkSet = LearnColors._(
    dark: true,
    page: Color(0xFF0A0A0F), card: Color(0xFF16181F), border: Color(0x21CBD5E1), navy: Color(0xFFF8FAFC),
    ink: Color(0xFFCBD5E1), muted: Color(0xFF94A3B8), blue: Color(0xFF60A5FA), blueSoft: Color(0x1F60A5FA),
    infoBg: Color(0x1F60A5FA), infoBorder: Color(0x00000000), infoText: Color(0xFFBFDBFE),
    mintBg: Color(0x2434D399), mintBorder: Color(0x00000000), mintText: Color(0xFFA7F3D0),
    roseBg: Color(0x24F87171), roseBorder: Color(0x00000000), roseText: Color(0xFFFECACA),
    segBg: Color(0x14F8FAFC), segText: Color(0xFF94A3B8), segSelText: Color(0xFFF8FAFC), segSel: Color(0xFF1C1F27),
    miniBg: Color(0xFF16181F), miniBorder: Color(0x21CBD5E1), controlBg: Color(0xFF16181F), controlBorder: Color(0x21CBD5E1),
    checkBg: Color(0x2434D399), checkFg: Color(0xFF34D399),
    paper: Color(0xFF1A1316), paperBorder: Color(0x33F87171), gridSmall: Color(0x1AF87171), gridBig: Color(0x38F87171),
    trace: Color(0xFFF1F5F9), caption: Color(0xFF8294AE), seekTrack: Color(0x33CBD5E1), seekFill: Color(0xFF60A5FA),
    success: Color(0xFF34D399), warning: Color(0xFFFBBF24), error: Color(0xFFF87171),
  );

  static LearnColors of(BuildContext context) =>
      Theme.of(context).brightness == Brightness.dark ? darkSet : light;

  /// Chapter / lesson accent (app DashAccents), as (tint background, colour).
  (Color bg, Color fg) tone(String t) {
    final acc = switch (t) {
      'teal' || 'green' => DashAccents.green,
      'red' || 'rose' => DashAccents.rose,
      'purple' || 'violet' => DashAccents.violet,
      'orange' || 'amber' => DashAccents.amber,
      'cyan' => DashAccents.cyan,
      _ => DashAccents.blue,
    };
    return (acc.tint(dark), acc.textOn(dark));
  }
}

/// Haptics for ECG Learn (the app calls HapticFeedback directly elsewhere too).
/// tap = choosing something; grab = picking up a caliper / the strip;
/// tick = a step while dragging (one large box, one slider notch); done = lesson completed.
class LearnHaptics {
  const LearnHaptics._();
  static void tap() => HapticFeedback.selectionClick();
  static void grab() => HapticFeedback.lightImpact();
  static void tick() => HapticFeedback.selectionClick();
  static void done() => HapticFeedback.mediumImpact();
}

/// The app font, named explicitly for text drawn by painters (a TextPainter
/// does not inherit the theme font).
const String kLearnFont = 'Plus Jakarta Sans';

/// Lesson icon names → Material icons.
IconData learnIcon(String name) => switch (name) {
      'grid' => Icons.grid_on_rounded,
      'target' => Icons.track_changes_rounded,
      'pulse' => Icons.monitor_heart_outlined,
      'ruler' => Icons.straighten_rounded,
      'heart' => Icons.favorite_border_rounded,
      'layers' => Icons.layers_outlined,
      'activity' => Icons.bar_chart_rounded,
      'clipboard' => Icons.assignment_outlined,
      'book' => Icons.menu_book_outlined,
      'chart' => Icons.insert_chart_outlined,
      'clock' => Icons.schedule_rounded,
      'lightbulb' => Icons.lightbulb_outline_rounded,
      _ => Icons.monitor_heart_outlined,
    };

/// Text with **bold** runs (the lesson JSON marks emphasis that way).
class BoldText extends StatelessWidget {
  final String text;
  final TextStyle style;
  final TextAlign align;
  const BoldText(this.text, {super.key, required this.style, this.align = TextAlign.start});

  @override
  Widget build(BuildContext context) {
    final spans = <TextSpan>[];
    final re = RegExp(r'\*\*([^*]+)\*\*');
    var last = 0;
    for (final m in re.allMatches(text)) {
      if (m.start > last) spans.add(TextSpan(text: text.substring(last, m.start)));
      spans.add(TextSpan(text: m.group(1), style: const TextStyle(fontWeight: FontWeight.w800)));
      last = m.end;
    }
    if (last < text.length) spans.add(TextSpan(text: text.substring(last)));
    return Text.rich(TextSpan(style: style, children: spans), textAlign: align);
  }
}

/// Plain uppercase section label (the app's grouped-list header).
class SectionLabel extends StatelessWidget {
  final String text;
  final Widget? trailing;
  const SectionLabel(this.text, {super.key, this.trailing});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(children: [
        Expanded(
          child: Text(text.toUpperCase(),
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, letterSpacing: 0.9, color: c.muted)),
        ),
        ?trailing,
      ]),
    );
  }
}

/// A section: label + content, straight on the page (no card).
class LPanel extends StatelessWidget {
  final String? title;
  final Widget? trailing;
  final Widget child;
  const LPanel({super.key, this.title, this.trailing, required this.child});

  @override
  Widget build(BuildContext context) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (title != null) SectionLabel(title!, trailing: trailing),
          child,
        ],
      );
}

/// The app's single surface: white (light) / #16181f (dark) with a hairline.
class Surface extends StatelessWidget {
  final Widget child;
  final EdgeInsets padding;
  final double radius;
  const Surface({super.key, required this.child, this.padding = EdgeInsets.zero, this.radius = 16});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Container(
      padding: padding,
      decoration: BoxDecoration(color: c.card, borderRadius: BorderRadius.circular(radius), border: Border.all(color: c.border)),
      clipBehavior: Clip.antiAlias,
      child: child,
    );
  }
}

/// Grouped rows in one surface, hairlines between (Apple grouped list).
class GroupedList extends StatelessWidget {
  final List<Widget> rows;
  const GroupedList(this.rows, {super.key});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Surface(
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        for (var i = 0; i < rows.length; i++)
          Container(
            decoration: BoxDecoration(border: i == rows.length - 1 ? null : Border(bottom: BorderSide(color: c.border))),
            child: rows[i],
          ),
      ]),
    );
  }
}

enum BoxTone { blue, mint, rose }

/// A tinted callout (no border, no card).
class LInfoBox extends StatelessWidget {
  final String text;
  final String? title; // bold lead-in
  final BoxTone tone;
  const LInfoBox(this.text, {super.key, this.title, this.tone = BoxTone.blue});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final (bg, fg, icon) = switch (tone) {
      BoxTone.mint => (c.mintBg, c.mintText, Icons.lightbulb_outline_rounded),
      BoxTone.rose => (c.roseBg, c.roseText, Icons.error_outline_rounded),
      BoxTone.blue => (c.infoBg, c.infoText, Icons.info_outline_rounded),
    };
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(12, 12, 14, 12),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(14)),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Padding(padding: const EdgeInsets.only(top: 1), child: Icon(icon, size: 17, color: fg)),
        const SizedBox(width: 9),
        Expanded(child: BoldText(title == null ? text : '**$title** $text', style: TextStyle(fontSize: 13.5, height: 1.5, color: fg))),
      ]),
    );
  }
}

/// Small tinted pill.
class LChip extends StatelessWidget {
  final String label;
  final String tone;
  const LChip(this.label, {super.key, this.tone = ''});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final (bg, fg) = switch (tone) {
      'teal' || 'green' => (c.checkBg, c.success),
      'red' => (c.roseBg, c.error),
      'orange' => (c.warning.withValues(alpha: c.dark ? 0.16 : 0.12), c.warning),
      _ => (c.blueSoft, c.blue),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(999)),
      child: Text(label, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: fg)),
    );
  }
}

/// iOS-style segmented control.
class LSegmented extends StatelessWidget {
  final List<(String id, String label)> options;
  final String selected;
  final ValueChanged<String> onChanged;
  const LSegmented({super.key, required this.options, required this.selected, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Container(
      padding: const EdgeInsets.all(3),
      decoration: BoxDecoration(color: c.segBg, borderRadius: BorderRadius.circular(11)),
      child: Row(
        children: [
          for (final (id, label) in options)
            Expanded(
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () {
                  if (id != selected) LearnHaptics.tap();
                  onChanged(id);
                },
                child: AnimatedContainer(
                  duration: AppDur.micro,
                  margin: const EdgeInsets.symmetric(horizontal: 1.5),
                  padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
                  decoration: BoxDecoration(
                    color: id == selected ? c.segSel : Colors.transparent,
                    borderRadius: BorderRadius.circular(9),
                    boxShadow: id == selected ? const [BoxShadow(color: Color(0x2E000000), blurRadius: 3, offset: Offset(0, 1))] : null,
                  ),
                  child: Text(label,
                      textAlign: TextAlign.center,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: id == selected ? c.segSelText : c.segText)),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// A slider row: label + value, then the slider (flat, no card).
class LRange extends StatelessWidget {
  final String label;
  final String valueText;
  final double min, max, step, value;
  final ValueChanged<double> onChanged;
  final Widget? below;
  const LRange({super.key, required this.label, required this.valueText, required this.min, required this.max,
      required this.step, required this.value, required this.onChanged, this.below});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final divisions = ((max - min) / step).round();
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Padding(
        padding: EdgeInsets.zero,
        child: Row(children: [
          Expanded(child: Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: c.ink))),
          Text(valueText, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: c.muted)),
        ]),
      ),
      SliderTheme(
        data: SliderTheme.of(context).copyWith(
          activeTrackColor: c.blue,
          thumbColor: Colors.white,
          inactiveTrackColor: c.seekTrack,
          overlayShape: const RoundSliderOverlayShape(overlayRadius: 16),
          thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 11, elevation: 2),
          trackHeight: 4,
          tickMarkShape: SliderTickMarkShape.noTickMark,
          showValueIndicator: ShowValueIndicator.never,
        ),
        child: Slider(
          min: min,
          max: max,
          divisions: divisions > 0 ? divisions : null,
          value: value.clamp(min, max),
          onChangeStart: (_) => LearnHaptics.grab(),
          onChanged: (v) {
            if ((v - value).abs() >= step * 0.5) LearnHaptics.tick();
            onChanged(v);
          },
        ),
      ),
      ?below,
    ]);
  }
}

/// A check-marked point (title + text).
class LListPoint extends StatelessWidget {
  final String title;
  final String text;
  const LListPoint(this.title, this.text, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Container(
          width: 24, height: 24,
          decoration: BoxDecoration(color: c.checkBg, shape: BoxShape.circle),
          child: Icon(Icons.check_rounded, size: 15, color: c.checkFg),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Text.rich(TextSpan(children: [
            TextSpan(text: '$title\n', style: TextStyle(fontWeight: FontWeight.w700, color: c.navy, fontSize: 14.5, height: 1.45)),
            TextSpan(text: text, style: TextStyle(color: c.muted, fontSize: 13, height: 1.45)),
          ])),
        ),
      ]),
    );
  }
}

/// Check-marked points as one grouped list.
class PointList extends StatelessWidget {
  final List<(String, String)> points;
  const PointList(this.points, {super.key});
  @override
  Widget build(BuildContext context) => GroupedList([for (final p in points) LListPoint(p.$1, p.$2)]);
}

/// A readout tile: small caps label, big value.
class LMiniTool extends StatelessWidget {
  final String label;
  final String value;
  final String? unit;
  final String? note;
  final bool white;
  const LMiniTool({super.key, required this.label, required this.value, this.unit, this.note, this.white = false});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Surface(
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
      radius: 14,
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        // Two lines kept for the label in every tile, so values in a row of
        // tiles line up even when one label wraps.
        SizedBox(
          height: MediaQuery.textScalerOf(context).scale(27),
          child: Text(label.toUpperCase(),
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 10.5, height: 1.25, fontWeight: FontWeight.w800, letterSpacing: 0.5, color: c.muted)),
        ),
        const SizedBox(height: 3),
        Text.rich(TextSpan(children: [
          TextSpan(text: value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, letterSpacing: -0.4, color: c.navy)),
          if (unit != null) TextSpan(text: unit, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.muted)),
        ])),
        if (note != null) Text(note!, style: TextStyle(fontSize: 11, color: c.muted)),
      ]),
    );
  }
}

enum LButtonKind { primary, secondary, soft, green, plain }

/// App buttons: filled primary, tinted secondary.
class LButton extends StatelessWidget {
  final String label;
  final IconData? icon;
  final LButtonKind kind;
  final bool full;
  final bool small;
  final bool haptic;
  final VoidCallback? onTap;
  const LButton(this.label, {super.key, this.icon, this.kind = LButtonKind.primary, this.full = false, this.small = false, this.haptic = true, this.onTap});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final (Color bg, Color fg) = switch (kind) {
      // Same as the app's AppButton: dark text on the light dark-mode blue.
      LButtonKind.primary => (c.blue, c.dark ? const Color(0xFF04121F) : Colors.white),
      LButtonKind.secondary || LButtonKind.soft => (c.blueSoft, c.blue),
      LButtonKind.green => (c.checkBg, c.success),
      LButtonKind.plain => (Colors.transparent, c.muted),
    };
    final child = Row(
      mainAxisSize: full ? MainAxisSize.max : MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (icon != null) ...[Icon(icon, size: 17, color: fg), const SizedBox(width: 7)],
        Flexible(child: Text(label, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w800, fontSize: small ? 12.5 : 14.5, color: fg))),
      ],
    );
    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: onTap == null
            ? null
            : () {
                if (haptic) LearnHaptics.grab();
                onTap!();
              },
        child: Ink(
          padding: small ? const EdgeInsets.symmetric(horizontal: 12, vertical: 8) : const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
          decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(14)),
          child: child,
        ),
      ),
    );
  }
}

/// Lesson icon tile (chapter tint).
class LessonIcon extends StatelessWidget {
  final String icon;
  final String tone;
  final double size;
  const LessonIcon({super.key, required this.icon, required this.tone, this.size = 34});

  @override
  Widget build(BuildContext context) {
    final (bg, fg) = LearnColors.of(context).tone(tone);
    return Container(
      width: size, height: size,
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(size * 0.3)),
      child: Icon(learnIcon(icon), size: size * 0.5, color: fg),
    );
  }
}

class EcgStripPainter extends CustomPainter {
  final PlottedStrip plot;
  final StripSpec spec;
  final LearnColors colors;
  final Color? traceColor;
  final double? playhead; // 0..1, null = hidden

  EcgStripPainter({required this.plot, required this.spec, required this.colors, this.traceColor, this.playhead});

  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / kStripW, sy = size.height / kStripH;
    final rrect = RRect.fromRectAndRadius(Offset.zero & size, Radius.circular(13 * sx.clamp(0.5, 1.0)));
    canvas.save();
    canvas.clipRRect(rrect);
    canvas.drawRect(Offset.zero & size, Paint()..color = colors.paper);

    if (spec.grid) {
      final small = Paint()..color = colors.gridSmall..strokeWidth = 0.85;
      final big = Paint()..color = colors.gridBig..strokeWidth = 1.15;
      final bx = spec.smallBoxX;
      const by = StripSpec.smallBoxY;
      var i = 0;
      for (double x = 0; x <= kStripW + 0.01; x += bx, i++) {
        canvas.drawLine(Offset(x * sx, 0), Offset(x * sx, size.height), i % 5 == 0 ? big : small);
      }
      i = 0;
      for (double y = 0; y <= kStripH + 0.01; y += by, i++) {
        canvas.drawLine(Offset(0, y * sy), Offset(size.width, y * sy), i % 5 == 0 ? big : small);
      }
    }

    final path = Path()..moveTo(plot.xs[0] * sx, plot.ys[0] * sy);
    for (var i = 1; i < plot.xs.length; i++) {
      path.lineTo(plot.xs[i] * sx, plot.ys[i] * sy);
    }
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..color = traceColor ?? colors.trace
        ..strokeWidth = spec.compact ? 2.2 : 2.5
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );

    if (spec.markRR) _markRR(canvas, sx, sy);
    if (spec.highlightRR) _highlightRR(canvas, sx, sy, size);

    final p = playhead;
    if (p != null) {
      final x = p * size.width;
      final dash = Paint()..color = const Color(0xBF126CFF)..strokeWidth = 3;
      for (double y = 0; y < size.height; y += 11) {
        canvas.drawLine(Offset(x, y), Offset(x, math.min(y + 5, size.height)), dash);
      }
    }
    canvas.restore();
  }

  void _label(Canvas canvas, String text, Offset center, Color color, double fontSize) {
    final tp = TextPainter(
      text: TextSpan(text: text, style: TextStyle(fontFamily: kLearnFont, color: color, fontSize: fontSize, fontWeight: FontWeight.w700)),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height));
  }

  /// Measures a label without drawing it (for overlap checks).
  double _labelWidth(String text, double fontSize) => (TextPainter(
        text: TextSpan(text: text, style: TextStyle(fontFamily: kLearnFont, fontSize: fontSize, fontWeight: FontWeight.w700)),
        textDirection: TextDirection.ltr,
      )..layout())
          .width;

  void _markRR(Canvas canvas, double sx, double sy) {
    final line = colors.dark ? const Color(0xFF2DD4BF) : const Color(0xFF0E9A97);
    final text = colors.dark ? const Color(0xFF5EEAD4) : const Color(0xFF087D7B);
    final paint = Paint()..color = line..strokeWidth = 2.2..style = PaintingStyle.stroke;
    final marks = rrMarks(plot);
    final lastRight = [-1e9, -1e9]; // per label row
    for (var i = 0; i < marks.length; i++) {
      final (x1, x2, sec) = marks[i];
      final row = i % 2;
      final y = (34 + row * 16) * sy;
      final a = x1 * sx, b = x2 * sx;
      final arrow = math.min(7.0, (b - a) / 3);
      canvas.drawLine(Offset(a, y), Offset(b, y), paint);
      canvas.drawPath(Path()..moveTo(b - arrow, y - 5)..lineTo(b, y)..lineTo(b - arrow, y + 5), paint);
      canvas.drawPath(Path()..moveTo(a + arrow, y - 5)..lineTo(a, y)..lineTo(a + arrow, y + 5), paint);
      final label = '${(sec * 1000).round()} ms';
      final w = _labelWidth(label, 11), mid = (a + b) / 2;
      if (mid - w / 2 < lastRight[row] + 4) continue; // would overlap the label before it
      lastRight[row] = mid + w / 2;
      _label(canvas, label, Offset(mid, y - 3), text, 11);
    }
  }

  void _highlightRR(Canvas canvas, double sx, double sy, Size size) {
    final line = colors.dark ? const Color(0xFFFB7185) : const Color(0xFFED4761);
    final text = colors.dark ? const Color(0xFFFDA4AF) : const Color(0xFFBB2945);
    final paint = Paint()..color = line..strokeWidth = 3..strokeCap = StrokeCap.round;
    final tick = Paint()..color = line..strokeWidth = 2;
    final y = (kStripH - 38) * sy;
    final lastRight = [-1e9, -1e9];
    for (final (i, (x1, x2, sec)) in rrMarks(plot).indexed) {
      final a = x1 * sx, b = x2 * sx;
      // A small gap and end ticks keep neighbouring intervals apart.
      canvas.drawLine(Offset(a + 2, y), Offset(b - 2, y), paint);
      canvas.drawLine(Offset(a, y - 5), Offset(a, y + 5), tick);
      canvas.drawLine(Offset(b, y - 5), Offset(b, y + 5), tick);
      // Labels alternate above and below the line, and one that would still
      // overlap its neighbour is left out rather than drawn on top of it.
      final row = i % 2;
      final label = '${sec.toStringAsFixed(2)}s';
      final w = _labelWidth(label, 11), mid = (a + b) / 2;
      if (mid - w / 2 < lastRight[row] + 3) continue;
      lastRight[row] = mid + w / 2;
      _label(canvas, label, Offset(mid, row == 0 ? y - 5 : y + 20), text, 11);
    }
  }

  @override
  bool shouldRepaint(EcgStripPainter old) =>
      old.plot != plot || old.playhead != playhead || old.colors != colors || old.traceColor != traceColor;
}

/// The source `.ecg-chart`: a strip with the paper border, optional playhead and caption.
class EcgStrip extends StatefulWidget {
  final StripSpec spec;
  final Color? color;
  final ValueListenable<double>? playhead; // from an [EcgPlayer]
  final ValueListenable<bool>? playing;
  final (String, String)? caption;
  const EcgStrip(this.spec, {super.key, this.color, this.playhead, this.playing, this.caption});

  @override
  State<EcgStrip> createState() => _EcgStripState();
}

class _EcgStripState extends State<EcgStrip> {
  late PlottedStrip _plot = plotStrip(widget.spec);

  @override
  void didUpdateWidget(EcgStrip old) {
    super.didUpdateWidget(old);
    if (old.spec != widget.spec) _plot = plotStrip(widget.spec);
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    Widget paint(double? head) => CustomPaint(
          painter: EcgStripPainter(plot: _plot, spec: widget.spec, colors: c, traceColor: widget.color, playhead: head),
        );
    final strip = Container(
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(13), border: Border.all(color: c.paperBorder)),
      child: AspectRatio(
        aspectRatio: kStripW / kStripH,
        child: widget.playhead == null
            ? paint(null)
            : AnimatedBuilder(
                animation: Listenable.merge([widget.playhead!, if (widget.playing != null) widget.playing!]),
                builder: (_, _) => paint(widget.playing?.value == false ? null : widget.playhead!.value),
              ),
      ),
    );
    if (widget.caption == null) return strip;
    final (left, right) = widget.caption!;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      strip,
      const SizedBox(height: 7),
      Row(children: [
        Expanded(child: Text(left, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.caption))),
        Text(right, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.caption)),
      ]),
    ]);
  }
}

/// Source chart() caption: "Lead II · 25 mm/s · 10 mm/mV" + right note.
(String, String) stripCaption(StripSpec s) => (
      '${s.lead} · ${s.speed} mm/s · 10 mm/mV',
      s.rhythm == 'af' ? 'Irregular intervals' : (s.st != 0 ? 'Simulated ST shift' : 'Educational simulation'),
    );

// ── calipers ─────────────────────────────────────────────────────────────────

enum CaliperStyle { basic, rate }

/// Two draggable blue calipers over a child (source `.basic-caliper` and
/// `.caliper`). Positions are fractions of the width (0..1).
class CaliperOverlay extends StatefulWidget {
  final Widget child;
  final List<double> positions;
  final ValueChanged<List<double>> onChanged;
  final CaliperStyle style;
  final List<String> labels; // basic style: "Start" / "End"
  final Widget? topLabel; // rate style: "0.80s R–R"
  /// Haptic tick each time a caliper crosses this fraction of the width
  /// (one large box); null = no ticks.
  final double? tickStep;
  const CaliperOverlay({super.key, required this.child, required this.positions, required this.onChanged,
      this.style = CaliperStyle.rate, this.labels = const [], this.topLabel, this.tickStep});

  @override
  State<CaliperOverlay> createState() => _CaliperOverlayState();
}

class _CaliperOverlayState extends State<CaliperOverlay> {
  int? _drag;

  @override
  Widget build(BuildContext context) {
    final basic = widget.style == CaliperStyle.basic;
    final knob = basic ? 32.0 : 18.0;
    return LayoutBuilder(builder: (context, box) {
      final w = box.maxWidth;
      return Stack(clipBehavior: Clip.none, children: [
        widget.child,
        // Source .measure-label sits under the calipers (z-index 3 vs 4).
        if (widget.topLabel != null) Positioned(top: 0, left: 0, right: 0, child: IgnorePointer(child: Center(child: widget.topLabel!))),
        if (basic && widget.positions.length == 2)
          Positioned.fill(
            child: IgnorePointer(
              child: FractionallySizedBox(
                alignment: Alignment.centerLeft,
                widthFactor: 1,
                child: CustomPaint(painter: _BandPainter(widget.positions[0], widget.positions[1])),
              ),
            ),
          ),
        for (var i = 0; i < widget.positions.length; i++)
          Positioned(
            left: widget.positions[i] * w - 22,
            top: 0,
            bottom: 0,
            width: 44,
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onHorizontalDragStart: (_) {
                LearnHaptics.grab();
                setState(() => _drag = i);
              },
              onHorizontalDragUpdate: (d) {
                final next = [...widget.positions];
                next[i] = (next[i] + d.delta.dx / w).clamp(0.0, 1.0);
                final step = widget.tickStep;
                if (step != null && step > 0 && (next[i] / step).floor() != (widget.positions[i] / step).floor()) {
                  LearnHaptics.tick();
                }
                widget.onChanged(next);
              },
              onHorizontalDragEnd: (_) => setState(() => _drag = null),
              child: LayoutBuilder(builder: (context, b) {
                final h = b.maxHeight;
                final top = h * (basic ? 0.07 : 0.08), lineH = h * (basic ? 0.78 : 0.81);
                return Stack(clipBehavior: Clip.none, children: [
                  Positioned(
                    left: 20.5, top: top, width: 3, height: lineH,
                    child: Container(color: basic ? const Color(0xFF0B72ED) : const Color(0xFF0C70EA)),
                  ),
                  Positioned(
                    left: 22 - knob / 2, top: top - (basic ? 8 : 3),
                    child: AnimatedScale(
                      duration: AppDur.micro,
                      scale: _drag == i ? 1.12 : 1,
                      child: Container(
                        width: knob, height: knob,
                        decoration: BoxDecoration(
                          color: basic ? const Color(0xFF1177F3) : const Color(0xFF1379EE),
                          shape: BoxShape.circle,
                          border: Border.all(color: Colors.white, width: 4),
                          boxShadow: const [BoxShadow(color: Color(0x5C064FA5), blurRadius: 12, offset: Offset(0, 4))],
                        ),
                      ),
                    ),
                  ),
                  if (basic && i < widget.labels.length)
                    Positioned(
                      left: -18, right: -18, top: top + lineH + 6,
                      child: Center(
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
                          decoration: BoxDecoration(
                            color: LearnColors.of(context).dark ? const Color(0xFF2563EB) : const Color(0xFF102041),
                            borderRadius: BorderRadius.circular(9),
                          ),
                          child: Text(widget.labels[i], style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w900)),
                        ),
                      ),
                    ),
                ]);
              }),
            ),
          ),
      ]);
    });
  }
}

/// `.basic-measure-band`: the shaded span between the two calipers.
class _BandPainter extends CustomPainter {
  final double a, b;
  _BandPainter(this.a, this.b);
  @override
  void paint(Canvas canvas, Size size) {
    final l = math.min(a, b) * size.width, r = math.max(a, b) * size.width;
    canvas.drawRect(Rect.fromLTRB(l, size.height * 0.07, r, size.height * 0.85), Paint()..color = const Color(0x1F1177F3));
  }

  @override
  bool shouldRepaint(_BandPainter old) => old.a != a || old.b != b;
}

/// `.measure-label` pill.
class MeasureLabel extends StatelessWidget {
  final String text;
  const MeasureLabel(this.text, {super.key});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
      decoration: BoxDecoration(
        color: c.dark ? const Color(0xFF1E3A5F) : const Color(0xFFEAF4FF),
        borderRadius: BorderRadius.circular(9),
      ),
      child: Text(text,
          style: TextStyle(color: c.dark ? const Color(0xFFBFDBFE) : const Color(0xFF1762B7), fontSize: 10, fontWeight: FontWeight.w800)),
    );
  }
}

// ── player ───────────────────────────────────────────────────────────────────

/// Source `S.players[track]`: loops over [seconds]; progress 0..1.
class EcgPlayerController {
  final ValueNotifier<double> progress = ValueNotifier(0);
  final ValueNotifier<bool> playing = ValueNotifier(false);
  double seconds;
  Ticker? _ticker;
  Duration _last = Duration.zero;

  EcgPlayerController({this.seconds = 6});

  void attach(TickerProvider vsync) {
    _ticker ??= vsync.createTicker((elapsed) {
      final delta = math.min((elapsed - _last).inMicroseconds / 1e6, 0.3);
      _last = elapsed;
      var p = progress.value + delta / (seconds <= 0 ? 6 : seconds);
      if (p >= 1) p = 0;
      progress.value = p;
    });
  }

  void toggle() {
    playing.value = !playing.value;
    if (progress.value >= 1) progress.value = 0;
    if (playing.value) {
      _last = Duration.zero;
      _ticker?.start();
    } else {
      _ticker?.stop();
    }
  }

  void seek(double p) => progress.value = p.clamp(0.0, 1.0);

  void reset({double? seconds}) {
    if (seconds != null) this.seconds = seconds;
    _ticker?.stop();
    playing.value = false;
    progress.value = 0;
  }

  void dispose() {
    _ticker?.dispose();
    progress.dispose();
    playing.dispose();
  }
}

/// `.player`: play button, seek track, "0:00 / 0:06".
class EcgPlayerBar extends StatelessWidget {
  final EcgPlayerController controller;
  const EcgPlayerBar(this.controller, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Padding(
      padding: const EdgeInsets.only(top: 13),
      child: AnimatedBuilder(
        animation: Listenable.merge([controller.progress, controller.playing]),
        builder: (context, _) {
          final p = controller.progress.value;
          return Row(children: [
            Semantics(
              button: true,
              label: controller.playing.value ? 'Pause waveform' : 'Play waveform',
              child: GestureDetector(
                onTap: () {
                  LearnHaptics.grab();
                  controller.toggle();
                },
                child: Container(
                  width: 39, height: 39,
                  decoration: BoxDecoration(color: c.blue, shape: BoxShape.circle),
                  child: Icon(controller.playing.value ? Icons.pause_rounded : Icons.play_arrow_rounded, color: c.dark ? const Color(0xFF04121F) : Colors.white, size: 22),
                ),
              ),
            ),
            const SizedBox(width: 11),
            Expanded(
              child: LayoutBuilder(builder: (context, box) {
                void seekTo(double dx) => controller.seek(dx / box.maxWidth);
                return GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTapDown: (d) => seekTo(d.localPosition.dx),
                  onHorizontalDragUpdate: (d) => seekTo(d.localPosition.dx),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(99),
                      child: SizedBox(
                        height: 8,
                        child: Stack(children: [
                          Positioned.fill(child: ColoredBox(color: c.seekTrack)),
                          FractionallySizedBox(widthFactor: p, child: ColoredBox(color: c.seekFill)),
                        ]),
                      ),
                    ),
                  ),
                );
              }),
            ),
            const SizedBox(width: 11),
            Text('${clockText(p * controller.seconds)} / ${clockText(controller.seconds)}',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: c.muted)),
          ]);
        },
      ),
    );
  }
}

/// Short "toast" like the source (bottom, navy pill).
void learnToast(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(
      content: Text(message, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
      backgroundColor: const Color(0xFF18345E),
      behavior: SnackBarBehavior.floating,
      duration: const Duration(milliseconds: 2300),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
    ));
}
