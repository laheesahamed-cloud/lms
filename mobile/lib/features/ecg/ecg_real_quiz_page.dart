import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../theme/tokens.dart';
import '../../widgets/glass_card.dart';
import '../../widgets/page_header.dart';
import 'ecg_back.dart';
import 'ecg_home_parts.dart' show EcgSolidButton;
import 'ecg_practice_page.dart' show EcgPoolErrorView;
import 'ecg_repository.dart';
import 'learn/ecg_learn_repository.dart';
import 'learn/ecg_learn_ui.dart' show LearnHaptics;
import 'learn/lessons/lesson_blocks.dart' show PatternLead;
import 'learn/lessons/lesson_kit.dart' show J;
import 'learn/lessons/real_ecg.dart';

/// Quick Quiz (docs/ecg/ECG_LEARN_PLAN.md "Practice + Quiz"): 10 ECGs from all
/// topics — the real ECGs plus the illustrated strips from ECG Learn
/// (home.quizStrips) — each with "What does this ECG show?" and 4 diagnosis
/// choices. Wrong choices come from similar topics and never include an
/// answer that could also be right (home.quizConflicts). No blue leads.
/// Built on the phone from the practice pool + the Learn bundle: no quiz request.

class _Item {
  final String dx;
  final String topic;
  final EcgCard? card; // real ECG
  final Map<String, dynamic>? strip; // illustrated strip {lead, pattern, ...}
  const _Item({required this.dx, required this.topic, this.card, this.strip});
}

class _Question {
  final _Item item;
  final List<String> options;
  String? picked;
  _Question(this.item, this.options);
  bool get answered => picked != null;
  bool get right => picked == item.dx;
}

const _kQuestions = 10;

/// "Normal sinus rhythm" / "Normal ECG" are only safe wrong choices when the
/// answer is a rhythm that is not sinus at all. On an ECG that is sinus rhythm
/// plus a finding (first-degree AV block, LVH, bundle branch block, ectopics,
/// an old MI ...) "Normal sinus rhythm" describes the rhythm correctly, so it
/// could also be right and is never offered there.
const _kNormalChoices = {'Normal sinus rhythm', 'Normal ECG'};
const _kNonSinusRhythms = {
  'Atrial fibrillation',
  'AF with pre-excitation',
  'Atrial flutter',
  'Atrial tachycardia',
  'Supraventricular tachycardia',
  'AVNRT',
  'AVRT',
  'Junctional rhythm',
  'Ventricular tachycardia',
  'Ventricular flutter',
  'Ventricular fibrillation',
  'Accelerated idioventricular rhythm',
  'Ventricular escape rhythm',
  'Complete heart block',
  'High-grade AV block',
  'Severe hyperkalaemia (sine wave)',
  'Asystole',
};

bool _normalChoiceAllowed(String choice, String answer) =>
    !_kNormalChoices.contains(choice) || _kNonSinusRhythms.contains(answer);

/// Builds one round. Pure function so it can be tested.
List<_Question> _buildRound(List<_Item> pool, List<List<String>> conflicts, Random rng) {
  final mates = <String, Set<String>>{};
  for (final g in conflicts) {
    for (final a in g) {
      (mates[a] ??= <String>{}).addAll(g);
    }
  }
  final shuffled = [...pool]..shuffle(rng);
  final picked = <_Item>[];
  final seen = <String>{};
  for (final it in shuffled) {
    if (picked.length == _kQuestions) break;
    if (seen.add(it.dx)) picked.add(it);
  }
  final allDx = {for (final it in pool) it.dx};
  final topicOf = <String, Set<String>>{};
  for (final it in pool) {
    (topicOf[it.dx] ??= <String>{}).add(it.topic);
  }
  return [
    for (final it in picked)
      () {
        final banned = {it.dx, ...?mates[it.dx]};
        final candidates = allDx.where((d) => !banned.contains(d) && _normalChoiceAllowed(d, it.dx)).toList()..shuffle(rng);
        // Similar topic first, then the rest.
        candidates.sort((a, b) {
          final sa = topicOf[a]!.contains(it.topic) ? 0 : 1;
          final sb = topicOf[b]!.contains(it.topic) ? 0 : 1;
          return sa - sb;
        });
        final wrong = <String>[];
        for (final d in candidates) {
          if (wrong.length == 3) break;
          // Two wrong choices that mean the same thing would give the answer away.
          if (wrong.any((w) => mates[w]?.contains(d) ?? false)) continue;
          wrong.add(d);
        }
        return _Question(it, [it.dx, ...wrong]..shuffle(rng));
      }(),
  ];
}

