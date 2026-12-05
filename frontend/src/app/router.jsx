import { Suspense, lazy, memo, useEffect, useLayoutEffect, useState } from 'react';
import { Navigate, RouterProvider, createBrowserRouter, useLocation } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyRoute } from '../shared/auth/RouteGate.jsx';
import { AppRouteError } from './AppRouteError.jsx';
import { AppErrorBoundary } from './AppErrorBoundary.jsx';
import { AppFrame } from './AppFrame.jsx';
import { useAuthStore } from '../shared/stores/authStore.js';
import { isStaffUser, userHasPermissions } from '../shared/auth/roleAccess.js';
import { detectPlatform } from '../shared/platform/detect.js';
import { getRouterBasename, normalizeLegacyBuildPath } from '../shared/platform/config.js';
import { configureRoutePreloaders } from './routePreloading.js';
import { peekGestureCommitPop, clearGestureCommitPop } from '../shared/routing/routeTransitionContext.js';
import { LAUNCH_FLAGS } from '../shared/config/launchFlags.js';
import { LoginPage } from '../surfaces/website/auth/LoginPage.jsx';

const PLATFORM = detectPlatform();
const ROUTER_BASENAME = getRouterBasename(PLATFORM);

normalizeLegacyBuildPath(PLATFORM);

function lazyNamed(loader, exportName) {
  const Component = lazy(() =>
    loader().then((module) => ({ default: module[exportName] }))
  );
  Component.preload = loader;
  return Component;
}

