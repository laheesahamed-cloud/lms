import 'package:flutter/cupertino.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../theme/tokens.dart';
import 'learn/ecg_learn_ui.dart' show LearnHaptics;

/// ECG Library "Highlight": colour each ECG's key leads blue. Off by default
/// (a plain black printout); the choice is kept on this phone.
class EcgHighlight extends Notifier<bool> {
  static const _key = 'ecg_library_highlight_v1';

  @override
  bool build() {
    SharedPreferences.getInstance().then((p) {
      final v = p.getBool(_key);
      if (v != null && v != state) state = v;
    }).catchError((_) {}); // no saved choice: off
    return false;
  }

  Future<void> set(bool v) async {
    state = v;
    (await SharedPreferences.getInstance()).setBool(_key, v);
  }
}

final ecgHighlightProvider = NotifierProvider<EcgHighlight, bool>(EcgHighlight.new);

/// "Highlight key leads" row with a switch, for the Library topic header.
class EcgHighlightSwitch extends ConsumerWidget {
  const EcgHighlightSwitch({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.c;
    final on = ref.watch(ecgHighlightProvider);
    return Semantics(
      toggled: on,
      label: 'Highlight key leads',
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: () {
          LearnHaptics.tap();
          ref.read(ecgHighlightProvider.notifier).set(!on);
        },
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Container(width: 10, height: 10, decoration: BoxDecoration(color: const Color(0xFF2563EB), borderRadius: BorderRadius.circular(3))),
          const SizedBox(width: 8),
          Text('Highlight key leads', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: c.inkSoft)),
          const SizedBox(width: 8),
          Transform.scale(
            scale: 0.8,
            child: CupertinoSwitch(
              value: on,
              activeTrackColor: const Color(0xFF2563EB),
              onChanged: (v) {
                LearnHaptics.tap();
                ref.read(ecgHighlightProvider.notifier).set(v);
              },
            ),
          ),
        ]),
      ),
    );
  }
}
