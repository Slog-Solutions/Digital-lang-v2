import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const useIsomorphicLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect;
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Headphones,
  Mic,
} from 'lucide-react';
import type { CourseCatalogView, CourseProgressView, LearningCourseProgressView } from '@lab/shared';
import tortoiseHareCover from '../../../assets/tortoise-hare-cover.svg';
import { stationApi } from '../../../lib/station-api';
import type { StudentSessionUser } from '../../../stores/student-session-store';
import { PRE_A1_STORIES } from '../content/english-lab-content';
import type { StudentSection } from '../StudentDrawer';
import { buildStudyDayMap, toLocalDateKey } from '../studyStreak';
import {
  FEATURED_LANGUAGES,
  readStudentActivityDates,
  readStudentAttempts,
  readStudentCompletedStories,
  readStudentStudyLog,
  resolveStudentStorageId,
  type PersistedStudentSnapshot,
  type VerifiedLanguageItem,
} from '../dashboard/student-catalog';
import { LanguageFlag } from '../dashboard/LanguageFlag';
import {
  readDesktopGermanExplored,
  readDesktopReadingPassage,
} from '../useStudentDesktopTheme';

type AssignmentRow = Awaited<ReturnType<typeof stationApi.myAssignments>>[number];

const TYPE_LABEL: Record<string, string> = {
  VOCABULARY_TEST: 'Vocabulary test',
  WRITING_TEST: 'Writing test',
  LISTENING_TEST: 'Listening test',
  READING_TEST: 'Reading test',
  PRONUNCIATION: 'Pronunciation',
  PRONUNCIATION_TEST: 'Speaking test',
  ENGLISH_COURSE: 'English Course',
};

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

function readLastDesktopCourse(studentId: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(`lab.desktop_last_course_${studentId}`) : null;
  } catch {
    return null;
  }
}

export function writeLastDesktopCourse(studentId: string, course: 'english-lab' | 'english-course' | 'german-lab'): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`lab.desktop_last_course_${studentId}`, course);
    }
  } catch {
    /* ignore storage limits */
  }
}

function formatDueLabel(dueAt: string | null): { text: string; urgent: boolean } {
  if (!dueAt) return { text: 'Assigned', urgent: false };
  const due = new Date(dueAt);
  if (Number.isNaN(due.getTime())) return { text: 'Assigned', urgent: false };

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dueStart = new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime();
  const diffDays = Math.round((dueStart - todayStart) / 86_400_000);

  if (diffDays < 0) return { text: 'Overdue', urgent: true };
  if (diffDays === 0) return { text: 'Due today', urgent: true };
  if (diffDays === 1) return { text: 'Due tomorrow', urgent: false };
  return {
    text: due.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
    urgent: false,
  };
}

function formatDurationMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function assignmentIcon(type: string, idx: number) {
  const tileClass = idx % 3 === 1 ? 'sd-tile t1' : idx % 3 === 2 ? 'sd-tile t2' : 'sd-tile';
  if (type === 'LISTENING_TEST') return { tileClass, Icon: Headphones };
  if (type === 'WRITING_TEST') return { tileClass, Icon: FileText };
  if (type === 'PRONUNCIATION' || type === 'PRONUNCIATION_TEST') return { tileClass, Icon: Mic };
  return { tileClass, Icon: BookOpen };
}

interface CoverState {
  language: string;
  level: string;
  mode: string;
  title: string;
  progressLabel: string;
  progressPercent: number;
  ctaLabel: string;
  targetSection: StudentSection;
  artwork: 'tortoise-forest' | 'none';
}

