import 'dart:math' as math;

/// ECG Learn strip maths — a line-for-line Dart copy of the source file's
/// renderer (`window.ECG` in ECG_Study_Lab_Learn_and_Lab_Only.html), so the
/// app draws the same traces. Synthetic teaching waveforms, not patient data.
///
/// Coordinates are in the source's own 900 × 230 drawing space; the painter
/// stretches them to the widget (the source uses preserveAspectRatio="none").
/// Pure Dart (no Flutter import) so it can be checked against the source
/// numbers from the command line.

const double kStripW = 900;
const double kStripH = 230;

double gaussian(double x, double m, double sigma) => math.exp(-0.5 * math.pow((x - m) / sigma, 2));
double sigmoid(double x) => 1 / (1 + math.exp(-x));
double clampD(double x, double lo, double hi) => math.min(hi, math.max(lo, x));

/// Repeatable irregularity so measured intervals stay stable (source: times()).
const List<double> _irregular = [0.72, 1.23, 0.85, 1.10, 0.65, 1.19, 0.91, 1.08, 0.74, 1.16];

/// Beat times (s) — source `times({bpm, rhythm, duration, seed})`.
List<double> beatTimes({double bpm = 75, String rhythm = 'sinus', double duration = 6, int seed = 0}) {
  final beats = <double>[];
  var t = 0.40;
  var i = 0;
  while (t < duration + 0.5) {
    beats.add(t);
    if (rhythm == 'af') {
      t += (60 / bpm) * _irregular[(i + seed) % _irregular.length];
    } else {
      t += 60 / bpm;
    }
    i++;
    if (i > 80) break;
  }
  return beats;
}

/// Voltage at time t — source `amplitude(t, beatTimes, opts)`.
double amplitude(double t, List<double> beats, {String rhythm = 'sinus', double st = 0}) {
  var a = rhythm == 'af'
      ? 0.019 * math.sin(2 * math.pi * 13 * t) + 0.013 * math.sin(2 * math.pi * 19 * t + 0.7)
      : 0.006 * math.sin(2 * math.pi * 0.35 * t);
  for (final center in beats) {
    final d = t - center;
    if (d.abs() > 0.55) continue;
    if (rhythm != 'af') a += 0.15 * gaussian(d, -0.18, 0.035);
    a -= 0.13 * gaussian(d, -0.028, 0.010);
    a += 1.05 * gaussian(d, 0.0, 0.010);
    a -= 0.26 * gaussian(d, 0.027, 0.014);
    a += 0.31 * gaussian(d, 0.29, 0.077);
    if (st != 0) a += st * (sigmoid((d - 0.065) / 0.009) - sigmoid((d - 0.215) / 0.028));
  }
  return a;
}

/// What one strip draws. Mirrors the source `strip(options)` arguments.
class StripSpec {
  final double bpm;
  final String rhythm; // 'sinus' | 'af'
  final double? duration; // default: 6 s at 25 mm/s, 3 s at 50 mm/s
  final int speed; // 25 | 50 mm/s
  final int seed;
  final double st;
  final double gain;
  final bool compact;
  final bool markRR;
  final bool highlightRR;
  final bool grid;
  final String lead;

  const StripSpec({
    this.bpm = 75,
    this.rhythm = 'sinus',
    this.duration,
    this.speed = 25,
    this.seed = 0,
    this.st = 0,
    this.gain = 1,
    this.compact = false,
    this.markRR = false,
    this.highlightRR = false,
    this.grid = true,
    this.lead = 'Lead II',
  });

  double get seconds => duration ?? (speed == 50 ? 3 : 6);

  /// Horizontal small box in drawing units (0.04 s at 25 mm/s, 0.02 s at 50).
  double get smallBoxX => kStripW * ((speed == 50 ? 0.02 : 0.04) / seconds);

  /// Vertical small box (source: ysmall = 7).
  static const double smallBoxY = 7;

  StripSpec copyWith({double? bpm, double? gain, int? speed, double? duration}) => StripSpec(
        bpm: bpm ?? this.bpm,
        rhythm: rhythm,
        duration: duration ?? this.duration,
        speed: speed ?? this.speed,
        seed: seed,
        st: st,
        gain: gain ?? this.gain,
        compact: compact,
        markRR: markRR,
        highlightRR: highlightRR,
        grid: grid,
        lead: lead,
      );

