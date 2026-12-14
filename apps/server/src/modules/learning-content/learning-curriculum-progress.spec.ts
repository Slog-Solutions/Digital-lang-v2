import { ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@lab/shared';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LearningProgressStatus, LearningStatus } from '../../../generated/prisma';
import type { StorageService } from '../../common/storage/storage.service';
import type { PrismaService } from '../../prisma/prisma.service';
import { LearningCurriculumProgressService } from './learning-curriculum-progress.service';

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('LearningCurriculumProgressService', () => {
  it('resolves student, staff, and station caller identities cleanly', async () => {
    const prisma = {
      station: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({ id: 'st-1', currentUserId: 'stu-1', currentUser: { role: UserRole.STUDENT } })
          .mockResolvedValueOnce({ id: 'st-2', currentUserId: null, currentUser: null }),
      },
    } as unknown as PrismaService;
    const svc = new LearningCurriculumProgressService(prisma, { root: 'C:\\LabData' } as unknown as StorageService);

    expect(await svc.resolveCaller(undefined as never).catch((e) => e)).toBeInstanceOf(UnauthorizedException);
    expect(await svc.resolveCaller({ sub: 'stu-1', role: UserRole.STUDENT } as never)).toEqual({
      studentId: 'stu-1',
      isStaff: false,
    });
    expect(await svc.resolveCaller({ sub: 'tch-1', role: UserRole.TEACHER } as never)).toEqual({
      studentId: 'tch-1',
      isStaff: true,
    });
    expect(await svc.resolveCaller({ sub: 'st-1', kind: 'station' } as never)).toEqual({
      studentId: 'stu-1',
      isStaff: false,
    });
    expect(await svc.resolveCaller({ sub: 'st-2', kind: 'station' } as never)).toEqual({
      studentId: null,
      isStaff: false,
    });
  });

  it('rejects progress writes for unclaimed stations without a signed-in student', async () => {
    const svc = new LearningCurriculumProgressService({} as PrismaService, { root: 'C:\\LabData' } as unknown as StorageService);
    await expect(svc.recordLessonAccess('lesson-1', { studentId: null, isStaff: false }, {})).rejects.toThrow(
      ForbiddenException,
    );
    await expect(svc.completeLesson('lesson-1', { studentId: null, isStaff: false }, {})).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('recordLessonAccess marks IN_PROGRESS (never COMPLETED) and preserves prior COMPLETED state', async () => {
    const now = new Date('2026-12-14T10:00:00Z');
    const existingRow = { status: LearningProgressStatus.COMPLETED, timeSpentSec: 120 };
    const enrollmentUpsert = vi.fn().mockResolvedValue({});
    const progressUpsert = vi.fn().mockResolvedValue({
      status: LearningProgressStatus.COMPLETED,
      startedAt: now,
      lastAccessedAt: now,
      completedAt: now,
      timeSpentSec: 150,
    });
    const tx = {
      learningCourseEnrollment: { upsert: enrollmentUpsert },
      learningLessonProgress: {
        findUnique: vi.fn().mockResolvedValue(existingRow),
        upsert: progressUpsert,
      },
    };
    const prisma = {
      learningLesson: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'les-1',
          key: '02__08_Akkusativ_Case',
          courseId: 'crs-de',
          status: LearningStatus.PUBLISHED,
          course: { status: LearningStatus.PUBLISHED, language: { status: LearningStatus.PUBLISHED } },
          level: { status: LearningStatus.PUBLISHED },
        }),
      },
      $transaction: vi.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
    } as unknown as PrismaService;

    const svc = new LearningCurriculumProgressService(prisma, { root: 'C:\\LabData' } as unknown as StorageService);
    const out = await svc.recordLessonAccess('02__08_Akkusativ_Case', { studentId: 'stu-1', isStaff: false }, { timeSpentSec: 30 });

    expect(out.status).toBe('COMPLETED');
    expect(out.timeSpentSec).toBe(150);
    expect(progressUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ status: LearningProgressStatus.IN_PROGRESS }),
        update: expect.objectContaining({ status: LearningProgressStatus.COMPLETED, timeSpentSec: 150 }),
      }),
    );
  });

  it('submits unkeyed German MCQs honestly as SUBMITTED (graded: false) without inventing answers', async () => {
    const now = new Date('2026-12-14T10:00:00Z');
    const attemptCreate = vi.fn().mockResolvedValue({
      id: 'att-1',
      submittedAt: now,
      durationSec: 45,
    });
    const tx = {
      learningAssessmentAttempt: { create: attemptCreate },
      learningLessonProgress: {
        findUnique: vi.fn().mockResolvedValue(null),
        upsert: vi.fn().mockResolvedValue({}),
      },
      learningCourseEnrollment: { upsert: vi.fn().mockResolvedValue({}) },
    };
    const prisma = {
      learningExercise: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'ex-1',
          key: 'lesson_mcq_test',
          lesson: {
            id: 'les-1',
            key: '02__08_Akkusativ_Case',
            courseId: 'crs-de',
            status: LearningStatus.PUBLISHED,
            level: { status: LearningStatus.PUBLISHED },
          },
          questions: [
            {
              key: 'q1',
              prompt: 'Ich sehe ___ Mann.',
              options: ['der', 'den', 'dem', 'des'],
              answer: null,
              explanation: null,
            },
            {
              key: 'q2',
              prompt: 'Sie kauft ___ Buch.',
              options: ['ein', 'einen'],
              answer: null,
              explanation: null,
            },
          ],
        }),
      },
      $transaction: vi.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
    } as unknown as PrismaService;

    const svc = new LearningCurriculumProgressService(prisma, { root: 'C:\\LabData' } as unknown as StorageService);
    const out = await svc.submitExercise(
      'ex-1',
      { studentId: 'stu-1', isStaff: false },
      { answers: { q1: 'B', q2: 0 }, durationSec: 45 },
    );

    expect(out.status).toBe('SUBMITTED');
    expect(out.graded).toBe(false);
    expect(out.answeredCount).toBe(2);
    expect(out.totalQuestions).toBe(2);
    expect(out.correctCount).toBeNull();
    expect(out.scorePercent).toBeNull();
    expect(out.results[0]).toEqual({
      questionKey: 'q1',
      prompt: 'Ich sehe ___ Mann.',
      given: 'den',
      correct: null,
      correctAnswer: null,
      explanation: null,
    });
    expect(out.results[1]?.given).toBe('ein');
  });

  it('scores keyed exercises accurately using option index, letter, or text', async () => {
    const now = new Date('2026-12-14T10:00:00Z');
    const tx = {
      learningAssessmentAttempt: { create: vi.fn().mockResolvedValue({ id: 'att-2', submittedAt: now, durationSec: 20 }) },
      learningLessonProgress: { findUnique: vi.fn().mockResolvedValue(null), upsert: vi.fn().mockResolvedValue({}) },
      learningCourseEnrollment: { upsert: vi.fn().mockResolvedValue({}) },
    };
    const prisma = {
      learningExercise: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'ex-2',
          key: 'keyed_quiz',
          lesson: {
            id: 'les-2',
            key: '01__01_Alphabet',
            courseId: 'crs-de',
            status: LearningStatus.PUBLISHED,
            level: { status: LearningStatus.PUBLISHED },
          },
          questions: [
            {
              key: 'q1',
              prompt: 'Capital of Germany?',
              options: ['Munich', 'Berlin'],
              answer: { index: 1, value: 'Berlin' },
              explanation: 'Berlin is the capital.',
            },
            {
              key: 'q2',
              prompt: 'Article for Buch?',
              options: ['der', 'die', 'das'],
              answer: { index: 2, value: 'das' },
              explanation: null,
            },
          ],
        }),
      },
      $transaction: vi.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
    } as unknown as PrismaService;

    const svc = new LearningCurriculumProgressService(prisma, { root: 'C:\\LabData' } as unknown as StorageService);
    const out = await svc.submitExercise(
      'ex-2',
      { studentId: 'stu-1', isStaff: false },
      { answers: { q1: 'B', q2: 'der' }, durationSec: 20 },
    );

    expect(out.status).toBe('SCORED');
    expect(out.graded).toBe(true);
    expect(out.correctCount).toBe(1);
    expect(out.scorePercent).toBe(50);
    expect(out.results[0]?.correct).toBe(true);
    expect(out.results[1]?.correct).toBe(false);
  });

  it('protects DRAFT assets from students and blocks path traversal', async () => {
    const privRoot = makeTempDir('priv-root-');
    mkdirSync(path.join(privRoot, 'german', 'a2'), { recursive: true });
    const filePath = path.join(privRoot, 'german', 'a2', 'lesson.txt');
    writeFileSync(filePath, 'Hallo Welt', 'utf8');

    const prisma = {
      learningMedia: {
        findUnique: vi
          .fn()
          // 1st call: DRAFT lesson only
          .mockResolvedValueOnce({
            id: 'm-draft',
            storage: 'LEARNING_PRIVATE',
            storageKey: 'german/a2/lesson.txt',
            mimeType: 'text/plain; charset=utf-8',
            status: 'AVAILABLE',
            usages: [{ lesson: { status: LearningStatus.DRAFT, level: { status: LearningStatus.PUBLISHED } } }],
          })
          // 2nd call: STAFF accesses DRAFT asset cleanly
          .mockResolvedValueOnce({
            id: 'm-draft',
            storage: 'LEARNING_PRIVATE',
            storageKey: 'german/a2/lesson.txt',
            mimeType: 'text/plain; charset=utf-8',
            status: 'AVAILABLE',
            usages: [{ lesson: { status: LearningStatus.DRAFT, level: { status: LearningStatus.PUBLISHED } } }],
          })
          // 3rd call: path traversal attempt in storageKey
          .mockResolvedValueOnce({
            id: 'm-evil',
            storage: 'LEARNING_PRIVATE',
            storageKey: '../../etc/passwd',
            mimeType: 'text/plain',
            status: 'AVAILABLE',
            usages: [{ lesson: { status: LearningStatus.PUBLISHED, level: { status: LearningStatus.PUBLISHED } } }],
          }),
      },
    } as unknown as PrismaService;

    const svc = new LearningCurriculumProgressService(
      prisma,
      { root: 'C:\\LabData' } as unknown as StorageService,
      { get: () => privRoot } as never,
    );

    await expect(svc.getAuthorizedAsset('m-draft', { studentId: 'stu-1', isStaff: false })).rejects.toThrow(NotFoundException);
    const staffAsset = await svc.getAuthorizedAsset('m-draft', { studentId: 'tch-1', isStaff: true });
    expect(staffAsset.absolutePath).toBe(path.resolve(filePath));
    await expect(svc.getAuthorizedAsset('m-evil', { studentId: 'stu-1', isStaff: false })).rejects.toThrow(NotFoundException);
  });
});
