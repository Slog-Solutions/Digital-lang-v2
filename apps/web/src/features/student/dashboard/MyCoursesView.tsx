import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Languages, Sparkles, Volume2 } from 'lucide-react';
import type { CourseTrack } from '@lab/shared';
import type { StationControlClient } from '../../../lib/station-control-client';
import { englishCourseApi } from '../../../lib/english-course-api';
import { learningApi } from '../../../lib/learning-api';
import { queryKeys } from '../../../lib/query-keys';
import type { StudentSessionUser } from '../../../stores/student-session-store';
import { TRACK_ICON } from '../../course/EnglishCoursePanel';
import type { StudentSection } from '../StudentDrawer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { buildPersistedStudentSnapshot } from './student-catalog';

type CourseStatusFilter = 'all' | 'in-progress' | 'not-started' | 'completed';

/**
 * Learner-facing course overview composing the verified server-backed
 * English Course tracks, the English Lab syllabus workspace, German Lab, and
 * the offline Speaking Studio.
 */
export function MyCoursesView({
  control,
  student,
  active,
  onBack,
  onNavigate,
  onOpenCourseTrack,
}: {
  control: StationControlClient;
  student: StudentSessionUser;
  active: boolean;
  onBack: () => void;
  onNavigate: (section: StudentSection) => void;
  onOpenCourseTrack: (track: CourseTrack) => void;
}) {
  const [filter, setFilter] = useState<CourseStatusFilter>('all');

  const catalog = useQuery({
    queryKey: queryKeys.englishCourseCatalog,
    queryFn: () => englishCourseApi.catalog(control.getToken()),
    enabled: active,
  });

  const progressQuery = useQuery({
    queryKey: queryKeys.englishCourseProgress,
    queryFn: () => englishCourseApi.progress(control.getToken()),
    enabled: active,
  });

  const snapshot = useMemo(
    () =>
      buildPersistedStudentSnapshot({
        student,
        catalog: catalog.data,
        courseProgress: progressQuery.data,
      }),
    [student, catalog.data, progressQuery.data],
  );

  const trackCards = useMemo(() => {
    const tracks = catalog.data?.tracks ?? [];
    return tracks.map((track) => {
      const activities = track.units.flatMap((u) => u.activities);
      const done = activities.filter((a) => (a.progress?.attempts ?? 0) > 0).length;
      const total = activities.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const cefrs = [...new Set(activities.map((a) => a.cefr))];
      const cefrLabel = cefrs.length > 1 ? `${cefrs[0]} – ${cefrs[cefrs.length - 1]}` : cefrs[0] ?? 'CEFR';
      const status: Exclude<CourseStatusFilter, 'all'> =
        total > 0 && done >= total ? 'completed' : done > 0 ? 'in-progress' : 'not-started';
      return { track, done, total, pct, cefrLabel, status };
    });
  }, [catalog.data]);

  const labStatus: Exclude<CourseStatusFilter, 'all'> =
    snapshot.englishLab.totalLessons > 0 && snapshot.englishLab.doneLessons >= snapshot.englishLab.totalLessons
      ? 'completed'
      : snapshot.englishLab.doneLessons > 0
        ? 'in-progress'
        : 'not-started';

  const germanProgressQuery = useQuery({
    queryKey: queryKeys.learningProgress('german-lab'),
    queryFn: () => learningApi.courseProgress('german-lab'),
    enabled: active,
    staleTime: 30_000,
  });
  const germanProg = germanProgressQuery.data;
  const germanStatus: Exclude<CourseStatusFilter, 'all'> =
    germanProg && germanProg.totalLessons > 0 && germanProg.completedLessons >= germanProg.totalLessons
      ? 'completed'
      : germanProg && (germanProg.completedLessons > 0 || germanProg.inProgressLessons > 0)
        ? 'in-progress'
        : 'not-started';

  const filteredTracks = trackCards.filter((c) => filter === 'all' || c.status === filter);
  const showEnglishLab = filter === 'all' || labStatus === filter;
  const showGermanLab = filter === 'all' || germanStatus === filter;

  return (
    <div className="w-full max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-student-muted transition-colors hover:text-student-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="text-2xl font-semibold tracking-tight text-student-ink">My Courses</h1>
          <p className="text-sm text-student-muted">
            Self-paced courses, skill tracks, and guided language labs available on your seat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Course progress filter">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'in-progress', label: 'In progress' },
              { id: 'not-started', label: 'Not started' },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                filter === tab.id
                  ? 'border-student-primary bg-student-primary text-student-primary-ink'
                  : 'border-student-border bg-student-card text-student-ink hover:bg-student-soft',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Workspaces */}
      {(showEnglishLab || showGermanLab) && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-student-muted">Language Workspaces</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {showEnglishLab && (
              <Card className="flex flex-col justify-between border-student-border bg-student-card p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-control bg-student-soft text-student-primary">
                        <Sparkles className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-student-ink">English Lab (Pre-A1 – C1)</h3>
                        <p className="text-xs text-student-muted">Interactive syllabus · 11 learning spaces</p>
                      </div>
                    </div>
                    <Badge variant={labStatus === 'completed' ? 'success' : 'secondary'}>
                      {snapshot.englishLab.activeCefr}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-student-muted">
                    Current space: <span className="font-medium text-student-ink">{snapshot.englishLab.activeSpaceName}</span>. Next up: {snapshot.englishLab.nextLessonTitle}.
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-student-muted">
                      <span>
                        {snapshot.englishLab.doneLessons} of {snapshot.englishLab.totalLessons} lessons completed
                      </span>
                      <span className="font-semibold text-student-ink">{snapshot.englishLab.percent}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-student-primary transition-all"
                        style={{ width: `${snapshot.englishLab.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-student-border pt-3">
                  <span className="text-xs text-student-muted">{snapshot.englishLab.attemptsCount} recorded attempts</span>
                  <Button size="sm" onClick={() => onNavigate('language-lab')} className="gap-1.5">
                    <span>{snapshot.englishLab.doneLessons > 0 ? 'Resume Lab' : 'Open English Lab'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            )}

            {showGermanLab && (
              <Card className="flex flex-col justify-between border-student-border bg-student-card p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-control bg-student-soft text-student-primary">
                        <Languages className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-student-ink">German Language Course</h3>
                        <p className="text-xs text-student-muted">
                          {snapshot.germanLab.totalFolders} active level{snapshot.germanLab.totalFolders === 1 ? '' : 's'} · {snapshot.germanLab.totalUnits} lessons
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {germanProg ? `${germanProg.percentage}% Completed` : 'Course Workspace'}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-student-muted">
                    Database-driven CEFR German curriculum with A1 foundations, A2 elementary, B1 intermediate lessons, vocabulary tables &amp; practice tests.
                  </p>
                  <p className="text-[11px] text-student-muted">
                    {germanProg
                      ? `${germanProg.completedLessons} / ${germanProg.totalLessons} completed · ${snapshot.germanLab.interactiveUnits} interactive lessons ready.`
                      : `${snapshot.germanLab.interactiveUnits} interactive lessons ready · self-paced study workspace.`}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-student-border pt-3">
                  <Button size="sm" variant="outline" onClick={() => onNavigate('speaking-pronunciation')} className="gap-1.5">
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Speaking Studio</span>
                  </Button>
                  <Button size="sm" onClick={() => onNavigate('german-lab')} className="gap-1.5">
                    <span>Open German Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* Server-Backed English Course Tracks */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-student-muted">
              English Course — Skill Tracks
            </h2>
            <p className="text-xs text-student-muted">
              Server-tracked activities across pronunciation, rhythm, listening, reading, grammar, and writing.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => onNavigate('course')} className="gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Open Full Course View</span>
          </Button>
        </div>

        {catalog.isPending && (
          <Card className="border-student-border bg-student-card p-6">
            <p className="text-sm text-student-muted">Loading course tracks…</p>
          </Card>
        )}

        {catalog.isError && (
          <Card className="border-student-border bg-student-card p-6">
            <p className="text-sm text-destructive">
              Could not load server English Course catalog. You can still use English Lab, German Lab, Speaking Studio, and Language Games.
            </p>
          </Card>
        )}

        {!catalog.isPending && !catalog.isError && filteredTracks.length === 0 && (
          <Card className="border-student-border bg-student-card p-6 text-center">
            <p className="text-sm text-student-muted">No English Course tracks match this filter yet.</p>
          </Card>
        )}

        {filteredTracks.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTracks.map(({ track, done, total, pct, cefrLabel, status }) => {
              const Icon = TRACK_ICON[track.key];
              return (
                <Card
                  key={track.key}
                  className="flex flex-col justify-between border-student-border bg-student-card p-5 transition-colors hover:border-student-primary/40"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-control bg-student-soft text-student-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="text-base font-semibold text-student-ink">{track.title}</h3>
                          <p className="text-xs text-student-muted">
                            {track.units.length} units · {total} activities
                          </p>
                        </div>
                      </div>
                      <Badge variant={status === 'completed' ? 'success' : 'outline'}>{cefrLabel}</Badge>
                    </div>

                    <p className="text-xs leading-relaxed text-student-muted">{track.description}</p>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-student-muted">
                        <span>
                          {done} / {total} completed
                        </span>
                        <span className="font-semibold text-student-ink">{pct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-student-primary transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-student-border pt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-student-muted">
                      {status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5 text-status-online" />}
                      {status === 'completed' ? 'Completed' : status === 'in-progress' ? 'In progress' : 'Ready to start'}
                    </span>
                    <Button size="sm" onClick={() => onOpenCourseTrack(track.key)} className="gap-1.5">
                      <span>{done > 0 ? 'Resume' : 'Open'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
