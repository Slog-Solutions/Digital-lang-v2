import { Controller, Get, Param, Query } from '@nestjs/common';
import { UserRole } from '@lab/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/auth.service';
import { DEFAULT_PASS_MARK, StudentReportsService } from './student-reports.service';

function passMarkOf(raw?: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 && n <= 100 ? n : DEFAULT_PASS_MARK;
}

/** Teacher/admin side of the student report card. Batch access is enforced in the service. */
@Roles(UserRole.TEACHER, UserRole.ADMIN)
@Controller('student-reports')
export class StudentReportsController {
  constructor(private readonly reports: StudentReportsService) {}

  @Get('classes')
  classes(@CurrentUser() user: JwtPayload) {
    return this.reports.classes(user);
  }

  @Get('classes/:batchId')
  classReport(@Param('batchId') batchId: string, @CurrentUser() user: JwtPayload, @Query('passMark') passMark?: string) {
    return this.reports.classReport(user, batchId, passMarkOf(passMark));
  }

  @Get('students/:studentId')
  studentReport(@Param('studentId') studentId: string, @CurrentUser() user: JwtPayload, @Query('passMark') passMark?: string) {
    return this.reports.studentReport(user, studentId, passMarkOf(passMark));
  }
}
