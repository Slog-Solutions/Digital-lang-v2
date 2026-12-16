import type { CourseCatalogView, CourseProgressView } from '@lab/shared';
import type { StudentSessionUser } from '../../../stores/student-session-store';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import { DATABASE_SYLLABUS_SPACES } from '../syllabus-data';
import { computeSyllabusProgressMap, type ProgressAttemptLike } from '../syllabusProgress';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import { GERMAN_COURSE_SPACES, GERMAN_UNIT_CONTENT } from '../german-syllabus-data';
import { buildStudyDayMap, computeConsecutiveDayStreak, toLocalDateKey, type DailyStudyBucket } from '../studyStreak';
import type { StudentSection } from '../StudentDrawer';
import { DATABASE_SYLLABUS_SPACES } from '../content/english-lab-content';
import { GERMAN_COURSE_SPACES, GERMAN_UNIT_CONTENT } from '../content/german-lab-content';

export type LanguageAvailability = 'full-course' | 'course-workspace' | 'studio-games';

export interface VerifiedLanguageItem {
  key: string;
  name: string;
  flagCode: string;
  tagline: string;
  availability: LanguageAvailability;
  availabilityLabel: string;
  description: string;
  cefrRange?: string;
  loecsenKey?: string;
  hasGames?: boolean;
  targetSection: StudentSection;
}

/**
 * Languages shown on the home "Choose a Language" row — strictly verified
 * against existing workspaces (English Lab/Course, German Lab) and the offline
 * Loecsen (54 languages) + LingoHut (49 languages) packages.
 */
export const FEATURED_LANGUAGES: VerifiedLanguageItem[] = [
  {
    key: 'english',
    name: 'English',
    flagCode: 'en',
    tagline: 'Full CEFR Path',
    availability: 'full-course',
    availabilityLabel: 'Available · Full Course',
    description: 'Pre-A1 to C1 English Lab, CEFR skill tracks, listening, pronunciation & quizzes.',
    cefrRange: 'Pre-A1 – C1',
    loecsenKey: 'english',
    targetSection: 'language-lab',
  },
  {
    key: 'german',
    name: 'German',
    flagCode: 'de',
    tagline: 'A1–B1 Course',
    availability: 'course-workspace',
    availabilityLabel: 'Available · Course Lab',
    description: 'Database-driven German syllabus across Course Introduction, A1 Beginner, A2 Elementary, and B1 Intermediate with interactive lessons & MCQs.',
    cefrRange: 'A1 – B1',
    loecsenKey: 'german',
    hasGames: true,
    targetSection: 'german-lab',
  },
  {
    key: 'french',
    name: 'French',
    flagCode: 'fr',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '414 everyday audio phrases across 17 situations plus 5 offline vocabulary games.',
    loecsenKey: 'french',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'spanish',
    name: 'Spanish',
    flagCode: 'es',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '415 everyday audio phrases for travel & conversation plus 5 vocabulary games.',
    loecsenKey: 'spanish',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'arabic',
    name: 'Arabic',
    flagCode: 'ar',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '488 practical audio expressions across 17 themes plus interactive word games.',
    loecsenKey: 'arabic',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'chinese',
    name: 'Chinese',
    flagCode: 'zh',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '415 Mandarin audio phrases with phonetic guidance plus 5 offline games.',
    loecsenKey: 'chinese',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'japanese',
    name: 'Japanese',
    flagCode: 'ja',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '561 essential Japanese phrases with native audio plus vocabulary games.',
    loecsenKey: 'japanese',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
];

/**
 * Additional verified offline languages from loecsen/data/catalog.js (54) and
 * LingoHut/data/catalog.js (49) for Browse Languages.
 */
export const EXTRA_OFFLINE_LANGUAGES: VerifiedLanguageItem[] = [
  {
    key: 'hindi',
    name: 'Hindi',
    flagCode: 'hi',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '528 everyday expressions with offline audio and vocabulary games.',
    loecsenKey: 'hindi',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'italian',
    name: 'Italian',
    flagCode: 'it',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '413 practical Italian phrases across 17 situations plus 5 offline games.',
    loecsenKey: 'italian',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'korean',
    name: 'Korean',
    flagCode: 'ko',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '514 essential Korean expressions with audio and 5 interactive games.',
    loecsenKey: 'korean',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'portuguese',
    name: 'Portuguese',
    flagCode: 'pt',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '447 everyday Portuguese phrases with audio and offline games.',
    loecsenKey: 'portuguese',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'russian',
    name: 'Russian',
    flagCode: 'ru',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '422 Russian phrases with pronunciation playback and 5 word games.',
    loecsenKey: 'russian',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'turkish',
    name: 'Turkish',
    flagCode: 'tr',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '449 practical Turkish expressions with offline audio and games.',
    loecsenKey: 'turkish',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
  {
    key: 'dutch',
    name: 'Dutch',
    flagCode: 'nl',
    tagline: 'Speaking & Games',
    availability: 'studio-games',
    availabilityLabel: 'Speaking Studio & Games',
    description: '436 everyday Dutch phrases with native audio and 5 interactive games.',
    loecsenKey: 'dutch',
    hasGames: true,
    targetSection: 'speaking-pronunciation',
  },
];

export const ALL_VERIFIED_LANGUAGES: VerifiedLanguageItem[] = [
  ...FEATURED_LANGUAGES,
  ...EXTRA_OFFLINE_LANGUAGES,
];

/** Mirrors LingoWorkspace's student storage key scope so local progress reads match. */
export function resolveStudentStorageId(student: StudentSessionUser): string {
  return (
    student.serviceNumber?.trim() ||
    (student.id && student.id.startsWith('STU') ? student.id : null) ||
    'STU-001'
  );
}

export function readStudentAttempts(student: StudentSessionUser): ProgressAttemptLike[] {
  if (typeof window === 'undefined') return [];
  const key = `lab_student_attempts_${resolveStudentStorageId(student)}`;
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is ProgressAttemptLike =>
        Boolean(a && typeof a === 'object' && typeof (a as ProgressAttemptLike).attemptId === 'string' && !(a as ProgressAttemptLike).attemptId.startsWith('tq_restored_')),
    );
  } catch {
    return [];
  }
}