const LandingPage  = lazyNamed(() => import('../surfaces/website/pages/LandingPage.jsx'),               'LandingPage');
const RegisterPage = lazyNamed(() => import('../surfaces/website/auth/RegisterPage.jsx'),       'RegisterPage');
const ForgotPasswordPage = lazyNamed(() => import('../surfaces/website/auth/ForgotPasswordPage.jsx'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyNamed(() => import('../surfaces/website/auth/ResetPasswordPage.jsx'), 'ResetPasswordPage');
const VerifyEmailPage = lazyNamed(() => import('../surfaces/website/auth/VerifyEmailPage.jsx'), 'VerifyEmailPage');
const WelcomePage = lazyNamed(() => import('../surfaces/app/student/welcome/WelcomePage.jsx'), 'WelcomePage');
const TermsPage    = lazyNamed(() => import('../surfaces/website/pages/TermsPage.jsx'),                  'TermsPage');
const PrivacyPolicyPage = lazyNamed(() => import('../surfaces/website/pages/PrivacyPolicyPage.jsx'),     'PrivacyPolicyPage');
const RefundPolicyPage = lazyNamed(() => import('../surfaces/website/pages/RefundPolicyPage.jsx'),       'RefundPolicyPage');
const CookiePolicyPage = lazyNamed(() => import('../surfaces/website/pages/CookiePolicyPage.jsx'),       'CookiePolicyPage');
const DeleteAccountPage = lazyNamed(() => import('../surfaces/website/pages/DeleteAccountPage.jsx'),      'DeleteAccountPage');
const SupportPage = lazyNamed(() => import('../surfaces/website/pages/SupportPage.jsx'),                  'SupportPage');
const TryPage = lazyNamed(() => import('../surfaces/website/pages/TryPage.jsx'), 'TryPage');
const ErpmPage = lazyNamed(() => import('../surfaces/website/pages/ErpmPage.jsx'), 'ErpmPage');
const FinalMbbsPage = lazyNamed(() => import('../surfaces/website/pages/FinalMbbsPage.jsx'), 'FinalMbbsPage');

const AdminDashboardPage = lazyNamed(() => import('../surfaces/admin/pages/dashboard/AdminDashboardPage.jsx'), 'AdminDashboardPage');
const QuizzesPage = lazyNamed(() => import('../surfaces/admin/pages/quizzes/QuizzesPage.jsx'), 'QuizzesPage');
const QuizBuilderPage = lazyNamed(() => import('../surfaces/admin/pages/quizzes/QuizBuilderPage.jsx'), 'QuizBuilderPage');
const QuizSetImportPage = lazyNamed(() => import('../surfaces/admin/pages/quizzes/QuizSetImportPage.jsx'), 'QuizSetImportPage');
const AdminSubscriptionsPage = lazyNamed(() => import('../surfaces/admin/pages/subscriptions/AdminSubscriptionsPage.jsx'), 'AdminSubscriptionsPage');
const AdminFinancePage = lazyNamed(() => import('../surfaces/admin/pages/finance/AdminFinancePage.jsx'), 'AdminFinancePage');
const AdminAnalyticsPage = lazyNamed(() => import('../surfaces/admin/pages/analytics/AdminAnalyticsPage.jsx'), 'AdminAnalyticsPage');
const QuestionsPage = lazyNamed(() => import('../surfaces/admin/pages/questions/QuestionsPage.jsx'), 'QuestionsPage');
const AdminQuestionReportsPage = lazyNamed(() => import('../surfaces/admin/pages/questions/AdminQuestionReportsPage.jsx'), 'AdminQuestionReportsPage');
const BulkQuestionInputPage = lazyNamed(() => import('../surfaces/admin/pages/questions/BulkQuestionInputPage.jsx'), 'BulkQuestionInputPage');
const StructurePage = lazyNamed(() => import('../surfaces/admin/pages/structure/StructurePage.jsx'), 'StructurePage');
const UsersPage = lazyNamed(() => import('../surfaces/admin/pages/users/UsersPage.jsx'), 'UsersPage');
const AdminStudentDetailPage = lazyNamed(() => import('../surfaces/admin/pages/users/AdminStudentDetailPage.jsx'), 'AdminStudentDetailPage');
const AdminRolesPage = lazyNamed(() => import('../surfaces/admin/pages/roles/AdminRolesPage.jsx'), 'AdminRolesPage');
const AdminSettingsPage = lazyNamed(() => import('../surfaces/admin/pages/settings/AdminSettingsPage.jsx'), 'AdminSettingsPage');
const AdminAnnouncementsPage = lazyNamed(() => import('../surfaces/admin/pages/announcements/AdminAnnouncementsPage.jsx'), 'AdminAnnouncementsPage');
const AdminReportsPage = lazyNamed(() => import('../surfaces/admin/pages/reports/AdminReportsPage.jsx'), 'AdminReportsPage');
const StudentDashboardPage = lazyNamed(() => import('../surfaces/app/student/dashboard/StudentDashboardPage.jsx'), 'StudentDashboardPage');
const StudentCoursesPage = lazyNamed(() => import('../surfaces/app/student/courses/StudentCoursesPage.jsx'), 'StudentCoursesPage');
const CourseDetailPage = lazyNamed(() => import('../surfaces/app/student/courses/CourseDetailPage.jsx'), 'CourseDetailPage');
const StudentBillingPage = lazyNamed(() => import('../surfaces/app/student/billing/StudentBillingPage.jsx'), 'StudentBillingPage');
const StudentCheckoutPage = lazyNamed(() => import('../surfaces/app/student/billing/StudentCheckoutPage.jsx'), 'StudentCheckoutPage');
const BookmarksPage = lazyNamed(() => import('../surfaces/app/student/bookmarks/BookmarksPage.jsx'), 'BookmarksPage');
const StudentNotificationsPage = lazyNamed(() => import('../surfaces/app/student/notifications/StudentNotificationsPage.jsx'), 'StudentNotificationsPage');
const StudyPlannerPage = lazyNamed(() => import('../surfaces/app/student/planner/StudyPlannerPage.jsx'), 'StudyPlannerPage');
const StudentFlashcardsPage = lazyNamed(() => import('../surfaces/app/student/flashcards/StudentFlashcardsPage.jsx'), 'StudentFlashcardsPage');
const StudentStudyPage = lazyNamed(() => import('../surfaces/app/student/study/StudentStudyPage.jsx'), 'StudentStudyPage');
const DrugRandomizerPage = lazyNamed(() => import('../surfaces/app/student/drugs/DrugRandomizerPage.jsx'), 'DrugRandomizerPage');
const AdminDrugsPage = lazyNamed(() => import('../surfaces/admin/pages/drugs/AdminDrugsPage.jsx'), 'AdminDrugsPage');
const EcgPage = lazyNamed(() => import('../surfaces/app/student/ecg/EcgPage.jsx'), 'EcgPage');
const EcgTopicPage = lazyNamed(() => import('../surfaces/app/student/ecg/EcgTopicPage.jsx'), 'EcgTopicPage');
const EcgQuizPage = lazyNamed(() => import('../surfaces/app/student/ecg/EcgQuizPage.jsx'), 'EcgQuizPage');
const AdminEcgPage = lazyNamed(() => import('../surfaces/admin/pages/ecg/AdminEcgPage.jsx'), 'AdminEcgPage');
const AuscultationPage = lazyNamed(() => import('../surfaces/app/student/auscultation/AuscultationPage.jsx'), 'AuscultationPage');
const AuscTopicPage = lazyNamed(() => import('../surfaces/app/student/auscultation/AuscTopicPage.jsx'), 'AuscTopicPage');
const AuscQuizPage = lazyNamed(() => import('../surfaces/app/student/auscultation/AuscQuizPage.jsx'), 'AuscQuizPage');
const AdminAuscultationPage = lazyNamed(() => import('../surfaces/admin/pages/auscultation/AdminAuscultationPage.jsx'), 'AdminAuscultationPage');
const AdminOscePage = lazyNamed(() => import('../surfaces/admin/pages/osce/AdminOscePage.jsx'), 'AdminOscePage');
const AiNotesPage = lazyNamed(() => import('../surfaces/app/student/ai-notes/AiNotesPage.jsx'), 'AiNotesPage');
const AiNotesListPage = lazyNamed(() => import('../surfaces/app/student/ai-notes/AiNotesListPage.jsx'), 'AiNotesListPage');
const AdminAiNotesEditorPage = lazyNamed(() => import('../surfaces/admin/pages/ai-notes/AdminAiNotesEditorPage.jsx'), 'AdminAiNotesEditorPage');
const StudentQuizzesPage = lazyNamed(() => import('../surfaces/app/student/quizzes/StudentQuizzesPage.jsx'), 'StudentQuizzesPage');
const TakeQuizPage = lazyNamed(() => import('../surfaces/app/student/quizzes/TakeQuizPage.jsx'), 'TakeQuizPage');
const PracticeReviewPage = lazyNamed(() => import('../surfaces/app/student/results/PracticeReviewPage.jsx'), 'PracticeReviewPage');
const ResultPage = lazyNamed(() => import('../surfaces/app/student/results/ResultPage.jsx'), 'ResultPage');
const ResultsListPage = lazyNamed(() => import('../surfaces/app/student/results/ResultsListPage.jsx'), 'ResultsListPage');
const ReviewPage = lazyNamed(() => import('../surfaces/app/student/results/ReviewPage.jsx'), 'ReviewPage');
const DashboardPage = lazyNamed(() => import('../shared/pages/DashboardPage.jsx'), 'DashboardPage');
const NotFoundPage = lazyNamed(() => import('../shared/pages/NotFoundPage.jsx'), 'NotFoundPage');
const LaunchModePreviewPage = lazyNamed(() => import('../shared/launch/LaunchModePreviewPage.jsx'), 'LaunchModePreviewPage');
const AiQuizGeneratorPage = lazyNamed(() => import('../surfaces/website/ai/AiQuizGeneratorPage.jsx'), 'AiQuizGeneratorPage');
const ProfilePage = lazyNamed(() => import('../shared/account/ProfilePage.jsx'), 'ProfilePage');
const PanelLayout = lazyNamed(() => import('../shared/layout/PanelLayout.jsx'), 'PanelLayout');
const StudentPanelLayout = lazyNamed(() => import('../shared/layout/StudentPanelLayout.jsx'), 'StudentPanelLayout');

const commonRoutePreloaders = new Map([
  ['/profile', ProfilePage.preload],
]);

const roleRoutePreloaders = {
  admin: new Map([
    ['/dashboard', AdminDashboardPage.preload],
    ['/structure', StructurePage.preload],
    ['/questions', QuestionsPage.preload],
    ['/questions/bulk', BulkQuestionInputPage.preload],
    ['/quizzes', QuizzesPage.preload],
    ['/quizzes/new', QuizBuilderPage.preload],
    ['/subscriptions', AdminSubscriptionsPage.preload],
    ['/finance', AdminFinancePage.preload],
    ['/analytics', AdminAnalyticsPage.preload],
    ['/users', UsersPage.preload],
    ['/announcements', AdminAnnouncementsPage.preload],
    ['/reports', AdminReportsPage.preload],
    ['/settings', AdminSettingsPage.preload],
  ]),
  student: new Map([
    ['/dashboard', StudentDashboardPage.preload],
    ['/courses', StudentCoursesPage.preload],
    ['/notifications', StudentNotificationsPage.preload],
    ['/study', StudentStudyPage.preload],
    ['/drugs', DrugRandomizerPage.preload],
    ['/ecg', EcgPage.preload],
    ['/auscultation', AuscultationPage.preload],
    ['/planner', StudyPlannerPage.preload],
    ['/lessons', AiNotesListPage.preload],
    ['/ai-notes', AiNotesListPage.preload],
    ['/flashcards', StudentFlashcardsPage.preload],
    ['/quizzes', StudentQuizzesPage.preload],
    ['/exams', StudentQuizzesPage.preload],
    ['/results', ResultsListPage.preload],
    ['/bookmarks', BookmarksPage.preload],
    ['/subscriptions', StudentBillingPage.preload],
  ]),
};

function dynamicRoutePreloader(path) {
  const cleanPath = String(path || '')
    .split('#')[0]
    .split('?')[0]
    .replace(/^\/(?:admin|app|student)(?=\/|$)/, '') || '/dashboard';

  if (/^\/quizzes\/\d+$/.test(cleanPath)) return TakeQuizPage.preload;
  if (/^\/quizzes\/\d+\/practice-review$/.test(cleanPath)) return PracticeReviewPage.preload;
  if (/^\/results\/\d+$/.test(cleanPath)) return ResultPage.preload;
  if (/^\/review\/\d+$/.test(cleanPath)) return ReviewPage.preload;
  if (/^\/courses\/\d+$/.test(cleanPath)) return CourseDetailPage.preload;
  if (/^\/(?:ai-notes|lessons)\/\d+$/.test(cleanPath)) return AiNotesPage.preload;
  if (/^\/study\/lesson\/\d+$/.test(cleanPath)) return AiNotesPage.preload;
  return null;
}

configureRoutePreloaders({ commonRoutePreloaders, roleRoutePreloaders, dynamicRoutePreloader });

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);

  return prefersReducedMotion;
}

