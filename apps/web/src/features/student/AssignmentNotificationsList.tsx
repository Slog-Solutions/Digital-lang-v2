import { gradeFromPercentage, NO_WRITTEN_FEEDBACK } from '@lab/shared';
import { ClipboardList } from 'lucide-react';
import type { stationApi } from '../../lib/station-api';

export type StudentAssignmentItem = Awaited<ReturnType<typeof stationApi.myAssignments>>[number];

export function isPendingAssignment(row: StudentAssignmentItem): boolean {
  const status = row.latestAttempt?.status;
  return status !== 'SUBMITTED' && status !== 'SCORED';
}

export function countPendingAssignments(rows: readonly StudentAssignmentItem[]): number {
  return rows.filter(isPendingAssignment).length;
}

/**
 * Canonical unseen key for an assignment notification:
 * - Unattempted assignment (`latestAttempt === null`): `assign:${id}:NEW`
 * - In progress or submitted by the student: null (never triggers an unseen dot)
 * - Reviewed/scored by teacher (`SCORED` & !resultsPending): `assign:${id}:REVIEW:${score}:${grade}`
 */
export function getUnseenNotificationKey(row: StudentAssignmentItem): string | null {
  const latest = row.latestAttempt;
  if (!latest) return `assign:${row.assignment.id}:NEW`;
  if (latest.status === 'SCORED' && !row.resultsPending) {
    const score = latest.scoreOverride?.newScore ?? latest.rawScore ?? '';
    const grade = latest.scoreOverride?.grade ?? '';
    return `assign:${row.assignment.id}:REVIEW:${score}:${grade}`;
  }
  return null;
}

export function countUnseenNotifications(
  rows: readonly StudentAssignmentItem[],
  seenKeys: ReadonlySet<string>,
): number {
  let count = 0;
  for (const row of rows) {
    const key = getUnseenNotificationKey(row);
    if (key && !seenKeys.has(key)) count += 1;
  }
  return count;
}

export function collectSeenNotificationKeys(rows: readonly StudentAssignmentItem[]): string[] {
  const keys: string[] = [];
  for (const row of rows) {
    const key = getUnseenNotificationKey(row);
    if (key) keys.push(key);
  }
  return keys;
}

export function sortAssignmentsForBell(rows: readonly StudentAssignmentItem[]): StudentAssignmentItem[] {
  return [...rows].sort((a, b) => {
    const aPending = isPendingAssignment(a) ? 0 : 1;
    const bPending = isPendingAssignment(b) ? 0 : 1;
    if (aPending !== bPending) return aPending - bPending;
    const aTime = a.assignment.createdAt ? new Date(a.assignment.createdAt).getTime() : 0;
    const bTime = b.assignment.createdAt ? new Date(b.assignment.createdAt).getTime() : 0;
    return bTime - aTime;
  });
}

function getAssignmentStatusBadge(row: StudentAssignmentItem): { label: string; className: string } {
  const latest = row.latestAttempt;
  if (isPendingAssignment(row)) {
    return {
      label: latest?.status === 'IN_PROGRESS' ? 'In progress' : 'New assignment',
      className: 'bg-student-soft text-student-primary',
    };
  }
  if (row.resultsPending || latest?.status === 'SUBMITTED') {
    return {
      label: 'Submitted',
      className: 'bg-slate-100 text-slate-600',
    };
  }
  const score = latest?.scoreOverride?.newScore ?? latest?.rawScore;
  const max = latest?.scoreOverride?.maxScore ?? latest?.maxScore;
  const pct = score != null && max ? Math.round((score / max) * 100) : null;
  const grade = latest?.scoreOverride?.grade ?? (pct !== null ? gradeFromPercentage(pct) : null);
  const label =
    score != null && max != null
      ? `Marked · ${score}/${max}${grade ? ` (${grade})` : ''}`
      : grade
        ? `Marked · Grade ${grade}`
        : 'Marked';
  return {
    label,
    className: 'bg-emerald-50 text-emerald-700',
  };
}

interface AssignmentNotificationRowProps {
  row: StudentAssignmentItem;
  onSelect: () => void;
  variant?: 'indigo' | 'emerald';
}

/** Shared teacher-assignment notification card used by both header and Learning Path bells. */
export function AssignmentNotificationRow({
  row,
  onSelect,
  variant = 'indigo',
}: AssignmentNotificationRowProps) {
  const status = getAssignmentStatusBadge(row);
  const teacherNote =
    row.latestAttempt?.scoreOverride?.reason &&
    row.latestAttempt.scoreOverride.reason !== NO_WRITTEN_FEEDBACK
      ? row.latestAttempt.scoreOverride.reason
      : null;

  const hoverTheme =
    variant === 'emerald'
      ? 'border-student-primary/20 bg-student-soft/50 hover:border-student-primary/40 hover:bg-student-soft'
      : 'border-student-border bg-student-canvas hover:border-student-primary/35 hover:bg-student-soft/60';

  const sourceParts = [`From ${row.source.teacherName}`];
  if (row.source.className) sourceParts.push(row.source.className);
  if (row.assignment.dueAt) {
    sourceParts.push(`Due ${new Date(row.assignment.dueAt).toLocaleDateString()}`);
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full flex-col gap-1 rounded-control border px-3 py-2 text-left transition-colors ${hoverTheme}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold text-student-ink min-w-0">
          <ClipboardList className="h-3.5 w-3.5 shrink-0 text-student-primary" />
          <span className="truncate">{row.exercise.title}</span>
        </span>
        <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>
      {row.exercise.instructions && (
        <span className="text-[11px] font-medium text-student-muted line-clamp-2">
          {row.exercise.instructions}
        </span>
      )}
      <span className="text-[10px] text-student-muted truncate">{sourceParts.join(' · ')}</span>
      {teacherNote && (
        <span className="text-[10px] font-medium text-status-online line-clamp-2">
          Remarks: {teacherNote}
        </span>
      )}
      {row.latestAttempt?.scoreOverride?.teacherAnswer && (
        <span className="text-[10px] font-medium text-student-primary line-clamp-1">
          Teacher answer included — click to view
        </span>
      )}
    </button>
  );
}

