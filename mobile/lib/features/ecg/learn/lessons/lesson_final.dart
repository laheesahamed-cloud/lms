import 'package:flutter/material.dart';

import '../ecg_learn_repository.dart';
import '../ecg_learn_ui.dart';
import '../ecg_wave.dart';
import 'lesson_kit.dart';
import 'lesson_stepper.dart';

/// Lessons 12–14: Chamber Abnormalities (one pattern per step), STEMI &
/// Ischemia (Explore → Learn → Recap), Guided Interpretation (Read → Recap).

String _lbl(BuildContext context, String key, String fb) => LessonChrome.of(context)?.label(key, fb) ?? fb;

// ── 12 · Chambers: LVH → RVH → LAE → RAE → Recap ────────────────────────────

class ChambersLesson extends StatelessWidget {
  final EcgLearnLesson lesson;
  const ChambersLesson({super.key, required this.lesson});

  @override
  Widget build(BuildContext context) {
    final c = J(lesson.content);
    final labels = c['labels'];
    return LessonStepper(steps: [
      for (final (i, card) in c['cards'].list.indexed)
        LessonStep(
          label: card['id'].s().toUpperCase(),
          heading: card['title'].s(),
          lead: card['summary'].s(),
          children: [
            if (i == 0) LInfoBox(c['intro'].s()),
            for (final lead in card['leads'].list)
              _ChamberLead(lead: lead, atrial: card['id'].s() == 'lae' || card['id'].s() == 'rae'),
            LInfoBox('**${card['rule'].s()}**'),
            FactBoxes([(labels['clue'].s('How to read it'), card['clue'].s()), (labels['clinical'].s('Clinical context'), card['clinical'].s())]),
          ],
        ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [RecapPoints(c['recap']), LInfoBox(c['intro'].s())],
      ),
    ]);
  }
}

class _ChamberLead extends StatefulWidget {
  final J lead;
  final bool atrial;
  const _ChamberLead({required this.lead, required this.atrial});
  @override
  State<_ChamberLead> createState() => _ChamberLeadState();
}

class _ChamberLeadState extends State<_ChamberLead> {
  late ChamberStrip strip = _make();

  ChamberStrip _make() => chamberPlot(
        atrial: widget.atrial,
        r: widget.lead['r'].d(),
        s: widget.lead['s'].d(),
        tWave: widget.lead['t'].d(),
        p: widget.lead['p'].s('normal'),
      );

  @override
  void didUpdateWidget(_ChamberLead old) {
    super.didUpdateWidget(old);
    if (old.lead.v != widget.lead.v || old.atrial != widget.atrial) strip = _make();
  }

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    final name = widget.lead['name'].s();
    final mm = strip.mm, h = strip.height;
    final b1 = strip.beats.length > 1 ? strip.beats[1] : strip.beats.first;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      LeadCaption(lead: name, note: widget.lead['note'].s()),
      const SizedBox(height: 8),
      ScrollStrip(
        aspect: kStripW / h,
        painter: SchematicPainter(
          plot: strip.plot, w: kStripW, h: h, mm: mm, colors: c,
          label: '',
          // Highlight the P wave (atrial) or the QRS (ventricular) of beat 2.
          overlay: (canvas, _) {
            final rect = widget.atrial
                ? Rect.fromLTWH((b1 - 0.235) * 25 * mm, 47, 34, 80)
                : Rect.fromLTWH((b1 - 0.055) * 25 * mm, 15, 32, h - 30);
            canvas.drawRRect(RRect.fromRectAndRadius(rect, const Radius.circular(8)), Paint()..color = c.blue.withValues(alpha: c.dark ? 0.18 : 0.12));
          },
        ),
      ),
      const StripNote('25 mm/s · 10 mm/mV'),
    ]);
  }
}

// ── 13 · STEMI & Ischemia ───────────────────────────────────────────────────

class IschemiaLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  final String? territoriesUrl;
  const IschemiaLesson({super.key, required this.lesson, this.territoriesUrl});
  @override
  State<IschemiaLesson> createState() => _IschemiaLessonState();
}

class _IschemiaLessonState extends State<IschemiaLesson> {
  late final J c = J(widget.lesson.content);
  late String territory = c['territories'].list.isEmpty ? 'inferior' : c['territories'][0]['id'].s();

