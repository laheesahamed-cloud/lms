import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:xyndrome/features/ecg/learn/lessons/lesson_kit.dart';
import 'package:xyndrome/features/ecg/learn/lessons/real_ecg.dart';

/// Every real ECG (PTB-XL) in the ECG Library decodes and draws at phone width
/// (all three views) and wide (12-lead), light and dark.
/// With --update-goldens: test/goldens/ecg_real/ (slot-view.png) for a look-check.
/// Tracings live outside the repo: \$ECG_DATA or ~/Desktop/data xyn/ecg/ECG files.
final _ecgData = Platform.environment['ECG_DATA'] ?? '${Platform.environment['HOME']}/Desktop/data xyn/ecg/ECG files';

void main() {
  // The real ECGs live in the ECG Library cards (docs/ecg/library-cards.json).
  final blocks = <Map>[
    for (final c in (jsonDecode(File('../docs/ecg/library-cards.json').readAsStringSync()) as List).cast<Map>())
      {...(c['annotations'] as Map)['realEcg'] as Map, 'source': c['source_credit']},
  ];

  setUpAll(() async {
    RealEcgSource.debugLoader = (slot, url) async => File('$_ecgData/tracings/$slot.ecg').readAsBytesSync();
    final bytes = File('assets/fonts/PlusJakartaSans.ttf').readAsBytesSync();
    await (FontLoader('Plus Jakarta Sans')..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
  });

  test('every real ECG decodes: 12 leads, 10 s, finite', () {
    expect(blocks.length, greaterThanOrEqualTo(20));
    for (final b in blocks) {
      final d = RealEcgData.decode(File('$_ecgData/tracings/${b['slot']}.ecg').readAsBytesSync())!;
      expect(d.leads.length, 12);
      expect(d.seconds, closeTo(10, 0.01));
      expect(d.leads.every((l) => l.every((v) => v.isFinite && v.abs() < 10)), isTrue, reason: '${b['slot']}');
    }
  });

  final seen = <String>{};
  for (final b in blocks) {
    if (!seen.add('${b['slot']}')) continue;
    for (final (view, width, dark) in [('limb', 390.0, false), ('chest', 390.0, false), ('rhythm', 390.0, true), ('wide', 1000.0, false)]) {
      testWidgets('${b['slot']} · $view${dark ? ' · dark' : ''}', (tester) async {
        tester.view.physicalSize = Size(width, 1400) * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        final key = GlobalKey();
        await tester.pumpWidget(MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: ThemeData(brightness: dark ? Brightness.dark : Brightness.light, fontFamily: 'Plus Jakarta Sans'),
          home: Scaffold(
            backgroundColor: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7),
            body: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: RepaintBoundary(key: key, child: RealEcg(J(b))),
            ),
          ),
        ));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
        expect(find.textContaining('Source: '), findsOneWidget);
        if (view != 'wide') {
          await tester.tap(find.text(const {'limb': 'Limb', 'chest': 'Chest', 'rhythm': 'Rhythm II'}[view]!));
          await tester.pumpAndSettle();
        }
        if (autoUpdateGoldenFiles) {
          await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_real/${b['slot']}-$view${dark ? '-dark' : ''}.png'));
        }
      });
    }
  }
}