  @override
  bool operator ==(Object other) =>
      other is StripSpec &&
      other.bpm == bpm && other.rhythm == rhythm && other.duration == duration && other.speed == speed &&
      other.seed == seed && other.st == st && other.gain == gain && other.compact == compact &&
      other.markRR == markRR && other.highlightRR == highlightRR && other.grid == grid && other.lead == lead;

  @override
  int get hashCode => Object.hash(bpm, rhythm, duration, speed, seed, st, gain, compact, markRR, highlightRR, grid, lead);
}

/// A plotted strip: the 1401 trace points and the beat times.
class PlottedStrip {
  final List<double> xs;
  final List<double> ys;
  final List<double> beats;
  final double seconds;
  const PlottedStrip(this.xs, this.ys, this.beats, this.seconds);
}

/// Source `plot(options)`: 1400 steps across the strip.
PlottedStrip plotStrip(StripSpec s) {
  final duration = s.seconds;
  final beats = beatTimes(bpm: s.bpm, rhythm: s.rhythm, duration: duration, seed: s.seed);
  final scaleY = 64 * s.gain;
  const centerY = kStripH * 0.61;
  final xs = List<double>.filled(1401, 0);
  final ys = List<double>.filled(1401, 0);
  for (var i = 0; i <= 1400; i++) {
    final t = (i / 1400) * duration;
    xs[i] = i / 1400 * kStripW;
    ys[i] = centerY - amplitude(t, beats, rhythm: s.rhythm, st: s.st) * scaleY;
  }
  return PlottedStrip(xs, ys, beats, duration);
}

/// R–R pairs shown by markRR / highlightRR (source: first 5 beats, both
/// inside the strip). Returns (x1, x2, seconds).
List<(double, double, double)> rrMarks(PlottedStrip p) {
  final out = <(double, double, double)>[];
  if (p.beats.length < 3) return out;
  final first = p.beats.take(5).toList();
  for (var i = 0; i < first.length; i++) {
    if (i + 1 >= p.beats.length) break;
    final t = first[i], next = p.beats[i + 1];
    if (next > p.seconds) continue;
    out.add((t / p.seconds * kStripW, next / p.seconds * kStripW, next - t));
  }
  return out;
}

/// Heart rate from a caliper span (fraction of the strip) — source
/// basicMovableEcg(): interval = span × duration ÷ zoom.
({double seconds, int bpm, double smallBoxes, double largeBoxes}) caliperReading(
    double a, double b, {required double duration, required int speed, double zoom = 1}) {
  final left = math.min(a, b), right = math.max(a, b);
  final measured = (right - left) * duration / zoom;
  final bpm = measured > 0 ? (60 / measured).round() : 0;
  final small = measured / (speed == 50 ? 0.02 : 0.04);
  return (seconds: measured, bpm: bpm, smallBoxes: small, largeBoxes: small / 5);
}

/// "0:06" — source fmt().
String clockText(double seconds) => '0:${seconds.floor().toString().padLeft(2, '0')}';

// ── Wave Anatomy "Watch a complete beat" (source waveMovableEcg → rhythmPlot) ──

const double kBeatW = 900;
const double kBeatH = 260;