// Latched after the app's very first route reveal. The first reveal coincides
// with React's initial mount + first route commit; animating opacity on this
// full-viewport wrapper forces WebKit to allocate and recomposite a full-screen
// group buffer every frame while the main thread is already saturated, which is
// the 2-3s startup FPS clamp seen on Safari (Blink absorbs it, so Chrome is
// fine). The first paint sits behind the boot background, so skipping only that
// first fade is imperceptible while removing the expensive op from startup.
let hasRevealedOnce = false;

const RouteReveal = memo(function RouteReveal({ children }) {
  const location = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();
  // A native swipe-back commit already animated the transition imperatively;
  // skip the panel fade for that one destination render so it doesn't flash in
  // over the tearing-down drag layers (peek now, clear in the effect below).
  const suppressForGesturePop = peekGestureCommitPop();
  const shouldAnimateReveal =
    !prefersReducedMotion && hasRevealedOnce && !suppressForGesturePop;
  const routeRevealClassName = [
    'lms-route-reveal',
    'motion-smooth',
    shouldAnimateReveal && 'animate-panelRouteFade',
  ].filter(Boolean).join(' ');

  useLayoutEffect(() => {
    if (typeof document === 'undefined') return undefined;
    hasRevealedOnce = true;
    clearGestureCommitPop();
    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled) return;
      window.__lmsRouteReady = true;
      document.dispatchEvent(new CustomEvent('lms:route-ready', {
        detail: {
          pathname: location.pathname,
          search: location.search,
          routeKey: `${location.pathname}${location.search}`,
        },
      }));
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [location.pathname, location.search]);

  return (
    <div className={routeRevealClassName}>
      {children}
    </div>
  );
});

