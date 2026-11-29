import 'dart:io' show gzip;
import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../../../../widgets/saved_network_image.dart';
import '../ecg_learn_ui.dart';
import 'lesson_kit.dart';

/// A real 12-lead ECG (PTB-XL, CC BY 4.0) — block `{type: realEcg, slot,
/// focus[] (lead names, or "rhythm" to open on the rhythm strip), gain? (2 =
/// 20 mm/mV), source}`. The tracing is an ECG1 binary in the lesson image slot
/// (docs/ecg/convert_ptbxl.py): 12 leads × 10 s, drawn on true paper scale
/// (25 mm/s, 10 mm/mV; the Gain chip doubles it). Phone: Limb / Chest / Rhythm. Wide: the standard
/// 3 × 4 layout + a 10 s lead II strip.

const kEcgLeads = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

class RealEcgData {
  final int fs;
  final List<Float32List> leads; // mV, one list per lead
  const RealEcgData(this.fs, this.leads);

  double get seconds => leads.first.length / fs;

  /// ECG1: "ECG1", u16 fs, u16 leads, u32 samples, u16 µV per unit, int16 lead by lead.
  /// ECG2: same header with "ECG2", then gzip of each lead's sample-to-sample
  /// differences (int16) — lossless, about a third of the size.
  static RealEcgData? decode(Uint8List bytes) {
    if (bytes.length < 14) return null;
    final magic = String.fromCharCodes(bytes.sublist(0, 4));
    if (magic != 'ECG1' && magic != 'ECG2') return null;
    final h = ByteData.sublistView(bytes);
    final fs = h.getUint16(4, Endian.little), n = h.getUint16(6, Endian.little);
    final ns = h.getUint32(8, Endian.little), uv = h.getUint16(12, Endian.little);
    if (n != 12 || fs == 0) return null;
    Uint8List body;
    try {
      body = magic == 'ECG2' ? Uint8List.fromList(gzip.decode(bytes.sublist(14))) : bytes.sublist(14);
    } catch (_) {
      return null;
    }
    if (body.length < n * ns * 2) return null;
    final b = ByteData.sublistView(body);
    final leads = <Float32List>[];
    for (var l = 0; l < n; l++) {
      final out = Float32List(ns);
      var acc = 0;
      for (var i = 0; i < ns; i++) {
        final v = b.getInt16((l * ns + i) * 2, Endian.little);
        acc = magic == 'ECG2' ? acc + v : v;
        out[i] = acc * uv / 1000;
      }
      leads.add(out);
    }
    return RealEcgData(fs, leads);
  }
}

/// Media URLs (slot → signed URL) for content blocks below a lesson.
class LessonMedia extends InheritedWidget {
  final Map<String, String> urls;
  const LessonMedia({super.key, required super.child, required this.urls});
  static Map<String, String> of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<LessonMedia>()?.urls ?? const {};
  @override
  bool updateShouldNotify(LessonMedia old) => old.urls != urls;
}

final _decoded = <String, RealEcgData>{};

/// Loads (and keeps on the phone) the ECG for a slot. Tests swap [debugLoader].
class RealEcgSource {
  const RealEcgSource._();
  static Future<Uint8List?> Function(String slot, String? url)? debugLoader;

  static Future<RealEcgData?> load(String slot, String? url) async {
    final key = url ?? slot;
    final hit = _decoded[key];
    if (hit != null) return hit;
    Uint8List? bytes;
    final loader = debugLoader;
    if (loader != null) {
      bytes = await loader(slot, url);
    } else if (url != null && url.isNotEmpty) {
      final file = await savedImageFile(url);
      bytes = file == null ? null : await file.readAsBytes();
    }
    final data = bytes == null ? null : RealEcgData.decode(bytes);
    if (data != null) _decoded[key] = data;
    return data;
  }
}

class RealEcg extends StatefulWidget {
  final J b;
  const RealEcg(this.b, {super.key});
  @override
  State<RealEcg> createState() => _RealEcgState();
}

class _RealEcgState extends State<RealEcg> {
  Future<RealEcgData?>? _future;
  String? _url;
  String? _view;
  late double _gain = widget.b['gain'].d(1) == 2 ? 2 : 1; // 10 or 20 mm/mV