/// Source rhythmPlot(kind, bpm, duration): 1800 steps in a 900 × 260 box,
/// centre 142, scale 58 × gain. kind = normal | brady | tachy | st | af | vt | vf.
PlottedStrip rhythmPlot(String kind, double bpm, double duration, {double gain = 1}) {
  const center = 142.0;
  final scale = 58 * gain;
  final beats = <double>[];
  if (kind == 'af') {
    var t = 0.34;
    var i = 0;
    final rr = 60 / bpm;
    const irr = [0.72, 1.18, 0.81, 1.26, 0.66, 1.08, 0.9, 1.22];
    while (t < duration + 0.5) {
      beats.add(t);
      t += rr * irr[i++ % irr.length];
    }
  } else if (kind != 'vf') {
    var t = kind == 'vt' ? 0.28 : 0.42;
    final rr = 60 / bpm;
    while (t < duration + 0.5) {
      beats.add(t);
      t += rr;
    }
  }
  final xs = List<double>.filled(1801, 0);
  final ys = List<double>.filled(1801, 0);
  for (var i = 0; i <= 1800; i++) {
    final t = (i / 1800) * duration;
    var a = 0.004 * math.sin(2 * math.pi * 0.45 * t);
    if (kind == 'vf') {
      a = 0.62 * math.sin(2 * math.pi * (4.9 * t + 0.18 * math.sin(2 * math.pi * 0.7 * t))) +
          0.34 * math.sin(2 * math.pi * 8.7 * t + 1.1) +
          0.18 * math.sin(2 * math.pi * 13.1 * t + 0.6);
      a *= 0.62 + 0.28 * math.sin(2 * math.pi * 0.33 * t);
    } else if (kind == 'vt') {
      for (final b in beats) {
        final d = t - b;
        if (d.abs() > 0.38) continue;
        a += 1.05 * gaussian(d, 0, 0.046) - 0.72 * gaussian(d, 0.055, 0.058) + 0.38 * gaussian(d, 0.17, 0.09) - 0.18 * gaussian(d, -0.1, 0.07);
      }
    } else {
      if (kind == 'af') a += 0.025 * math.sin(2 * math.pi * 11 * t) + 0.017 * math.sin(2 * math.pi * 17 * t + 0.7);
      for (final b in beats) {
        final d = t - b;
        if (d.abs() > 0.58) continue;
        if (kind != 'af') a += 0.16 * gaussian(d, -0.18, 0.038);
        a -= 0.16 * gaussian(d, -0.026, 0.011);
        a += 1.18 * gaussian(d, 0, 0.011);
        a -= 0.3 * gaussian(d, 0.028, 0.014);
        if (kind == 'st') a += 0.28 * (1 / (1 + math.exp(-(d - 0.06) / 0.008)) - 1 / (1 + math.exp(-(d - 0.24) / 0.028)));
        a += 0.35 * gaussian(d, 0.3, 0.08);
      }
    }
    xs[i] = (i / 1800) * kBeatW;
    ys[i] = center - a * scale;
  }
  return PlottedStrip(xs, ys, beats, duration);
}

// ── concept strips (source conceptStrip(kind, lead)) ─────────────────────────
// 900 × 230, 5 s at 25 mm/s → 7.2 units per mm (both axes), baseline 119.
// kinds: flutter, svt, pvc, vt, vf, torsades, rbbb, lbbb, stdepression,
// tinversion, posteriorv2, posteriorv8.

const double kConceptSeconds = 5;
const double kConceptMm = kStripW / (kConceptSeconds * 25);

List<double> _seq(double start, double step) {
  final out = <double>[];
  for (var t = start; t < kConceptSeconds + 0.3; t += step) {
    out.add(t);
  }
  return out;
}

double _ordinary(double d, {double r = 8, double s = 2.3, double tWave = 2.4, double p = 1.2}) =>
    p * gaussian(d, -0.18, 0.028) - 0.65 * gaussian(d, -0.028, 0.009) + r * gaussian(d, 0.005, 0.011) -
    s * gaussian(d, 0.036, 0.014) + tWave * gaussian(d, 0.3, 0.078);

double _stShift(double d, double amount) => amount * (sigmoid((d - 0.065) / 0.008) - sigmoid((d - 0.225) / 0.018));

final _sinus = _seq(0.42, 0.82), _flutter = _seq(0.38, 0.4), _svt = _seq(0.35, 60 / 180), _vt = _seq(0.35, 0.37), _torsades = _seq(0.3, 0.29);