// Route fallback loader (#4): student app only, shown only if the next page
// chunk isn't ready within ~200ms (so fast/cached routes never flash it).
// Spinner + destination page name, derived from the (already-committed) route.
const STUDENT_ROUTE_NAMES = {
  '/app/dashboard': 'Study Hub',
  '/app/courses': 'Courses',
  '/app/quizzes': 'Q-Bank',
  '/app/exams': 'Exams',
  '/app/results': 'Results',
  '/app/ai-notes': 'Lessons',
  '/app/lessons': 'Lessons',
  '/app/flashcards': 'Flashcards',
  '/app/planner': 'Planner',
  '/app/study': 'Study',
  '/app/drugs': 'Drug Randomizer',
  '/app/ecg': 'ECG',
  '/app/auscultation': 'Auscultation',
  '/admin/osce': 'OSCE Clinical',
  '/app/bookmarks': 'Saved',
  '/app/notifications': 'Notifications',
  '/app/subscriptions': 'Subscriptions',
  '/app/profile': 'Profile',
};

function routeFallbackName(pathname) {
  if (STUDENT_ROUTE_NAMES[pathname]) return STUDENT_ROUTE_NAMES[pathname];
  // dynamic detail routes
  if (/^\/app\/courses\/\d+/.test(pathname)) return 'Course';
  if (/^\/app\/(?:ai-notes|lessons)\/\d+/.test(pathname) || /^\/app\/study\/lesson\/\d+/.test(pathname)) return 'Lesson';
  if (/^\/app\/quizzes\/\d+/.test(pathname) || /^\/app\/exams\/\d+/.test(pathname)) return 'Quiz';
  if (/^\/app\/results\/\d+/.test(pathname)) return 'Result';
  // nearest known section
  const match = Object.keys(STUDENT_ROUTE_NAMES).find((p) => pathname.startsWith(p));
  return match ? STUDENT_ROUTE_NAMES[match] : '';
}

