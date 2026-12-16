import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  UserRole,
  type LearningAssessmentView,
  type LearningAttemptView,
  type LearningCourseProgressView,
  type LearningCurriculumGuideView,
  type LearningExerciseSubmitDto,
  type LearningLessonActivityDto,
  type LearningLessonProgressView,
  type LearningLessonSummary,
  type LearningLevelProgressView,
  type LearningLevelTree,
  type LearningModuleProgressView,
  type LearningModuleView,
  type LearningQuestionSubmissionResultView,
  type LearningSearchHitView,
  type LearningSearchQuery,
  type LearningSearchResultView,
} from '@lab/shared';
import { LearningProgressStatus, LearningStatus, Prisma } from '../../../generated/prisma';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { StorageService } from '../../common/storage/storage.service';
import { PrismaService } from '../../prisma/prisma.service';
import type { JwtPayload } from '../auth/auth.service';

export interface CallerIdentity {
  studentId: string | null;
  isStaff: boolean;
}

const LESSON_SUMMARY_SELECT = {
  id: true,
  key: true,
  name: true,
  title: true,
  nodeType: true,
  renderer: true,
  action: true,
  cefr: true,
  skill: true,
  description: true,
  objectives: true,
  sortOrder: true,
  version: true,
  metadata: true,
} as const;

type LessonSummaryRow = Prisma.LearningLessonGetPayload<{ select: typeof LESSON_SUMMARY_SELECT }>;

function toLessonSummary(l: LessonSummaryRow): LearningLessonSummary {
  return {
    id: l.id,
    key: l.key,
    name: l.name,
    title: l.title,
    nodeType: l.nodeType,
    renderer: l.renderer,
    action: (l.action as Record<string, unknown> | null) ?? null,
    cefr: l.cefr,
    skill: l.skill,
    description: l.description,
    objectives: l.objectives,
    sortOrder: l.sortOrder,
    version: l.version,
    metadata: (l.metadata as Record<string, unknown>) ?? {},
  };
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function resolveGivenDisplay(
  raw: string | number | string[] | null | undefined,
  options: string[],
): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') {
    return raw >= 0 && raw < options.length ? options[raw]! : String(raw);
  }
  if (Array.isArray(raw)) {
    return raw.map((v) => v.trim()).filter(Boolean).join(', ') || null;
  }
  const s = raw.trim();
  if (!s) return null;
  if (/^[A-D]$/i.test(s) && options.length > 0) {
    const idx = s.toUpperCase().charCodeAt(0) - 65;
    if (idx >= 0 && idx < options.length) return options[idx]!;
  }
  return s;
}

function evaluateStoredAnswer(
  given: string | null,
  rawInput: string | number | string[] | null | undefined,
  storedAnswer: unknown,
  options: string[],
): { graded: boolean; correct: boolean | null } {
  if (storedAnswer === null || storedAnswer === undefined) {
    return { graded: false, correct: null };
  }
  if (given === null) {
    return { graded: true, correct: false };
  }

  const expectedValues: string[] = [];
  if (typeof storedAnswer === 'string' || typeof storedAnswer === 'number') {
    expectedValues.push(String(storedAnswer));
  } else if (typeof storedAnswer === 'object') {
    const rec = storedAnswer as Record<string, unknown>;
    if (typeof rec.value === 'string' || typeof rec.value === 'number') {
      expectedValues.push(String(rec.value));
    }
    if (typeof rec.index === 'number' && rec.index >= 0 && rec.index < options.length) {
      expectedValues.push(options[rec.index]!);
    }
    if (Array.isArray(rec.accepted)) {
      for (const item of rec.accepted) {
        if (typeof item === 'string' || typeof item === 'number') expectedValues.push(String(item));
      }
    }
  }
  if (expectedValues.length === 0) return { graded: false, correct: null };

  const normGiven = normalizeText(given);
  if (typeof rawInput === 'number' && typeof storedAnswer === 'object') {
    const rec = storedAnswer as Record<string, unknown>;
    if (typeof rec.index === 'number' && rec.index === rawInput) {
      return { graded: true, correct: true };
    }
  }
  const matched = expectedValues.some((exp) => normalizeText(exp) === normGiven);
  return { graded: true, correct: matched };
}

