import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../theme/tokens.dart';
import '../../widgets/app_button.dart';
import '../../widgets/glass_card.dart';
import 'ecg_repository.dart';
import 'learn/ecg_learn_ui.dart' show LearnColors, LearnHaptics;
import 'learn/lessons/real_ecg.dart';

/// ECG home, design C (tools/mockups/ecg-section.html, chosen 2026-12-01):
/// a real "ECG of the day" on top, four quiet tiles, recently viewed topics.

/// The pool card for today: the same for everyone on a given day, a new one
/// each day. Null while the pool loads (or without a plan).
EcgCard? ecgOfTheDay(List<EcgCard> pool, DateTime now) {
  if (pool.isEmpty) return null;
  final day = DateTime.utc(now.year, now.month, now.day).millisecondsSinceEpoch ~/ 86400000;
  return pool[(day * 7919) % pool.length]; // prime stride: neighbours aren't consecutive days
}

class EcgOfTheDayCard extends StatelessWidget {
  final EcgCard? card; // null = still loading (same height, no jump)

  /// Set when today's ECG can't be had (no plan, offline, a server without
  /// the practice list): the same card then opens a random topic instead.
  /// While loading (card and fallback both null) the words are grey bars, so
  /// the card never shows one message and then switches to another.
  final VoidCallback? onFallback;
  final bool fallbackBusy;
  const EcgOfTheDayCard({super.key, required this.card, this.onFallback, this.fallbackBusy = false});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final k = card;
    return GlassCard(
      padding: EdgeInsets.zero,
      onTap: k == null
          ? onFallback
          : () {
              LearnHaptics.tap();
              context.push('/app/ecg/practice/0?start=${k.id}');
            },
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        ClipRRect(
          borderRadius: const BorderRadius.vertical(top: Radius.circular(AppRadius.card)),
          child: SizedBox(
            height: MediaQuery.sizeOf(context).width >= 700 ? 150 : 92, // iPad: a real strip, not a sliver
            child: k == null ? const _Paper() : EcgStripThumb(card: k),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 12, 14),
          child: Row(children: [
            Expanded(
              child: k == null && onFallback == null
                  // Loading: placeholders the size of the two lines below.
                  ? Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      _Bar(width: 90, height: 12, color: c.surface2),
                      const SizedBox(height: 8),
                      _Bar(width: 150, height: 17, color: c.surface2),
                    ])
                  : Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(k == null ? 'Random ECG' : 'ECG of the day', style: TextStyle(fontSize: 12.5, color: c.inkSoft)),
                      const SizedBox(height: 2),
                      Text(k == null ? 'Open one from the library' : 'Can you read it?',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, letterSpacing: -0.3, color: c.inkStrong)),
                    ]),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 9),
              decoration: BoxDecoration(color: c.primary, borderRadius: BorderRadius.circular(999)),
              child: fallbackBusy
                  ? const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                  : Text(k == null && onFallback != null ? 'Open' : 'Read',
                      style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: Colors.white)),
            ),
          ]),
        ),
      ]),
    );
  }
}

/// Lead II, first 4 seconds of a real ECG on paper, fitted to the box. A
/// teaser, not a reading view (the practice screen has the full viewer).
class EcgStripThumb extends StatefulWidget {
  final EcgCard card;
  const EcgStripThumb({super.key, required this.card});
  @override
  State<EcgStripThumb> createState() => _EcgStripThumbState();
}

class _EcgStripThumbState extends State<EcgStripThumb> {
  late Future<RealEcgData?> _f = RealEcgSource.load('${widget.card.realEcg?['slot']}', widget.card.realEcgUrl);

  @override
  void didUpdateWidget(EcgStripThumb old) {
    super.didUpdateWidget(old);
    if (old.card.id != widget.card.id) {
      _f = RealEcgSource.load('${widget.card.realEcg?['slot']}', widget.card.realEcgUrl);
    }
  }

  @override
  Widget build(BuildContext context) {
    final lc = LearnColors.of(context);
    return FutureBuilder<RealEcgData?>(
      future: _f,
      builder: (context, snap) => Semantics(
        label: 'ECG of the day',
        image: true,
        child: CustomPaint(painter: _ThumbPainter(data: snap.data, colors: lc), child: const SizedBox.expand()),
      ),
    );
  }
}

class _Bar extends StatelessWidget {
  final double width, height;
  final Color color;
  const _Bar({required this.width, required this.height, required this.color});
  @override
  Widget build(BuildContext context) => Container(
        width: width,
        height: height,
        decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(6)),
      );
}

class _Paper extends StatelessWidget {
  const _Paper();
  @override
  Widget build(BuildContext context) =>
      CustomPaint(painter: _ThumbPainter(data: null, colors: LearnColors.of(context)), child: const SizedBox.expand());
}