function RouteFallback() {
  const location = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), 200);
    return () => window.clearTimeout(timer);
  }, []);

  // Student app only — admin/website keep the blank fallback.
  if (!location.pathname.startsWith('/app/') || !show) {
    return null;
  }

  const name = routeFallbackName(location.pathname);
  return (
    <div
      className="lms-route-fallback grid min-h-[55dvh] place-items-center gap-3 px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <span
        className="size-6 animate-spin rounded-full border-2 border-line-soft border-t-brand-primary motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span className="text-[13px] font-semibold text-ink-soft">
        {name ? `Loading ${name}…` : 'Loading…'}
      </span>
    </div>
  );
}

function withSuspense(element, fallback = <RouteFallback />) {
  return (
    <AppErrorBoundary>
      <Suspense fallback={fallback}>
        <RouteReveal>{element}</RouteReveal>
      </Suspense>
    </AppErrorBoundary>
  );
}

function withLayoutSuspense(element) {
  return (
    <AppErrorBoundary>
      <Suspense fallback={null}>
        {element}
      </Suspense>
    </AppErrorBoundary>
  );
}

function RoleSwitch({ admin, student, adminPermissions = [] }) {
  const user = useAuthStore((state) => state.user);
  if (isStaffUser(user)) {
    if (adminPermissions.length && !userHasPermissions(user, adminPermissions)) {
      return <Navigate to={roleHomePath(user)} replace />;
    }
    return admin;
  }
  return student;
}

function LegacyStudentLessonsRedirect() {
  const location = useLocation();
  const targetPath = location.pathname.replace('/ai-notes', '/lessons');
  return <Navigate to={`${targetPath}${location.search}${location.hash}`} replace />;
}

function roleHomePath(user) {
  if (isStaffUser(user)) return '/admin/dashboard';
  if (user?.role === 'student' && user.status !== 'active') return '/pending';
  return '/dashboard';
}

function prefixRolePath(path, user) {
  const normalized = path && path !== '/' ? path : '/dashboard';
  const cleanPath = normalized.replace(/^\/(?:admin|student|app)(?=\/|$)/, '') || '/dashboard';
  const prefix = isStaffUser(user) ? '/admin' : '';
  return `${prefix}${cleanPath}`;
}

function LegacyRoleRedirect({ targetPath = '' }) {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrating = useAuthStore((state) => state.isHydrating);
  const location = useLocation();

  if (isHydrating) return null;

  if (!isAuthenticated || !user) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/auth/login?from=${encodeURIComponent(from)}`} replace />;
  }

  return <Navigate to={`${prefixRolePath(targetPath || location.pathname, user)}${location.search}${location.hash}`} replace />;
}

function RoleHomeRedirect() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrating = useAuthStore((state) => state.isHydrating);
  const location = useLocation();

  if (isHydrating) return null;

  if (!isAuthenticated || !user) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/auth/login?from=${encodeURIComponent(from)}`} replace />;
  }

  return <Navigate to={roleHomePath(user)} replace />;
}

