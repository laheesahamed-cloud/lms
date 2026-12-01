import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart' show ScrollCacheExtent;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../theme/tokens.dart';
import '../../widgets/glass_card.dart';
import '../../widgets/content_image.dart';
import 'ecg_repository.dart';
import 'learn/lessons/lesson_kit.dart' show J;
import 'learn/lessons/real_ecg.dart';
import 'ecg_back.dart';
import 'ecg_explanation.dart';
import 'ecg_highlight.dart';
import 'ecg_home_parts.dart' show ecgRecentTopicsProvider;
import '../../widgets/page_header.dart';

/// Topic detail. Phone: the topic's ECG cards one under another, each loaded
/// only when it scrolls into view. iPad: the ECGs listed on the left and the
/// chosen one on the right. Either way ECGs load one at a time, and only the
/// next one is fetched ahead — never the whole topic at once.
class EcgTopicPage extends ConsumerStatefulWidget {
  final int topicId;
  const EcgTopicPage({super.key, required this.topicId});
  @override
  ConsumerState<EcgTopicPage> createState() => _EcgTopicPageState();
}

/// iPad (and any screen 760 wide or more): two columns — the topic's ECGs
/// listed on the left, the chosen one on the right, one ECG at a time.
const double _kSplitWidth = 760;

class _EcgTopicPageState extends ConsumerState<EcgTopicPage> {
  int _selected = 0;

  @override
  void initState() {
    super.initState();
    // ECG home "Recently viewed" (design C, 2026-12-01).
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) ref.read(ecgRecentTopicsProvider.notifier).opened(widget.topicId);
    });
  }

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final topicId = widget.topicId;
    final async = ref.watch(ecgTopicProvider(topicId));
    final isLandscape = MediaQuery.orientationOf(context) == Orientation.landscape;

    final detail = async.asData?.value;
    final cards = detail?.topic == null ? const <EcgCard>[] : detail!.cards;
    final Widget? state = async.when(
      loading: () => _CardSkeleton(c: c),
      error: (e, _) => _ErrorBox(c: c, onRetry: () => ref.refresh(ecgTopicProvider(topicId))),
      data: (d) => d.topic == null
          ? _EmptyBox(c: c, text: 'This topic is unavailable.')
          : d.cards.isEmpty
              ? _EmptyBox(c: c, text: 'No ECGs in this topic yet.')
              : null,
    );
    String? nextOf(int k) => k + 1 < cards.length && cards[k + 1].hasRealEcg ? cards[k + 1].realEcgUrl : null;
    final bottom = 32 + MediaQuery.paddingOf(context).bottom;

    return SafeArea(
      bottom: false,
      child: LayoutBuilder(builder: (context, box) {
        // ECG list beside the open ECG only in landscape; an upright iPad
        // shows the cards one under another (no side menu), owner 2026-12-01.
        final size = MediaQuery.sizeOf(context);
        if (box.maxWidth >= _kSplitWidth && size.width > size.height && state == null && cards.isNotEmpty) {
          final k = _selected.clamp(0, cards.length - 1);
          final railW = box.maxWidth >= 1100 ? 320.0 : 270.0;
          return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Padding(padding: const EdgeInsets.fromLTRB(16, 14, 16, 0), child: _Header(c: c, detail: detail)),
            Expanded(
              child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                SizedBox(
                  width: railW,
                  child: ListView.builder(
                    padding: EdgeInsets.fromLTRB(12, 0, 8, bottom),
                    itemCount: cards.length,
                    itemBuilder: (context, i) => _RailRow(
                      index: i,
                      title: cards[i].title,
                      selected: i == k,
                      c: c,
                      onTap: () => setState(() => _selected = i),
                    ),
                  ),
                ),
                Container(width: 1, color: c.line),
                Expanded(
                  child: ListView(
                    // A new list per ECG, so each one opens at its top.
                    key: ValueKey(k),
                    padding: EdgeInsets.fromLTRB(20, 0, 20, bottom),
                    children: [
                      _CardView(index: k, card: cards[k], c: c, landscape: isLandscape, nextUrl: nextOf(k)),
                      const SizedBox(height: AppSpace.x4),
                      Row(children: [
                        if (k > 0)
                          _StepButton(label: 'Previous', icon: Icons.chevron_left_rounded, c: c, onTap: () => setState(() => _selected = k - 1)),
                        const Spacer(),
                        if (k + 1 < cards.length)
                          _StepButton(label: 'Next ECG', icon: Icons.chevron_right_rounded, trailing: true, primary: true, c: c, onTap: () => setState(() => _selected = k + 1)),
                      ]),
                    ],
                  ),
                ),
              ]),
            ),
          ]);
        }

        // Phone: one card under another, built lazily with no off-screen
        // build area, so each ECG loads only when it scrolls into view.
        final hPad = ecgSidePad(context, maxWidth: 1100);
        final count = 1 + (state != null ? 1 : cards.length);
        return RefreshIndicator(
          onRefresh: () async => ref.refresh(ecgTopicProvider(topicId).future),
          child: ListView.builder(
            padding: EdgeInsets.fromLTRB(hPad, 14, hPad, bottom),
            scrollCacheExtent: const ScrollCacheExtent.pixels(0),
            itemCount: count,
            itemBuilder: (context, i) {
              if (i == 0) return _Header(c: c, detail: detail);
              if (state != null) return state;
              final k = i - 1;
              return Padding(
                padding: const EdgeInsets.only(bottom: AppSpace.x4),
                child: _CardView(index: k, card: cards[k], c: c, landscape: isLandscape, nextUrl: nextOf(k)),
              );
            },
          ),
        );
      }),
    );
  }
}