class _ThumbPainter extends CustomPainter {
  final RealEcgData? data;
  final LearnColors colors;
  _ThumbPainter({required this.data, required this.colors});

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = colors.paper);
    const mm = 5.0; // drawn box size, not true scale
    final small = Paint()..color = colors.gridSmall..strokeWidth = 0.6;
    final big = Paint()..color = colors.gridBig..strokeWidth = 0.9;
    var i = 0;
    for (double x = 0; x <= size.width; x += mm, i++) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), i % 5 == 0 ? big : small);
    }
    i = 0;
    for (double y = 0; y <= size.height; y += mm, i++) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), i % 5 == 0 ? big : small);
    }
    final d = data;
    if (d == null) return;
    final ys = d.leads[1];
    final n = (d.fs * 4).clamp(1, ys.length).toInt();
    var lo = double.infinity, hi = -double.infinity;
    for (var k = 0; k < n; k++) {
      lo = ys[k] < lo ? ys[k] : lo;
      hi = ys[k] > hi ? ys[k] : hi;
    }
    final span = (hi - lo).abs() < 0.2 ? 0.2 : hi - lo;
    final h = size.height * 0.78, top = (size.height - h) / 2;
    final path = Path();
    for (var k = 0; k < n; k++) {
      final x = k / (n - 1) * size.width;
      final y = top + (hi - ys[k]) / span * h;
      k == 0 ? path.moveTo(x, y) : path.lineTo(x, y);
    }
    canvas.drawPath(path, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4
      ..strokeJoin = StrokeJoin.round
      ..color = colors.trace);
  }

  @override
  bool shouldRepaint(_ThumbPainter old) => old.data != data || old.colors != colors;
}

/// One of the four tools: quiet white card, small tinted icon, title, count.
class EcgQuietTile extends StatelessWidget {
  final IconData icon;
  final Color tint;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
  const EcgQuietTile({super.key, required this.icon, required this.tint, required this.title, required this.subtitle, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return GlassCard(
      onTap: () {
        LearnHaptics.tap();
        onTap();
      },
      padding: const EdgeInsets.all(14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Container(
          width: 34,
          height: 34,
          decoration: BoxDecoration(color: tint.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(10)),
          child: Icon(icon, size: 19, color: tint),
        ),
        const SizedBox(height: 12),
        Text(title, style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700, letterSpacing: -0.2, color: c.inkStrong)),
        const SizedBox(height: 2),
        Text(subtitle, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12.5, color: c.inkSoft)),
      ]),
    );
  }
}

// ── Recently viewed Library topics (this phone only) ──────────────────────

class EcgRecentTopics extends Notifier<List<int>> {
  static const _key = 'ecg_recent_topics_v1';

  @override
  List<int> build() {
    SharedPreferences.getInstance().then((p) {
      final v = (p.getStringList(_key) ?? const []).map(int.tryParse).whereType<int>().toList();
      if (v.isNotEmpty) state = v;
    }).catchError((_) {}); // no saved list: start empty
    return const [];
  }

  Future<void> opened(int topicId) async {
    if (state.isNotEmpty && state.first == topicId) return;
    state = [topicId, ...state.where((t) => t != topicId)].take(3).toList();
    (await SharedPreferences.getInstance()).setStringList(_key, state.map((e) => '$e').toList());
  }
}

final ecgRecentTopicsProvider = NotifierProvider<EcgRecentTopics, List<int>>(EcgRecentTopics.new);

/// "Recently viewed" — grouped rows of the last topics opened (hidden until one is).
class EcgRecentList extends ConsumerWidget {
  const EcgRecentList({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.c;
    final ids = ref.watch(ecgRecentTopicsProvider);
    final topics = ref.watch(ecgTopicsProvider).asData?.value ?? const <EcgTopic>[];
    final rows = [for (final id in ids) ...topics.where((t) => t.id == id)];
    if (rows.isEmpty) return const SizedBox.shrink();
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(6, 22, 6, 8),
        child: Text('RECENTLY VIEWED',
            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.4, color: c.inkMuted)),
      ),
      GlassCard(
        padding: EdgeInsets.zero,
        child: Column(children: [
          for (final (i, t) in rows.indexed) ...[
            if (i > 0) Divider(height: 0.5, thickness: 0.5, indent: 16, color: c.line),
            InkWell(
              onTap: () => context.push('/app/ecg/topic/${t.id}'),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                child: Row(children: [
                  Expanded(child: Text(t.title, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: c.inkStrong))),
                  Text('${t.cardCount} ECG${t.cardCount == 1 ? '' : 's'}', style: TextStyle(fontSize: 13, color: c.inkMuted)),
                  const SizedBox(width: 4),
                  Icon(Icons.chevron_right_rounded, size: 20, color: c.inkMuted),
                ]),
              ),
            ),
          ],
        ]),
      ),
    ]);
  }
}

/// Buttons for the ECG screens: the app's own AppButton (brand blue primary,
/// ghost for the quiet one) so they match every other screen.
class EcgSolidButton extends StatelessWidget {
  final String label;
  final VoidCallback? onTap;
  const EcgSolidButton(this.label, {super.key, this.onTap});

  @override
  Widget build(BuildContext context) => AppButton(label, expand: true, onPressed: onTap);
}

class EcgQuietButton extends StatelessWidget {
  final String label;
  final VoidCallback? onTap;
  const EcgQuietButton(this.label, {super.key, this.onTap});

  @override
  Widget build(BuildContext context) => AppButton(label, expand: true, kind: AppButtonKind.ghost, onPressed: onTap);
}
