import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:xyndrome/features/ecg/learn/ecg_wave.dart';
import 'package:xyndrome/features/ecg/learn/lessons/lesson_blocks.dart';
import 'package:xyndrome/features/ecg/learn/lessons/lesson_kit.dart';

/// Every pattern strip in the lesson files (docs/ecg/lessons) builds and draws.
/// With --update-goldens each strip is also written large to
/// `test/goldens/ecg_patterns/<slug>-<n>.png` for a medical look-check.
void main() {
  final files = Directory('../docs/ecg/lessons')
      .listSync()
      .whereType<File>()
      .where((f) => RegExp(r'/\d\d-[a-z]+\.json$').hasMatch(f.path) && !f.path.endsWith('00-home.json'))
      .toList()
    ..sort((a, b) => a.path.compareTo(b.path));

  // Collect every lead block (lead / leads.items) with its lesson slug.
  final leads = <(String slug, Map block)>[];
  void walk(String slug, dynamic v) {
    if (v is Map) {
      if (v['type'] == 'lead' || (v['pattern'] is Map && v.containsKey('lead'))) leads.add((slug, v));
      for (final x in v.values) {
        walk(slug, x);
      }
    } else if (v is List) {
      for (final x in v) {
        walk(slug, x);
      }
    }
  }

  for (final f in files) {
    final d = jsonDecode(f.readAsStringSync()) as Map;
    walk(d['slug'] as String, d['content']);
  }

  setUpAll(() async {
    final bytes = File('assets/fonts/PlusJakartaSans.ttf').readAsBytesSync();
    await (FontLoader('Plus Jakarta Sans')..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
  });

  test('every pattern builds', () {
    expect(leads.length, greaterThan(30));
    for (final (slug, b) in leads) {
      final p = PatternStrip.fromJson(b['pattern'] as Map);
      final plot = p.plot();
      expect(plot.ys.every((y) => y.isFinite), isTrue, reason: '$slug ${b['lead']} ${b['note']}');
    }
  });

  final counts = <String, int>{};
  for (final (slug, b) in leads) {
    final n = counts[slug] = (counts[slug] ?? 0) + 1;
    testWidgets('$slug pattern $n', (tester) async {
      tester.view.physicalSize = const Size(1400, 1000);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      final key = GlobalKey();
      await tester.pumpWidget(MaterialApp(
        debugShowCheckedModeBanner: false,
        theme: ThemeData(fontFamily: 'Plus Jakarta Sans'),
        home: Scaffold(
          backgroundColor: const Color(0xFFF2F2F7),
          body: Padding(
            padding: const EdgeInsets.all(20),
            child: SingleChildScrollView(child: RepaintBoundary(key: key, child: PatternLead(J(b)))),
          ),
        ),
      ));
      expect(tester.takeException(), isNull);
      if (autoUpdateGoldenFiles) {
        await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_patterns/$slug-$n.png'));
      }
    });
  }
}