class EcgRealQuizPage extends ConsumerStatefulWidget {
  const EcgRealQuizPage({super.key});
  @override
  ConsumerState<EcgRealQuizPage> createState() => _EcgRealQuizPageState();
}

class _EcgRealQuizPageState extends ConsumerState<EcgRealQuizPage> {
  List<_Question>? _round;
  int _i = 0;
  bool _done = false;

  void _start(List<EcgCard> cards, EcgLearnBundle? learn) {
    final pool = <_Item>[
      for (final k in cards) _Item(dx: k.dx, topic: k.topic, card: k),
      if (learn != null)
        for (final s in (learn.home['quizStrips'] as List? ?? const []))
          if (s is Map) _Item(dx: '${s['dx']}', topic: '${s['topic']}', strip: Map<String, dynamic>.from(s)),
    ];
    final conflicts = [
      for (final g in (learn?.home['quizConflicts'] as List? ?? const []))
        if (g is List) g.map((e) => '$e').toList(),
    ];
    _round = _buildRound(pool, conflicts, Random());
    _i = 0;
    _done = false;
  }

  @override
  Widget build(BuildContext context) {
    final pool = ref.watch(ecgPracticePoolProvider);
    final learn = ref.watch(ecgLearnProvider);
    final pad = ecgSidePad(context, maxWidth: 1000);
    Widget page(List<Widget> children, {String? trailing, String title = 'Quick Quiz'}) => SafeArea(
          bottom: false,
          child: ListView(
            padding: EdgeInsets.fromLTRB(pad, 14, pad, 32 + MediaQuery.paddingOf(context).bottom),
            children: [
              PageHeader(
                title: title,
                onBack: () => ecgBack(context),
                actions: [if (trailing != null) Text(trailing, style: TextStyle(fontSize: 14, color: context.c.inkMuted))],
              ),
              ...children,
            ],
          ),
        );

    // After "Try again" / a plan change the old error stays in the value while
    // it reloads: show the spinner, not the error, until the answer is back.
    if (pool.hasError && !pool.isLoading) {
      return page([
        EcgPoolErrorView(
          error: pool.error!,
          what: 'Quick Quiz',
          lockReason: 'Quick Quiz comes with an active plan.',
          onRetry: () => ref.invalidate(ecgPracticePoolProvider),
        ),
      ]);
    }
    if (!pool.hasValue || pool.hasError || (!learn.hasValue && !learn.hasError)) {
      return page([const Padding(padding: EdgeInsets.all(40), child: Center(child: CircularProgressIndicator()))]);
    }
    if (_round == null) _start(pool.value!, learn.asData?.value);
    final round = _round!;
    if (round.isEmpty) return page([const _Note('No quiz ECGs yet.')]);
    if (_done) {
      return page([_Results(round: round, onAgain: () => setState(() => _start(pool.value!, learn.asData?.value)))], title: 'Results');
    }

    final q = round[_i];
    final c = context.c;
    final next = _i + 1 < round.length ? round[_i + 1].item.card?.realEcgUrl : null;
    return page(trailing: '${_i + 1} / ${round.length}', [
      // Design C: thin progress bar, the question, the ECG, the choices.
      Padding(
        padding: const EdgeInsets.fromLTRB(2, 4, 2, 14),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(2),
          child: LinearProgressIndicator(
            value: (_i + (q.answered ? 1 : 0)) / round.length,
            minHeight: 4,
            backgroundColor: c.line,
            color: c.primary,
          ),
        ),
      ),
      GlassCard(
        padding: const EdgeInsets.symmetric(vertical: AppSpace.x4),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(AppSpace.x4, 0, AppSpace.x4, AppSpace.x3),
            child: Row(children: [
              Expanded(
                child: Text('What does this ECG show?',
                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, letterSpacing: -0.3, color: c.inkStrong)),
              ),
              if (q.item.strip != null)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(color: c.primary.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(7)),
                  child: Text('Illustration', style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: c.primary)),
                ),
            ]),
          ),
          if (q.item.card != null)
            LessonMedia(
              key: ValueKey('quiz-${q.item.card!.id}'),
              urls: {'${q.item.card!.realEcg!['slot']}': q.item.card!.realEcgUrl},
              child: RealEcg(
                J({...q.item.card!.realEcg!, if (q.item.card!.sourceCredit.isNotEmpty) 'source': q.item.card!.sourceCredit}),
                nextUrl: next,
                flush: true,
                inset: AppSpace.x4,
                highlight: false,
              ),
            )
          else
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppSpace.x4),
              child: PatternLead(J({'lead': q.item.strip!['lead'], 'pattern': q.item.strip!['pattern']}),
                  key: ValueKey('strip-${q.item.strip!['id']}')),
            ),
        ]),
      ),
      const SizedBox(height: AppSpace.x4),
      for (final o in q.options)
        Padding(
          padding: const EdgeInsets.only(bottom: AppSpace.x2),
          child: _Choice(
            text: o,
            state: !q.answered
                ? _ChoiceState.idle
                : o == q.item.dx
                    ? _ChoiceState.right
                    : o == q.picked
                        ? _ChoiceState.wrong
                        : _ChoiceState.dim,
            onTap: q.answered
                ? null
                : () {
                    setState(() => q.picked = o);
                    o == q.item.dx ? LearnHaptics.done() : LearnHaptics.grab();
                  },
          ),
        ),
      if (q.answered) ...[
        const SizedBox(height: AppSpace.x2),
        EcgSolidButton(
          _i + 1 < round.length ? 'Next question' : 'See results',
          onTap: () {
            LearnHaptics.tap();
            setState(() => _i + 1 < round.length ? _i++ : _done = true);
          },
        ),
      ],
    ]);
  }
}

