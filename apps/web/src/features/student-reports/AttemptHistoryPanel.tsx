import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { NO_WRITTEN_FEEDBACK } from '@lab/shared';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  FileText,
  Headphones,
  ListChecks,
  Mic,
  PenTool,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import { WrittenSubmissionDetailsCard } from '../student/AttemptHistoryBankView';
import { gradebookApi } from '../../lib/gradebook-api';
import type { AttemptItemResponseView, AttemptView, StudentReport } from '../../lib/student-reports-api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';
import { AttemptGradeReviewForm } from './AttemptGradeReviewForm';
import { EmptyNote, Section, fmtDateTime, fmtDuration } from './shared';
import { Meter, scoreColor } from './viz';

const SOURCE_LABEL: Record<AttemptView['source'], string> = {
  EXERCISE: 'Assigned test',
  LINGO: 'Lingo workspace',
  LEGACY: 'Imported record',
};

type ContentFilter = 'all' | 'content' | 'tests';
type ResultFilter = 'all' | 'passed' | 'failed' | 'review' | 'unfinished';

export function hasAttemptWrittenContent(a: AttemptView): boolean {
  if (a.writtenSubmission?.submittedText?.trim()) return true;
  if ((a.writtenSubmission?.voiceResponses?.length ?? 0) > 0) return true;
  return Boolean(a.responses?.some((r) => r.correct === null && Boolean(r.given?.trim())));
}

export function hasAttemptVoiceContent(a: AttemptView): boolean {
  if (
    (a.writtenSubmission?.taskType || '').toLowerCase().includes('speaking') ||
    (a.writtenSubmission?.taskType || '').toLowerCase().includes('oral') ||
    (a.title || '').toLowerCase().includes('speaking assessment') ||
    (a.unitName || '').toLowerCase().includes('speaking assessment')
  ) {
    return true;
  }
  if (a.writtenSubmission?.voiceResponses?.some((v) => Boolean(v.audioDataUrl || v.isSimulated || v.writtenAnswer))) {
    return true;
  }
  if ((a.recordings?.length ?? 0) > 0) return true;
  return Boolean(a.responses?.some((r) => Boolean(r.recordingId)));
}

function hasAnyRichContent(a: AttemptView): boolean {
  return (
    hasAttemptWrittenContent(a) ||
    hasAttemptVoiceContent(a) ||
    (a.responses?.length ?? 0) > 0 ||
    a.errors.length > 0
  );
}

function contentPreviewSnippet(a: AttemptView): string | null {
  const txt = a.writtenSubmission?.submittedText?.trim();
  if (txt) return txt;
  const voiceWritten = a.writtenSubmission?.voiceResponses?.find((v) => v.writtenAnswer?.trim())?.writtenAnswer?.trim();
  if (voiceWritten) return voiceWritten;
  const freeResp = a.responses?.find((r) => r.correct === null && r.given?.trim())?.given?.trim();
  if (freeResp) return freeResp;
  return null;
}

function matchesSearch(a: AttemptView, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const fields: Array<string | null | undefined> = [
    a.title,
    a.category,
    a.spaceName,
    a.unitName,
    a.recommendations,
    a.teacherNotes,
    a.writtenSubmission?.taskType,
    a.writtenSubmission?.prompt,
    a.writtenSubmission?.submittedText,
    a.writtenSubmission?.correctedText,
  ];
  if (fields.some((f) => f && f.toLowerCase().includes(q))) return true;
  if (
    a.writtenSubmission?.voiceResponses?.some(
      (v) => v.questionPrompt.toLowerCase().includes(q) || (v.writtenAnswer ?? '').toLowerCase().includes(q),
    )
  ) {
    return true;
  }
  if (a.responses?.some((r) => r.prompt.toLowerCase().includes(q) || (r.given ?? '').toLowerCase().includes(q))) {
    return true;
  }
  return a.errors.some((e) => e.prompt.toLowerCase().includes(q) || (e.given ?? '').toLowerCase().includes(q));
}