export function readStudentCompletedStories(student: StudentSessionUser): string[] {
  if (typeof window === 'undefined') return [];
  const key = `lab.completed_stories_${resolveStudentStorageId(student)}`;
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function readStudentStudyLog(student: StudentSessionUser): Record<string, DailyStudyBucket> {
  if (typeof window === 'undefined') return {};
  const key = `lab.study_log_${resolveStudentStorageId(student)}`;
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, DailyStudyBucket>)
      : {};
  } catch {
    return {};
  }
}

export function readStudentActivityDates(student: StudentSessionUser): string[] {
  if (typeof window === 'undefined') return [];
  const key = `lab.activity_dates_${resolveStudentStorageId(student)}`;
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((d): d is string => typeof d === 'string') : [];
  } catch {
    return [];
  }
}

export interface PersistedStudentSnapshot {
  /** Real consecutive active-day streak from persisted attempts/events/study log. */
  streakDays: number;
  hasAnyPersistedActivity: boolean;
  /** Primary resume summary preferring real server English Course progress when started,
   * falling back to English Lab syllabus progress, or honest starter entry when 0. */
  resume: {
    hasStarted: boolean;
    title: string;
    subtitle: string;
    description: string;
    cefrBadge: string;
    completedCount: number;
    totalCount: number;
    unitLabel: string;
    percent: number;
    targetSection: StudentSection;
    ctaLabel: string;
  };
  englishLab: {
    doneLessons: number;
    totalLessons: number;
    percent: number;
    activeSpaceName: string;
    activeCefr: string;
    nextLessonTitle: string;
    attemptsCount: number;
  };
  englishCourse: {
    doneActivities: number;
    totalActivities: number;
    percent: number;
    attemptsCount: number;
    averageScore: number | null;
    nextTrackTitle: string | null;
    nextActivityTitle: string | null;
  };
  germanLab: {
    totalFolders: number;
    totalUnits: number;
    interactiveUnits: number;
  };
}