  J get _t => c['territories'].list.firstWhere((t) => t['id'].s() == territory, orElse: () => c['territories'][0]);

  Color _color(J t) {
    final m = RegExp(r'^#([0-9a-fA-F]{6})$').firstMatch(t['color'].s());
    return m == null ? const Color(0xFFEF6275) : Color(0xFF000000 | int.parse(m.group(1)!, radix: 16));
  }

  @override
  Widget build(BuildContext context) {
    final lc = LearnColors.of(context);
    final t = _t;
    final explore = c['explore'];
    final capt = explore['caption'].list;
    final strips = t['strips'].list.map((x) => x.s()).toList();
    final aside = c['aside'];
    return LessonStepper(steps: [
      LessonStep(
        label: _lbl(context, 'explore', 'Explore'),
        heading: explore['panelTitle'].s('Explore lead territories'),
        children: [
          LSegmented(
            options: c['territories'].list.map((x) => (x['id'].s(), x['name'].s())).toList(),
            selected: territory,
            onChanged: (v) => setState(() => territory = v),
          ),
          LPanel(
            title: explore['stripTitle'].s('Simulated {name} ST elevation').replaceAll('{name}', t['name'].s().toLowerCase()),
            trailing: LChip(explore['chip'].s('Concept illustration')),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (final (i, lead) in strips.indexed)
                Padding(
                  padding: EdgeInsets.only(top: i == 0 ? 0 : 8),
                  child: Row(children: [
                    SizedBox(width: 34, child: Text(lead, textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800, color: lc.muted))),
                    const SizedBox(width: 8),
                    Expanded(child: EcgStrip(StripSpec(duration: 3, bpm: 72, st: t['st'].d(0.36) * (i == 1 ? 1.1 : 1), compact: true, lead: lead))),
                  ]),
                ),
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Row(children: [
                  Expanded(child: Text(capt.isNotEmpty ? capt[0].s() : '', style: TextStyle(fontSize: 11.5, color: lc.caption))),
                  Text(capt.length > 1 ? capt[1].s() : '', style: TextStyle(fontSize: 11.5, color: lc.caption)),
                ]),
              ),
            ]),
          ),
          LPanel(
            title: c['anatomy']['panelTitle'].s('Connect anatomy and electrodes'),
            child: LayoutBuilder(builder: (context, box) {
              final map = ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 320),
                child: AspectRatio(
                  aspectRatio: 330 / 270,
                  child: CustomPaint(painter: _HeartMapPainter(territory: territory, colors: lc, label: t['name'].s(), color: _color(t))),
                ),
              );
              final list = Column(children: [
                for (final (i, x) in c['territories'].list.indexed) ...[
                  if (i > 0) const SizedBox(height: 8),
                  _TerritoryButton(
                    name: x['name'].s(), leads: x['leads'].s(), color: _color(x),
                    active: x['id'].s() == territory,
                    onTap: () => setState(() => territory = x['id'].s()),
                  ),
                ],
              ]);
              // The drawn territory picture (admin image slot "territories") replaces
              // the schematic map when it is uploaded; the buttons still switch strips.
              final picture = widget.territoriesUrl;
              if (picture != null && picture.isNotEmpty) {
                return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  LeadFigure(url: picture, labels: const [], aspect: 4 / 3),
                  const SizedBox(height: 14),
                  list,
                ]);
              }
              if (box.maxWidth < 560) return Column(children: [Center(child: map), const SizedBox(height: 14), list]);
              return Row(children: [Expanded(child: Center(child: map)), const SizedBox(width: 18), Expanded(child: list)]);
            }),
          ),
          FactBoxes([
            ('${t['name'].s()} ${c['anatomy']['leadsLabel'].s('leads:')}'.replaceAll(':', ''), t['leads'].s()),
            (c['anatomy']['vesselLabel'].s('Typical association:').replaceAll(':', ''), t['vessel'].s()),
            ('Notes', t['desc'].s()),
          ]),
        ],
      ),
      LessonStep(
        label: _lbl(context, 'learn', 'Learn'),
        heading: c['beyond']['panelTitle'].s('Beyond ST elevation'),
        children: [
          for (final card in c['beyond']['cards'].list) ConceptCard(card, showTitle: true),
        ],
      ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [
          RecapPoints(c['recap']),
          LPanel(title: aside['title'].s('See the patterns'), child: PointList(aside['points'].list.map((p) => (p[0].s(), p[1].s())).toList())),
          LInfoBox(aside['info'].s()),
          LInfoBox(c['warn'].s(), tone: BoxTone.rose),
        ],
      ),
    ]);
  }
}

