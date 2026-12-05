import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BarChart3, CheckCircle2, ClipboardList, Sparkles } from 'lucide-react';
import type { CourseResultView as Result } from '@lab/shared';
import type { StationControlClient } from '../../../lib/station-control-client';
import { englishCourseApi } from '../../../lib/english-course-api';
import { stationApi } from '../../../lib/station-api';
import { queryKeys } from '../../../lib/query-keys';
import type { StudentSessionUser } from '../../../stores/student-session-store';
import { ProgressBody } from '../../course/CourseProgressPage';
import { CourseResultView } from '../../course/CourseResultView';
import { CourseActivityPlayer } from '../../course/CourseActivityPlayer';
import { useCourseSpeech } from '../../course/use-course-speech';
import type { StudentSection } from '../StudentDrawer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { buildPersistedStudentSnapshot, readStudentAttempts } from './student-catalog';

/**
 * Consolidated student progress screen powered strictly by real data:
 *  - Server English Course progress (ProgressBody + CourseResultView)
 *  - Persisted English Lab syllabus & recorded attempt history
 *  - Assignment submission / grading status
 */
export function StudentProgressView({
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
  const speech = useCourseSpeech(control);
  const [openResult, setOpenResult] = useState<Result | null>(null);
  const [openActivityKey, setOpenActivityKey] = useState<string | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  const progress = useQuery({
    queryKey: queryKeys.englishCourseProgress,
    queryFn: () => englishCourseApi.progress(control.getToken()),
    enabled: active,
  });

  const catalog = useQuery({
    queryKey: queryKeys.englishCourseCatalog,
    queryFn: () => englishCourseApi.catalog(control.getToken()),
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

  const localAttempts = useMemo(() => readStudentAttempts(student), [student]);

  async function playRecording(id: string): Promise<void> {
    const url = await englishCourseApi.recordingUrl(control.getToken(), id);
    if (playingUrl) URL.revokeObjectURL(playingUrl);
    setPlayingUrl(url);
    void new Audio(url).play();
  }

  if (openActivityKey) {
    return (
      <CourseActivityPlayer
        key={openActivityKey}
        control={control}
        activityKey={openActivityKey}
        onClose={() => {
          setOpenActivityKey(null);
          void progress.refetch();
        }}
        onOpenActivity={setOpenActivityKey}
      />
    );
  }

  if (openResult) {
    return (
      <div className="w-full max-w-5xl space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setOpenResult(null)}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to My Progress
        </Button>
        <Card className="border-student-border bg-student-card p-5">
          <h2 className="mb-4 text-lg font-semibold text-student-ink">{openResult.activity.title}</h2>
          <CourseResultView result={openResult} speech={speech} onOpenActivity={setOpenActivityKey} />
        </Card>
      </div>
    );
  }

  const assignmentRows = assignments.data ?? [];
  const scoredAssignments = assignmentRows.filter((r) => r.latestAttempt?.status === 'SCORED' && !r.resultsPending);
  const awaitingAssignments = assignmentRows.filter(
    (r) => r.resultsPending || r.latestAttempt?.status === 'SUBMITTED',
  );
  const pendingAssignments = assignmentRows.filter(
    (r) => !r.latestAttempt || r.latestAttempt.status === 'IN_PROGRESS',
  );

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
          <h1 className="text-2xl font-semibold tracking-tight text-student-ink">My Progress</h1>
          <p className="text-sm text-student-muted">
            Verified scores, completed activities, reading speed, recordings, and assignment status.
          </p>
        </div>

        <Button size="sm" onClick={() => onNavigate('my-courses')} className="gap-1.5">
          <span>Go to My Courses</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <Tabs defaultValue="course" className="w-full">
        <TabsList>
          <TabsTrigger value="course">English Course</TabsTrigger>
          <TabsTrigger value="lab">English Lab ({localAttempts.length})</TabsTrigger>
          <TabsTrigger value="assignments">Assignments ({assignmentRows.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="course" className="mt-4 space-y-4">
          {progress.isPending && (
            <Card className="border-student-border bg-student-card p-6">
              <p className="text-sm text-student-muted">Loading course progress…</p>
            </Card>
          )}
          {progress.error && (
            <Card className="border-student-border bg-student-card p-6">
              <p className="text-sm text-destructive">{progress.error.message}</p>
            </Card>
          )}
          {progress.data && progress.data.totals.attempts === 0 ? (
            <Card className="border-student-border bg-student-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-student-ink">
                <BarChart3 className="h-5 w-5 text-student-primary" />
                <h2 className="text-base font-semibold">No scored English Course attempts yet</h2>
              </div>
              <p className="text-sm text-student-muted">
                Complete your first activity in the English Course to start tracking scores over time, skill averages, and review areas.
              </p>
              <Button size="sm" onClick={() => onNavigate('course')}>
                Open English Course
              </Button>
            </Card>
          ) : (
            progress.data && (
              <ProgressBody
                progress={progress.data}
                onOpenActivity={setOpenActivityKey}
                onOpenAttempt={(id) => void englishCourseApi.result(control.getToken(), id).then(setOpenResult)}
                playRecording={(id) => void playRecording(id)}
              />
            )
          )}
        </TabsContent>

        <TabsContent value="lab" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="border-student-border bg-student-card p-5">
              <p className="text-xs font-medium text-student-muted">Lessons Completed</p>
              <p className="mt-1 text-2xl font-bold text-student-ink">
                {snapshot.englishLab.doneLessons} / {snapshot.englishLab.totalLessons}
              </p>
              <p className="mt-1 text-xs text-student-muted">{snapshot.englishLab.percent}% across English Lab</p>
            </Card>
            <Card className="border-student-border bg-student-card p-5">
              <p className="text-xs font-medium text-student-muted">Recorded Attempts</p>
              <p className="mt-1 text-2xl font-bold text-student-ink">{localAttempts.length}</p>
              <p className="mt-1 text-xs text-student-muted">Synced with station activity log</p>
            </Card>
            <Card className="border-student-border bg-student-card p-5">
              <p className="text-xs font-medium text-student-muted">Current Syllabus Focus</p>
              <p className="mt-1 truncate text-base font-semibold text-student-ink">{snapshot.englishLab.activeSpaceName}</p>
              <Button size="sm" variant="outline" onClick={() => onNavigate('language-lab')} className="mt-2 gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open English Lab</span>
              </Button>
            </Card>
          </div>

          <Card className="border-student-border bg-student-card">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Recent English Lab Attempts</CardTitle>
              <Button size="sm" variant="outline" onClick={() => onNavigate('language-lab')}>
                View Full Gradebook in Lab
              </Button>
            </CardHeader>
            <CardContent>
              {localAttempts.length === 0 ? (
                <p className="text-sm text-student-muted">
                  No completed English Lab assessments recorded for this account yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-student-border text-xs text-student-muted">
                      <tr>
                        <th className="py-2 pr-3 font-medium">Date</th>
                        <th className="py-2 pr-3 font-medium">Topic</th>
                        <th className="py-2 pr-3 font-medium">Module</th>
                        <th className="py-2 text-right font-medium">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-student-border">
                      {localAttempts.slice(0, 15).map((att) => (
                        <tr key={att.attemptId}>
                          <td className="py-2.5 pr-3 text-xs text-student-muted">{att.formattedDate}</td>
                          <td className="py-2.5 pr-3 font-medium text-student-ink">{att.topicName}</td>
                          <td className="py-2.5 pr-3 text-xs text-student-muted">{att.spaceName}</td>
                          <td className="py-2.5 text-right font-semibold text-student-ink">
                            {att.total > 0 ? `${Math.round(att.percentage)}%` : 'Completed'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="border-student-border bg-student-card p-5">
              <p className="text-xs font-medium text-student-muted">To Do / In Progress</p>
              <p className="mt-1 text-2xl font-bold text-student-ink">{pendingAssignments.length}</p>
            </Card>
            <Card className="border-student-border bg-student-card p-5">
              <p className="text-xs font-medium text-student-muted">Submitted / Awaiting Review</p>
              <p className="mt-1 text-2xl font-bold text-student-ink">{awaitingAssignments.length}</p>
            </Card>
            <Card className="border-student-border bg-student-card p-5">
              <p className="text-xs font-medium text-student-muted">Scored</p>
              <p className="mt-1 text-2xl font-bold text-status-online">{scoredAssignments.length}</p>
            </Card>
          </div>

          <Card className="border-student-border bg-student-card">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-student-primary" />
                <CardTitle className="text-base">Assignment Status</CardTitle>
              </div>
              <Button size="sm" onClick={() => onNavigate('assignments')}>
                Open Assignments
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {assignments.isPending && <p className="text-sm text-student-muted">Loading assignments…</p>}
              {!assignments.isPending && assignmentRows.length === 0 && (
                <p className="text-sm text-student-muted">No teacher assignments yet.</p>
              )}
              {assignmentRows.map((row) => {
                const latest = row.latestAttempt;
                const statusLabel = !latest
                  ? 'Not attempted'
                  : latest.status === 'IN_PROGRESS'
                    ? 'In progress'
                    : row.resultsPending
                      ? 'Submitted · Waiting for results'
                      : latest.status === 'SUBMITTED'
                        ? 'Submitted · Awaiting review'
                        : 'Scored';
                return (
                  <div
                    key={row.assignment.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-student-border px-3 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-student-ink">{row.exercise.title}</p>
                      <p className="text-xs text-student-muted">
                        {row.source.className ?? `From ${row.source.teacherName}`}
                      </p>
                    </div>
                    <Badge variant={statusLabel === 'Scored' ? 'success' : 'outline'} className="gap-1">
                      {statusLabel === 'Scored' && <CheckCircle2 className="h-3 w-3" />}
                      {statusLabel}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
