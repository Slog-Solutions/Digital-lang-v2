import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MonitorCog, WifiOff } from 'lucide-react';
import { getActivity, hasActivity } from '@lab/shared/activities';
import type { ActivityType } from '@lab/shared';
import { classroomApi } from '../../lib/classroom-api';
import { gradebookApi, type AttemptRow } from '../../lib/gradebook-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Panel, StatWidget } from '@/components/layout/Panel';
import { BarList, ChartLegend, LineChart } from '@/components/charts/charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { cn } from '@/lib/utils';
import { countSeatStates } from './seat-states';
import { STUDENT_SEATS, TOTAL_SEATS, useLabStatus } from './use-lab-status';

const TREND_WINDOW_MS = 10 * 60_000;
const TEST_TYPES = ['VOCABULARY_TEST', 'WRITING_TEST', 'LISTENING_TEST', 'READING_TEST'] as const;

function activityLabel(type: string): string {
  return hasActivity(type as ActivityType) ? getActivity(type as ActivityType).label : type;
}

function scorePercent(a: AttemptRow): number | null {
  const raw = a.scoreOverride?.newScore ?? a.rawScore;
  if (raw === null || !a.maxScore) return null;
  return Math.round((raw / a.maxScore) * 100);
}

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });

function relativeTime(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return dayFmt.format(new Date(iso));
}

/**
 * Lab control — compact live overview above the fold at 1280×720 and 1366×768:
 * real current class status + join code, single primary CTA to Class control,
 * three compact telemetry widgets, live occupancy curve, 41-seat status bar,
 * recent submissions, and average scores by test type.
 */
