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

/// ECGs in a topic load one at a time: opening a topic loads only the card on
/// screen, and scrolling loads each card as it arrives — never the whole topic.
/// Tracings live outside the repo: $ECG_DATA or ~/Desktop/data xyn/ecg/ECG files.
final _ecgData = Platform.environment['ECG_DATA'] ?? '${Platform.environment['HOME']}/Desktop/data xyn/ecg/ECG files';

void main() {
  final cards = (jsonDecode(File('../docs/ecg/library-cards.json').readAsStringSync()) as List).cast<Map>();
  final loaded = <String>[];

  setUpAll(() async {
    RealEcgSource.debugLoader = (slot, url) async {
      loaded.add(slot);
      return Uint8List.fromList(File('$_ecgData/tracings/$slot.ecg').readAsBytesSync());
    };
    final bytes = File('assets/fonts/PlusJakartaSans.ttf').readAsBytesSync();
    await (FontLoader('Plus Jakarta Sans')..addFont(Future.value(ByteData.view(bytes.buffer)))).load();
  });

  testWidgets('a topic loads only the ECG on screen', (tester) async {
    tester.view.physicalSize = const Size(402, 874) * 3;
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    final mine = cards.where((c) => c['topic_id'] == 9).toList();
    final detail = EcgTopicDetail(
      topic: EcgTopic(id: 9, title: 'Conduction Blocks', description: '', position: 9, cardCount: mine.length),
      cards: [
        for (final (i, c) in mine.indexed)
          EcgCard.fromJson({...c, 'id': i + 1, 'image_url': '', 'real_ecg_url': 'test://${(c['annotations'] as Map)['realEcg']['slot']}'}),
      ],
    );
    await tester.pumpWidget(ProviderScope(
      overrides: [ecgTopicProvider(9).overrideWith((ref) async => detail)],
      child: MaterialApp(theme: AppTheme.dark(), home: const Scaffold(body: EcgTopicPage(topicId: 9))),
    ));
    for (var i = 0; i < 20; i++) {
      await tester.pump(const Duration(milliseconds: 50));
    }
    expect(tester.takeException(), isNull);
    // ignore: avoid_print
    print('after open: $loaded');
    expect(loaded.length, lessThanOrEqualTo(2), reason: 'only the visible card (and at most one partly visible)');
    loaded.clear();
    // One screen down: one or two more, not the rest of the topic.
    await tester.drag(find.byType(Scrollable).first, const Offset(0, -800));
    for (var i = 0; i < 20; i++) {
      await tester.pump(const Duration(milliseconds: 50));
    }
    // ignore: avoid_print
    print('after one screen: $loaded');
    expect(loaded.length, lessThanOrEqualTo(2));
    expect(mine.length, greaterThan(10));
  });
}
