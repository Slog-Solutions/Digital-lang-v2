import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import path from 'node:path';
import type {
  LearningAssessmentDetailView,
  LearningAssessmentView,
  LearningAssessmentsQuery,
  LearningBlockView,
  LearningCourseSummary,
  LearningExerciseView,
  LearningLanguageView,
  LearningLessonSummary,
  LearningLessonView,
  LearningLevelTree,
  LearningLevelView,
  LearningMediaView,
  LearningModuleView,
  LearningPage,
  LearningSyllabusView,
  LearningVocabularyItemView,
  LearningVocabularyQuery,
} from '@lab/shared';
import type { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';

/** Where-clause fragment for a status: learners see PUBLISHED only; staff
 * previewing drafts see everything that is not ARCHIVED. */
type StatusFilter = 'PUBLISHED' | { not: 'ARCHIVED' };
const visible = (drafts: boolean): StatusFilter => (drafts ? { not: 'ARCHIVED' } : 'PUBLISHED');

type Json = Prisma.JsonValue;
const asObject = (v: Json | null | undefined): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

const LESSON_SUMMARY = {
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
  moduleId: true,
  levelId: true,
  updatedAt: true,
} satisfies Prisma.LearningLessonSelect;
type LessonSummaryRow = Prisma.LearningLessonGetPayload<{ select: typeof LESSON_SUMMARY }>;

const MODULE_FIELDS = {
  id: true,
  key: true,
  title: true,
  description: true,
  skill: true,
  objectives: true,
  sortOrder: true,
  metadata: true,
  parentId: true,
  levelId: true,
  updatedAt: true,
} satisfies Prisma.LearningModuleSelect;
type ModuleRow = Prisma.LearningModuleGetPayload<{ select: typeof MODULE_FIELDS }>;

type MediaRow = Prisma.LearningMediaGetPayload<object>;

/**
 * Read-only access to the database-driven learning content (/api/learning).
 * Every query filters on status, so a learner only ever sees PUBLISHED
 * content whose language, course, level (and folder) are published too.
 */
@Injectable()
export class LearningContentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  // ------------------------------------------------------------ languages

  async languages(drafts: boolean): Promise<LearningLanguageView[]> {
    const status = visible(drafts);
    const rows = await this.prisma.learningLanguage.findMany({
      where: { status },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { courses: { where: { status }, orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }] } },
    });
    return rows.map((l) => ({
      code: l.code,
      slug: l.slug,
      name: l.name,
      nativeName: l.nativeName,
      flagCode: l.flagCode,
      description: l.description,
      courses: l.courses.map(courseSummary),
      metadata: asObject(l.metadata),
    }));
  }

  async levels(languageCode: string, courseKey: string | undefined, drafts: boolean): Promise<LearningLevelView[]> {
    const { course } = await this.resolveCourse(languageCode, courseKey, drafts);
    const status = visible(drafts);
    const rows = await this.prisma.learningLevel.findMany({
      where: { courseId: course.id, status },
      orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
      include: { _count: { select: { modules: { where: { status } }, lessons: { where: { status } } } } },
    });
    return rows.map((l) => levelView(l, course.key, l._count.modules, l._count.lessons));
  }

  /** One level: its folders (nested, with their lessons) and the lessons that sit directly under it. */
  async levelModules(languageCode: string, levelCode: string, courseKey: string | undefined, drafts: boolean): Promise<LearningLevelTree> {
    const { course } = await this.resolveCourse(languageCode, courseKey, drafts);
    const level = await this.resolveLevel(course.id, levelCode, drafts);
    const status = visible(drafts);
    const [modules, lessons] = await Promise.all([
      this.prisma.learningModule.findMany({ where: { levelId: level.id, status }, select: MODULE_FIELDS, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
      this.prisma.learningLesson.findMany({ where: { levelId: level.id, status }, select: LESSON_SUMMARY, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
    ]);
    const tree = buildTree(modules, lessons);
    return { ...levelView(level, course.key, tree.moduleCount, tree.lessonCount), modules: tree.modules, lessons: tree.lessons };
  }

  /** The whole navigation tree of a course in one response (what a sidebar needs). */
  async syllabus(languageCode: string, courseKey: string | undefined, drafts: boolean): Promise<LearningSyllabusView> {
    const { language, course } = await this.resolveCourse(languageCode, courseKey, drafts);
    const status = visible(drafts);
    const [levels, modules, lessons] = await Promise.all([
      this.prisma.learningLevel.findMany({ where: { courseId: course.id, status }, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
      this.prisma.learningModule.findMany({ where: { status, level: { courseId: course.id, status } }, select: MODULE_FIELDS, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
      this.prisma.learningLesson.findMany({ where: { courseId: course.id, status, level: { status } }, select: LESSON_SUMMARY, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
    ]);
    let latest = course.updatedAt.getTime();
    for (const r of [...levels, ...modules, ...lessons]) latest = Math.max(latest, r.updatedAt.getTime());
    const trees: LearningLevelTree[] = levels.map((level) => {
      const tree = buildTree(
        modules.filter((m) => m.levelId === level.id),
        lessons.filter((l) => l.levelId === level.id),
      );
      return {
        ...levelView(level, course.key, tree.moduleCount, tree.lessonCount),
        modules: tree.modules,
        lessons: tree.lessons,
      };
    });
    return {
      language: { code: language.code, slug: language.slug, name: language.name },
      course: courseSummary(course),
      levels: trees,
      version: new Date(latest).toISOString(),
    };
  }

  async moduleLessons(moduleId: string, drafts: boolean): Promise<LearningLessonSummary[]> {
    const status = visible(drafts);
    const mod = await this.prisma.learningModule.findFirst({
      where: { id: moduleId, status, level: { status, course: { status, language: { status } } } },
      select: { id: true },
    });
    if (!mod) throw new NotFoundException('Module not found');
    const rows = await this.prisma.learningLesson.findMany({ where: { moduleId: mod.id, status }, select: LESSON_SUMMARY, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] });
    return rows.map(lessonSummary);
  }

  // -------------------------------------------------------------- lessons

  private lessonWhere(drafts: boolean): Prisma.LearningLessonWhereInput {
    const status = visible(drafts);
    return {
      status,
      level: { status, course: { status, language: { status } } },
      OR: [{ moduleId: null }, { module: { status } }],
    };
  }

  async lesson(lessonId: string, drafts: boolean, staff = false): Promise<LearningLessonView> {
    return this.lessonView({ id: lessonId }, drafts, staff);
  }

  async lessonByKey(courseKey: string, lessonKey: string, drafts: boolean, staff = false): Promise<LearningLessonView> {
    return this.lessonView({ key: lessonKey, course: { key: courseKey } }, drafts, staff);
  }

  private async lessonView(where: Prisma.LearningLessonWhereInput, drafts: boolean, staff: boolean): Promise<LearningLessonView> {
    const lesson = await this.prisma.learningLesson.findFirst({
      where: { AND: [where, this.lessonWhere(drafts)] },
      select: {
        ...LESSON_SUMMARY,
        language: { select: { code: true } },
        course: { select: { key: true } },
        level: { select: { key: true, code: true, title: true } },
        module: { select: { key: true, title: true } },
        contentLesson: { select: { id: true, key: true } },
      },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    const contentId = lesson.contentLesson?.id ?? lesson.id;
    // a test whose answers stay on the server until submission: learners get no raw content
    const withheld = !staff && answersHidden(lesson.metadata);
    const [blocks, links, exercises] = await Promise.all([
      this.prisma.learningLessonBlock.findMany({
        where: { lessonId: contentId },
        orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
        select: { key: true, blockType: true, title: true, data: true, sortOrder: true },
      }),
      this.prisma.learningLessonMedia.findMany({ where: { lessonId: contentId }, include: { media: true }, orderBy: [{ blockKey: 'asc' }, { path: 'asc' }] }),
      this.prisma.learningExercise.findMany({
        where: { lessonId: contentId, status: visible(drafts) },
        orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
        select: { id: true, key: true, title: true, kind: true, isAssessment: true, _count: { select: { questions: true } } },
      }),
    ]);
    return {
      ...lessonSummary(lesson),
      language: lesson.language.code,
      course: lesson.course.key,
      level: lesson.level,
      module: lesson.module,
      contentLessonKey: lesson.contentLesson?.key ?? null,
      blocks: withheld ? [] : blocks.map((b): LearningBlockView => ({ key: b.key, blockType: b.blockType, title: b.title, data: b.data, sortOrder: b.sortOrder })),
      media: (withheld ? [] : links).map((l) => ({ ...this.mediaView(l.media), blockKey: l.blockKey, path: l.path, role: l.role })),
      exercises: exercises.map((e) => ({ id: e.id, key: e.key, title: e.title, kind: e.kind, isAssessment: e.isAssessment, questionCount: e._count.questions })),
    };
  }

  async lessonExercises(lessonId: string, drafts: boolean, staff = false): Promise<LearningExerciseView[]> {
    const lesson = await this.prisma.learningLesson.findFirst({
      where: { AND: [{ id: lessonId }, this.lessonWhere(drafts)] },
      select: { id: true, contentLessonId: true, metadata: true },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return this.exercisesOf(lesson.contentLessonId ?? lesson.id, drafts, !staff && answersHidden(lesson.metadata));
  }

  private async exercisesOf(lessonId: string, drafts: boolean, hideAnswers = false): Promise<LearningExerciseView[]> {
    const rows = await this.prisma.learningExercise.findMany({
      where: { lessonId, status: visible(drafts) },
      orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
      include: { questions: { orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }], include: { media: true } } },
    });
    return rows.map((e) => ({
      id: e.id,
      key: e.key,
      title: e.title,
      instructions: e.instructions,
      kind: e.kind,
      isAssessment: e.isAssessment,
      scoring: asObject(e.scoring),
      sortOrder: e.sortOrder,
      questions: e.questions.map((q) => ({
        key: q.key,
        kind: q.kind,
        prompt: q.prompt,
        options: q.options,
        answer: hideAnswers ? null : q.answer,
        explanation: hideAnswers ? null : q.explanation,
        translations: asObject(q.translations),
        tag: q.tag,
        sortOrder: q.sortOrder,
        media: q.media ? this.mediaView(q.media) : null,
      })),
    }));
  }

  // ----------------------------------------------------------- vocabulary

  async vocabulary(q: LearningVocabularyQuery, drafts: boolean): Promise<LearningPage<LearningVocabularyItemView>> {
    const language = await this.resolveLanguage(q.language, drafts);
    const where: Prisma.LearningVocabularyWhereInput = {
      languageId: language.id,
      OR: [{ lessonId: null }, { lesson: this.lessonWhere(drafts) }],
    };
    const and: Prisma.LearningVocabularyWhereInput[] = [];
    if (q.level || q.lesson || q.course) {
      const { course } = await this.resolveCourse(q.language, q.course, drafts);
      if (q.level) and.push({ levelId: (await this.resolveLevel(course.id, q.level, drafts)).id });
      if (q.lesson) and.push({ lesson: { courseId: course.id, key: q.lesson } });
      else and.push({ lesson: { courseId: course.id } });
    }
    if (q.q) and.push({ termNormalized: { contains: q.q.toLowerCase() } });
    if (and.length) where.AND = and;
    const [total, rows] = await Promise.all([
      this.prisma.learningVocabulary.count({ where }),
      this.prisma.learningVocabulary.findMany({
        where,
        skip: q.offset,
        take: q.limit,
        orderBy: [{ level: { sortOrder: 'asc' } }, { lesson: { sortOrder: 'asc' } }, { sortOrder: 'asc' }, { id: 'asc' }],
        include: { level: { select: { code: true } }, lesson: { select: { key: true } }, audioMedia: true, imageMedia: true },
      }),
    ]);
    return {
      items: rows.map((v) => ({
        id: v.id,
        term: v.term,
        translations: asObject(v.translations),
        partOfSpeech: v.partOfSpeech,
        gender: v.gender,
        plural: v.plural,
        ipa: v.ipa,
        example: v.example,
        exampleTranslations: asObject(v.exampleTranslations),
        level: v.level?.code ?? null,
        lessonKey: v.lesson?.key ?? null,
        audio: v.audioMedia ? this.mediaView(v.audioMedia) : null,
        image: v.imageMedia ? this.mediaView(v.imageMedia) : null,
        tags: v.tags,
      })),
      total,
      limit: q.limit,
      offset: q.offset,
    };
  }

  // ---------------------------------------------------------- assessments

  async assessments(q: LearningAssessmentsQuery, drafts: boolean): Promise<LearningPage<LearningAssessmentView>> {
    const status = visible(drafts);
    const where: Prisma.LearningAssessmentWhereInput = {
      status,
      language: { status },
      OR: [{ lessonId: null }, { lesson: this.lessonWhere(drafts) }],
    };
    const and: Prisma.LearningAssessmentWhereInput[] = [];
    if (q.language) and.push({ languageId: (await this.resolveLanguage(q.language, drafts)).id });
    if (q.level || q.course) {
      if (!q.language) throw new BadRequestException('language is required to filter by course or level');
      const { course } = await this.resolveCourse(q.language, q.course, drafts);
      if (q.level) and.push({ levelId: (await this.resolveLevel(course.id, q.level, drafts)).id });
      else and.push({ level: { courseId: course.id } });
    }
    if (q.kind) and.push({ kind: q.kind });
    if (and.length) where.AND = and;
    const [total, rows] = await Promise.all([
      this.prisma.learningAssessment.count({ where }),
      this.prisma.learningAssessment.findMany({
        where,
        skip: q.offset,
        take: q.limit,
        orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
        include: { level: { select: { code: true } }, lesson: { select: { key: true } } },
      }),
    ]);
    return { items: rows.map(assessmentView), total, limit: q.limit, offset: q.offset };
  }

  async assessment(assessmentId: string, drafts: boolean, staff = false): Promise<LearningAssessmentDetailView> {
    const status = visible(drafts);
    const row = await this.prisma.learningAssessment.findFirst({
      where: { id: assessmentId, status, language: { status }, OR: [{ lessonId: null }, { lesson: this.lessonWhere(drafts) }] },
      include: { level: { select: { code: true } }, lesson: { select: { id: true, key: true, contentLessonId: true, metadata: true } } },
    });
    if (!row) throw new NotFoundException('Assessment not found');
    const exercises = row.lesson ? await this.exercisesOf(row.lesson.contentLessonId ?? row.lesson.id, drafts, !staff && answersHidden(row.lesson.metadata)) : [];
    return { ...assessmentView(row), exercises };
  }

  // ---------------------------------------------------------------- media

  /** A LAB_DATA file used by a published lesson; null when there is none. */
  async labDataMedia(mediaId: string): Promise<{ absolutePath: string; mimeType: string } | null> {
    const media = await this.prisma.learningMedia.findFirst({
      where: { id: mediaId, storage: 'LAB_DATA', status: 'AVAILABLE', usages: { some: { lesson: this.lessonWhere(false) } } },
    });
    if (!media) return null;
    const rel = path.posix.normalize(media.storageKey.replace(/\\/g, '/')).replace(/^\/+/, '');
    if (rel.startsWith('..')) throw new BadRequestException('Invalid media location');
    const absolutePath = this.storage.resolve(rel);
    if (!path.resolve(absolutePath).startsWith(path.resolve(this.storage.root) + path.sep)) throw new BadRequestException('Invalid media location');
    return { absolutePath, mimeType: media.mimeType ?? 'application/octet-stream' };
  }

  mediaView(m: MediaRow): LearningMediaView {
    return {
      id: m.id,
      kind: m.kind,
      storage: m.storage,
      status: m.status,
      url:
        m.storage === 'LEARNING_PRIVATE'
          ? `/api/learning/assets/${m.id}`
          : m.storage === 'LAB_DATA'
            ? `/api/learning/media/${m.id}/file`
            : m.storageKey,
      mimeType: m.mimeType,
      title: m.title,
      altText: m.altText,
      transcript: m.transcript,
    };
  }

  // ------------------------------------------------------------ resolving

  private async resolveLanguage(codeOrSlug: string, drafts: boolean) {
    const key = codeOrSlug.trim().toLowerCase();
    const language = await this.prisma.learningLanguage.findFirst({ where: { status: visible(drafts), OR: [{ code: key }, { slug: key }] } });
    if (!language) throw new NotFoundException(`Unknown language "${codeOrSlug}"`);
    return language;
  }

  private async resolveCourse(languageCode: string, courseKey: string | undefined, drafts: boolean) {
    const language = await this.resolveLanguage(languageCode, drafts);
    const status = visible(drafts);
    const course = courseKey
      ? await this.prisma.learningCourse.findFirst({ where: { languageId: language.id, key: courseKey.trim().toLowerCase(), status } })
      : await this.prisma.learningCourse.findFirst({ where: { languageId: language.id, status }, orderBy: [{ isDefault: 'desc' }, { sortOrder: 'asc' }] });
    if (!course) throw new NotFoundException(courseKey ? `Unknown course "${courseKey}" for ${language.name}` : `${language.name} has no course yet`);
    return { language, course };
  }

  private async resolveLevel(courseId: string, levelCode: string, drafts: boolean) {
    const raw = levelCode.trim();
    const code = raw.toLowerCase().replace(/[\s_]+/g, '-');
    const level = await this.prisma.learningLevel.findFirst({
      where: { courseId, status: visible(drafts), OR: [{ code }, { key: raw }, { cefr: raw.toUpperCase().replace(/[\s-]+/g, '_') }] },
      orderBy: { sortOrder: 'asc' },
    });
    if (!level) throw new NotFoundException(`Unknown level "${levelCode}"`);
    return level;
  }
}

// ------------------------------------------------------------------ mapping

/** A lesson whose answer key stays on the server (an English Course test). */
function answersHidden(metadata: Json | null | undefined): boolean {
  return asObject(metadata).answersHidden === true;
}

function courseSummary(c: { key: string; title: string; description: string | null; isDefault: boolean }): LearningCourseSummary {
  return { key: c.key, title: c.title, description: c.description, isDefault: c.isDefault };
}

function levelView(
  l: Prisma.LearningLevelGetPayload<object>,
  course: string,
  moduleCount: number,
  lessonCount: number,
): LearningLevelView {
  return {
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
    course,
    moduleCount,
    lessonCount,
    metadata: asObject(l.metadata),
  };
}

function lessonSummary(l: LessonSummaryRow): LearningLessonSummary {
  return {
    id: l.id,
    key: l.key,
    name: l.name,
    title: l.title,
    nodeType: l.nodeType,
    renderer: l.renderer,
    action: l.action && typeof l.action === 'object' && !Array.isArray(l.action) ? (l.action as Record<string, unknown>) : null,
    cefr: l.cefr,
    skill: l.skill,
    description: l.description,
    objectives: l.objectives,
    sortOrder: l.sortOrder,
    version: l.version,
    metadata: asObject(l.metadata),
  };
}

function assessmentView(
  a: Prisma.LearningAssessmentGetPayload<{ include: { level: { select: { code: true } }; lesson: { select: { key: true } } } }>,
): LearningAssessmentView {
  return {
    id: a.id,
    key: a.key,
    title: a.title,
    kind: a.kind,
    description: a.description,
    timeLimitSec: a.timeLimitSec,
    totalMarks: a.totalMarks,
    passPercent: a.passPercent,
    sections: a.sections,
    level: a.level?.code ?? null,
    lessonKey: a.lesson?.key ?? null,
    sortOrder: a.sortOrder,
  };
}

/**
 * Folders and lessons of one level as a tree. Folders whose parent is not
 * visible are dropped together with their lessons, so a hidden folder never
 * leaks its content.
 */
export function buildTree(modules: ModuleRow[], lessons: LessonSummaryRow[]): { modules: LearningModuleView[]; lessons: LearningLessonSummary[]; moduleCount: number; lessonCount: number } {
  const byParent = new Map<string | null, ModuleRow[]>();
  for (const m of modules) byParent.set(m.parentId, [...(byParent.get(m.parentId) ?? []), m]);
  const lessonsByModule = new Map<string | null, LessonSummaryRow[]>();
  for (const l of lessons) lessonsByModule.set(l.moduleId, [...(lessonsByModule.get(l.moduleId) ?? []), l]);
  let moduleCount = 0;
  let lessonCount = 0;
  const build = (parentId: string | null): LearningModuleView[] =>
    (byParent.get(parentId) ?? []).map((m) => {
      moduleCount += 1;
      const own = (lessonsByModule.get(m.id) ?? []).map(lessonSummary);
      lessonCount += own.length;
      return {
        id: m.id,
        key: m.key,
        title: m.title,
        description: m.description,
        skill: m.skill,
        objectives: m.objectives,
        sortOrder: m.sortOrder,
        metadata: asObject(m.metadata),
        modules: build(m.id),
        lessons: own,
      };
    });
  const tree = build(null);
  const top = (lessonsByModule.get(null) ?? []).map(lessonSummary);
  lessonCount += top.length;
  return { modules: tree, lessons: top, moduleCount, lessonCount };
}
