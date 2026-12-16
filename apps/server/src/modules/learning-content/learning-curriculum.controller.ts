import { Body, Controller, Get, NotFoundException, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import {
  UserRole,
  zLearningCourseQuery,
  zLearningDraftsQuery,
  zLearningExerciseSubmitDto,
  zLearningLessonActivityDto,
  zLearningSearchQuery,
  type LearningCourseQuery,
  type LearningDraftsQuery,
  type LearningExerciseSubmitDto,
  type LearningLessonActivityDto,
  type LearningSearchQuery,
} from '@lab/shared';
import type { Request, Response } from 'express';
import { Roles } from '../../common/decorators/roles.decorator';
import { StationOrStudentGuard } from '../../common/guards/station-or-student.guard';
import { streamFileWithRange } from '../../common/http/range-stream';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { JwtPayload } from '../auth/auth.service';
import { LearningCurriculumProgressService } from './learning-curriculum-progress.service';

function safeKey(value: string, what: string): string {
  if (!/^[A-Za-z0-9_.:\-]{1,200}$/.test(value)) {
    throw new NotFoundException(`${what} not found`);
  }
  return value;
}

function getRequestUser(req: Request): JwtPayload | undefined {
  return (req as Request & { user?: JwtPayload }).user;
}

function isStaffUser(req: Request): boolean {
  const user = getRequestUser(req);
  return user?.role === UserRole.TEACHER || user?.role === UserRole.ADMIN;
}

function includeDraftsFor(req: Request, query: { includeDrafts?: boolean }): boolean {
  return Boolean(query.includeDrafts) && isStaffUser(req);
}

@SkipThrottle()
@Roles()
@UseGuards(StationOrStudentGuard)
@Controller('learning')
export class LearningCurriculumController {
  constructor(private readonly curriculum: LearningCurriculumProgressService) {}

  @Get('courses/:courseKey/levels')
  levelsByCourse(
    @Param('courseKey') courseKey: string,
    @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery,
    @Req() req: Request,
  ) {
    return this.curriculum.levelsByCourse(safeKey(courseKey, 'Course'), includeDraftsFor(req, q));
  }

  @Get('courses/:courseKey/curriculum')
  curriculumGuide(
    @Param('courseKey') courseKey: string,
    @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery,
    @Req() req: Request,
  ) {
    return this.curriculum.curriculumGuide(safeKey(courseKey, 'Course'), includeDraftsFor(req, q));
  }

  @Get('courses/:courseKey/modules/:moduleKey/lessons')
  moduleLessons(
    @Param('courseKey') courseKey: string,
    @Param('moduleKey') moduleKey: string,
    @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery,
    @Req() req: Request,
  ) {
    return this.curriculum.moduleLessons(
      safeKey(courseKey, 'Course'),
      safeKey(moduleKey, 'Module'),
      includeDraftsFor(req, q),
    );
  }

  @Get('courses/:courseKey/search')
  searchCourse(
    @Param('courseKey') courseKey: string,
    @Query(new ZodValidationPipe(zLearningSearchQuery)) q: LearningSearchQuery,
    @Req() req: Request,
  ) {
    return this.curriculum.searchCourse(safeKey(courseKey, 'Course'), q, includeDraftsFor(req, q));
  }

  @Get('courses/:courseKey/progress')
  async courseProgress(
    @Param('courseKey') courseKey: string,
    @Query(new ZodValidationPipe(zLearningCourseQuery)) q: LearningCourseQuery,
    @Req() req: Request,
  ) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.getCourseProgress(safeKey(courseKey, 'Course'), caller, includeDraftsFor(req, q));
  }

  @Post('lessons/:lessonId/access')
  async accessLesson(
    @Param('lessonId') lessonId: string,
    @Body(new ZodValidationPipe(zLearningLessonActivityDto)) dto: LearningLessonActivityDto,
    @Req() req: Request,
  ) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.recordLessonAccess(safeKey(lessonId, 'Lesson'), caller, dto);
  }

  @Post('lessons/:lessonId/complete')
  async completeLesson(
    @Param('lessonId') lessonId: string,
    @Body(new ZodValidationPipe(zLearningLessonActivityDto)) dto: LearningLessonActivityDto,
    @Req() req: Request,
  ) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.completeLesson(safeKey(lessonId, 'Lesson'), caller, dto);
  }

  @Get('lessons/:lessonId/attempts')
  async lessonAttempts(@Param('lessonId') lessonId: string, @Req() req: Request) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.getLessonAttempts(safeKey(lessonId, 'Lesson'), caller);
  }

  @Post('exercises/:exerciseId/submit')
  async submitExercise(
    @Param('exerciseId') exerciseId: string,
    @Body(new ZodValidationPipe(zLearningExerciseSubmitDto)) dto: LearningExerciseSubmitDto,
    @Req() req: Request,
  ) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.submitExercise(safeKey(exerciseId, 'Exercise'), caller, dto);
  }

  @Post('lessons/:lessonId/exercises/:exerciseKey/submit')
  async submitExerciseByLessonKey(
    @Param('lessonId') lessonId: string,
    @Param('exerciseKey') exerciseKey: string,
    @Body(new ZodValidationPipe(zLearningExerciseSubmitDto)) dto: LearningExerciseSubmitDto,
    @Req() req: Request,
  ) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.submitExerciseByLessonKey(
      safeKey(lessonId, 'Lesson'),
      safeKey(exerciseKey, 'Exercise'),
      caller,
      dto,
    );
  }

  @Post('assessments/:assessmentId/submit')
  async submitAssessment(
    @Param('assessmentId') assessmentId: string,
    @Body(new ZodValidationPipe(zLearningExerciseSubmitDto)) dto: LearningExerciseSubmitDto,
    @Req() req: Request,
  ) {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    return this.curriculum.submitAssessment(safeKey(assessmentId, 'Assessment'), caller, dto);
  }

  @Get('assets/:mediaId')
  async privateAsset(@Param('mediaId') mediaId: string, @Req() req: Request, @Res() res: Response): Promise<void> {
    const caller = await this.curriculum.resolveCaller(getRequestUser(req));
    const found = await this.curriculum.getAuthorizedAsset(safeKey(mediaId, 'Asset'), caller);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(found.filename)}`);
    res.setHeader('Cache-Control', 'private, max-age=300');
    streamFileWithRange(req, res, found.absolutePath, found.mimeType);
  }
}
