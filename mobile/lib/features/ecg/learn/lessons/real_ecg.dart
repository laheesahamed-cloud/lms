import 'dart:async';
import 'dart:io' show gzip;
import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/foundation.dart' show compute;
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

/// Decoded tracings kept in memory: the few most recently viewed (each is
/// 12 leads × 10 s of samples), so scrolling back is instant without holding a
/// whole topic in memory.
final _decoded = <String, RealEcgData>{};
const _keepDecoded = 4;

/// Loads ECGs one at a time, only when they are on screen, and keeps them on
/// the phone. Downloads never run side by side: each waits for the one before
/// it. After a load, at most ONE next ECG (the card below) is fetched to the
/// phone in the background so it opens instantly — never more.
/// Tests swap [debugLoader].
class RealEcgSource {
  const RealEcgSource._();
  static Future<Uint8List?> Function(String slot, String? url)? debugLoader;

  static Future<void> _tail = Future.value();
  static String? _prefetchUrl;
  static final _inFlight = <String, Future<RealEcgData?>>{};

  /// One queued job may take at most this long (download + decode). A stalled
  /// download then fails into the normal "Try again" state and the queue moves
  /// on, instead of every later ECG waiting behind it forever.
  static const _jobLimit = Duration(seconds: 45);

  /// On-screen viewers holding each ECG ([hold]/[release]). A queued load
  /// whose viewers have all gone (a card flung past) is dropped before it
  /// downloads. Keys loaded without a viewer (the home thumbnail) always run.
  static final _held = <String, int>{};
  static final _unheld = <String>{};

  static String _key(String slot, String? url) => url ?? slot;

  /// A viewer that shows [slot]/[url] is on screen.
  static void hold(String slot, String? url) {
    final k = _key(slot, url);
    _held[k] = (_held[k] ?? 0) + 1;
  }

  /// That viewer left the screen.
  static void release(String slot, String? url) {
    final k = _key(slot, url);
    final n = (_held[k] ?? 0) - 1;
    if (n > 0) {
      _held[k] = n;
    } else if (_inFlight.containsKey(k)) {
      _held[k] = 0; // queued: marks it as no longer wanted
    } else {
      _held.remove(k);
    }
  }

  static bool _abandoned(String key) => !_unheld.contains(key) && _held[key] == 0;

  /// Runs [job] after every job queued before it (one download at a time).
  static Future<T> _serial<T>(Future<T> Function() job) {
    // Tests run each case in its own fake clock, where a queue carried over
    // from the case before would never finish: they load directly.
    if (debugLoader != null) return job();
    final run = _tail.then((_) => job().timeout(_jobLimit));
    _tail = run.then((_) {}, onError: (_) {});
    return run;
  }

  static RealEcgData? cached(String slot, String? url) => _decoded[url ?? slot];

  /// [held]: the caller called [hold] first, so the job may be dropped once
  /// it is released. Otherwise the load always runs.
  static Future<RealEcgData?> load(String slot, String? url, {bool held = false}) {
    final key = _key(slot, url);
    final hit = _decoded.remove(key);
    if (hit != null) {
      _decoded[key] = hit; // most recent last
      return Future.value(hit);
    }
    if (!held) _unheld.add(key);
    final pending = _inFlight[key];
    if (pending != null) return pending;
    final f = _serial(() async {
        // Every viewer left while it waited in the queue: skip the download.
        if (_abandoned(key)) return null;
        Uint8List? bytes;
        final loader = debugLoader;
        if (loader != null) {
          bytes = await loader(slot, url);
        } else if (url != null && url.isNotEmpty) {
          final file = await savedImageFile(url);
          bytes = file == null ? null : await file.readAsBytes();
        }
        // Decoding (gzip + 60 000 samples) runs off the main thread so
        // scrolling never stutters while an ECG opens.
        // (Tests decode in place: their fake clock cannot wait on an isolate.)
        final data = bytes == null
            ? null
            : loader != null
                ? RealEcgData.decode(bytes)
                : await compute(RealEcgData.decode, bytes);
        if (data != null) {
          _decoded[key] = data;
          while (_decoded.length > _keepDecoded) {
            _decoded.remove(_decoded.keys.first);
          }
        }
        return data;
    });
    _inFlight[key] = f;
    // Cleared when the queued job ends — or times out, so "Try again" starts
    // a fresh load instead of getting the same failed one back.
    f.whenComplete(() {
      if (identical(_inFlight[key], f)) _inFlight.remove(key);
      _unheld.remove(key);
      if (_held[key] == 0) _held.remove(key);
    }).ignore();
    return f;
  }

