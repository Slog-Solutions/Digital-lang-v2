export interface DailyStudyBucket {
  lessonSec: number;
  reviewSec: number;
}

export interface StudyAttemptTimestampLike {
  timestamp: string;
  spaceId?: string;
  category?: string;
  timeSpentSeconds?: number;
}

export interface CombinedDayStudy {
  lessonSec: number;
  reviewSec: number;
  attemptsCount: number;
  hasActivity: boolean;
}

/** Format a local Date as YYYY-MM-DD in the user's local timezone. */
export function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Combine local study-time buckets, recorded attempt timestamps, and server-synced
 * active dates into one canonical calendar-day activity map shared by both the
 * Student Portal header and Learning Path analytics.
 */
export function buildStudyDayMap(
  dailyStudyLog: Record<string, DailyStudyBucket>,
  studentAttempts: readonly StudyAttemptTimestampLike[],
  extraActiveDates: readonly string[] = [],
): Map<string, CombinedDayStudy> {
  const dayMap = new Map<string, CombinedDayStudy>();

  for (const [dateKey, bucket] of Object.entries(dailyStudyLog)) {
    const lessonSec = bucket.lessonSec || 0;
    const reviewSec = bucket.reviewSec || 0;
    dayMap.set(dateKey, {
      lessonSec,
      reviewSec,
      attemptsCount: 0,
      hasActivity: lessonSec + reviewSec > 0,
    });
  }

  const attemptDayMap = new Map<string, { lessonSec: number; reviewSec: number; count: number }>();
  for (const att of studentAttempts) {
    const d = new Date(att.timestamp);
    if (Number.isNaN(d.getTime())) continue;
    const key = toLocalDateKey(d);
    const curr = attemptDayMap.get(key) ?? { lessonSec: 0, reviewSec: 0, count: 0 };
    const sec = att.timeSpentSeconds || 0;
    const isReview =
      att.spaceId === '10_grammar_and_test_bank' ||
      att.spaceId === '04_grammer_and_test_bank' ||
      (att.category || '').toLowerCase().includes('exam') ||
      (att.category || '').toLowerCase().includes('assessment');
    if (isReview) curr.reviewSec += sec;
    else curr.lessonSec += sec;
    curr.count += 1;
    attemptDayMap.set(key, curr);
  }

  for (const [key, aBucket] of attemptDayMap.entries()) {
    const existing = dayMap.get(key) ?? { lessonSec: 0, reviewSec: 0, attemptsCount: 0, hasActivity: false };
    dayMap.set(key, {
      lessonSec: Math.max(existing.lessonSec, aBucket.lessonSec),
      reviewSec: Math.max(existing.reviewSec, aBucket.reviewSec),
      attemptsCount: aBucket.count,
      hasActivity: true,
    });
  }

  for (const rawKey of extraActiveDates) {
    if (!rawKey) continue;
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(rawKey) ? rawKey : (() => {
      const d = new Date(rawKey);
      return Number.isNaN(d.getTime()) ? null : toLocalDateKey(d);
    })();
    if (!parsed) continue;
    const existing = dayMap.get(parsed);
    if (existing) {
      existing.hasActivity = true;
    } else {
      dayMap.set(parsed, { lessonSec: 0, reviewSec: 0, attemptsCount: 0, hasActivity: true });
    }
  }

  return dayMap;
}

/**
 * Consecutive active calendar days ending today (or yesterday if today has no activity yet),
 * matching the server StudentReportsService streak rule.
 */
export function computeConsecutiveDayStreak(
  dayMap: ReadonlyMap<string, CombinedDayStudy>,
  now = new Date(),
): number {
  const activeDates = new Set<string>();
  for (const [k, v] of dayMap.entries()) {
    if (v.hasActivity || v.lessonSec + v.reviewSec > 0 || v.attemptsCount > 0) {
      activeDates.add(k);
    }
  }

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!activeDates.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streakDays = 0;
  while (activeDates.has(toLocalDateKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streakDays;
}

export function formatStreakSubtitle(streakDays: number): string {
  if (streakDays <= 0) return 'Complete a lesson today to start your daily streak.';
  if (streakDays === 1) return 'Great start today — come back tomorrow to build momentum.';
  if (streakDays < 6) return `${7 - streakDays} more days to complete a full week.`;
  if (streakDays === 6) return 'One more day makes a full week.';
  return 'Full week consistency achieved — keep going!';
}

