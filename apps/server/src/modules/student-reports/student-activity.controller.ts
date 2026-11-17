import { BadRequestException, Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { UserRole } from '@lab/shared';
import type { Prisma } from '../../../generated/prisma';
import { Roles } from '../../common/decorators/roles.decorator';
import { StationOrStudentGuard } from '../../common/guards/station-or-student.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../../prisma/prisma.service';
import { StationsService } from '../stations/stations.service';
import type { JwtPayload } from '../auth/auth.service';

const zActivityEvent = z.object({
  /** The browser's own id for this event — replays are no-ops. */
  clientId: z.string().min(1).max(120),
  kind: z.string().min(1).max(40),
  title: z.string().max(300).optional(),
  category: z.string().max(120).optional(),
  score: z.number().finite().optional(),
  total: z.number().finite().optional(),
  percentage: z.number().finite().optional(),
  durationSec: z.number().int().min(0).max(86_400).optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
  occurredAt: z.string().datetime({ offset: true }),
});

const zActivityBatch = z.object({
  serviceNumber: z.string().optional(),
  events: z.array(zActivityEvent).min(1).max(100),
});
type ActivityBatch = z.infer<typeof zActivityBatch>;

/**
 * Telemetry from the student's workspace: finished tests (with section scores,
 * error breakdown, diagnostics), test starts/abandons, module opens.
 * Authenticated via Station credential OR Student session JWT.
 */
@Roles()
@UseGuards(StationOrStudentGuard)
@Controller('student-activity')
export class StudentActivityController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stations: StationsService,
  ) {}

  @Post('events')
  async record(
    @Body(new ZodValidationPipe(zActivityBatch)) dto: ActivityBatch,
    @Req() req: Request,
  ): Promise<{ accepted: number }> {
    const user = (req as any).user as JwtPayload | undefined;
    if (!user) throw new BadRequestException('Unauthorized');

    let studentId: string | null = null;
    let stationId: string | null = null;

    if (user.kind === 'station') {
      stationId = user.sub;
      const row = await this.stations.findById(stationId);
      studentId = row?.currentUserId ?? null;
    } else if (user.role === UserRole.STUDENT) {
      studentId = user.sub;
    }

    // Fallback: if studentId is still not resolved from station claim, check candidate serviceNumber
    if (!studentId) {
      const candidateServiceNumber =
        dto.serviceNumber ??
        (dto.events[0]?.payload as any)?.serviceNumber ??
        (dto.events[0] as any)?.owner;

      if (candidateServiceNumber) {
        const studentUser = await this.prisma.user.findFirst({
          where: { serviceNumber: candidateServiceNumber, role: UserRole.STUDENT },
          select: { id: true },
        });
        if (studentUser) {
          studentId = studentUser.id;
        }
      }
    }

    if (!studentId) {
      throw new BadRequestException('No student is signed in or identified at this station');
    }

    const now = Date.now();

    // Collapse any duplicate clientIds within the same batch, preferring the newest / richest payload.
    const normalized = new Map<
      string,
      {
        studentId: string;
        stationId: string | null;
        clientId: string;
        kind: string;
        title: string | null;
        category: string | null;
        score: number | null;
        total: number | null;
        percentage: number | null;
        durationSec: number | null;
        payload: Prisma.InputJsonValue | undefined;
        payloadSize: number;
        occurredAt: Date;
      }
    >();

    for (const e of dto.events) {
      // A seat's clock can be wrong; never let an event claim the future.
      const at = Math.min(new Date(e.occurredAt).getTime(), now);
      const payloadSize = e.payload ? JSON.stringify(e.payload).length : 0;
      const row = {
        studentId: studentId!,
        stationId,
        clientId: e.clientId,
        kind: e.kind,
        title: e.title ?? null,
        category: e.category ?? null,
        score: e.score ?? null,
        total: e.total ?? null,
        percentage: e.percentage ?? null,
        durationSec: e.durationSec ?? null,
        payload: (e.payload ?? undefined) as Prisma.InputJsonValue | undefined,
        payloadSize,
        occurredAt: new Date(at),
      };
      const prev = normalized.get(e.clientId);
      if (
        !prev ||
        row.occurredAt.getTime() > prev.occurredAt.getTime() ||
        (row.occurredAt.getTime() === prev.occurredAt.getTime() && row.payloadSize >= prev.payloadSize)
      ) {
        normalized.set(e.clientId, row);
      }
    }

    const deduped = [...normalized.values()];
    const existing = await this.prisma.studentActivityEvent.findMany({
      where: { studentId: studentId!, clientId: { in: deduped.map((d) => d.clientId) } },
      select: { id: true, clientId: true, kind: true, occurredAt: true, payload: true },
    });
    const existingByClientId = new Map(existing.filter((r) => r.clientId).map((r) => [r.clientId!, r]));

    const toCreate = deduped
      .filter((d) => !existingByClientId.has(d.clientId))
      .map(({ payloadSize: _ps, ...rest }) => rest);

    const toUpdate = deduped.filter((d) => {
      const ex = existingByClientId.get(d.clientId);
      if (!ex || d.kind !== 'TEST_ATTEMPT') return false;
      const existingSize = ex.payload ? JSON.stringify(ex.payload).length : 0;
      return d.occurredAt.getTime() > ex.occurredAt.getTime() || d.payloadSize > existingSize;
    });

    let accepted = 0;
    if (toCreate.length > 0) {
      const created = await this.prisma.studentActivityEvent.createMany({
        data: toCreate,
        skipDuplicates: true,
      });
      accepted += created.count;
    }

    for (const row of toUpdate) {
      const ex = existingByClientId.get(row.clientId)!;
      await this.prisma.studentActivityEvent.update({
        where: { id: ex.id },
        data: {
          stationId: row.stationId,
          title: row.title,
          category: row.category,
          score: row.score,
          total: row.total,
          percentage: row.percentage,
          durationSec: row.durationSec,
          payload: row.payload,
          occurredAt: row.occurredAt,
        },
      });
      accepted += 1;
    }

    return { accepted };
  }

  @Get('mine')
  async mine(@Req() req: Request) {
    const user = (req as any).user as JwtPayload | undefined;
    if (!user) return [];

    let studentId: string | null = null;

    if (user.kind === 'station') {
      const row = await this.stations.findById(user.sub);
      studentId = row?.currentUserId ?? null;
    } else if (user.role === UserRole.STUDENT) {
      studentId = user.sub;
    }

    if (!studentId) return [];

    return this.prisma.studentActivityEvent.findMany({
      where: { studentId },
      orderBy: { occurredAt: 'desc' },
      take: 200,
    });
  }
}
