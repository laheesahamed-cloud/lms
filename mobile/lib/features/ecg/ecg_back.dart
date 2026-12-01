import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';

/// Back from any ECG screen: pop the route the router knows about (not just
/// the nearest navigator, which can be a nested one with nothing to pop),
/// otherwise go to the ECG hub — so a screen opened from
/// a link, the side rail or after a restart still has a working back button.
void ecgBack(BuildContext context) {
  if (context.canPop()) {
    context.pop();
  } else {
    context.go('/app/ecg');
  }
}

/// Side padding that keeps an ECG page's content at most [maxWidth] wide and
/// centred on an iPad (portrait or landscape) while the page still scrolls
/// from its edges; 16 on phones, 24 on a landscape phone.
double ecgSidePad(BuildContext context, {double maxWidth = 960}) {
  final size = MediaQuery.sizeOf(context);
  final min = size.width > size.height && size.width < 1000 ? 24.0 : 16.0;
  return math.max(min, (size.width - maxWidth) / 2);
}