function wordCountOf(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function getScrollParent(node: HTMLElement | null): HTMLElement | Window {
  if (!node) return window;
  let parent = node.parentElement;
  while (parent) {
    const { overflowY } = window.getComputedStyle(parent);
    if ((overflowY === 'auto' || overflowY === 'scroll') && parent.scrollHeight > parent.clientHeight) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

export function AttemptHistoryPanel({
  report,
  classId = null,
  printing = false,
  focusAttemptId = null,
  autoExpandFirst = false,
}: {
  report: StudentReport;
  classId?: string | null;
  printing?: boolean;
  focusAttemptId?: string | null;
  autoExpandFirst?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [contentFilter, setContentFilter] = useState<ContentFilter>('all');
  const [category, setCategory] = useState('all');
  const [result, setResult] = useState<ResultFilter>('all');
  const [openId, setOpenId] = useState<string | null>(() => {
    if (focusAttemptId) return focusAttemptId;
    return autoExpandFirst ? (report.attempts[0]?.id ?? null) : null;
  });

  // Track DOM nodes of attempt cards to anchor scroll smoothly
  const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  // Remember card positions when originally expanded
  const expandedOriginsRef = useRef<Map<string, { viewportTop: number; scrollY: number }>>(new Map());
  // Pending scroll position to enforce upon collapse/expand
  const pendingAnchorRef = useRef<{ id: string; targetViewportTop: number } | null>(null);

  const handleToggleAttempt = (attemptId: string) => {
    if (printing) return;
    const isClosing = openId === attemptId;
    const el = itemRefs.current.get(attemptId);

    if (isClosing) {
      if (el) {
        const rect = el.getBoundingClientRect();
        // Check if header is currently visible in viewport
        const isHeaderInView = rect.top >= 115 && rect.top <= window.innerHeight - 140;

        let targetViewportTop: number;
        if (isHeaderInView) {
          // Keep it at the exact viewport position where user clicked it
          targetViewportTop = rect.top;
        } else {
          // If scrolled down into questions, restore to where the card was before expand, or 130px
          const origin = expandedOriginsRef.current.get(attemptId);
          if (origin && origin.viewportTop >= 115 && origin.viewportTop <= window.innerHeight - 140) {
            targetViewportTop = origin.viewportTop;
          } else {
            targetViewportTop = 130;
          }
        }

        pendingAnchorRef.current = { id: attemptId, targetViewportTop };
      } else {
        pendingAnchorRef.current = null;
      }
      setOpenId(null);
    } else {
      // Opening attemptId
      if (el) {
        const rect = el.getBoundingClientRect();
        const currentScrollY = window.scrollY || document.documentElement.scrollTop;
        expandedOriginsRef.current.set(attemptId, {
          viewportTop: rect.top,
          scrollY: currentScrollY,
        });

        // Ensure newly opened card is positioned nicely even if another card collapses
        const targetViewportTop =
          rect.top >= 115 && rect.top <= window.innerHeight - 200
            ? rect.top
            : 130;
        pendingAnchorRef.current = { id: attemptId, targetViewportTop };
      }
      setOpenId(attemptId);
    }
  };

  useLayoutEffect(() => {
    if (!pendingAnchorRef.current) return;
    const { id, targetViewportTop } = pendingAnchorRef.current;
    pendingAnchorRef.current = null;

    const el = itemRefs.current.get(id);
    if (!el) return;

    const scrollContainer = getScrollParent(el);

    const restorePosition = () => {
      if (scrollContainer === window) {
        const cardRect = el.getBoundingClientRect();
        const currentScrollY = window.scrollY || document.documentElement.scrollTop;
        const cardDocTop = cardRect.top + currentScrollY;
        const targetScrollY = Math.max(0, Math.round(cardDocTop - targetViewportTop));

        window.scrollTo({
          top: targetScrollY,
          behavior: 'instant' as ScrollBehavior,
        });
      } else {
        const container = scrollContainer as HTMLElement;
        const containerRect = container.getBoundingClientRect();
        const cardRect = el.getBoundingClientRect();
        const currentScrollTop = container.scrollTop;
        const cardContainerTop = cardRect.top - containerRect.top + currentScrollTop;
        const targetScrollTop = Math.max(0, Math.round(cardContainerTop - targetViewportTop));

        container.scrollTop = targetScrollTop;
      }
    };

    restorePosition();

    const rafId = requestAnimationFrame(() => {
      restorePosition();
    });

    return () => cancelAnimationFrame(rafId);
  }, [openId]);

  useEffect(() => {
    if (focusAttemptId) {
      setOpenId(focusAttemptId);
    } else if (autoExpandFirst) {
      setOpenId(report.attempts[0]?.id ?? null);
    } else {
      setOpenId(null);
    }
  }, [report.student.id, focusAttemptId, autoExpandFirst]);

  const categories = useMemo(
    () => [...new Set(report.attempts.map((a) => a.category))].sort(),
    [report.attempts],
  );

  const counts = useMemo(() => {
    const withContent = report.attempts.filter((a) => hasAttemptWrittenContent(a) || hasAttemptVoiceContent(a)).length;
    return { all: report.attempts.length, content: withContent, tests: report.attempts.length - withContent };
  }, [report.attempts]);

  const filtered = useMemo(
    () =>
      report.attempts.filter((a) => {
        const isContent = hasAttemptWrittenContent(a) || hasAttemptVoiceContent(a);
        if (contentFilter === 'content' && !isContent) return false;
        if (contentFilter === 'tests' && isContent) return false;
        if (category !== 'all' && a.category !== category) return false;
        if (result === 'passed' && a.passed !== true) return false;
        if (result === 'failed' && a.passed !== false) return false;
        if (result === 'review' && !(a.status === 'COMPLETED' && a.passed === null)) return false;
        if (result === 'unfinished' && a.status !== 'IN_PROGRESS') return false;
        return matchesSearch(a, search);
      }),
    [report.attempts, contentFilter, category, result, search],
  );

  return (
    <Section
      title={`Attempt history & submitted content · ${filtered.length}`}
      description="Inspect every attempt, full written answers, playable voice recordings, item-by-item responses, section scores, and errors"
      action={
        <div className="flex flex-wrap gap-2 print:hidden">
          <span className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              className="h-9 w-56 pl-8 text-sm"
              placeholder="Search title, text, or prompt"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </span>
          <NativeSelect compact className="w-44" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </NativeSelect>
          <NativeSelect
            compact
            className="w-36"
            value={result}
            onChange={(e) => setResult(e.target.value as ResultFilter)}
            aria-label="Result"
          >
            <option value="all">Any result</option>
            <option value="passed">Passed</option>
            <option value="failed">Failed</option>
            <option value="review">Awaiting review</option>
            <option value="unfinished">Not finished</option>
          </NativeSelect>
        </div>
      }
    >
      {report.attempts.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
          {(
            [
              { id: 'all', label: `All attempts (${counts.all})` },
              { id: 'content', label: `Written & voice content (${counts.content})` },
              { id: 'tests', label: `Quizzes & standard tests (${counts.tests})` },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setContentFilter(chip.id)}
              className={cn(
                'rounded-pill border px-3 py-1 text-xs font-medium transition-colors',
                contentFilter === chip.id
                  ? 'border-brand bg-brand text-brand-ink shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyNote>
          {report.attempts.length === 0
            ? 'This student has not recorded any attempt yet.'
            : 'No attempts match these filters.'}
        </EmptyNote>
      ) : (
        <ul className="space-y-3" style={{ overflowAnchor: 'none' }}>
          {filtered.map((a) => {
            const expanded = printing || openId === a.id;
            const rail =
              a.passed === null
                ? 'var(--color-muted-foreground)'
                : a.passed
                  ? 'var(--color-status-online)'
                  : 'var(--color-destructive)';
            const isWritten = hasAttemptWrittenContent(a);
            const isVoice = hasAttemptVoiceContent(a);
            const respCount = a.responses?.length ?? 0;
            const preview = contentPreviewSnippet(a);

            return (
              <li
                key={a.id}
                ref={(node) => {
                  if (node) itemRefs.current.set(a.id, node);
                  else itemRefs.current.delete(a.id);
                }}
                className="overflow-hidden rounded-[16px] border border-border bg-card print:break-inside-avoid scroll-mt-32"
                style={{ boxShadow: `inset 4px 0 0 ${rail}`, overflowAnchor: 'none' }}
              >
                <button
                  type="button"
                  onClick={() => handleToggleAttempt(a.id)}
                  aria-expanded={expanded}
                  className="flex w-full flex-wrap items-center gap-x-5 gap-y-3 py-4 pl-6 pr-5 text-left transition-colors hover:bg-accent/40"
                >
                  <div className="min-w-0 flex-1 basis-60 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-[15px] font-semibold text-foreground">{a.title}</p>
                      {isWritten && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          <PenTool className="h-2.5 w-2.5" aria-hidden />
                          {a.writtenSubmission?.wordCount
                            ? `${a.writtenSubmission.wordCount} words`
                            : 'Written'}
                        </span>
                      )}
                      {isVoice && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          <Mic className="h-2.5 w-2.5" aria-hidden />
                          {(a.writtenSubmission?.taskType || '').toLowerCase().includes('speaking')
                            ? 'Speaking Voice'
                            : 'Voice audio'}
                        </span>
                      )}
                      {respCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          <ListChecks className="h-2.5 w-2.5" aria-hidden />
                          {respCount} item{respCount === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-muted-foreground">
                      {a.spaceName ? `${a.spaceName} · ` : ''}
                      {a.unitName ? `${a.unitName} · ` : ''}
                      {a.category} · {fmtDateTime(a.submittedAt ?? a.startedAt)} · {SOURCE_LABEL[a.source]}
                      {a.attemptNo ? ` · attempt #${a.attemptNo}` : ''}
                    </p>
                    {!expanded && preview && (
                      <p className="line-clamp-1 rounded-lg bg-muted/50 px-2.5 py-1 text-xs text-foreground/80">
                        {preview}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-5 text-[13px] text-muted-foreground tabular-nums">
                    {a.score !== null && a.total !== null ? (
                      <span className="font-medium text-foreground">
                        {a.score}/{a.total}
                        {a.percentage !== null ? ` (${a.percentage}%)` : ''}
                      </span>
                    ) : a.percentage !== null ? (
                      <span className="font-medium text-foreground">{a.percentage}%</span>
                    ) : null}
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden />
                      {fmtDuration(a.durationSec)}
                    </span>
                    {a.errorCount > 0 && (
                      <span className="font-semibold text-destructive">{a.errorCount} wrong</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {a.passed !== null ? (
                      <>
                        <Badge variant={a.passed ? 'success' : 'destructive'}>
                          {a.passed ? 'Passed' : 'Failed'}
                        </Badge>
                        {a.grade && (
                          <Badge variant="outline" className="font-semibold">
                            Grade {a.grade}
                          </Badge>
                        )}
                      </>
                    ) : a.status === 'COMPLETED' ? (
                      <Badge variant="warning">Submitted · Awaiting review</Badge>
                    ) : (
                      <Badge variant="outline">Not finished</Badge>
                    )}
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-muted-foreground transition-transform',
                      expanded && 'rotate-180',
                    )}
                    aria-hidden
                  />
                </button>
                {expanded && (
                  <AttemptDetail
                    a={a}
                    studentId={report.student.id}
                    classId={classId}
                    passMark={report.passMark}
                    printing={printing}
                    onCollapse={() => handleToggleAttempt(a.id)}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

function AttemptDetail({
  a,
  studentId,
  classId,
  passMark,
  printing = false,
  onCollapse,
}: {
  a: AttemptView;
  studentId: string;
  classId?: string | null;
  passMark: number;
  printing?: boolean;
  onCollapse?: () => void;
}) {
  const canTeacherReview = !printing && a.source === 'EXERCISE' && a.status === 'COMPLETED';
  const awaitingReview = a.attemptStatus === 'SUBMITTED' || (a.status === 'COMPLETED' && a.passed === null);
  const [showReviewEditor, setShowReviewEditor] = useState(() => awaitingReview);

  useEffect(() => {
    setShowReviewEditor(awaitingReview);
  }, [a.id, awaitingReview]);

  const responseRecordingIds = useMemo(
    () => new Set((a.responses ?? []).map((r) => r.recordingId).filter((id): id is string => Boolean(id))),
    [a.responses],
  );
  const standaloneRecordings = useMemo(
    () => (a.recordings ?? []).filter((rec) => !responseRecordingIds.has(rec.id)),
    [a.recordings, responseRecordingIds],
  );
  const showResponses = (a.responses?.length ?? 0) > 0;
  const showErrors = !showResponses && a.errors.length > 0;

  return (
    <div className="space-y-5 border-t border-border bg-muted/30 px-6 py-5">
      {(a.spaceName || a.unitName || a.cefrLevel || a.paperType) && (
        <div className="flex flex-wrap items-center gap-2">
          {a.spaceName && (
            <span className="rounded-md bg-[#eeedff] px-2.5 py-1 text-xs font-bold text-[#5555d9]">
              {a.spaceName}
            </span>
          )}
          {a.unitName && (
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {a.unitName}
            </span>
          )}
          {a.cefrLevel && (
            <span className="rounded-md border border-border bg-card px-2 py-0.5 text-xs font-semibold text-foreground">
              CEFR {a.cefrLevel}
            </span>
          )}
          {a.paperType && (
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
              {a.paperType === 'procedural'
                ? 'Procedural Synthesized Exam'
                : a.paperType === 'standard'
                  ? 'Standard Baseline Paper'
                  : 'Interactive Comprehension'}
            </span>
          )}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[13px] sm:grid-cols-5">
        <Meta label="Started" value={fmtDateTime(a.startedAt)} />
        <Meta label="Submitted" value={a.submittedAt ? fmtDateTime(a.submittedAt) : 'Never submitted'} />
        <Meta label="Time taken" value={fmtDuration(a.durationSec)} />
        <Meta
          label="Marks"
          value={
            a.score !== null && a.total !== null
              ? `${a.score} / ${a.total}${a.percentage !== null ? ` (${a.percentage}%)` : ''}`
              : a.status === 'COMPLETED'
                ? 'Awaiting marks'
                : '—'
          }
        />
        <Meta label="Grade" value={a.grade ?? '—'} />
        {a.difficulty && <Meta label="Difficulty" value={a.difficulty} />}
      </dl>

      {a.override && (
        <div className="space-y-2 rounded-[12px] border border-status-online/25 bg-status-online/[0.06] px-4 py-3 text-[13px] text-foreground">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-foreground">
              Teacher Review · {a.override.newScore}
              {a.override.maxScore ?? a.total ? ` / ${a.override.maxScore ?? a.total}` : ''}
              {a.grade ? ` · Grade ${a.grade}` : ''}
            </p>
            {a.override.oldScore !== null && (
              <span className="text-xs text-muted-foreground">Previous score: {a.override.oldScore}</span>
            )}
          </div>
          {a.override.reason && a.override.reason !== NO_WRITTEN_FEEDBACK && (
            <p className="text-foreground/90">
              <strong className="font-medium">Remarks:</strong> {a.override.reason}
            </p>
          )}
          {a.override.teacherAnswer && (
            <div className="rounded-[10px] border border-border bg-card px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Teacher&apos;s correct / model answer
              </p>
              <p className="mt-1 whitespace-pre-line text-foreground">{a.override.teacherAnswer}</p>
            </div>
          )}
        </div>
      )}

      {a.writtenSubmission && <WrittenSubmissionDetailsCard written={a.writtenSubmission} />}

      {standaloneRecordings.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Headphones className="h-4 w-4 text-brand" aria-hidden />
            Submitted voice recordings · {standaloneRecordings.length}
          </h4>
          <div className="grid gap-3 md:grid-cols-2">
            {standaloneRecordings.map((rec, idx) => (
              <div key={rec.id} className="space-y-1.5 rounded-[14px] border border-border bg-card p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    Recording #{idx + 1} · {rec.kind.replace(/_/g, ' ')}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {rec.durationMs ? fmtDuration(Math.round(rec.durationMs / 1000)) : fmtDateTime(rec.createdAt)}
                  </span>
                </div>
                <TeacherRecordingAudio recordingId={rec.id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {showResponses && <AttemptResponsesSection responses={a.responses!} />}

      {a.sections.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Section scores</h4>
          <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {a.sections.map((s) => (
              <li key={s.name}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="font-medium text-foreground">{s.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums" style={{ color: scoreColor(s.percentage, passMark) }}>
                    {s.score}/{s.total} · {s.percentage}%
                  </span>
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
              <span key={w} className="rounded-pill bg-status-pending/15 px-3 py-1 text-[13px] text-status-pending">
                {w}
              </span>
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

      {showErrors ? (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">
            Questions answered wrongly or skipped · {a.errorCount}
          </h4>
          <ol className="space-y-3">
            {a.errors.map((e, i) => (
              <li
                key={`${i}-${e.prompt}`}
                className="rounded-[14px] border border-border bg-card p-4 print:break-inside-avoid"
              >
                <p className="text-sm font-medium leading-snug text-foreground">
                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[11px] tabular-nums text-muted-foreground">
                    {i + 1}
                  </span>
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
          {a.errorCount > a.errors.length && (
            <p className="mt-2 text-xs text-muted-foreground">
              Showing the first {a.errors.length} of {a.errorCount}.
            </p>
          )}
        </div>
      ) : (
        !hasAnyRichContent(a) &&
        a.status === 'COMPLETED' &&
        (a.passed === false || (a.percentage ?? 100) < 100) &&
        a.source !== 'EXERCISE' && (
          <p className="text-[13px] text-muted-foreground">
            This record does not include a detailed content or per-question breakdown.
          </p>
        )
      )}

      {canTeacherReview && (
        showReviewEditor ? (
          <AttemptGradeReviewForm
            attemptId={a.id}
            studentId={studentId}
            classId={classId}
            passMark={passMark}
            initialMarks={a.override?.newScore ?? a.score}
            initialMaxMarks={a.override?.maxScore ?? a.total}
            initialGrade={a.override?.grade ?? a.grade}
            initialRemarks={a.override?.reason ?? a.teacherNotes}
            initialTeacherAnswer={a.override?.teacherAnswer}
            isAlreadyReviewed={Boolean(a.override) || a.attemptStatus === 'SCORED'}
            onCancel={awaitingReview ? undefined : () => setShowReviewEditor(false)}
          />
        ) : (
          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setShowReviewEditor(true)}>
              <ClipboardCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              Edit marks, grade, remarks &amp; answer
            </Button>
          </div>
        )
      )}

      {a.status === 'IN_PROGRESS' && (
        <p className="text-[13px] text-muted-foreground">Started but never submitted — no answers were recorded.</p>
      )}

      {!printing && onCollapse && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4 mt-6">
          <p className="text-xs text-muted-foreground">
            Showing complete attempt details &amp; item breakdown ({a.responses?.length ?? a.errorCount ?? 0} items).
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCollapse}
            className="hover:border-brand hover:text-brand"
          >
            <ChevronUp className="mr-1.5 h-4 w-4" />
            Collapse attempt
          </Button>
        </div>
      )}
    </div>
  );
}

function AttemptResponsesSection({ responses }: { responses: AttemptItemResponseView[] }) {
  return (
    <div className="space-y-3">
      <h4 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <FileText className="h-4 w-4 text-brand" aria-hidden />
        Submitted content &amp; item responses · {responses.length}
      </h4>
      <ol className="space-y-3">
        {responses.map((item, idx) => {
          const isFreeText = item.correct === null && !item.recordingId && Boolean(item.given);
          const wc = item.given ? wordCountOf(item.given) : 0;
          return (
            <li
              key={`${item.order}-${idx}`}
              className="rounded-[14px] border border-border bg-card p-4 print:break-inside-avoid"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-medium leading-snug text-foreground">
                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[11px] tabular-nums text-muted-foreground">
                    {item.order}
                  </span>
                  {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.correct === true && (
                    <Badge variant="success">
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Correct
                    </Badge>
                  )}
                  {item.correct === false && (
                    <Badge variant="destructive">
                      <XCircle className="mr-1 h-3 w-3" /> Incorrect
                    </Badge>
                  )}
                  {isFreeText && wc > 0 && (
                    <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      {wc} words
                    </span>
                  )}
                  {item.score !== null && item.correct === null && (
                    <span className="rounded-md border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-foreground">
                      Score: {item.score}
                    </span>
                  )}
                </div>
              </div>

              {item.recordingId ? (
                <div className="mt-3 space-y-1.5 rounded-[10px] border border-border bg-muted/30 p-3">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <Volume2 className="h-3.5 w-3.5" aria-hidden />
                    Student voice recording
                  </span>
                  <TeacherRecordingAudio recordingId={item.recordingId} />
                </div>
              ) : isFreeText ? (
                <div className="mt-3 rounded-[10px] border border-border bg-muted/20 p-3 text-sm leading-relaxed text-foreground whitespace-pre-line">
                  {item.given}
                </div>
              ) : (
                <div className="mt-3 grid gap-2 text-[13px] sm:grid-cols-2">
                  <div
                    className={cn(
                      'rounded-[10px] px-3 py-2',
                      item.correct === false
                        ? 'bg-destructive/[0.07] text-destructive'
                        : item.correct === true
                          ? 'bg-status-online/[0.09] text-status-online'
                          : 'bg-muted/50 text-foreground',
                    )}
                  >
                    <span className="text-xs opacity-80">Student answered</span>
                    <p className="font-semibold">{item.given ?? 'Skipped'}</p>
                  </div>
                  {item.correctAnswer && (
                    <div className="rounded-[10px] bg-status-online/[0.09] px-3 py-2 text-status-online">
                      <span className="text-xs opacity-80">Correct answer</span>
                      <p className="font-semibold">{item.correctAnswer}</p>
                    </div>
                  )}
                </div>
              )}

              {(item.explanation || item.section) && (
                <p className="mt-2.5 text-xs leading-snug text-muted-foreground">
                  {item.section && (
                    <span className="mr-2 rounded-pill bg-muted px-2 py-0.5 font-medium">{item.section}</span>
                  )}
                  {item.explanation}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function TeacherRecordingAudio({ recordingId }: { recordingId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setUrl(null);
    setError(null);

    gradebookApi
      .fetchRecordingBlob(recordingId)
      .then((u) => {
        if (!active) {
          URL.revokeObjectURL(u);
          return;
        }
        objectUrl = u;
        setUrl(u);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load audio');
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [recordingId]);

  if (error) {
    return <p className="text-xs text-muted-foreground">Audio unavailable ({error})</p>;
  }
  if (!url) {
    return <p className="text-xs text-muted-foreground">Loading audio recording…</p>;
  }
  return <audio controls src={url} className="h-9 w-full" />;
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

