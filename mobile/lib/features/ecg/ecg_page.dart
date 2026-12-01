import 'dart:math' show Random;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_staggered_animations/flutter_staggered_animations.dart';
import 'package:go_router/go_router.dart';

import '../../theme/tokens.dart';
import '../../widgets/glass_card.dart';
import 'ecg_back.dart';
import 'ecg_home_parts.dart';
import 'ecg_repository.dart';
import '../../widgets/page_header.dart';
import '../../widgets/shell_insets.dart';

/// Which of the two learning tiles a topic belongs to.
///
/// Split on the TITLE, not the category field: the admin types that field free
/// hand and the app has never read it, so the titles are the only thing we can
/// rely on today. A topic whose title starts with "basic" — in any case — is a
/// basics topic; everything else is a rhythm.
enum EcgGroup { basics, rhythms, all }

extension EcgGroupX on EcgGroup {
  String get title => switch (this) {
    EcgGroup.basics => 'Basics of ECG',
    EcgGroup.rhythms => 'Rhythm Library',
    EcgGroup.all => 'ECG Library',
  };

  static EcgGroup fromSlug(String? slug) => switch (slug) {
    'basics' => EcgGroup.basics,
    'all' => EcgGroup.all,
    _ => EcgGroup.rhythms,
  };

  bool matches(EcgTopic t) {
    if (this == EcgGroup.all) return true;
    final isBasics = t.title.trimLeft().toLowerCase().startsWith('basic');
    return this == EcgGroup.basics ? isBasics : !isBasics;
  }
}

/// ECG landing — four ways in, over a card that opens something at random.
class EcgPage extends ConsumerStatefulWidget {
  const EcgPage({super.key});
  @override
  ConsumerState<EcgPage> createState() => _EcgPageState();
}

class _EcgPageState extends ConsumerState<EcgPage> {
  /// True while a tap on the card is waiting for the topic list.
  bool _opening = false;

  /// The card used to show a topic it had picked from the list, which meant it
  /// could not be drawn until that list arrived — so the page opened with a gap
  /// where the card belonged and then shifted when the data landed. It says the
  /// same thing every time now, and the topic is chosen when you tap it.
  Future<void> _openRandomTopic() async {
    if (_opening) return;
    setState(() => _opening = true);
    try {
      final topics = await ref.read(ecgTopicsProvider.future);
      if (!mounted) return;
      if (topics.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('No ECG topics yet.')),
        );
        return;
      }
      final pick = topics[Random().nextInt(topics.length)];
      if (mounted) context.push('/app/ecg/topic/${pick.id}');
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Couldn't load ECG topics.")),
        );
      }
    } finally {
      if (mounted) setState(() => _opening = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    // Nothing on this page waits on a request any more: it is four fixed ways
    // in, so it draws complete the moment it opens.
    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: () async => ref.refresh(ecgTopicsProvider.future),
        child: ListView(
          padding: EdgeInsets.fromLTRB(ecgSidePad(context), 14, ecgSidePad(context), 28 + shellNavInset(context)),
          children: [
            const PageHeader(title: 'ECG'),
            const SizedBox(height: 12),
            ...[
              // Design C (tools/mockups/ecg-section.html): a real ECG of the
              // day, four quiet tiles, recently viewed. Without the practice
              // pool (no plan / offline) the old "open a random topic" card.
              Builder(builder: (context) {
                final pool = ref.watch(ecgPracticePoolProvider);
                // Only a settled failure swaps in the old card; while it reloads
                // (plan change, retry) keep the new card so the two never flip.
                // Same card either way, so nothing flips: today's ECG when the
                // practice list loads, otherwise it opens a random topic.
                final failed = pool.hasError && !pool.isLoading;
                final cards = pool.hasValue && !pool.hasError ? pool.value! : const <EcgCard>[];
                final empty = pool.hasValue && !pool.hasError && cards.isEmpty;
                return EcgOfTheDayCard(
                  card: cards.isEmpty ? null : ecgOfTheDay(cards, DateTime.now()),
                  onFallback: failed || empty ? _openRandomTopic : null,
                  fallbackBusy: _opening,
                );
              }),
              const SizedBox(height: AppSpace.x3),
              Builder(builder: (context) {
                final n = ref.watch(ecgPracticePoolProvider).asData?.value.length;
                return _HubGrid(tiles: [
                  EcgQuietTile(
                    icon: Icons.touch_app_outlined,
                    tint: const Color(0xFF0A84FF),
                    title: 'Lessons',
                    subtitle: '19 interactive',
                    onTap: () => context.push('/app/ecg/learn'),
                  ),
                  EcgQuietTile(
                    icon: Icons.menu_book_outlined,
                    tint: const Color(0xFFE5354F),
                    title: 'Library',
                    subtitle: n == null ? 'Real ECGs by topic' : '$n real ECGs',
                    onTap: () => context.push('/app/ecg/topics/all'),
                  ),
                  EcgQuietTile(
                    icon: Icons.visibility_outlined,
                    tint: const Color(0xFF28A745),
                    title: 'Practice',
                    subtitle: 'Read, then reveal',
                    onTap: () => context.push('/app/ecg/practice'),
                  ),
                  EcgQuietTile(
                    icon: Icons.quiz_outlined,
                    tint: const Color(0xFF9B51E0),
                    title: 'Quiz',
                    subtitle: '10 questions',
                    onTap: () => context.push('/app/ecg/quiz'),
                  ),
                ]);
              }),
              const EcgRecentList(),
            ],
          ],
        ),
      ),
    );
  }
}

