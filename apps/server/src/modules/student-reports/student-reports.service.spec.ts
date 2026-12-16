import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { UserRole } from '@lab/shared';
import { StudentReportsService } from './student-reports.service';
import type { PrismaService } from '../../prisma/prisma.service';
import type { JwtPayload } from '../auth/auth.service';
import type { BatchAccessService } from '../batches/batch-access.service';
import type { ClassHistoryService } from '../batches/class-history.service';

const TEACHER: JwtPayload = { sub: 'teacher-1', role: UserRole.TEACHER, serviceNumber: 'TCH-1' };

function makeService(over: { attempts?: unknown[]; events?: unknown[]; assignments?: unknown[] } = {}) {
  const prisma = {
    user: {
      findFirst: vi.fn().mockResolvedValue({
        id: 'stu-1',
        serviceNumber: 'STD-101',
        fullName: 'Asha Sharma',
        rank: 'Cadet',
        active: true,
        createdAt: new Date('2026-09-01T00:00:00Z'),
        enrollments: [{ enrolledAt: new Date('2026-09-02T00:00:00Z'), batch: { id: 'batch-1', code: 'B1', name: 'Batch 1' } }],
      }),
    },
    attempt: { findMany: vi.fn().mockResolvedValue(over.attempts ?? []) },
    studentActivityEvent: {
      findMany: vi.fn().mockImplementation(async ({ where }: { where?: { kind?: { not?: string } } } = {}) => {
        if (where?.kind && 'not' in where.kind) return [];
        return over.events ?? [];
      }),
    },
    assignment: { findMany: vi.fn().mockResolvedValue(over.assignments ?? []) },
    dictionaryLookup: { findMany: vi.fn().mockResolvedValue([]) },
    skillProgress: { findMany: vi.fn().mockResolvedValue([]) },
    auditLog: { findMany: vi.fn().mockResolvedValue([]) },
    recording: { count: vi.fn().mockResolvedValue(0) },
    scoreOverride: { findMany: vi.fn().mockResolvedValue([]) },
    station: { findMany: vi.fn().mockResolvedValue([]) },
    $queryRaw: vi.fn().mockResolvedValue([]),
  };

  const access = {
    assertCanUseBatch: vi.fn().mockResolvedValue(undefined),
    batchIdsForTeacher: vi.fn().mockResolvedValue(['batch-1']),
  };
  const classHistory = {
    forStudent: vi.fn().mockResolvedValue({ activities: [] }),
  };

  const service = new StudentReportsService(
    prisma as unknown as PrismaService,
    access as unknown as BatchAccessService,
    classHistory as unknown as ClassHistoryService,
  );
  return { service, prisma };
}

