import type {
  LearningAssessmentDetailView,
  LearningAssessmentView,
  LearningAttemptView,
  LearningCourseProgressView,
  LearningCurriculumGuideView,
  LearningExerciseSubmitDto,
  LearningExerciseView,
  LearningLanguageView,
  LearningLessonProgressView,
  LearningLessonView,
  LearningLevelTree,
  LearningLevelView,
  LearningModuleView,
  LearningPage,
  LearningSearchResultView,
  LearningSyllabusView,
  LearningVocabularyItemView,
} from '@lab/shared';
import { ApiError, apiFetch } from './api-client';
import { getRuntimeConfig } from './runtime-config';
import { useAuthStore } from '../stores/auth-store';
import { useStudentSession } from '../stores/student-session-store';

function enc(part: string): string {
  return encodeURIComponent(part);
}

function query(params: Record<string, string | number | boolean | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : '';
}

/** Resolve active student/user/station Bearer token (active seat student session takes priority over workstation dashboard login). */
export function resolveLearningToken(stationToken?: string | null): string | null {
  const studentToken = useStudentSession.getState().token;
  if (studentToken) return studentToken;
  return useAuthStore.getState().accessToken ?? stationToken ?? null;
}

async function authLearningFetch<T>(path: string, init?: RequestInit, stationToken?: string | null): Promise<T> {
  const { serverUrl } = getRuntimeConfig();
  const token = resolveLearningToken(stationToken);
  const res = await fetch(`${serverUrl}/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    const code = typeof body.code === 'string' ? body.code : undefined;
    throw new ApiError(res.status, typeof body.message === 'string' ? body.message : res.statusText, code, body);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Database-driven learning content client (/api/learning). */
export const learningApi = {
  languages: () => apiFetch<LearningLanguageView[]>('/learning/languages'),
  levels: (language: string, course?: string) =>
    apiFetch<LearningLevelView[]>(`/learning/languages/${enc(language)}/levels${query({ course })}`),
  levelsByCourse: (courseKey: string) =>
    apiFetch<LearningLevelView[]>(`/learning/courses/${enc(courseKey)}/levels`),
  levelModules: (language: string, level: string, course?: string) =>
    apiFetch<LearningLevelTree>(`/learning/languages/${enc(language)}/levels/${enc(level)}/modules${query({ course })}`),
  moduleLessons: (courseKey: string, moduleKey: string) =>
    apiFetch<LearningModuleView>(`/learning/courses/${enc(courseKey)}/modules/${enc(moduleKey)}/lessons`),
  syllabus: (language: string, course?: string) =>
    apiFetch<LearningSyllabusView>(`/learning/languages/${enc(language)}/syllabus${query({ course })}`),
  curriculumGuide: (courseKey: string) =>
    apiFetch<LearningCurriculumGuideView>(`/learning/courses/${enc(courseKey)}/curriculum`),
  searchCourse: (courseKey: string, params: { q: string; level?: string; skill?: string; limit?: number }) =>
    apiFetch<LearningSearchResultView>(`/learning/courses/${enc(courseKey)}/search${query(params)}`),
  lesson: (lessonId: string) => apiFetch<LearningLessonView>(`/learning/lessons/${enc(lessonId)}`),
  lessonByKey: (course: string, lessonKey: string) =>
    apiFetch<LearningLessonView>(`/learning/courses/${enc(course)}/lessons/${enc(lessonKey)}`),
  exercises: (lessonId: string) => apiFetch<LearningExerciseView[]>(`/learning/lessons/${enc(lessonId)}/exercises`),
  vocabulary: (params: { language: string; course?: string; level?: string; lesson?: string; q?: string; limit?: number; offset?: number }) =>
    apiFetch<LearningPage<LearningVocabularyItemView>>(`/learning/vocabulary${query(params)}`),
  assessments: (params: { language?: string; course?: string; level?: string; kind?: string; limit?: number; offset?: number }) =>
    apiFetch<LearningPage<LearningAssessmentView>>(`/learning/assessments${query(params)}`),
  assessment: (id: string) => apiFetch<LearningAssessmentDetailView>(`/learning/assessments/${enc(id)}`),
  courseProgress: (courseKey: string, stationToken?: string | null) =>
    authLearningFetch<LearningCourseProgressView>(`/learning/courses/${enc(courseKey)}/progress`, undefined, stationToken),
  accessLesson: (lessonIdOrKey: string, timeSpentSec?: number, stationToken?: string | null) =>
    authLearningFetch<LearningLessonProgressView>(
      `/learning/lessons/${enc(lessonIdOrKey)}/access`,
      { method: 'POST', body: JSON.stringify(timeSpentSec !== undefined ? { timeSpentSec } : {}) },
      stationToken,
    ),
  completeLesson: (lessonIdOrKey: string, timeSpentSec?: number, stationToken?: string | null) =>
    authLearningFetch<LearningLessonProgressView>(
      `/learning/lessons/${enc(lessonIdOrKey)}/complete`,
      { method: 'POST', body: JSON.stringify(timeSpentSec !== undefined ? { timeSpentSec } : {}) },
      stationToken,
    ),
  lessonAttempts: (lessonIdOrKey: string, stationToken?: string | null) =>
    authLearningFetch<LearningAttemptView[]>(`/learning/lessons/${enc(lessonIdOrKey)}/attempts`, undefined, stationToken),
  submitExercise: (exerciseId: string, dto: LearningExerciseSubmitDto, stationToken?: string | null) =>
    authLearningFetch<LearningAttemptView>(
      `/learning/exercises/${enc(exerciseId)}/submit`,
      { method: 'POST', body: JSON.stringify(dto) },
      stationToken,
    ),
  submitExerciseByLessonKey: (
    lessonIdOrKey: string,
    exerciseKey: string,
    dto: LearningExerciseSubmitDto,
    stationToken?: string | null,
  ) =>
    authLearningFetch<LearningAttemptView>(
      `/learning/lessons/${enc(lessonIdOrKey)}/exercises/${enc(exerciseKey)}/submit`,
      { method: 'POST', body: JSON.stringify(dto) },
      stationToken,
    ),
  submitAssessment: (assessmentId: string, dto: LearningExerciseSubmitDto, stationToken?: string | null) =>
    authLearningFetch<LearningAttemptView>(
      `/learning/assessments/${enc(assessmentId)}/submit`,
      { method: 'POST', body: JSON.stringify(dto) },
      stationToken,
    ),
  fetchProtectedAssetBlob: async (urlOrMediaId: string, stationToken?: string | null): Promise<Blob> => {
    const { serverUrl } = getRuntimeConfig();
    const token = resolveLearningToken(stationToken);
    const targetUrl = urlOrMediaId.startsWith('/api/')
      ? `${serverUrl}${urlOrMediaId}`
      : urlOrMediaId.startsWith('http')
        ? urlOrMediaId
        : `${serverUrl}/api/learning/assets/${enc(urlOrMediaId)}`;
    const res = await fetch(targetUrl, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      throw new ApiError(res.status, `Failed to load private learning resource (${res.status})`);
    }
    return res.blob();
  },
};

export function lessonBlocks<T = Record<string, unknown>>(lesson: LearningLessonView): T {
  const out: Record<string, unknown> = {};
  for (const b of lesson.blocks) out[b.key] = b.data;
  return out as T;
}

export function learningMediaUrl(url: string): string {
  return url.startsWith('/api/') ? `${getRuntimeConfig().serverUrl}${url}` : url;
}
