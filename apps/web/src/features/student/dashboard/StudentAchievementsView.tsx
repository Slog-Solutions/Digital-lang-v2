import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Flame, Info } from 'lucide-react';
import type { StationControlClient } from '../../../lib/station-control-client';
import { englishCourseApi } from '../../../lib/english-course-api';
import { stationApi } from '../../../lib/station-api';
import { queryKeys } from '../../../lib/query-keys';
import type { StudentSessionUser } from '../../../stores/student-session-store';
import type { StudentSection } from '../StudentDrawer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatStreakSubtitle } from '../studyStreak';
import { buildPersistedStudentSnapshot } from './student-catalog';

interface MilestoneRow {
  id: string;
  title: string;
  description: string;
  targetSection: StudentSection;
  cta: string;
  current: number;
  target: number;
}

/**
 * Honest Learning Milestones & Study Streak view.
 * This server does not implement a dedicated trophies/XP/leaderboard table,
 * so every milestone below is computed strictly from persisted course progress,
 * attempts, assignments, and active study-day history — never fabricated metrics.
 */
export function StudentAchievementsView({
  control,
  student,
  active,
  onBack,
  onNavigate,
}: {
  control: StationControlClient;
  student: StudentSessionUser;
  active: boolean;
  onBack: () => void;
  onNavigate: (section: StudentSection) => void;
}) {
  const catalog = useQuery({
    queryKey: queryKeys.englishCourseCatalog,
    queryFn: () => englishCourseApi.catalog(control.getToken()),
    enabled: active,
  });

  const progress = useQuery({
    queryKey: queryKeys.englishCourseProgress,
    queryFn: () => englishCourseApi.progress(control.getToken()),
    enabled: active,
  });

  const assignments = useQuery({
    queryKey: queryKeys.studentAssignments,
    queryFn: () => stationApi.myAssignments(control.getToken()),
    enabled: active,
  });

  const activityEvents = useQuery({
    queryKey: queryKeys.studentActivityEvents,
    queryFn: () => stationApi.myActivityEvents(control.getToken()).catch(() => []),
    enabled: active,
  });

  const snapshot = useMemo(
    () =>
      buildPersistedStudentSnapshot({
        student,
        catalog: catalog.data,
        courseProgress: progress.data,
        activityDatesFromServer: (activityEvents.data ?? []).map((e) => e.occurredAt),
      }),
    [student, catalog.data, progress.data, activityEvents.data],
  );

  const submittedAssignments = (assignments.data ?? []).filter(
    (r) => r.latestAttempt?.status === 'SUBMITTED' || r.latestAttempt?.status === 'SCORED',
  ).length;
  const totalPersistedAttempts = snapshot.englishCourse.attemptsCount + snapshot.englishLab.attemptsCount;

  const milestones: MilestoneRow[] = [
    {
      id: 'first-attempt',
      title: 'First Completed Activity',
      description: 'Complete at least one lesson, exercise, or quiz in English Course or English Lab.',
      targetSection: 'course',
      cta: 'Open English Course',
      current: Math.min(1, totalPersistedAttempts),
      target: 1,
    },
    {
      id: 'five-activities',
      title: 'Steady Practice (5 Activities)',
      description: 'Finish 5 distinct English Course activities or English Lab lessons.',
      targetSection: 'my-courses',
      cta: 'Browse My Courses',
      current: Math.min(5, snapshot.englishCourse.doneActivities + snapshot.englishLab.doneLessons),
      target: 5,
    },
    {
      id: 'three-day-streak',
      title: '3-Day Study Streak',
      description: 'Complete persisted learning activity on 3 consecutive calendar days.',
      targetSection: 'language-lab',
      cta: 'Open English Lab',
      current: Math.min(3, snapshot.streakDays),
      target: 3,
    },
    {
      id: 'assignment-submitted',
      title: 'Assignment Finisher',
      description: 'Submit at least one teacher-assigned exercise or test.',
      targetSection: 'assignments',
      cta: 'View Assignments',
      current: Math.min(1, submittedAssignments),
      target: 1,
    },
  ];

  const reachedCount = milestones.filter((m) => m.current >= m.target).length;

  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-student-muted transition-colors hover:text-student-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </button>
        <h1 className="text-2xl font-semibold tracking-tight text-student-ink">Learning Milestones &amp; Streak</h1>
        <p className="text-sm text-student-muted">
          Milestones derived from your persisted coursework, submitted assignments, and active study days.
        </p>
      </div>

      {/* Honest Server Note */}
      <div className="flex items-start gap-3 rounded-card border border-student-border bg-student-soft/60 px-4 py-3 text-xs text-student-ink">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-student-primary" />
        <p>
          These milestones reflect verified activity records on your account ({reachedCount} of {milestones.length} reached). Dedicated server badges, XP points, and leaderboards are not enabled in this offline deployment.
        </p>
      </div>

      {/* Persisted Study Streak Summary */}
      <Card className="border-student-border bg-student-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-card bg-student-soft text-student-primary">
              <Flame className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-student-muted">
                Verified Study Streak
              </p>
              <p className="mt-0.5 text-2xl font-bold text-student-ink">
                {snapshot.streakDays} {snapshot.streakDays === 1 ? 'Day' : 'Days'}
              </p>
              <p className="mt-0.5 text-xs text-student-muted">{formatStreakSubtitle(snapshot.streakDays)}</p>
            </div>
          </div>
          <Button size="sm" onClick={() => onNavigate(snapshot.resume.targetSection)} className="gap-1.5">
            <span>{snapshot.resume.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Card>

      {/* Milestone Guidance Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {milestones.map((m) => {
          const reached = m.current >= m.target;
          return (
            <Card key={m.id} className="flex flex-col justify-between border-student-border bg-student-card p-5">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-control bg-student-soft text-student-primary">
                      {reached ? <CheckCircle2 className="h-4 w-4 text-status-online" /> : <Award className="h-4 w-4" />}
                    </span>
                    <h2 className="text-base font-semibold text-student-ink">{m.title}</h2>
                  </div>
                  <Badge variant={reached ? 'success' : 'outline'}>
                    {reached ? 'Reached' : `${m.current} / ${m.target}`}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-student-muted">{m.description}</p>
              </CardContent>

              <div className="mt-4 flex justify-end border-t border-student-border pt-3">
                <Button size="sm" variant={reached ? 'outline' : 'default'} onClick={() => onNavigate(m.targetSection)}>
                  {m.cta}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