double conceptSignal(String kind, double t, String lead) {
  if (kind == 'vf') {
    return (3.1 * math.sin(2 * math.pi * (4.7 * t + 0.15 * math.sin(2 * math.pi * 0.47 * t))) +
            1.45 * math.sin(2 * math.pi * 7.7 * t + 0.4) +
            0.85 * math.sin(2 * math.pi * 11.3 * t + 1.1)) *
        (0.82 + 0.2 * math.sin(2 * math.pi * 0.31 * t));
  }
  var a = 0.025 * math.sin(2 * math.pi * 0.38 * t);
  if (kind == 'flutter') {
    final phase = ((t + 0.03) / 0.2) % 1;
    a += 1.9 * (1 - 2 * phase);
    for (final b in _flutter) {
      a += _ordinary(t - b, r: 7, s: 2, tWave: 0.25, p: 0);
    }
    return a;
  }
  if (kind == 'svt') {
    for (final b in _svt) {
      final d = t - b;
      a += _ordinary(d, r: 7.6, s: 2, tWave: 1.0, p: 0) - 0.43 * gaussian(d, 0.09, 0.016);
    }
    return a;
  }
  if (kind == 'pvc') {
    for (final b in const [0.45, 1.25, 3.05, 3.85, 4.65]) {
      a += _ordinary(t - b);
    }
    final d = t - 1.85;
    a += -6.6 * gaussian(d, -0.015, 0.047) + 3.7 * gaussian(d, 0.075, 0.042) - 2 * gaussian(d, 0.26, 0.078);
    return a;
  }
  if (kind == 'vt') {
    for (final b in _vt) {
      final d = t - b;
      a += 7.3 * gaussian(d, -0.01, 0.046) - 5 * gaussian(d, 0.082, 0.045) + 1.5 * gaussian(d, 0.22, 0.07);
    }
    return a;
  }
  if (kind == 'torsades') {
    for (final b in _torsades) {
      final d = t - b, twist = 8.1 * math.cos((2 * math.pi * (b - 0.3)) / 2.55);
      a += twist * (gaussian(d, -0.01, 0.045) - 0.42 * gaussian(d, 0.073, 0.048));
    }
    return a;
  }
  for (final b in _sinus) {
    final d = t - b;
    if (kind == 'rbbb') {
      a += 1.1 * gaussian(d, -0.19, 0.028);
      a += lead == 'V1'
          ? 2.4 * gaussian(d, -0.033, 0.016) - 2.7 * gaussian(d, 0.016, 0.019) + 6.2 * gaussian(d, 0.09, 0.024) - 2.0 * gaussian(d, 0.32, 0.075)
          : 7 * gaussian(d, -0.012, 0.015) - 4.3 * gaussian(d, 0.09, 0.03) + 2.4 * gaussian(d, 0.32, 0.075);
    } else if (kind == 'lbbb') {
      a += 1.1 * gaussian(d, -0.19, 0.028);
      a += lead == 'V1'
          ? 1.2 * gaussian(d, -0.035, 0.02) - 7.2 * gaussian(d, 0.062, 0.044) + 2.2 * gaussian(d, 0.32, 0.08)
          : 5.3 * gaussian(d, -0.006, 0.026) + 6.1 * gaussian(d, 0.087, 0.033) - 2.5 * gaussian(d, 0.32, 0.08);
    } else if (kind == 'stdepression') {
      a += _ordinary(d, r: 8, s: 2.3, tWave: 2.0) + _stShift(d, -2.1);
    } else if (kind == 'tinversion') {
      a += _ordinary(d, r: 8, s: 2.3, tWave: -3.0);
    } else if (kind == 'posteriorv2') {
      a += _ordinary(d, r: 9.1, s: 1.4, tWave: 3.0) + _stShift(d, -2.2);
    } else if (kind == 'posteriorv8') {
      a += _ordinary(d, r: 7.1, s: 2.0, tWave: 2.1) + _stShift(d, 1.3);
    }
  }
  return a;
}

PlottedStrip conceptPlot(String kind, String lead) {
  const base = 119.0;
  final xs = List<double>.filled(1801, 0), ys = List<double>.filled(1801, 0);
  for (var i = 0; i <= 1800; i++) {
    final t = (i / 1800) * kConceptSeconds;
    xs[i] = (i / 1800) * kStripW;
    ys[i] = base - kConceptMm * conceptSignal(kind, t, lead);
  }
  return PlottedStrip(xs, ys, const [], kConceptSeconds);
}

// ── AV block strips (source avBlockModel / avBlockStrip) ─────────────────────
// 900 × 212, 6 s at 150 units per second (x = t × 150), baseline 116.

class AvModel {
  final List<double> p;
  final List<double> qrs;
  final List<double> dropped;
  final List<(double p, double q, String label)> pr;
  const AvModel(this.p, this.qrs, this.dropped, this.pr);
}

/// From the lesson's `model` (pCount, pStart, pp, pr[], dropEvery, qrs[]).
/// Brackets follow the source: one per listed PR when several are given
/// (Mobitz I), the first two when beats drop at one PR (Mobitz II), else the
/// first beat only (first degree). A model with `qrs` is complete block.
AvModel avModel({required int pCount, required double pStart, required double pp, List<double> pr = const [], int dropEvery = 0, List<double>? qrs}) {
  final p = List<double>.generate(pCount, (i) => pStart + i * pp);
  if (qrs != null && qrs.isNotEmpty) return AvModel(p, qrs, const [], const []);
  final q = <double>[], dropped = <double>[];
  for (var i = 0; i < p.length; i++) {
    if (dropEvery > 0 && i % dropEvery == dropEvery - 1) {
      dropped.add(p[i]);
    } else {
      q.add(p[i] + pr[dropEvery > 0 ? (i % dropEvery) % pr.length : 0]);
    }
  }
  String lbl(double v) => '${v.toStringAsFixed(2)} s';
  final List<(double, double, String)> brackets;
  if (pr.length > 1) {
    brackets = [for (var i = 0; i < pr.length; i++) (p[i], p[i] + pr[i], lbl(pr[i]))];
  } else if (dropEvery > 0) {
    brackets = [for (final t in p.take(2)) (t, t + pr[0], lbl(pr[0]))];
  } else {
    brackets = [(p[0], p[0] + pr[0], lbl(pr[0]))];
  }
  return AvModel(p, q, dropped, brackets);
}

