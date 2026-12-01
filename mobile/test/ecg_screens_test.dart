import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:xyndrome/features/ecg/ecg_page.dart';
import 'package:xyndrome/features/ecg/ecg_repository.dart';
import 'package:xyndrome/features/ecg/ecg_topic_page.dart';
import 'package:xyndrome/features/ecg/learn/lessons/real_ecg.dart';
import 'package:xyndrome/theme/app_theme.dart';

/// The ECG hub, topic list and a topic at phone and
/// iPad size, light and dark, with no layout errors. With --update-goldens
/// each screen is written to test/goldens/ecg_screens/ (git-ignored).
void main() {
  final cards = (jsonDecode(File('../docs/ecg/library-cards.json').readAsStringSync()) as List).cast<Map>();
  final topics = [
    for (final t in {for (final c in cards) c['topic_id'] as int}.toList()..sort())
      EcgTopic.fromJson({'id': t, 'title': t == 3 ? 'Basics of Ecg' : 'Topic $t with a fairly long title', 'cardCount': cards.where((c) => c['topic_id'] == t).length}),
  ];

  setUpAll(() async {
    final data = Platform.environment['ECG_DATA'] ?? '${Platform.environment['HOME']}/Desktop/data xyn/ecg/ECG files';
    RealEcgSource.debugLoader = (slot, url) async => File('$data/tracings/$slot.ecg').readAsBytesSync();
    Future<void> load(String family, String path) async {
      final bytes = File(path).readAsBytesSync();
      await (FontLoader(family)..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
    }

    await load('Plus Jakarta Sans', 'assets/fonts/PlusJakartaSans.ttf');
    await load('MaterialIcons', '${Platform.environment['HOME']}/development/flutter/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
  });

  Future<GlobalKey> pump(WidgetTester tester, Size size, bool dark, Widget page) async {
    tester.view.physicalSize = size * 2;
    tester.view.devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    final key = GlobalKey();
    await tester.pumpWidget(ProviderScope(
      overrides: [
        ecgTopicsProvider.overrideWith((ref) async => topics),
        ecgTopicProvider(10).overrideWith((ref) async {
          final mine = cards.where((c) => c['topic_id'] == 10).take(3).toList();
          return EcgTopicDetail(
            topic: EcgTopic(id: 10, title: 'Ischemia & Myocardial Infarction', description: '', position: 10, cardCount: mine.length),
            cards: [
              for (final (i, c) in mine.indexed)
                EcgCard.fromJson({...c, 'id': i + 1, 'image_url': '', 'real_ecg_url': 'test://${(c['annotations'] as Map)['realEcg']['slot']}'}),
            ],
          );
        }),
      ],
      child: MaterialApp(
        debugShowCheckedModeBanner: false,
        theme: dark ? AppTheme.dark() : AppTheme.light(),
        home: RepaintBoundary(key: key, child: Scaffold(body: page)),
      ),
    ));
    await tester.pumpAndSettle();
    return key;
  }

  Future<void> shot(GlobalKey key, String name) async {
    if (autoUpdateGoldenFiles) await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_screens/$name.png'));
  }

  for (final (name, size) in [('phone', const Size(390, 844)), ('phone-land', const Size(844, 390)), ('ipad', const Size(1024, 1366)), ('ipad-land', const Size(1366, 1024)), ('ipad-mini', const Size(744, 1133))]) {
    for (final dark in [false, true]) {
      final mode = dark ? 'dark' : 'light';
      testWidgets('hub · $name · $mode', (tester) async {
        final key = await pump(tester, size, dark, const EcgPage());
        expect(tester.takeException(), isNull);
        await shot(key, 'hub-$name-$mode');
      });
      testWidgets('topics · $name · $mode', (tester) async {
        final key = await pump(tester, size, dark, const EcgTopicsPage(group: EcgGroup.all));
        expect(tester.takeException(), isNull);
        expect(find.text('Basics of ECG'), findsOneWidget);
        await shot(key, 'topics-$name-$mode');
      });
      testWidgets('topic · $name · $mode', (tester) async {
        final key = await pump(tester, size, dark, const EcgTopicPage(topicId: 10));
        expect(tester.takeException(), isNull);
        expect(find.textContaining('Source: '), findsWidgets);
        await shot(key, 'topic-$name-$mode');
      });
    }
  }
}
