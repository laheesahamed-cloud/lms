import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../theme/tokens.dart';
import '../../widgets/app_button.dart';
import '../../widgets/glass_card.dart';
import '../../widgets/locked_view.dart';
import '../../widgets/page_header.dart';
import 'ecg_back.dart';
import 'ecg_explanation.dart';
import 'ecg_home_parts.dart' show EcgSolidButton, EcgQuietButton;
import 'ecg_repository.dart';
import 'learn/ecg_learn_ui.dart' show LearnHaptics;
import 'learn/lessons/lesson_kit.dart' show J;
import 'learn/lessons/real_ecg.dart';

/// Practice Cases (docs/ecg/ECG_LEARN_PLAN.md "Practice + Quiz"): choose a
/// topic or All, then read real ECGs one at a time — plain black, no title —
/// and tap "Show answer" for the diagnosis, the blue key leads and the points.
/// Nothing is scored. Uses the practice pool (one request per content version).
class EcgPracticeTopicsPage extends ConsumerWidget {
  const EcgPracticeTopicsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.c;
    final pool = ref.watch(ecgPracticePoolProvider);
    return SafeArea(
      bottom: false,
      child: ListView(
        padding: EdgeInsets.fromLTRB(ecgSidePad(context, maxWidth: 820), 14, ecgSidePad(context, maxWidth: 820),
            32 + MediaQuery.paddingOf(context).bottom),
        children: [
          PageHeader(title: 'Practice Cases', onBack: () => ecgBack(context)),
          Padding(
            padding: const EdgeInsets.fromLTRB(48, 0, 4, 14),
            child: Text('Read each ECG first, then reveal the answer.',
                style: TextStyle(fontSize: 14, height: 1.4, color: c.inkSoft)),
          ),
          // Reloading after "Try again" / a plan change: a spinner, not the old error.
          if (pool.isLoading && pool.hasError)
            const Padding(padding: EdgeInsets.all(40), child: Center(child: CircularProgressIndicator()))
          else ...pool.when(
            loading: () => [const Padding(padding: EdgeInsets.all(40), child: Center(child: CircularProgressIndicator()))],
            error: (e, _) => [EcgPoolErrorView(error: e, what: 'Practice Cases', lockReason: 'Practice Cases come with an active plan.', onRetry: () => ref.invalidate(ecgPracticePoolProvider))],
            data: (cards) {
              if (cards.isEmpty) return [const _Message(text: 'No practice ECGs yet.')];
              // Topics in Library order, each with its ECG count.
              final order = <int>[];
              final names = <int, String>{};
              final counts = <int, int>{};
              for (final k in cards) {
                if (!counts.containsKey(k.topicId)) order.add(k.topicId);
                names[k.topicId] = k.topic;
                counts[k.topicId] = (counts[k.topicId] ?? 0) + 1;
              }
              return [
                _TopicRow(
                  title: 'All topics',
                  count: cards.length,
                  icon: Icons.shuffle_rounded,
                  highlight: true,
                  onTap: () => context.push('/app/ecg/practice/0'),
                ),
                for (final id in order) ...[
                  const SizedBox(height: AppSpace.x3),
                  _TopicRow(
                    title: names[id]!,
                    count: counts[id]!,
                    icon: Icons.monitor_heart_outlined,
                    onTap: () => context.push('/app/ecg/practice/$id'),
                  ),
                ],
              ];
            },
          ),
        ],
      ),
    );
  }
}

class _TopicRow extends StatelessWidget {
  final String title;
  final int count;
  final IconData icon;
  final bool highlight;
  final VoidCallback onTap;
  const _TopicRow({required this.title, required this.count, required this.icon, required this.onTap, this.highlight = false});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return GlassCard(
      onTap: onTap,
      tint: highlight ? c.primary : null,
      padding: const EdgeInsets.all(AppSpace.x4),
      child: Row(children: [
        Container(
          width: 38,
          height: 38,
          decoration: BoxDecoration(color: c.primary.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(11)),
          child: Icon(icon, size: 20, color: c.primary),
        ),
        const SizedBox(width: AppSpace.x3),
        Expanded(
          child: Text(title, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, letterSpacing: -0.2, color: c.inkStrong)),
        ),
        Text('$count ECG${count == 1 ? '' : 's'}', style: TextStyle(fontSize: 13, color: c.inkMuted)),
        const SizedBox(width: 4),
        Icon(Icons.chevron_right_rounded, color: c.inkMuted),
      ]),
    );
  }
}

/// One practice run: the topic's ECGs (0 = all) in a shuffled order.
class EcgPracticeSessionPage extends ConsumerStatefulWidget {
  final int topicId;

  /// Card to show first (ECG of the day), then the rest shuffled.
  final int? startCardId;
  const EcgPracticeSessionPage({super.key, required this.topicId, this.startCardId});

  @override
  ConsumerState<EcgPracticeSessionPage> createState() => _EcgPracticeSessionPageState();
}

class _EcgPracticeSessionPageState extends ConsumerState<EcgPracticeSessionPage> {
  List<EcgCard>? _deck;
  int _i = 0;
  bool _revealed = false;
  final _scroll = ScrollController();

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  List<EcgCard> _deal(List<EcgCard> all) {
    final mine = widget.topicId == 0 ? [...all] : all.where((k) => k.topicId == widget.topicId).toList();
    mine.shuffle(Random());
    final first = mine.indexWhere((k) => k.id == widget.startCardId);
    if (first > 0) mine.insert(0, mine.removeAt(first));
    return mine;
  }