/// Tiles two per row, equal heights (same layout as the Study and OSCE hubs).
class _HubGrid extends StatelessWidget {
  final List<Widget> tiles;
  const _HubGrid({required this.tiles});

  @override
  Widget build(BuildContext context) {
    // iPad (portrait or landscape): all four in one row.
    if (MediaQuery.sizeOf(context).width >= 700) {
      return IntrinsicHeight(
        child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          for (final (i, t) in tiles.indexed) ...[
            if (i > 0) const SizedBox(width: AppSpace.x3),
            Expanded(child: t),
          ],
        ]),
      );
    }
    return Column(children: [
      for (var i = 0; i < tiles.length; i += 2) ...[
        if (i > 0) const SizedBox(height: AppSpace.x3),
        IntrinsicHeight(
          child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Expanded(child: tiles[i]),
            const SizedBox(width: AppSpace.x3),
            Expanded(child: i + 1 < tiles.length ? tiles[i + 1] : const SizedBox.shrink()),
          ]),
        ),
      ],
    ]);
  }
}

/// The topic list, filtered to one of the two groups. Same tiles the page used
/// to show in one long run.
class EcgTopicsPage extends ConsumerWidget {
  final EcgGroup group;
  const EcgTopicsPage({super.key, required this.group});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.c;
    final topicsAsync = ref.watch(ecgTopicsProvider);

    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: () async => ref.refresh(ecgTopicsProvider.future),
        child: ListView(
          padding: EdgeInsets.fromLTRB(ecgSidePad(context), 14, ecgSidePad(context), 28 + shellNavInset(context)),
          children: [
            PageHeader(title: group.title, onBack: () => ecgBack(context)),
            const SizedBox(height: 10),
            topicsAsync.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => _ErrorBox(
                c: c,
                onRetry: () => ref.refresh(ecgTopicsProvider),
              ),
              data: (all) {
                final topics = all.where(group.matches).toList();
                if (topics.isEmpty) {
                  return _EmptyBox(
                    c: c,
                    text: group == EcgGroup.basics
                        ? 'No basics topics yet. A topic goes here when its title starts with "Basics".'
                        : 'No ECG topics yet. Check back soon.',
                  );
                }
                // Two columns on an iPad (or a landscape phone), one on a phone.
                final cols = MediaQuery.sizeOf(context).width >= 700 ? 2 : 1;
                Widget tile(int i) => _TopicTile(
                      index: i,
                      topic: topics[i],
                      c: c,
                      onTap: () => context.push('/app/ecg/topic/${topics[i].id}'),
                    );
                return AnimationLimiter(
                  child: Column(
                    children: AnimationConfiguration.toStaggeredList(
                      duration: const Duration(milliseconds: 375),
                      childAnimationBuilder: (w) => SlideAnimation(
                        verticalOffset: 22,
                        child: FadeInAnimation(child: w),
                      ),
                      children: [
                        for (var i = 0; i < topics.length; i += cols)
                          Padding(
                            padding: const EdgeInsets.only(bottom: AppSpace.x3),
                            child: cols == 1
                                ? tile(i)
                                : IntrinsicHeight(
                                    child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                                      Expanded(child: tile(i)),
                                      const SizedBox(width: AppSpace.x3),
                                      Expanded(child: i + 1 < topics.length ? tile(i + 1) : const SizedBox()),
                                    ]),
                                  ),
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _TopicTile extends StatelessWidget {
  final int index;
  final EcgTopic topic;
  final AppColors c;
  final VoidCallback onTap;
  const _TopicTile({
    required this.index,
    required this.topic,
    required this.c,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final num = (index + 1).toString().padLeft(2, '0');
    return GlassCard(
      onTap: onTap,
      padding: const EdgeInsets.all(AppSpace.x4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          SizedBox(
            width: 38,
            child: Text(
              num,
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.5,
                color: c.primary,
              ),
            ),
          ),
          const SizedBox(width: AppSpace.x3),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  topic.title,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.2,
                    color: c.inkStrong,
                  ),
                ),
                if (topic.description.isNotEmpty) ...[
                  const SizedBox(height: 3),
                  Text(
                    topic.description,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 13,
                      height: 1.35,
                      color: c.inkSoft,
                    ),
                  ),
                ],
                const SizedBox(height: 6),
                Text(
                  '${topic.cardCount} ECG${topic.cardCount == 1 ? '' : 's'}',
                  style: TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.3,
                    color: c.primary,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: AppSpace.x2),
          Icon(Icons.chevron_right_rounded, size: 22, color: c.inkMuted),
        ],
      ),
    );
  }
}

// ── States ────────────────────────────────────────────────────────────────────

class _EmptyBox extends StatelessWidget {
  final AppColors c;
  final String text;
  const _EmptyBox({required this.c, required this.text});
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 48),
      child: Center(
        child: Text(
          text,
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 14, color: c.inkSoft),
        ),
      ),
    );
  }
}

class _ErrorBox extends StatelessWidget {
  final AppColors c;
  final VoidCallback onRetry;
  const _ErrorBox({required this.c, required this.onRetry});
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 40),
      child: Column(
        children: [
          Icon(Icons.cloud_off_rounded, size: 32, color: c.inkMuted),
          const SizedBox(height: 12),
          Text(
            "Couldn't load ECG topics",
            style: TextStyle(fontSize: 14, color: c.inkSoft),
          ),
          const SizedBox(height: 14),
          OutlinedButton(onPressed: onRetry, child: const Text('Retry')),
        ],
      ),
    );
  }
}
