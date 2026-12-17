import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bookmark,
  Check,
  ClipboardList,
  Compass,
  Gamepad2,
  Globe,
  GraduationCap,
  Headphones,
  Mic,
  Route,
  School,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { StationControlClient } from '../../lib/station-control-client';
import { stationApi } from '../../lib/station-api';
import { batchesApi } from '../../lib/batches-api';
import { englishCourseApi } from '../../lib/english-course-api';
import { learningApi } from '../../lib/learning-api';
import { queryKeys } from '../../lib/query-keys';
import type { StudentSessionUser } from '../../stores/student-session-store';
import languageLabImg from '../../assets/language-lab.jpg';
import weekendPlansImg from '../../assets/weekend_plans.png';
import type { StudentSection } from './StudentDrawer';
import { DesktopHomeView } from './desktop/DesktopHomeView';
import { isStudentDesktop } from './useStudentDesktopTheme';
import { useStudyLibrary } from './use-study-library';
import { LanguageFlag } from './dashboard/LanguageFlag';
import {
  FEATURED_LANGUAGES,
  buildPersistedStudentSnapshot,
  type VerifiedLanguageItem,
} from './dashboard/student-catalog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

function formatDue(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/**
 * Redesigned student dashboard landing page following the Digital Language Lab
 * visual architecture while preserving real offline station, classroom, course,
 * assignment, study-library, and streak/activity telemetry.
 */
export function StudentHome({
  control,
  student,
  liveClass,
  active,
  onNavigate,
  onOpenSpeakingLanguage,
}: {
  control: StationControlClient;
  student: StudentSessionUser;
  liveClass: { id: string; title: string; teacherName: string } | null;
  active: boolean;
  onNavigate: (section: StudentSection) => void;
  onOpenSpeakingLanguage: (loecsenKey: string | null) => void;
}) {
  const desktopMode = isStudentDesktop();
  const [selectedLangKey, setSelectedLangKey] = useState<string>('english');

  const germanProgress = useQuery({
    queryKey: queryKeys.learningProgress('german-lab'),
    queryFn: () => learningApi.courseProgress('german-lab', control.getToken()).catch(() => undefined),
    enabled: desktopMode && active,
  });

  const classes = useQuery({ queryKey: queryKeys.myClasses, queryFn: batchesApi.mine });
  const assignments = useQuery({
    queryKey: queryKeys.studentAssignments,
    queryFn: () => stationApi.myAssignments(control.getToken()),
  });
  const library = useStudyLibrary(control, { active });
  const catalog = useQuery({
    queryKey: queryKeys.englishCourseCatalog,
    queryFn: () => englishCourseApi.catalog(control.getToken()),
    enabled: active,
  });
  const courseProgress = useQuery({
    queryKey: queryKeys.englishCourseProgress,
    queryFn: () => englishCourseApi.progress(control.getToken()),
    enabled: active,
  });
  const activityEvents = useQuery({
    queryKey: queryKeys.studentActivityEvents,
    queryFn: () => stationApi.myActivityEvents(control.getToken()).catch(() => []),
    enabled: active,
  });

  const wasActive = useRef(active);
  useEffect(() => {
    if (active && !wasActive.current) {
      void classes.refetch();
      void assignments.refetch();
      void catalog.refetch();
      void courseProgress.refetch();
      void activityEvents.refetch();
    }
    wasActive.current = active;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const assignmentRows = assignments.data ?? [];
  const todo = assignmentRows.filter((row) => !row.latestAttempt);
  const doneAssignments = assignmentRows.length - todo.length;
  const nextDue = todo
    .map((row) => row.assignment.dueAt)
    .filter((d): d is string => !!d)
    .sort()[0];

  const libraryModules = library.data?.modules ?? [];
  const moduleCount = libraryModules.length;
  const exerciseCount = libraryModules.reduce((n, m) => n + m.exercises.length, 0);
  const fileCount = libraryModules.reduce((n, m) => n + m.materials.length, 0) + (library.data?.files.length ?? 0);
  const classCount = classes.data?.length ?? 0;

  const serverDates = useMemo(
    () => (activityEvents.data ?? []).map((e) => e.occurredAt),
    [activityEvents.data],
  );

  const snapshot = useMemo(
    () =>
      buildPersistedStudentSnapshot({
        student,
        catalog: catalog.data,
        courseProgress: courseProgress.data,
        activityDatesFromServer: serverDates,
      }),
    [student, catalog.data, courseProgress.data, serverDates],
  );

  function handleSelectLanguage(lang: VerifiedLanguageItem) {
    setSelectedLangKey(lang.key);
    if (lang.key === 'english') {
      onNavigate('language-lab');
      return;
    }
    if (lang.key === 'german') {
      onNavigate('german-lab');
      return;
    }
    onOpenSpeakingLanguage(lang.loecsenKey ?? null);
  }

  if (desktopMode) {
    return (
      <DesktopHomeView
        student={student}
        snapshot={snapshot}
        assignments={assignments.data}
        assignmentsLoading={assignments.isPending}
        classesCount={(classes.data ?? []).length}
        courseProgress={courseProgress.data}
        catalogTracks={catalog.data}
        germanProgress={germanProgress.data}
        activityDatesFromServer={serverDates}
        onNavigate={onNavigate}
        onOpenLanguage={handleSelectLanguage}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl space-y-6">
      {/* 1. HERO BANNER */}
      <section
        aria-label="Welcome banner"
        className="relative overflow-hidden rounded-card border border-student-border bg-student-sidebar text-student-primary-ink"
      >
        <img
          src={languageLabImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-student-sidebar via-student-sidebar/90 to-student-sidebar/45"
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-student-sidebar-border bg-student-sidebar-surface/90 px-3 py-1 text-xs font-medium text-student-soft">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Your Personal Language Companion</span>
            </span>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-student-primary-ink sm:text-3xl">
                Learn Languages, Unlock New Opportunities
              </h2>
              <p className="text-sm leading-relaxed text-student-sidebar-ink/85">
                Build confidence, improve communication, and practise speaking, listening, and reading at your own pace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                onClick={() => onNavigate(snapshot.resume.targetSection)}
                className="gap-2 bg-student-primary text-student-primary-ink hover:bg-student-primary-hover"
              >
                <span>{snapshot.resume.hasStarted ? 'Continue Learning' : 'Start Learning'}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigate('browse-languages')}
                className="border-student-sidebar-border bg-student-sidebar-surface/90 text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-student-primary-ink"
              >
                Explore Languages
              </Button>
            </div>
          </div>

          <div className="hidden text-right lg:block">
            <p className="text-lg font-semibold italic tracking-tight text-student-primary-ink/90">
              Learn Today…
            </p>
            <p className="text-lg font-semibold italic tracking-tight text-student-soft">
              Lead Tomorrow…
            </p>
          </div>
        </div>
      </section>

      {/* 2. CHOOSE A LANGUAGE */}
      <section aria-labelledby="choose-language-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-control bg-student-soft text-student-primary">
              <Globe className="h-4 w-4" />
            </span>
            <div>
              <h2 id="choose-language-heading" className="text-base font-semibold text-student-ink">
                Choose a Language
              </h2>
              <p className="text-xs text-student-muted">
                Open your English or German course workspace, practise speaking phrases across 54 languages, or play interactive Language Games
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => onNavigate('browse-languages')} className="gap-1.5">
            <span>View All Languages</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {FEATURED_LANGUAGES.map((lang) => {
            const selected = selectedLangKey === lang.key;
            return (
              <button
                key={lang.key}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectLanguage(lang)}
                className={cn(
                  'group relative flex flex-col items-center gap-2.5 rounded-card border bg-student-card p-3.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  selected
                    ? 'border-student-primary bg-student-soft/40'
                    : 'border-student-border hover:border-student-primary/50 hover:bg-student-soft/20',
                )}
              >
                {selected && (
                  <span
                    className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-student-primary text-student-primary-ink"
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" />
                  </span>
                )}
                <LanguageFlag code={lang.flagCode} />
                <div className="min-w-0 space-y-1">
                  <p className="truncate text-sm font-semibold text-student-ink">{lang.name}</p>
                  <span
                    className={cn(
                      'inline-block rounded-pill px-2 py-0.5 text-[11px] font-medium',
                      lang.availability === 'full-course'
                        ? 'bg-student-soft text-student-primary'
                        : lang.availability === 'course-workspace'
                          ? 'bg-student-soft text-student-primary'
                          : 'bg-muted text-student-muted',
                    )}
                  >
                    {lang.tagline}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. CONTINUE LEARNING + QUICK ACTIONS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 7 cols: Continue Learning */}
        <Card className="flex flex-col justify-between border-student-border bg-student-card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-student-primary" />
              <h2 className="text-base font-semibold text-student-ink">Continue Learning</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('my-courses')}
              className="text-xs font-medium text-student-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View My Courses
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-control border border-student-border bg-muted sm:w-44">
                <img
                  src={weekendPlansImg}
                  alt={snapshot.resume.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-pill bg-student-sidebar/85 px-2.5 py-0.5 text-[11px] font-semibold text-student-primary-ink">
                  {snapshot.resume.cefrBadge}
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-base font-semibold leading-snug text-student-ink">
                  {snapshot.resume.title}
                </h3>
                {catalog.isPending && !snapshot.resume.hasStarted ? (
                  <p className="text-xs text-student-muted">Loading course progress…</p>
                ) : (
                  <p className="text-xs font-medium text-student-primary">
                    {snapshot.resume.percent}% Complete · {snapshot.resume.completedCount} of {snapshot.resume.totalCount}{' '}
                    {snapshot.resume.unitLabel}
                  </p>
                )}
                <p className="line-clamp-2 text-xs leading-relaxed text-student-muted">
                  {snapshot.resume.subtitle}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-student-primary transition-all"
                  style={{ width: `${snapshot.resume.percent}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  size="sm"
                  onClick={() => onNavigate(snapshot.resume.targetSection)}
                  className="gap-1.5 bg-student-primary text-student-primary-ink hover:bg-student-primary-hover"
                >
                  <span>{snapshot.resume.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
                <button
                  type="button"
                  onClick={() => onNavigate('course')}
                  className="text-xs font-medium text-student-muted hover:text-student-ink hover:underline"
                >
                  Open CEFR Skill Tracks
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* Right 5 cols: Quick Actions */}
        <Card className="lg:col-span-5 border-student-border bg-student-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Zap className="h-4 w-4 text-student-primary" />
            <h2 className="text-base font-semibold text-student-ink">Quick Actions</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('listening')}
              className="flex flex-col items-center justify-center gap-2 rounded-control border border-student-border bg-student-canvas p-4 text-center transition-colors hover:border-student-primary/50 hover:bg-student-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-student-card text-status-info border border-student-border">
                <Headphones className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-student-ink">Practice Listening</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pronunciation')}
              className="flex flex-col items-center justify-center gap-2 rounded-control border border-student-border bg-student-soft/70 p-4 text-center transition-colors hover:border-student-primary/50 hover:bg-student-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-student-card text-student-primary border border-student-border">
                <Mic className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-student-ink">Speak &amp; Record</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('language-games')}
              className="flex flex-col items-center justify-center gap-2 rounded-control border border-student-border bg-student-canvas p-4 text-center transition-colors hover:border-student-primary/50 hover:bg-student-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-student-card text-student-primary border border-student-border">
                <Gamepad2 className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-student-ink">Play Games</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="flex flex-col items-center justify-center gap-2 rounded-control border border-student-border bg-student-canvas p-4 text-center transition-colors hover:border-student-primary/50 hover:bg-student-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-student-card text-status-pending border border-student-border">
                <ClipboardList className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-student-ink">Take a Quiz</span>
            </button>
          </div>
        </Card>
      </div>

      {/* 4. CLASSROOM, ASSIGNMENTS & STUDY MATERIAL OVERVIEW */}
      <section aria-label="Classroom and study resources" className="grid gap-4 md:grid-cols-3">
        {/* Live Class & My Classes */}
        <Card className="flex flex-col justify-between border-student-border bg-student-card p-5">
          <div>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-2">
                <School className="h-4 w-4 text-student-primary" />
                <CardTitle className="text-base">Classroom</CardTitle>
              </div>
              {liveClass && <Badge variant="success">Live</Badge>}
            </CardHeader>
            <CardContent className="space-y-1.5">
              {liveClass ? (
                <p className="text-sm text-student-ink">
                  In class: <span className="font-semibold">{liveClass.title}</span>
                  <span className="block text-xs text-student-muted">{liveClass.teacherName}</span>
                </p>
              ) : (
                <p className="text-sm text-student-muted">Not in a live class right now.</p>
              )}
              <p className="text-xs text-student-muted">
                {classes.isPending
                  ? 'Loading your classes…'
                  : classCount === 0
                    ? "You haven't joined a class yet."
                    : `Enrolled in ${classCount} ${classCount === 1 ? 'class' : 'classes'}.`}
              </p>
            </CardContent>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => onNavigate('class')}>
              {liveClass ? 'Open Live Class' : 'Join Live Class'}
            </Button>
            <Button size="sm" variant="outline" onClick={() => onNavigate('classes')}>
              My Classes
            </Button>
          </div>
        </Card>

        {/* Assignments */}
        <Card className="flex flex-col justify-between border-student-border bg-student-card p-5">
          <div>
            <CardHeader className="flex-row items-center gap-2 space-y-0 pb-2">
              <ClipboardList className="h-4 w-4 text-student-primary" />
              <CardTitle className="text-base">Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              {assignments.isPending ? (
                <p className="text-sm text-student-muted">Loading assignments…</p>
              ) : assignments.isError ? (
                <p className="text-sm text-destructive">Could not load assignments.</p>
              ) : (
                <p className="text-sm text-student-ink">
                  <span className="text-2xl font-bold">{todo.length}</span> to do
                  <span className="block text-xs text-student-muted">
                    {doneAssignments} attempted
                    {nextDue ? ` · next due ${formatDue(nextDue)}` : ''}
                  </span>
                </p>
              )}
            </CardContent>
          </div>
          <div className="mt-4">
            <Button size="sm" variant="outline" onClick={() => onNavigate('assignments')}>
              View Assignments
            </Button>
          </div>
        </Card>

        {/* Study Material */}
        <Card className="flex flex-col justify-between border-student-border bg-student-card p-5">
          <div>
            <CardHeader className="flex-row items-center gap-2 space-y-0 pb-2">
              <GraduationCap className="h-4 w-4 text-student-primary" />
              <CardTitle className="text-base">Study Material</CardTitle>
            </CardHeader>
            <CardContent>
              {library.isPending ? (
                <p className="text-sm text-student-muted">Loading study library…</p>
              ) : moduleCount === 0 && fileCount > 0 ? (
                <p className="text-sm text-student-ink">
                  <span className="text-2xl font-bold">{fileCount}</span> {fileCount === 1 ? 'file' : 'files'} to read
                </p>
              ) : (
                <p className="text-sm text-student-ink">
                  <span className="text-2xl font-bold">{moduleCount}</span> {moduleCount === 1 ? 'module' : 'modules'}
                  <span className="block text-xs text-student-muted">
                    {exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'} to practise
                    {fileCount > 0 && ` · ${fileCount} ${fileCount === 1 ? 'file' : 'files'} to read`}
                  </span>
                </p>
              )}
            </CardContent>
          </div>
          <div className="mt-4">
            <Button size="sm" variant="outline" onClick={() => onNavigate('study')}>
              Open Study Material
            </Button>
          </div>
        </Card>
      </section>

      {/* 5. BOTTOM VALUE STRIP */}
      <section aria-label="Learning features" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: 'Personalised Learning Path',
            subtitle: 'Step-by-step CEFR & syllabus units',
            icon: Route,
            section: 'my-courses' as StudentSection,
          },
          {
            title: 'Track Your Progress',
            subtitle: 'Scores, reading speed & recordings',
            icon: BarChart3,
            section: 'progress' as StudentSection,
          },
          {
            title: 'Earn Milestones',
            subtitle: 'Verified study streak & goals',
            icon: Award,
            section: 'achievements' as StudentSection,
          },
          {
            title: 'Learn for Career & Travel',
            subtitle: '54 offline phrase & speaking studios',
            icon: Compass,
            section: 'browse-languages' as StudentSection,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onNavigate(item.section)}
              className="flex items-center gap-3 rounded-card border border-student-border bg-student-card p-4 text-left transition-colors hover:border-student-primary/40 hover:bg-student-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-student-soft text-student-primary">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-student-ink">{item.title}</p>
                <p className="truncate text-xs text-student-muted">{item.subtitle}</p>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