  void _next() {
    LearnHaptics.tap();
    setState(() {
      if (_i + 1 < (_deck?.length ?? 0)) {
        _i++;
      } else {
        _deck = _deal(_deck!); // finished: deal again
        _i = 0;
      }
      _revealed = false;
    });
    // A new ECG starts at the top, not where the last answer was read.
    if (_scroll.hasClients) _scroll.jumpTo(0);
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final pool = ref.watch(ecgPracticePoolProvider);
    return SafeArea(
      bottom: false,
      child: pool.isLoading && pool.hasError
          ? const Center(child: CircularProgressIndicator())
          : pool.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => EcgPoolErrorView(error: e, what: 'Practice Cases', lockReason: 'Practice Cases come with an active plan.', onRetry: () => ref.invalidate(ecgPracticePoolProvider)),
        data: (all) {
          final deck = _deck ??= _deal(all);
          final title = widget.topicId == 0 ? 'All topics' : (deck.isEmpty ? 'Practice' : deck.first.topic);
          if (deck.isEmpty) {
            return Column(children: [
              Padding(padding: const EdgeInsets.fromLTRB(16, 14, 16, 0), child: PageHeader(title: title, onBack: () => ecgBack(context))),
              const _Message(text: 'No ECGs in this topic yet.'),
            ]);
          }
          final k = deck[_i];
          final next = _i + 1 < deck.length ? deck[_i + 1].realEcgUrl : null;
          final pad = ecgSidePad(context, maxWidth: 1000);
          return ListView(
            key: const ValueKey('ecg-practice-list'),
            controller: _scroll,
            padding: EdgeInsets.fromLTRB(pad, 14, pad, 32 + MediaQuery.paddingOf(context).bottom),
            children: [
              PageHeader(
                title: title,
                onBack: () => ecgBack(context),
                actions: [Text('${_i + 1} / ${deck.length}', style: TextStyle(fontSize: 14, color: c.inkMuted))],
              ),
              const SizedBox(height: 8),
              // Design C: the ECG full width, nothing above it until the reveal.
              GlassCard(
                padding: const EdgeInsets.symmetric(vertical: AppSpace.x3),
                child: LessonMedia(
                  key: ValueKey('practice-${k.id}'),
                  urls: {'${k.realEcg!['slot']}': k.realEcgUrl},
                  child: RealEcg(
                    J({...k.realEcg!, if (k.sourceCredit.isNotEmpty) 'source': k.sourceCredit}),
                    nextUrl: next,
                    flush: true,
                    inset: AppSpace.x4,
                    highlight: _revealed,
                  ),
                ),
              ),
              const SizedBox(height: AppSpace.x5),
              if (!_revealed) ...[
                Text('What does this ECG show?',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800, letterSpacing: -0.4, color: c.inkStrong)),
                const SizedBox(height: 6),
                Text('Read it first, then check.', textAlign: TextAlign.center, style: TextStyle(fontSize: 14, color: c.inkSoft)),
                const SizedBox(height: AppSpace.x4),
                EcgSolidButton('Show answer', onTap: () {
                  LearnHaptics.done();
                  setState(() => _revealed = true);
                }),
                const SizedBox(height: 4),
                EcgQuietButton('Skip', onTap: _next),
              ] else ...[
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  child: Text(k.title, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, letterSpacing: -0.4, color: c.inkStrong)),
                ),
                if (k.topic.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(4, 2, 4, 0),
                    child: Text(k.topic, style: TextStyle(fontSize: 13.5, color: c.inkSoft)),
                  ),
                if (k.explanation.isNotEmpty) ...[
                  const SizedBox(height: AppSpace.x3),
                  GlassCard(padding: const EdgeInsets.all(AppSpace.x4), child: EcgExplanation(k.explanation)),
                ],
                const SizedBox(height: AppSpace.x4),
                EcgSolidButton(_i + 1 < deck.length ? 'Next ECG' : 'Start again', onTap: _next),
              ],
            ],
          );
        },
      ),
    );
  }
}

class _Message extends StatelessWidget {
  final String text;
  final VoidCallback? onRetry;
  const _Message({required this.text, this.onRetry});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Padding(
      padding: const EdgeInsets.all(32),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Text(text, textAlign: TextAlign.center, style: TextStyle(fontSize: 15, color: c.inkSoft)),
        if (onRetry != null) ...[
          const SizedBox(height: 12),
          AppButton('Try again', kind: AppButtonKind.soft, onPressed: onRetry),
        ],
      ]),
    );
  }
}

/// Pool failed: a plan lock (with the way to unlock, then reload) or a retry.
class EcgPoolErrorView extends StatelessWidget {
  final Object error;
  final String what;
  final String lockReason;
  final VoidCallback onRetry;
  const EcgPoolErrorView({super.key, required this.error, required this.what, required this.lockReason, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    if (error is EcgNeedsPlan) {
      return LockedView(reason: lockReason, title: what, onUnlocked: onRetry);
    }
    return _Message(text: "Couldn't load the ECGs.", onRetry: onRetry);
  }
}