  /// Saves the next ECG's file on the phone after the current one, so it opens
  /// at once. Only the latest request is kept: scrolling fast never queues a
  /// pile of downloads.
  static void prefetch(String? url) {
    if (url == null || url.isEmpty || debugLoader != null || _decoded.containsKey(url)) return;
    _prefetchUrl = url;
    _serial(() async {
      if (_prefetchUrl != url) return; // a newer card asked since
      _prefetchUrl = null;
      await savedImageFile(url);
    }).ignore();
  }
}

class RealEcg extends StatefulWidget {
  final J b;

  /// The ECG after this one (the next card), fetched to the phone once this
  /// one has loaded. Null = nothing to prefetch.
  final String? nextUrl;

  /// Edge to edge: the tracing runs the full width of its card with square
  /// sides (no frame around it); controls and captions keep [inset] padding.
  final bool flush;
  final double inset;

  /// Colour the card's key leads (focus) blue. Off = a plain black printout
  /// (Library switch off, Practice before "Show answer", Quick Quiz).
  final bool highlight;

  /// Start the download only after the card has stayed on screen a moment
  /// (a list flung past does not queue a download per card it passes).
  final bool settleFirst;
  const RealEcg(this.b,
      {super.key, this.nextUrl, this.flush = false, this.inset = 16, this.highlight = true, this.settleFirst = false});
  @override
  State<RealEcg> createState() => _RealEcgState();
}

class _RealEcgState extends State<RealEcg> {
  Future<RealEcgData?>? _future;
  String? _url;
  String? _view;
  late double _gain = widget.b['gain'].d(1) == 2 ? 2 : 1; // 10 or 20 mm/mV

  String get _slot => widget.b['slot'].s();
  Set<String> get _focus => widget.highlight ? widget.b['focus'].list.map((f) => f.s()).toSet() : const {};

  Timer? _settle;
  String? _heldSlot, _heldUrl;
  bool _started = false;

