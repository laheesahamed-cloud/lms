import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../widgets/locked_view.dart';
import '../ecg_back.dart';
import 'ecg_learn_repository.dart';
import 'ecg_learn_ui.dart';
import 'lessons/lesson_bodies.dart';
import 'lessons/lesson_kit.dart';
import 'lessons/lesson_stepper.dart';

/// ECG Learn screens (plan Phase 5):
/// - Learn list = grouped list in chapters (R1).
/// - Lesson = short steps (R2–R4).
/// - Big screens (≥ 900 px) = list rail beside the lesson (R6).

const double _kSplitWidth = 900;

/// `/app/ecg/learn` — the list (phone) or list + first open lesson (big screens).
class EcgLearnPage extends ConsumerWidget {
  const EcgLearnPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => const _LearnScaffold(slug: null);
}

/// `/app/ecg/learn/:slug` — one lesson (phone) or list + lesson (big screens).
class EcgLessonPage extends ConsumerWidget {
  final String slug;
  const EcgLessonPage({super.key, required this.slug});

  @override
  Widget build(BuildContext context, WidgetRef ref) => _LearnScaffold(slug: slug);
}

class _LearnScaffold extends ConsumerWidget {
  final String? slug;
  const _LearnScaffold({required this.slug});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = LearnColors.of(context);
    final async = ref.watch(ecgLearnProvider);
    final done = ref.watch(ecgLearnProgressProvider);
    return Scaffold(
      backgroundColor: c.page,
      body: SafeArea(
        bottom: false,
        child: async.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (e, _) => _LearnError(error: e, onRetry: () => ref.invalidate(ecgLearnProvider)),
          data: (b) => LayoutBuilder(builder: (context, box) {
            // Rail beside the lesson only in landscape: an upright iPad gets the
            // phone layout (no side menu), owner 2026-12-01.
            final size = MediaQuery.sizeOf(context);
            final wide = box.maxWidth >= _kSplitWidth && size.width > size.height;
            if (!wide) {
              return slug == null ? _LessonList(bundle: b, done: done) : _LessonView(bundle: b, slug: slug!, done: done);
            }
            // Big screen: rail + lesson. With no lesson chosen, open the first unfinished one.
            final open = slug ??
                b.lessons.firstWhere((l) => !done.contains(l.slug), orElse: () => b.lessons.isEmpty ? _empty : b.lessons.first).slug;
            return Row(children: [
              SizedBox(
                width: 320,
                child: DecoratedBox(
                  decoration: BoxDecoration(border: Border(right: BorderSide(color: c.border))),
                  child: _LessonList(bundle: b, done: done, selected: open, rail: true),
                ),
              ),
              Expanded(child: open.isEmpty ? const SizedBox() : _LessonView(bundle: b, slug: open, done: done, rail: true)),
            ]);
          }),
        ),
      ),
    );
  }
}

const _empty = EcgLearnLesson(slug: '', position: 0, title: '', short: '', icon: '', tone: '', content: {});

/// Top bar in the app's header style (widgets/page_header.dart): a chevron,
/// then the title on the same row.
class _NavBar extends StatelessWidget {
  final String? title;
  final VoidCallback? onBack;
  const _NavBar({this.title, this.onBack});
  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return SizedBox(
      height: 48,
      child: Row(children: [
        if (onBack != null)
          IconButton(
            tooltip: 'Back',
            onPressed: onBack,
            icon: Icon(Icons.arrow_back_ios_new_rounded, size: 18, color: c.ink),
          )
        else
          const SizedBox(width: 16),
        if (title != null)
          Expanded(
            child: Text(title!, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: c.navy)),
          ),
        const SizedBox(width: 16),
      ]),
    );
  }
}

