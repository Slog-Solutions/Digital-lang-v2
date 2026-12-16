import { getActivity, hasActivity } from '@lab/shared/activities';
import type { ActivityType } from '@lab/shared';
import type { AttemptRow } from '@/lib/gradebook-api';

export type ScorePeriod = '7d' | '30d' | 'all';

export const SCORE_PERIOD_LABELS: Record<ScorePeriod, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  all: 'All time',
};

export const CORE_SCORE_TYPES = [
  'LISTENING_TEST',
  'READING_TEST',
  'VOCABULARY_TEST',
  'WRITING_TEST',
] as const;

export function scorePercent(attempt: AttemptRow): number | null {
  const raw = attempt.scoreOverride?.newScore ?? attempt.rawScore;
  const max = attempt.scoreOverride?.maxScore ?? attempt.maxScore;
  if (raw === null || !max) return null;
  return Math.round((raw / max) * 100);
}

export function activityCategoryLabel(type: string): string {
  switch (type) {
    case 'LISTENING_TEST':
      return 'Listening';
    case 'READING_TEST':
      return 'Reading';
    case 'VOCABULARY_TEST':
      return 'Vocabulary';
    case 'WRITING_TEST':
      return 'Writing';
    default:
      return hasActivity(type as ActivityType) ? getActivity(type as ActivityType).label : type;
  }
}

const dayFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' });
const dateTimeFmt = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatRelativeSubmissionTime(iso: string, nowMs = Date.now()): string {
  const ts = new Date(iso).getTime();
  const mins = Math.round((nowMs - ts) / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return dayFmt.format(ts);
}

export function formatSubmissionDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

export function studentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

const AVATAR_PALETTES = [
  'bg-[#E2EEE5] text-[#2F5A4A]',
  'bg-[#E9ECF8] text-[#43577A]',
  'bg-[#F7EAD8] text-[#865A2E]',
  'bg-[#E4EFEF] text-[#265F69]',
] as const;

export function avatarColorClass(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length]!;
}

export interface CategoryScoreSummary {
  type: string;
  label: string;
  average: number | null;
  count: number;
  recentAttempts: AttemptRow[];
}

export function computeAverageScoresByCategory(
  attempts: readonly AttemptRow[],
  period: ScorePeriod,
  nowMs = Date.now(),
): { rows: CategoryScoreSummary[]; hasAnyScored: boolean } {
  const cutoff =
    period === '7d'
      ? nowMs - 7 * 86_400_000
      : period === '30d'
        ? nowMs - 30 * 86_400_000
        : null;

  const submitted = attempts
    .filter((a): a is AttemptRow & { submittedAt: string } => Boolean(a.submittedAt))
    .filter((a) => (cutoff === null ? true : new Date(a.submittedAt).getTime() >= cutoff))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const byType = new Map<string, { sum: number; count: number; attempts: AttemptRow[] }>();
  let hasAnyScored = false;

  for (const a of submitted) {
    const pct = scorePercent(a);
    const entry = byType.get(a.exercise.type) ?? { sum: 0, count: 0, attempts: [] };
    entry.attempts.push(a);
    if (pct !== null) {
      entry.sum += pct;
      entry.count += 1;
      hasAnyScored = true;
    }
    byType.set(a.exercise.type, entry);
  }

  const seen = new Set<string>();
  const rows: CategoryScoreSummary[] = [];

  for (const type of CORE_SCORE_TYPES) {
    seen.add(type);
    const data = byType.get(type);
    rows.push({
      type,
      label: activityCategoryLabel(type),
      average: data && data.count > 0 ? Math.round(data.sum / data.count) : null,
      count: data?.count ?? 0,
      recentAttempts: (data?.attempts ?? []).slice(0, 6),
    });
  }

  for (const [type, data] of byType.entries()) {
    if (seen.has(type) || data.count === 0) continue;
    rows.push({
      type,
      label: activityCategoryLabel(type),
      average: Math.round(data.sum / data.count),
      count: data.count,
      recentAttempts: data.attempts.slice(0, 6),
    });
  }

  return { rows, hasAnyScored };
}
