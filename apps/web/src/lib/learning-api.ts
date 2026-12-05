import type {
  LearningAssessmentDetailView,
  LearningAssessmentView,
  LearningExerciseView,
  LearningLanguageView,
  LearningLessonView,
  LearningLevelTree,
  LearningLevelView,
  LearningPage,
  LearningSyllabusView,
  LearningVocabularyItemView,
} from '@lab/shared';
import { apiFetch } from './api-client';
import { getRuntimeConfig } from './runtime-config';

/**
 * Learning content from the database (server: /api/learning). Every language
 * uses the same calls; content is never bundled with the app.
 */
const enc = encodeURIComponent;
const query = (params: Record<string, string | number | boolean | undefined>) => {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${enc(k)}=${enc(String(v))}`)
    .join('&');
  return q ? `?${q}` : '';
};

export const learningApi = {
  languages: () => apiFetch<LearningLanguageView[]>('/learning/languages'),
  levels: (language: string, course?: string) => apiFetch<LearningLevelView[]>(`/learning/languages/${enc(language)}/levels${query({ course })}`),
  /** One level: its folders and the lessons directly under it. */
  levelModules: (language: string, level: string, course?: string) =>
    apiFetch<LearningLevelTree>(`/learning/languages/${enc(language)}/levels/${enc(level)}/modules${query({ course })}`),
  /** A course's whole navigation tree in one call. */
  syllabus: (language: string, course?: string) => apiFetch<LearningSyllabusView>(`/learning/languages/${enc(language)}/syllabus${query({ course })}`),
  lesson: (lessonId: string) => apiFetch<LearningLessonView>(`/learning/lessons/${enc(lessonId)}`),
  /** A lesson by its stable key within a course, e.g. ("english-lab", "a2_u01_daily_routines"). */
  lessonByKey: (course: string, lessonKey: string) => apiFetch<LearningLessonView>(`/learning/courses/${enc(course)}/lessons/${enc(lessonKey)}`),
  exercises: (lessonId: string) => apiFetch<LearningExerciseView[]>(`/learning/lessons/${enc(lessonId)}/exercises`),
  vocabulary: (params: { language: string; course?: string; level?: string; lesson?: string; q?: string; limit?: number; offset?: number }) =>
    apiFetch<LearningPage<LearningVocabularyItemView>>(`/learning/vocabulary${query(params)}`),
  assessments: (params: { language?: string; course?: string; level?: string; kind?: string; limit?: number; offset?: number }) =>
    apiFetch<LearningPage<LearningAssessmentView>>(`/learning/assessments${query(params)}`),
  assessment: (id: string) => apiFetch<LearningAssessmentDetailView>(`/learning/assessments/${enc(id)}`),
};

/** A media URL from the API, ready for <img>/<audio>/<video>: files the server
 * streams (/api/...) need the server's address; site paths and internet URLs
 * are used as they are. */
export function learningMediaUrl(url: string): string {
  return url.startsWith('/api/') ? `${getRuntimeConfig().serverUrl}${url}` : url;
}

/** A lesson's blocks as an object keyed by block name (the original constant names). */
export function lessonBlocks<T>(lesson: Pick<LearningLessonView, 'blocks'>): T {
  return Object.fromEntries(lesson.blocks.map((b) => [b.key, b.data])) as T;
}
