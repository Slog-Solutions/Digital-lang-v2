import { z } from 'zod';

/**
 * Database-driven learning content, served read-only under /api/learning.
 *
 * One shape for every language: Language -> Course -> Level -> Module
 * (modules can nest) -> Lesson. A lesson's content travels as `blocks`
 * (each exactly as authored, keyed by its original constant name) plus
 * normalised exercises/questions/vocabulary/media rows.
 *
 * Only PUBLISHED content is returned to learners; a teacher or admin may
 * pass `includeDrafts=true` to preview DRAFT content.
 */

export type LearningMediaStorageName = 'WEB_PUBLIC' | 'LAB_DATA' | 'LEARNING_PRIVATE' | 'EXTERNAL';
export type LearningMediaStatusName = 'AVAILABLE' | 'MISSING' | 'UNVERIFIED';
export type LearningProgressStatusName = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface LearningCourseSummary {
  key: string;
  title: string;
  description: string | null;
  isDefault: boolean;
}

export interface LearningLanguageView {
  code: string;
  slug: string;
  name: string;
  nativeName: string | null;
  flagCode: string | null;
  description: string | null;
  courses: LearningCourseSummary[];
  metadata: Record<string, unknown>;
}

export interface LearningLevelView {
  id: string;
  /** Legacy space id, e.g. 03_level_a2_elementary */
  key: string;
  /** URL code, e.g. a2 */
  code: string;
  kind: string;
  cefr: string | null;
  title: string;
  sidebarLabel: string | null;
  tag: string | null;
  description: string | null;
  iconKey: string | null;
  sortOrder: number;
  course: string;
  moduleCount: number;
  lessonCount: number;
  metadata: Record<string, unknown>;
}

export interface LearningLessonSummary {
  id: string;
  /** Legacy node id, e.g. a2_u01_daily_routines */
  key: string;
  name: string | null;
  title: string;
  nodeType: string;
  /** Which screen draws the lesson. */
  renderer: string;
  action: Record<string, unknown> | null;
  cefr: string | null;
  skill: string | null;
  description: string | null;
  objectives: string[];
  sortOrder: number;
  version: number;
  metadata: Record<string, unknown>;
}

export interface LearningModuleView {
  id: string;
  key: string;
  title: string;
  description: string | null;
  skill: string | null;
  objectives: string[];
  sortOrder: number;
  metadata: Record<string, unknown>;
  /** Nested folders. */
  modules: LearningModuleView[];
  lessons: LearningLessonSummary[];
}

/** A level with its folders and the lessons that sit directly under it. */
export interface LearningLevelTree extends LearningLevelView {
  modules: LearningModuleView[];
  lessons: LearningLessonSummary[];
}

export interface LearningSyllabusView {
  language: { code: string; slug: string; name: string };
  course: LearningCourseSummary;
  levels: LearningLevelTree[];
  /** Changes whenever the course's content is re-imported (for caching). */
  version: string;
}

export interface LearningMediaView {
  id: string;
  kind: string;
  storage: LearningMediaStorageName;
  status: LearningMediaStatusName;
  /** Ready to use: a site path (WEB_PUBLIC), an /api path (LAB_DATA) or the URL (EXTERNAL). */
  url: string;
  mimeType: string | null;
  title: string | null;
  altText: string | null;
  transcript: string | null;
}

export interface LearningBlockView {
  key: string;
  blockType: string;
  title: string | null;
  data: unknown;
  sortOrder: number;
}

export interface LearningLessonView extends LearningLessonSummary {
  language: string;
  course: string;
  level: { key: string; code: string; title: string };
  module: { key: string; title: string } | null;
  /** Key of the lesson whose content this one shows (null when it is its own). */
  contentLessonKey: string | null;
  blocks: LearningBlockView[];
  media: Array<LearningMediaView & { blockKey: string; path: string; role: string }>;
  exercises: Array<{ id?: string; key: string; title: string | null; kind: string; isAssessment: boolean; questionCount: number }>;
}

export interface LearningQuestionView {
  key: string;
  kind: string;
  prompt: string;
  options: unknown;
  answer: unknown;
  explanation: string | null;
  translations: Record<string, unknown>;
  tag: string | null;
  sortOrder: number;
  media: LearningMediaView | null;
}

export interface LearningExerciseView {
  id?: string;
  key: string;
  title: string | null;
  instructions: string | null;
  kind: string;
  isAssessment: boolean;
  scoring: Record<string, unknown>;
  sortOrder: number;
  questions: LearningQuestionView[];
}

export interface LearningVocabularyItemView {
  id: string;
  term: string;
  translations: Record<string, unknown>;
  partOfSpeech: string | null;
  gender: string | null;
  plural: string | null;
  ipa: string | null;
  example: string | null;
  exampleTranslations: Record<string, unknown>;
  level: string | null;
  lessonKey: string | null;
  audio: LearningMediaView | null;
  image: LearningMediaView | null;
  tags: string[];
}

export interface LearningAssessmentView {
  id: string;
  key: string;
  title: string;
  kind: string;
  description: string | null;
  timeLimitSec: number | null;
  totalMarks: number | null;
  passPercent: number | null;
  sections: unknown;
  level: string | null;
  lessonKey: string | null;
  sortOrder: number;
}

export interface LearningAssessmentDetailView extends LearningAssessmentView {
  exercises: LearningExerciseView[];
}

export interface LearningPage<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