/// The AV strip trace: 1801 points, t = i / 300 s.
PlottedStrip avPlot(AvModel m) {
  const base = 116.0;
  final xs = List<double>.filled(1801, 0), ys = List<double>.filled(1801, 0);
  for (var i = 0; i <= 1800; i++) {
    final t = i / 300;
    var amp = 0.0;
    for (final p in m.p) {
      amp += 10 * gaussian(t, p + 0.052, 0.03);
    }
    for (final q in m.qrs) {
      amp -= 10 * gaussian(t, q - 0.015, 0.009);
      amp += 69 * gaussian(t, q + 0.018, 0.011);
      amp -= 18 * gaussian(t, q + 0.045, 0.012);
      amp += 17 * gaussian(t, q + 0.29, 0.078);
    }
    xs[i] = t * 150;
    ys[i] = base - amp;
  }
  return PlottedStrip(xs, ys, m.qrs, 6);
}

// ── axis lead strips (source axis() → axisLead(label, net)) ──────────────────
// 460 × 146, baseline 84, three beats at x = 74, 210, 346, step 2.

const double kAxisW = 460, kAxisH = 146, kAxisBase = 84;

PlottedStrip axisLeadPlot(double net) {
  final polarity = net >= 0 ? 1 : -1;
  final qrsScale = math.max(0.42, math.min(1.18, net.abs() / 4.2));
  final tScale = polarity > 0 ? 0.45 : 0.12;
  double y(double v) => math.max(12, math.min(kAxisH - 12, kAxisBase - v * 38));
  final xs = <double>[], ys = <double>[];
  for (double x = 0; x <= kAxisW; x += 2) {
    var a = 0.0;
    for (final b in const [74.0, 210.0, 346.0]) {
      a += 0.12 * gaussian(x, b - 35, 7);
      if (polarity > 0) {
        a += -0.1 * qrsScale * gaussian(x, b - 6, 2.4);
        a += 1.08 * qrsScale * gaussian(x, b, 2.8);
        a += -0.34 * qrsScale * gaussian(x, b + 6, 3.3);
        a += 0.04 * gaussian(x, b + 16, 5);
        a += 0.3 * tScale * gaussian(x, b + 56, 15);
      } else {
        a += 0.18 * qrsScale * gaussian(x, b - 5, 2.7);
        a += -1.08 * qrsScale * gaussian(x, b + 1, 3.2);
        a += 0.18 * qrsScale * gaussian(x, b + 9, 4.2);
        a += -0.14 * tScale.abs() * gaussian(x, b + 56, 15);
      }
    }
    xs.add(x);
    ys.add((y(a) * 10).round() / 10);
  }
  return PlottedStrip(xs, ys, const [], 0);
}

// ── chamber strips (source chamberLeadSvg(card, lead)) ───────────────────────
// Atrial cards (LAE/RAE): 8 units per mm, 198 high, baseline 96.
// Ventricular cards (LVH/RVH): 4 units per mm, 220 high, baseline 110.

class ChamberStrip {
  final PlottedStrip plot;
  final double mm, height;
  final List<double> beats;
  const ChamberStrip(this.plot, this.mm, this.height, this.beats);
}

double _chamberP(String p, double t, double b) {
  switch (p) {
    case 'laeII':
      return 1.6 * gaussian(t, b - 0.18, 0.02) + 1.6 * gaussian(t, b - 0.125, 0.02);
    case 'laeV1':
      return 1.0 * gaussian(t, b - 0.18, 0.022) - 1.55 * gaussian(t, b - 0.12, 0.025);
    case 'raeII':
      return 3.1 * gaussian(t, b - 0.16, 0.016);
    case 'raeV1':
      return 2.0 * gaussian(t, b - 0.18, 0.02) - 0.45 * gaussian(t, b - 0.12, 0.02);
    default:
      return 1.15 * gaussian(t, b - 0.16, 0.025);
  }
}

