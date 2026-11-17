import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Download,
  FileText,
  History,
  LayoutGrid,
  Lightbulb,
  List,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { studentReportsApi, type ClassReport, type StudentStatus, type StudentSummary } from '../../lib/student-reports-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { SparkLine } from '@/components/charts/charts';
import { cn } from '@/lib/utils';
import { AttemptHistoryPanel } from './AttemptHistoryPanel';
import { TopicAssignmentPanel } from './TopicAssignmentPanel';
import { EmptyNote, STATUS_META, StatusBadge, TrendBadge, downloadCsv, fmtDuration, timeAgo } from './shared';
import { Avatar, BandColumns, Card, Kpi, Meter, ScoreRing, StatusStack, scoreColor } from './viz';

type SortKey = 'name' | 'status' | 'attempts' | 'avg' | 'trend' | 'time' | 'last';
const PAGE_SIZE = 12;

const STATUS_FILTERS: Array<{ key: 'ALL' | StudentStatus; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'AT_RISK', label: 'At risk' },
  { key: 'NEEDS_ATTENTION', label: 'Needs attention' },
  { key: 'INACTIVE', label: 'Inactive' },
  { key: 'ON_TRACK', label: 'On track' },
  { key: 'EXCELLING', label: 'Excelling' },
  { key: 'NOT_STARTED', label: 'Not started' },
];

function sortValue(s: StudentSummary, key: SortKey): number | string {
  switch (key) {
    case 'name':
      return s.fullName.toLowerCase();
    case 'status':
      return STATUS_META[s.status].order;
    case 'attempts':
      return s.attempts;
    case 'avg':
      return s.avgPercentage ?? -1;
    case 'trend':
      return s.trend ?? -999;
    case 'time':
      return s.timeSpentSec;
    case 'last':
      return s.lastActiveAt ? new Date(s.lastActiveAt).getTime() : 0;
  }
}

/**
 * Teacher → Student Reports. Pick a class and see how it is doing, who needs
 * help, who is shining — then open any student's full report card.
 */