describe('StudentReportsService.studentReport', () => {
  it('returns parsed writtenSubmission and voiceResponses from Lingo attempt history for teachers', async () => {
    const lingoEvent = {
      id: 'evt-1',
      studentId: 'stu-1',
      clientId: 'b1_interview_1',
      kind: 'TEST_ATTEMPT',
      title: 'Give an Interview to Your Instructor',
      category: 'Interview & Spoken Fluency',
      score: 18,
      total: 20,
      percentage: 90,
      durationSec: 180,
      occurredAt: new Date('2026-11-12T10:15:00Z'),
      payload: {
        spaceId: '04_level_b1_intermediate',
        spaceName: 'Level B1 Intermediate',
        unitName: 'Interviews And Listening',
        cefrLevel: 'B1',
        grade: 'A (Mastery)',
        writtenSubmission: {
          taskType: 'B1 Instructor Mock Interview (Written & Voice)',
          prompt: 'Give an Interview to Your Instructor (1 of 5 questions answered)',
          submittedText: 'Q1. Tell me about yourself\nWritten Answer: I enjoy learning English.',
          correctedText: 'I enjoy learning English.',
          wordCount: 5,
          grammarAccuracy: 96,
          voiceResponses: [
            {
              questionIndex: 1,
              questionPrompt: 'Tell me about yourself',
              writtenAnswer: 'I enjoy learning English.',
              audioDataUrl: 'data:audio/webm;base64,GkXf',
              durationSeconds: 18,
              score: 18,
              grade: 'A (Mastery)',
            },
          ],
        },
      },
    };

    const { service } = makeService({
      events: [lingoEvent],
    });

    const report = await service.studentReport(TEACHER, 'stu-1', 50);

    expect(report.attempts).toHaveLength(1);
    const att = report.attempts[0]!;
    expect(att.source).toBe('LINGO');
    expect(att.spaceId).toBe('04_level_b1_intermediate');
    expect(att.cefrLevel).toBe('B1');
    expect(att.writtenSubmission).toEqual(
      expect.objectContaining({
        taskType: 'B1 Instructor Mock Interview (Written & Voice)',
        submittedText: 'Q1. Tell me about yourself\nWritten Answer: I enjoy learning English.',
        wordCount: 5,
        grammarAccuracy: 96,
      }),
    );
    expect(att.writtenSubmission?.voiceResponses).toHaveLength(1);
    expect(att.writtenSubmission?.voiceResponses?.[0]?.audioDataUrl).toBe('data:audio/webm;base64,GkXf');
  });

  it('includes full item responses, written essays, inline vocab answers, and ready recordings on EXERCISE attempts', async () => {
    const writingAttempt = {
      id: 'att-write-1',
      studentId: 'stu-1',
      status: 'SUBMITTED',
      rawScore: null,
      maxScore: 100,
      startedAt: new Date('2026-11-12T08:00:00Z'),
      submittedAt: new Date('2026-11-12T08:20:00Z'),
      exercise: { title: 'Weekend Essay', type: 'WRITING_TEST', config: {} },
      scoreOverride: null,
      itemOrder: ['item-1'],
      served: null,
      answers: null,
      itemResponses: [
        {
          order: 0,
          given: 'Last weekend I visited the public library and practiced essay writing.',
          correct: null,
          score: null,
          item: { type: 'WRITING', prompt: 'Describe your weekend', answer: '', explanation: null, cefrTag: 'B1' },
        },
      ],
      recordings: [],
    };

    const inlineVocabAttempt = {
      id: 'att-vocab-1',
      studentId: 'stu-1',
      status: 'SCORED',
      rawScore: 50,
      maxScore: 100,
      startedAt: new Date('2026-11-12T09:00:00Z'),
      submittedAt: new Date('2026-11-12T09:05:00Z'),
      exercise: {
        title: 'Quick Vocab Check',
        type: 'VOCABULARY_TEST',
        config: {
          items: [
            { prompt: 'Synonym of rapid', choices: ['fast', 'slow'], answer: 'fast', explanation: 'Rapid means fast' },
            { prompt: 'Opposite of concise', choices: ['brief', 'verbose'], answer: 'verbose' },
          ],
        },
      },
      scoreOverride: null,
      itemOrder: ['inline:0', 'inline:1'],
      served: [
        { id: 'inline:0', prompt: 'Synonym of rapid', choices: ['fast', 'slow'] },
        { id: 'inline:1', prompt: 'Opposite of concise', choices: ['brief', 'verbose'] },
      ],
      answers: { 'inline:0': 'fast', 'inline:1': 'brief' },
      itemResponses: [],
      recordings: [],
    };

    const readingAttempt = {
      id: 'att-read-1',
      studentId: 'stu-1',
      status: 'SUBMITTED',
      rawScore: null,
      maxScore: 100,
      startedAt: new Date('2026-11-12T09:30:00Z'),
      submittedAt: new Date('2026-11-12T09:35:00Z'),
      exercise: { title: 'Passage Read Aloud', type: 'READING_TEST', config: {} },
      scoreOverride: null,
      itemOrder: ['read-item-1'],
      served: null,
      answers: null,
      itemResponses: [
        {
          order: 0,
          given: 'rec-audio-1',
          correct: null,
          score: null,
          item: { type: 'READING', prompt: 'Read the passage aloud cleanly', answer: '', explanation: null, cefrTag: 'A2' },
        },
      ],
      recordings: [{ id: 'rec-audio-1', kind: 'PRONUNCIATION', durationMs: 14_000, createdAt: new Date('2026-11-12T09:34:00Z') }],
    };

    const { service } = makeService({ attempts: [writingAttempt, inlineVocabAttempt, readingAttempt] });
    const report = await service.studentReport(TEACHER, 'stu-1', 50);

    expect(report.attempts).toHaveLength(3);

    const readAtt = report.attempts.find((a) => a.id === 'att-read-1')!;
    expect(readAtt.responses?.[0]?.recordingId).toBe('rec-audio-1');
    expect(readAtt.recordings).toHaveLength(1);

    const vocabAtt = report.attempts.find((a) => a.id === 'att-vocab-1')!;
    expect(vocabAtt.responses).toHaveLength(2);
    expect(vocabAtt.responses?.[0]?.correct).toBe(true);
    expect(vocabAtt.responses?.[1]?.correct).toBe(false);
    expect(vocabAtt.errors).toHaveLength(1);
    expect(vocabAtt.errors[0]?.given).toBe('brief');

    const writeAtt = report.attempts.find((a) => a.id === 'att-write-1')!;
    expect(writeAtt.status).toBe('COMPLETED');
    expect(writeAtt.attemptStatus).toBe('SUBMITTED');
    expect(writeAtt.percentage).toBeNull();
    expect(report.summary.inProgress).toBe(0);
    expect(writeAtt.responses?.[0]?.given).toBe('Last weekend I visited the public library and practiced essay writing.');
  });

  it('includes teacher marks, grade, remarks, and teacherAnswer when reviewed', async () => {
    const reviewedAttempt = {
      id: 'att-write-reviewed',
      studentId: 'stu-1',
      status: 'SCORED',
      rawScore: 18,
      maxScore: 20,
      startedAt: new Date('2026-11-12T08:00:00Z'),
      submittedAt: new Date('2026-11-12T08:10:00Z'),
      exercise: { title: 'Daily Habits Essay', type: 'WRITING_TEST', config: {} },
      scoreOverride: {
        oldScore: null,
        newScore: 18,
        maxScore: 20,
        grade: 'A+',
        reason: 'Clear topic sentences and good flow.',
        teacherAnswer: 'Sample model paragraph on daily morning routine.',
      },
      itemOrder: ['item-1'],
      served: null,
      answers: null,
      itemResponses: [
        {
          order: 0,
          given: 'Every day I wake up at 6 AM and practice reading.',
          correct: null,
          score: null,
          item: { type: 'WRITING', prompt: 'Describe your daily habits.', answer: '', explanation: null, cefrTag: 'A2' },
        },
      ],
      recordings: [],
    };

    const assignmentRow = {
      id: 'assign-reviewed',
      createdAt: new Date('2026-11-12T07:30:00Z'),
      dueAt: null,
      exercise: {
        title: 'Daily Habits Essay',
        type: 'WRITING_TEST',
        config: { instructions: 'Topic: Daily Routine' },
        itemBank: { items: [{ prompt: 'Describe your daily habits.' }] },
      },
      attempts: [
        {
          id: 'att-write-reviewed',
          status: 'SCORED',
          rawScore: 18,
          maxScore: 20,
          submittedAt: new Date('2026-11-12T08:10:00Z'),
          scoreOverride: {
            newScore: 18,
            maxScore: 20,
            grade: 'A+',
            reason: 'Clear topic sentences and good flow.',
            teacherAnswer: 'Sample model paragraph on daily morning routine.',
          },
        },
      ],
    };

    const { service } = makeService({ attempts: [reviewedAttempt], assignments: [assignmentRow] });
    const report = await service.studentReport(TEACHER, 'stu-1', 50);

    expect(report.attempts[0]).toEqual(
      expect.objectContaining({
        status: 'COMPLETED',
        score: 18,
        total: 20,
        percentage: 90,
        grade: 'A+',
        teacherNotes: 'Clear topic sentences and good flow.',
        override: expect.objectContaining({
          newScore: 18,
          maxScore: 20,
          grade: 'A+',
          reason: 'Clear topic sentences and good flow.',
          teacherAnswer: 'Sample model paragraph on daily morning routine.',
        }),
      }),
    );

    expect(report.assignments[0]).toEqual(
      expect.objectContaining({
        id: 'assign-reviewed',
        status: 'COMPLETED',
        latestAttemptId: 'att-write-reviewed',
        attemptStatus: 'SCORED',
        marks: 18,
        maxMarks: 20,
        bestPercentage: 90,
        grade: 'A+',
        remarks: 'Clear topic sentences and good flow.',
        teacherAnswer: 'Sample model paragraph on daily morning routine.',
      }),
    );
  });

  it('includes teacher prompt and topic instructions on report.assignments', async () => {
    // The assignment below is due 2026-11-15. Pin "now" to a moment before that, so the
    // expected PENDING status does not turn into OVERDUE once the real date passes it.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-13T09:00:00Z'));
    onTestFinished(() => {
      vi.useRealTimers();
    });

    const assignmentRow = {
      id: 'assign-1',
      createdAt: new Date('2026-11-12T10:30:00Z'),
      dueAt: new Date('2026-11-15T12:00:00Z'),
      exercise: {
        title: 'Write a short moral summary',
        type: 'WRITING_TEST',
        config: { instructions: 'Topic: The Tortoise and the Hare' },
        itemBank: { items: [{ prompt: 'Summarize the key moral in 5 sentences.' }] },
      },
      attempts: [],
    };

    const { service } = makeService({ assignments: [assignmentRow] });
    const report = await service.studentReport(TEACHER, 'stu-1', 50);

    expect(report.assignments).toHaveLength(1);
    expect(report.assignments[0]).toEqual(
      expect.objectContaining({
        id: 'assign-1',
        title: 'Write a short moral summary',
        type: 'Writing Test',
        status: 'PENDING',
        instructions: 'Topic: The Tortoise and the Hare',
        prompt: 'Summarize the key moral in 5 sentences.',
      }),
    );
  });
});
