import 'package:flutter/material.dart';

import '../ecg_learn_ui.dart';

/// Lesson style B (plan Phase 5, R2–R4): short steps with a progress bar,
/// tappable step tabs, swipe between steps, and a fixed bottom bar.
/// Each step keeps its state (calipers, sliders) while you move around.

class LessonStep {
  final String label; // tab: "Explore", "Mobitz I", "Recap"
  final String heading; // big title on the page
  final String? lead; // one line under the title
  final List<Widget> children;
  const LessonStep({required this.label, required this.heading, this.lead, required this.children});
}

/// What the page around the lesson provides: progress, labels, actions.
class LessonChrome extends InheritedWidget {
  final bool completed;
  final Future<void> Function() onComplete;
  final VoidCallback? onNextLesson;
  final Map<String, dynamic> labels; // home.steps
  final Map<String, dynamic> markComplete; // home.markComplete
  const LessonChrome({
    super.key,
    required super.child,
    required this.completed,
    required this.onComplete,
    required this.onNextLesson,
    required this.labels,
    required this.markComplete,
  });

  static LessonChrome? of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<LessonChrome>();

  String label(String key, String fallback) {
    final v = labels[key];
    return v is String && v.isNotEmpty ? v : fallback;
  }

  @override
  bool updateShouldNotify(LessonChrome old) => old.completed != completed || old.onNextLesson != onNextLesson;
}

/// Extra steps from the lesson JSON (`content.extraSteps`, plan Phase 6),
/// shown before the last (Recap) step of a hand-built lesson.
class LessonExtras extends InheritedWidget {
  final List<LessonStep> steps;
  const LessonExtras({super.key, required super.child, required this.steps});
  static List<LessonStep> of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<LessonExtras>()?.steps ?? const [];
  @override
  bool updateShouldNotify(LessonExtras old) => old.steps != steps;
}

class LessonStepper extends StatefulWidget {
  final List<LessonStep> steps;
  const LessonStepper({super.key, required this.steps});
  @override
  State<LessonStepper> createState() => _LessonStepperState();
}

class _LessonStepperState extends State<LessonStepper> {
  final _pages = PageController();
  int _index = 0;

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  int _count = 0; // all steps shown, including JSON extra steps

  void _go(int i) {
    if (i < 0 || i >= _count) return;
    _pages.animateToPage(i, duration: const Duration(milliseconds: 280), curve: Curves.easeOutCubic);
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final chrome = LessonChrome.of(context);
    final extras = LessonExtras.of(context);
    final steps = extras.isEmpty || widget.steps.isEmpty
        ? widget.steps
        : [...widget.steps.sublist(0, widget.steps.length - 1), ...extras, widget.steps.last];
    _count = steps.length;
    final last = _index == steps.length - 1;
    return Column(children: [
      // Progress segments + tabs.
      Padding(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
        child: Row(children: [
          for (var i = 0; i < steps.length; i++) ...[
            if (i > 0) const SizedBox(width: 5),
            Expanded(
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 220),
                height: 4,
                decoration: BoxDecoration(color: i <= _index ? c.blue : c.seekTrack, borderRadius: BorderRadius.circular(4)),
              ),
            ),
          ],
        ]),
      ),
      // Step names sit under their own progress segment: same left edge as the
      // page, never cut off (long names shrink to fit).
      Padding(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 0),
        child: Row(children: [
          for (var i = 0; i < steps.length; i++) ...[
            if (i > 0) const SizedBox(width: 5),
            Expanded(
              child: GestureDetector(
                onTap: () => _go(i),
                behavior: HitTestBehavior.opaque,
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 9),
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: Alignment.centerLeft,
                    child: Text(steps[i].label,
                        maxLines: 1,
                        style: TextStyle(fontSize: 12.5, fontWeight: i == _index ? FontWeight.w800 : FontWeight.w600, color: i == _index ? c.blue : c.muted)),
                  ),
                ),
              ),
            ),
          ],
        ]),
      ),
      Expanded(
        child: PageView.builder(
          controller: _pages,
          itemCount: steps.length,
          onPageChanged: (i) {
            LearnHaptics.tap();
            setState(() => _index = i);
          },
          itemBuilder: (context, i) => _StepPage(step: steps[i]),
        ),
      ),
      // Fixed bottom bar.
      Container(
        decoration: BoxDecoration(
          color: c.page.withValues(alpha: 0.96),
          border: Border(top: BorderSide(color: c.border)),
        ),
        padding: EdgeInsets.fromLTRB(16, 10, 16, 10 + MediaQuery.paddingOf(context).bottom),
        // Same width as the reading column on big screens.
        child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 720), child: last
            ? Row(children: [
                Expanded(
                  child: LButton(
                    chrome?.completed == true
                        ? '${chrome?.markComplete['shortDone'] ?? 'Completed'}'
                        : '${chrome?.markComplete['shortTodo'] ?? 'Mark complete'}',
                    icon: Icons.check_rounded,
                    kind: chrome?.completed == true ? LButtonKind.green : LButtonKind.soft,
                    full: true,
                    haptic: false,
                    onTap: chrome == null ? null : () => chrome.onComplete(),
                  ),
                ),
                if (chrome?.onNextLesson != null) ...[
                  const SizedBox(width: 10),
                  Expanded(
                    child: LButton('${chrome!.label('nextLesson', 'Next lesson')} ›', full: true, onTap: chrome.onNextLesson),
                  ),
                ],
              ])
            : Row(children: [
                if (_index > 0) ...[
                  LButton('', icon: Icons.chevron_left_rounded, kind: LButtonKind.soft, haptic: false, onTap: () => _go(_index - 1)),
                  const SizedBox(width: 10),
                ],
                Expanded(
                  child: LButton('${chrome?.label('next', 'Next') ?? 'Next'}: ${steps[_index + 1].label} ›',
                      full: true, haptic: false, onTap: () => _go(_index + 1)),
                ),
              ]))),
      ),
    ]);
  }
}

class _StepPage extends StatefulWidget {
  final LessonStep step;
  const _StepPage({required this.step});
  @override
  State<_StepPage> createState() => _StepPageState();
}

class _StepPageState extends State<_StepPage> with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  @override
  Widget build(BuildContext context) {
    super.build(context);
    final c = LearnColors.of(context);
    final s = widget.step;
    return LayoutBuilder(builder: (context, box) {
      // Keep reading width comfortable on big screens.
      final side = box.maxWidth > 760 ? (box.maxWidth - 720) / 2 : 16.0;
      return ListView(
        padding: EdgeInsets.fromLTRB(side, 6, side, 28),
        children: [
          Text(s.heading, style: TextStyle(fontSize: 23, fontWeight: FontWeight.w800, letterSpacing: -0.5, color: c.navy, height: 1.2)),
          if (s.lead != null && s.lead!.isNotEmpty) ...[
            const SizedBox(height: 6),
            BoldText(s.lead!, style: TextStyle(fontSize: 14, height: 1.5, color: c.muted)),
          ],
          const SizedBox(height: 18),
          for (var i = 0; i < s.children.length; i++) ...[if (i > 0) const SizedBox(height: 22), s.children[i]],
        ],
      );
    });
  }
}