@Injectable()
export class LearningCurriculumProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    @Optional() private readonly config?: ConfigService,
  ) {}

  private resolveLearningStorageRoot(): string {
    const configured =
      this.config?.get<string>('LEARNING_CONTENT_STORAGE_ROOT') ?? process.env.LEARNING_CONTENT_STORAGE_ROOT;
    if (configured && configured.trim()) return path.resolve(configured.trim());
    return path.resolve(this.storage.root, '..', 'learning-content');
  }

  private resolveSafePath(rootDir: string, storageKey: string): string {
    const cleaned = storageKey.replace(/\\/g, '/');
    const parts = cleaned.split('/');
    if (!cleaned || parts.some((p) => p === '..' || p === '.' || p.includes('\0')) || cleaned.startsWith('/')) {
      throw new NotFoundException('Asset not found');
    }
    const filtered = parts.filter(Boolean);
    const base = path.resolve(rootDir);
    const resolved = path.resolve(base, ...filtered);
    if (!resolved.startsWith(base + path.sep)) {
      throw new NotFoundException('Asset not found');
    }
    return resolved;
  }

  /** Resolves studentId and staff status from either user JWT or station JWT (via currentUserId). */
  async resolveCaller(user: JwtPayload | undefined): Promise<CallerIdentity> {
    if (!user) throw new UnauthorizedException('Authentication required');
    if (user.kind === 'station') {
      const station = await this.prisma.station.findUnique({
        where: { id: user.sub },
        select: { id: true, currentUserId: true, currentUser: { select: { role: true } } },
      });
      if (!station) throw new ForbiddenException('Unknown station credential');
      const role = station.currentUser?.role;
      return {
        studentId: station.currentUserId ?? null,
        isStaff: role === UserRole.TEACHER || role === UserRole.ADMIN,
      };
    }
    if (user.role === UserRole.TEACHER || user.role === UserRole.ADMIN) {
      return { studentId: user.sub, isStaff: true };
    }
    if (user.role === UserRole.STUDENT) {
      return { studentId: user.sub, isStaff: false };
    }
    throw new ForbiddenException('Student or staff credential required');
  }

  private requireStudentActor(caller: CallerIdentity): string {
    if (!caller.studentId) {
      throw new ForbiddenException('Sign in with a student account at this station to save learning progress.');
    }
    return caller.studentId;
  }

  private statusWhere(includeDrafts: boolean) {
    return includeDrafts ? undefined : LearningStatus.PUBLISHED;
  }

  private async findCourseOrThrow(courseKey: string, includeDrafts: boolean) {
    const status = this.statusWhere(includeDrafts);
    const course = await this.prisma.learningCourse.findFirst({
      where: { key: courseKey, status, language: { status } },
      include: { language: true },
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  private async findLessonOrThrow(lessonIdOrKey: string, includeDrafts: boolean, courseKey?: string) {
    const status = this.statusWhere(includeDrafts);
    const course = courseKey ? await this.findCourseOrThrow(courseKey, includeDrafts) : null;
    const lesson = await this.prisma.learningLesson.findFirst({
      where: {
        status,
        ...(course ? { courseId: course.id } : {}),
        OR: [{ id: lessonIdOrKey }, { key: lessonIdOrKey }],
      },
      include: {
        course: { select: { status: true, language: { select: { status: true } } } },
        level: { select: { id: true, key: true, code: true, title: true, status: true } },
        module: { select: { id: true, key: true, title: true, status: true } },
      },
    });
    if (
      !lesson ||
      (!includeDrafts &&
        (lesson.level.status !== LearningStatus.PUBLISHED ||
          lesson.course.status !== LearningStatus.PUBLISHED ||
          lesson.course.language.status !== LearningStatus.PUBLISHED))
    ) {
      throw new NotFoundException('Lesson not found');
    }
    return lesson;
  }

  async levelsByCourse(courseKey: string, includeDrafts: boolean) {
    const course = await this.findCourseOrThrow(courseKey, includeDrafts);
    const status = this.statusWhere(includeDrafts);
    const levels = await this.prisma.learningLevel.findMany({
      where: { courseId: course.id, status },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            modules: { where: { status } },
            lessons: { where: { status } },
          },
        },
      },
    });
    return levels.map((l) => ({
      id: l.id,
      key: l.key,
      code: l.code,
      kind: l.kind,
      cefr: l.cefr,
      title: l.title,
      sidebarLabel: l.sidebarLabel,
      tag: l.tag,
      description: l.description,
      iconKey: l.iconKey,
      sortOrder: l.sortOrder,
      course: course.key,
      moduleCount: l._count.modules,
      lessonCount: l._count.lessons,
      metadata: (l.metadata as Record<string, unknown>) ?? {},
    }));
  }

  async moduleLessons(courseKey: string, moduleKey: string, includeDrafts: boolean): Promise<LearningModuleView> {
    const course = await this.findCourseOrThrow(courseKey, includeDrafts);
    const status = this.statusWhere(includeDrafts);
    const mod = await this.prisma.learningModule.findFirst({
      where: {
        key: moduleKey,
        status,
        level: { courseId: course.id, status },
      },
      include: {
        lessons: {
          where: { status },
          orderBy: { sortOrder: 'asc' },
          select: LESSON_SUMMARY_SELECT,
        },
      },
    });
    if (!mod) throw new NotFoundException('Module not found');
    return {
      id: mod.id,
      key: mod.key,
      title: mod.title,
      description: mod.description,
      skill: mod.skill,
      objectives: mod.objectives,
      sortOrder: mod.sortOrder,
      metadata: (mod.metadata as Record<string, unknown>) ?? {},
      modules: [],
      lessons: mod.lessons.map(toLessonSummary),
    };
  }

  async curriculumGuide(courseKey: string, includeDrafts: boolean): Promise<LearningCurriculumGuideView> {
    const course = await this.findCourseOrThrow(courseKey, includeDrafts);
    const status = this.statusWhere(includeDrafts);

    const levels = await this.prisma.learningLevel.findMany({
      where: { courseId: course.id, status },
      orderBy: { sortOrder: 'asc' },
      include: {
        modules: {
          where: { status },
          orderBy: { sortOrder: 'asc' },
          include: {
            lessons: {
              where: { status },
              orderBy: { sortOrder: 'asc' },
              select: LESSON_SUMMARY_SELECT,
            },
          },
        },
        lessons: {
          where: { status, moduleId: null },
          orderBy: { sortOrder: 'asc' },
          select: LESSON_SUMMARY_SELECT,
        },
        _count: {
          select: {
            lessons: { where: { status } },
            assessments: { where: { status } },
          },
        },
      },
    });

    const [assessments, totalVocabulary] = await Promise.all([
      this.prisma.learningAssessment.findMany({
        where: {
          languageId: course.languageId,
          status,
          OR: [{ lesson: { courseId: course.id } }, { level: { courseId: course.id } }],
        },
        orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
        include: {
          level: { select: { key: true } },
          lesson: { select: { key: true } },
        },
      }),
      this.prisma.learningVocabulary.count({
        where: { lesson: { courseId: course.id, status } },
      }),
    ]);

    const levelTrees: Array<LearningLevelTree & { populated: boolean; assessmentCount: number }> = levels.map((lvl) => {
      const modules: LearningModuleView[] = lvl.modules
        .filter((m) => includeDrafts || m.lessons.length > 0)
        .map((m) => ({
          id: m.id,
          key: m.key,
          title: m.title,
          description: m.description,
          skill: m.skill,
          objectives: m.objectives,
          sortOrder: m.sortOrder,
          metadata: (m.metadata as Record<string, unknown>) ?? {},
          modules: [],
          lessons: m.lessons.map(toLessonSummary),
        }));
      const directLessons = lvl.lessons.map(toLessonSummary);
      const lessonCount = lvl._count.lessons;
      return {
        id: lvl.id,
        key: lvl.key,
        code: lvl.code,
        kind: lvl.kind,
        cefr: lvl.cefr,
        title: lvl.title,
        sidebarLabel: lvl.sidebarLabel,
        tag: lvl.tag,
        description: lvl.description,
        iconKey: lvl.iconKey,
        sortOrder: lvl.sortOrder,
        course: course.key,
        moduleCount: modules.length,
        lessonCount,
        metadata: (lvl.metadata as Record<string, unknown>) ?? {},
        modules,
        lessons: directLessons,
        populated: lessonCount > 0,
        assessmentCount: lvl._count.assessments,
      };
    });

    const populatedLevels = levelTrees.filter((l) => l.populated);
    const totalModules = populatedLevels.reduce((acc, l) => acc + l.modules.length, 0);
    const totalLessons = populatedLevels.reduce((acc, l) => acc + l.lessonCount, 0);

    const mappedAssessments: LearningAssessmentView[] = assessments.map((a) => ({
      id: a.id,
      key: a.key,
      title: a.title,
      kind: a.kind,
      description: a.description,
      timeLimitSec: a.timeLimitSec,
      totalMarks: a.totalMarks,
      passPercent: a.passPercent,
      sections: a.sections,
      level: a.level?.key ?? null,
      lessonKey: a.lesson?.key ?? null,
      sortOrder: a.sortOrder,
    }));

    return {
      language: {
        code: course.language.code,
        slug: course.language.slug,
        name: course.language.name,
        nativeName: course.language.nativeName,
      },
      course: {
        key: course.key,
        title: course.title,
        description: course.description,
        isDefault: course.isDefault,
      },
      summary: {
        populatedLevels: populatedLevels.length,
        totalLevels: levelTrees.length,
        totalModules,
        totalLessons,
        totalAssessments: mappedAssessments.length,
        totalVocabulary,
      },
      completionRequirements: [
        'Study lessons in recommended CEFR sequence (Course Introduction → A1 → A2 → B1).',
        'Opening a lesson marks it as In Progress and updates your Resume Learning bookmark.',
        'Complete interactive comprehension, vocabulary tables, translation practice, and MCQ assessments before marking a lesson Complete.',
        'All lesson completion and assessment attempt records persist in PostgreSQL under your student account.',
      ],
      levels: levelTrees,
      assessments: mappedAssessments,
    };
  }

  async searchCourse(courseKey: string, query: LearningSearchQuery, includeDrafts: boolean): Promise<LearningSearchResultView> {
    const course = await this.findCourseOrThrow(courseKey, includeDrafts);
    const status = this.statusWhere(includeDrafts);
    const q = (query.q ?? '').trim();
    const limit = Math.min(query.limit ?? 30, 100);
    if (!q) return { query: '', total: 0, hits: [] };

    const qLower = q.toLowerCase();
    const lessonWhere: Prisma.LearningLessonWhereInput = {
      courseId: course.id,
      status,
      ...(query.level ? { level: { OR: [{ key: query.level }, { code: query.level }], status } } : {}),
      ...(query.skill ? { skill: { equals: query.skill, mode: 'insensitive' } } : {}),
    };

    const lessons = await this.prisma.learningLesson.findMany({
      where: lessonWhere,
      orderBy: [{ level: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
      select: {
        id: true,
        key: true,
        title: true,
        description: true,
        objectives: true,
        cefr: true,
        skill: true,
        level: { select: { key: true, code: true, title: true } },
        module: { select: { title: true } },
      },
    });

    const hits: LearningSearchHitView[] = [];
    for (const l of lessons) {
      const hay = `${l.title} ${l.description ?? ''} ${l.objectives.join(' ')} ${l.cefr ?? ''} ${l.skill ?? ''}`.toLowerCase();
      if (hay.includes(qLower)) {
        hits.push({
          kind: 'lesson',
          lessonId: l.id,
          lessonKey: l.key,
          lessonTitle: l.title,
          levelKey: l.level.key,
          levelCode: l.level.code,
          levelTitle: l.level.title,
          moduleTitle: l.module?.title ?? null,
          cefr: l.cefr,
          skill: l.skill,
          snippet: l.description ?? l.objectives[0] ?? l.title,
        });
      }
      if (hits.length >= limit) break;
    }

    if (hits.length < limit) {
      const vocabRows = await this.prisma.learningVocabulary.findMany({
        where: {
          languageId: course.languageId,
          lesson: lessonWhere,
        },
        take: 3000,
        orderBy: { sortOrder: 'asc' },
        select: {
          term: true,
          translations: true,
          lesson: {
            select: {
              id: true,
              key: true,
              title: true,
              cefr: true,
              skill: true,
              level: { select: { key: true, code: true, title: true } },
              module: { select: { title: true } },
            },
          },
        },
      });
      for (const v of vocabRows) {
        if (!v.lesson) continue;
        const tr = (v.translations as Record<string, unknown> | null) ?? {};
        const en = typeof tr.en === 'string' ? tr.en : '';
        const hi = typeof tr.hi === 'string' ? tr.hi : '';
        if (
          v.term.toLowerCase().includes(qLower) ||
          en.toLowerCase().includes(qLower) ||
          hi.toLowerCase().includes(qLower)
        ) {
          hits.push({
            kind: 'vocabulary',
            lessonId: v.lesson.id,
            lessonKey: v.lesson.key,
            lessonTitle: v.lesson.title,
            levelKey: v.lesson.level.key,
            levelCode: v.lesson.level.code,
            levelTitle: v.lesson.level.title,
            moduleTitle: v.lesson.module?.title ?? null,
            cefr: v.lesson.cefr,
            skill: v.lesson.skill,
            snippet: [v.term, en, hi].filter(Boolean).join(' — '),
          });
          if (hits.length >= limit) break;
        }
      }
    }

    return { query: q, total: hits.length, hits };
  }

  async getCourseProgress(courseKey: string, caller: CallerIdentity, includeDrafts: boolean): Promise<LearningCourseProgressView> {
    const course = await this.findCourseOrThrow(courseKey, includeDrafts);
    const status = this.statusWhere(includeDrafts);

    const [levels, modules, lessons] = await Promise.all([
      this.prisma.learningLevel.findMany({
        where: { courseId: course.id, status },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, key: true, code: true, title: true, cefr: true },
      }),
      this.prisma.learningModule.findMany({
        where: { level: { courseId: course.id, status }, status },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, key: true, title: true, level: { select: { key: true } } },
      }),
      this.prisma.learningLesson.findMany({
        where: { courseId: course.id, status },
        orderBy: [{ level: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
        select: { id: true, key: true, title: true, levelId: true, moduleId: true },
      }),
    ]);

    const levelById = new Map(levels.map((l) => [l.id, l]));
    const moduleById = new Map(modules.map((m) => [m.id, m]));

    if (!caller.studentId) {
      return {
        courseKey: course.key,
        enrolledAt: null,
        completedLessons: 0,
        inProgressLessons: 0,
        totalLessons: lessons.length,
        percentage: 0,
        lastAccessedLesson: null,
        levels: levels.map((lvl) => {
          const total = lessons.filter((l) => l.levelId === lvl.id).length;
          return {
            levelId: lvl.id,
            levelKey: lvl.key,
            levelCode: lvl.code,
            title: lvl.title,
            cefr: lvl.cefr,
            completedLessons: 0,
            inProgressLessons: 0,
            totalLessons: total,
            percentage: 0,
          };
        }),
        modules: modules.map((m) => {
          const total = lessons.filter((l) => l.moduleId === m.id).length;
          return {
            moduleId: m.id,
            moduleKey: m.key,
            title: m.title,
            levelKey: m.level.key,
            completedLessons: 0,
            inProgressLessons: 0,
            totalLessons: total,
            percentage: 0,
          };
        }),
        lessons: {},
      };
    }

    const [enrollment, progressRows, attemptRows] = await Promise.all([
      this.prisma.learningCourseEnrollment.findUnique({
        where: { studentId_courseId: { studentId: caller.studentId, courseId: course.id } },
        include: {
          lastAccessedLesson: {
            select: {
              id: true,
              key: true,
              title: true,
              status: true,
              level: { select: { key: true, code: true } },
              module: { select: { key: true } },
            },
          },
        },
      }),
      this.prisma.learningLessonProgress.findMany({
        where: { studentId: caller.studentId, courseId: course.id },
      }),
      this.prisma.learningAssessmentAttempt.findMany({
        where: { studentId: caller.studentId, courseId: course.id },
        orderBy: { submittedAt: 'desc' },
      }),
    ]);

    const publishedLessonIds = new Set(lessons.map((l) => l.id));
    const latestAttemptByLesson = new Map<string, (typeof attemptRows)[number]>();
    for (const att of attemptRows) {
      if (!publishedLessonIds.has(att.lessonId)) continue;
      if (!latestAttemptByLesson.has(att.lessonId)) {
        latestAttemptByLesson.set(att.lessonId, att);
      }
    }

    const progressMap: Record<string, LearningLessonProgressView> = {};
    const statusByLessonId = new Map<string, LearningProgressStatus>();
    const lessonById = new Map(lessons.map((l) => [l.id, l]));

    for (const row of progressRows) {
      const lesson = lessonById.get(row.lessonId);
      if (!lesson) continue;
      statusByLessonId.set(row.lessonId, row.status);
      const latest = latestAttemptByLesson.get(row.lessonId);
      progressMap[lesson.key] = {
        lessonId: lesson.id,
        lessonKey: lesson.key,
        status: row.status,
        startedAt: row.startedAt.toISOString(),
        lastAccessedAt: row.lastAccessedAt.toISOString(),
        completedAt: row.completedAt?.toISOString() ?? null,
        timeSpentSec: row.timeSpentSec,
        latestAttempt: latest
          ? {
              attemptId: latest.id,
              exerciseId: latest.exerciseId,
              status: latest.status === 'SCORED' ? 'SCORED' : 'SUBMITTED',
              graded: latest.graded,
              answeredCount: latest.answeredCount,
              totalQuestions: latest.totalQuestions,
              correctCount: latest.correctCount,
              scorePercent: latest.scorePercent,
              submittedAt: latest.submittedAt.toISOString(),
            }
          : null,
      };
    }

    let completedLessons = 0;
    let inProgressLessons = 0;
    for (const l of lessons) {
      const st = statusByLessonId.get(l.id);
      if (st === LearningProgressStatus.COMPLETED) completedLessons += 1;
      else if (st === LearningProgressStatus.IN_PROGRESS) inProgressLessons += 1;
    }

    const levelProgress: LearningLevelProgressView[] = levels.map((lvl) => {
      const lvlLessons = lessons.filter((l) => l.levelId === lvl.id);
      const comp = lvlLessons.filter((l) => statusByLessonId.get(l.id) === LearningProgressStatus.COMPLETED).length;
      const inProg = lvlLessons.filter((l) => statusByLessonId.get(l.id) === LearningProgressStatus.IN_PROGRESS).length;
      return {
        levelId: lvl.id,
        levelKey: lvl.key,
        levelCode: lvl.code,
        title: lvl.title,
        cefr: lvl.cefr,
        completedLessons: comp,
        inProgressLessons: inProg,
        totalLessons: lvlLessons.length,
        percentage: lvlLessons.length > 0 ? Math.round((comp / lvlLessons.length) * 100) : 0,
      };
    });

    const moduleProgress: LearningModuleProgressView[] = modules.map((mod) => {
      const modLessons = lessons.filter((l) => l.moduleId === mod.id);
      const comp = modLessons.filter((l) => statusByLessonId.get(l.id) === LearningProgressStatus.COMPLETED).length;
      const inProg = modLessons.filter((l) => statusByLessonId.get(l.id) === LearningProgressStatus.IN_PROGRESS).length;
      return {
        moduleId: mod.id,
        moduleKey: mod.key,
        title: mod.title,
        levelKey: mod.level.key,
        completedLessons: comp,
        inProgressLessons: inProg,
        totalLessons: modLessons.length,
        percentage: modLessons.length > 0 ? Math.round((comp / modLessons.length) * 100) : 0,
      };
    });

    const lastLesson = enrollment?.lastAccessedLesson;
    const lastLevel = lastLesson ? levelById.get(lessonById.get(lastLesson.id)?.levelId ?? '') : undefined;
    const lastModuleKey = lastLesson
      ? (moduleById.get(lessonById.get(lastLesson.id)?.moduleId ?? '')?.key ?? lastLesson.module?.key ?? null)
      : null;

    return {
      courseKey: course.key,
      enrolledAt: enrollment?.enrolledAt.toISOString() ?? null,
      completedLessons,
      inProgressLessons,
      totalLessons: lessons.length,
      percentage: lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0,
      lastAccessedLesson:
        lastLesson && (includeDrafts || lastLesson.status === LearningStatus.PUBLISHED) && enrollment?.lastAccessedAt
          ? {
              lessonId: lastLesson.id,
              lessonKey: lastLesson.key,
              title: lastLesson.title,
              levelKey: lastLevel?.key ?? lastLesson.level.key,
              levelCode: lastLevel?.code ?? lastLesson.level.code,
              moduleKey: lastModuleKey,
              accessedAt: enrollment.lastAccessedAt.toISOString(),
            }
          : null,
      levels: levelProgress,
      modules: moduleProgress,
      lessons: progressMap,
    };
  }

  /** Marks lesson IN_PROGRESS (preserving COMPLETED) and records Resume bookmark; never auto-completes. */
  async recordLessonAccess(
    lessonIdOrKey: string,
    caller: CallerIdentity,
    dto: LearningLessonActivityDto,
  ): Promise<LearningLessonProgressView> {
    const studentId = this.requireStudentActor(caller);
    const lesson = await this.findLessonOrThrow(lessonIdOrKey, caller.isStaff);
    const now = new Date();
    const delta = dto.timeSpentSec ?? 0;

    const saved = await this.prisma.$transaction(async (tx) => {
      await tx.learningCourseEnrollment.upsert({
        where: { studentId_courseId: { studentId, courseId: lesson.courseId } },
        create: {
          studentId,
          courseId: lesson.courseId,
          lastAccessedLessonId: lesson.id,
          lastAccessedAt: now,
        },
        update: {
          lastAccessedLessonId: lesson.id,
          lastAccessedAt: now,
        },
      });

      const existing = await tx.learningLessonProgress.findUnique({
        where: { studentId_lessonId: { studentId, lessonId: lesson.id } },
      });

      return tx.learningLessonProgress.upsert({
        where: { studentId_lessonId: { studentId, lessonId: lesson.id } },
        create: {
          studentId,
          courseId: lesson.courseId,
          lessonId: lesson.id,
          status: LearningProgressStatus.IN_PROGRESS,
          startedAt: now,
          lastAccessedAt: now,
          timeSpentSec: delta,
        },
        update: {
          status: existing?.status === LearningProgressStatus.COMPLETED ? LearningProgressStatus.COMPLETED : LearningProgressStatus.IN_PROGRESS,
          lastAccessedAt: now,
          timeSpentSec: (existing?.timeSpentSec ?? 0) + delta,
        },
      });
    });

    return {
      lessonId: lesson.id,
      lessonKey: lesson.key,
      status: saved.status,
      startedAt: saved.startedAt.toISOString(),
      lastAccessedAt: saved.lastAccessedAt.toISOString(),
      completedAt: saved.completedAt?.toISOString() ?? null,
      timeSpentSec: saved.timeSpentSec,
      latestAttempt: null,
    };
  }

  async completeLesson(
    lessonIdOrKey: string,
    caller: CallerIdentity,
    dto: LearningLessonActivityDto,
  ): Promise<LearningLessonProgressView> {
    const studentId = this.requireStudentActor(caller);
    const lesson = await this.findLessonOrThrow(lessonIdOrKey, caller.isStaff);
    const now = new Date();
    const delta = dto.timeSpentSec ?? 0;

    const saved = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.learningLessonProgress.findUnique({
        where: { studentId_lessonId: { studentId, lessonId: lesson.id } },
      });

      const row = await tx.learningLessonProgress.upsert({
        where: { studentId_lessonId: { studentId, lessonId: lesson.id } },
        create: {
          studentId,
          courseId: lesson.courseId,
          lessonId: lesson.id,
          status: LearningProgressStatus.COMPLETED,
          startedAt: now,
          lastAccessedAt: now,
          completedAt: now,
          timeSpentSec: delta,
        },
        update: {
          status: LearningProgressStatus.COMPLETED,
          lastAccessedAt: now,
          completedAt: existing?.completedAt ?? now,
          timeSpentSec: (existing?.timeSpentSec ?? 0) + delta,
        },
      });

      const [totalPublished, completedPublished] = await Promise.all([
        tx.learningLesson.count({ where: { courseId: lesson.courseId, status: LearningStatus.PUBLISHED } }),
        tx.learningLessonProgress.count({
          where: {
            studentId,
            courseId: lesson.courseId,
            status: LearningProgressStatus.COMPLETED,
            lesson: { status: LearningStatus.PUBLISHED },
          },
        }),
      ]);

      await tx.learningCourseEnrollment.upsert({
        where: { studentId_courseId: { studentId, courseId: lesson.courseId } },
        create: {
          studentId,
          courseId: lesson.courseId,
          lastAccessedLessonId: lesson.id,
          lastAccessedAt: now,
          completedAt: totalPublished > 0 && completedPublished >= totalPublished ? now : null,
        },
        update: {
          lastAccessedLessonId: lesson.id,
          lastAccessedAt: now,
          completedAt: totalPublished > 0 && completedPublished >= totalPublished ? now : undefined,
        },
      });

      return row;
    });

    return {
      lessonId: lesson.id,
      lessonKey: lesson.key,
      status: saved.status,
      startedAt: saved.startedAt.toISOString(),
      lastAccessedAt: saved.lastAccessedAt.toISOString(),
      completedAt: saved.completedAt?.toISOString() ?? null,
      timeSpentSec: saved.timeSpentSec,
      latestAttempt: null,
    };
  }

  async getLessonAttempts(lessonIdOrKey: string, caller: CallerIdentity): Promise<LearningAttemptView[]> {
    const lesson = await this.findLessonOrThrow(lessonIdOrKey, caller.isStaff);
    if (!caller.studentId) return [];

    const rows = await this.prisma.learningAssessmentAttempt.findMany({
      where: { studentId: caller.studentId, lessonId: lesson.id },
      orderBy: { submittedAt: 'desc' },
      take: 20,
      include: {
        exercise: { select: { id: true, key: true } },
      },
    });

    return rows.map((r) => ({
      attemptId: r.id,
      exerciseId: r.exerciseId,
      exerciseKey: r.exercise.key,
      lessonId: lesson.id,
      lessonKey: lesson.key,
      status: r.status === 'SCORED' ? 'SCORED' : 'SUBMITTED',
      graded: r.graded,
      answeredCount: r.answeredCount,
      totalQuestions: r.totalQuestions,
      correctCount: r.correctCount,
      scorePercent: r.scorePercent,
      durationSec: r.durationSec,
      submittedAt: r.submittedAt.toISOString(),
      results: Array.isArray(r.results) ? (r.results as unknown as LearningQuestionSubmissionResultView[]) : [],
    }));
  }

  private async gradeAndPersistExercise(
    exerciseId: string,
    assessmentId: string | null,
    caller: CallerIdentity,
    dto: LearningExerciseSubmitDto,
  ): Promise<LearningAttemptView> {
    const studentId = this.requireStudentActor(caller);
    const statusFilter = this.statusWhere(caller.isStaff);

    const exercise = await this.prisma.learningExercise.findFirst({
      where: { id: exerciseId, status: statusFilter },
      include: {
        lesson: {
          select: {
            id: true,
            key: true,
            courseId: true,
            status: true,
            level: { select: { status: true } },
          },
        },
        questions: { orderBy: { sortOrder: 'asc' } },
      },
    });
    if (
      !exercise ||
      (!caller.isStaff &&
        (exercise.lesson.status !== LearningStatus.PUBLISHED || exercise.lesson.level.status !== LearningStatus.PUBLISHED))
    ) {
      throw new NotFoundException('Exercise not found');
    }
    if (exercise.questions.length === 0) {
      throw new BadRequestException('Exercise has no questions to submit');
    }

    const now = new Date();
    let answeredCount = 0;
    let keyedCount = 0;
    let correctCount = 0;

    const results: LearningQuestionSubmissionResultView[] = exercise.questions.map((q) => {
      const options = Array.isArray(q.options) ? q.options.map(String) : [];
      const rawInput = dto.answers[q.key];
      const given = resolveGivenDisplay(rawInput, options);
      if (given !== null) answeredCount += 1;

      const evalRes = evaluateStoredAnswer(given, rawInput, q.answer, options);
      if (evalRes.graded) {
        keyedCount += 1;
        if (evalRes.correct) correctCount += 1;
      }

      return {
        questionKey: q.key,
        prompt: q.prompt,
        given,
        correct: evalRes.correct,
        correctAnswer: evalRes.graded ? q.answer : null,
        explanation: q.explanation ?? null,
      };
    });

    const graded = keyedCount > 0;
    const scorePercent = graded ? Math.round((correctCount / keyedCount) * 100) : null;
    const status: 'SCORED' | 'SUBMITTED' = graded ? 'SCORED' : 'SUBMITTED';

    const saved = await this.prisma.$transaction(async (tx) => {
      const attempt = await tx.learningAssessmentAttempt.create({
        data: {
          studentId,
          courseId: exercise.lesson.courseId,
          lessonId: exercise.lesson.id,
          exerciseId: exercise.id,
          assessmentId,
          status,
          answers: dto.answers as Prisma.InputJsonValue,
          results: results as unknown as Prisma.InputJsonValue,
          totalQuestions: exercise.questions.length,
          answeredCount,
          correctCount: graded ? correctCount : null,
          scorePercent,
          graded,
          durationSec: dto.durationSec ?? null,
          startedAt: now,
          submittedAt: now,
        },
      });

      const existingProg = await tx.learningLessonProgress.findUnique({
        where: { studentId_lessonId: { studentId, lessonId: exercise.lesson.id } },
      });
      await tx.learningLessonProgress.upsert({
        where: { studentId_lessonId: { studentId, lessonId: exercise.lesson.id } },
        create: {
          studentId,
          courseId: exercise.lesson.courseId,
          lessonId: exercise.lesson.id,
          status: LearningProgressStatus.IN_PROGRESS,
          startedAt: now,
          lastAccessedAt: now,
          timeSpentSec: dto.durationSec ?? 0,
        },
        update: {
          status:
            existingProg?.status === LearningProgressStatus.COMPLETED
              ? LearningProgressStatus.COMPLETED
              : LearningProgressStatus.IN_PROGRESS,
          lastAccessedAt: now,
          timeSpentSec: (existingProg?.timeSpentSec ?? 0) + (dto.durationSec ?? 0),
        },
      });

      await tx.learningCourseEnrollment.upsert({
        where: { studentId_courseId: { studentId, courseId: exercise.lesson.courseId } },
        create: {
          studentId,
          courseId: exercise.lesson.courseId,
          lastAccessedLessonId: exercise.lesson.id,
          lastAccessedAt: now,
        },
        update: {
          lastAccessedLessonId: exercise.lesson.id,
          lastAccessedAt: now,
        },
      });

      return attempt;
    });

    return {
      attemptId: saved.id,
      exerciseId: exercise.id,
      exerciseKey: exercise.key,
      lessonId: exercise.lesson.id,
      lessonKey: exercise.lesson.key,
      status,
      graded,
      answeredCount,
      totalQuestions: exercise.questions.length,
      correctCount: graded ? correctCount : null,
      scorePercent,
      durationSec: saved.durationSec,
      submittedAt: saved.submittedAt.toISOString(),
      results,
    };
  }

  async submitExercise(exerciseId: string, caller: CallerIdentity, dto: LearningExerciseSubmitDto): Promise<LearningAttemptView> {
    return this.gradeAndPersistExercise(exerciseId, null, caller, dto);
  }

  async submitExerciseByLessonKey(
    lessonIdOrKey: string,
    exerciseKey: string,
    caller: CallerIdentity,
    dto: LearningExerciseSubmitDto,
  ): Promise<LearningAttemptView> {
    const lesson = await this.findLessonOrThrow(lessonIdOrKey, caller.isStaff);
    const exercise = await this.prisma.learningExercise.findFirst({
      where: {
        lessonId: lesson.id,
        key: exerciseKey,
        status: this.statusWhere(caller.isStaff),
      },
      select: { id: true },
    });
    if (!exercise) throw new NotFoundException('Exercise not found');

    const linkedAssessment = await this.prisma.learningAssessment.findFirst({
      where: { lessonId: lesson.id, status: this.statusWhere(caller.isStaff) },
      select: { id: true },
    });
    return this.gradeAndPersistExercise(exercise.id, linkedAssessment?.id ?? null, caller, dto);
  }

  async submitAssessment(assessmentIdOrKey: string, caller: CallerIdentity, dto: LearningExerciseSubmitDto): Promise<LearningAttemptView> {
    const statusFilter = this.statusWhere(caller.isStaff);
    const assessment = await this.prisma.learningAssessment.findFirst({
      where: {
        status: statusFilter,
        OR: [{ id: assessmentIdOrKey }, { key: assessmentIdOrKey }],
      },
      select: { id: true, lessonId: true, sections: true },
    });
    if (!assessment || !assessment.lessonId) throw new NotFoundException('Assessment not found');

    const sections = Array.isArray(assessment.sections) ? (assessment.sections as Array<Record<string, unknown>>) : [];
    const firstKeys = Array.isArray(sections[0]?.exerciseKeys) ? (sections[0]!.exerciseKeys as unknown[]) : [];
    const targetExKey = typeof firstKeys[0] === 'string' ? firstKeys[0] : undefined;

    const exercise = await this.prisma.learningExercise.findFirst({
      where: {
        lessonId: assessment.lessonId,
        status: statusFilter,
        ...(targetExKey ? { key: targetExKey } : { isAssessment: true }),
      },
      orderBy: { sortOrder: 'asc' },
      select: { id: true },
    });
    if (!exercise) throw new NotFoundException('Assessment exercise not found');

    return this.gradeAndPersistExercise(exercise.id, assessment.id, caller, dto);
  }

  /** Resolves an authenticated private learning asset with published-lesson check (unless staff). */
  async getAuthorizedAsset(
    mediaId: string,
    caller: CallerIdentity,
  ): Promise<{ absolutePath: string; mimeType: string; filename: string }> {
    const media = await this.prisma.learningMedia.findUnique({
      where: { id: mediaId },
      include: {
        usages: {
          select: {
            lesson: {
              select: {
                status: true,
                level: { select: { status: true } },
              },
            },
          },
        },
      },
    });
    if (!media || media.status !== 'AVAILABLE') {
      throw new NotFoundException('Learning asset not found');
    }
    if (!caller.isStaff) {
      const hasPublishedUsage = media.usages.some(
        (u) => u.lesson.status === LearningStatus.PUBLISHED && u.lesson.level.status === LearningStatus.PUBLISHED,
      );
      if (!hasPublishedUsage) {
        throw new NotFoundException('Learning asset not found');
      }
    }

    let rootDir: string;
    if (media.storage === 'LEARNING_PRIVATE') {
      rootDir = this.resolveLearningStorageRoot();
    } else if (media.storage === 'LAB_DATA') {
      rootDir = this.storage.root;
    } else {
      throw new NotFoundException('Asset does not use server file storage');
    }

    const absolutePath = this.resolveSafePath(rootDir, media.storageKey);
    if (!existsSync(absolutePath)) {
      throw new NotFoundException('Asset file missing from storage');
    }

    const filename = path.posix.basename(media.storageKey.replace(/\\/g, '/')) || 'learning-resource';
    return {
      absolutePath,
      mimeType: media.mimeType ?? 'application/octet-stream',
      filename,
    };
  }
}