  String get _slot => widget.b['slot'].s();
  Set<String> get _focus => widget.b['focus'].list.map((f) => f.s()).toSet();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final url = LessonMedia.of(context)[_slot];
    if (_future == null || url != _url) {
      _url = url;
      _future = RealEcgSource.load(_slot, url);
    }
  }

  /// The first focus entry picks the opening view (phone).
  String _defaultView() {
    final f = widget.b['focus'].list;
    if (f.isEmpty || f.first.s() == 'rhythm') return 'rhythm';
    return f.first.s().startsWith('V') ? 'chest' : 'limb';
  }

  /// 10 ↔ 20 mm/mV, as on an ECG machine (small complexes become readable).
  Widget _gainChip(LearnColors c) => Semantics(
        button: true,
        label: 'Gain, ${_gain == 2 ? '20' : '10'} millimetres per millivolt',
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: () {
            LearnHaptics.tap();
            setState(() => _gain = _gain == 1 ? 2 : 1);
          },
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 9),
            decoration: BoxDecoration(color: _gain == 2 ? c.blueSoft : c.segBg, borderRadius: BorderRadius.circular(11)),
            child: Text(_gain == 2 ? 'Gain ×2' : 'Gain ×1',
                style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: _gain == 2 ? c.blue : c.segText)),
          ),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return FutureBuilder<RealEcgData?>(
      future: _future,
      builder: (context, snap) {
        final data = snap.data;
        Widget body;
        if (data == null) {
          final failed = snap.connectionState == ConnectionState.done;
          body = Container(
            height: 180,
            decoration: BoxDecoration(color: c.paper, borderRadius: BorderRadius.circular(14), border: Border.all(color: c.paperBorder)),
            alignment: Alignment.center,
            child: failed
                ? Column(mainAxisSize: MainAxisSize.min, children: [
                    Text('Could not load this ECG', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.muted)),
                    const SizedBox(height: 10),
                    LButton('Try again', small: true, onTap: () => setState(() => _future = RealEcgSource.load(_slot, _url))),
                  ])
                : Text('Loading ECG…', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.muted)),
          );
        } else {
          body = LayoutBuilder(builder: (context, box) {
            if (box.maxWidth >= 640) {
              return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Align(alignment: Alignment.centerRight, child: _gainChip(c)),
                const SizedBox(height: 10),
                _Wide(data: data, focus: _focus, width: box.maxWidth, gain: _gain),
              ]);
            }
            final view = _view ?? _defaultView();
            return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(children: [
                Expanded(
                  child: LSegmented(
                    options: const [('limb', 'Limb'), ('chest', 'Chest'), ('rhythm', 'Rhythm II')],
                    selected: view,
                    onChanged: (v) => setState(() => _view = v),
                  ),
                ),
                const SizedBox(width: 8),
                _gainChip(c),
              ]),
              const SizedBox(height: 12),
              _Phone(data: data, focus: _focus, view: view, width: box.maxWidth, gain: _gain),
            ]);
          });
        }
        return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          body,
          Padding(
            padding: const EdgeInsets.only(top: 7),
            child: Row(children: [
              Expanded(
                child: Text(widget.b['source'].s('Source: PTB-XL, PhysioNet, CC BY 4.0'),
                    style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.caption)),
              ),
            ]),
          ),
        ]);
      },
    );
  }
}

/// One drawn row: leads side by side, each a time window of the record.
class _Row {
  final List<(int lead, double from, double to)> cells;
  const _Row(this.cells);
}

/// Phone: one lead per row (4 s), or the 10 s rhythm strip in two halves.
class _Phone extends StatelessWidget {
  final RealEcgData data;
  final Set<String> focus;
  final String view;
  final double width, gain;
  const _Phone({required this.data, required this.focus, required this.view, required this.width, required this.gain});

  @override
  Widget build(BuildContext context) {
    final rows = switch (view) {
      'limb' => [for (var l = 0; l < 6; l++) _Row([(l, 0.0, 4.0)])],
      'chest' => [for (var l = 6; l < 12; l++) _Row([(l, 0.0, 4.0)])],
      _ => [_Row([(1, 0.0, data.seconds / 2)]), _Row([(1, data.seconds / 2, data.seconds)])],
    };
    return _Sheet(data: data, rows: rows, focus: view == 'rhythm' ? const {} : focus, width: width, gain: gain, seconds: rows.first.cells.first.$3 - rows.first.cells.first.$2);
  }
}

/// Wide: I/II/III · aVR/aVL/aVF · V1–V3 · V4–V6 in 2.5 s columns + II for 10 s.
class _Wide extends StatelessWidget {
  final RealEcgData data;
  final Set<String> focus;
  final double width, gain;
  const _Wide({required this.data, required this.focus, required this.width, required this.gain});

  @override
  Widget build(BuildContext context) {
    const layout = [
      [0, 3, 6, 9],
      [1, 4, 7, 10],
      [2, 5, 8, 11],
    ];
    final rows = [
      for (final r in layout) _Row([for (final (col, l) in r.indexed) (l, col * 2.5, (col + 1) * 2.5)]),
      _Row([(1, 0.0, 10.0)]),
    ];
    return _Sheet(data: data, rows: rows, focus: focus, width: width, gain: gain, seconds: 10);
  }
}