ChamberStrip chamberPlot({required bool atrial, required double r, required double s, required double tWave, required String p}) {
  final mm = atrial ? 8.0 : 4.0;
  final duration = kStripW / (25 * mm);
  final height = atrial ? 198.0 : 220.0;
  final base = atrial ? 96.0 : 110.0;
  final beats = <double>[];
  for (var b = 0.47; b < duration - 0.46; b += 0.86) {
    beats.add(b);
  }
  final xs = List<double>.filled(1801, 0), ys = List<double>.filled(1801, 0);
  for (var i = 0; i <= 1800; i++) {
    final t = (i / 1800) * duration;
    var amp = 0.0;
    for (final b in beats) {
      amp += _chamberP(p, t, b);
      amp -= 0.5 * gaussian(t, b - 0.02, 0.008);
      amp += r * gaussian(t, b + 0.012, 0.012);
      amp -= s * gaussian(t, b + 0.048, 0.013);
      amp += tWave * gaussian(t, b + 0.29, 0.075);
    }
    xs[i] = t * 25 * mm;
    ys[i] = base - amp * mm;
  }
  return ChamberStrip(PlottedStrip(xs, ys, beats, duration), mm, height, beats);
}

// ── pattern strips (plan Phase 6) ────────────────────────────────────────────
// A strip described by data: a rhythm (when P waves and QRS complexes happen)
// and beat shapes (what each beat looks like). Units: mm (10 mm = 1 mV) and
// seconds, drawn at 25 mm/s on a 900-unit-wide strip.

/// One beat's shape. Times are seconds from QRS onset (0); heights in mm.
class BeatMorph {
  final double p, pDur, pr; // P height, P width, PR interval
  final String pShape; // normal | bifid | inverted | retro | none
  final double prDep; // PR-segment depression (pericarditis)
  final double delta; // delta-wave height (pre-excitation)
  final double q, r, s, rPrime, qrsDur;
  final double j; // Osborn (J) wave height
  final double st; // ST shift at the J point (+ elevation)
  final String stShape; // flat | concave | coved | sagging
  final double t, tWidth; // T height (− = inverted), T width (sigma, s)
  final double qt; // QRS onset → T end
  final double u; // U wave height
  final bool paceA, paceV; // pacing spikes before P / before QRS

  const BeatMorph({
    this.p = 1.2, this.pDur = 0.09, this.pr = 0.16, this.pShape = 'normal', this.prDep = 0, this.delta = 0,
    this.q = 0.5, this.r = 8, this.s = 2, this.rPrime = 0, this.qrsDur = 0.08, this.j = 0,
    this.st = 0, this.stShape = 'flat', this.t = 2.4, this.tWidth = 0.065, this.qt = 0.38, this.u = 0,
    this.paceA = false, this.paceV = false,
  });

  static double _d(Map m, String k, double fb) => m[k] is num ? (m[k] as num).toDouble() : fb;

  /// Base shape overridden by the keys present in [m].
  BeatMorph merge(Map m) => BeatMorph(
        p: _d(m, 'p', p), pDur: _d(m, 'pDur', pDur), pr: _d(m, 'pr', pr),
        pShape: m['pShape'] is String ? m['pShape'] as String : pShape,
        prDep: _d(m, 'prDep', prDep), delta: _d(m, 'delta', delta),
        q: _d(m, 'q', q), r: _d(m, 'r', r), s: _d(m, 's', s), rPrime: _d(m, 'rPrime', rPrime), qrsDur: _d(m, 'qrsDur', qrsDur),
        j: _d(m, 'j', j), st: _d(m, 'st', st), stShape: m['stShape'] is String ? m['stShape'] as String : stShape,
        t: _d(m, 't', t), tWidth: _d(m, 'tWidth', tWidth), qt: _d(m, 'qt', qt), u: _d(m, 'u', u),
        paceA: m['paceA'] is bool ? m['paceA'] as bool : paceA, paceV: m['paceV'] is bool ? m['paceV'] as bool : paceV,
      );

  /// T-wave centre: T ends about two widths after its peak.
  double get tCentre => qt - 2.1 * tWidth;
}

/// One event on the strip: a P wave and/or a QRS (with its ST–T) at [time]
/// (QRS onset; for a P-only event, the time the QRS would have come).
class PatternBeat {
  final double time;
  final BeatMorph morph;
  final bool hasP, hasQrs;
  const PatternBeat(this.time, this.morph, {this.hasP = true, this.hasQrs = true});
}

