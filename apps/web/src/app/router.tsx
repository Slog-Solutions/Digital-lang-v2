import { lazy, Suspense, type ComponentType } from 'react';
import { createHashRouter, Navigate } from 'react-router-dom';
import { RootErrorBoundary } from './RootErrorBoundary';
import { LoginPage } from '../features/auth/LoginPage';
import { ProtectedRoute } from './ProtectedRoute';
import { TRANSLATION_ENABLED } from '../lib/features';
import { getRuntimeConfig } from '../lib/runtime-config';

function lazyRoute<TModule extends Record<string, unknown>>(
  loader: () => Promise<TModule>,
  exportName: keyof TModule,
) {
  const LazyComponent = lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] as ComponentType<object> };
  });

  return function LazyRouteElement() {
    return (
      <Suspense fallback={<div className="min-h-dvh bg-student-canvas" aria-busy="true" />}>
        <LazyComponent />
      </Suspense>
    );
  };
}

const TeacherLayout = lazyRoute(() => import('./TeacherLayout'), 'TeacherLayout');
const LabOverviewPage = lazyRoute(() => import('../features/lab/LabOverviewPage'), 'LabOverviewPage');
const ClassControlPage = lazyRoute(() => import('../features/lab/ClassControlPage'), 'ClassControlPage');
const BatchesPage = lazyRoute(() => import('../features/admin/BatchesPage'), 'BatchesPage');
const BatchDetailPage = lazyRoute(() => import('../features/admin/BatchDetailPage'), 'BatchDetailPage');
const UsersPage = lazyRoute(() => import('../features/admin/UsersPage'), 'UsersPage');
const RoundTableMonitorPage = lazyRoute(() => import('../features/teacher/round-table/RoundTableMonitorPage'), 'RoundTableMonitorPage');
const SessionBuilderPage = lazyRoute(() => import('../features/teacher/SessionBuilderPage'), 'SessionBuilderPage');
const MyClassesPage = lazyRoute(() => import('../features/teacher/MyClassesPage'), 'MyClassesPage');
const ClassDetailPage = lazyRoute(() => import('../features/teacher/ClassDetailPage'), 'ClassDetailPage');
const ExercisesPage = lazyRoute(() => import('../features/exercises/ExercisesPage'), 'ExercisesPage');
const ExerciseDetailPage = lazyRoute(() => import('../features/exercises/ExerciseDetailPage'), 'ExerciseDetailPage');
const StudyLibraryPage = lazyRoute(() => import('../features/courseware/StudyLibraryPage'), 'StudyLibraryPage');
const TranslationPage = lazyRoute(() => import('../features/translation/TranslationPage'), 'TranslationPage');
const GradebookPage = lazyRoute(() => import('../features/gradebook/GradebookPage'), 'GradebookPage');
const ReportsPage = lazyRoute(() => import('../features/reports/ReportsPage'), 'ReportsPage');
const StudentReportsPage = lazyRoute(() => import('../features/student-reports/StudentReportsPage'), 'StudentReportsPage');
const StudentReportCardPage = lazyRoute(() => import('../features/student-reports/StudentReportCardPage'), 'StudentReportCardPage');
const ClassRecordingsPage = lazyRoute(() => import('../features/recordings/ClassRecordingsPage'), 'ClassRecordingsPage');
const StudentConsole = lazyRoute(() => import('../features/student/StudentConsole'), 'StudentConsole');
const PronunciationAuthoringPage = lazyRoute(() => import('../features/exercises/PronunciationAuthoringPage'), 'PronunciationAuthoringPage');
const PronunciationReviewPage = lazyRoute(() => import('../features/exercises/PronunciationReviewPage'), 'PronunciationReviewPage');
const PronunciationTestsPage = lazyRoute(() => import('../features/exercises/PronunciationTestsPage'), 'PronunciationTestsPage');
const PronunciationTestResultsPage = lazyRoute(() => import('../features/exercises/PronunciationTestResultsPage'), 'PronunciationTestResultsPage');
const CreateAssignmentPage = lazyRoute(() => import('../features/assignments/CreateAssignmentPage'), 'CreateAssignmentPage');
const AssignmentResultsPage = lazyRoute(() => import('../features/assignments/AssignmentResultsPage'), 'AssignmentResultsPage');
const LiveTestBoardPage = lazyRoute(() => import('../features/teacher/tests/LiveTestBoardPage'), 'LiveTestBoardPage');
const ContentExercisesPage = lazyRoute(() => import('../features/content/ContentExercisesPage'), 'ContentExercisesPage');
const ContentExerciseReportPage = lazyRoute(() => import('../features/content/ContentExerciseReportPage'), 'ContentExerciseReportPage');