/// The ECG paper: rows stacked, true scale, lead labels (focus leads in blue).
class _Sheet extends StatelessWidget {
  final RealEcgData data;
  final List<_Row> rows;
  final Set<String> focus;
  final double width, seconds, gain;
  const _Sheet({required this.data, required this.rows, required this.focus, required this.width, required this.seconds, required this.gain});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final pxPerMm = width / (seconds * 25);
    // Each row as tall as its tallest trace (10 mm per mV), at least 20 mm.
    final heights = <double>[];
    final mids = <double>[];
    for (final row in rows) {
      var hi = -1e9, lo = 1e9;
      for (final (l, a, b) in row.cells) {
        final xs = data.leads[l];
        final s = (a * data.fs).round(), e = math.min((b * data.fs).round(), xs.length);
        for (var i = s; i < e; i++) {
          hi = math.max(hi, xs[i]);
          lo = math.min(lo, xs[i]);
        }
      }
      final mm = ((hi - lo) * 10 * gain + 8).clamp(20.0, 80.0);
      heights.add(mm * pxPerMm);
      mids.add((hi + lo) / 2);
    }
    final total = heights.fold(0.0, (a, b) => a + b);
    return Semantics(
      label: 'Real 12-lead ECG',
      image: true,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: CustomPaint(
          size: Size(width, total),
          painter: _SheetPainter(
            data: data, rows: rows, heights: heights, mids: mids, pxPerMm: pxPerMm, seconds: seconds, gain: gain,
            focus: focus, colors: c,
          ),
        ),
      ),
    );
  }
}

class _SheetPainter extends CustomPainter {
  final RealEcgData data;
  final List<_Row> rows;
  final List<double> heights, mids;
  final double pxPerMm, seconds, gain;
  final Set<String> focus;
  final LearnColors colors;
  _SheetPainter({
    required this.data, required this.rows, required this.heights, required this.mids,
    required this.pxPerMm, required this.seconds, required this.gain, required this.focus, required this.colors,
  });

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = colors.paper);
    final small = Paint()..color = colors.gridSmall..strokeWidth = 0.7;
    final big = Paint()..color = colors.gridBig..strokeWidth = 1.0;
    var i = 0;
    for (double x = 0; x <= size.width + 0.01; x += pxPerMm, i++) {
      if (pxPerMm >= 2.4 || i % 5 == 0) canvas.drawLine(Offset(x, 0), Offset(x, size.height), i % 5 == 0 ? big : small);
    }
    i = 0;
    for (double y = 0; y <= size.height + 0.01; y += pxPerMm, i++) {
      if (pxPerMm >= 2.4 || i % 5 == 0) canvas.drawLine(Offset(0, y), Offset(size.width, y), i % 5 == 0 ? big : small);
    }

    final pxPerSec = size.width / seconds;
    var top = 0.0;
    for (var r = 0; r < rows.length; r++) {
      final h = heights[r], mid = top + h / 2;
      final t0 = rows[r].cells.first.$2;
      for (final (ci, (l, a, b)) in rows[r].cells.indexed) {
        final xs = data.leads[l];
        final s = (a * data.fs).round(), e = math.min((b * data.fs).round(), xs.length);
        final isFocus = focus.contains(kEcgLeads[l]);
        final path = Path();
        for (var k = s; k < e; k++) {
          final x = (k / data.fs - t0) * pxPerSec;
          final y = mid - (xs[k] - mids[r]) * 10 * gain * pxPerMm;
          k == s ? path.moveTo(x, y) : path.lineTo(x, y);
        }
        canvas.drawPath(
          path,
          Paint()
            ..style = PaintingStyle.stroke
            ..color = isFocus ? colors.blue : colors.trace
            ..strokeWidth = pxPerMm >= 3 ? 1.5 : 1.2
            ..strokeJoin = StrokeJoin.round,
        );
        final x0 = (a - t0) * pxPerSec;
        if (ci > 0) {
          // Column change marker, as on a printed 12-lead.
          canvas.drawLine(Offset(x0, mid - 4 * pxPerMm), Offset(x0, mid + 4 * pxPerMm), Paint()..color = colors.trace..strokeWidth = 1.2);
        }
        _label(canvas, kEcgLeads[l] + (rows[r].cells.length == 1 && b - a > 5 ? ' rhythm' : ''), Offset(x0 + 6, top + 4), isFocus);
      }
      top += h;
    }
  }

  void _label(Canvas canvas, String text, Offset at, bool isFocus) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(fontFamily: kLearnFont, fontSize: 11.5, fontWeight: FontWeight.w800, color: isFocus ? colors.blue : colors.ink),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final bg = RRect.fromRectAndRadius(Rect.fromLTWH(at.dx - 4, at.dy - 1, tp.width + 8, tp.height + 2), const Radius.circular(5));
    canvas.drawRRect(bg, Paint()..color = isFocus ? colors.blueSoft : colors.paper.withValues(alpha: 0.85));
    tp.paint(canvas, at);
  }

  @override
  bool shouldRepaint(covariant _SheetPainter old) =>
      old.data != data || old.rows != rows || old.pxPerMm != pxPerMm || old.gain != gain || old.colors != colors || old.focus != focus;
}
