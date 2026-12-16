import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '@lab/shared';
import type { Request } from 'express';
import { StudentActivityController } from './student-activity.controller';
import type { PrismaService } from '../../prisma/prisma.service';
import type { StationsService } from '../stations/stations.service';

function makeController(existing: Array<Record<string, unknown>> = []) {
  const prisma = {
    user: { findFirst: vi.fn() },
    studentActivityEvent: {
      findMany: vi.fn().mockResolvedValue(existing),
      createMany: vi.fn().mockImplementation(async ({ data }: { data: unknown[] }) => ({ count: data.length })),
      update: vi.fn().mockResolvedValue({}),
    },
  };
  const stations = {
    findById: vi.fn().mockResolvedValue({ id: 'station-1', currentUserId: 'stu-1' }),
  };
  const controller = new StudentActivityController(
    prisma as unknown as PrismaService,
    stations as unknown as StationsService,
  );
  return { controller, prisma };
}

function stationReq(): Request {
  return { user: { sub: 'station-1', kind: 'station' } } as unknown as Request;
}

describe('StudentActivityController.record', () => {
  it('inserts unseen attempt events and updates existing TEST_ATTEMPT when newer/richer content arrives', async () => {
    const existingRow = {
      id: 'evt-row-1',
      clientId: 'b1_interview_session_1',
      kind: 'TEST_ATTEMPT',
      occurredAt: new Date('2026-11-12T10:00:00.000Z'),
      payload: {
        writtenSubmission: {
          taskType: 'B1 Instructor Mock Interview',
          submittedText: 'Q1 answer',
          wordCount: 2,
          voiceResponses: [{ questionIndex: 1, questionPrompt: 'Tell me about yourself' }],
        },
      },
    };
    const { controller, prisma } = makeController([existingRow]);

    const res = await controller.record(
      {
        events: [
          {
            clientId: 'b1_interview_session_1',
            kind: 'TEST_ATTEMPT',
            title: 'Give an Interview to Your Instructor (2/5 Answered)',
            category: 'Interview & Spoken Fluency',
            score: 17,
            total: 20,
            percentage: 85,
            durationSec: 120,
            occurredAt: '2026-11-12T10:03:00.000Z',
            payload: {
              writtenSubmission: {
                taskType: 'B1 Instructor Mock Interview',
                submittedText: 'Q1 + Q2 full written answer',
                wordCount: 5,
                voiceResponses: [
                  { questionIndex: 1, questionPrompt: 'Tell me about yourself', audioDataUrl: 'data:audio/webm;base64,AAA' },
                  { questionIndex: 2, questionPrompt: 'Why this role?', writtenAnswer: 'I love teaching.' },
                ],
              },
            },
          },
          {
            clientId: 'a2_paragraph_2',
            kind: 'TEST_ATTEMPT',
            title: 'Paragraph Writing',
            category: 'Writing',
            score: 18,
            total: 20,
            percentage: 90,
            occurredAt: '2026-11-12T10:05:00.000Z',
          },
        ],
      },
      stationReq(),
    );

    expect(res).toEqual({ accepted: 2 });
    expect(prisma.studentActivityEvent.createMany).toHaveBeenCalledTimes(1);
    expect(prisma.studentActivityEvent.createMany.mock.calls[0]![0].data).toHaveLength(1);
    expect(prisma.studentActivityEvent.update).toHaveBeenCalledWith({
      where: { id: 'evt-row-1' },
      data: expect.objectContaining({
        title: 'Give an Interview to Your Instructor (2/5 Answered)',
        score: 17,
        percentage: 85,
      }),
    });
  });

  it('skips unchanged duplicate replays cleanly', async () => {
    const existingRow = {
      id: 'evt-row-1',
      clientId: 'attempt-1',
      kind: 'TEST_ATTEMPT',
      occurredAt: new Date('2026-11-12T10:05:00.000Z'),
      payload: { writtenSubmission: { taskType: 'Essay', submittedText: 'Hello world', wordCount: 2 } },
    };
    const { controller, prisma } = makeController([existingRow]);

    const res = await controller.record(
      {
        events: [
          {
            clientId: 'attempt-1',
            kind: 'TEST_ATTEMPT',
            title: 'Essay',
            occurredAt: '2026-11-12T10:05:00.000Z',
            payload: { writtenSubmission: { taskType: 'Essay', submittedText: 'Hello world', wordCount: 2 } },
          },
        ],
      },
      { user: { sub: 'stu-1', role: UserRole.STUDENT, serviceNumber: 'S001' } } as unknown as Request,
    );

    expect(res).toEqual({ accepted: 0 });
    expect(prisma.studentActivityEvent.createMany).not.toHaveBeenCalled();
    expect(prisma.studentActivityEvent.update).not.toHaveBeenCalled();
  });
});

