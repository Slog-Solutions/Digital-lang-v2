import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, ClipboardList, Headphones, Sparkles } from 'lucide-react';
import type { StationControlClient } from '../../../lib/station-control-client';
import { englishCourseApi } from '../../../lib/english-course-api';
import { stationApi } from '../../../lib/station-api';
import { queryKeys } from '../../../lib/query-keys';
import { CourseActivityPlayer, KIND_LABEL } from '../../course/CourseActivityPlayer';
import type { StudentSection } from '../StudentDrawer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Dedicated Listening Practice entry view. Routes learners directly into
 * verified offline listening activities from English Course (using the real
 * CourseActivityPlayer & offline eSpeak/Piper playback), teacher listening
 * assignments, or the English Lab Active Listening studio.
 */
export function ListeningPracticeView({
  control,
  active,
  onBack,
  onNavigate,
}: {
  control: StationControlClient;
  active: boolean;
  onBack: () => void;
  onNavigate: (section: StudentSection) => void;
}) {
  const [activeActivityKey, setActiveActivityKey] = useState<string | null>(null);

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

  const listeningUnits = useMemo(() => {
    const listeningTrack = catalog.data?.tracks.find((t) => t.key === 'listening');
    return listeningTrack?.units ?? [];
  }, [catalog.data]);

  const listeningAssignments = useMemo(
    () => (assignments.data ?? []).filter((row) => row.exercise.type === 'LISTENING_TEST'),
    [assignments.data],
  );

  if (activeActivityKey) {
    return (
      <CourseActivityPlayer
        key={activeActivityKey}
        control={control}
        activityKey={activeActivityKey}
        onClose={() => {
          setActiveActivityKey(null);
          void catalog.refetch();
        }}
        onOpenActivity={setActiveActivityKey}
      />
    );
  }

  return (
    <div className="w-full max-w-5xl space-y-6">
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
          <h1 className="text-2xl font-semibold tracking-tight text-student-ink">Listening Practice</h1>
          <p className="text-sm text-student-muted">
            Practise gist &amp; detail comprehension, note-taking, and real-life spoken dialogues offline.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => onNavigate('language-lab')} className="gap-1.5">
          <Sparkles className="h-4 w-4" />
          <span>Open Active Listening Lab</span>
        </Button>
      </div>

      {/* Teacher Listening Assignments if present */}
      {listeningAssignments.length > 0 && (
        <Card className="border-student-border bg-student-card">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-student-primary" />
              <CardTitle className="text-base">Teacher Listening Assignments</CardTitle>
            </div>
            <Button size="sm" variant="outline" onClick={() => onNavigate('assignments')}>
              Open Assignments
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {listeningAssignments.map((row) => (
              <div
                key={row.assignment.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-student-border px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-student-ink">{row.exercise.title}</p>
                  <p className="text-xs text-student-muted">
                    {row.source.className ?? `From ${row.source.teacherName}`}
                    {row.assignment.dueAt ? ` · Due ${new Date(row.assignment.dueAt).toLocaleDateString()}` : ''}
                  </p>
                </div>
                <Button size="sm" onClick={() => onNavigate('assignments')}>
                  {row.latestAttempt ? 'View in Assignments' : 'Start Test'}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Server-backed Listening Track Units */}
      {catalog.isPending && (
        <Card className="border-student-border bg-student-card p-6">
          <p className="text-sm text-student-muted">Loading listening activities…</p>
        </Card>
      )}

      {catalog.isError && (
        <Card className="border-student-border bg-student-card p-6 space-y-3">
          <p className="text-sm text-destructive">Could not load listening course tracks from the server.</p>
          <Button size="sm" onClick={() => onNavigate('language-lab')}>
            Open English Lab Active Listening
          </Button>
        </Card>
      )}

      {!catalog.isPending && !catalog.isError && listeningUnits.length === 0 && (
        <Card className="border-student-border bg-student-card p-6 space-y-3">
          <p className="text-sm text-student-muted">No English Course listening units available.</p>
          <Button size="sm" onClick={() => onNavigate('language-lab')}>
            Open English Lab Listening
          </Button>
        </Card>
      )}

      <div className="space-y-4">
        {listeningUnits.map((unit) => (
          <Card key={unit.key} className="border-student-border bg-student-card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-student-ink">{unit.title}</h2>
                {unit.description && <p className="text-xs text-student-muted">{unit.description}</p>}
              </div>
              <Badge variant="outline">{unit.activities.length} activities</Badge>
            </div>
            <ul className="divide-y divide-student-border">
              {unit.activities.map((a) => {
                const best = a.progress?.best;
                const attemptsCount = a.progress?.attempts ?? 0;
                return (
                  <li key={a.key} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-student-soft text-student-primary">
                          <Headphones className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-student-ink">{a.title}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <Badge variant="secondary">{KIND_LABEL[a.kind] ?? a.kind}</Badge>
                            <Badge variant="outline">{a.cefr}</Badge>
                            {a.mode === 'test' && <Badge variant="info">Test</Badge>}
                            {attemptsCount > 0 && typeof best === 'number' && (
                              <span className="text-xs font-medium text-status-online">
                                Best {Math.round(best)}% · {attemptsCount}×
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => setActiveActivityKey(a.key)} className="gap-1.5">
                        <span>{attemptsCount > 0 ? 'Practise again' : 'Start listening'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
