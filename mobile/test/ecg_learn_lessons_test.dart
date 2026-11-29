import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:xyndrome/features/ecg/learn/ecg_learn_page.dart';
import 'package:xyndrome/features/ecg/learn/ecg_learn_repository.dart';
import 'package:xyndrome/features/ecg/learn/lessons/lesson_bodies.dart';
import 'package:xyndrome/features/ecg/learn/lessons/lesson_stepper.dart';

/// ECG Learn renders from the real lesson files (docs/ecg/lessons): every step
/// of every lesson at phone and tablet width, light and dark, plus the Learn
/// list and the big-screen split view — with no layout errors.
///
/// Pictures for a visual check:
///   flutter test --update-goldens test/ecg_learn_lessons_test.dart
/// (written to test/goldens/ecg_learn/, git-ignored).
class _FakeProgress extends EcgLearnProgress {
  @override
  Set<String> build() => {'basics', 'leadplacement', 'waves', 'rate'};
}

void main() {
  final dir = Directory('../docs/ecg/lessons');
  final home = jsonDecode(File('${dir.path}/00-home.json').readAsStringSync()) as Map<String, dynamic>;
  final lessons = dir
      .listSync()
      .whereType<File>()
      .where((f) => RegExp(r'/\d\d-[a-z]+\.json$').hasMatch(f.path) && !f.path.endsWith('00-home.json'))
      .map((f) => EcgLearnLesson.fromJson(jsonDecode(f.readAsStringSync())))
      .toList()
    ..sort((a, b) => a.position.compareTo(b.position));
  final bundle = EcgLearnBundle(home: home, lessons: lessons, images: const {});
  final goldens = autoUpdateGoldenFiles;

  setUpAll(() async {
        Future<void> load(String family, String path) async {
      final bytes = File(path).readAsBytesSync();
      await (FontLoader(family)..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
    }

    await load('Plus Jakarta Sans', 'assets/fonts/PlusJakartaSans.ttf');
    await load('MaterialIcons', '${Platform.environment['HOME']}/development/flutter/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
  });

  ThemeData theme(bool dark) => ThemeData(brightness: dark ? Brightness.dark : Brightness.light, fontFamily: 'Plus Jakarta Sans');

  for (final slug in lessons.map((l) => l.slug)) {
    for (final (name, size) in [('phone', const Size(390, 844)), ('tablet', const Size(1024, 1366))]) {
      for (final dark in [false, true]) {
        testWidgets('$slug · $name · ${dark ? 'dark' : 'light'}', (tester) async {
          tester.view.physicalSize = size * 2;
          tester.view.devicePixelRatio = 2;
          addTearDown(tester.view.reset);
          final lesson = bundle.lesson(slug)!;
          final key = GlobalKey();
          await tester.pumpWidget(MaterialApp(
            debugShowCheckedModeBanner: false,
            theme: theme(dark),
            home: Scaffold(
              backgroundColor: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7),
              body: RepaintBoundary(
                key: key,
                child: ColoredBox(
                  color: dark ? const Color(0xFF0A0A0F) : const Color(0xFFF2F2F7),
                  child: LessonChrome(
                  completed: false,
                  onComplete: () async {},
                  onNextLesson: () {},
                  labels: Map<String, dynamic>.from(home['steps'] as Map),
                  markComplete: Map<String, dynamic>.from(home['markComplete'] as Map),
                  child: Builder(builder: (c) => lessonBody(c, lesson, bundle)),
                  ),
                ),
              ),
            ),
          ));
          await tester.pump(const Duration(milliseconds: 300));
          expect(tester.takeException(), isNull);
          // Walk every step with the bottom "Next: …" button until the last
          // step (hand-built steps + JSON extra steps + Recap).
          final next = find.byWidgetPredicate((w) => w is Text && (w.data ?? '').startsWith('Next: '));
          var i = 0;
          while (true) {
            expect(tester.takeException(), isNull, reason: 'step ${i + 1}');
            if (goldens && name == 'phone' || goldens && i == 0 && !dark) {
              await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_learn/$slug-$name-${dark ? 'dark' : 'light'}-step${i + 1}.png'));
            }
            if (next.evaluate().isEmpty) break;
            await tester.tap(next);
            await tester.pumpAndSettle(const Duration(milliseconds: 50));
            i++;
            expect(i, lessThan(15));
          }
          expect(i, greaterThanOrEqualTo(1));
          // Last step shows Mark complete + Next lesson.
          expect(find.textContaining('Next lesson'), findsOneWidget);
        });
      }
    }
  }

  for (final (name, size) in [('phone', const Size(390, 844)), ('ipad', const Size(1366, 1024))]) {
    for (final dark in [false, true]) {
      testWidgets('learn list · $name · ${dark ? 'dark' : 'light'}', (tester) async {
        tester.view.physicalSize = size * 2;
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        final key = GlobalKey();
        await tester.pumpWidget(ProviderScope(
          overrides: [
            ecgLearnProvider.overrideWith((ref) async => bundle),
            ecgLearnProgressProvider.overrideWith(_FakeProgress.new),
          ],
          child: MaterialApp(
            debugShowCheckedModeBanner: false,
            theme: theme(dark),
            home: RepaintBoundary(key: key, child: const EcgLearnPage()),
          ),
        ));
        await tester.pumpAndSettle(const Duration(milliseconds: 50));
        expect(tester.takeException(), isNull);
        expect(find.text('Foundations'.toUpperCase()), findsWidgets);
        if (goldens) {
          await expectLater(find.byKey(key), matchesGoldenFile('goldens/ecg_learn/list-$name-${dark ? 'dark' : 'light'}.png'));
        }
      });
    }
  }
}
