import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../theme/motion.dart';
import '../state/auth_controller.dart';
import '../state/onboarding.dart';
import '../features/onboarding/splash_page.dart';
import '../features/onboarding/welcome_page.dart';
import '../features/onboarding/profile_setup_page.dart';
import '../features/auth/login_page.dart';
import '../features/auth/register_page.dart';
import '../features/auth/forgot_password_page.dart';
import '../features/auth/reset_password_page.dart';
import '../features/auth/verify_email_page.dart';
import '../features/onboarding/pending_page.dart';
import '../features/results/review_page.dart';
import '../features/lessons/lesson_canvas_page.dart';
import '../features/shell/app_shell.dart';
import '../features/dashboard/dashboard_page.dart';
import '../features/courses/courses_page.dart';
import '../features/courses/course_detail_page.dart';
import '../features/quizzes/quizzes_page.dart';
import '../features/quizzes/quiz_course_page.dart';
import '../features/quizzes/take_quiz_page.dart';
import '../features/quizzes/exam_complete_page.dart';
import '../features/results/results_page.dart';
import '../features/results/result_detail_page.dart';
import '../features/flashcards/flashcards_page.dart';
import '../features/flashcards/review_session_page.dart';
import '../features/study/study_hub_page.dart';
import '../features/lessons/lessons_list_page.dart';
import '../features/lessons/lessons_course_detail_page.dart';
import '../features/profile/profile_page.dart';
import '../features/profile/edit_profile_page.dart';
import '../features/profile/change_password_page.dart';
import '../features/notifications/notifications_page.dart';
import '../features/bookmarks/bookmarks_page.dart';
import '../features/planner/planner_page.dart';
import '../features/subscriptions/subscriptions_page.dart';
import '../features/drugs/drug_randomizer_page.dart';
import '../features/ecg/ecg_page.dart';
import '../features/ecg/ecg_topic_page.dart';
import '../features/ecg/ecg_practice_page.dart';
import '../features/ecg/ecg_real_quiz_page.dart';
import '../features/ecg/learn/ecg_learn_page.dart';
import '../features/auscultation/auscultation_page.dart';
import '../features/osce/osce_page.dart';
import '../features/osce/osce_case_page.dart';
import '../features/osce/osce_long_case_page.dart';
import '../features/osce/osce_body_map_page.dart';
import '../features/auscultation/auscultation_topic_page.dart';
import '../features/auscultation/auscultation_quiz_page.dart';
import '../features/personal_notes/personal_notes_page.dart';
import '../features/personal_notes/personal_note_canvas_page.dart';
import '../features/personal_flashcards/personal_deck_page.dart';
import '../features/personal_flashcards/personal_review_page.dart';
import '../config/launch_flags.dart';

final goRouterProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier<int>(0);
  ref.listen(authControllerProvider, (_, _) => refresh.value++);
  ref.listen(onboardingSeenProvider, (_, _) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: refresh,
    // Lets the shell know when a pushed detail screen is popped, so lists
    // refresh with any changes made inside (see AppShell.didPopNext).
    observers: [appRouteObserver],
    redirect: (context, state) {
      // Gated dev preview: build with --dart-define=PREVIEW=true to browse
      // any /app route without auth (for screenshots). Off by default.
      if (const bool.fromEnvironment('PREVIEW')) return null;
      final auth = ref.read(authControllerProvider);
      final seen = ref.read(onboardingSeenProvider);
      final loc = state.matchedLocation;

      if (auth.isHydrating) return loc == '/splash' ? null : '/splash';

      final atWelcome = loc == '/welcome';
      final atAuth = loc.startsWith('/auth');

      if (!auth.isAuthenticated) {
        if (!seen) return atWelcome ? null : '/welcome';
        if (!atAuth) return '/auth/login';
        return null;
      }
      // Signed in with nothing to greet them by — ask once, then never again.
      // After the auth redirect below, so it cannot strand anyone on a route
      // they are not allowed to be on.
      final user = auth.user;
      final atSetup = loc == '/welcome/profile';
      // Asked when the ACCOUNT is new, which only the server can know. This
      // used to read a SharedPreferences flag, and being device-local it got
      // the common case backwards: the same student signing in on a second
      // phone — or after a reinstall — was welcomed as new all over again,
      // because that handset had never stored an answer.
      //
      // The server sets the flag only in the branch that CREATES a user from an
      // Apple or Google sign-in, and clears it as soon as the question is
      // answered. So: a first-ever social sign-in is asked; every later sign-in
      // anywhere is not; and a second, genuinely new account on the same phone
      // is asked again, which is right — a new account is a new person.
      final needsSetup = user?.needsProfileSetup ?? false;
      if (needsSetup) return atSetup ? null : '/welcome/profile';
      // Deliberately NOT bouncing off /welcome/profile when it is not needed.
      // That guard was how the screen used to exit, and it also made the route
      // impossible to open on purpose — every visit was thrown to the
      // dashboard before it drew. The page sends itself on now.

      if (atWelcome || atAuth || loc == '/splash') return '/app/dashboard';

      // A tool switched off for this release is not reachable, not merely
      // unlisted. Hiding its entry point does not close its route: restored
      // navigation state, a notification, a stale deep link, or a push() left
      // behind in another screen would all still land on a hidden page. The
      // routes stay declared below so nothing has to be unpicked and put back.
      if (LaunchFlags.isHidden(loc)) return '/app/dashboard';
      return null;
    },
    routes: [
      GoRoute(
        path: '/splash',
        pageBuilder: (c, s) => fadePage(key: s.pageKey, child: const SplashPage()),
      ),
      GoRoute(
        path: '/welcome',
        pageBuilder: (c, s) => fadePage(key: s.pageKey, child: const WelcomePage()),
      ),
      GoRoute(
        path: '/welcome/profile',
        pageBuilder: (c, s) =>
            fadePage(key: s.pageKey, child: const ProfileSetupPage()),
      ),
      GoRoute(
        path: '/auth/login',
        pageBuilder: (c, s) => slidePage(key: s.pageKey, child: const LoginPage()),
      ),
      GoRoute(
        path: '/auth/register',
        pageBuilder: (c, s) => slidePage(key: s.pageKey, child: const RegisterPage()),
      ),
      GoRoute(
        path: '/auth/forgot-password',
        pageBuilder: (c, s) =>
            slidePage(key: s.pageKey, child: const ForgotPasswordPage()),
      ),
      GoRoute(
        path: '/auth/reset-password',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: ResetPasswordPage(
              token: s.uri.queryParameters['token'] ?? ''),
        ),
      ),
      GoRoute(
        path: '/auth/verify-email',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: VerifyEmailPage(
            email: s.uri.queryParameters['email'] ?? '',
            devCode: s.extra as String?,
          ),
        ),
      ),
      GoRoute(
        path: '/app/pending',
        pageBuilder: (c, s) =>
            fadePage(key: s.pageKey, child: const PendingPage()),
      ),
      GoRoute(
        path: '/app/canvas',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: LessonCanvasPage(lessonId: s.uri.queryParameters['lessonId'] ?? '1'),
        ),
      ),
      // study -> lesson -> full native AI notes
      GoRoute(
        path: '/app/study/lesson/:lessonId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: LessonCanvasPage(lessonId: s.pathParameters['lessonId']!),
        ),
      ),

      // Focus-mode (full-screen) routes — no app nav.
      GoRoute(
        path: '/app/courses/:courseId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
              body: CourseDetailPage(courseId: s.pathParameters['courseId']!)),
        ),
      ),
      GoRoute(
        path: '/app/flashcards/review',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: ReviewSessionPage(
            noteIdsCsv: s.uri.queryParameters['notes'] ?? '',
            title: s.uri.queryParameters['title'] ?? 'Review',
          ),
        ),
      ),
      GoRoute(
        path: '/app/osce/body-map',
        pageBuilder: (c, s) => slidePage(key: s.pageKey, child: const OsceBodyMapPage()),
      ),
      GoRoute(
        path: '/app/osce/course/:courseId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: OsceSubjectsPage(
            courseId: int.tryParse(s.pathParameters['courseId'] ?? '') ?? 0,
            courseTitle: s.extra is String ? s.extra as String : '',
          ),
        ),
      ),
      GoRoute(
        path: '/app/osce/subject/:topicId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: OsceStationsPage(
            topicId: int.tryParse(s.pathParameters['topicId'] ?? '') ?? 0,
            subjectTitle: s.extra is String ? s.extra as String : '',
          ),
        ),
      ),
      GoRoute(
        path: '/app/osce/:slug',
        pageBuilder: (c, s) {
          // Short = examination-led, long = history-led. The list passes the
          // type so we don't have to fetch the case twice to find out.
          final isLong = s.extra == 'long' || s.uri.queryParameters['type'] == 'long';
          final slug = s.pathParameters['slug']!;
          return slidePage(
            key: s.pageKey,
            child: isLong ? OsceLongCasePage(slug: slug) : OsceCasePage(slug: slug),
          );
        },
      ),
      GoRoute(
        path: '/app/my-flashcards/:deckId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: PersonalDeckPage(
            deckId: s.pathParameters['deckId']!,
            title: s.uri.queryParameters['title'] ?? 'My Deck',
          ),
        ),
      ),
      GoRoute(
        path: '/app/my-flashcards/:deckId/review',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: PersonalReviewPage(
            deckId: s.pathParameters['deckId']!,
            title: s.uri.queryParameters['title'] ?? 'Review',
          ),
        ),
      ),
      GoRoute(
        path: '/app/qbank/course/:courseId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
            body: QuizCoursePage(
              courseId: s.pathParameters['courseId']!,
              examMode: s.uri.queryParameters['exam'] == '1',
            ),
          ),
        ),
      ),
      GoRoute(
        path: '/app/quizzes/:quizId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: TakeQuizPage(
            quizId: s.pathParameters['quizId']!,
            examMode: s.uri.queryParameters['exam'] == '1',
            questionId: s.uri.queryParameters['questionId'],
          ),
        ),
      ),
      GoRoute(
        path: '/app/exam-complete/:attemptId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: ExamCompletePage(attemptId: s.pathParameters['attemptId']!),
        ),
      ),
      GoRoute(
        path: '/app/results/:attemptId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
              body:
                  ResultDetailPage(attemptId: s.pathParameters['attemptId']!)),
        ),
      ),
      GoRoute(
        path: '/app/lessons/course/:courseKey',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
            body: LessonsCourseDetailPage(
                courseKey: s.pathParameters['courseKey']!),
          ),
        ),
      ),
      GoRoute(
        path: '/app/lessons/:noteId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: LessonCanvasPage(lessonId: s.pathParameters['noteId']!),
        ),
      ),
      GoRoute(
        path: '/app/review/:attemptId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
              body: ReviewPage(attemptId: s.pathParameters['attemptId']!)),
        ),
      ),
      GoRoute(
        // The two learning tiles on the ECG hub — the same topic list, split.
        path: '/app/ecg/topics/:group',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: EcgTopicsPage(
            group: EcgGroupX.fromSlug(s.pathParameters['group']),
          ),
        ),
      ),
      GoRoute(
        path: '/app/ecg/topic/:topicId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
              body: EcgTopicPage(
                  topicId: int.tryParse(s.pathParameters['topicId'] ?? '') ?? 0)),
        ),
      ),
      // ECG Learn: the interactive lessons list and one lesson.
      GoRoute(
        path: '/app/ecg/learn',
        pageBuilder: (c, s) => slidePage(key: s.pageKey, child: const EcgLearnPage()),
      ),
      GoRoute(
        path: '/app/ecg/learn/:slug',
        pageBuilder: (c, s) => slidePage(key: s.pageKey, child: EcgLessonPage(slug: s.pathParameters['slug']!)),
      ),
      // Quick Quiz: real ECGs + Learn strips, 4 choices (2026-12-01).
      GoRoute(
        path: '/app/ecg/quiz',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: const Scaffold(body: EcgRealQuizPage()),
        ),
      ),
      // Practice Cases: pick a topic (or All), then look → reveal.
      GoRoute(
        path: '/app/ecg/practice',
        pageBuilder: (c, s) => slidePage(key: s.pageKey, child: const Scaffold(body: EcgPracticeTopicsPage())),
      ),
      GoRoute(
        path: '/app/ecg/practice/:topicId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(body: EcgPracticeSessionPage(
            topicId: int.tryParse(s.pathParameters['topicId'] ?? '') ?? 0,
            startCardId: int.tryParse(s.uri.queryParameters['start'] ?? ''),
          )),
        ),
      ),
      GoRoute(
        path: '/app/auscultation/topic/:topicId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
              body: AuscultationTopicPage(
                  topicId: int.tryParse(s.pathParameters['topicId'] ?? '') ?? 0)),
        ),
      ),
      GoRoute(
        path: '/app/auscultation/quiz',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: Scaffold(
              body: AuscultationQuizPage(
                  category: s.uri.queryParameters['category'] == 'lung' ? 'lung' : 'heart')),
        ),
      ),

      GoRoute(
        path: '/app/my-notes/:noteId',
        pageBuilder: (c, s) => slidePage(
          key: s.pageKey,
          child: PersonalNoteCanvasPage(
            noteId: s.pathParameters['noteId']!,
            title: Uri.decodeComponent(s.uri.queryParameters['title'] ?? 'My Note'),
            initialPageCount: int.tryParse(s.uri.queryParameters['pages'] ?? '1') ?? 1,
          ),
        ),
      ),

      // Primary destinations — wrapped in the responsive shell.
      ShellRoute(
        builder: (context, state, child) =>
            AppShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: '/app/dashboard',
            pageBuilder: (c, s) =>
                fadePage(key: s.pageKey, child: const DashboardPage()),
          ),
          GoRoute(
            path: '/app/courses',
            pageBuilder: (c, s) =>
                fadePage(key: s.pageKey, child: const CoursesPage()),
          ),
          GoRoute(
            path: '/app/quizzes',
            pageBuilder: (c, s) => fadePage(
                key: s.pageKey, child: const QuizzesPage(examMode: false)),
          ),
          GoRoute(
            path: '/app/exams',
            pageBuilder: (c, s) => fadePage(
                key: s.pageKey, child: const QuizzesPage(examMode: true)),
          ),
          GoRoute(
            path: '/app/study',
            pageBuilder: (c, s) =>
                fadePage(key: s.pageKey, child: const StudyHubPage()),
          ),
          GoRoute(
            path: '/app/results',
            pageBuilder: (c, s) =>
                fadePage(key: s.pageKey, child: const ResultsPage()),
          ),
          GoRoute(
            path: '/app/flashcards',
            pageBuilder: (c, s) =>
                studyToolPage(c,
                    key: s.pageKey,
                    chrome: false,
                    child: const FlashcardsPage()),
          ),
          GoRoute(
            path: '/app/drugs',
            pageBuilder: (c, s) => studyToolPage(c,
                key: s.pageKey, child: const DrugRandomizerPage()),
          ),
          GoRoute(
            path: '/app/ecg',
            pageBuilder: (c, s) =>
                studyToolPage(c,
                    key: s.pageKey, chrome: false, child: const EcgPage()),
          ),
          GoRoute(
            path: '/app/auscultation',
            pageBuilder: (c, s) => studyToolPage(c,
                key: s.pageKey,
                    chrome: false,
                    child: const AuscultationPage()),
          ),
          GoRoute(
            path: '/app/osce',
            pageBuilder: (c, s) =>
                studyToolPage(c, key: s.pageKey, child: const OscePage()),
          ),
          GoRoute(
            path: '/app/lessons',
            pageBuilder: (c, s) =>
                studyToolPage(c,
                    key: s.pageKey,
                    chrome: false,
                    child: const LessonsListPage()),
          ),
          GoRoute(
            path: '/app/planner',
            pageBuilder: (c, s) =>
                studyToolPage(c,
                    key: s.pageKey, chrome: false, child: const PlannerPage()),
          ),
          GoRoute(
            path: '/app/bookmarks',
            pageBuilder: (c, s) =>
                studyToolPage(c,
                    key: s.pageKey, chrome: false, child: const BookmarksPage()),
          ),
          GoRoute(
            path: '/app/notifications',
            pageBuilder: (c, s) =>
                slidePage(key: s.pageKey, child: const NotificationsPage()),
          ),
          GoRoute(
            path: '/app/subscriptions',
            pageBuilder: (c, s) =>
                slidePage(key: s.pageKey, child: const SubscriptionsPage()),
          ),
          GoRoute(
            path: '/app/profile',
            pageBuilder: (c, s) =>
                slidePage(key: s.pageKey, child: const ProfilePage()),
          ),
          GoRoute(
            path: '/app/profile/edit',
            pageBuilder: (c, s) =>
                slidePage(key: s.pageKey, child: const EditProfilePage()),
          ),
          GoRoute(
            path: '/app/profile/password',
            pageBuilder: (c, s) =>
                slidePage(key: s.pageKey, child: const ChangePasswordPage()),
          ),
          GoRoute(
            path: '/app/my-notes',
            pageBuilder: (c, s) => studyToolPage(c,
                key: s.pageKey,
                child: const PersonalNotesPage(),
                chrome: false),
          ),
          GoRoute(
            // A real pushed route, not a same-page state swap, so opening a
            // folder gets the native slide-in and edge swipe-back like every
            // other detail screen — the same route mechanism `slidePage` /
            // `studyToolPage` gives lessons, notes and quizzes.
            path: '/app/my-notes/folder/:folderId',
            pageBuilder: (c, s) => studyToolPage(c,
                key: s.pageKey,
                child: PersonalNotesPage(folderId: s.pathParameters['folderId']),
                chrome: false),
          ),
          GoRoute(
            path: '/app/my-flashcards',
            pageBuilder: (c, s) => studyToolPage(c,
                key: s.pageKey, chrome: false, child: const FlashcardsPage(initialMine: true)),
          ),
        ],
      ),
    ],
  );
});