/// One ECG in the iPad list: number + title, the open one tinted.
class _RailRow extends StatelessWidget {
  final int index;
  final String title;
  final bool selected;
  final AppColors c;
  final VoidCallback onTap;
  const _RailRow({required this.index, required this.title, required this.selected, required this.c, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Material(
        color: selected ? c.primaryTint : Colors.transparent,
        borderRadius: BorderRadius.circular(AppRadius.inner),
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.inner),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Container(
                width: 26,
                height: 26,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: selected ? c.primary : c.surface2,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text('${index + 1}',
                    style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: selected ? Colors.white : c.inkSoft)),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(top: 3),
                  child: Text(title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                          fontSize: 14,
                          height: 1.3,
                          fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
                          color: selected ? c.primary : c.inkStrong)),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

class _StepButton extends StatelessWidget {
  final String label;
  final IconData icon;
  final bool trailing, primary;
  final AppColors c;
  final VoidCallback onTap;
  const _StepButton({required this.label, required this.icon, required this.c, required this.onTap, this.trailing = false, this.primary = false});

  @override
  Widget build(BuildContext context) {
    final fg = primary ? Colors.white : c.inkStrong;
    final children = [Icon(icon, size: 20, color: fg), const SizedBox(width: 4), Text(label, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: fg))];
    return TextButton(
      onPressed: onTap,
      style: TextButton.styleFrom(
        minimumSize: const Size(0, 48),
        padding: const EdgeInsets.symmetric(horizontal: 18),
        backgroundColor: primary ? c.primary : c.surface2,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.inner)),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: trailing ? children.reversed.toList() : children),
    );
  }
}

class _Header extends StatelessWidget {
  final AppColors c;
  final EcgTopicDetail? detail;
  const _Header({required this.c, this.detail});

  @override
  Widget build(BuildContext context) {
    final title = detail?.topic?.title ?? 'ECG';
    final desc = detail?.topic?.description ?? '';
    final n = detail?.cards.length ?? 0;
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          PageHeader(title: title, onBack: () => ecgBack(context)),
          if (desc.isNotEmpty || n > 0)
            Padding(
              padding: const EdgeInsets.fromLTRB(48, 0, 4, 0),
              child: Text(
                [if (desc.isNotEmpty) desc, if (desc.isEmpty && n > 0) '$n ECG${n == 1 ? '' : 's'}'].join(),
                style: TextStyle(fontSize: 14, height: 1.4, color: c.inkSoft),
              ),
            ),
          // ECGs open plain black; this colours each one's key leads blue.
          if (detail?.cards.any((k) => k.hasRealEcg) ?? false)
            const Padding(padding: EdgeInsets.fromLTRB(48, 6, 4, 0), child: EcgHighlightSwitch()),
        ],
      ),
    );
  }
}

// ── One ECG card ──────────────────────────────────────────────────────────────

