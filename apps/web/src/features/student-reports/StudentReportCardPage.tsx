import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  Clock,
  Download,
  FileText,
  Flame,
  Gauge,
  History,
  Languages,
  Lightbulb,
  Printer,
  Search,
  Trophy,
  XCircle,
} from 'lucide-react';
import { studentReportsApi, type AttemptView, type StudentReport } from '../../lib/student-reports-api';
import { queryKeys } from '../../lib/query-keys';
import { PageTitle } from '@/components/layout/PageTitle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { BarList, LineChart } from '@/components/charts/charts';
import { cn } from '@/lib/utils';
import { EmptyNote, PctChip, Section, StatusBadge, TrendBadge, downloadCsv, fmtDate, fmtDateTime, fmtDuration, timeAgo } from './shared';
import { AreaTrend, Avatar, Card, Kpi, Meter, ScoreRing, scoreColor } from './viz';

const SOURCE_LABEL: Record<AttemptView['source'], string> = {
  EXERCISE: 'Assigned test',
  LINGO: 'Lingo workspace',
  LEGACY: 'Imported record',
};

type TabKey = 'overview' | 'tests' | 'skills' | 'assignments' | 'activity' | 'engagement';

/** Plain-language findings derived from the numbers, so a teacher needn't read every chart. */
function insights(r: StudentReport): Array<{ tone: 'good' | 'bad' | 'info'; title: string; text: string }> {
  const out: Array<{ tone: 'good' | 'bad' | 'info'; title: string; text: string }> = [];
  const s = r.summary;
  if (s.attempts === 0) {
    out.push({ tone: 'info', title: 'Nothing to analyse yet', text: 'This student has not completed a test. Findings appear after the first one.' });
    return out;
  }
  const byAvg = [...r.categories].sort((a, b) => b.avgPercentage - a.avgPercentage);
  if (byAvg.length >= 2) {
    const best = byAvg[0]!;
    const worst = byAvg[byAvg.length - 1]!;
    out.push({ tone: 'good', title: 'Strongest area', text: `${best.category} — ${best.avgPercentage}% average over ${best.attempts} test${best.attempts === 1 ? '' : 's'}.` });
    if (worst.avgPercentage < r.passMark + 10) out.push({ tone: 'bad', title: 'Weakest area', text: `${worst.category} — ${worst.avgPercentage}% average. Needs targeted practice.` });
  }
  if (s.trend !== null) {
    if (s.trend >= 5) out.push({ tone: 'good', title: 'Improving', text: `The last three tests average ${s.trend} points higher than the three before.` });
    else if (s.trend <= -5) out.push({ tone: 'bad', title: 'Declining', text: `The last three tests average ${Math.abs(s.trend)} points lower than the three before.` });
  }
  const failed = r.attempts.filter((a) => a.passed === false);
  const titles = new Map<string, number>();
  for (const a of failed) titles.set(a.title.replace(/\s*\(Attempt #\d+\)/, ''), (titles.get(a.title.replace(/\s*\(Attempt #\d+\)/, '')) ?? 0) + 1);
  const repeat = [...titles.entries()].find(([, n]) => n >= 2);
  if (repeat) out.push({ tone: 'bad', title: 'Repeated failures', text: `Failed “${repeat[0]}” ${repeat[1]} times — revisit the underlying lesson.` });
  if (r.weakAreas[0]) out.push({ tone: 'bad', title: 'Most frequent weak spot', text: `${r.weakAreas[0].name} — flagged ${r.weakAreas[0].occurrences} times.` });
  if (r.assignmentStats.overdue > 0) out.push({ tone: 'bad', title: 'Overdue work', text: `${r.assignmentStats.overdue} assignment${r.assignmentStats.overdue === 1 ? ' is' : 's are'} past due.` });
  if (s.inProgress > 0) out.push({ tone: 'info', title: 'Unfinished tests', text: `${s.inProgress} test${s.inProgress === 1 ? ' was' : 's were'} started but never submitted.` });
  if (s.streakDays >= 3) out.push({ tone: 'good', title: 'On a streak', text: `Active ${s.streakDays} days in a row.` });
  if (out.length === 0) out.push({ tone: 'good', title: 'Steady progress', text: 'No concerns — results are consistent and on track.' });
  return out;
}

export function StudentReportCardPage() {
  const { studentId = '' } = useParams();
  const [params] = useSearchParams();
  const classId = params.get('class');
  const [passMark] = useState(50);
  const [tab, setTab] = useState<TabKey>('overview');
  const [printing, setPrinting] = useState(false);

  const q = useQuery({
    queryKey: queryKeys.studentReport(studentId, passMark),
    queryFn: () => studentReportsApi.studentReport(studentId, passMark),
    enabled: !!studentId,
    refetchInterval: 60_000,
  });
  const r = q.data;

  useEffect(() => {
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    return () => window.removeEventListener('afterprint', done);
  }, []);
  function print() {
    setPrinting(true);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  }

  const backTo = classId ? `/student-reports?class=${classId}` : '/student-reports';

  if (q.isLoading) return <p className="py-20 text-center text-sm text-muted-foreground">Building the report card…</p>;
  if (q.isError || !r)
    return (
      <div>
        <PageTitle title="Student report" breadcrumbs={[{ label: 'Student Reports', to: backTo }, { label: 'Report card' }]} />
        <EmptyNote>{q.error instanceof Error ? q.error.message : 'Could not load this report.'}</EmptyNote>
      </div>
    );

  const tabs: Array<{ key: TabKey; label: string; icon: ReactNode; count?: number }> = [
    { key: 'overview', label: 'Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { key: 'tests', label: 'Tests & errors', icon: <ClipboardList className="h-4 w-4" />, count: r.attempts.length },
    { key: 'skills', label: 'Skills & vocabulary', icon: <Languages className="h-4 w-4" />, count: r.dictionary.total || undefined },
    { key: 'assignments', label: 'Assignments', icon: <BookOpen className="h-4 w-4" />, count: r.assignmentStats.total || undefined },
    { key: 'activity', label: 'Activity log', icon: <History className="h-4 w-4" />, count: r.timeline.length || undefined },
    { key: 'engagement', label: 'Engagement', icon: <Activity className="h-4 w-4" /> },
  ];
  const show = (k: TabKey) => printing || tab === k;
  const passRate = r.summary.attempts ? Math.round((r.summary.passed / r.summary.attempts) * 100) : null;

  return (
    <div>
      <PageTitle
        title="Student report card"
        subtitle={`Generated ${fmtDateTime(r.generatedAt)} · pass mark ${r.passMark}%`}
        breadcrumbs={[{ label: 'Student Reports', to: backTo }, { label: r.student.fullName }]}
        actions={
          <div className="flex gap-2 print:hidden">
            <Button variant="outline" size="sm" asChild>
              <Link to={backTo}>
                <ChevronLeft /> Back to class
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportAttempts(r)}>
              <Download /> Export CSV
            </Button>
            <Button size="sm" onClick={print}>
              <Printer /> Print / PDF
            </Button>
          </div>
        }
      />

      <Hero r={r} passRate={passRate} />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<FileText className="h-5 w-5" />} label="Tests completed" value={r.summary.attempts} tone="info" caption={`${r.summary.passed} passed · ${r.summary.failed} failed${r.summary.inProgress ? ` · ${r.summary.inProgress} unfinished` : ''}`} />
        <Kpi icon={<Gauge className="h-5 w-5" />} label="Average score" value={r.summary.avgPercentage === null ? '—' : `${r.summary.avgPercentage}%`} tone={r.summary.avgPercentage !== null && r.summary.avgPercentage < r.passMark ? 'bad' : 'good'} caption={<span className="inline-flex items-center gap-2">Trend <TrendBadge value={r.summary.trend} /></span>}>
          <Meter value={r.summary.avgPercentage} passMark={r.passMark} />
        </Kpi>
        <Kpi icon={<Trophy className="h-5 w-5" />} label="Best score" value={r.summary.bestPercentage === null ? '—' : `${r.summary.bestPercentage}%`} tone="good" caption={r.summary.worstPercentage === null ? 'No tests yet' : `Lowest score ${r.summary.worstPercentage}%`} />
        <Kpi icon={<CheckCircle2 className="h-5 w-5" />} label="Pass rate" value={passRate === null ? '—' : `${passRate}%`} tone="good" caption={`Across ${r.summary.attempts} completed tests`} />
        <Kpi icon={<XCircle className="h-5 w-5" />} label="Wrong answers" value={r.summary.totalErrors} tone={r.summary.totalErrors ? 'warn' : 'good'} caption="Questions missed across all tests" />
        <Kpi icon={<Clock className="h-5 w-5" />} label="Time in tests" value={fmtDuration(r.summary.timeSpentSec)} tone="brand" caption={`${r.summary.signIns} seat sign-ins`} />
        <Kpi icon={<Flame className="h-5 w-5" />} label="Active days" value={r.summary.activeDays} tone="warn" caption={`${r.summary.streakDays}-day streak · last 12 weeks`} />
        <Kpi icon={<BookOpen className="h-5 w-5" />} label="Assignments" value={`${r.assignmentStats.completed}/${r.assignmentStats.total}`} tone={r.assignmentStats.overdue ? 'bad' : 'brand'} caption={r.assignmentStats.overdue ? `${r.assignmentStats.overdue} overdue` : r.assignmentStats.total ? 'None overdue' : 'None assigned yet'} />
      </div>

      <nav className="sticky top-[70px] z-10 -mx-1 mt-7 overflow-x-auto bg-background/90 px-1 py-2 backdrop-blur print:hidden" aria-label="Report sections">
        <ul className="flex min-w-max gap-1.5 rounded-[16px] border border-border bg-card p-1.5">
          {tabs.map((t) => (
            <li key={t.key}>
              <button
                type="button"
                onClick={() => setTab(t.key)}
                aria-current={tab === t.key}
                className={cn(
                  'flex items-center gap-2 rounded-[11px] px-4 py-2 text-sm font-medium transition-all',
                  tab === t.key ? 'bg-brand text-brand-ink shadow-sm' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                {t.icon}
                {t.label}
                {t.count !== undefined && <span className={cn('rounded-full px-1.5 text-xs tabular-nums', tab === t.key ? 'bg-white/15' : 'bg-muted')}>{t.count}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-5 space-y-6">
        {show('overview') && <Overview r={r} />}
        {show('tests') && <Tests r={r} printing={printing} />}
        {show('skills') && <Skills r={r} />}
        {show('assignments') && <Assignments r={r} />}
        {show('activity') && <ActivityLog r={r} />}
        {show('engagement') && <Engagement r={r} />}
      </div>
    </div>
  );
}

function exportAttempts(r: StudentReport) {
  downloadCsv(`report-${r.student.serviceNumber}.csv`, [
    ['Date', 'Test', 'Category', 'Source', 'Status', 'Score', 'Total', 'Percentage', 'Result', 'Grade', 'Duration', 'Wrong answers', 'Weak areas'],
    ...r.attempts.map((a) => [fmtDateTime(a.submittedAt ?? a.startedAt), a.title, a.category, SOURCE_LABEL[a.source], a.status === 'COMPLETED' ? 'Completed' : 'Not finished', a.score, a.total, a.percentage, a.passed === null ? '' : a.passed ? 'Passed' : 'Failed', a.grade ?? '', fmtDuration(a.durationSec), a.errorCount, a.weakAreas.join('; ')]),
  ]);
}

// ---------------------------------------------------------------------- hero

function Hero({ r, passRate }: { r: StudentReport; passRate: number | null }) {
  return (
    <Card dark className="relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#0F8062]/40 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-[#F8E7C9]/10 blur-3xl" aria-hidden />
      <div className="relative flex flex-wrap items-center gap-x-8 gap-y-6">
        <Avatar name={r.student.fullName} size={92} className="ring-4 ring-white/15" />
        <div className="min-w-0 flex-1 basis-72">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[28px] font-semibold leading-tight text-brand-ink">{r.student.fullName}</h2>
            <span className="rounded-pill bg-card p-0.5">
              <StatusBadge status={r.status} className="border-transparent" />
            </span>
            {!r.student.active && <Badge variant="destructive">Account disabled</Badge>}
          </div>
          <p className="mt-1.5 text-sm text-brand-ink-muted">
            {r.student.serviceNumber}
            {r.student.rank ? ` · ${r.student.rank}` : ''} · joined {fmtDate(r.student.createdAt)} · last active {timeAgo(r.summary.lastActivityAt)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {r.student.classes.map((c) => (
              <span key={c.id} className="rounded-pill bg-white/12 px-3 py-1 text-xs font-medium text-brand-ink">
                {c.name} · {c.code}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-10">
          <ScoreRing value={r.summary.avgPercentage} size={132} stroke={12} label="average" passMark={r.passMark} onDark />
          <dl className="hidden gap-4 sm:grid">
            <HeroMini label="Tests" value={r.summary.attempts} />
            <HeroMini label="Pass rate" value={passRate === null ? '—' : `${passRate}%`} />
            <HeroMini label="Best" value={r.summary.bestPercentage === null ? '—' : `${r.summary.bestPercentage}%`} />
          </dl>
        </div>
      </div>
      {r.flags.length > 0 && (
        <ul className="relative mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
          {r.flags.map((f) => (
            <li key={f} className="flex items-center gap-2 rounded-pill bg-[#E0A33E]/20 px-3.5 py-1.5 text-[13px] text-[#FBE3B2]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function HeroMini({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-brand-ink-muted">{label}</dt>
      <dd className="text-xl font-semibold leading-tight tabular-nums text-brand-ink">{value}</dd>
    </div>
  );
}

// ------------------------------------------------------------------ overview

const TONE_CARD: Record<'good' | 'bad' | 'info', { box: string; icon: ReactNode }> = {
  good: { box: 'border-status-online/25 bg-status-online/[0.07]', icon: <CheckCircle2 className="h-5 w-5 text-status-online" aria-hidden /> },
  bad: { box: 'border-destructive/20 bg-destructive/[0.06]', icon: <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden /> },
  info: { box: 'border-border bg-muted/50', icon: <Lightbulb className="h-5 w-5 text-status-info" aria-hidden /> },
};

function Overview({ r }: { r: StudentReport }) {
  const found = insights(r);
  const cats = [...r.categories].sort((a, b) => b.avgPercentage - a.avgPercentage);
  return (
    <>
      <section aria-label="What stands out">
        <h2 className="mb-3 text-base font-semibold text-foreground">What stands out</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {found.map((i) => (
            <div key={i.title + i.text} className={cn('flex gap-3.5 rounded-[16px] border p-4 print:break-inside-avoid', TONE_CARD[i.tone].box)}>
              <span className="mt-0.5 shrink-0">{TONE_CARD[i.tone].icon}</span>
              <div>
                <p className="text-sm font-semibold text-foreground">{i.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{i.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section title="Score trend" description="Every completed test, oldest to newest — green dots passed, red dots failed" className="lg:col-span-2">
          <AreaTrend points={r.scoreTrend} passMark={r.passMark} height={320} />
        </Section>
        <Section title="Skill balance" description="Average per category · tick = pass mark">
          {cats.length === 0 ? (
            <EmptyNote>Appears after the first completed test.</EmptyNote>
          ) : (
            <ul className="space-y-5">
              {cats.slice(0, 7).map((c) => (
                <li key={c.category}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium text-foreground">{c.category}</span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums" style={{ color: scoreColor(c.avgPercentage, r.passMark) }}>
                      {c.avgPercentage}%
                    </span>
                  </div>
                  <Meter value={c.avgPercentage} passMark={r.passMark} height={9} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {c.attempts} test{c.attempts === 1 ? '' : 's'} · best {c.bestPercentage}% · {c.passRate}% passed
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Weak areas" description="Topics flagged by tests, or sections scored under the pass mark">
          {r.weakAreas.length === 0 ? (
            <EmptyNote>Nothing flagged — no recurring weak spots.</EmptyNote>
          ) : (
            <ul className="space-y-4">
              {r.weakAreas.map((w, i) => {
                const max = r.weakAreas[0]!.occurrences;
                return (
                  <li key={w.name} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-status-pending/15 text-xs font-bold text-status-pending tabular-nums">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-medium leading-snug text-foreground">{w.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{w.occurrences}× · {timeAgo(w.lastSeenAt)}</span>
                      </div>
                      <Meter value={(w.occurrences / max) * 100} color="var(--color-status-pending)" height={6} className="mt-1.5" />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section title="Latest results" description="The five most recent tests">
          {r.attempts.length === 0 ? (
            <EmptyNote>No tests yet.</EmptyNote>
          ) : (
            <ul className="space-y-3">
              {r.attempts.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center gap-4 rounded-[14px] border border-border/70 px-4 py-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-sm font-bold tabular-nums text-white" style={{ background: a.status === 'COMPLETED' ? scoreColor(a.percentage, r.passMark) : 'var(--color-muted-foreground)' }}>
                    {a.status === 'COMPLETED' ? a.percentage : '—'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.category} · {fmtDateTime(a.submittedAt ?? a.startedAt)}
                    </p>
                  </div>
                  {a.passed !== null ? a.passed ? <Badge variant="success">Passed</Badge> : <Badge variant="destructive">Failed</Badge> : <Badge variant="outline">Unfinished</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}

// ----------------------------------------------------------------- tests tab

function Tests({ r, printing }: { r: StudentReport; printing: boolean }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [result, setResult] = useState<'all' | 'passed' | 'failed' | 'unfinished'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const categories = useMemo(() => [...new Set(r.attempts.map((a) => a.category))].sort(), [r.attempts]);
  const list = r.attempts.filter((a) => {
    if (category !== 'all' && a.category !== category) return false;
    if (result === 'passed' && a.passed !== true) return false;
    if (result === 'failed' && a.passed !== false) return false;
    if (result === 'unfinished' && a.status !== 'IN_PROGRESS') return false;
    return !search.trim() || a.title.toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <Section
      title={`All test attempts · ${list.length}`}
      description="Open a test to see section scores, weak areas and every question answered wrongly"
      action={
        <div className="flex flex-wrap gap-2 print:hidden">
          <span className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input className="h-9 w-48 pl-8 text-sm" placeholder="Search tests" value={search} onChange={(e) => setSearch(e.target.value)} />
          </span>
          <NativeSelect compact className="w-44" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </NativeSelect>
          <NativeSelect compact className="w-36" value={result} onChange={(e) => setResult(e.target.value as typeof result)} aria-label="Result">
            <option value="all">Any result</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
            <option value="unfinished">Not finished</option>
          </NativeSelect>
        </div>
      }
    >
      {list.length === 0 ? (
        <EmptyNote>{r.attempts.length === 0 ? 'This student has not taken any test yet.' : 'No tests match these filters.'}</EmptyNote>
      ) : (
        <ul className="space-y-3">
          {list.map((a) => {
            const expanded = printing || open === a.id;
            const rail = a.passed === null ? 'var(--color-muted-foreground)' : a.passed ? 'var(--color-status-online)' : 'var(--color-destructive)';
            return (
              <li key={a.id} className="overflow-hidden rounded-[16px] border border-border bg-card print:break-inside-avoid" style={{ boxShadow: `inset 4px 0 0 ${rail}` }}>
                <button type="button" onClick={() => setOpen(expanded && !printing ? null : a.id)} aria-expanded={expanded} className="flex w-full flex-wrap items-center gap-x-5 gap-y-3 py-4 pl-6 pr-5 text-left transition-colors hover:bg-accent/40">
                  <span className="flex h-12 w-14 shrink-0 items-center justify-center rounded-[12px] text-base font-bold tabular-nums text-white" style={{ background: a.status === 'COMPLETED' ? scoreColor(a.percentage, r.passMark) : 'var(--color-muted-foreground)' }}>
                    {a.status === 'COMPLETED' ? `${a.percentage}%` : '—'}
                  </span>
                  <div className="min-w-0 flex-1 basis-60">
                    <p className="truncate text-[15px] font-semibold text-foreground">{a.title}</p>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">
                      {a.category} · {fmtDateTime(a.submittedAt ?? a.startedAt)} · {SOURCE_LABEL[a.source]}
                      {a.attemptNo ? ` · attempt #${a.attemptNo}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-5 text-[13px] text-muted-foreground tabular-nums">
                    {a.score !== null && a.total !== null && <span>{a.score}/{a.total}</span>}
                    <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" aria-hidden />{fmtDuration(a.durationSec)}</span>
                    {a.errorCount > 0 && <span className="font-semibold text-destructive">{a.errorCount} wrong</span>}
                  </div>
                  {a.passed !== null ? a.passed ? <Badge variant="success">Passed</Badge> : <Badge variant="destructive">Failed</Badge> : <Badge variant="outline">Not finished</Badge>}
                  <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted-foreground transition-transform', expanded && 'rotate-180')} aria-hidden />
                </button>
                {expanded && <AttemptDetail a={a} passMark={r.passMark} />}
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

function AttemptDetail({ a, passMark }: { a: AttemptView; passMark: number }) {
  return (
    <div className="space-y-5 border-t border-border bg-muted/30 px-6 py-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[13px] sm:grid-cols-4">
        <Meta label="Started" value={fmtDateTime(a.startedAt)} />
        <Meta label="Submitted" value={a.submittedAt ? fmtDateTime(a.submittedAt) : 'Never submitted'} />
        <Meta label="Time taken" value={fmtDuration(a.durationSec)} />
        <Meta label="Grade" value={a.grade ?? '—'} />
        {a.difficulty && <Meta label="Difficulty" value={a.difficulty} />}
      </dl>

      {a.override && (
        <p className="rounded-[12px] border border-status-pending/30 bg-status-pending/10 px-4 py-2.5 text-[13px] text-foreground">
          <strong>Score changed by a teacher:</strong> {a.override.oldScore ?? '—'} → {a.override.newScore}. Reason: {a.override.reason}
        </p>
      )}

      {a.sections.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Section scores</h4>
          <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {a.sections.map((s) => (
              <li key={s.name}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="font-medium text-foreground">{s.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums" style={{ color: scoreColor(s.percentage, passMark) }}>{s.score}/{s.total} · {s.percentage}%</span>
                </div>
                <Meter value={s.percentage} passMark={passMark} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {a.weakAreas.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold text-foreground">Weak areas flagged</h4>
          <div className="flex flex-wrap gap-2">
            {a.weakAreas.map((w) => (
              <span key={w} className="rounded-pill bg-status-pending/15 px-3 py-1 text-[13px] text-status-pending">{w}</span>
            ))}
          </div>
        </div>
      )}

      {(a.recommendations || a.teacherNotes) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {a.recommendations && <Note title="Recommendation" text={a.recommendations} />}
          {a.teacherNotes && <Note title="Note" text={a.teacherNotes} />}
        </div>
      )}

      {a.errors.length > 0 ? (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Questions answered wrongly or skipped · {a.errorCount}</h4>
          <ol className="space-y-3">
            {a.errors.map((e, i) => (
              <li key={`${i}-${e.prompt}`} className="rounded-[14px] border border-border bg-card p-4 print:break-inside-avoid">
                <p className="text-sm font-medium leading-snug text-foreground">
                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[11px] tabular-nums text-muted-foreground">{i + 1}</span>
                  {e.prompt}
                </p>
                <div className="mt-3 grid gap-2 text-[13px] sm:grid-cols-2">
                  <div className="rounded-[10px] bg-destructive/[0.07] px-3 py-2 text-destructive">
                    <span className="text-xs opacity-80">Student answered</span>
                    <p className="font-semibold">{e.given ?? 'Skipped'}</p>
                  </div>
                  {e.correct && (
                    <div className="rounded-[10px] bg-status-online/[0.09] px-3 py-2 text-status-online">
                      <span className="text-xs opacity-80">Correct answer</span>
                      <p className="font-semibold">{e.correct}</p>
                    </div>
                  )}
                </div>
                {(e.explanation || e.section) && (
                  <p className="mt-2.5 text-xs leading-snug text-muted-foreground">
                    {e.section && <span className="mr-2 rounded-pill bg-muted px-2 py-0.5 font-medium">{e.section}</span>}
                    {e.explanation}
                  </p>
                )}
              </li>
            ))}
          </ol>
          {a.errorCount > a.errors.length && <p className="mt-2 text-xs text-muted-foreground">Showing the first {a.errors.length} of {a.errorCount}.</p>}
        </div>
      ) : (
        a.status === 'COMPLETED' && (a.passed === false || (a.percentage ?? 100) < 100) && a.source !== 'EXERCISE' && <p className="text-[13px] text-muted-foreground">This record does not include a per-question breakdown.</p>
      )}

      {a.status === 'IN_PROGRESS' && <p className="text-[13px] text-muted-foreground">Started but never submitted — no answers were recorded.</p>}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}

function Note({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[14px] border border-border bg-card px-4 py-3">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h4>
      <p className="mt-1 text-[13px] leading-snug text-foreground">{text}</p>
    </div>
  );
}

// ---------------------------------------------------------------- skills tab

function MiniStat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-[14px] bg-muted/60 py-3.5 text-center">
      <p className="text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Skills({ r }: { r: StudentReport }) {
  const d = r.dictionary;
  return (
    <>
      <Section title="Skill progress" description="Recorded pronunciation, listening, reading and grammar scores over time">
        {r.skills.length === 0 ? (
          <EmptyNote>No skill scores have been recorded for this student yet.</EmptyNote>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {r.skills.map((s) => (
              <div key={s.skill} className="rounded-[16px] border border-border p-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-sm font-semibold capitalize text-foreground">{s.skill}</h3>
                  <span className="text-xs text-muted-foreground">{s.samples} samples</span>
                </div>
                <p className="mt-1 flex items-baseline gap-3 text-3xl font-semibold tabular-nums text-foreground">
                  {Math.round(s.latest)}
                  <span className="text-xs font-medium text-muted-foreground"><TrendBadge value={Math.round(s.latest - s.first)} /> since first</span>
                </p>
                <LineChart data={s.history.map((h) => ({ x: new Date(h.at).getTime(), score: h.score }))} series={[{ key: 'score', label: s.skill, color: 'var(--color-chart-3)' }]} height={120} formatX={(x) => new Date(x).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} empty="Not enough data" ariaLabel={`${s.skill} progress`} />
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Dictionary use" description="Words this student looked up while studying">
          {d.total === 0 ? (
            <EmptyNote>No dictionary lookups recorded.</EmptyNote>
          ) : (
            <>
              <div className="mb-5 grid grid-cols-3 gap-3">
                <MiniStat label="Lookups" value={d.total} />
                <MiniStat label="Found" value={d.found} />
                <MiniStat label="Not found" value={d.notFound} />
              </div>
              <h4 className="mb-3 text-sm font-semibold text-foreground">Most looked-up words</h4>
              <BarList data={d.top.map((w) => ({ key: w.word, label: w.word, value: w.count }))} color="var(--color-chart-3)" formatValue={(v) => `${v}×`} empty="" />
            </>
          )}
        </Section>
        <Section title="Recent lookups">
          {d.recent.length === 0 ? (
            <EmptyNote>No recent lookups.</EmptyNote>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {d.recent.map((w, i) => (
                <li key={`${w.word}-${i}`} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                  <span className={cn('font-medium', !w.found && 'text-muted-foreground line-through')}>{w.word}</span>
                  <span className="text-xs text-muted-foreground">{timeAgo(w.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}

// ----------------------------------------------------------- assignments tab

const ASSIGNMENT_BADGE: Record<StudentReport['assignments'][number]['status'], { label: string; cls: string }> = {
  COMPLETED: { label: 'Completed', cls: 'bg-status-online/12 text-status-online' },
  IN_PROGRESS: { label: 'In progress', cls: 'bg-status-info/12 text-status-info' },
  OVERDUE: { label: 'Overdue', cls: 'bg-destructive/12 text-destructive' },
  PENDING: { label: 'Not started', cls: 'bg-muted text-muted-foreground' },
};

function Assignments({ r }: { r: StudentReport }) {
  const s = r.assignmentStats;
  return (
    <Section title={`Assignments · ${s.total}`} description={`${s.completed} completed · ${s.inProgress} in progress · ${s.pending} not started · ${s.overdue} overdue`}>
      {r.assignments.length === 0 ? (
        <EmptyNote>No assignments have been given to this student.</EmptyNote>
      ) : (
        <div className="-mx-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-y border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-3 pl-6 pr-3 font-medium">Assignment</th>
                <th className="px-3 py-3 font-medium">Type</th>
                <th className="px-3 py-3 font-medium">Assigned</th>
                <th className="px-3 py-3 font-medium">Due</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 text-right font-medium">Tries</th>
                <th className="py-3 pl-3 pr-6 text-right font-medium">Best</th>
              </tr>
            </thead>
            <tbody>
              {r.assignments.map((a) => (
                <tr key={a.id} className="border-b border-border/60 last:border-0">
                  <td className="py-3.5 pl-6 pr-3 font-medium text-foreground">{a.title}</td>
                  <td className="px-3 py-3.5 text-muted-foreground">{a.type}</td>
                  <td className="px-3 py-3.5 text-[13px] text-muted-foreground">{fmtDate(a.assignedAt)}</td>
                  <td className="px-3 py-3.5 text-[13px] text-muted-foreground">{a.dueAt ? fmtDate(a.dueAt) : '—'}</td>
                  <td className="px-3 py-3.5"><span className={cn('rounded-pill px-2.5 py-1 text-xs font-medium', ASSIGNMENT_BADGE[a.status].cls)}>{ASSIGNMENT_BADGE[a.status].label}</span></td>
                  <td className="px-3 py-3.5 text-right tabular-nums">{a.attempts}</td>
                  <td className="py-3.5 pl-3 pr-6 text-right"><PctChip value={a.bestPercentage} passMark={r.passMark} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}

// ------------------------------------------------------------- activity tab

const TONE_DOT: Record<string, string> = { good: 'bg-status-online', bad: 'bg-destructive', info: 'bg-status-info', neutral: 'bg-muted-foreground/50' };

const KIND_GROUPS: Array<{ key: string; label: string; kinds: string[] }> = [
  { key: 'all', label: 'Everything', kinds: [] },
  { key: 'tests', label: 'Tests', kinds: ['TEST', 'TEST_STARTED', 'TEST_START', 'TEST_ABANDON', 'OVERRIDE'] },
  { key: 'study', label: 'Study', kinds: ['MODULE_OPEN', 'DICTIONARY'] },
  { key: 'class', label: 'Class', kinds: ['LIVE', 'ASSIGNMENT', 'SIGN_IN'] },
];

function ActivityLog({ r }: { r: StudentReport }) {
  const [group, setGroup] = useState('all');
  const kinds = KIND_GROUPS.find((g) => g.key === group)?.kinds ?? [];
  const items = r.timeline.filter((t) => kinds.length === 0 || kinds.includes(t.kind));
  const days = useMemo(() => {
    const m = new Map<string, typeof items>();
    for (const t of items) {
      const k = t.at.slice(0, 10);
      (m.get(k) ?? m.set(k, []).get(k)!).push(t);
    }
    return [...m.entries()];
  }, [items]);

  return (
    <Section
      title="Everything this student has done"
      description="Tests, study, dictionary use, assignments, class activities and sign-ins — newest first"
      action={
        <div className="flex gap-1.5 print:hidden">
          {KIND_GROUPS.map((g) => (
            <button key={g.key} type="button" onClick={() => setGroup(g.key)} className={cn('rounded-pill border px-3.5 py-1.5 text-[13px] font-medium transition-colors', group === g.key ? 'border-brand bg-brand text-brand-ink' : 'border-border bg-card text-muted-foreground hover:bg-accent')}>
              {g.label}
            </button>
          ))}
        </div>
      }
    >
      {days.length === 0 ? (
        <EmptyNote>No activity recorded yet.</EmptyNote>
      ) : (
        <div className="space-y-7">
          {days.map(([day, list]) => (
            <div key={day}>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
              <ul className="border-l-2 border-border pl-5">
                {list.map((t, i) => (
                  <li key={`${t.at}-${i}`} className="relative pb-4 last:pb-0">
                    <span className={cn('absolute -left-[27px] top-1.5 h-3 w-3 rounded-full ring-4 ring-card', TONE_DOT[t.tone])} aria-hidden />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <p className="text-sm font-medium text-foreground">{t.title}</p>
                      <span className="text-xs text-muted-foreground tabular-nums">{new Date(t.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {t.detail && <p className="text-[13px] text-muted-foreground">{t.detail}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

// ----------------------------------------------------------- engagement tab

function Heatmap({ days }: { days: StudentReport['activityByDay'] }) {
  const max = Math.max(1, ...days.map((d) => d.events));
  const first = new Date(`${days[0]?.date ?? new Date().toISOString().slice(0, 10)}T12:00:00`);
  const lead = (first.getDay() + 6) % 7;
  const cells: Array<(typeof days)[number] | null> = [...Array<null>(lead).fill(null), ...days];
  const weeks: Array<typeof cells> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const monthOf = (w: typeof cells) => {
    const d = w.find((c) => c)?.date;
    return d ? new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short' }) : '';
  };
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex gap-1.5" role="img" aria-label="Activity over the last 12 weeks">
        <div className="mr-1 flex flex-col gap-1.5 pt-5 text-[10px] text-muted-foreground">
          {['Mon', '', 'Wed', '', 'Fri', '', 'Sun'].map((d, i) => (
            <span key={i} className="flex h-4 items-center">{d}</span>
          ))}
        </div>
        {weeks.map((w, wi) => {
          const m = monthOf(w);
          const prev = wi > 0 ? monthOf(weeks[wi - 1]!) : '';
          return (
            <div key={wi} className="flex flex-col gap-1.5">
              <span className="h-3.5 text-[10px] leading-none text-muted-foreground">{m !== prev ? m : ''}</span>
              {w.map((d, di) =>
                d ? (
                  <span
                    key={d.date}
                    title={`${new Date(`${d.date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}: ${d.events} event${d.events === 1 ? '' : 's'}${d.minutes ? `, ${d.minutes} min in tests` : ''}`}
                    className="h-4 w-4 rounded-[4px] ring-1 ring-inset ring-border/60 transition-transform hover:scale-125"
                    style={{ background: d.events === 0 ? 'var(--color-muted)' : `color-mix(in srgb, var(--color-chart-1) ${Math.round(28 + (d.events / max) * 72)}%, transparent)` }}
                  />
                ) : (
                  <span key={`pad-${di}`} className="h-4 w-4" />
                ),
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        Less
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <span key={f} className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-inset ring-border/60" style={{ background: f === 0 ? 'var(--color-muted)' : `color-mix(in srgb, var(--color-chart-1) ${Math.round(28 + f * 72)}%, transparent)` }} />
        ))}
        More
      </div>
    </div>
  );
}

function Engagement({ r }: { r: StudentReport }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={<CalendarCheck className="h-5 w-5" />} label="Seat sign-ins" value={r.summary.signIns} tone="brand" caption={`First activity ${fmtDate(r.summary.firstActivityAt)}`} />
        <Kpi icon={<Activity className="h-5 w-5" />} label="Live activities" value={r.summary.liveActivities} tone="info" caption="Group sessions joined" />
        <Kpi icon={<FileText className="h-5 w-5" />} label="Recordings" value={r.summary.recordings} tone="brand" caption="Speaking takes saved" />
        <Kpi icon={<Flame className="h-5 w-5" />} label="Current streak" value={`${r.summary.streakDays} d`} tone="warn" caption={`${r.summary.activeDays} active days in 12 weeks`} />
      </div>

      <Section title="Activity heatmap" description="Each square is a day — darker means more happened">
        <Heatmap days={r.activityByDay} />
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Lab sessions" description="Each time the student signed in at a seat">
          {r.sessions.length === 0 ? (
            <EmptyNote>No seat sign-ins recorded.</EmptyNote>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {r.sessions.slice(0, 15).map((s) => (
                <li key={s.signedInAt} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <span className="font-medium text-foreground">{fmtDateTime(s.signedInAt)}</span>
                  <span className="text-[13px] text-muted-foreground">
                    {s.seatNo ? `Seat ${s.seatNo} · ` : ''}
                    {s.durationSec ? fmtDuration(s.durationSec) : s.signedOutAt ? '—' : 'no sign-out recorded'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Live class activities" description="Group activities run by the teacher">
          {r.liveActivities.length === 0 ? (
            <EmptyNote>Has not taken part in a live activity yet.</EmptyNote>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {r.liveActivities.slice(0, 15).map((l) => (
                <li key={`${l.sessionId}-${l.groupIndex}`} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">{l.activityLabel}</span>
                    <span className="text-xs text-muted-foreground">{fmtDate(l.date)}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    {l.sessionTitle}
                    {l.topic ? ` — ${l.topic}` : ''} · role {l.role.toLowerCase()}
                    {l.roundTable ? ` · ${l.roundTable.turns} turns, ${fmtDuration(Math.round(l.roundTable.speakingMs / 1000))} speaking` : ''}
                    {l.recordings.length ? ` · ${l.recordings.length} recording${l.recordings.length === 1 ? '' : 's'}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}