double _win(double t, double a, double b, double edge) => sigmoid((t - a) / edge) - sigmoid((t - b) / edge);

/// Voltage (mm) of one beat at time d (seconds from its QRS onset).
double beatVoltage(double d, BeatMorph m, {bool hasP = true, bool hasQrs = true}) {
  var a = 0.0;
  if (hasP) {
    final pStart = -m.pr, pc = pStart + m.pDur / 2, ps = m.pDur / 5;
    switch (m.pShape) {
      case 'none':
        break;
      case 'inverted':
        a -= m.p * gaussian(d, pc, ps);
      case 'bifid':
        a += m.p * (gaussian(d, pc - m.pDur / 4.5, m.pDur / 7) + gaussian(d, pc + m.pDur / 4.5, m.pDur / 7));
      case 'retro': // retrograde P just after the QRS (junctional)
        if (hasQrs) a -= m.p * 0.8 * gaussian(d, m.qrsDur + 0.05, 0.016);
      default:
        a += m.p * gaussian(d, pc, ps);
    }
    if (m.prDep != 0 && m.pShape != 'none') a -= m.prDep * _win(d, pStart + m.pDur, -0.004, 0.006);
    if (m.paceA) a += 9 * gaussian(d, pStart - 0.012, 0.0025);
  }
  if (!hasQrs) return a;
  final w = m.qrsDur;
  if (m.paceV) a += 11 * gaussian(d, -0.012, 0.0025);
  if (m.delta != 0) a += m.delta * _win(d, -0.035, w * 0.45, 0.012) * ((d + 0.035) / (w * 0.45 + 0.035)).clamp(0.0, 1.0);
  a -= m.q * gaussian(d, w * 0.12, w * 0.08);
  a += m.r * gaussian(d, w * 0.42, w * 0.13);
  a -= m.s * gaussian(d, w * 0.72, w * 0.12);
  if (m.rPrime != 0) a += m.rPrime * gaussian(d, w * 0.92, w * 0.1);
  if (m.j != 0) a += m.j * gaussian(d, w + 0.025, 0.018);
  final tc = m.tCentre, jp = w;
  if (m.st != 0) {
    final x = ((d - jp) / (tc - jp)).clamp(0.0, 1.0);
    final on = _win(d, jp - 0.004, tc, 0.006);
    switch (m.stShape) {
      case 'concave': // saddle: dips slightly in the middle, rises into T
        a += m.st * on * (0.85 - 0.25 * math.sin(math.pi * x) + 0.15 * x);
      case 'coved': // Brugada type 1: high at J, curves down into a negative T
        a += m.st * on * (1 - x) * (1 - 0.3 * x);
      case 'sagging': // digoxin "reverse tick": scooped downward curve into T
        a -= m.st.abs() * _win(d, jp - 0.004, tc + 0.02, 0.01) * math.sin(math.pi * ((d - jp) / (tc + 0.02 - jp)).clamp(0.0, 1.0));
      default:
        a += m.st * on;
    }
  }
  a += m.t * gaussian(d, tc, m.tWidth);
  if (m.u != 0) a += m.u * gaussian(d, m.qt + 0.07, 0.035);
  return a;
}

/// A pattern strip built from its JSON: `{seconds, rhythm{}, morph{}, morphs[], baseline}`.
class PatternStrip {
  final double seconds;
  final List<PatternBeat> beats;
  final String baseline; // flat | sine | fib
  final double sineRate;
  final double sineAmp;
  final double baseMm; // baseline position, mm from the top
  final double heightMm;
  const PatternStrip(this.seconds, this.beats, this.baseline, this.sineRate, this.sineAmp, this.baseMm, this.heightMm);

  static double _n(dynamic v, double fb) => v is num ? v.toDouble() : fb;