export function LabOverviewPage() {
  const lab = useLabStatus();
  const { data: currentClass } = useQuery({ queryKey: ['classroom', 'current'], queryFn: classroomApi.current });
  const { data: attempts, isLoading: attemptsLoading } = useQuery({
    queryKey: queryKeys.gradebookAttempts({}),
    queryFn: () => gradebookApi.listAttempts({}),
    refetchInterval: 60_000,
  });

  const classLive = currentClass?.state === 'ACTIVE';
  const attentionCount = lab.errorCount + lab.unclaimed.length;
  const offlineCount = Math.max(0, TOTAL_SEATS - lab.onlineCount);

  const submissions = useMemo(() => {
    const submitted = (attempts ?? []).filter((a) => a.submittedAt);
    const byType = new Map<string, { sum: number; n: number }>();
    for (const a of submitted) {
      const pct = scorePercent(a);
      if (pct === null) continue;
      const cur = byType.get(a.exercise.type) ?? { sum: 0, n: 0 };
      byType.set(a.exercise.type, { sum: cur.sum + pct, n: cur.n + 1 });
    }
    const barRows = TEST_TYPES.flatMap((type) => {
      const t = byType.get(type);
      if (!t) return [];
      return [{
        key: type,
        label: activityLabel(type).replace(/ Test$/, ''),
        value: Math.round(t.sum / t.n),
        note: `(${t.n})`,
      }];
    });
    const scored = submitted.map(scorePercent).filter((p): p is number => p !== null);
    return {
      barRows,
      overallAvg: scored.length ? Math.round(scored.reduce((n, p) => n + p, 0) / scored.length) : null,
      recent: [...submitted].sort((a, b) => b.submittedAt!.localeCompare(a.submittedAt!)).slice(0, 5),
    };
  }, [attempts]);

  const onlineDelta = useMemo(() => {
    const h = lab.history;
    if (h.length < 2) return null;
    const latest = h[h.length - 1]!;
    const base = h.find((s) => s.x >= latest.x - TREND_WINDOW_MS) ?? h[0]!;
    if (base === latest) return null;
    const diff = latest.online - base.online;
    if (diff === 0) return 'No change vs 10m ago';
    return `${diff > 0 ? '+' : ''}${diff} vs 10m ago`;
  }, [lab.history]);

  const latest = lab.history[lab.history.length - 1];
  const distribution = useMemo(() => countSeatStates(lab.stations, TOTAL_SEATS), [lab.stations]);
  const seatFillPct = Math.min(100, Math.round((lab.seatedCount / STUDENT_SEATS) * 100));

  return (
    <div>
      <PageTitle
        title="Lab control"
        subtitle={`Overview of all ${TOTAL_SEATS} consoles · live over the control socket`}
        breadcrumbs={[{ label: 'Digital Language Lab' }, { label: 'Lab control' }]}
      />

      {(lab.isError || lab.socketError) && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-control border border-[#F5C2BA] bg-[#FCECE9] px-4 py-2.5 text-xs font-medium text-[#8F2617]"
        >
          <span className="inline-flex items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden />
            <span>
              <strong>Control socket unavailable</strong> — Live updates may be delayed until the LAN connection recovers.
            </span>
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => void lab.refetch()}>
            Retry connection
          </Button>
        </div>
      )}

      {/* Band 1: Current Class Status + Single Primary CTA */}
      <section
        className={cn(
          'mb-4 flex flex-wrap items-center justify-between gap-4 rounded-card border px-4 py-3.5',
          classLive ? 'border-[#B8D0C4] bg-gradient-to-r from-[#F5FAF7] via-card to-card' : 'border-hairline bg-card',
        )}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Badge variant={classLive ? 'success' : 'secondary'}>{classLive ? 'Live class' : 'Standby'}</Badge>
          {classLive && currentClass ? (
            <>
              <div className="min-w-0">
                <p className="truncate text-[14.5px] font-bold text-foreground">{currentClass.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  {currentClass.memberCount} joined · {lab.seatedCount} / {STUDENT_SEATS} student seats filled
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-control border border-[#B8D0C4] bg-brand-soft px-2.5 py-1 text-brand">
                <span className="font-mono text-sm font-bold tracking-[0.16em]">{currentClass.code}</span>
                <CopyButton value={currentClass.code} label="class code" />
              </div>
            </>
          ) : (
            <div className="min-w-0">
              <p className="text-[14.5px] font-bold text-foreground">No class running right now</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Open Class Control to start a session, issue a student join code and manage audio broadcast.
              </p>
            </div>
          )}
        </div>

        <Button asChild size="default">
          <Link to="/class-control">
            <MonitorCog aria-hidden />
            Open class control
          </Link>
        </Button>
      </section>

      {/* Band 2: Compact 3-KPI Telemetry Row */}
      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatWidget
          label="Stations online"
          value={lab.onlineCount}
          unit={`/ ${TOTAL_SEATS}`}
          tone={lab.socketError ? 'offline' : 'online'}
          caption={onlineDelta ?? `Teacher ready · ${offlineCount} offline`}
        />
        <StatWidget
          label="Student seats occupied"
          value={lab.seatedCount}
          unit={`/ ${STUDENT_SEATS}`}
          tone={lab.seatedCount > 0 ? 'info' : 'brand'}
          caption={`${seatFillPct}% student capacity · ${lab.lockedCount} locked`}
        />
        <div className="rounded-card border border-hairline bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">Needs attention</p>
            <Badge variant={attentionCount > 0 ? 'warning' : 'success'}>{attentionCount > 0 ? 'Review' : 'Clear'}</Badge>
          </div>
          <p className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[1.625rem] font-bold leading-none tracking-tight text-foreground tabular-nums">{attentionCount}</span>
            <span className="text-[13px] font-medium text-muted-foreground">{attentionCount === 1 ? 'item' : 'items'}</span>
          </p>
          <p className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate tabular-nums">
              {lab.errorCount} seat error{lab.errorCount === 1 ? '' : 's'} · {lab.unclaimed.length} unassigned
            </span>
            <Link to="/class-control" className="shrink-0 font-semibold text-brand hover:underline">
              Inspect &rarr;
            </Link>
          </p>
        </div>
      </div>

      {/* Band 3: Lab Occupancy + Seat Distribution (Fits above 720p/768p fold) */}
      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Lab occupancy"
          description="Live readings sampled every 30 s while console is open"
          actions={
            <ChartLegend
              items={[
                { label: 'Online', color: 'var(--color-chart-1)', value: latest?.online ?? lab.onlineCount },
                { label: 'Seated', color: 'var(--color-brand)', value: latest?.seated ?? lab.seatedCount },
              ]}
            />
          }
        >
          <LineChart
            data={lab.history}
            series={[
              { key: 'online', label: 'Online', color: 'var(--color-chart-1)' },
              { key: 'seated', label: 'Seated', color: 'var(--color-brand)' },
            ]}
            yMax={TOTAL_SEATS}
            height={136}
            formatX={(x) => timeFmt.format(x)}
            empty="Collecting live readings — occupancy curve appears after the first minute."
            ariaLabel="Stations online and students seated over time"
          />
        </Panel>

        <Panel className="xl:col-span-5" title="Seat status distribution" description={`${TOTAL_SEATS} seats mapped across classroom grid`}>
          <div className="mb-3.5 flex h-2.5 w-full overflow-hidden rounded-pill bg-muted" role="img" aria-label={`Seat distribution across ${TOTAL_SEATS} seats`}>
            {distribution
              .filter((d) => d.count > 0)
              .map((d) => (
                <div
                  key={d.key}
                  style={{ width: `${Math.max(2, (d.count / TOTAL_SEATS) * 100)}%`, background: d.color }}
                  title={`${d.label}: ${d.count}`}
                />
              ))}
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs tabular-nums">
            {distribution.map((d) => (
              <div key={d.key} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 truncate text-muted-foreground">
                  <span className={cn('h-2 w-2 shrink-0 rounded-full', d.dot)} aria-hidden />
                  <span className="truncate">{d.label}</span>
                </span>
                <span className="font-semibold text-foreground">{d.count}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Band 4: Recent Submissions & Average Scores */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-8"
          title="Recent submissions"
          flush
          actions={
            <Button asChild variant="outline" size="sm">
              <Link to="/gradebook">Open gradebook</Link>
            </Button>
          }
        >
          {submissions.recent.length === 0 ? (
            <p className="px-4 py-5 text-xs text-muted-foreground">
              {attemptsLoading ? 'Loading recent submissions…' : 'No student submissions in this queue yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table data-flush-table className="w-full min-w-[540px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-hairline text-left text-[11.5px] text-muted-foreground">
                    <th>Student</th>
                    <th>Exercise</th>
                    <th>Type</th>
                    <th>Score</th>
                    <th className="text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {submissions.recent.map((a) => {
                    const pct = scorePercent(a);
                    return (
                      <tr key={a.id} className="transition-colors hover:bg-muted/40">
                        <td>
                          <p className="font-semibold text-foreground">{a.student.fullName}</p>
                          <p className="font-mono text-[11px] text-muted-foreground">{a.student.serviceNumber}</p>
                        </td>
                        <td className="max-w-[220px] truncate text-foreground">{a.exercise.title}</td>
                        <td className="text-muted-foreground">{activityLabel(a.exercise.type)}</td>
                        <td className="tabular-nums">
                          {pct === null ? (
                            <Badge variant="warning">Pending</Badge>
                          ) : (
                            <Badge variant="success">{pct}%</Badge>
                          )}
                        </td>
                        <td className="whitespace-nowrap text-right text-xs text-muted-foreground">{relativeTime(a.submittedAt!)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel
          className="xl:col-span-4"
          title="Scores by exercise type"
          actions={
            submissions.overallAvg !== null ? (
              <Badge variant="secondary" className="tabular-nums">
                Avg {submissions.overallAvg}%
              </Badge>
            ) : undefined
          }
        >
          <BarList
            data={submissions.barRows}
            color="var(--color-brand)"
            max={100}
            formatValue={(v) => `${v}%`}
            height={88}
            empty={attemptsLoading ? 'Loading scores…' : 'Average scores appear once tests are marked.'}
          />
        </Panel>
      </div>
    </div>
  );
}
