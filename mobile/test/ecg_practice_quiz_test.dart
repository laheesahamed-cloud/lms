import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:xyndrome/features/ecg/ecg_page.dart';
import 'package:xyndrome/features/ecg/ecg_practice_page.dart';
import 'package:xyndrome/features/ecg/ecg_real_quiz_page.dart';
import 'package:xyndrome/features/ecg/ecg_repository.dart';
import 'package:xyndrome/features/ecg/learn/ecg_learn_repository.dart';
import 'package:xyndrome/features/ecg/learn/lessons/real_ecg.dart';
import 'package:xyndrome/theme/app_theme.dart';

/// Practice Cases and Quick Quiz render from the real card data
/// (docs/ecg/library-cards.json + lessons/00-home.json) at phone and iPad size,
/// light and dark: reveal / next through a practice run, answer a full quiz.
/// Also checks no quiz question offers two choices from one conflict group.
final _ecgData = Platform.environment['ECG_DATA'] ?? '${Platform.environment['HOME']}/Desktop/data xyn/ecg/ECG files';

const _topics = {
  3: 'Basics of Ecg', 4: 'Normal Ecg', 5: 'Rate and Rhythm abnormalities', 6: 'Atrial Arrhythmias',
  7: 'Supraventricular Tachycardias', 8: 'Ventricular Arrhythmias', 9: 'Conduction Blocks',
  10: 'Ischemia & Myocardial Infarction', 11: 'Axis & Chamber Abnormalities',
  12: 'Electrolyte & Metabolic Changes', 13: 'Drug / QT Abnormalities',
};