export function buildPersistedStudentSnapshot({
  student,
  catalog,
  courseProgress,
  activityDatesFromServer,
}: {
  student: StudentSessionUser;
  catalog?: CourseCatalogView;
  courseProgress?: CourseProgressView;
  activityDatesFromServer?: readonly string[];
}): PersistedStudentSnapshot {
  const attempts = readStudentAttempts(student);
  const completedStories = readStudentCompletedStories(student);
  const studyLog = readStudentStudyLog(student);
  const cachedDates = readStudentActivityDates(student);

  const serverDates = (activityDatesFromServer ?? [])
    .map((iso) => {
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? null : toLocalDateKey(d);
    })
    .filter((v): v is string => !!v);

  const courseAttemptDates = (courseProgress?.recent ?? [])
    .map((r) => {
      const d = new Date(r.at);
      return Number.isNaN(d.getTime()) ? null : toLocalDateKey(d);
    })
    .filter((v): v is string => !!v);

  const dayMap = buildStudyDayMap(studyLog, attempts, [...cachedDates, ...serverDates, ...courseAttemptDates]);
  const streakDays = computeConsecutiveDayStreak(dayMap, new Date());

  // English Lab syllabus progress (real completedStories + studentAttempts)
  const syllabusMap = computeSyllabusProgressMap(completedStories, attempts);
  const learningSpaces = syllabusMap.orderedLearningSpaces;
  const totalLabLessons = learningSpaces.reduce((n, s) => n + s.totalLessons, 0);
  const doneLabLessons = learningSpaces.reduce((n, s) => n + s.doneLessons, 0);
  const labPct = totalLabLessons > 0 ? Math.round((doneLabLessons / totalLabLessons) * 100) : 0;

  const activeSpace =
    learningSpaces.find((s) => s.doneLessons > 0 && !s.allCompleted) ??
    learningSpaces.find((s) => !s.allCompleted) ??
    learningSpaces[0];

  const nextLessonTitle =
    activeSpace?.nextUnlockedLesson?.leaf.displayName ||
    activeSpace?.nextUnlockedLesson?.leaf.name ||
    activeSpace?.space.pickup.lesson ||
    'Pre-A1 Placement Diagnostic';

  // Server-backed English Course progress
  const allCatalogActivities = catalog?.tracks.flatMap((t) =>
    t.units.flatMap((u) => u.activities.map((a) => ({ track: t, unit: u, activity: a }))),
  ) ?? [];
  const totalCourseActivities = courseProgress?.totals.activitiesTotal ?? allCatalogActivities.length;
  const doneCourseActivities =
    courseProgress?.totals.activitiesDone ??
    allCatalogActivities.filter((entry) => (entry.activity.progress?.attempts ?? 0) > 0).length;
  const coursePct =
    totalCourseActivities > 0 ? Math.round((doneCourseActivities / totalCourseActivities) * 100) : 0;

  const nextCourseEntry = allCatalogActivities.find((entry) => (entry.activity.progress?.attempts ?? 0) === 0) ?? allCatalogActivities[0];
  const lastCourseRecent = courseProgress?.recent[0];

  // German Lab counts computed live from database-backed syllabus structure
  const germanTotalUnits = GERMAN_COURSE_SPACES.reduce((sum, s) => sum + s.units.length, 0);
  const germanInteractiveUnits = GERMAN_COURSE_SPACES.reduce(
    (sum, s) =>
      sum +
      s.units.filter((u) => u.renderer === 'german_structured_lesson' || Boolean(GERMAN_UNIT_CONTENT[u.id])).length,
    0,
  );

  const hasCourseProgress = doneCourseActivities > 0 || (courseProgress?.totals.attempts ?? 0) > 0;
  const hasLabProgress = doneLabLessons > 0 || attempts.length > 0;
  const hasAnyPersistedActivity = hasCourseProgress || hasLabProgress || streakDays > 0;

  let resume: PersistedStudentSnapshot['resume'];
  if (hasLabProgress && activeSpace && activeSpace.doneLessons > 0) {
    const spacePct = activeSpace.totalLessons > 0 ? Math.round((activeSpace.doneLessons / activeSpace.totalLessons) * 100) : 0;
    resume = {
      hasStarted: true,
      title: `English Lab — ${activeSpace.space.displayName}`,
      subtitle: `${nextLessonTitle}`,
      description: activeSpace.space.description,
      cefrBadge: activeSpace.space.cefr,
      completedCount: activeSpace.doneLessons,
      totalCount: activeSpace.totalLessons,
      unitLabel: 'lessons',
      percent: spacePct,
      targetSection: 'language-lab',
      ctaLabel: 'Resume Learning',
    };
  } else if (hasCourseProgress && totalCourseActivities > 0) {
    resume = {
      hasStarted: true,
      title: 'English Course — CEFR Skill Tracks',
      subtitle: lastCourseRecent
        ? `Last activity: ${lastCourseRecent.title}`
        : nextCourseEntry
          ? `Up next: ${nextCourseEntry.activity.title}`
          : 'Continue your English skill tracks',
      description: 'Structured practice in pronunciation, rhythm, listening, reading, grammar and writing.',
      cefrBadge: nextCourseEntry?.activity.cefr ?? 'A1 – C2',
      completedCount: doneCourseActivities,
      totalCount: totalCourseActivities,
      unitLabel: 'activities',
      percent: coursePct,
      targetSection: 'course',
      ctaLabel: 'Resume Learning',
    };
  } else if (totalCourseActivities > 0) {
    resume = {
      hasStarted: false,
      title: 'English Course — CEFR Skill Tracks',
      subtitle: nextCourseEntry ? `Start with: ${nextCourseEntry.activity.title}` : 'Explore 6 English skill tracks',
      description: 'Begin at your CEFR level across pronunciation, rhythm, listening, reading, grammar and writing.',
      cefrBadge: 'A1 – C2',
      completedCount: 0,
      totalCount: totalCourseActivities,
      unitLabel: 'activities',
      percent: 0,
      targetSection: 'course',
      ctaLabel: 'Start Course',
    };
  } else {
    const fallbackSpace = DATABASE_SYLLABUS_SPACES[0];
    resume = {
      hasStarted: false,
      title: `English Lab — ${fallbackSpace.displayName}`,
      subtitle: fallbackSpace.pickup.lesson,
      description: fallbackSpace.description,
      cefrBadge: fallbackSpace.cefr,
      completedCount: 0,
      totalCount: totalLabLessons,
      unitLabel: 'lessons',
      percent: 0,
      targetSection: 'language-lab',
      ctaLabel: 'Start Learning',
    };
  }

  return {
    streakDays,
    hasAnyPersistedActivity,
    resume,
    englishLab: {
      doneLessons: doneLabLessons,
      totalLessons: totalLabLessons,
      percent: labPct,
      activeSpaceName: activeSpace?.space.displayName ?? 'Pre-A1 Placement Diagnostic',
      activeCefr: activeSpace?.space.cefr ?? 'Pre-A1',
      nextLessonTitle,
      attemptsCount: attempts.length,
    },
    englishCourse: {
      doneActivities: doneCourseActivities,
      totalActivities: totalCourseActivities,
      percent: coursePct,
      attemptsCount: courseProgress?.totals.attempts ?? 0,
      averageScore: courseProgress?.totals.average ?? null,
      nextTrackTitle: nextCourseEntry?.track.title ?? null,
      nextActivityTitle: nextCourseEntry?.activity.title ?? null,
    },
    germanLab: {
      totalFolders: GERMAN_COURSE_SPACES.length,
      totalUnits: germanTotalUnits,
      interactiveUnits: germanInteractiveUnits,
    },
  };
}
