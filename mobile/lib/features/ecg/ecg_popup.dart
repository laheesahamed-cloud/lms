import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../theme/tokens.dart';

/// ECG popups in the app's popup style (the same motion and card as My Notes
/// and Xynplay): a soft dim, then the card fades in and grows from 90% with a
/// small bounce. Returns true when the strong button is pressed.
Future<bool> confirmEcg(
  BuildContext context, {
  required String title,
  required String message,
  required String action,
  String cancel = 'Cancel',
  IconData icon = Icons.logout_rounded,
}) async {
  final ok = await showGeneralDialog<bool>(
    context: context,
    useRootNavigator: true,
    barrierDismissible: true,
    barrierLabel: 'Close',
    barrierColor: Colors.black.withValues(alpha: .35),
    transitionDuration: const Duration(milliseconds: 280),
    pageBuilder: (ctx, _, _) => _EcgPopupCard(
      title: title,
      message: message,
      action: action,
      cancel: cancel,
      icon: icon,
    ),
    transitionBuilder: (ctx, a, _, child) {
      final t = Curves.easeOutBack.transform(a.value);
      return Opacity(
        opacity: a.value.clamp(0.0, 1.0),
        child: Transform.scale(scale: .9 + .1 * t, child: child),
      );
    },
  );
  return ok == true;
}

class _EcgPopupCard extends StatelessWidget {
  final String title, message, action, cancel;
  final IconData icon;
  const _EcgPopupCard({
    required this.title,
    required this.message,
    required this.action,
    required this.cancel,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    final c = context.c;
    final shape = RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.inner));
    return Center(
      child: Material(
        color: Colors.transparent,
        child: Container(
          width: 360,
          margin: const EdgeInsets.symmetric(horizontal: AppSpace.pagePadX),
          padding: const EdgeInsets.fromLTRB(22, 22, 22, 18),
          decoration: BoxDecoration(
            color: c.cardElevated,
            borderRadius: BorderRadius.circular(AppRadius.card + 6),
            boxShadow: [
              BoxShadow(color: Colors.black.withValues(alpha: .18), blurRadius: 40, offset: const Offset(0, 16)),
            ],
          ),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(color: c.primaryTint, shape: BoxShape.circle),
              child: Icon(icon, color: c.primary, size: 24),
            ),
            const SizedBox(height: 14),
            Text(title,
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: c.inkStrong)),
            const SizedBox(height: 6),
            Text(message,
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 14, height: 1.45, color: c.inkSoft)),
            const SizedBox(height: 20),
            Row(children: [
              Expanded(
                child: TextButton(
                  onPressed: () => Navigator.of(context).pop(false),
                  style: TextButton.styleFrom(
                    minimumSize: const Size.fromHeight(48),
                    backgroundColor: c.surface2,
                    foregroundColor: c.inkStrong,
                    shape: shape,
                    textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                  ),
                  child: Text(cancel),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: FilledButton(
                  onPressed: () {
                    HapticFeedback.lightImpact();
                    Navigator.of(context).pop(true);
                  },
                  style: FilledButton.styleFrom(
                    minimumSize: const Size.fromHeight(48),
                    backgroundColor: c.primary,
                    foregroundColor: Colors.white,
                    shape: shape,
                    textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
                  ),
                  child: Text(action),
                ),
              ),
            ]),
          ]),
        ),
      ),
    );
  }
}