void main() {
  final raw = (jsonDecode(File('../docs/ecg/library-cards.json').readAsStringSync()) as List).cast<Map>();
  final cards = [
    for (final (i, c) in raw.indexed)
      EcgCard.fromJson({
        ...c,
        'id': i + 1,
        'image_url': '',
        'topic': _topics[c['topic_id']],
        'real_ecg_url': 'test://${(c['annotations'] as Map)['realEcg']['slot']}',
      }),
  ];
  final home = jsonDecode(File('../docs/ecg/lessons/00-home.json').readAsStringSync()) as Map<String, dynamic>;
  final bundle = EcgLearnBundle(home: home, lessons: const [], images: const {});

  setUp(() => SharedPreferences.setMockInitialValues({'ecg_recent_topics_v1': ['9', '6']}));

  setUpAll(() async {
    RealEcgSource.debugLoader = (slot, url) async => File('$_ecgData/tracings/$slot.ecg').readAsBytesSync();
    Future<void> font(String family, String path) async {
      final bytes = File(path).readAsBytesSync();
      await (FontLoader(family)..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
    }

    await font('Plus Jakarta Sans', 'assets/fonts/PlusJakartaSans.ttf');
    await font('MaterialIcons', '${Platform.environment['HOME']}/development/flutter/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
  });

  Widget app(Widget child, bool dark) => ProviderScope(
        overrides: [
          ecgPracticePoolProvider.overrideWith((ref) async => cards),
          ecgLearnProvider.overrideWith((ref) async => bundle),
          ecgTopicsProvider.overrideWith((ref) async => [
                for (final e in _topics.entries)
                  EcgTopic(id: e.key, title: e.value, description: '', position: e.key, cardCount: cards.where((k) => k.topicId == e.key).length),
              ]),
        ],
        child: MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: dark ? AppTheme.dark() : AppTheme.light(),
          // The app paints its page colour behind every screen (AppShell).
          home: Scaffold(backgroundColor: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7), body: child),
        ),
      );

  test('every card has a quiz answer and a topic', () {
    expect(cards.length, greaterThanOrEqualTo(150));
    for (final k in cards) {
      expect(k.realEcg?['dx'], isNotNull, reason: k.title);
      expect(k.topic, isNotEmpty, reason: k.title);
    }
    expect((home['quizStrips'] as List).length, greaterThanOrEqualTo(20));
  });

  for (final (name, size) in [('phone', const Size(390, 844)), ('ipad', const Size(1024, 1366)), ('ipad-land', const Size(1366, 1024))]) {
    for (final dark in [false, true]) {
      final tag = '$name · ${dark ? 'dark' : 'light'}';

      testWidgets('ecg home · $tag', (tester) async {
        tester.view.physicalSize = size * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        final key = GlobalKey();
        await tester.pumpWidget(app(RepaintBoundary(key: key, child: ColoredBox(color: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7), child: const EcgPage())), dark));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
        expect(find.text('ECG of the day'), findsOneWidget);
        for (final t in ['Lessons', 'Library', 'Practice', 'Quiz']) {
          expect(find.text(t), findsOneWidget);
        }
        if (autoUpdateGoldenFiles) await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_c/home-$name-${dark ? 'dark' : 'light'}.png'));
      });

      testWidgets('practice topics · $tag', (tester) async {
        tester.view.physicalSize = size * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        await tester.pumpWidget(app(const EcgPracticeTopicsPage(), dark));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
        expect(find.text('All topics'), findsOneWidget);
        expect(find.text('Conduction Blocks'), findsOneWidget);
      });

      testWidgets('practice run · $tag', (tester) async {
        tester.view.physicalSize = size * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        final key = GlobalKey();
        await tester.pumpWidget(app(RepaintBoundary(key: key, child: ColoredBox(color: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7), child: const EcgPracticeSessionPage(topicId: 9))), dark));
        await tester.pumpAndSettle();
        if (autoUpdateGoldenFiles) await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_c/practice-$name-${dark ? 'dark' : 'light'}.png'));
        // The page's own list (not the ECG viewer's zoom/scroll inside it).
        final page = find.descendant(of: find.byKey(const ValueKey('ecg-practice-list')), matching: find.byType(Scrollable)).first;
        for (var i = 0; i < 4; i++) {
          expect(tester.takeException(), isNull);
          // A tall ECG (iPad landscape) can push the question below the built part of the list.
          await tester.scrollUntilVisible(find.text('What does this ECG show?'), 300, scrollable: page);
          expect(find.text('What does this ECG show?'), findsOneWidget);
          await tester.scrollUntilVisible(find.text('Show answer'), 300, scrollable: page);
          await tester.ensureVisible(find.text('Show answer'));
          await tester.pumpAndSettle();
          await tester.tap(find.text('Show answer'));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          expect(find.text('What does this ECG show?'), findsNothing);
          await tester.scrollUntilVisible(find.text('Next ECG'), 300, scrollable: page);
          await tester.ensureVisible(find.text('Next ECG'));
          await tester.pumpAndSettle();
          await tester.tap(find.text('Next ECG'));
          await tester.pumpAndSettle();
        }
      });

      testWidgets('quick quiz full round · $tag', (tester) async {
        tester.view.physicalSize = size * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        final key = GlobalKey();
        await tester.pumpWidget(app(RepaintBoundary(key: key, child: ColoredBox(color: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7), child: const EcgRealQuizPage())), dark));
        await tester.pumpAndSettle();
        if (autoUpdateGoldenFiles) await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_c/quiz-$name-${dark ? 'dark' : 'light'}.png'));
        final conflicts = [for (final g in home['quizConflicts'] as List) (g as List).map((e) => '$e').toSet()];
        for (var i = 0; i < 10; i++) {
          expect(tester.takeException(), isNull, reason: 'question ${i + 1}');
          expect(find.text('Question ${i + 1} of 10', findRichText: true), findsNothing); // text has a score suffix
          // The 4 choices (below the ECG on a phone: scroll until they are built).
          List<String> read() => tester
              .widgetList<Semantics>(find.byWidgetPredicate((w) => w is Semantics && w.properties.button == true))
              .map((s) => s.properties.label ?? '')
              .where((l) => l.isNotEmpty && !l.startsWith('Gain'))
              .toList();
          var choices = read();
          for (var k = 0; k < 12 && choices.length < 4; k++) {
            await tester.drag(find.byType(Scrollable).first, const Offset(0, -300));
            await tester.pumpAndSettle();
            choices = read();
          }
          expect(choices.length, 4, reason: 'question ${i + 1}: $choices');
          expect(choices.toSet().length, 4);
          for (final g in conflicts) {
            expect(choices.where(g.contains).length, lessThanOrEqualTo(1), reason: 'conflicting choices $choices');
          }
          await tester.scrollUntilVisible(find.text(choices.first), 300, scrollable: find.byType(Scrollable).first);
          await tester.ensureVisible(find.text(choices.first));
          await tester.pumpAndSettle();
          await tester.tap(find.text(choices.first));
          await tester.pumpAndSettle();
          final next = find.text(i < 9 ? 'Next question' : 'See results');
          await tester.scrollUntilVisible(next, 300, scrollable: find.byType(Scrollable).first);
          await tester.ensureVisible(next);
          await tester.pumpAndSettle();
          await tester.tap(next);
          await tester.pumpAndSettle();
        }
        expect(tester.takeException(), isNull);
        expect(find.text('New quiz'), findsOneWidget);
        if (autoUpdateGoldenFiles) await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_c/results-$name-${dark ? 'dark' : 'light'}.png'));
      });
    }
  }
}