const adminPanelRoutes = [
  {
    index: true,
    element: <Navigate to="dashboard" replace />,
  },
  {
    path: 'dashboard',
    element: withSuspense(<AdminDashboardPage />),
  },
  {
    path: 'profile',
    element: withSuspense(<ProfilePage />),
  },
  {
    path: 'courses',
    element: <Navigate to="/admin/structure" replace />,
  },
  {
    path: 'structure',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
        <StructurePage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'users',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['students.manage']}>
        <UsersPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'users/:userId',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['students.manage']}>
        <AdminStudentDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'roles',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['students.manage']}>
        <AdminRolesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'questions',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['questions.manage']}>
        <QuestionsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'questions/bulk',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['questions.manage']}>
        <BulkQuestionInputPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'question-reports',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['questions.manage']}>
        <AdminQuestionReportsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'quizzes',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['quizzes.manage']}>
        <QuizzesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'quizzes/import-sets',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['quizzes.manage', 'questions.manage']}>
        <QuizSetImportPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'quizzes/new',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['quizzes.manage']}>
        <QuizBuilderPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'quizzes/:quizId/edit',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['quizzes.manage']}>
        <QuizBuilderPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'subscriptions',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['subscriptions.manage']}>
        <AdminSubscriptionsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'finance',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['subscriptions.manage', 'reports.view']}>
        <AdminFinancePage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'analytics',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['subscriptions.manage', 'reports.view']}>
        <AdminAnalyticsPage />
      </ProtectedRoute>
    ),
  },
  {
    // The separate Lessons list was merged into Structure (lessons live under
    // course → subject → topic; search, add, publish/hide are there).
    path: 'ai-notes',
    element: <Navigate to="/admin/structure" replace />,
  },
  {
    path: 'ai-notes/:id',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
        <AdminAiNotesEditorPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'ai',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['ai.manage']} notFound>
        <AiQuizGeneratorPage
          engineKey="gemini"
          generatorLabel="Gemini"
          heroEyebrow="AI Question Builder"
          heroTitle="Gemini Quiz Generator"
          heroDescription="Generate draft SBA and True/False questions, review the output, and save approved items into the LMS question bank."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: 'ai/gemini',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['ai.manage']} notFound>
        <AiQuizGeneratorPage
          engineKey="gemini"
          generatorLabel="Gemini"
          heroEyebrow="AI Question Builder"
          heroTitle="Gemini Quiz Generator"
          heroDescription="Generate draft SBA and True/False questions, review the output, and save approved items into the LMS question bank."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: 'ai/chatgpt',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['ai.manage']} notFound>
        <AiQuizGeneratorPage
          engineKey="openai"
          generatorLabel="ChatGPT"
          heroEyebrow="AI Question Builder"
          heroTitle="ChatGPT Quiz Generator"
          heroDescription="Generate draft SBA and True/False questions, review the output, and save approved items into the LMS question bank."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: 'announcements',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['notifications.manage']}>
        <AdminAnnouncementsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'reports',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['reports.view']}>
        <AdminReportsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'drugs',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
        <AdminDrugsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'ecg',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
        <AdminEcgPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'auscultation',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
        <AdminAuscultationPage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'osce',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
        <AdminOscePage />
      </ProtectedRoute>
    ),
  },
  {
    path: 'settings',
    element: withSuspense(
      <ProtectedRoute role="admin" requiredPermissions={['settings.manage']}>
        <AdminSettingsPage />
      </ProtectedRoute>
    ),
  },
];