class _TerritoryButton extends StatelessWidget {
  final String name, leads;
  final Color color;
  final bool active;
  final VoidCallback onTap;
  const _TerritoryButton({required this.name, required this.leads, required this.color, required this.active, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final c = LearnColors.of(context);
    return GestureDetector(
      onTap: () {
        LearnHaptics.tap();
        onTap();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 140),
        padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 12),
        decoration: BoxDecoration(
          color: active ? (c.blueSoft) : (c.miniBg),
          borderRadius: BorderRadius.circular(13),
          border: Border.all(color: active ? (c.dark ? const Color(0xFF34507F) : const Color(0xFF9DC7FE)) : (c.border)),
        ),
        child: Row(children: [
          Container(width: 13, height: 13, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(name, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: c.navy)),
              const SizedBox(height: 3),
              Text(leads, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: c.muted)),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Schematic front view of the heart (330 × 270, the source's outline and
/// vessels). MEDICAL FIX C16: the source shaded "inferior" over the viewer's
/// left half (the patient's right side). Here the inferior wall is the lower,
/// diaphragmatic border; the lateral wall is the patient's left border (the
/// viewer's right); the anterior wall is the front of the left ventricle.
class _HeartMapPainter extends CustomPainter {
  final String territory;
  final LearnColors colors;
  final String label;
  final Color color;
  _HeartMapPainter({required this.territory, required this.colors, required this.label, required this.color});

  static Path _heart() => Path()
    ..moveTo(167, 74)
    ..cubicTo(84, -7, 37, 89, 72, 158)
    ..cubicTo(100, 210, 166, 259, 167, 259)
    ..cubicTo(168, 259, 235, 210, 263, 158)
    ..cubicTo(299, 90, 250, -7, 167, 74)
    ..close();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 330, size.height / 270);

    // Great vessels (source path, made absolute).
    final vessel = Paint()..color = const Color(0xFFA8B9D8)..strokeWidth = 13..strokeCap = StrokeCap.round..style = PaintingStyle.stroke;
    canvas.drawPath(
      Path()
        ..moveTo(153, 42)..lineTo(139, 5)
        ..moveTo(164, 41)..lineTo(179, 5)
        ..moveTo(180, 48)..lineTo(224, 21)..lineTo(241, 39)..lineTo(205, 76)
        ..moveTo(137, 93)..lineTo(86, 54)..lineTo(67, 71)..lineTo(103, 118),
      vessel,
    );

    final heart = _heart();
    canvas.drawPath(heart, Paint()..color = colors.dark ? const Color(0xFF5E2A35) : const Color(0xFFF0A1AD));

    canvas.save();
    canvas.clipPath(heart);
    // Curved, non-overlapping regions (inside the heart outline).
    final inferior = Path()
      ..moveTo(0, 188)
      ..quadraticBezierTo(167, 226, 330, 188)
      ..lineTo(330, 270)
      ..lineTo(0, 270)
      ..close();
    final lateral = Path.combine(
      PathOperation.difference,
      Path()
        ..moveTo(228, 20)
        ..cubicTo(206, 80, 208, 150, 236, 230)
        ..lineTo(330, 230)
        ..lineTo(330, 20)
        ..close(),
      inferior,
    );
    final anterior = Path.combine(
      PathOperation.difference,
      Path.combine(
        PathOperation.difference,
        Path()
          ..moveTo(108, 30)
          ..cubicTo(92, 90, 96, 150, 116, 230)
          ..lineTo(330, 230)
          ..lineTo(330, 30)
          ..close(),
        lateral,
      ),
      inferior,
    );
    void region(Path p, Color c, String id, double on, double off) =>
        canvas.drawPath(p, Paint()..color = c.withValues(alpha: territory == id ? on : off));
    region(anterior, const Color(0xFF33A4E9), 'anterior', 0.7, 0.2); // front of the LV
    region(lateral, const Color(0xFF24B7AB), 'lateral', 0.87, 0.2); // patient's left border
    region(inferior, const Color(0xFFF56B7B), 'inferior', 0.6, 0.17); // diaphragmatic border
    canvas.restore();

    canvas.drawPath(heart, Paint()..style = PaintingStyle.stroke..strokeWidth = 3..color = colors.dark ? const Color(0xFF8C4654) : const Color(0xFFD4828F));
    // Coronary hints (source white lines).
    canvas.drawPath(
      Path()
        ..moveTo(111, 121)..cubicTo(137, 139, 157, 164, 165, 210)
        ..moveTo(214, 98)..cubicTo(190, 133, 184, 170, 181, 203),
      Paint()..style = PaintingStyle.stroke..strokeWidth = 4..color = const Color(0xA6FFFFFF),
    );

    // Marker in the selected region + its name.
    final anchor = switch (territory) {
      'lateral' => const Offset(246, 120),
      'inferior' => const Offset(150, 228),
      _ => const Offset(152, 120),
    };
    canvas.drawCircle(anchor, 7, Paint()..color = Colors.white);
    canvas.drawCircle(anchor, 5, Paint()..color = color);
    final tp = TextPainter(
      text: TextSpan(
        text: label,
        style: TextStyle(
          fontFamily: kLearnFont, fontSize: 17, fontWeight: FontWeight.w800, color: color,
          shadows: const [Shadow(color: Colors.white, blurRadius: 3), Shadow(color: Colors.white, blurRadius: 6)],
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final x = (anchor.dx + 12 + tp.width > 328) ? anchor.dx - 12 - tp.width : anchor.dx + 12;
    tp.paint(canvas, Offset(x, anchor.dy - tp.height / 2));
    canvas.restore();
  }

  @override
  bool shouldRepaint(_HeartMapPainter old) => old.territory != territory || old.colors != colors || old.label != label;
}

// ── 14 · Guided Interpretation: Read (six steps) → Recap ────────────────────

class GuidedLesson extends StatefulWidget {
  final EcgLearnLesson lesson;
  const GuidedLesson({super.key, required this.lesson});
  @override
  State<GuidedLesson> createState() => _GuidedLessonState();
}

class _GuidedLessonState extends State<GuidedLesson> {
  late final J c = J(widget.lesson.content);
  int open = 0;

  @override
  Widget build(BuildContext context) {
    final lc = LearnColors.of(context);
    final spec = StripSpec(bpm: c['strip']['bpm'].d(75), duration: c['strip']['seconds'].d(6));
    final steps = c['steps'].list;
    return LessonStepper(steps: [
      LessonStep(
        label: 'Read',
        heading: c['panelTitle'].s('Your step-by-step reading workspace'),
        children: [
          EcgStrip(spec, caption: stripCaption(spec)),
          GroupedList([
            for (final (i, s) in steps.indexed)
              Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                InkWell(
                  onTap: () {
                    LearnHaptics.tap();
                    setState(() => open = open == i ? -1 : i);
                  },
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    child: Row(children: [
                      NumberBadge(i + 1),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(s[0].s(), style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: lc.navy)),
                          Text(s[1].s(), style: TextStyle(fontSize: 12, color: lc.muted)),
                        ]),
                      ),
                      AnimatedRotation(
                        turns: open == i ? 0.5 : 0,
                        duration: const Duration(milliseconds: 200),
                        child: Icon(Icons.expand_more_rounded, size: 20, color: lc.muted),
                      ),
                    ]),
                  ),
                ),
                AnimatedSize(
                  duration: const Duration(milliseconds: 200),
                  child: open == i
                      ? Padding(
                          padding: const EdgeInsets.fromLTRB(52, 0, 14, 14),
                          child: Text(s[2].s(), style: TextStyle(fontSize: 13.5, height: 1.55, color: lc.ink)),
                        )
                      : const SizedBox(width: double.infinity),
                ),
              ]),
          ]),
        ],
      ),
      LessonStep(
        label: _lbl(context, 'recap', 'Recap'),
        heading: _lbl(context, 'recap', 'Recap'),
        children: [RecapPoints(c['recap']), LInfoBox(c['tip'].s(), tone: BoxTone.mint)],
      ),
    ]);
  }
}