/// The grouped list (R1). In [rail] mode it highlights [selected] and replaces
/// the open lesson instead of pushing a new screen.
class _LessonList extends StatelessWidget {
  final EcgLearnBundle bundle;
  final Set<String> done;
  final String? selected;
  final bool rail;
  const _LessonList({required this.bundle, required this.done, this.selected, this.rail = false});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final b = bundle;
    final chapters = _chapters(b);
    final doneCount = b.lessons.where((l) => done.contains(l.slug)).length;
    return ListView(
      padding: EdgeInsets.fromLTRB(16, 0, 16, 32 + MediaQuery.paddingOf(context).bottom),
      children: [
        Padding(padding: const EdgeInsets.only(top: 14), child: _NavBar(onBack: () => ecgBack(context))),
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 2, 4, 0),
          child: Text(b.homeText('title', 'Interactive ECG lessons'),
              style: TextStyle(fontSize: rail ? 24 : 28, fontWeight: FontWeight.w800, letterSpacing: -0.6, color: c.navy)),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 6, 4, 0),
          child: Text(b.homeText('subtitle'), style: TextStyle(fontSize: 13.5, color: c.muted, height: 1.45)),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 12, 4, 0),
          child: Wrap(spacing: 8, children: [
            LChip(b.homeText('chip', '{count} modules').replaceAll('{count}', '${b.lessons.length}')),
            if (doneCount > 0) LChip('$doneCount done', tone: 'green'),
          ]),
        ),
        for (final ch in chapters) ...[
          const SizedBox(height: 22),
          SectionLabel(ch.title),
          GroupedList([
            for (final l in ch.lessons)
              _LessonRow(
                lesson: l,
                tone: ch.tone,
                completed: done.contains(l.slug),
                selected: l.slug == selected,
                onTap: () => rail ? context.pushReplacement('/app/ecg/learn/${l.slug}') : context.push('/app/ecg/learn/${l.slug}'),
              ),
          ]),
        ],
        const SizedBox(height: 24),
        Text(b.homeText('disclaimer'), textAlign: TextAlign.center, style: TextStyle(fontSize: 11, color: c.caption, height: 1.55)),
      ],
    );
  }

  /// home.chapters → lessons; anything not in a chapter goes to a last group.
  static List<({String title, String tone, List<EcgLearnLesson> lessons})> _chapters(EcgLearnBundle b) {
    final out = <({String title, String tone, List<EcgLearnLesson> lessons})>[];
    final used = <String>{};
    for (final ch in J(b.home)['chapters'].list) {
      final ls = <EcgLearnLesson>[];
      for (final s in ch['slugs'].list) {
        final l = b.lesson(s.s());
        if (l != null) {
          ls.add(l);
          used.add(l.slug);
        }
      }
      if (ls.isNotEmpty) out.add((title: ch['title'].s(), tone: ch['tone'].s('blue'), lessons: ls));
    }
    final rest = b.lessons.where((l) => !used.contains(l.slug)).toList();
    if (rest.isNotEmpty) out.add((title: out.isEmpty ? 'Lessons' : 'More', tone: 'blue', lessons: rest));
    return out;
  }
}

class _LessonRow extends StatelessWidget {
  final EcgLearnLesson lesson;
  final String tone;
  final bool completed, selected;
  final VoidCallback onTap;
  const _LessonRow({required this.lesson, required this.tone, required this.completed, required this.selected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return Material(
      color: selected ? c.blueSoft : Colors.transparent,
      child: InkWell(
        onTap: () {
          LearnHaptics.tap();
          onTap();
        },
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
          child: Row(children: [
            LessonIcon(icon: lesson.icon, tone: tone),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(lesson.title, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: selected ? c.blue : c.navy)),
                const SizedBox(height: 2),
                Text(lesson.short, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12.5, height: 1.35, color: c.muted)),
              ]),
            ),
            const SizedBox(width: 8),
            completed
                ? Icon(Icons.check_circle_rounded, size: 20, color: c.success)
                : Icon(Icons.chevron_right_rounded, size: 22, color: c.caption),
          ]),
        ),
      ),
    );
  }
}

/// One lesson in steps, with Mark complete + Next lesson on the last step.
class _LessonView extends ConsumerWidget {
  final EcgLearnBundle bundle;
  final String slug;
  final Set<String> done;
  final bool rail;
  const _LessonView({required this.bundle, required this.slug, required this.done, this.rail = false});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = LearnColors.of(context);
    final b = bundle;
    final lesson = b.lesson(slug);
    if (lesson == null) {
      return Center(child: Text('This lesson is not available.', style: TextStyle(color: c.muted)));
    }
    final next = b.next(slug);
    final mc = b.markComplete;
    final labels = b.home['steps'] is Map ? Map<String, dynamic>.from(b.home['steps'] as Map) : <String, dynamic>{};
    return LessonChrome(
      completed: done.contains(slug),
      labels: labels,
      markComplete: mc,
      onComplete: () async {
        final added = await ref.read(ecgLearnProgressProvider.notifier).markComplete(slug);
        added ? LearnHaptics.done() : LearnHaptics.tap();
        if (context.mounted) {
          learnToast(context, added ? '${mc['toastDone'] ?? 'Lesson marked completed'}' : '${mc['toastAgain'] ?? 'Already completed'}');
        }
      },
      onNextLesson: slug != 'guided' && next != null ? () => context.pushReplacement('/app/ecg/learn/${next.slug}') : null,
      child: Column(children: [
        Padding(padding: const EdgeInsets.only(top: 14), child: _NavBar(title: lesson.title, onBack: rail ? null : () => context.canPop() ? context.pop() : context.go('/app/ecg/learn'))),
        // A new key per lesson so a lesson never reuses another's step state.
        Expanded(child: KeyedSubtree(key: ValueKey(slug), child: lessonBody(context, lesson, b))),
      ]),
    );
  }
}

class _LearnError extends StatelessWidget {
  final Object error;
  final VoidCallback onRetry;
  const _LearnError({required this.error, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    if (error is EcgLearnNeedsPlan) {
      return LockedView(reason: 'Interactive ECG lessons are included with a subscription.', title: 'Interactive ECG lessons', onUnlocked: onRetry);
    }
    final offline = error is DioException;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(offline ? "Couldn't reach the server." : "Couldn't load the lessons.", textAlign: TextAlign.center),
          const SizedBox(height: 12),
          LButton('Try again', icon: Icons.refresh_rounded, kind: LButtonKind.soft, onTap: onRetry),
        ]),
      ),
    );
  }
}