export function StudentReportsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [passMarkInput, setPassMarkInput] = useState('50');
  const passMark = Math.min(100, Math.max(1, Number(passMarkInput) || 50));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>('ALL');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'status', dir: 'asc' });
  const [view, setView] = useState<'list' | 'cards'>('list');
  const [page, setPage] = useState(0);
  const [sectionTab, setSectionTab] = useState<'overview' | 'attempts' | 'assignments'>(() => {
    const v = params.get('view');
    return v === 'attempts' || v === 'assignments' ? v : 'overview';
  });
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const classes = useQuery({ queryKey: queryKeys.reportClasses, queryFn: studentReportsApi.classes });
  const batchId = params.get('class') ?? classes.data?.[0]?.id ?? '';

  useEffect(() => {
    if (!params.get('class') && classes.data?.[0]) setParams({ class: classes.data[0].id }, { replace: true });
  }, [classes.data, params, setParams]);

  const report = useQuery({
    queryKey: queryKeys.classReport(batchId, passMark),
    queryFn: () => studentReportsApi.classReport(batchId, passMark),
    enabled: !!batchId,
    refetchInterval: 60_000,
  });
  const data = report.data;

  useEffect(() => setPage(0), [search, statusFilter, sort, batchId]);

  useEffect(() => {
    if (!data?.students.length) {
      setSelectedStudentId('');
      return;
    }
    if (selectedStudentId && data.students.some((s) => s.id === selectedStudentId)) return;
    const firstActive = data.students.find((s) => s.attempts > 0) ?? data.students[0]!;
    setSelectedStudentId(firstActive.id);
  }, [data, selectedStudentId]);

  const openUserHistory = (studentId: string) => {
    setSelectedStudentId(studentId);
    setSectionTab('attempts');
  };

  const rows = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    const filtered = data.students.filter(
      (s) => (statusFilter === 'ALL' || s.status === statusFilter) && (!q || s.fullName.toLowerCase().includes(q) || s.serviceNumber.toLowerCase().includes(q)),
    );
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const x = sortValue(a, sort.key);
      const y = sortValue(b, sort.key);
      const c = typeof x === 'string' && typeof y === 'string' ? x.localeCompare(y) : (x as number) - (y as number);
      return c * dir || a.fullName.localeCompare(b.fullName);
    });
  }, [data, search, statusFilter, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const open = (id: string) => navigate(`/student-reports/${id}?class=${batchId}`);

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' || key === 'status' ? 'asc' : 'desc' }));
  }

  function exportCsv() {
    if (!data) return;
    downloadCsv(`class-report-${data.batch.code}.csv`, [
      ['Service No.', 'Name', 'Status', 'Tests', 'Passed', 'Failed', 'Average %', 'Best %', 'Last %', 'Trend', 'Time spent', 'Assignments done', 'Assignments overdue', 'Dictionary lookups', 'Last active', 'Flags'],
      ...data.students.map((s) => [s.serviceNumber, s.fullName, STATUS_META[s.status].label, s.attempts, s.passed, s.failed, s.avgPercentage, s.bestPercentage, s.lastPercentage, s.trend, fmtDuration(s.timeSpentSec), `${s.assignmentsCompleted}/${s.assignmentsTotal}`, s.assignmentsOverdue, s.dictionaryLookups, s.lastActiveAt ?? '', s.flags.join('; ')]),
    ]);
  }

  const noClasses = classes.isSuccess && classes.data.length === 0;

  return (
    <div>
      <PageTitle
        title="Student Reports"
        subtitle="How your class is doing — and the full story behind every student."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void report.refetch()} disabled={report.isFetching || !batchId}>
              <RefreshCw className={cn(report.isFetching && 'animate-spin')} /> Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={!data}>
              <Download /> Export CSV
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-end gap-4">
        <label className="min-w-64 flex-1 text-xs font-medium text-muted-foreground sm:max-w-md">
          Class
          <NativeSelect className="mt-1.5 w-full" value={batchId} onChange={(e) => setParams({ class: e.target.value })} disabled={!classes.data?.length}>
            {classes.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.code}) · {c.students} student{c.students === 1 ? '' : 's'}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label className="w-32 text-xs font-medium text-muted-foreground" title="A test at or above this percentage counts as passed">
          Pass mark %
          <Input className="mt-1.5" type="number" min={1} max={100} value={passMarkInput} onChange={(e) => setPassMarkInput(e.target.value)} />
        </label>
      </div>

      {noClasses && <EmptyNote>You are not assigned to any class yet. Once an admin links you to a class, its students appear here.</EmptyNote>}
      {report.isError && <EmptyNote>Could not load this class report. {(report.error as Error).message}</EmptyNote>}
      {report.isLoading && batchId && <p className="py-16 text-center text-sm text-muted-foreground">Building the class report…</p>}

      {data && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-max gap-1.5 rounded-[16px] border border-border bg-card p-1.5">
              <button
                type="button"
                onClick={() => setSectionTab('overview')}
                className={cn(
                  'flex items-center gap-2 rounded-[11px] px-4 py-2 text-sm font-medium transition-all',
                  sectionTab === 'overview'
                    ? 'bg-brand text-brand-ink shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <BarChart3 className="h-4 w-4" aria-hidden />
                <span>Class overview</span>
              </button>
              <button
                type="button"
                onClick={() => setSectionTab('attempts')}
                className={cn(
                  'flex items-center gap-2 rounded-[11px] px-4 py-2 text-sm font-medium transition-all',
                  sectionTab === 'attempts'
                    ? 'bg-brand text-brand-ink shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <History className="h-4 w-4" aria-hidden />
                <span>Attempt history &amp; content (user-wise)</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 text-xs tabular-nums',
                    sectionTab === 'attempts' ? 'bg-white/15' : 'bg-muted text-foreground',
                  )}
                >
                  {data.kpis.totalAttempts}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSectionTab('assignments')}
                className={cn(
                  'flex items-center gap-2 rounded-[11px] px-4 py-2 text-sm font-medium transition-all',
                  sectionTab === 'assignments'
                    ? 'bg-brand text-brand-ink shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                <span>Assignments</span>
              </button>
            </div>
          </div>

          {sectionTab !== 'overview' ? (
            <UserWiseStudentWorkspace
              mode={sectionTab}
              students={data.students}
              batchId={data.batch.id}
              passMark={passMark}
              selectedStudentId={selectedStudentId}
              onSelectStudent={setSelectedStudentId}
              onSwitchMode={setSectionTab}
            />
          ) : (
            <>
              <Hero data={data} />
              <KpiGrid data={data} />
              <Spotlight data={data} onOpen={open} />
              <Insights data={data} />

              {/* -------------------------------------------------------- roster */}
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-5">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">All students</h2>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">
                      {rows.length} of {data.students.length} shown · click a student for their report card, or inspect attempt history &amp; content user-wise
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                      <Input className="h-9 w-60 pl-9" placeholder="Search name or number" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </span>
                    <div className="flex rounded-control border border-input bg-card p-0.5" role="group" aria-label="View">
                      {(['list', 'cards'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setView(v)}
                          aria-pressed={view === v}
                          title={v === 'list' ? 'Table view' : 'Card view'}
                          className={cn('flex h-8 w-9 items-center justify-center rounded-[9px] text-muted-foreground transition-colors', view === v && 'bg-brand text-brand-ink')}
                        >
                          {v === 'list' ? <List className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 border-b border-border bg-muted/30 px-6 py-3">
                  {STATUS_FILTERS.map((f) => {
                    const count = f.key === 'ALL' ? data.students.length : data.statusCounts[f.key];
                    const on = statusFilter === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setStatusFilter(f.key)}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-pill border px-3.5 py-1.5 text-[13px] font-medium transition-all',
                          on ? 'border-brand bg-brand text-brand-ink shadow-sm' : 'border-border bg-card text-muted-foreground hover:border-brand/40 hover:text-foreground',
                        )}
                      >
                        {f.key !== 'ALL' && <span className="h-2 w-2 rounded-full" style={{ background: STATUS_META[f.key].dot }} aria-hidden />}
                        {f.label}
                        <span className={cn('rounded-full px-1.5 text-xs tabular-nums', on ? 'bg-white/15' : 'bg-muted text-foreground')}>{count}</span>
                      </button>
                    );
                  })}
                </div>

                {rows.length === 0 ? (
                  <div className="p-8">
                    <EmptyNote>No students match these filters.</EmptyNote>
                  </div>
                ) : view === 'list' ? (
                  <RosterTable rows={pageRows} passMark={data.passMark} sort={sort} onSort={toggleSort} onOpen={open} onOpenHistory={openUserHistory} />
                ) : (
                  <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-3">
                    {pageRows.map((s) => (
                      <StudentCard key={s.id} s={s} passMark={data.passMark} onOpen={open} onOpenHistory={openUserHistory} />
                    ))}
                  </div>
                )}

                {pages > 1 && (
                  <div className="flex items-center justify-between border-t border-border px-6 py-3.5 text-[13px] text-muted-foreground">
                    <span>
                      Showing {page * PAGE_SIZE + 1}–{Math.min(rows.length, (page + 1) * PAGE_SIZE)} of {rows.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
                        <ChevronLeft /> Prev
                      </Button>
                      <span className="px-2 tabular-nums">
                        {page + 1} / {pages}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(pages - 1, p + 1))} disabled={page >= pages - 1}>
                        Next <ChevronRight />
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------- hero

function Hero({ data }: { data: ClassReport }) {
  const k = data.kpis;
  const activePct = k.students ? Math.round((k.activeLast7Days / k.students) * 100) : 0;
  return (
    <Card dark className="relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#0F8062]/40 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#F8E7C9]/10 blur-3xl" aria-hidden />
      <div className="relative grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <div className="flex items-center gap-6">
          <ScoreRing value={k.avgPercentage} size={148} stroke={13} label="class avg" passMark={data.passMark} onDark />
          <div className="lg:hidden">
            <HeroTitle data={data} />
          </div>
        </div>
        <div className="min-w-0">
          <div className="hidden lg:block">
            <HeroTitle data={data} />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            <HeroStat label="Pass rate" value={k.passRate === null ? '—' : `${k.passRate}%`} />
            <HeroStat label="Tests taken" value={k.totalAttempts} />
            <HeroStat label="Active this week" value={`${k.activeLast7Days}/${k.students}`}>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-brand-ink" style={{ width: `${activePct}%` }} />
              </div>
            </HeroStat>
            <HeroStat label="Study time" value={fmtDuration(k.totalTimeSec)} />
          </dl>
        </div>
      </div>
      <div className="relative mt-7 border-t border-white/10 pt-5">
        <StatusStack counts={data.statusCounts} onDark />
      </div>
    </Card>
  );
}

function HeroTitle({ data }: { data: ClassReport }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-ink-muted">Class overview</p>
      <h2 className="mt-1 text-[26px] font-semibold leading-tight text-brand-ink">{data.batch.name}</h2>
      <p className="mt-1 text-sm text-brand-ink-muted">
        {data.batch.code} · {data.kpis.students} students · pass mark {data.passMark}% · updated {timeAgo(data.generatedAt)}
      </p>
    </div>
  );
}

function HeroStat({ label, value, children }: { label: string; value: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-brand-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-[26px] font-semibold leading-none tabular-nums text-brand-ink">{value}</dd>
      {children}
    </div>
  );
}

function KpiGrid({ data }: { data: ClassReport }) {
  const k = data.kpis;
  const dailyAttempts = data.daily.map((d) => d.attempts);
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      <Kpi icon={<FileText className="h-5 w-5" />} label="Tests in the last 14 days" value={dailyAttempts.reduce((a, b) => a + b, 0)} tone="info" caption={`${k.totalAttempts} tests taken in total`}>
        <SparkLine values={dailyAttempts.length > 1 ? dailyAttempts : [0, 0]} color="var(--color-status-info)" width={220} height={24} ariaLabel="Tests per day" />
      </Kpi>
      <Kpi icon={<AlertTriangle className="h-5 w-5" />} label="Need attention" value={k.needAttention} tone={k.needAttention ? 'warn' : 'good'} caption="At risk, slipping or inactive students" />
      <Kpi icon={<CalendarClock className="h-5 w-5" />} label="Overdue assignments" value={k.overdueAssignments} tone={k.overdueAssignments ? 'bad' : 'good'} caption={k.overdueAssignments ? 'Past their due date, not handed in' : 'Everyone is up to date'} />
      <Kpi icon={<Crown className="h-5 w-5" />} label="Excelling" value={data.statusCounts.EXCELLING} tone="good" caption="Averaging 85% or more across 3+ tests" />
    </div>
  );
}

// ------------------------------------------------------------------ spotlight

function Spotlight({ data, onOpen }: { data: ClassReport; onOpen: (id: string) => void }) {
  const attention = data.students.filter((s) => s.status === 'AT_RISK' || s.status === 'NEEDS_ATTENTION' || s.status === 'INACTIVE').sort((a, b) => STATUS_META[a.status].order - STATUS_META[b.status].order || (a.avgPercentage ?? 101) - (b.avgPercentage ?? 101)).slice(0, 4);
  const top = data.students.filter((s) => s.attempts > 0 && s.avgPercentage !== null).sort((a, b) => (b.avgPercentage ?? 0) - (a.avgPercentage ?? 0)).slice(0, 5);
  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <Card className="p-6 lg:col-span-3">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-status-pending/15 text-status-pending">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">Needs your attention</h2>
            <p className="text-[13px] text-muted-foreground">Students most likely to fall behind</p>
          </div>
        </div>
        {attention.length === 0 ? (
          <EmptyNote>Nobody is flagged right now — nice.</EmptyNote>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {attention.map((s) => (
              <button key={s.id} type="button" onClick={() => onOpen(s.id)} className="group rounded-[16px] border border-border bg-muted/30 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card hover:shadow-md">
                <div className="flex items-center gap-3">
                  <Avatar name={s.fullName} size={40} status={s.status} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-foreground">{s.fullName}</p>
                    <p className="text-xs text-muted-foreground">{s.serviceNumber}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <StatusBadge status={s.status} />
                  {s.avgPercentage !== null && (
                    <span className="text-lg font-semibold tabular-nums" style={{ color: scoreColor(s.avgPercentage, data.passMark) }}>
                      {s.avgPercentage}%
                    </span>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 min-h-9 text-[13px] leading-snug text-muted-foreground">{s.flags[0] ?? 'No recent activity'}</p>
              </button>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6 lg:col-span-2">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-status-online/12 text-status-online">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">Top performers</h2>
            <p className="text-[13px] text-muted-foreground">Highest average scores</p>
          </div>
        </div>
        {top.length === 0 ? (
          <EmptyNote>Appears once students complete tests.</EmptyNote>
        ) : (
          <ol className="space-y-1">
            {top.map((s, i) => (
              <li key={s.id}>
                <button type="button" onClick={() => onOpen(s.id)} className="flex w-full items-center gap-3 rounded-[14px] px-2.5 py-2 text-left transition-colors hover:bg-accent/70">
                  <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold', i === 0 ? 'bg-[#F5C84C] text-[#5a4300]' : i === 1 ? 'bg-[#D5DAD7] text-[#3b4440]' : i === 2 ? 'bg-[#E3B48A] text-[#5a3410]' : 'bg-muted text-muted-foreground')}>{i + 1}</span>
                  <Avatar name={s.fullName} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{s.fullName}</p>
                    <p className="text-xs text-muted-foreground">{s.attempts} tests</p>
                  </div>
                  <span className="text-base font-semibold tabular-nums text-status-online">{s.avgPercentage}%</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------- insights

function Insights({ data }: { data: ClassReport }) {
  const bands = [
    { color: '#C0432F' },
    { color: '#D98A2B' },
    { color: '#C9B73A' },
    { color: '#4FA36A' },
    { color: '#1F8A55' },
    { color: '#0F6B48' },
  ];
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="p-6">
        <h2 className="text-base font-semibold text-foreground">Score distribution</h2>
        <p className="mb-5 mt-0.5 text-[13px] text-muted-foreground">Every completed test, by percentage band</p>
        <BandColumns height={250} data={data.distribution.map((d, i) => ({ key: d.label, label: d.label, value: d.count, color: bands[i]!.color, detail: `${d.count} test${d.count === 1 ? '' : 's'}` }))} />
      </Card>

      <Card className="p-6">
        <h2 className="text-base font-semibold text-foreground">Average by skill area</h2>
        <p className="mb-5 mt-0.5 text-[13px] text-muted-foreground">Tick marks the pass line</p>
        {data.categories.length === 0 ? (
          <EmptyNote>No completed tests yet.</EmptyNote>
        ) : (
          <ul className="space-y-4">
            {data.categories.slice(0, 7).map((c) => (
              <li key={c.category}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-medium text-foreground">{c.category}</span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums" style={{ color: scoreColor(c.avgPercentage, data.passMark) }}>
                    {c.avgPercentage}%
                  </span>
                </div>
                <Meter value={c.avgPercentage} passMark={data.passMark} />
                <p className="mt-1 text-xs text-muted-foreground">
                  {c.attempts} tests · {c.passRate}% pass rate
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="text-base font-semibold text-foreground">Common weak areas</h2>
        <p className="mb-5 mt-0.5 text-[13px] text-muted-foreground">Topics the class struggles with most</p>
        {data.weakAreas.length === 0 ? (
          <EmptyNote>No weak areas flagged yet.</EmptyNote>
        ) : (
          <ul className="space-y-3">
            {data.weakAreas.slice(0, 6).map((w) => {
              const share = data.kpis.students ? Math.round((w.students / data.kpis.students) * 100) : 0;
              return (
                <li key={w.name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium leading-snug text-foreground">{w.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-status-pending tabular-nums">{w.students} students</span>
                  </div>
                  <Meter value={share} color="var(--color-status-pending)" height={6} className="mt-1.5" />
                </li>
              );
            })}
          </ul>
        )}
        {data.weakAreas[0] && (
          <p className="mt-6 flex gap-2.5 rounded-[14px] bg-brand-soft px-4 py-3 text-[13px] leading-snug text-brand">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>Consider a revision session on <strong>{data.weakAreas[0].name}</strong> — {data.weakAreas[0].students} of {data.kpis.students} students were flagged.</span>
          </p>
        )}
      </Card>
    </div>
  );
}

// --------------------------------------------------------------------- roster

function Th({ label, k, sort, onSort, align, className }: { label: string; k: SortKey; sort: { key: SortKey; dir: 'asc' | 'desc' }; onSort: (k: SortKey) => void; align?: 'right'; className?: string }) {
  const on = sort.key === k;
  return (
    <th className={cn('px-3 py-3 font-medium', align === 'right' && 'text-right', className)} aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => onSort(k)} className={cn('inline-flex items-center gap-1 transition-colors hover:text-foreground', on && 'text-foreground', align === 'right' && 'flex-row-reverse')}>
        {label}
        {on && (sort.dir === 'asc' ? <ArrowUp className="h-3 w-3" aria-hidden /> : <ArrowDown className="h-3 w-3" aria-hidden />)}
      </button>
    </th>
  );
}

function RosterTable({
  rows,
  passMark,
  sort,
  onSort,
  onOpen,
  onOpenHistory,
}: {
  rows: StudentSummary[];
  passMark: number;
  sort: { key: SortKey; dir: 'asc' | 'desc' };
  onSort: (k: SortKey) => void;
  onOpen: (id: string) => void;
  onOpenHistory: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
            <Th label="Student" k="name" sort={sort} onSort={onSort} className="pl-6" />
            <Th label="Status" k="status" sort={sort} onSort={onSort} />
            <Th label="Average" k="avg" sort={sort} onSort={onSort} />
            <Th label="Trend" k="trend" sort={sort} onSort={onSort} />
            <th className="px-3 py-3 font-medium">Recent</th>
            <Th label="Tests" k="attempts" sort={sort} onSort={onSort} align="right" />
            <Th label="Time" k="time" sort={sort} onSort={onSort} align="right" />
            <Th label="Last active" k="last" sort={sort} onSort={onSort} />
            <th className="py-3 pl-3 pr-6 text-right font-medium">Content</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} tabIndex={0} onClick={() => onOpen(s.id)} onKeyDown={(e) => e.key === 'Enter' && onOpen(s.id)} className="group cursor-pointer border-b border-border/60 outline-none transition-colors last:border-0 hover:bg-accent/50 focus-visible:bg-accent/50">
              <td className="py-4 pl-6 pr-3">
                <div className="flex items-center gap-3.5">
                  <Avatar name={s.fullName} size={40} status={s.attempts || s.lastActiveAt ? s.status : undefined} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{s.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.serviceNumber}
                      {!s.active && ' · disabled'}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-3 py-4">
                <StatusBadge status={s.status} />
                {s.flags[0] && s.status !== 'NOT_STARTED' && <p className="mt-1.5 max-w-48 text-xs leading-snug text-muted-foreground" title={s.flags.join('\n')}>{s.flags[0]}</p>}
              </td>
              <td className="px-3 py-4">
                {s.avgPercentage === null ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <div className="w-36">
                    <div className="mb-1 flex items-baseline justify-between">
                      <span className="text-base font-semibold tabular-nums" style={{ color: scoreColor(s.avgPercentage, passMark) }}>
                        {s.avgPercentage}%
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">best {s.bestPercentage}%</span>
                    </div>
                    <Meter value={s.avgPercentage} passMark={passMark} height={6} />
                  </div>
                )}
              </td>
              <td className="px-3 py-4">
                <TrendBadge value={s.trend} />
              </td>
              <td className="px-3 py-4">
                {s.spark.length > 1 ? <SparkLine values={s.spark} color={scoreColor(s.avgPercentage, passMark)} width={96} height={28} ariaLabel={`Recent scores for ${s.fullName}`} /> : <span className="text-xs text-muted-foreground">—</span>}
              </td>
              <td className="px-3 py-4 text-right">
                <span className="font-semibold tabular-nums text-foreground">{s.attempts}</span>
                {s.attempts > 0 && (
                  <p className="text-xs tabular-nums">
                    <span className="text-status-online">{s.passed} pass</span> · <span className={s.failed ? 'text-destructive' : 'text-muted-foreground'}>{s.failed} fail</span>
                  </p>
                )}
              </td>
              <td className="px-3 py-4 text-right text-[13px] tabular-nums text-muted-foreground">{fmtDuration(s.timeSpentSec)}</td>
              <td className="px-3 py-4 text-[13px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {timeAgo(s.lastActiveAt)}
                </span>
              </td>
              <td className="py-4 pl-3 pr-6 text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenHistory(s.id);
                  }}
                >
                  <History className="h-3.5 w-3.5" aria-hidden />
                  <span>History</span>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StudentCard({
  s,
  passMark,
  onOpen,
  onOpenHistory,
}: {
  s: StudentSummary;
  passMark: number;
  onOpen: (id: string) => void;
  onOpenHistory: (id: string) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(s.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(s.id);
        }
      }}
      className="group cursor-pointer rounded-[18px] border border-border bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg"
    >
      <div className="flex items-center gap-3.5">
        <Avatar name={s.fullName} size={46} status={s.attempts || s.lastActiveAt ? s.status : undefined} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-foreground">{s.fullName}</p>
          <p className="text-xs text-muted-foreground">{s.serviceNumber}</p>
        </div>
        <ScoreRing value={s.avgPercentage} size={54} stroke={6} passMark={passMark} />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <StatusBadge status={s.status} />
        <TrendBadge value={s.trend} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] bg-muted/50 p-3 text-center">
        <div>
          <p className="text-base font-semibold tabular-nums text-foreground">{s.attempts}</p>
          <p className="text-[11px] text-muted-foreground">tests</p>
        </div>
        <div>
          <p className="text-base font-semibold tabular-nums text-status-online">{s.passed}</p>
          <p className="text-[11px] text-muted-foreground">passed</p>
        </div>
        <div>
          <p className={cn('text-base font-semibold tabular-nums', s.failed ? 'text-destructive' : 'text-muted-foreground')}>{s.failed}</p>
          <p className="text-[11px] text-muted-foreground">failed</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" aria-hidden /> {timeAgo(s.lastActiveAt)}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onOpenHistory(s.id);
          }}
        >
          <History className="h-3.5 w-3.5" aria-hidden />
          <span>Attempts</span>
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------ user-wise student browser

function UserWiseStudentWorkspace({
  mode,
  students,
  batchId,
  passMark,
  selectedStudentId,
  onSelectStudent,
  onSwitchMode,
}: {
  mode: 'attempts' | 'assignments';
  students: StudentSummary[];
  batchId: string;
  passMark: number;
  selectedStudentId: string;
  onSelectStudent: (studentId: string) => void;
  onSwitchMode: (mode: 'attempts' | 'assignments') => void;
}) {
  const [userSearch, setUserSearch] = useState('');
  const [onlyWithAttempts, setOnlyWithAttempts] = useState(false);

  const visibleStudents = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return [...students]
      .filter((s) => {
        if (onlyWithAttempts && s.attempts === 0) return false;
        if (!q) return true;
        return s.fullName.toLowerCase().includes(q) || s.serviceNumber.toLowerCase().includes(q);
      })
      .sort((a, b) => b.attempts - a.attempts || a.fullName.localeCompare(b.fullName));
  }, [students, userSearch, onlyWithAttempts]);

  const activeSummary = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? visibleStudents[0] ?? null,
    [students, visibleStudents, selectedStudentId],
  );
  const activeId = activeSummary?.id ?? '';

  const reportQuery = useQuery({
    queryKey: queryKeys.studentReport(activeId, passMark),
    queryFn: () => studentReportsApi.studentReport(activeId, passMark),
    enabled: !!activeId,
  });

  if (students.length === 0) {
    return <EmptyNote>No students are enrolled in this class yet.</EmptyNote>;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr] lg:items-start">
      <Card className="overflow-hidden lg:sticky lg:top-24">
        <div className="space-y-3 border-b border-border p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Students ({visibleStudents.length})</h2>
            <button
              type="button"
              onClick={() => setOnlyWithAttempts((v) => !v)}
              className={cn(
                'rounded-pill border px-2.5 py-1 text-[11px] font-medium transition-colors',
                onlyWithAttempts
                  ? 'border-brand bg-brand text-brand-ink'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              With attempts
            </button>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              className="h-9 pl-8 text-sm"
              placeholder="Find student or number"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
          </div>
        </div>

        <ul className="max-h-[600px] divide-y divide-border/60 overflow-y-auto">
          {visibleStudents.length === 0 ? (
            <li className="p-4 text-center text-xs text-muted-foreground">No matching students.</li>
          ) : (
            visibleStudents.map((s) => {
              const selected = s.id === activeId;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelectStudent(s.id)}
                    className={cn(
                      'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors',
                      selected ? 'bg-brand-soft' : 'hover:bg-accent/50',
                    )}
                  >
                    <Avatar name={s.fullName} size={36} status={s.attempts || s.lastActiveAt ? s.status : undefined} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{s.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">{s.serviceNumber}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span
                        className="block text-sm font-bold tabular-nums"
                        style={{ color: s.avgPercentage !== null ? scoreColor(s.avgPercentage, passMark) : undefined }}
                      >
                        {s.avgPercentage !== null ? `${s.avgPercentage}%` : '—'}
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {s.attempts} {s.attempts === 1 ? 'attempt' : 'attempts'}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </Card>

      <div className="min-w-0 space-y-5">
        {activeSummary && (
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <Avatar name={activeSummary.fullName} size={46} status={activeSummary.status} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold text-foreground">{activeSummary.fullName}</h2>
                  <StatusBadge status={activeSummary.status} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {activeSummary.serviceNumber} · {activeSummary.attempts} completed ·{' '}
                  {activeSummary.avgPercentage !== null ? `${activeSummary.avgPercentage}% avg · ` : ''}
                  {fmtDuration(activeSummary.timeSpentSec)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSwitchMode(mode === 'attempts' ? 'assignments' : 'attempts')}
              >
                {mode === 'attempts' ? (
                  <>
                    <BookOpen className="h-3.5 w-3.5" aria-hidden />
                    <span>Write assignment</span>
                  </>
                ) : (
                  <>
                    <History className="h-3.5 w-3.5" aria-hidden />
                    <span>View attempt history</span>
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link
                  to={`/student-reports/${activeSummary.id}?class=${batchId}&tab=${mode === 'assignments' ? 'assignments' : 'tests'}`}
                >
                  Open full report card <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </Button>
            </div>
          </Card>
        )}

        {reportQuery.isLoading ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Loading student data…</p>
        ) : reportQuery.isError ? (
          <EmptyNote>
            Could not load student data. {reportQuery.error instanceof Error ? reportQuery.error.message : ''}
          </EmptyNote>
        ) : reportQuery.data ? (
          mode === 'assignments' ? (
            <TopicAssignmentPanel report={reportQuery.data} classId={batchId} />
          ) : (
            <AttemptHistoryPanel report={reportQuery.data} classId={batchId} autoExpandFirst />
          )
        ) : null}
      </div>
    </div>
  );
}

