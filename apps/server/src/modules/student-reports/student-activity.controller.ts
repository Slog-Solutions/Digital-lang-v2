import { BadRequestException, Body, Controller, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import type { Prisma } from '../../../generated/prisma';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentStation } from '../../common/decorators/current-station.decorator';
import { StationAuthGuard } from '../../common/guards/station-auth.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { PrismaService } from '../../prisma/prisma.service';
import { StationsService } from '../stations/stations.service';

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

const zActivityBatch = z.object({ events: z.array(zActivityEvent).min(1).max(100) });
type ActivityBatch = z.infer<typeof zActivityBatch>;

/**
 * Telemetry from the student's own workspace: finished tests (with the
 * questions they got wrong), test starts/abandons, module opens. Station
 * authenticated and attributed to whoever is signed in at the seat — the
 * same rule as AttemptsController, since a station has no human JWT.
 */
@Roles()
@UseGuards(StationAuthGuard)
@Controller('student-activity')
export class StudentActivityController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stations: StationsService,
  ) {}

  @Post('events')
  async record(
    @Body(new ZodValidationPipe(zActivityBatch)) dto: ActivityBatch,
    @CurrentStation() station: { id: string },
  ): Promise<{ accepted: number }> {
    const row = await this.stations.findById(station.id);
    if (!row.currentUserId) throw new BadRequestException('No student is signed in at this station');
    const studentId = row.currentUserId;
    const now = Date.now();

    const result = await this.prisma.studentActivityEvent.createMany({
      data: dto.events.map((e) => {
        // A seat's clock can be wrong; never let an event claim the future.
        const at = Math.min(new Date(e.occurredAt).getTime(), now);
        return {
          studentId,
          stationId: station.id,
          clientId: e.clientId,
          kind: e.kind,
          title: e.title ?? null,
          category: e.category ?? null,
          score: e.score ?? null,
          total: e.total ?? null,
          percentage: e.percentage ?? null,
          durationSec: e.durationSec ?? null,
          payload: (e.payload ?? undefined) as Prisma.InputJsonValue | undefined,
          occurredAt: new Date(at),
        };
      }),
      skipDuplicates: true,
    });
    return { accepted: result.count };
  }
}