function resolveCoverState({
  storageId,
  snapshot,
  completedStories,
  attemptsCount,
  germanProgress,
}: {
  storageId: string;
  snapshot: PersistedStudentSnapshot;
  completedStories: string[];
  attemptsCount: number;
  germanProgress?: LearningCourseProgressView;
}): CoverState {
  const lastCourse = readLastDesktopCourse(storageId);
  const germanExplored = readDesktopGermanExplored(storageId);
  const germanDoneLessons = germanProgress?.completedLessons ?? 0;
  const germanTotalLessons = germanProgress?.totalLessons ?? 0;

  // 1. If the student most recently worked inside German Lab and has saved progress/letters
  if (lastCourse === 'german-lab' && (germanExplored.length > 0 || germanDoneLessons > 0)) {
    if (germanDoneLessons > 0 && germanTotalLessons > 0) {
      const pct = Math.round((germanDoneLessons / germanTotalLessons) * 100);
      return {
        language: 'German',
        level: 'A1 – B1',
        mode: 'German Lab',
        title: 'German Language Course',
        progressLabel: `${germanDoneLessons} of ${germanTotalLessons} lessons`,
        progressPercent: pct,
        ctaLabel: 'Continue learning',
        targetSection: 'german-lab',
        artwork: 'none',
      };
    }
    const count = germanExplored.length;
    return {
      language: 'German',
      level: 'A1',
      mode: 'Pronunciation',
      title: 'The German alphabet',
      progressLabel: `${count} of 30 letters`,
      progressPercent: Math.round((count / 30) * 100),
      ctaLabel: count > 0 ? 'Continue lesson' : 'Start lesson',
      targetSection: 'german-lab',
      artwork: 'none',
    };
  }

  // 2. If English Course CEFR Skill Tracks has active student progress
  if (
    snapshot.englishCourse.doneActivities > 0 &&
    (snapshot.resume.targetSection === 'course' || lastCourse === 'english-course')
  ) {
    return {
      language: 'English',
      level: snapshot.resume.cefrBadge || 'A1',
      mode: 'Course',
      title: snapshot.englishCourse.nextActivityTitle || snapshot.resume.title,
      progressLabel: `${snapshot.englishCourse.doneActivities} of ${snapshot.englishCourse.totalActivities} activities`,
      progressPercent: snapshot.englishCourse.percent,
      ctaLabel: snapshot.resume.hasStarted ? 'Continue learning' : 'Start course',
      targetSection: 'course',
      artwork: 'none',
    };
  }

  // 3. If English Lab moved past Pre-A1 (e.g. A1/A2/B1/B2/C1/Reading & Listening/Grammar)
  const activeCefr = snapshot.englishLab.activeCefr;
  const hasNonPreA1Progress =
    snapshot.englishLab.doneLessons > 0 && activeCefr && !/^pre-?a1$/i.test(activeCefr);

  if (hasNonPreA1Progress) {
    return {
      language: 'English',
      level: activeCefr,
      mode: 'English Lab',
      title: snapshot.englishLab.nextLessonTitle || snapshot.resume.title,
      progressLabel: `${snapshot.englishLab.doneLessons} of ${snapshot.englishLab.totalLessons} lessons`,
      progressPercent: snapshot.englishLab.percent,
      ctaLabel: 'Continue learning',
      targetSection: 'language-lab',
      artwork: 'none',
    };
  }

  // 4. Default / active Pre-A1 reading path (derived from real PRE_A1_STORIES + saved passage)
  const completedSet = new Set(completedStories);
  const firstStory = PRE_A1_STORIES[0];
  const nextStory =
    PRE_A1_STORIES.find((s) => !completedSet.has(s.id) && !completedSet.has(`story_${s.id}`)) ?? firstStory;

  if (nextStory) {
    const totalPassages = Math.max(1, nextStory.englishParagraphs.length);
    const savedPassageIdx = Math.min(totalPassages - 1, readDesktopReadingPassage(storageId, nextStory.id));
    const isStoryDone = completedSet.has(nextStory.id) || completedSet.has(`story_${nextStory.id}`);
    const hasStartedStory =
      savedPassageIdx > 0 || isStoryDone || (snapshot.englishLab.doneLessons > 0 && attemptsCount > 0);
    const progressPercent = isStoryDone
      ? 100
      : hasStartedStory
        ? Math.round(((savedPassageIdx + 1) / totalPassages) * 100)
        : 0;

    return {
      language: 'English',
      level: 'Pre-A1',
      mode: 'Reading',
      title: nextStory.title,
      progressLabel: `Passage ${savedPassageIdx + 1} of ${totalPassages}`,
      progressPercent,
      ctaLabel: isStoryDone ? 'Review story' : hasStartedStory ? 'Continue reading' : 'Start reading',
      targetSection: 'language-lab',
      artwork: nextStory.id === 'tortoise_and_hare' ? 'tortoise-forest' : 'none',
    };
  }

  // Fallback if catalog stories are absent in a custom server database
  return {
    language: 'English',
    level: snapshot.resume.cefrBadge || 'Pre-A1',
    mode: 'Reading',
    title: snapshot.resume.title,
    progressLabel: `${snapshot.resume.completedCount} of ${snapshot.resume.totalCount} ${snapshot.resume.unitLabel}`,
    progressPercent: snapshot.resume.percent,
    ctaLabel: snapshot.resume.hasStarted ? 'Continue reading' : 'Start reading',
    targetSection: snapshot.resume.targetSection,
    artwork: 'none',
  };
}

