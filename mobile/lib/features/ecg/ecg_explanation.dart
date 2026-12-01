import 'package:flutter/material.dart';

import '../../theme/tokens.dart';

/// An ECG card's or answer's explanation.
///
/// The text is stored as lines like "• Rate: About 65 bpm and regular." Each
/// such line becomes a bullet row with its label in bold and a hanging indent,
/// so long points wrap under their own text instead of under the dot. Any
/// other line is shown as a plain paragraph.
class EcgExplanation extends StatelessWidget {
  final String text;
  final double fontSize;
  const EcgExplanation(this.text, {super.key, this.fontSize = 14.5});

  static final _bullet = RegExp(r'^\s*[•\-\*]\s*');
  static final _label = RegExp(r'^([^:]{1,40}):\s+(.*)$');

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final lines = text.replaceAll(r'\n', '\n').split('\n').map((l) => l.trim()).where((l) => l.isNotEmpty).toList();
    final body = TextStyle(fontSize: fontSize, height: 1.5, color: c.inkMedium);
    final rows = <Widget>[];
    for (final line in lines) {
      final isBullet = _bullet.hasMatch(line);
      final rest = line.replaceFirst(_bullet, '');
      final m = _label.firstMatch(rest);
      final span = TextSpan(style: body, children: [
        if (m != null) ...[
          TextSpan(text: '${m.group(1)}: ', style: TextStyle(fontWeight: FontWeight.w700, color: c.inkStrong)),
          TextSpan(text: m.group(2)),
        ] else
          TextSpan(text: rest),
      ]);
      rows.add(Padding(
        padding: EdgeInsets.only(top: rows.isEmpty ? 0 : 6),
        child: isBullet
            ? Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Container(
                  width: 5,
                  height: 5,
                  margin: EdgeInsets.only(top: fontSize * 0.75 - 2, right: 10, left: 2),
                  decoration: BoxDecoration(color: c.primary, shape: BoxShape.circle),
                ),
                Expanded(child: Text.rich(span)),
              ])
            : Text.rich(span),
      ));
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: rows);
  }
}
