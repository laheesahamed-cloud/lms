import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../../data/api_client.dart';
import '../../../state/auth_controller.dart';
import '../../../state/kept_content.dart';
import '../ecg_repository.dart' show EcgNeedsPlan, ecgFollowAccount, ecgRetry;

/// ECG Learn data (docs/ecg/ECG_LEARN_PLAN.md phase 4).
///
/// One request brings every lesson (GET /student/ecg/learn). It is kept on the
/// phone per content version, like the other ECG lists, so opening a lesson
/// never asks the server. A "needs plan" answer is never kept: a student who
/// buys a plan sees the lessons on the next open.

class EcgLearnLesson {
  final String slug;
  final int position;
  final String title;
  final String short;
  final String icon;
  final String tone;
  final Map<String, dynamic> content;

  const EcgLearnLesson({
    required this.slug,
    required this.position,
    required this.title,
    required this.short,
    required this.icon,
    required this.tone,
    required this.content,
  });

  factory EcgLearnLesson.fromJson(dynamic raw) {
    final m = raw is Map ? Map<String, dynamic>.from(raw) : <String, dynamic>{};
    return EcgLearnLesson(
      slug: '${m['slug'] ?? ''}',
      position: (m['position'] as num?)?.toInt() ?? 0,
      title: '${m['title'] ?? ''}',
      short: '${m['short'] ?? ''}',
      icon: '${m['icon'] ?? 'pulse'}',
      tone: '${m['tone'] ?? 'blue'}',
      content: m['content'] is Map ? Map<String, dynamic>.from(m['content'] as Map) : const {},
    );
  }
}

class EcgLearnBundle {
  final Map<String, dynamic> home;
  final List<EcgLearnLesson> lessons;
  /// slot → signed image URL.
  final Map<String, String> images;

  const EcgLearnBundle({required this.home, required this.lessons, required this.images});

  EcgLearnLesson? lesson(String slug) {
    for (final l in lessons) {
      if (l.slug == slug) return l;
    }
    return null;
  }

  /// The lesson after [slug], wrapping to the first (source: "Next module").
  EcgLearnLesson? next(String slug) {
    if (lessons.isEmpty) return null;
    final i = lessons.indexWhere((l) => l.slug == slug);
    return lessons[(i + 1) % lessons.length];
  }

  String homeText(String key, [String fallback = '']) {
    final v = home[key];
    return v is String && v.isNotEmpty ? v : fallback;
  }

  Map<String, dynamic> get markComplete =>
      home['markComplete'] is Map ? Map<String, dynamic>.from(home['markComplete'] as Map) : const {};
}

/// Thrown inside the fetch so a "needs plan" answer is not saved on the phone.
class EcgLearnNeedsPlan extends EcgNeedsPlan {
  const EcgLearnNeedsPlan();
}

class EcgLearnRepository {
  final ApiClient _client;
  EcgLearnRepository(this._client);

  Future<EcgLearnBundle> load() async {
    final raw = await keptPerVersion('ecg_learn', () async {
      final data = (await _client.dio.get('/student/ecg/learn')).data;
      if (data is Map && data['needsPlan'] == true) throw const EcgLearnNeedsPlan();
      return data;
    }, needsPlan: true);
    final m = raw is Map ? Map<String, dynamic>.from(raw) : <String, dynamic>{};
    return EcgLearnBundle(
      home: m['home'] is Map ? Map<String, dynamic>.from(m['home'] as Map) : const {},
      lessons: ((m['lessons'] as List?) ?? const []).map(EcgLearnLesson.fromJson).toList(),
      images: m['images'] is Map
          ? (m['images'] as Map).map((k, v) => MapEntry('$k', '$v'))
          : const {},
    );
  }
}

final ecgLearnRepositoryProvider = Provider<EcgLearnRepository>(
  (ref) => EcgLearnRepository(ref.read(apiClientProvider)),
);

final ecgLearnProvider = FutureProvider<EcgLearnBundle>(
  (ref) {
    ecgFollowAccount(ref);
    return ref.read(ecgLearnRepositoryProvider).load();
  },
  retry: ecgRetry,
);

// ── completed ticks: on this phone only (decision D6, no request) ──────────
// One key per signed-in student, so two accounts on one phone keep their own.

String _completedKey(String? userId) => 'ecg_learn_completed_v1_${userId ?? 'anon'}';

class EcgLearnProgress extends Notifier<Set<String>> {
  late String _key;

  @override
  Set<String> build() {
    _key = _completedKey(ref.watch(authControllerProvider.select((s) => s.user?.id)));
    _load();
    return <String>{};
  }

  Future<void> _load() async {
    final key = _key;
    final prefs = await SharedPreferences.getInstance();
    if (key == _key) state = (prefs.getStringList(key) ?? const []).toSet();
  }

  /// Returns false when the lesson was already completed (source toast text).
  Future<bool> markComplete(String slug) async {
    if (state.contains(slug)) return false;
    state = {...state, slug};
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_key, state.toList());
    return true;
  }
}

final ecgLearnProgressProvider = NotifierProvider<EcgLearnProgress, Set<String>>(EcgLearnProgress.new);