export function DesktopHomeView({
  student,
  snapshot,
  assignments,
  assignmentsLoading,
  classesCount,
  courseProgress,
  catalogTracks,
  germanProgress,
  activityDatesFromServer,
  onNavigate,
  onOpenLanguage,
}: {
  student: StudentSessionUser;
  snapshot: PersistedStudentSnapshot;
  assignments: AssignmentRow[] | undefined;
  assignmentsLoading: boolean;
  classesCount: number;
  courseProgress: CourseProgressView | undefined;
  catalogTracks: CourseCatalogView | undefined;
  germanProgress: LearningCourseProgressView | undefined;
  activityDatesFromServer: string[];
  onNavigate: (section: StudentSection) => void;
  onOpenLanguage: (lang: VerifiedLanguageItem) => void;
}) {
  const storageId = resolveStudentStorageId(student);
  const completedStories = useMemo(() => readStudentCompletedStories(student), [student]);
  const attempts = useMemo(() => readStudentAttempts(student), [student]);

  const cover = useMemo(
    () =>
      resolveCoverState({
        storageId,
        snapshot,
        completedStories,
        attemptsCount: attempts.length,
        germanProgress,
      }),
    [storageId, snapshot, completedStories, attempts.length, germanProgress],
  );

  // Measure cover title wrap to scale down multi-line titles cleanly inside the banner height
  const coverTitleRef = useRef<HTMLHeadingElement | null>(null);
  const [coverWrapped, setCoverWrapped] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = coverTitleRef.current;
    if (!el) return;
    const measure = () => {
      el.dataset.measuring = '1';
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 36;
      setCoverWrapped(el.getBoundingClientRect().height > lh * 1.45);
      delete el.dataset.measuring;
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [cover.title]);

  // Real 7-day study chart state (`weekOffset = 0`: Last 7 days ending today, `1`: Previous week)
  const [weekOffset, setWeekOffset] = useState<0 | 1>(0);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const studyDayMap = useMemo(() => {
    const studyLog = readStudentStudyLog(student);
    const cachedDates = readStudentActivityDates(student);
    const serverAttemptDates = (courseProgress?.recent ?? [])
      .map((a) => a.at)
      .filter((v): v is string => Boolean(v));
    const mergedDates = [...cachedDates, ...activityDatesFromServer, ...serverAttemptDates];
    return buildStudyDayMap(studyLog, attempts, mergedDates);
  }, [student, attempts, courseProgress?.recent, activityDatesFromServer]);

  const weeklyStats = useMemo(() => {
    const today = new Date();
    const endOffset = weekOffset === 0 ? 0 : 7;
    const days: Array<{
      key: string;
      shortLabel: string;
      longLabel: string;
      minutes: number;
      active: boolean;
      isToday: boolean;
    }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (endOffset + i));
      const key = toLocalDateKey(d);
      const entry = studyDayMap.get(key);
      const totalSec = (entry?.lessonSec ?? 0) + (entry?.reviewSec ?? 0);
      const mins = Math.round(totalSec / 60);
      const active = Boolean(entry?.hasActivity || totalSec > 0 || (entry?.attemptsCount ?? 0) > 0);
      days.push({
        key,
        shortLabel: WEEKDAY_SHORT[d.getDay()] ?? 'Day',
        longLabel: WEEKDAY_LONG[d.getDay()] ?? 'Day',
        minutes: mins,
        active,
        isToday: weekOffset === 0 && i === 0,
      });
    }

    const totalMinutes = days.reduce((sum, d) => sum + d.minutes, 0);
    const activeDays = days.filter((d) => d.active || d.minutes > 0).length;
    const peakMinutes = Math.max(30, ...days.map((d) => d.minutes));
    return { days, totalMinutes, activeDays, peakMinutes };
  }, [studyDayMap, weekOffset]);

  // Real pending assignments sorted soonest-first
  const pendingAssignments = useMemo(() => {
    const rows = assignments ?? [];
    const open = rows.filter((r) => !r.latestAttempt || r.latestAttempt.status === 'IN_PROGRESS');
    return [...open].sort((a, b) => {
      const aDue = a.assignment.dueAt;
      const bDue = b.assignment.dueAt;
      if (!aDue && !bDue) return 0;
      if (!aDue) return 1;
      if (!bDue) return -1;
      return new Date(aDue).getTime() - new Date(bDue).getTime();
    });
  }, [assignments]);

  const totalAssignmentsCount = (assignments ?? []).length;
  const selectedDay = weeklyStats.days.find((d) => d.key === selectedDayKey) ?? null;

  return (
    <div className="sd-home" data-has-catalog={Boolean(catalogTracks)}>
      {/* 1. Resume / Starter Cover Banner */}
      <article className={`sd-cover ${coverWrapped ? 'wrapped' : ''}`}>
        {cover.artwork === 'tortoise-forest' && (
          <img className="sd-forest" alt="" src={tortoiseHareCover} />
        )}
        <div className="sd-cover-copy">
          <div className="sd-meta">
            <span className="sd-flag">
              <LanguageFlag code={cover.language === 'German' ? 'de' : 'en'} className="h-full w-full" />
            </span>
            <span>{cover.language}</span>
            <span className="sd-meta-dot" aria-hidden="true" />
            <span>{cover.level}</span>
            <span className="sd-meta-dot" aria-hidden="true" />
            <span>{cover.mode}</span>
          </div>

          <h2 ref={coverTitleRef}>{cover.title}</h2>

          <div className="sd-reading-progress">
            <div className="sd-meter" aria-hidden="true">
              <span className="sd-meter-fill" style={{ width: `${Math.min(100, Math.max(0, cover.progressPercent))}%` }} />
            </div>
            <span>{cover.progressLabel}</span>
            {cover.progressPercent > 0 && <span>{cover.progressPercent}%</span>}
          </div>

          <button
            type="button"
            className="sd-btn sd-primary"
            onClick={() => onNavigate(cover.targetSection)}
          >
            <span>{cover.ctaLabel}</span>
            <ArrowRight className="sd-icon" />
          </button>
        </div>
      </article>

      {/* 2. Assignments + Study Time Split */}
      <div className="sd-split">
        <section className="sd-card sd-assignments" aria-label="Assignments">
          <div className="sd-panel-top">
            <h2>Assignments</h2>
            <button type="button" className="sd-btn sd-text-link" onClick={() => onNavigate('assignments')}>
              <span>View all</span>
              <ArrowUpRight className="sd-icon" />
            </button>
          </div>

          {assignmentsLoading && !assignments ? (
            <div className="sd-quiet">
              <span>Loading assignments…</span>
            </div>
          ) : pendingAssignments.length > 0 ? (
            <div className="mt-1 flex flex-col flex-1">
              {pendingAssignments.slice(0, 3).map((row, idx) => {
                const { tileClass, Icon } = assignmentIcon(row.exercise.type, idx);
                const due = formatDueLabel(row.assignment.dueAt);
                const typeLabel = TYPE_LABEL[row.exercise.type] ?? row.exercise.type;
                const contextName = row.source.className || row.source.teacherName;
                const subtitle = row.assignment.allocatedHours
                  ? `${typeLabel} · ${Math.round(row.assignment.allocatedHours * 60)} min`
                  : contextName
                    ? `${typeLabel} · ${contextName}`
                    : typeLabel;
                return (
                  <button
                    key={row.assignment.id}
                    type="button"
                    className="sd-btn sd-task"
                    onClick={() => onNavigate('assignments')}
                  >
                    <span className={tileClass} aria-hidden="true">
                      <Icon className="sd-icon" />
                    </span>
                    <span className="sd-row-desc flex-1">
                      <strong>{row.exercise.title}</strong>
                      <small>{subtitle}</small>
                    </span>
                    <span className={`sd-due ${due.urgent ? 'now' : ''}`}>{due.text}</span>
                    <ChevronRight className="sd-icon text-[#74857d]" />
                  </button>
                );
              })}
            </div>
          ) : totalAssignmentsCount > 0 ? (
            <div className="sd-quiet">
              <CheckCircle2 className="sd-quiet-icon" />
              <strong>All assignments completed</strong>
              <span>Great work keeping up with your classwork.</span>
              <button type="button" className="sd-btn sd-text-link" onClick={() => onNavigate('assignments')}>
                <span>View submissions</span>
                <ChevronRight className="sd-icon" />
              </button>
            </div>
          ) : (
            <div className="sd-quiet">
              <ClipboardCheck className="sd-quiet-icon" />
              <strong>No assignments yet</strong>
              <span>
                {classesCount > 0
                  ? 'New work will appear here when your teacher assigns it.'
                  : 'Join your class to see work from your teacher.'}
              </span>
              <button type="button" className="sd-btn sd-text-link" onClick={() => onNavigate('classes')}>
                <span>My classes</span>
                <ChevronRight className="sd-icon" />
              </button>
            </div>
          )}
        </section>

        <section className="sd-card sd-weekly" aria-label="Study time">
          <div className="sd-panel-top">
            <h2>Study time</h2>
            <button
              type="button"
              className="sd-btn sd-text-link"
              onClick={() => {
                setWeekOffset((w) => (w === 0 ? 1 : 0));
                setSelectedDayKey(null);
              }}
            >
              <span>{weekOffset === 0 ? 'Last 7 days' : 'Previous week'}</span>
              <ArrowUpRight className="sd-icon" />
            </button>
          </div>

          <div className="sd-weekly-stat">
            <strong>{formatDurationMinutes(weeklyStats.totalMinutes)}</strong>
            <span>
              {weeklyStats.activeDays === 0
                ? '0 active days'
                : `${weeklyStats.activeDays} active ${weeklyStats.activeDays === 1 ? 'day' : 'days'}`}
            </span>
          </div>

          <div className="sd-week" role="group" aria-label="Daily study minutes">
            {weeklyStats.days.map((day) => {
              const barPct =
                day.minutes <= 0
                  ? 3
                  : Math.max(12, Math.round((day.minutes / weeklyStats.peakMinutes) * 100));
              const isSelected = selectedDayKey === day.key;
              return (
                <button
                  key={day.key}
                  type="button"
                  className={`sd-btn sd-week-day ${day.isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                  aria-label={`${day.longLabel}: ${day.minutes} minutes`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDayKey((prev) => (prev === day.key ? null : day.key))}
                >
                  <span className="sd-track">
                    <span className="sd-bar" style={{ height: `${barPct}%` }} />
                  </span>
                  <small>{day.shortLabel}</small>
                </button>
              );
            })}
          </div>
          {selectedDay && (
            <p className="sd-weekly-note" role="status">
              {selectedDay.longLabel} · {selectedDay.minutes} {selectedDay.minutes === 1 ? 'minute' : 'minutes'} of study
            </p>
          )}
        </section>
      </div>

      {/* 3. Explore Languages Strip */}
      <section className="sd-card sd-languages" aria-label="Explore languages">
        <div className="sd-panel-top">
          <h2>Explore languages</h2>
          <button type="button" className="sd-btn sd-text-link" onClick={() => onNavigate('browse-languages')}>
            <span>Browse all</span>
            <ArrowUpRight className="sd-icon" />
          </button>
        </div>

        <div className="sd-language-list">
          {FEATURED_LANGUAGES.map((lang) => (
            <button
              key={lang.key}
              type="button"
              className="sd-btn sd-lang-btn"
              onClick={() => onOpenLanguage(lang)}
            >
              <span className="sd-flag">
                <LanguageFlag code={lang.flagCode} className="h-full w-full" />
              </span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