  static const _settleDelay = Duration(milliseconds: 300);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final url = LessonMedia.of(context)[_slot];
    if (!_started || url != _url) {
      _started = true;
      _url = url;
      _hold();
      _settle?.cancel();
      final waitFirst = widget.settleFirst && RealEcgSource.debugLoader == null && RealEcgSource.cached(_slot, _url) == null;
      if (waitFirst) {
        _future = null; // "Loading ECG…" until it has settled on screen
        _settle = Timer(_settleDelay, () {
          if (mounted) setState(() => _future = _load());
        });
      } else {
        _future = _load();
      }
    }
  }

  void _hold() {
    _release();
    _heldSlot = _slot;
    _heldUrl = _url;
    RealEcgSource.hold(_heldSlot!, _heldUrl);
  }

  void _release() {
    if (_heldSlot == null) return;
    RealEcgSource.release(_heldSlot!, _heldUrl);
    _heldSlot = null;
  }

  @override
  void dispose() {
    _settle?.cancel();
    _release();
    super.dispose();
  }

  Future<RealEcgData?> _load() async {
    final data = await RealEcgSource.load(_slot, _url, held: true);
    if (data != null && mounted) RealEcgSource.prefetch(widget.nextUrl);
    return data;
  }

  /// The first focus entry picks the opening view (phone).
  String _defaultView() => '12';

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
      // Seen a moment ago: draw it at once instead of flashing "Loading".
      initialData: RealEcgSource.cached(_slot, _url),
      builder: (context, snap) {
        final data = snap.data;
        Widget body;
        if (data == null) {
          final failed = snap.connectionState == ConnectionState.done;
          // About as tall as the ECG that will replace it, so the page does
          // not jump when it arrives.
          body = LayoutBuilder(builder: (context, box) {
            final w = box.maxWidth;
            final v = _view ?? _defaultView();
            final h = w >= 640 ? 44 + w * 0.42 : (v == '12' || v == 'rhythm' ? 52 + w * 0.42 : 52 + w * 1.45);
            return Container(
              height: h,
              decoration: BoxDecoration(
                color: c.paper,
                borderRadius: BorderRadius.circular(widget.flush ? 0 : 14),
                border: widget.flush ? null : Border.all(color: c.paperBorder),
              ),
              alignment: Alignment.center,
              child: failed
                  ? Column(mainAxisSize: MainAxisSize.min, children: [
                      Text('Could not load this ECG', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.muted)),
                      const SizedBox(height: 10),
                      LButton('Try again', small: true, onTap: () => setState(() => _future = _load())),
                    ])
                  : Column(mainAxisSize: MainAxisSize.min, children: [
                      SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.2, color: c.blue)),
                      const SizedBox(height: 10),
                      Text('Loading ECG…', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.muted)),
                    ]),
            );
          });
        } else {
          body = LayoutBuilder(builder: (context, box) {
            // The full 12-lead (3 × 4 + a 10 s lead II strip) on every screen;
            // pinch to zoom in on a lead. Phones can also open one group of
            // leads at a larger size.
            final w = box.maxWidth;
            Widget pad(Widget x) => widget.flush ? Padding(padding: EdgeInsets.symmetric(horizontal: widget.inset), child: x) : x;
            Widget full() => _Zoomable(child: _Wide(data: data, focus: _focus, width: w, gain: _gain));
            if (w >= 640) {
              return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                pad(Row(children: [
                  Expanded(child: Text('Pinch to zoom · double-tap to reset', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: c.caption))),
                  _gainChip(c),
                ])),
                const SizedBox(height: 10),
                full(),
              ]);
            }
            final view = _view ?? _defaultView();
            return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              pad(Row(children: [
                Expanded(
                  child: LSegmented(
                    options: const [('12', '12-lead'), ('limb', 'Limb'), ('chest', 'Chest'), ('rhythm', 'Rhythm')],
                    selected: view,
                    onChanged: (v) => setState(() => _view = v),
                  ),
                ),
                const SizedBox(width: 8),
                _gainChip(c),
              ])),
              const SizedBox(height: 12),
              if (view == '12') full() else _Phone(data: data, focus: _focus, view: view, width: w, gain: _gain),
              if (view == '12')
                pad(Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text('Pinch to zoom · Limb, Chest and Rhythm show leads bigger',
                      style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.caption)),
                )),
            ]);
          });
        }
        return _SheetRadius(
          radius: widget.flush ? 0 : 14,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          body,
          Padding(
            padding: EdgeInsets.fromLTRB(widget.flush ? widget.inset : 0, 7, widget.flush ? widget.inset : 0, 0),
            child: Row(children: [
              Expanded(
                child: Text(widget.b['source'].s('Source: PTB-XL, PhysioNet, CC BY 4.0'),
                    style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.caption)),
              ),
            ]),
          ),
        ]));
      },
    );
  }
}

/// Corner radius of the tracing (0 when it runs edge to edge in a card).
class _SheetRadius extends InheritedWidget {
  final double radius;
  const _SheetRadius({required this.radius, required super.child});
  static double of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<_SheetRadius>()?.radius ?? 14;
  @override
  bool updateShouldNotify(_SheetRadius old) => old.radius != radius;
}

/// Pinch-zoom over a tracing (1×–4×). At 1× one finger scrolls the page as
/// usual; once zoomed in, one finger moves around the ECG. Double-tap resets.
class _Zoomable extends StatefulWidget {
  final Widget child;
  const _Zoomable({required this.child});
  @override
  State<_Zoomable> createState() => _ZoomableState();
}

class _ZoomableState extends State<_Zoomable> {
  final _ctrl = TransformationController();
  bool _zoomed = false;

  @override
  void initState() {
    super.initState();
    _ctrl.addListener(() {
      final z = _ctrl.value.getMaxScaleOnAxis() > 1.02;
      if (z != _zoomed) setState(() => _zoomed = z);
    });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => GestureDetector(
        onDoubleTap: () => _ctrl.value = Matrix4.identity(),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(_SheetRadius.of(context)),
          child: InteractiveViewer(
            transformationController: _ctrl,
            minScale: 1,
            maxScale: 4,
            panEnabled: _zoomed,
            child: widget.child,
          ),
        ),
      );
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
        borderRadius: BorderRadius.circular(_SheetRadius.of(context)),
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
        _label(canvas, kEcgLeads[l], Offset(x0 + 4, top + 2), isFocus);
      }
      top += h;
    }
  }

  void _label(Canvas canvas, String text, Offset at, bool isFocus) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        // Smaller on a small 12-lead so labels cover less of the trace.
        style: TextStyle(fontFamily: kLearnFont, fontSize: (pxPerMm * 6.5).clamp(9.0, 11.5), fontWeight: FontWeight.w800, color: isFocus ? colors.blue : colors.ink),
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