// ---- Query validation (GET params arrive as strings) -------------------------

const zFlag = z
  .enum(['true', 'false', '1', '0'])
  .optional()
  .transform((v) => v === 'true' || v === '1');
const zCode = z.string().trim().min(1).max(80);
const zLimit = z.coerce.number().int().min(1).max(200).default(50);
const zOffset = z.coerce.number().int().min(0).max(1_000_000).default(0);

export const zLearningDraftsQuery = z.object({ includeDrafts: zFlag });
export type LearningDraftsQuery = z.infer<typeof zLearningDraftsQuery>;

export const zLearningCourseQuery = z.object({ course: zCode.optional(), includeDrafts: zFlag });
export type LearningCourseQuery = z.infer<typeof zLearningCourseQuery>;

export const zLearningVocabularyQuery = z.object({
  language: zCode,
  course: zCode.optional(),
  level: zCode.optional(),
  lesson: z.string().trim().min(1).max(160).optional(),
  q: z.string().trim().min(1).max(80).optional(),
  limit: zLimit,
  offset: zOffset,
  includeDrafts: zFlag,
});
export type LearningVocabularyQuery = z.infer<typeof zLearningVocabularyQuery>;

export interface LearningLessonProgressView {
  lessonId: string;
  lessonKey: string;
  status: LearningProgressStatusName;
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
  timeSpentSec: number;
  latestAttempt: {
    attemptId: string;
    exerciseId: string;
    status: 'SUBMITTED' | 'SCORED';
    graded: boolean;
    answeredCount: number;
    totalQuestions: number;
    correctCount: number | null;
    scorePercent: number | null;
    submittedAt: string | null;
  } | null;
}

export interface LearningModuleProgressView {
  moduleId: string;
  moduleKey: string;
  title: string;
  levelKey: string;
  completedLessons: number;
  inProgressLessons: number;
  totalLessons: number;
  percentage: number;
}

export interface LearningLevelProgressView {
  levelId: string;
  levelKey: string;
  levelCode: string;
  title: string;
  cefr: string | null;
  completedLessons: number;
  inProgressLessons: number;
  totalLessons: number;
  percentage: number;
}

export interface LearningCourseProgressView {
  courseKey: string;
  enrolledAt: string | null;
  completedLessons: number;
  inProgressLessons: number;
  totalLessons: number;
  percentage: number;
  lastAccessedLesson: {
    lessonId: string;
    lessonKey: string;
    title: string;
    levelKey: string;
    levelCode: string;
    moduleKey: string | null;
    accessedAt: string;
  } | null;
  levels: LearningLevelProgressView[];
  modules: LearningModuleProgressView[];
  lessons: Record<string, LearningLessonProgressView>;
}

export interface LearningCurriculumGuideView {
  language: { code: string; slug: string; name: string; nativeName: string | null };
  course: LearningCourseSummary;
  summary: {
    populatedLevels: number;
    totalLevels: number;
    totalModules: number;
    totalLessons: number;
    totalAssessments: number;
    totalVocabulary: number;
  };
  completionRequirements: string[];
  levels: Array<LearningLevelTree & { populated: boolean; assessmentCount: number }>;
  assessments: LearningAssessmentView[];
}

export interface LearningSearchHitView {
  kind: 'lesson' | 'vocabulary';
  lessonId: string;
  lessonKey: string;
  lessonTitle: string;
  levelKey: string;
  levelCode: string;
  levelTitle: string;
  moduleTitle: string | null;
  cefr: string | null;
  skill: string | null;
  snippet: string;
}

export interface LearningSearchResultView {
  query: string;
  total: number;
  hits: LearningSearchHitView[];
}

export interface LearningQuestionSubmissionResultView {
  questionKey: string;
  prompt: string;
  given: string | null;
  correct: boolean | null;
  correctAnswer: unknown;
  explanation: string | null;
}

export interface LearningAttemptView {
  attemptId: string;
  exerciseId: string;
  exerciseKey: string;
  lessonId: string;
  lessonKey: string;
  status: 'SUBMITTED' | 'SCORED';
  graded: boolean;
  answeredCount: number;
  totalQuestions: number;
  correctCount: number | null;
  scorePercent: number | null;
  durationSec: number | null;
  submittedAt: string;
  results: LearningQuestionSubmissionResultView[];
}

export const zLearningAssessmentsQuery = z.object({
  language: zCode.optional(),
  course: zCode.optional(),
  level: zCode.optional(),
  kind: zCode.optional(),
  limit: zLimit,
  offset: zOffset,
  includeDrafts: zFlag,
});
export type LearningAssessmentsQuery = z.infer<typeof zLearningAssessmentsQuery>;

export const zLearningSearchQuery = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  level: zCode.optional(),
  skill: zCode.optional(),
  limit: zLimit,
  includeDrafts: zFlag,
});
export type LearningSearchQuery = z.infer<typeof zLearningSearchQuery>;

export const zLearningLessonActivityDto = z.object({
  timeSpentSec: z.coerce.number().int().min(0).max(86_400).optional(),
});
export type LearningLessonActivityDto = z.infer<typeof zLearningLessonActivityDto>;

export const zLearningExerciseSubmitDto = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.number(), z.array(z.string()), z.null()])),
  durationSec: z.coerce.number().int().min(0).max(86_400).optional(),
});
export type LearningExerciseSubmitDto = z.infer<typeof zLearningExerciseSubmitDto>;
