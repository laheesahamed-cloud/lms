import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../data/api_client.dart';
import '../../state/catalogue.dart' show studentProgressProvider;
import '../../state/current_user.dart';
import '../../state/kept_content.dart';

// ── defensive coercion helpers (match app convention) ──
String _s(dynamic v) => v == null ? '' : v.toString();
int _i(dynamic v) => v == null ? 0 : (v is int ? v : int.tryParse(v.toString()) ?? 0);

/// Topic titles are typed in the admin; "Ecg" reads as ECG everywhere else.
String prettyEcgTitle(String t) => t.replaceAll(RegExp(r'\bEcgs?\b'), 'ECG');

// ── models ──────────────────────────────────────────────────────────────────

class EcgTopic {
  final int id;
  final String title;
  final String description;
  final int position;
  final int cardCount;

  EcgTopic({
    required this.id,
    required this.title,
    required this.description,
    required this.position,
    required this.cardCount,
  });

  factory EcgTopic.fromJson(dynamic raw) {
    final m = (raw is Map) ? Map<String, dynamic>.from(raw) : <String, dynamic>{};
    return EcgTopic(
      id: _i(m['id']),
      title: prettyEcgTitle(_s(m['title'])),
      description: _s(m['description']),
      position: _i(m['position']),
      cardCount: _i(m['cardCount']),
    );
  }
}

class EcgCard {
  final int id;
  final String title;
  final String imageUrl;
  final String explanation;

  /// Real ECG (PTB-XL) cards: `annotations.realEcg` = {slot, focus, gain?},
  /// the signed URL of its tracing, and the one-line source.
  final Map<String, dynamic>? realEcg;
  final String realEcgUrl;
  final String sourceCredit;

  /// Practice/Quiz pool only: the card's topic (id + title).
  final int topicId;
  final String topic;

  EcgCard({
    required this.id,
    required this.title,
    required this.imageUrl,
    required this.explanation,
    this.realEcg,
    this.realEcgUrl = '',
    this.sourceCredit = '',
    this.topicId = 0,
    this.topic = '',
  });

  bool get hasRealEcg => realEcg != null && realEcgUrl.isNotEmpty;

  /// Quick Quiz answer (annotations.realEcg.dx); falls back to the title.
  String get dx => '${realEcg?['dx'] ?? title}';

  factory EcgCard.fromJson(dynamic raw) {
    final m = (raw is Map) ? Map<String, dynamic>.from(raw) : <String, dynamic>{};
    final ann = m['annotations'];
    final real = ann is Map && ann['realEcg'] is Map ? Map<String, dynamic>.from(ann['realEcg'] as Map) : null;
    return EcgCard(
      id: _i(m['id']),
      title: _s(m['title']),
      imageUrl: _s(m['image_url']),
      explanation: _s(m['explanation']),
      realEcg: real,
      realEcgUrl: _s(m['real_ecg_url']),
      sourceCredit: _s(m['source_credit']),
      topicId: _i(m['topic_id']),
      topic: prettyEcgTitle(_s(m['topic'])),
    );
  }
}

class EcgTopicDetail {
  final EcgTopic? topic;
  final List<EcgCard> cards;
  const EcgTopicDetail({required this.topic, required this.cards});
}

// ── repository ────────────────────────────────────────────────────────────────

class EcgRepository {
  final ApiClient _client;
  EcgRepository(this._client);

  Future<List<EcgTopic>> topics() async {
    final data = Map<String, dynamic>.from(
        await keptPerVersion('ecg_topics', () async => (await _client.dio.get('/student/ecg/topics')).data) as Map);
    final list = (data['topics'] as List?) ?? const [];
    return list.map(EcgTopic.fromJson).toList();
  }

  Future<EcgTopicDetail> topic(int id) async {
    final data = Map<String, dynamic>.from(await keptPerVersion(
        'ecg_topic_$id', () async => (await _client.dio.get('/student/ecg/topics/$id')).data,
        needsPlan: true) as Map);
    final topic = data['topic'] == null ? null : EcgTopic.fromJson(data['topic']);
    final cards = (data['cards'] as List?)?.map(EcgCard.fromJson).toList() ?? <EcgCard>[];
    return EcgTopicDetail(topic: topic, cards: cards);
  }

  /// Practice Cases + Quick Quiz: every real-ECG card with its topic and quiz
  /// answer, kept on the phone per content version (one request per change).
  Future<List<EcgCard>> practicePool() async {
    final data = Map<String, dynamic>.from(await keptPerVersion('ecg_practice', () async {
      final d = (await _client.dio.get('/student/ecg/practice')).data;
      if (d is Map && d['needsPlan'] == true) throw const EcgNeedsPlan();
      return d;
    }, needsPlan: true) as Map);
    return ((data['cards'] as List?) ?? const []).map(EcgCard.fromJson).where((c) => c.hasRealEcg).toList();
  }
}

/// Thrown inside a fetch so a "needs plan" answer is not saved on the phone.
class EcgNeedsPlan implements Exception {
  const EcgNeedsPlan();
}

/// Rebuild an ECG provider when the account changes (sign in / out / switch)
/// or when the saved progress says the plan changed (bought / expired). The
/// plan is listened to, not watched, so the first progress load at start-up
/// does not ask the ECG list twice: only a real true <-> false change does.
void ecgFollowAccount(Ref ref) {
  ref.watch(userScopeProvider);
  ref.listen<bool?>(
    studentProgressProvider.select((a) {
      final p = a.value;
      return p == null ? null : (p.paid || p.features);
    }),
    (prev, next) {
      if (prev != null && next != null && prev != next) ref.invalidateSelf();
    },
  );
}

/// A "needs plan" answer is final until the plan changes: no automatic retry.
/// Other failures keep the app's short retry (main.dart).
Duration? ecgRetry(int count, Object error) {
  if (error is EcgNeedsPlan) return null;
  if (error is DioException && const {401, 403}.contains(error.response?.statusCode)) return null;
  return count < 3 ? Duration(milliseconds: 400 * (1 << count)) : null;
}

/// Practice Cases + Quick Quiz pool (every real ECG), cached per content version.
final ecgPracticePoolProvider = FutureProvider<List<EcgCard>>(
  (ref) {
    ecgFollowAccount(ref);
    return ref.read(ecgRepositoryProvider).practicePool();
  },
  retry: ecgRetry,
);

final ecgRepositoryProvider = Provider<EcgRepository>(
  (ref) => EcgRepository(ref.read(apiClientProvider)),
);

/// Topics list — cached, refreshable.
final ecgTopicsProvider = FutureProvider.autoDispose<List<EcgTopic>>(
  (ref) => ref.read(ecgRepositoryProvider).topics(),
);

/// Topic detail by id.
final ecgTopicProvider = FutureProvider.autoDispose.family<EcgTopicDetail, int>(
  (ref, id) => ref.read(ecgRepositoryProvider).topic(id),
);
