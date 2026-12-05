import { notLoaded } from './not-loaded';
import type { ExtendedActiveListeningExercise } from './types/activeListeningExtendedData';
import type { ActiveListeningLabData, ReadUpSpeedUpData } from './types/reading-listening-data';
import type {
  ParagraphStory,
  StudentScoreRecord,
  SyllabusDataContent,
  SyllabusSpace,
  TenseReference,
  TenseWiseQuizzesData,
} from './types/syllabus-data';

/**
 * The English Lab syllabus and the datasets LingoWorkspace draws itself, as
 * loaded from the database (/api/learning) by <LearningContentGate> before any
 * student screen renders. These are live bindings: every importer sees the
 * loaded values.
 *
 * They replace the static imports of syllabus-data.ts, reading-listening-data.ts
 * and activeListeningExtendedData.ts; those files stay on disk only as source
 * material for the content importer.
 */
export let DATABASE_SYLLABUS_SPACES: SyllabusSpace[] = [];
export let PRE_A1_STORIES: ParagraphStory[] = [];
export let SENTENCE_READING_DATA: SyllabusDataContent['SENTENCE_READING_DATA'] = { ALL_SENTENCES: [], SENTENCE_READING_LEVELS: [] };
export let TENSE_WISE_QUIZZES_DATA: TenseWiseQuizzesData = notLoaded<TenseWiseQuizzesData>('TENSE_WISE_QUIZZES_DATA');
export let TENSES_DATABASE: TenseReference[] = [];
export let READ_UP_SPEED_UP_DATA: ReadUpSpeedUpData = notLoaded<ReadUpSpeedUpData>('READ_UP_SPEED_UP_DATA');
export let ACTIVE_LISTENING_LAB_DATA: ActiveListeningLabData = notLoaded<ActiveListeningLabData>('ACTIVE_LISTENING_LAB_DATA');
export let EXTENDED_ACTIVE_LISTENING_EXERCISES: ExtendedActiveListeningExercise[] = [];

/**
 * Sample score history that syllabus-data.ts carried for two demo students.
 * It is not learning content and was not moved to the
 * database; no real student ever matched it.
 */
export const STUDENT_SCORE_RECORDS: StudentScoreRecord[] = [];

export interface EnglishLabContent {
  spaces: SyllabusSpace[];
  PRE_A1_STORIES?: ParagraphStory[];
  SENTENCE_READING_DATA?: SyllabusDataContent['SENTENCE_READING_DATA'];
  TENSE_WISE_QUIZZES_DATA?: TenseWiseQuizzesData;
  TENSES_DATABASE?: TenseReference[];
  READ_UP_SPEED_UP_DATA?: ReadUpSpeedUpData;
  ACTIVE_LISTENING_LAB_DATA?: ActiveListeningLabData;
  EXTENDED_ACTIVE_LISTENING_EXERCISES?: ExtendedActiveListeningExercise[];
}

/** Called by <LearningContentGate> once the content has arrived. */
export function setEnglishLabContent(c: EnglishLabContent): void {
  DATABASE_SYLLABUS_SPACES = c.spaces;
  if (c.PRE_A1_STORIES) PRE_A1_STORIES = c.PRE_A1_STORIES;
  if (c.SENTENCE_READING_DATA) SENTENCE_READING_DATA = c.SENTENCE_READING_DATA;
  if (c.TENSE_WISE_QUIZZES_DATA) TENSE_WISE_QUIZZES_DATA = c.TENSE_WISE_QUIZZES_DATA;
  if (c.TENSES_DATABASE) TENSES_DATABASE = c.TENSES_DATABASE;
  if (c.READ_UP_SPEED_UP_DATA) READ_UP_SPEED_UP_DATA = c.READ_UP_SPEED_UP_DATA;
  if (c.ACTIVE_LISTENING_LAB_DATA) ACTIVE_LISTENING_LAB_DATA = c.ACTIVE_LISTENING_LAB_DATA;
  if (c.EXTENDED_ACTIVE_LISTENING_EXERCISES) EXTENDED_ACTIVE_LISTENING_EXERCISES = c.EXTENDED_ACTIVE_LISTENING_EXERCISES;
}

// The helpers syllabus-data.ts exported, unchanged in behaviour.

export function getSyllabusSpace(idOrLabel: string): SyllabusSpace | undefined {
  return DATABASE_SYLLABUS_SPACES.find((s) => s.id === idOrLabel || s.sidebarLabel === idOrLabel || s.slug === idOrLabel);
}

export function getScoresForSpace(folderId: string): StudentScoreRecord[] {
  return STUDENT_SCORE_RECORDS.filter((s) => s.folderId === folderId);
}

export function getStudentOverallSummary() {
  const totalAttempts = STUDENT_SCORE_RECORDS.length;
  const avgScore = totalAttempts > 0 ? Math.round(STUDENT_SCORE_RECORDS.reduce((sum, s) => sum + s.percentage, 0) / totalAttempts) : 0;
  const totalSeconds = STUDENT_SCORE_RECORDS.reduce((sum, s) => sum + s.timeSpentSeconds, 0);
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.round((totalSeconds % 3600) / 60);
  return {
    totalAttempts,
    averageScore: avgScore,
    totalMinutes: Math.round(totalSeconds / 60),
    timeString: hours > 0 ? `${hours}h ${mins}m` : `${mins}m`,
    completedSpacesCount: new Set(STUDENT_SCORE_RECORDS.map((s) => s.folderId)).size,
    streakDays: 7,
  };
}
