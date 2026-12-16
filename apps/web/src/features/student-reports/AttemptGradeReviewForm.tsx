import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ASSIGNMENT_GRADE_OPTIONS, gradeFromPercentage, NO_WRITTEN_FEEDBACK } from '@lab/shared';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { gradebookApi } from '../../lib/gradebook-api';
import { queryKeys } from '../../lib/query-keys';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';

interface AttemptGradeReviewFormProps {
  attemptId: string;
  studentId: string;
  passMark: number;
  classId?: string | null;
  initialMarks?: number | null;
  initialMaxMarks?: number | null;
  initialGrade?: string | null;
  initialRemarks?: string | null;
  initialTeacherAnswer?: string | null;
  isAlreadyReviewed?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
}

/**
 * Shared teacher review form for submitted student attempts/assignments:
 * marks, max marks, letter grade (auto or custom), remarks, and correct/model answer.
 */
export function AttemptGradeReviewForm({
  attemptId,
  studentId,
  passMark,
  classId,
  initialMarks,
  initialMaxMarks,
  initialGrade,
  initialRemarks,
  initialTeacherAnswer,
  isAlreadyReviewed = false,
  onSaved,
  onCancel,
}: AttemptGradeReviewFormProps) {
  const qc = useQueryClient();

  const [marks, setMarks] = useState(initialMarks !== null && initialMarks !== undefined ? String(initialMarks) : '');
  const [maxMarks, setMaxMarks] = useState(
    initialMaxMarks !== null && initialMaxMarks !== undefined && initialMaxMarks > 0 ? String(initialMaxMarks) : '100',
  );
  const [gradeChoice, setGradeChoice] = useState(() => {
    if (!initialGrade) return '__auto__';
    return (ASSIGNMENT_GRADE_OPTIONS as readonly string[]).includes(initialGrade) ? initialGrade : '__auto__';
  });
  const [remarks, setRemarks] = useState(
    initialRemarks && initialRemarks !== NO_WRITTEN_FEEDBACK ? initialRemarks : '',
  );
  const [teacherAnswer, setTeacherAnswer] = useState(initialTeacherAnswer ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setMarks(initialMarks !== null && initialMarks !== undefined ? String(initialMarks) : '');
    setMaxMarks(
      initialMaxMarks !== null && initialMaxMarks !== undefined && initialMaxMarks > 0 ? String(initialMaxMarks) : '100',
    );
    setGradeChoice(
      initialGrade && (ASSIGNMENT_GRADE_OPTIONS as readonly string[]).includes(initialGrade) ? initialGrade : '__auto__',
    );
    setRemarks(initialRemarks && initialRemarks !== NO_WRITTEN_FEEDBACK ? initialRemarks : '');
    setTeacherAnswer(initialTeacherAnswer ?? '');
    setError(null);
    setSavedNotice(null);
  }, [attemptId, initialMarks, initialMaxMarks, initialGrade, initialRemarks, initialTeacherAnswer]);

  const parsedMarks = Number(marks);
  const parsedMax = Number(maxMarks);
  const validNumbers =
    marks.trim() !== '' &&
    maxMarks.trim() !== '' &&
    Number.isFinite(parsedMarks) &&
    Number.isFinite(parsedMax) &&
    parsedMax > 0 &&
    parsedMarks >= 0 &&
    parsedMarks <= parsedMax;

  const livePct = validNumbers ? Math.round((parsedMarks / parsedMax) * 100) : null;
  const autoGrade = livePct !== null ? gradeFromPercentage(livePct) : '—';
  const effectiveGrade = gradeChoice === '__auto__' ? (livePct !== null ? autoGrade : undefined) : gradeChoice;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (!validNumbers) {
      setError('Enter valid marks (0 up to max marks).');
      return;
    }

    const cleanRemarks = remarks.trim() || NO_WRITTEN_FEEDBACK;
    const cleanAnswer = teacherAnswer.trim();

    setSaving(true);
    try {
      await gradebookApi.override(attemptId, parsedMarks, cleanRemarks, {
        maxScore: parsedMax,
        ...(effectiveGrade ? { grade: effectiveGrade } : {}),
        ...(cleanAnswer ? { teacherAnswer: cleanAnswer } : {}),
      });

      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.studentReport(studentId, passMark) }),
        ...(classId ? [qc.invalidateQueries({ queryKey: queryKeys.classReport(classId, passMark) })] : []),
        qc.invalidateQueries({ queryKey: ['student-reports'] }),
        qc.invalidateQueries({ queryKey: ['assessments'] }),
        qc.invalidateQueries({ queryKey: ['gradebook'] }),
      ]);

      setSavedNotice('Marks, grade, remarks, and answer saved.');
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-3 rounded-[14px] border border-brand/25 bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <ClipboardCheck className="h-4 w-4 text-brand" aria-hidden />
          {isAlreadyReviewed ? 'Update marks, grade, remarks & answer' : 'Check assignment & give marks, grade, remarks & answer'}
        </h4>
        {livePct !== null && (
          <span className="rounded-pill bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand tabular-nums">
            {livePct}% · Grade {effectiveGrade}
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor={`review-marks-${attemptId}`} className="block text-xs font-medium text-foreground">
            Marks obtained
          </label>
          <Input
            id={`review-marks-${attemptId}`}
            type="number"
            step="any"
            min={0}
            max={parsedMax > 0 ? parsedMax : 10_000}
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            placeholder="e.g. 85"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`review-max-${attemptId}`} className="block text-xs font-medium text-foreground">
            Total marks (out of)
          </label>
          <Input
            id={`review-max-${attemptId}`}
            type="number"
            step="any"
            min={1}
            max={10_000}
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
            placeholder="100"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`review-grade-${attemptId}`} className="block text-xs font-medium text-foreground">
            Grade
          </label>
          <NativeSelect
            id={`review-grade-${attemptId}`}
            value={gradeChoice}
            onChange={(e) => setGradeChoice(e.target.value)}
          >
            <option value="__auto__">Auto ({autoGrade})</option>
            {ASSIGNMENT_GRADE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                Grade {g}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor={`review-remarks-${attemptId}`} className="block text-xs font-medium text-foreground">
            Teacher remarks
          </label>
          <Textarea
            id={`review-remarks-${attemptId}`}
            rows={3}
            maxLength={2000}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Write constructive feedback / remarks for the student…"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`review-answer-${attemptId}`} className="block text-xs font-medium text-foreground">
            Correct / model answer (optional)
          </label>
          <Textarea
            id={`review-answer-${attemptId}`}
            rows={3}
            maxLength={5000}
            value={teacherAnswer}
            onChange={(e) => setTeacherAnswer(e.target.value)}
            placeholder="Provide the corrected version or model answer for the student…"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-[10px] border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
      {savedNotice && (
        <p className="flex items-center gap-1.5 rounded-[10px] border border-status-online/30 bg-status-online/10 px-3 py-2 text-xs font-medium text-status-online">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>{savedNotice}</span>
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Close
          </Button>
        )}
        <Button type="submit" size="sm" disabled={saving || !validNumbers}>
          {saving ? 'Saving review…' : isAlreadyReviewed ? 'Update marks & review' : 'Save marks & review'}
        </Button>
      </div>
    </form>
  );
}

