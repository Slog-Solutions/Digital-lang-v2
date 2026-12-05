import { Controller, Get, NotFoundException, Param, Query, Req, Res, UseGuards } from '@nestjs/common';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import {
  UserRole,
  zLearningAssessmentsQuery,
  zLearningCourseQuery,
  zLearningDraftsQuery,
  zLearningVocabularyQuery,
  type LearningAssessmentsQuery,
  type LearningCourseQuery,
  type LearningDraftsQuery,
  type LearningVocabularyQuery,
} from '@lab/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/guards/jwt-auth.guard';
import { StationOrStudentGuard } from '../../common/guards/station-or-student.guard';
import { streamFileWithRange } from '../../common/http/range-stream';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { JwtPayload } from '../auth/auth.service';
import { LearningContentService } from './learning-content.service';

/** Path ids/keys: a sane length and charset, so junk is a 404, not a query. */
function key(value: string, what: string): string {
  if (!/^[A-Za-z0-9_.:\-]{1,200}$/.test(value)) throw new NotFoundException(`${what} not found`);
  return value;
}

function isStaff(req: Request): boolean {
  const user = (req as Request & { user?: JwtPayload }).user;
  return user?.role === UserRole.TEACHER || user?.role === UserRole.ADMIN;
}

/** Drafts are a teacher/admin preview; a learner's request for them is ignored. */
function drafts(req: Request, query: { includeDrafts?: boolean }): boolean {
  return Boolean(query.includeDrafts) && isStaff(req);
}

/**
 * Learning content for any signed-in seat or user (station, student,
 * teacher, admin). Read-only: content is loaded by the importer
 * (prisma/learning-content). Lives under /api/learning because
 * /api/assessments and /api/exercises already belong to the test engine.
 *
 * Not rate-limited: every station reaches the server through the web
 * container, so the global limit is one bucket shared by the whole lab, and a
 * class signing in loads several lessons per seat at once. These are
 * authenticated reads, so there is nothing to brute-force.
 */
@SkipThrottle()
@Roles()
@UseGuards(StationOrStudentGuard)
@Controller('learning')
export class LearningContentController {
  constructor(private readonly content: LearningContentService) {}

  @Get('languages')
  languages(@Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery, @Req() req: Request) {
    return this.content.languages(drafts(req, q));
  }

  @Get('languages/:languageCode/levels')
  levels(@Param('languageCode') languageCode: string, @Query(new ZodValidationPipe(zLearningCourseQuery)) q: LearningCourseQuery, @Req() req: Request) {
    return this.content.levels(key(languageCode, 'Language'), q.course, drafts(req, q));
  }

  @Get('languages/:languageCode/levels/:levelCode/modules')
  modules(
    @Param('languageCode') languageCode: string,
    @Param('levelCode') levelCode: string,
    @Query(new ZodValidationPipe(zLearningCourseQuery)) q: LearningCourseQuery,
    @Req() req: Request,
  ) {
    return this.content.levelModules(key(languageCode, 'Language'), key(levelCode, 'Level'), q.course, drafts(req, q));
  }

  @Get('languages/:languageCode/syllabus')
  syllabus(@Param('languageCode') languageCode: string, @Query(new ZodValidationPipe(zLearningCourseQuery)) q: LearningCourseQuery, @Req() req: Request) {
    return this.content.syllabus(key(languageCode, 'Language'), q.course, drafts(req, q));
  }

  @Get('modules/:moduleId/lessons')
  moduleLessons(@Param('moduleId') moduleId: string, @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery, @Req() req: Request) {
    return this.content.moduleLessons(key(moduleId, 'Module'), drafts(req, q));
  }

  /** A lesson by its stable key (e.g. a2_u01_daily_routines) within a course. */
  @Get('courses/:courseKey/lessons/:lessonKey')
  lessonByKey(
    @Param('courseKey') courseKey: string,
    @Param('lessonKey') lessonKey: string,
    @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery,
    @Req() req: Request,
  ) {
    return this.content.lessonByKey(key(courseKey, 'Course'), key(lessonKey, 'Lesson'), drafts(req, q), isStaff(req));
  }

  @Get('lessons/:lessonId')
  lesson(@Param('lessonId') lessonId: string, @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery, @Req() req: Request) {
    return this.content.lesson(key(lessonId, 'Lesson'), drafts(req, q), isStaff(req));
  }

  @Get('lessons/:lessonId/exercises')
  exercises(@Param('lessonId') lessonId: string, @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery, @Req() req: Request) {
    return this.content.lessonExercises(key(lessonId, 'Lesson'), drafts(req, q), isStaff(req));
  }

  @Get('vocabulary')
  vocabulary(@Query(new ZodValidationPipe(zLearningVocabularyQuery)) q: LearningVocabularyQuery, @Req() req: Request) {
    return this.content.vocabulary(q, drafts(req, q));
  }

  @Get('assessments')
  assessments(@Query(new ZodValidationPipe(zLearningAssessmentsQuery)) q: LearningAssessmentsQuery, @Req() req: Request) {
    return this.content.assessments(q, drafts(req, q));
  }

  @Get('assessments/:assessmentId')
  assessment(@Param('assessmentId') assessmentId: string, @Query(new ZodValidationPipe(zLearningDraftsQuery)) q: LearningDraftsQuery, @Req() req: Request) {
    return this.content.assessment(key(assessmentId, 'Assessment'), drafts(req, q), isStaff(req));
  }
}

/**
 * Lesson media stored on the server (LAB_DATA). Public like the web
 * container's /assets files, so <audio>/<img> tags can load it directly;
 * only files used by a published lesson are served. A high ceiling instead
 * of the global limit: the whole lab shares one bucket (see above) and audio
 * and video are fetched in ranges.
 */
@Throttle({ default: { limit: 3000, ttl: 60_000 } })
@Public()
@Controller('learning/media')
export class LearningMediaController {
  constructor(private readonly content: LearningContentService) {}

  @Get(':mediaId/file')
  async file(@Param('mediaId') mediaId: string, @Req() req: Request, @Res() res: Response): Promise<void> {
    const found = await this.content.labDataMedia(key(mediaId, 'Media'));
    if (!found) throw new NotFoundException('Media not found');
    streamFileWithRange(req, res, found.absolutePath, found.mimeType);
  }
}