/**
 * createHashRouter — works byte-identically under app:// (Electron),
 * http:// (dev/browser) and any future file:// without server rewrites
 * (design doc §1.4). Upgrade path to BrowserRouter exists once the
 * desktop app:// handler grows an index.html fallback; not needed yet.
 *
 * `/student` is deliberately NOT behind a human login. Design doc §3.7 /
 * "Zero login friction": the STATION is the identity (machineGuid →
 * Station row), not a per-user account — a real seat must boot straight
 * into its console with no credentials typed. Gating it with
 * ProtectedRoute was a real bug caught in this pass: it meant the
 * student runtime (control socket, remote-control listener, broadcast
 * subscription) never even connected until a human "logged in" as a
 * student, which contradicts the whole point and silently broke
 * server-initiated features like remote control on an idle seat.
 *
 * All teacher/admin pages nest under one TeacherLayout (sidebar + a
 * shared ADMIN|TEACHER ProtectedRoute) instead of each page repeating
 * both — see TeacherLayout's own doc comment. The LMS admin pages
 * (batches, users) nest an additional ADMIN-only ProtectedRoute one
 * level deeper, since TEACHER can reach the layout but not these routes.
 */
export const router = createHashRouter([
  {
    path: '/',
    errorElement: <RootErrorBoundary />,
    element: <Navigate to={getRuntimeConfig().platform === 'desktop' ? '/student' : '/login'} replace />,
  },
  { path: '/login', errorElement: <RootErrorBoundary />, element: <LoginPage /> },
  {
    element: (
      <ProtectedRoute roles={['ADMIN', 'TEACHER']}>
        <TeacherLayout />
      </ProtectedRoute>
    ),
    errorElement: <RootErrorBoundary />,
    children: [
      { path: '/dashboard', element: <LabOverviewPage /> },
      { path: '/class-control', element: <ClassControlPage /> },
      {
        path: '/admin/batches',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <BatchesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/batches/:id',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <BatchDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/users',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <UsersPage />
          </ProtectedRoute>
        ),
      },
      // TEACHER-only: an ADMIN creates and manages classes on the Batches
      // pages above (explicit code + key), so the sidebar hides this pair
      // for them too rather than bouncing them to /login.
      {
        path: '/classes',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <MyClassesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/classes/:id',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <ClassDetailPage />
          </ProtectedRoute>
        ),
      },
      { path: '/sessions', element: <SessionBuilderPage /> },
      { path: '/sessions/:sessionId/round-table', element: <RoundTableMonitorPage /> },
      // The Media Library was merged into the Study Library page (Files tab).
      { path: '/media', element: <Navigate to="/study-library?tab=files" replace /> },
      { path: '/exercises', element: <ExercisesPage /> },
      { path: '/exercises/:id', element: <ExerciseDetailPage /> },
      { path: '/pronunciation', element: <PronunciationAuthoringPage /> },
      { path: '/pronunciation/:id/review', element: <PronunciationReviewPage /> },
      { path: '/pronunciation-tests', element: <PronunciationTestsPage /> },
      { path: '/pronunciation-tests/:id', element: <PronunciationTestResultsPage /> },
      // "Create Assignment": vocabulary | writing | listening (see assignment-kinds.ts).
      { path: '/assignments', element: <Navigate to="/assignments/vocabulary" replace /> },
      { path: '/assignments/:kind', element: <CreateAssignmentPage /> },
      { path: '/assignments/:kind/:id', element: <AssignmentResultsPage /> },
      // SPEC-mcq-test-timed-reveal.md §7.3 — a launched vocabulary test's
      // live board, keyed by the ActivityInstance id (not a session/group id).
      { path: '/tests/live/:instanceId', element: <LiveTestBoardPage /> },
      { path: '/study-library', element: <StudyLibraryPage /> },
      ...(TRANSLATION_ENABLED ? [{ path: '/speech-translation', element: <TranslationPage /> }] : []),
      // Ser 4 Content Exercise: ready-made + publisher content, grade/level-wise.
      { path: '/content-exercises', element: <ContentExercisesPage /> },
      { path: '/content-exercises/:id', element: <ContentExerciseReportPage /> },
      { path: '/gradebook', element: <GradebookPage /> },
      { path: '/reports', element: <ReportsPage /> },
      // Per-class roster of every student's results, and one student's full report card.
      { path: '/student-reports', element: <StudentReportsPage /> },
      { path: '/student-reports/:studentId', element: <StudentReportCardPage /> },
      { path: '/recordings', element: <ClassRecordingsPage /> },
    ],
  },
  { path: '/student', errorElement: <RootErrorBoundary />, element: <StudentConsole /> },
]);
