import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:xyndrome/features/ecg/ecg_repository.dart';
import 'package:xyndrome/features/ecg/ecg_topic_page.dart';
import 'package:xyndrome/features/ecg/learn/lessons/real_ecg.dart';
import 'package:xyndrome/theme/app_theme.dart';

/// ECG Library topics with real ECG cards (docs/ecg/library-cards.json):
/// every topic page scrolls through all its cards with no layout errors, at
/// phone and iPad size, light and dark. --update-goldens writes the first
/// screen of each topic to test/goldens/ecg_library/ (git-ignored).
/// Tracings live outside the repo: \$ECG_DATA or ~/Desktop/data xyn/ecg/ECG files.
final _ecgData = Platform.environment['ECG_DATA'] ?? '${Platform.environment['HOME']}/Desktop/data xyn/ecg/ECG files';

void main() {
  final cards = (jsonDecode(File('../docs/ecg/library-cards.json').readAsStringSync()) as List).cast<Map>();
  final topics = {for (final c in cards) c['topic_id'] as int}.toList()..sort();

  setUpAll(() async {
    RealEcgSource.debugLoader = (slot, url) async => File('$_ecgData/tracings/$slot.ecg').readAsBytesSync();
    final bytes = File('assets/fonts/PlusJakartaSans.ttf').readAsBytesSync();
    await (FontLoader('Plus Jakarta Sans')..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
  });

  test('every card has its tracing file', () {
    expect(cards.length, greaterThanOrEqualTo(96));
    for (final c in cards) {
      final slot = (c['annotations'] as Map)['realEcg']['slot'];
      expect(File('$_ecgData/tracings/$slot.ecg').existsSync(), isTrue, reason: '$slot');
      expect('${c['source_credit']}', startsWith('Source: '));
    }
  });

  for (final t in topics) {
    for (final (name, size) in [('phone', const Size(390, 844)), ('ipad', const Size(1024, 1366))]) {
      for (final dark in [false, true]) {
        testWidgets('topic $t · $name · ${dark ? 'dark' : 'light'}', (tester) async {
          tester.view.physicalSize = size * 2;
          tester.view.devicePixelRatio = 2;
          addTearDown(tester.view.reset);
          final mine = cards.where((c) => c['topic_id'] == t).toList();
          final detail = EcgTopicDetail(
            topic: EcgTopic(id: t, title: 'Topic $t', description: '', position: t, cardCount: mine.length),
            cards: [
              for (final (i, c) in mine.indexed)
                EcgCard.fromJson({...c, 'id': i + 1, 'image_url': '', 'real_ecg_url': 'test://${(c['annotations'] as Map)['realEcg']['slot']}'}),
            ],
          );
          final key = GlobalKey();
          await tester.pumpWidget(ProviderScope(
            overrides: [ecgTopicProvider(t).overrideWith((ref) async => detail)],
            child: MaterialApp(
              debugShowCheckedModeBanner: false,
              theme: dark ? AppTheme.dark() : AppTheme.light(),
              home: Scaffold(body: RepaintBoundary(key: key, child: EcgTopicPage(topicId: t))),
            ),
          ));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          expect(find.textContaining('Source: '), findsWidgets);
          if (autoUpdateGoldenFiles && !dark) {
            await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_library/topic$t-$name.png'));
          }
          // Scroll to the end: every card builds and draws.
          for (var i = 0; i < 60; i++) {
            await tester.drag(find.byType(Scrollable).first, const Offset(0, -700));
            await tester.pumpAndSettle();
            expect(tester.takeException(), isNull);
          }
          expect(find.textContaining(mine.last['title'] as String), findsWidgets);
        });
      }
    }
  }
}