enum _ChoiceState { idle, right, wrong, dim }

class _Choice extends StatelessWidget {
  final String text;
  final _ChoiceState state;
  final VoidCallback? onTap;
  const _Choice({required this.text, required this.state, this.onTap});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    const green = Color(0xFF34C759), red = Color(0xFFFF3B30);
    final (bg, border, fg, icon) = switch (state) {
      _ChoiceState.right => (green.withValues(alpha: 0.14), green, c.inkStrong, Icons.check_circle_rounded),
      _ChoiceState.wrong => (red.withValues(alpha: 0.12), red, c.inkStrong, Icons.cancel_rounded),
      _ChoiceState.dim => (c.card, c.line, c.inkMuted, null),
      _ChoiceState.idle => (c.card, c.line, c.inkStrong, null),
    };
    return Semantics(
      button: onTap != null,
      label: text,
      child: Material(
        color: bg,
        borderRadius: BorderRadius.circular(14),
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: onTap,
          child: Container(
            constraints: const BoxConstraints(minHeight: 52),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: border)),
            child: Row(children: [
              Expanded(child: Text(text, style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w600, color: fg))),
              if (icon != null) Icon(icon, size: 22, color: border),
            ]),
          ),
        ),
      ),
    );
  }
}

class _Results extends StatelessWidget {
  final List<_Question> round;
  final VoidCallback onAgain;
  const _Results({required this.round, required this.onAgain});

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final right = round.where((q) => q.right).length;
    final missed = round.where((q) => !q.right).toList();
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const SizedBox(height: AppSpace.x3),
      GlassCard(
        padding: const EdgeInsets.symmetric(vertical: 26, horizontal: 16),
        child: Column(children: [
          Text.rich(
            TextSpan(children: [
              TextSpan(text: '$right', style: TextStyle(fontSize: 52, fontWeight: FontWeight.w800, letterSpacing: -2, color: c.inkStrong)),
              TextSpan(text: '/${round.length}', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: c.inkMuted)),
            ]),
          ),
          const SizedBox(height: 4),
          Text(right == round.length ? 'All correct' : '${missed.length} to review',
              style: TextStyle(fontSize: 14.5, color: c.inkSoft)),
        ]),
      ),
      if (missed.isNotEmpty) ...[
        Padding(
          padding: const EdgeInsets.fromLTRB(6, 22, 6, 8),
          child: Text('MISSED', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 0.4, color: c.inkMuted)),
        ),
        GlassCard(
          padding: EdgeInsets.zero,
          child: Column(children: [
            for (final (i, q) in missed.indexed) ...[
              if (i > 0) Divider(height: 0.5, thickness: 0.5, indent: 16, color: c.line),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(q.item.dx, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: c.inkStrong)),
                  const SizedBox(height: 2),
                  Text('You chose: ${q.picked}', style: TextStyle(fontSize: 13, color: c.inkSoft)),
                ]),
              ),
            ],
          ]),
        ),
      ],
      const SizedBox(height: AppSpace.x5),
      EcgSolidButton('New quiz', onTap: onAgain),
    ]);
  }
}

class _Note extends StatelessWidget {
  final String text;
  const _Note(this.text);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(32),
      child: Text(text, textAlign: TextAlign.center, style: TextStyle(fontSize: 15, color: context.c.inkSoft)),
    );
  }
}