  factory PatternStrip.fromJson(Map spec) {
    final seconds = _n(spec['seconds'], 5);
    final base = const BeatMorph().merge(spec['morph'] is Map ? spec['morph'] as Map : const {});
    final morphs = <BeatMorph>[base, ...((spec['morphs'] as List?) ?? const []).map((m) => base.merge(m is Map ? m : const {}))];
    final r = spec['rhythm'] is Map ? spec['rhythm'] as Map : const {'type': 'regular', 'bpm': 75};
    final type = '${r['type'] ?? 'regular'}';
    final beats = <PatternBeat>[];
    switch (type) {
      case 'sinusArrhythmia': // rate swings with breathing
        final bpm = _n(r['bpm'], 72), swing = _n(r['swing'], 0.2), period = _n(r['period'], 4.5);
        var t = _n(r['start'], 0.35);
        while (t < seconds + 0.5) {
          beats.add(PatternBeat(t, base));
          final rate = bpm * (1 + swing * math.sin(2 * math.pi * t / period));
          t += 60 / rate;
        }
      case 'av': // P every pp; conduct pattern e.g. [1,0] = 2:1
        final pp = _n(r['pp'], 0.6);
        final conduct = ((r['conduct'] as List?) ?? const [1]).map((x) => x == 1 || x == true).toList();
        var k = 0;
        for (var t = _n(r['start'], 0.3); t < seconds + 0.5; t += pp, k++) {
          final c = conduct[k % conduct.length];
          beats.add(PatternBeat(t + base.pr, base, hasQrs: c));
        }
      case 'dissociated': // P and QRS at their own rates
        final pRate = _n(r['pRate'], 90), qRate = _n(r['qrsRate'], 40);
        final escape = morphs.length > 1 ? morphs[1] : base;
        for (var t = _n(r['pStart'], 0.2); t < seconds + 0.5; t += 60 / pRate) {
          beats.add(PatternBeat(t + base.pr, base, hasQrs: false));
        }
        for (var t = _n(r['qrsStart'], 0.5); t < seconds + 0.5; t += 60 / qRate) {
          beats.add(PatternBeat(t, escape, hasP: false));
        }
      case 'beats': // explicit beat times; morphIndex per beat; noP list
        final times = ((r['times'] as List?) ?? const []).map((x) => _n(x, 0)).toList();
        final idx = ((r['morphIndex'] as List?) ?? const []).map((x) => (x as num?)?.toInt() ?? 0).toList();
        final noP = ((r['noP'] as List?) ?? const []).map((x) => (x as num?)?.toInt() ?? -1).toSet();
        for (var i = 0; i < times.length; i++) {
          final m = morphs[(i < idx.length ? idx[i] : 0).clamp(0, morphs.length - 1)];
          beats.add(PatternBeat(times[i], m, hasP: !noP.contains(i)));
        }
      case 'none':
        break;
      default: // regular
        final bpm = _n(r['bpm'], 75);
        for (var t = _n(r['start'], 0.4); t < seconds + 0.5; t += 60 / bpm) {
          beats.add(PatternBeat(t, base));
        }
    }
    return PatternStrip(
      seconds, beats, '${spec['baseline'] ?? 'flat'}',
      _n(spec['sineRate'], 140), _n(spec['sineAmp'], 7), _n(spec['baseMm'], 17), _n(spec['heightMm'], 32),
    );
  }

  /// Voltage (mm) at time t.
  double voltageAt(double t) {
    if (baseline == 'sine') {
      // Severe hyperkalaemia: smooth wide sine-like complexes, no P waves.
      final rr = 60 / sineRate;
      final ph = (t % rr) / rr;
      return sineAmp * math.sin(2 * math.pi * ph) * (0.75 + 0.25 * math.cos(2 * math.pi * ph));
    }
    var a = 0.03 * math.sin(2 * math.pi * 0.33 * t);
    if (baseline == 'fib') a += 0.25 * math.sin(2 * math.pi * 6.3 * t) + 0.15 * math.sin(2 * math.pi * 9.1 * t + 0.8);
    for (final b in beats) {
      final d = t - b.time;
      if (d < -0.45 || d > 0.75) continue;
      a += beatVoltage(d, b.morph, hasP: b.hasP, hasQrs: b.hasQrs);
    }
    return a;
  }

  /// Drawing in the 900-wide strip: 1800 points; y in drawing units.
  PlottedStrip plot() {
    final mm = kStripW / (seconds * 25);
    final xs = List<double>.filled(1801, 0), ys = List<double>.filled(1801, 0);
    for (var i = 0; i <= 1800; i++) {
      final t = i / 1800 * seconds;
      xs[i] = i / 1800 * kStripW;
      ys[i] = (baseMm - voltageAt(t)).clamp(0.6, heightMm - 0.6) * mm;
    }
    return PlottedStrip(xs, ys, beats.where((b) => b.hasQrs).map((b) => b.time).toList(), seconds);
  }

  double get mmUnit => kStripW / (seconds * 25);
  double get drawHeight => heightMm * mmUnit;
}