const studentPanelRoutes = [
  {
    index: true,
    element: <Navigate to="dashboard" replace />,
  },
  {
    path: 'dashboard',
    element: withSuspense(<StudentDashboardPage />),
  },
  {
    path: 'pending',
    element: withSuspense(
      <DashboardPage
        title="Awaiting approval"
        subtitle="Approval Pending"
        cards={[
          { kicker: 'Pending', title: 'Approval required', text: 'Students stay here until an admin marks the account active.' },
        ]}
      />
    ),
  },
  {
    path: 'profile',
    element: withSuspense(<ProfilePage />),
  },
  {
    path: 'courses',
    element: withSuspense(<StudentCoursesPage />),
  },
  {
    path: 'courses/:courseId',
    element: withSuspense(<CourseDetailPage />, null),
  },
  {
    path: 'quizzes',
    element: withSuspense(<StudentQuizzesPage pageMode="practice" />),
  },
  {
    path: 'exams',
    element: withSuspense(<StudentQuizzesPage pageMode="exam" />),
  },
  {
    path: 'quizzes/:quizId/practice-review',
    element: withSuspense(<PracticeReviewPage />),
  },
  {
    path: 'quizzes/:quizId',
    element: withSuspense(<TakeQuizPage />),
  },
  {
    path: 'subscriptions/checkout/:planId',
    element: withSuspense(<StudentCheckoutPage />),
  },
  {
    path: 'subscriptions',
    element: withSuspense(<StudentBillingPage />),
  },
  {
    path: 'billing',
    element: <Navigate to="../subscriptions" replace />,
  },
  {
    path: 'bookmarks',
    element: withSuspense(<BookmarksPage />),
  },
  {
    path: 'notifications',
    element: withSuspense(<StudentNotificationsPage />),
  },
  {
    path: 'study',
    element: withSuspense(<StudentStudyPage />),
  },
  {
    path: 'planner',
    element: withSuspense(<StudyPlannerPage />),
  },
  {
    path: 'flashcards',
    element: withSuspense(<StudentFlashcardsPage />),
  },
  {
    path: 'drugs',
    element: LAUNCH_FLAGS.drugs ? withSuspense(<DrugRandomizerPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'ecg',
    element: LAUNCH_FLAGS.ecg ? withSuspense(<EcgPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'ecg/topic/:id',
    element: LAUNCH_FLAGS.ecg ? withSuspense(<EcgTopicPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'ecg/quiz',
    element: LAUNCH_FLAGS.ecg ? withSuspense(<EcgQuizPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'auscultation',
    element: LAUNCH_FLAGS.auscultation ? withSuspense(<AuscultationPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'auscultation/topic/:id',
    element: LAUNCH_FLAGS.auscultation ? withSuspense(<AuscTopicPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'auscultation/quiz',
    element: LAUNCH_FLAGS.auscultation ? withSuspense(<AuscQuizPage />) : <Navigate to="../dashboard" replace />,
  },
  {
    path: 'study/lesson/:lessonId',
    element: withSuspense(<AiNotesPage />, null),
  },
  {
    path: 'ai-notes',
    element: <LegacyStudentLessonsRedirect />,
  },
  {
    path: 'ai-notes/:id',
    element: <LegacyStudentLessonsRedirect />,
  },
  {
    path: 'lessons',
    element: withSuspense(<AiNotesListPage routeBase="/lessons" headerTitle="Lessons" />),
  },
  {
    path: 'lessons/:id',
    element: withSuspense(<AiNotesPage />, null),
  },
  {
    path: 'results',
    element: withSuspense(<ResultsListPage />),
  },
  {
    path: 'results/:attemptId',
    element: withSuspense(<ResultPage />),
  },
  {
    path: 'review/:attemptId',
    element: withSuspense(<ReviewPage />),
  },
];

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppFrame />,
    errorElement: <AppRouteError />,
    children: [
      {
        index: true,
        element: withSuspense(PLATFORM.isNative ? <RoleHomeRedirect /> : <LandingPage />),
      },
      {
        path: 'login',
        element: withSuspense(
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'register',
        element: withSuspense(
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'auth/login',
        element: withSuspense(
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'auth/register',
        element: withSuspense(
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'auth/forgot-password',
        element: withSuspense(
          <PublicOnlyRoute>
            <ForgotPasswordPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'auth/reset-password',
        element: withSuspense(
          <PublicOnlyRoute>
            <ResetPasswordPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'auth/verify-email',
        element: withSuspense(
          <PublicOnlyRoute>
            <VerifyEmailPage />
          </PublicOnlyRoute>
        ),
      },
      {
        // New email sign-up: welcome screen once, after the code (2026-11-20).
        path: 'welcome',
        element: withSuspense(
          <ProtectedRoute role="student" allowPending>
            <WelcomePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'terms',
        element: withSuspense(<TermsPage />),
      },
      {
        path: 'privacy-policy',
        element: withSuspense(<PrivacyPolicyPage />),
      },
      {
        path: 'refund-policy',
        element: withSuspense(<RefundPolicyPage />),
      },
      {
        path: 'cookie-policy',
        element: withSuspense(<CookiePolicyPage />),
      },
      {
        path: 'delete-account',
        element: withSuspense(<DeleteAccountPage />),
      },
      {
        path: 'support',
        element: withSuspense(<SupportPage />),
      },
      {
        // 10.21: public free samples — one lesson, three questions, one flashcard.
        path: 'try',
        element: withSuspense(<TryPage />),
      },
      {
        // Public ERPM page (docs/SEO.md S3), linked from the site footer.
        path: 'erpm',
        element: withSuspense(<ErpmPage />),
      },
      {
        // Public Final MBBS page (docs/SEO.md S7), linked from the site footer.
        path: 'final-mbbs',
        element: withSuspense(<FinalMbbsPage />),
      },
      {
        path: 'launch-preview/:mode',
        element: withSuspense(<LaunchModePreviewPage />),
      },
      { path: 'ai/gemini',  element: <Navigate to="/admin/ai/gemini"  replace /> },
      { path: 'ai/chatgpt', element: <Navigate to="/admin/ai/chatgpt" replace /> },
      { path: 'ai',         element: <Navigate to="/admin/ai/gemini"  replace /> },
      {
        path: 'admin',
        element: withLayoutSuspense(
          <ProtectedRoute role="admin">
            <PanelLayout />
          </ProtectedRoute>
        ),
        children: adminPanelRoutes,
      },
      {
        path: 'app',
        element: withLayoutSuspense(
          <ProtectedRoute role="student" allowPending>
            <StudentPanelLayout />
          </ProtectedRoute>
        ),
        children: studentPanelRoutes,
      },
      {
        element: withLayoutSuspense(
          <ProtectedRoute allowPending>
            <StudentPanelLayout />
          </ProtectedRoute>
        ),
        children: [
          {
            path: 'dashboard',
            element: (
              <ProtectedRoute>
                <RoleSwitch
                  admin={withSuspense(<AdminDashboardPage />)}
                  student={withSuspense(<StudentDashboardPage />)}
                />
              </ProtectedRoute>
            ),
          },
          {
            path: 'pending',
            element: (
              <ProtectedRoute role="student" allowPending>
                {withSuspense(
                  <DashboardPage
                    title="Awaiting approval"
                    subtitle="Approval Pending"
                    cards={[
                      { kicker: 'Pending', title: 'Approval required', text: 'Students stay here until an admin marks the account active.' },
                    ]}
                  />
                )}
              </ProtectedRoute>
            ),
          },
          {
            path: 'profile',
            element: (
              <ProtectedRoute>
                {withSuspense(<ProfilePage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'courses',
            element: (
              <ProtectedRoute>
                <RoleSwitch
                  admin={<Navigate to="/admin/structure" replace />}
                  student={withSuspense(<StudentCoursesPage />)}
                  adminPermissions={['content.manage']}
                />
              </ProtectedRoute>
            ),
          },
          {
            path: 'courses/:courseId',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<CourseDetailPage />, null)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'structure',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['content.manage']}>
                {withSuspense(<StructurePage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'users',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['students.manage']}>
                {withSuspense(<UsersPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'users/:userId',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['students.manage']}>
                {withSuspense(<AdminStudentDetailPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'questions',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['questions.manage']}>
                {withSuspense(<QuestionsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'questions/bulk',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['questions.manage']}>
                {withSuspense(<BulkQuestionInputPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'question-reports',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['questions.manage']}>
                {withSuspense(<AdminQuestionReportsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'quizzes',
            element: (
              <ProtectedRoute>
                <RoleSwitch
                  admin={withSuspense(<QuizzesPage />)}
                  student={withSuspense(<StudentQuizzesPage pageMode="practice" />)}
                  adminPermissions={['quizzes.manage']}
                />
              </ProtectedRoute>
            ),
          },
          {
            path: 'exams',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<StudentQuizzesPage pageMode="exam" />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'quizzes/new',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['quizzes.manage']}>
                {withSuspense(<QuizBuilderPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'quizzes/:quizId/edit',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['quizzes.manage']}>
                {withSuspense(<QuizBuilderPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'quizzes/:quizId/practice-review',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<PracticeReviewPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'quizzes/:quizId',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<TakeQuizPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'subscriptions/checkout/:planId',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<StudentCheckoutPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'subscriptions',
            element: (
              <ProtectedRoute>
                <RoleSwitch
                  admin={withSuspense(<AdminSubscriptionsPage />)}
                  student={withSuspense(<StudentBillingPage />)}
                  adminPermissions={['subscriptions.manage']}
                />
              </ProtectedRoute>
            ),
          },
          {
            path: 'finance',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['subscriptions.manage', 'reports.view']}>
                {withSuspense(<AdminFinancePage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'analytics',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['subscriptions.manage', 'reports.view']}>
                {withSuspense(<AdminAnalyticsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'billing',
            element: <Navigate to="/subscriptions" replace />,
          },
          {
            path: 'bookmarks',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<BookmarksPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'notifications',
            element: (
              <ProtectedRoute>
                {withSuspense(<StudentNotificationsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'study',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<StudentStudyPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'planner',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<StudyPlannerPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'flashcards',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<StudentFlashcardsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'study/lesson/:lessonId',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<AiNotesPage />, null)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'ai-notes',
            element: (
              <ProtectedRoute>
                <RoleSwitch
                  admin={<Navigate to="/admin/structure" replace />}
                  student={<LegacyStudentLessonsRedirect />}
                  adminPermissions={['content.manage']}
                />
              </ProtectedRoute>
            ),
          },
          {
            path: 'lessons',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<AiNotesListPage routeBase="/lessons" headerTitle="Lessons" />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'ai-notes/:id',
            element: (
              <ProtectedRoute>
                <RoleSwitch
                  admin={withSuspense(<AdminAiNotesEditorPage />)}
                  student={<LegacyStudentLessonsRedirect />}
                  adminPermissions={['content.manage']}
                />
              </ProtectedRoute>
            ),
          },
          {
            path: 'lessons/:id',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<AiNotesPage />, null)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'results',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<ResultsListPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'results/:attemptId',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<ResultPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'review/:attemptId',
            element: (
              <ProtectedRoute role="student">
                {withSuspense(<ReviewPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'announcements',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['notifications.manage']}>
                {withSuspense(<AdminAnnouncementsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'reports',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['reports.view']}>
                {withSuspense(<AdminReportsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'settings',
            element: (
              <ProtectedRoute role="admin" requiredPermissions={['settings.manage']}>
                {withSuspense(<AdminSettingsPage />)}
              </ProtectedRoute>
            ),
          },
        ],
      },
      {
        path: 'student',
        element: <LegacyRoleRedirect />,
      },
      {
        path: 'student/*',
        element: <LegacyRoleRedirect />,
      },
      {
        path: '*',
        element: withSuspense(<NotFoundPage />),
      },
    ],
  },
], {
  basename: ROUTER_BASENAME,
});

export function AppRouter() {
  return <RouterProvider router={router} />;
}