class _CardView extends StatelessWidget {
  final int index;
  final EcgCard card;
  final AppColors c;
  final bool landscape;
  final String? nextUrl;
  const _CardView({
    required this.index, required this.card, required this.c, required this.landscape, this.nextUrl,
  });

  @override
  Widget build(BuildContext context) {
    final head = Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 28, height: 28,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: c.primary.withValues(alpha: 0.12),
            borderRadius: BorderRadius.circular(9),
          ),
          child: Text('${index + 1}',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: c.primary)),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Text(card.title,
              style: TextStyle(fontSize: 16.5, height: 1.3, fontWeight: FontWeight.w800,
                  letterSpacing: -0.3, color: c.inkStrong)),
        ),
      ],
    );

    final image = card.imageUrl.isEmpty
        ? const SizedBox.shrink()
        : ContentImage(card.imageUrl, fit: BoxFit.contain, borderRadius: AppRadius.inner);

    // One source line under a picture card (real ECG cards show it under the viewer).
    final sourceLine = card.sourceCredit.isEmpty || card.imageUrl.isEmpty
        ? const SizedBox.shrink()
        : Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(card.sourceCredit,
                style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.inkSoft)),
          );

    final explanation = card.explanation.isEmpty
        ? const SizedBox.shrink()
        : EcgExplanation(card.explanation);

    // A real ECG card: the interactive viewer (Limb / Chest / Rhythm, gain),
    // full width, then its points. The picture is only for older apps.
    if (card.hasRealEcg) {
      final slot = '${card.realEcg!['slot']}';
      // The tracing runs edge to edge in the card: no frame around it.
      return GlassCard(
        padding: const EdgeInsets.symmetric(vertical: AppSpace.x4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(padding: const EdgeInsets.symmetric(horizontal: AppSpace.x4), child: head),
            const SizedBox(height: AppSpace.x3),
            LessonMedia(
              urls: {slot: card.realEcgUrl},
              child: Consumer(
                builder: (context, ref, _) => RealEcg(
                  J({...card.realEcg!, if (card.sourceCredit.isNotEmpty) 'source': card.sourceCredit}),
                  nextUrl: nextUrl,
                  flush: true,
                  inset: AppSpace.x4,
                  highlight: ref.watch(ecgHighlightProvider),
                  settleFirst: true,
                ),
              ),
            ),
            if (card.explanation.isNotEmpty) ...[
              const SizedBox(height: AppSpace.x3),
              Padding(padding: const EdgeInsets.symmetric(horizontal: AppSpace.x4), child: explanation),
            ],
          ],
        ),
      );
    }

    // Landscape & wide → image left, explanation right; portrait → stacked.
    final body = landscape
        ? Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(flex: 5, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [image, sourceLine])),
              const SizedBox(width: AppSpace.x4),
              Expanded(flex: 4, child: explanation),
            ],
          )
        : Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              image,
              sourceLine,
              if (card.imageUrl.isNotEmpty && card.explanation.isNotEmpty)
                const SizedBox(height: AppSpace.x3),
              explanation,
            ],
          );

    return GlassCard(
      padding: const EdgeInsets.all(AppSpace.x4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          head,
          const SizedBox(height: AppSpace.x3),
          body,
        ],
      ),
    );
  }
}

// ── States ────────────────────────────────────────────────────────────────────

class _CardSkeleton extends StatelessWidget {
  final AppColors c;
  const _CardSkeleton({required this.c});
  @override
  Widget build(BuildContext context) {
    return Column(
      children: List.generate(2, (_) => Padding(
        padding: const EdgeInsets.only(bottom: AppSpace.x4),
        child: Container(
          height: 260,
          decoration: BoxDecoration(
            color: c.card,
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(color: c.line),
          ),
        ),
      )),
    );
  }
}

class _EmptyBox extends StatelessWidget {
  final AppColors c;
  final String text;
  const _EmptyBox({required this.c, required this.text});
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 48),
      child: Center(
        child: Text(text, textAlign: TextAlign.center,
            style: TextStyle(fontSize: 14, color: c.inkSoft)),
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
          Text("Couldn't load this topic",
              style: TextStyle(fontSize: 14, color: c.inkSoft)),
          const SizedBox(height: 14),
          OutlinedButton(onPressed: onRetry, child: const Text('Retry')),
        ],
      ),
    );
  }
}
