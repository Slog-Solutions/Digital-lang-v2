import { describe, expect, it } from 'vitest';
import type { AttemptRow } from '@/lib/gradebook-api';
import {
  computeAverageScoresByCategory,
  scorePercent,
} from './gradebook-summary';

function makeAttempt(overrides: Partial<AttemptRow> & { id: string }): AttemptRow {
  return {
    exerciseId: 'ex-1',
    studentId: 'stu-1',
    status: 'SCORED',
    rawScore: 80,
    maxScore: 100,
    startedAt: '2026-12-14T08:00:00.000Z',
    submittedAt: '2026-12-14T08:15:00.000Z',
    exercise: { id: 'ex-1', title: 'Listening 1', type: 'LISTENING_TEST' },
    student: { id: 'stu-1', fullName: 'Aarav Mehta', serviceNumber: 'SRV-01' },
    scoreOverride: null,
    ...overrides,
  };
}

describe('Gradebook summary calculations', () => {
  it('uses scoreOverride over rawScore and respects override maxScore', () => {
    const base = makeAttempt({ id: 'a1', rawScore: 60, maxScore: 100 });
    expect(scorePercent(base)).toBe(60);

    const overridden = makeAttempt({
      id: 'a2',
      rawScore: 60,
      maxScore: 100,
      scoreOverride: { id: 'ov1', oldScore: 60, newScore: 18, maxScore: 20, reason: 'Manual grading' },
    });
    expect(scorePercent(overridden)).toBe(90);

    const pending = makeAttempt({ id: 'a3', status: 'SUBMITTED', rawScore: null, maxScore: 100 });
    expect(scorePercent(pending)).toBeNull();
  });

  it('filters by 7d, 30d, and all time and preserves extra exercise types', () => {
    const now = Date.parse('2026-12-15T12:00:00.000Z');
    const attempts: AttemptRow[] = [
      makeAttempt({
        id: '1',
        submittedAt: '2026-12-14T10:00:00.000Z',
        rawScore: 90,
        exercise: { id: 'e1', title: 'L1', type: 'LISTENING_TEST' },
      }),
      makeAttempt({
        id: '2',
        submittedAt: '2026-12-10T10:00:00.000Z',
        rawScore: 80,
        exercise: { id: 'e2', title: 'R1', type: 'READING_TEST' },
      }),
      makeAttempt({
        id: '3',
        submittedAt: '2026-11-25T10:00:00.000Z', // 20 days ago -> in 30d, not 7d
        rawScore: 70,
        exercise: { id: 'e3', title: 'V1', type: 'VOCABULARY_TEST' },
      }),
      makeAttempt({
        id: '4',
        submittedAt: '2026-10-01T10:00:00.000Z', // >30 days ago -> only in all
        rawScore: 60,
        exercise: { id: 'e4', title: 'W1', type: 'WRITING_TEST' },
      }),
      makeAttempt({
        id: '5',
        submittedAt: '2026-12-13T10:00:00.000Z',
        rawScore: 88,
        exercise: { id: 'e5', title: 'P1', type: 'PRONUNCIATION_TEST' },
      }),
      makeAttempt({
        id: '6',
        submittedAt: null, // unsubmitted must be excluded
        rawScore: null,
        exercise: { id: 'e6', title: 'W2', type: 'WRITING_TEST' },
      }),
    ];

    const res7 = computeAverageScoresByCategory(attempts, '7d', now);
    expect(res7.hasAnyScored).toBe(true);
    expect(res7.rows.find((r) => r.type === 'LISTENING_TEST')?.average).toBe(90);
    expect(res7.rows.find((r) => r.type === 'READING_TEST')?.average).toBe(80);
    expect(res7.rows.find((r) => r.type === 'VOCABULARY_TEST')?.average).toBeNull();
    expect(res7.rows.find((r) => r.type === 'PRONUNCIATION_TEST')?.average).toBe(88);

    const res30 = computeAverageScoresByCategory(attempts, '30d', now);
    expect(res30.rows.find((r) => r.type === 'VOCABULARY_TEST')?.average).toBe(70);
    expect(res30.rows.find((r) => r.type === 'WRITING_TEST')?.average).toBeNull();

    const resAll = computeAverageScoresByCategory(attempts, 'all', now);
    expect(resAll.rows.find((r) => r.type === 'WRITING_TEST')?.average).toBe(60);
  });
});
