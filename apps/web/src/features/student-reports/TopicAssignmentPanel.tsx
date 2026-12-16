import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ClipboardCheck, Send } from 'lucide-react';
import { assessmentsApi } from '../../lib/assessments-api';
import { queryKeys } from '../../lib/query-keys';
import type { StudentReport } from '../../lib/student-reports-api';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { AttemptGradeReviewForm } from './AttemptGradeReviewForm';
import { EmptyNote, PctChip, Section, fmtDate } from './shared';

const ASSIGNMENT_BADGE: Record<StudentReport['assignments'][number]['status'], { label: string; cls: string }> = {
  COMPLETED: { label: 'Completed', cls: 'bg-status-online/12 text-status-online' },
  IN_PROGRESS: { label: 'In progress', cls: 'bg-status-info/12 text-status-info' },
  OVERDUE: { label: 'Overdue', cls: 'bg-destructive/12 text-destructive' },
  PENDING: { label: 'Not started', cls: 'bg-muted text-muted-foreground' },
};

interface TopicOption {
  title: string;
  spaceName: string | null;
  unitName: string | null;
  category: string;
  latestPct: number | null;
  count: number;
}

export function TopicAssignmentPanel({
  report,
  classId,
  printing = false,
}: {
  report: StudentReport;
  classId?: string | null;
  printing?: boolean;
}) {
  const qc = useQueryClient();
  const s = report.assignmentStats;

  const topicOptions = useMemo<TopicOption[]>(() => {
    const map = new Map<string, TopicOption>();
    for (const a of report.attempts) {
      const key = a.title.trim();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        continue;
      }
      map.set(key, {
        title: key,
        spaceName: a.spaceName ?? null,
        unitName: a.unitName ?? null,
        category: a.category,
        latestPct: a.percentage,
        count: 1,
      });
    }
    return [...map.values()];
  }, [report.attempts]);

  const [selectedTopic, setSelectedTopic] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [title, setTitle] = useState('');
  const [titleManuallyEdited, setTitleManuallyEdited] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [minWords, setMinWords] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reviewRowId, setReviewRowId] = useState<string | null>(null);

  const reviewRow = useMemo(
    () => (reviewRowId ? report.assignments.find((a) => a.id === reviewRowId) ?? null : null),
    [report.assignments, reviewRowId],
  );
  const reviewAttempt = useMemo(
    () => (reviewRow?.latestAttemptId ? report.attempts.find((att) => att.id === reviewRow.latestAttemptId) ?? null : null),
    [report.attempts, reviewRow],
  );

  useEffect(() => {
    setSelectedTopic('');
    setCustomTopic('');
    setTitle('');
    setTitleManuallyEdited(false);
    setPrompt('');
    setDueDate('');
    setMinWords('');
    setError(null);
    setSuccess(null);
    setReviewRowId(null);
  }, [report.student.id]);

  const activeTopicInfo = useMemo(
    () => topicOptions.find((t) => t.title === selectedTopic) ?? null,
    [topicOptions, selectedTopic],
  );

  function handleTopicChange(next: string) {
    setSelectedTopic(next);
    setError(null);
    setSuccess(null);
    if (next && next !== '__custom__' && (!titleManuallyEdited || !title.trim())) {
      setTitle(next.slice(0, 200));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const chosenTopic = selectedTopic === '__custom__' ? customTopic.trim() : selectedTopic.trim();
    const cleanTitle = (title.trim() || chosenTopic).slice(0, 200);
    const cleanPrompt = prompt.trim();

    if (!chosenTopic) {
      setError('Choose a topic heading from Attempt history & content first.');
      return;
    }
    if (!cleanTitle) {
      setError('Enter an assignment title.');
      return;
    }
    if (!cleanPrompt) {
      setError('Write the assignment instructions or prompt for the student.');
      return;
    }

    const parsedMinWords = minWords.trim() ? Number(minWords) : undefined;
    if (
      parsedMinWords !== undefined &&
      (!Number.isInteger(parsedMinWords) || parsedMinWords < 1 || parsedMinWords > 5000)
    ) {
      setError('Minimum word count must be a whole number between 1 and 5000.');
      return;
    }

    const targetBatchId =
      classId && report.student.classes.some((c) => c.id === classId)
        ? classId
        : report.student.classes[0]?.id;

    const dueAtIso = dueDate ? new Date(`${dueDate}T23:59:59`).toISOString() : undefined;

    setSubmitting(true);
    try {
      await assessmentsApi.create({
        type: 'WRITING_TEST',
        title: cleanTitle,
        prompt: cleanPrompt.slice(0, 2000),
        instructions: `Topic: ${chosenTopic}`.slice(0, 1000),
        studentIds: [report.student.id],
        ...(dueAtIso ? { dueAt: dueAtIso } : {}),
        ...(parsedMinWords ? { minWords: parsedMinWords } : {}),
        ...(targetBatchId ? { batchId: targetBatchId } : {}),
      });

      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.studentReport(report.student.id, report.passMark) }),
        ...(targetBatchId
          ? [qc.invalidateQueries({ queryKey: queryKeys.classReport(targetBatchId, report.passMark) })]
          : []),
        qc.invalidateQueries({ queryKey: ['assessments'] }),
      ]);

      setPrompt('');
      setDueDate('');
      setMinWords('');
      setTitle('');
      setTitleManuallyEdited(false);
      setSelectedTopic('');
      setCustomTopic('');
      setSuccess(
        `Assignment "${cleanTitle}" sent to ${report.student.fullName}. It will appear in their Student Portal notification bell.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send assignment');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {!printing && (
        <Section
          title="Assign from Attempt history & content"
          description={`Pick a topic heading from ${report.student.fullName}'s attempt history and write an assignment. It appears directly in the Student Portal notification bell.`}
        >
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor={`topic-select-${report.student.id}`}
                  className="block text-xs font-semibold text-foreground"
                >
                  Topic heading (from Attempt history &amp; content)
                </label>
                <NativeSelect
                  id={`topic-select-${report.student.id}`}
                  value={selectedTopic}
                  onChange={(e) => handleTopicChange(e.target.value)}
                >
                  <option value="">
                    {topicOptions.length > 0
                      ? 'Select a topic heading from Attempt history & content…'
                      : 'No attempt topic headings recorded yet…'}
                  </option>
                  {topicOptions.map((opt) => (
                    <option key={opt.title} value={opt.title}>
                      {opt.title}
                      {opt.spaceName ? ` · ${opt.spaceName}` : ''}
                      {opt.latestPct !== null ? ` (${opt.latestPct}%)` : ''}
                    </option>
                  ))}
                  <option value="__custom__">Other / Custom topic…</option>
                </NativeSelect>
                {activeTopicInfo && (
                  <p className="text-xs text-muted-foreground">
                    {activeTopicInfo.spaceName ? `${activeTopicInfo.spaceName} · ` : ''}
                    {activeTopicInfo.unitName ? `${activeTopicInfo.unitName} · ` : ''}
                    {activeTopicInfo.category} · {activeTopicInfo.count}{' '}
                    {activeTopicInfo.count === 1 ? 'attempt' : 'attempts'}
                    {activeTopicInfo.latestPct !== null ? ` · Latest ${activeTopicInfo.latestPct}%` : ''}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`assign-title-${report.student.id}`}
                  className="block text-xs font-semibold text-foreground"
                >
                  Assignment title
                </label>
                <Input
                  id={`assign-title-${report.student.id}`}
                  maxLength={200}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setTitleManuallyEdited(true);
                  }}
                  placeholder="Auto-filled from selected topic, or customize title"
                />
              </div>
            </div>

            {selectedTopic === '__custom__' && (
              <div className="space-y-1.5">
                <label
                  htmlFor={`custom-topic-${report.student.id}`}
                  className="block text-xs font-semibold text-foreground"
                >
                  Custom topic heading
                </label>
                <Input
                  id={`custom-topic-${report.student.id}`}
                  maxLength={200}
                  value={customTopic}
                  onChange={(e) => {
                    const v = e.target.value;
                    setCustomTopic(v);
                    if (!titleManuallyEdited) setTitle(v.slice(0, 200));
                  }}
                  placeholder="Enter a topic name"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor={`assign-prompt-${report.student.id}`}
                className="block text-xs font-semibold text-foreground"
              >
                Write assignment
              </label>
              <Textarea
                id={`assign-prompt-${report.student.id}`}
                rows={4}
                maxLength={2000}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Write clear instructions or practice questions for this student based on the chosen topic…"
              />
              <p className="text-[11px] text-muted-foreground">{prompt.length} / 2000 characters</p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor={`assign-due-${report.student.id}`}
                    className="block text-xs font-medium text-muted-foreground"
                  >
                    Due date (optional)
                  </label>
                  <Input
                    id={`assign-due-${report.student.id}`}
                    type="date"
                    className="w-44"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor={`assign-minwords-${report.student.id}`}
                    className="block text-xs font-medium text-muted-foreground"
                  >
                    Min words (optional)
                  </label>
                  <Input
                    id={`assign-minwords-${report.student.id}`}
                    type="number"
                    min={1}
                    max={5000}
                    className="w-36"
                    value={minWords}
                    onChange={(e) => setMinWords(e.target.value)}
                    placeholder="e.g. 50"
                  />
                </div>
              </div>

              <Button type="submit" disabled={submitting}>
                <Send className="h-4 w-4" aria-hidden />
                {submitting ? 'Sending assignment…' : 'Send assignment'}
              </Button>
            </div>

            {error && (
              <p className="rounded-[10px] border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-xs font-medium text-destructive">
                {error}
              </p>
            )}
            {success && (
              <p className="flex items-center gap-2 rounded-[10px] border border-status-online/30 bg-status-online/10 px-3.5 py-2 text-xs font-medium text-status-online">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
                <span>{success}</span>
              </p>
            )}
          </form>
        </Section>
      )}

      <Section
        title={`Assignments · ${s.total}`}
        description={`${s.completed} completed · ${s.inProgress} in progress · ${s.pending} not started · ${s.overdue} overdue`}
      >
        {report.assignments.length === 0 ? (
          <EmptyNote>No assignments have been given to this student yet.</EmptyNote>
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
                  <th className="py-3 pl-3 pr-6 text-right font-medium">Marks &amp; Grade</th>
                  {!printing && <th className="py-3 pl-3 pr-6 text-right font-medium">Review</th>}
                </tr>
              </thead>
              <tbody>
                {report.assignments.map((a) => {
                  const awaitingReview = a.attemptStatus === 'SUBMITTED' && a.marks === null;
                  const canReview = !printing && Boolean(a.latestAttemptId) && a.attemptStatus !== 'IN_PROGRESS';
                  const badge = awaitingReview
                    ? { label: 'Awaiting review', cls: 'bg-status-pending/15 text-status-pending' }
                    : a.attemptStatus === 'SCORED' || a.marks !== null
                      ? { label: 'Graded', cls: 'bg-status-online/12 text-status-online' }
                      : ASSIGNMENT_BADGE[a.status];
                  return (
                    <tr key={a.id} className="border-b border-border/60 last:border-0">
                      <td className="py-3.5 pl-6 pr-3">
                        <p className="font-medium text-foreground">{a.title}</p>
                        {a.instructions && <p className="mt-0.5 text-xs text-muted-foreground">{a.instructions}</p>}
                        {a.prompt && <p className="mt-0.5 line-clamp-2 max-w-md text-xs text-foreground/75">{a.prompt}</p>}
                        {a.remarks && (
                          <p className="mt-1 text-xs text-status-online">
                            <span className="font-medium">Remarks:</span> {a.remarks}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-muted-foreground">{a.type}</td>
                      <td className="px-3 py-3.5 text-[13px] text-muted-foreground">{fmtDate(a.assignedAt)}</td>
                      <td className="px-3 py-3.5 text-[13px] text-muted-foreground">{a.dueAt ? fmtDate(a.dueAt) : '—'}</td>
                      <td className="px-3 py-3.5">
                        <span className={cn('rounded-pill px-2.5 py-1 text-xs font-medium', badge.cls)}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right tabular-nums">{a.attempts}</td>
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        <div className="inline-flex flex-col items-end gap-0.5">
                          <div className="inline-flex items-center gap-1.5">
                            <PctChip value={a.bestPercentage} passMark={report.passMark} />
                            {a.grade && (
                              <span className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-xs font-semibold text-foreground">
                                {a.grade}
                              </span>
                            )}
                          </div>
                          {a.marks !== null && a.marks !== undefined && a.maxMarks ? (
                            <span className="text-[11px] text-muted-foreground tabular-nums">
                              {a.marks}/{a.maxMarks}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      {!printing && (
                        <td className="py-3.5 pl-3 pr-6 text-right">
                          {canReview ? (
                            <Button
                              type="button"
                              size="sm"
                              variant={awaitingReview ? 'default' : 'outline'}
                              onClick={() => setReviewRowId(a.id)}
                            >
                              <ClipboardCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                              {awaitingReview ? 'Check & grade' : 'Edit review'}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Dialog open={Boolean(reviewRow && reviewRow.latestAttemptId)} onOpenChange={(open) => !open && setReviewRowId(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review assignment · {reviewRow?.title}</DialogTitle>
          </DialogHeader>
          {reviewRow && reviewRow.latestAttemptId && (
            <div className="space-y-4">
              {reviewRow.instructions && (
                <p className="text-xs font-medium text-muted-foreground">{reviewRow.instructions}</p>
              )}
              {reviewRow.prompt && (
                <div className="rounded-md bg-muted/50 p-3 text-sm">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Assignment Prompt
                  </p>
                  <p className="whitespace-pre-wrap">{reviewRow.prompt}</p>
                </div>
              )}
              {reviewAttempt?.responses?.length ? (
                <div className="space-y-2 rounded-md border border-border p-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Student&apos;s Submitted Answer
                  </p>
                  {reviewAttempt.responses.map((resp, idx) => (
                    <div key={`${resp.order}-${idx}`} className="whitespace-pre-wrap text-sm text-foreground">
                      {resp.given ?? <em className="text-muted-foreground">No written text submitted.</em>}
                    </div>
                  ))}
                </div>
              ) : null}

              <AttemptGradeReviewForm
                attemptId={reviewRow.latestAttemptId}
                studentId={report.student.id}
                classId={classId}
                passMark={report.passMark}
                initialMarks={reviewAttempt?.override?.newScore ?? reviewRow.marks}
                initialMaxMarks={reviewAttempt?.override?.maxScore ?? reviewRow.maxMarks}
                initialGrade={reviewAttempt?.override?.grade ?? reviewRow.grade}
                initialRemarks={reviewAttempt?.override?.reason ?? reviewRow.remarks}
                initialTeacherAnswer={reviewAttempt?.override?.teacherAnswer ?? reviewRow.teacherAnswer}
                isAlreadyReviewed={reviewRow.attemptStatus === 'SCORED' || reviewRow.marks !== null}
                onSaved={() => setReviewRowId(null)}
                onCancel={() => setReviewRowId(null)}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

