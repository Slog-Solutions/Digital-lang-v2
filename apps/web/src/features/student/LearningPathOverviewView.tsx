import { useMemo, useState, useRef, useEffect } from 'react';
import {
  AssignmentNotificationRow,
  sortAssignmentsForBell,
  type StudentAssignmentItem,
} from './AssignmentNotificationsList';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
  CheckCircle2,
  BookOpen,
  Bookmark,
  Star,
  Trash2,
} from 'lucide-react';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   DATABASE_SYLLABUS_SPACES,
//   type SyllabusNodeItem,
//   type SyllabusSpace,
// } from './syllabus-data';
import {
  getFavouriteVideos,
  removeFavouriteVideo,
  subscribeToFavouriteVideos,
  resolveSyllabusTargetForFavourite,
  type FavouriteVideoItem,
} from './favouriteVideosStore';
import { VideoPlayerModal } from './VideoPlayerModal';
import {
  computeSyllabusProgressMap,
  matchesSyllabusSpace,
} from './syllabusProgress';
import {
  buildStudyDayMap,
  computeConsecutiveDayStreak,
  formatStreakSubtitle,
  toLocalDateKey,
  type DailyStudyBucket,
} from './studyStreak';
import { DATABASE_SYLLABUS_SPACES } from './content/english-lab-content';
import type { SyllabusNodeItem, SyllabusSpace } from './content/types/syllabus-data';

export type { DailyStudyBucket };

export interface LearningPathAttemptSummary {
  attemptId: string;
  timestamp: string;
  formattedDate: string;
  spaceId: string;
  spaceName: string;
  unitName: string;
  topicName: string;
  category: string;
  score: number;
  total: number;
  percentage: number;
  grade: string;
  timeSpentSeconds: number;
}

interface LearningPathOverviewViewProps {
  selectedSpaceId: string;
  activeUnitId: string | null;
  completedStories: string[];
  studentAttempts: LearningPathAttemptSummary[];
  dailyStudyLog: Record<string, DailyStudyBucket>;
  extraActiveDates?: readonly string[];
  onSelectCourseScope: (spaceId: string) => void;
  onLaunchUnit: (space: SyllabusSpace, unit: SyllabusNodeItem, child?: SyllabusNodeItem) => void;
  onOpenScorebook?: () => void;
  assignedTasks?: StudentAssignmentItem[];
  unseenNotificationCount?: number;
  onMarkNotificationsSeen?: () => void;
  onOpenAssignment?: (assignmentId: string) => void;
  onOpenAssignments?: () => void;
  onRefreshAssignments?: () => void;
}

interface EvaluatedModuleRow {
  id: string;
  indexNumber: string;
  title: string;
  subtitle?: string;
  doneLessons: number;
  totalLessons: number;
  status: 'Completed' | 'In progress' | 'Not started' | 'Locked';
  unlocked: boolean;
  lockedReason?: string;
  isFolder: boolean;
  isCourseRow: boolean;
  space: SyllabusSpace;
  unit?: SyllabusNodeItem;
  childrenStatus?: {
    item: SyllabusNodeItem;
    done: boolean;
    unlocked: boolean;
    lockedReason?: string;
    attempt?: LearningPathAttemptSummary;
  }[];
  latestAttempt?: LearningPathAttemptSummary;
}

// The syllabus now loads from the server after this module loads, so the set
// is read at call time instead of being built once. Original:
// const LEARNING_SPACE_IDS = new Set(
//   DATABASE_SYLLABUS_SPACES.filter((s) => s.id !== '13_scores_and_progress').map((s) => s.id)
// );
const LEARNING_SPACE_IDS: Pick<ReadonlySet<string>, 'has'> = {
  has: (id: string) => id !== '13_scores_and_progress' && DATABASE_SYLLABUS_SPACES.some((s) => s.id === id),
};

function formatDurationCompact(totalSeconds: number): string {
  const mins = Math.max(0, Math.round(totalSeconds / 60));
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(remMins).padStart(2, '0')}m`;
  }
  return `${remMins}m`;
}

function formatDurationWords(totalSeconds: number): string {
  const mins = Math.max(0, Math.round(totalSeconds / 60));
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) {
    return `${hrs}h ${remMins}m`;
  }
  return `${remMins}m`;
}

function formatRelativeTime(isoString?: string): string {
  if (!isoString) return 'Ready when you are';
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return 'Recently active';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Last studied just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Last studied ${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Last studied ${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `Last studied ${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
}

export function LearningPathOverviewView({
  selectedSpaceId,
  activeUnitId,
  completedStories,
  studentAttempts,
  dailyStudyLog,
  extraActiveDates = [],
  onSelectCourseScope,
  onLaunchUnit,
  onOpenScorebook,
  assignedTasks,
  unseenNotificationCount = 0,
  onMarkNotificationsSeen,
  onOpenAssignment,
  onOpenAssignments,
  onRefreshAssignments,
}: LearningPathOverviewViewProps) {
  const sortedAssignments = useMemo(
    () => sortAssignmentsForBell(assignedTasks ?? []),
    [assignedTasks]
  );
  const courseSpaces = useMemo(
    () => DATABASE_SYLLABUS_SPACES.filter((s) => LEARNING_SPACE_IDS.has(s.id)),
    []
  );

  // Sequential progression map across ALL courses and lessons
  const { bySpaceId, orderedLearningSpaces } = useMemo(
    () => computeSyllabusProgressMap(completedStories, studentAttempts),
    [completedStories, studentAttempts]
  );

  // Course filter scope: defaults to active syllabus space (if unlocked), else 'pre_a1' or 'all'
  const [scopeId, setScopeId] = useState<string>(() => {
    if (LEARNING_SPACE_IDS.has(selectedSpaceId) && bySpaceId[selectedSpaceId]?.unlocked) {
      return selectedSpaceId;
    }
    return 'pre_a1';
  });

  // Keep scope synchronized if student switches to an unlocked course in the sidebar
  useEffect(() => {
    if (LEARNING_SPACE_IDS.has(selectedSpaceId) && bySpaceId[selectedSpaceId]?.unlocked) {
      setScopeId(selectedSpaceId);
    }
  }, [selectedSpaceId, bySpaceId]);

  // If the currently viewed scope somehow became locked (e.g. reset), fall back to 'pre_a1'
  useEffect(() => {
    if (scopeId !== 'all' && !bySpaceId[scopeId]?.unlocked) {
      setScopeId('pre_a1');
    }
  }, [scopeId, bySpaceId]);

  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isBellOpen, setIsBellOpen] = useState(false);

  // Favourite marked videos
  const [favouriteVideos, setFavouriteVideos] = useState<FavouriteVideoItem[]>(() =>
    getFavouriteVideos()
  );
  const [activePlayingVideo, setActivePlayingVideo] = useState<FavouriteVideoItem | null>(null);

  useEffect(() => {
    setFavouriteVideos(getFavouriteVideos());
    const unsubscribe = subscribeToFavouriteVideos((list) => {
      setFavouriteVideos(list);
    });
    return unsubscribe;
  }, []);

  const handleOpenFavouriteVideo = (fav: FavouriteVideoItem) => {
    setActivePlayingVideo(fav);
  };

  const handleRemoveFavourite = (idOrUrl: string) => {
    removeFavouriteVideo(idOrUrl);
  };

  const handleLaunchLessonFromVideo = (fav: FavouriteVideoItem) => {
    const target = resolveSyllabusTargetForFavourite(fav);
    if (target) {
      onLaunchUnit(target.space, target.unit, target.child);
    } else {
      const sp = DATABASE_SYLLABUS_SPACES.find((s) => s.id === fav.spaceId);
      if (sp && sp.units.length > 0) {
        onLaunchUnit(sp, sp.units[0]);
      }
    }
  };

  useEffect(() => {
    if (isBellOpen) onMarkNotificationsSeen?.();
  }, [isBellOpen, onMarkNotificationsSeen]);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCourseDropdownOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setIsBellOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeSpace = useMemo(
    () => (scopeId === 'all' ? null : courseSpaces.find((s) => s.id === scopeId) ?? courseSpaces[0]),
    [scopeId, courseSpaces]
  );

  // Build rows for "Your syllabus" + totals for KPI cards (strictly obeying sequential locks)
  const {
    rows,
    totalLessons,
    completedLessons,
    overallPercent,
    completedModulesCount,
    remainingModulesCount,
    remainingLessonsCount,
    pickupTarget,
  } = useMemo(() => {
    if (!activeSpace) {
      // 'all' courses mode: each of the 10 syllabus spaces is a module row
      const firstActiveUnlocked = orderedLearningSpaces.find((s) => s.unlocked && !s.allCompleted);
      const rows: EvaluatedModuleRow[] = orderedLearningSpaces.map((spState, idx) => {
        let status: EvaluatedModuleRow['status'] = 'Locked';
        if (spState.allCompleted) {
          status = 'Completed';
        } else if (spState.doneLessons > 0) {
          status = 'In progress';
        } else if (spState.unlocked) {
          status = firstActiveUnlocked?.space.id === spState.space.id ? 'In progress' : 'Not started';
        }
        return {
          id: spState.space.id,
          indexNumber: String(idx + 1).padStart(2, '0'),
          title: spState.space.displayName,
          subtitle: spState.lockedReason || spState.space.tag,
          doneLessons: spState.doneLessons,
          totalLessons: spState.totalLessons,
          status,
          unlocked: spState.unlocked,
          lockedReason: spState.lockedReason,
          isFolder: false,
          isCourseRow: true,
          space: spState.space,
          latestAttempt: spState.latestAttempt,
        };
      });

      const totalLessons = rows.reduce((s, r) => s + r.totalLessons, 0);
      const completedLessons = rows.reduce((s, r) => s + r.doneLessons, 0);
      const overallPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 1000) / 10 : 0;
      const completedModulesCount = rows.filter((r) => r.status === 'Completed').length;
      const remainingModulesCount = rows.length - completedModulesCount;
      const remainingLessonsCount = Math.max(0, totalLessons - completedLessons);

      // Next unlocked lesson across the sequential learning path
      const targetSpaceState = firstActiveUnlocked ?? orderedLearningSpaces[0];
      const targetFlat = targetSpaceState.nextUnlockedLesson;
      const targetUnit = targetFlat?.unit ?? targetSpaceState.space.units[0];
      const targetChild = targetFlat?.child;
      const lessonNum = (targetFlat?.flatIndex ?? 0) + 1;

      return {
        rows,
        totalLessons,
        completedLessons,
        overallPercent,
        completedModulesCount,
        remainingModulesCount,
        remainingLessonsCount,
        pickupTarget: {
          space: targetSpaceState.space,
          unit: targetUnit,
          child: targetChild,
          title:
            targetChild?.displayName ||
            targetChild?.name ||
            targetUnit?.displayName ||
            targetUnit?.name ||
            targetSpaceState.space.pickup.lesson,
          contextLabel: `${targetSpaceState.space.displayName} · Lesson ${lessonNum} of ${targetSpaceState.totalLessons}`,
          moduleCode: `${targetSpaceState.space.cefr.toUpperCase()} · ${targetSpaceState.space.displayName.toUpperCase()}`,
          progressPct: Math.round(targetSpaceState.percent),
          doneInScope: targetSpaceState.doneLessons,
          totalInScope: targetSpaceState.totalLessons,
          estimatedMinutes: Math.max(12, Math.min(30, Math.round(targetSpaceState.space.timeSpentMinutes || 15))),
          lastStudiedIso: targetSpaceState.latestAttempt?.timestamp ?? studentAttempts[0]?.timestamp,
          allDone: remainingLessonsCount === 0,
        },
      };
    }

    // Specific unlocked course selected: each unit inside activeSpace is a row in "Your syllabus"
    const spState = bySpaceId[activeSpace.id];
    const unitStates = spState?.units ?? [];
    const firstActiveUnitId = unitStates.find((u) => u.unlocked && !u.done)?.unit.id;

    const rows: EvaluatedModuleRow[] = unitStates.map((uState, idx) => {
      let status: EvaluatedModuleRow['status'] = 'Locked';
      if (uState.done) {
        status = 'Completed';
      } else if (uState.doneLessons > 0) {
        status = 'In progress';
      } else if (uState.unlocked) {
        status = firstActiveUnitId === uState.unit.id ? 'In progress' : 'Not started';
      }

      return {
        id: uState.unit.id,
        indexNumber: String(idx + 1).padStart(2, '0'),
        title: uState.unit.displayName || uState.unit.name,
        subtitle: uState.lockedReason || uState.unit.description,
        doneLessons: uState.doneLessons,
        totalLessons: uState.totalLessons,
        status,
        unlocked: uState.unlocked,
        lockedReason: uState.lockedReason,
        isFolder: uState.isFolder,
        isCourseRow: false,
        space: activeSpace,
        unit: uState.unit,
        childrenStatus: uState.children,
        latestAttempt: uState.attempt,
      };
    });

    const totalLessons = spState?.totalLessons ?? rows.reduce((s, r) => s + r.totalLessons, 0);
    const completedLessons = spState?.doneLessons ?? rows.reduce((s, r) => s + r.doneLessons, 0);
    const overallPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 1000) / 10 : 0;
    const completedModulesCount = rows.filter((r) => r.status === 'Completed').length;
    const remainingModulesCount = rows.length - completedModulesCount;
    const remainingLessonsCount = Math.max(0, totalLessons - completedLessons);

    const nextFlat = spState?.nextUnlockedLesson;
    const activeRow =
      rows.find((r) => r.id === nextFlat?.unit.id) ??
      rows.find((r) => r.status === 'In progress') ??
      rows[0];
    const pickupUnit = nextFlat?.unit ?? activeRow?.unit ?? activeSpace.units[0];
    const pickupChild = nextFlat?.child;
    const pickupIdx = (nextFlat?.flatIndex ?? 0) + 1;

    const scopeAttempts = studentAttempts.filter((a) => matchesSyllabusSpace(a, activeSpace));
    const doneInRow = activeRow?.doneLessons ?? 0;
    const totalInRow = activeRow?.totalLessons ?? 1;
    const rowPct = totalInRow > 0 ? Math.round((doneInRow / totalInRow) * 100) : 0;

    return {
      rows,
      totalLessons,
      completedLessons,
      overallPercent,
      completedModulesCount,
      remainingModulesCount,
      remainingLessonsCount,
      pickupTarget: {
        space: activeSpace,
        unit: pickupUnit,
        child: pickupChild,
        title:
          pickupChild?.displayName ||
          pickupChild?.name ||
          pickupUnit?.displayName ||
          pickupUnit?.name ||
          activeSpace.displayName,
        contextLabel: activeRow?.isFolder
          ? `Module ${activeRow.indexNumber} (${activeRow.title}) · Lesson ${pickupIdx} of ${totalLessons}`
          : `Module ${activeRow?.indexNumber || '01'} · Lesson ${pickupIdx} of ${totalLessons}`,
        moduleCode: `${activeSpace.cefr.toUpperCase()} · ${(activeRow?.title || activeSpace.displayName).toUpperCase()}`,
        progressPct: totalInRow > 1 ? rowPct : Math.round(overallPercent),
        doneInScope: completedLessons,
        totalInScope: totalLessons,
        estimatedMinutes: 15,
        lastStudiedIso: scopeAttempts[0]?.timestamp ?? studentAttempts[0]?.timestamp,
        allDone: remainingLessonsCount === 0,
      },
    };
  }, [activeSpace, bySpaceId, orderedLearningSpaces, studentAttempts]);

  // ── Study time analytics (Mon–Sun current week, Avg session, Total time, Streak) ──
  const analytics = useMemo(() => {
    const scopeAttempts = activeSpace
      ? studentAttempts.filter((a) => matchesSyllabusSpace(a, activeSpace))
      : studentAttempts;
    const attemptsForAvg = scopeAttempts.length > 0 ? scopeAttempts : studentAttempts;

    const avgSessionMinutes =
      attemptsForAvg.length > 0
        ? Math.max(
            1,
            Math.round(
              attemptsForAvg.reduce((sum, a) => sum + (a.timeSpentSeconds || 0), 0) /
                attemptsForAvg.length /
                60
            )
          )
        : 0;

    // Build date-indexed activity map combining dailyStudyLog, recorded attempts, and synced server dates
    const dayMap = buildStudyDayMap(dailyStudyLog, studentAttempts, extraActiveDates);

    // Compute Mon..Sun of current week
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dow = (todayMidnight.getDay() + 6) % 7; // Mon=0..Sun=6
    const weekStart = new Date(todayMidnight);
    weekStart.setDate(todayMidnight.getDate() - dow);

    const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const weeklyBars = dayLetters.map((letter, idx) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + idx);
      const key = toLocalDateKey(d);
      const rec = dayMap.get(key);
      const secs = (rec?.lessonSec ?? 0) + (rec?.reviewSec ?? 0);
      const mins = Math.round(secs / 60);
      return {
        key,
        letter,
        fullName: dayNames[idx],
        minutes: mins,
        seconds: secs,
        attempts: rec?.attemptsCount ?? 0,
        isToday: idx === dow,
      };
    });

    const thisWeekSeconds = weeklyBars.reduce((s, b) => s + b.seconds, 0);

    // Previous week seconds for % comparison
    let prevWeekSeconds = 0;
    for (let i = 1; i <= 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() - i);
      const rec = dayMap.get(toLocalDateKey(d));
      if (rec) prevWeekSeconds += rec.lessonSec + rec.reviewSec;
    }

    const weekDeltaPct =
      prevWeekSeconds > 0
        ? Math.round(((thisWeekSeconds - prevWeekSeconds) / prevWeekSeconds) * 100)
        : null;

    const maxBarMinutes = Math.max(60, ...weeklyBars.map((b) => b.minutes));
    const yTop = Math.ceil(maxBarMinutes / 30) * 30;
    const yMid = Math.round(yTop / 2);

    const peakBarMinutes = Math.max(0, ...weeklyBars.map((b) => b.minutes));

    // Calculate Total Invested time (lessons vs quizzes/review)
    let totalLessonSec = 0;
    let totalReviewSec = 0;
    for (const rec of dayMap.values()) {
      totalLessonSec += rec.lessonSec;
      totalReviewSec += rec.reviewSec;
    }
    const totalInvestedSec = totalLessonSec + totalReviewSec;
    const lessonSharePct =
      totalInvestedSec > 0 ? Math.round((totalLessonSec / totalInvestedSec) * 100) : 70;

    // Streak calculation (consecutive days ending today or yesterday)
    const streakDays = computeConsecutiveDayStreak(dayMap, now);
    const streakSubtitle = formatStreakSubtitle(streakDays);

    return {
      avgSessionMinutes,
      weeklyBars,
      thisWeekSeconds,
      weekDeltaPct,
      yTop,
      yMid,
      peakBarMinutes,
      totalLessonSec,
      totalReviewSec,
      totalInvestedSec,
      lessonSharePct,
      streakDays,
      streakSubtitle,
    };
  }, [activeSpace, dailyStudyLog, studentAttempts, extraActiveDates]);

  const currentCourseLabel = activeSpace ? activeSpace.displayName : 'All Language Lab Courses';
  const currentCourseSubtitle = activeSpace
    ? activeSpace.description
    : 'A clear path across all 10 Language Lab CEFR levels and specialized studios.';

  const nextMilestoneRow =
    rows.find((r) => r.status === 'In progress') ?? rows.find((r) => r.status === 'Not started');

  const recentNotifications = useMemo(() => {
    const items: { id: string; title: string; detail: string; action?: () => void }[] = [];
    for (const att of studentAttempts.slice(0, 2)) {
      items.push({
        id: att.attemptId,
        title: `${att.topicName} · ${att.percentage}%`,
        detail: `${att.spaceName} · ${att.formattedDate}`,
        action: onOpenScorebook,
      });
    }
    if (pickupTarget.unit) {
      items.push({
        id: 'next_lesson_nudge',
        title: `Up next: ${pickupTarget.title}`,
        detail: pickupTarget.contextLabel,
        action: () => onLaunchUnit(pickupTarget.space, pickupTarget.unit, pickupTarget.child),
      });
    }
    return items;
  }, [studentAttempts, pickupTarget, onLaunchUnit, onOpenScorebook]);

  const formattedOverallPct =
    Number.isInteger(overallPercent) ? `${overallPercent}%` : `${overallPercent.toFixed(1)}%`;

  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-[#f7f9f8] px-6 sm:px-8 py-6">
      <div className="mx-auto max-w-[1260px] space-y-5">
        {/* ── TOP HERO BAR (Excludes sidebar; Portal course switcher + updates bell) ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6d7b74]">
              MY LEARNING / OVERVIEW
            </p>
            <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight text-[#16211c] leading-tight">
              Small steps. Real progress.
            </h1>
            <p className="mt-1 text-sm text-[#68756f]">
              Here&apos;s where you are — and what&apos;s next on your learning journey.
            </p>
          </div>

          {/* Top-right Course Selector + Bell */}
          <div className="flex items-center gap-2.5">
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setIsCourseDropdownOpen((p) => !p)}
                aria-expanded={isCourseDropdownOpen}
                aria-haspopup="listbox"
                className="flex items-center justify-between gap-4 rounded-xl border border-[#dfe6e2] bg-white px-4 py-2 text-xs font-semibold text-[#192620] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:border-[#bfd0c7] transition-colors min-w-[210px]"
              >
                <span className="truncate">{currentCourseLabel}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#64726b] shrink-0 transition-transform ${
                    isCourseDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCourseDropdownOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#dfe6e2] bg-white p-1.5 shadow-lg z-40 max-h-[380px] overflow-y-auto"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setScopeId('all');
                      setExpandedRowId(null);
                      setIsCourseDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                      scopeId === 'all'
                        ? 'bg-[#eaf4ef] font-bold text-[#0e5a40]'
                        : 'font-medium text-[#24322b] hover:bg-[#f4f7f5]'
                    }`}
                  >
                    <span className="truncate">All Language Lab Courses</span>
                    <span className="rounded-full bg-white/90 border border-[#dce6e0] px-2 py-0.5 text-[10px] font-bold text-student-primary">
                      10 paths
                    </span>
                  </button>

                  <div className="my-1 border-t border-[#eef2ef]" />

                  {orderedLearningSpaces.map(({ space, doneLessons, totalLessons: tLessons, percent: pct, unlocked, lockedReason }) => {
                    const isSelected = scopeId === space.id;
                    return (
                      <button
                        key={space.id}
                        type="button"
                        disabled={!unlocked}
                        title={unlocked ? space.displayName : lockedReason}
                        onClick={() => {
                          if (!unlocked) return;
                          setScopeId(space.id);
                          setExpandedRowId(null);
                          onSelectCourseScope(space.id);
                          setIsCourseDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                          !unlocked
                            ? 'opacity-55 cursor-not-allowed bg-[#fafcfb] text-[#84918b]'
                            : isSelected
                              ? 'bg-[#eaf4ef] font-bold text-[#0e5a40]'
                              : 'font-medium text-[#24322b] hover:bg-[#f4f7f5]'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          {!unlocked && <Lock className="h-3.5 w-3.5 shrink-0 text-[#8c9791]" />}
                          <div className="min-w-0">
                            <div className="truncate">{space.displayName}</div>
                            <div className="text-[10px] text-[#75837c] font-normal">
                              {space.cefr} · {doneLessons}/{tLessons} lessons
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            !unlocked
                              ? 'bg-[#eff2f0] text-[#7c8782]'
                              : pct >= 100
                                ? 'bg-[#d8efe4] text-[#0f6448]'
                                : pct > 0
                                  ? 'bg-[#e6f3ec] text-student-primary'
                                  : 'bg-[#f1f4f2] text-[#75837c]'
                          }`}
                        >
                          {!unlocked
                            ? 'Locked'
                            : Number.isInteger(pct)
                              ? `${pct}%`
                              : `${pct.toFixed(0)}%`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notification Bell Popover */}
            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !isBellOpen;
                  setIsBellOpen(next);
                  if (next) {
                    onMarkNotificationsSeen?.();
                    onRefreshAssignments?.();
                  }
                }}
                aria-label="Learning notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#dfe6e2] bg-white text-[#526059] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#f4f7f5] transition-colors"
                title="Teacher assignments & recent activity"
              >
                <Bell className="h-4 w-4" />
                {unseenNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-student-primary px-1 text-[10px] font-bold text-white">
                    {unseenNotificationCount}
                  </span>
                )}
              </button>

              {isBellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#dfe6e2] bg-white p-3 shadow-lg z-40 space-y-2.5 max-h-96 overflow-y-auto">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-[#16211c]">Learning Updates</span>
                    <span className="text-[10px] font-semibold text-student-primary">Live Portal Sync</span>
                  </div>
                  {sortedAssignments.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-student-primary">
                          Teacher Assignments ({sortedAssignments.length})
                        </span>
                        {onOpenAssignments && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsBellOpen(false);
                              onOpenAssignments();
                            }}
                            className="text-[10px] font-semibold text-student-primary hover:underline"
                          >
                            View all
                          </button>
                        )}
                      </div>
                      {sortedAssignments.map((row) => (
                        <AssignmentNotificationRow
                          key={row.assignment.id}
                          row={row}
                          variant="emerald"
                          onSelect={() => {
                            onMarkNotificationsSeen?.();
                            setIsBellOpen(false);
                            if (onOpenAssignment) onOpenAssignment(row.assignment.id);
                            else onOpenAssignments?.();
                          }}
                        />
                      ))}
                    </div>
                  )}
                  {recentNotifications.length > 0 && (
                    <div className="space-y-1.5">
                      {sortedAssignments.length > 0 && (
                        <div className="px-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#6d7b74]">
                          Recent Activity
                        </div>
                      )}
                      {recentNotifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setIsBellOpen(false);
                            item.action?.();
                          }}
                          className="flex w-full flex-col rounded-xl border border-[#eef2ef] bg-[#f9fbfa] px-3 py-2 text-left hover:border-[#bfd8cb] hover:bg-[#eff7f3] transition-colors"
                        >
                          <span className="text-xs font-bold text-[#16211c] truncate">{item.title}</span>
                          <span className="text-[11px] text-[#6d7b74] truncate">{item.detail}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── ROW 1: 4 KPI SUMMARY CARDS ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* KPI 1: Overall Progress */}
          <div className="rounded-2xl border border-[#e2e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <span className="text-xs font-medium text-[#68756f]">Overall progress</span>
            <div className="my-2.5 flex items-center gap-3">
              <span className="text-[28px] font-bold tracking-tight text-student-primary leading-none">
                {formattedOverallPct}
              </span>
              <div className="h-1.5 flex-1 max-w-[100px] overflow-hidden rounded-full bg-[#e6eeea]">
                <div
                  className="h-full rounded-full bg-student-primary transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, overallPercent))}%` }}
                />
              </div>
            </div>
            <span className="text-[11px] text-[#78857e]">
              {completedLessons} of {totalLessons} lessons completed
            </span>
          </div>

          {/* KPI 2: Syllabus Completed */}
          <div className="rounded-2xl border border-[#e2e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <span className="text-xs font-medium text-[#68756f]">Syllabus completed</span>
            <div className="my-2.5 text-[28px] font-bold tracking-tight text-[#16211c] leading-none">
              {completedModulesCount} / {rows.length}
            </div>
            <span className="text-[11px] text-[#78857e]">modules completed</span>
          </div>

          {/* KPI 3: Remaining to Learn */}
          <div className="rounded-2xl border border-[#e2e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <span className="text-xs font-medium text-[#68756f]">Remaining to learn</span>
            <div className="my-2.5 text-[28px] font-bold tracking-tight text-[#16211c] leading-none">
              {remainingLessonsCount} {remainingLessonsCount === 1 ? 'lesson' : 'lessons'}
            </div>
            <span className="text-[11px] text-[#78857e]">
              across {remainingModulesCount} {remainingModulesCount === 1 ? 'module' : 'modules'}
            </span>
          </div>

          {/* KPI 4: Avg Lesson Study Time */}
          <div className="rounded-2xl border border-[#e2e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <span className="text-xs font-medium text-[#68756f]">Avg. lesson study time</span>
            <div className="my-2.5 text-[28px] font-bold tracking-tight text-[#16211c] leading-none">
              {analytics.avgSessionMinutes} min
            </div>
            <span className="text-[11px] text-[#78857e]">per study session</span>
          </div>
        </div>

        {/* ── ROW 2: PICK UP WHERE YOU LEFT (LEFT) + WEEKLY STUDY TIME (RIGHT) ──── */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Dark Pine Featured Resume Card (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl bg-[#133b2d] p-6 text-white shadow-sm flex flex-col justify-between sm:flex-row gap-6">
            <div className="flex-1 flex flex-col justify-between space-y-5 min-w-0">
              <div className="space-y-2.5">
                <span className="inline-block rounded-md bg-[#235040] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9ec9b8]">
                  PICK UP WHERE YOU LEFT
                </span>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
                  {pickupTarget.title}
                </h2>
                <p className="text-xs text-[#9cb8ad]">{pickupTarget.contextLabel}</p>
              </div>

              <div className="space-y-2.5 max-w-md">
                <div className="flex items-center gap-4 text-xs text-[#b8cfc6]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5 text-[#8cc2ac]" />
                    <span>{pickupTarget.estimatedMinutes} min lesson</span>
                  </span>
                  <span className="text-[#9cb8ad]">
                    {pickupTarget.allDone
                      ? 'All lessons completed'
                      : `${remainingLessonsCount} lesson${remainingLessonsCount === 1 ? '' : 's'} left`}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#245342]">
                  <div
                    className="h-full rounded-full bg-[#64c9a1] transition-all duration-500"
                    style={{ width: `${Math.max(4, pickupTarget.progressPct)}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (pickupTarget.unit) {
                      onLaunchUnit(pickupTarget.space, pickupTarget.unit, pickupTarget.child);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#c2e6d6] px-4 py-2.5 text-xs font-bold text-[#103628] shadow-xs hover:bg-[#d5f2e4] transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>
                    {pickupTarget.allDone
                      ? 'Review lesson'
                      : completedLessons > 0
                        ? 'Continue lesson'
                        : 'Start lesson'}
                  </span>
                </button>
                <span className="text-xs text-[#95b1a5]">
                  {formatRelativeTime(pickupTarget.lastStudiedIso)}
                </span>
              </div>
            </div>

            {/* Right Interactive Lesson Preview Card */}
            <div className="sm:w-[250px] shrink-0 rounded-xl border border-[#2d5d4b] bg-[#1e4a3a] p-4 flex flex-col justify-between min-h-[165px] relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-[0.09em] text-[#8ab4a3] truncate">
                  {pickupTarget.space.cefr} LAB LESSON
                </span>
                <BookOpen className="h-3.5 w-3.5 text-[#75a592]" />
              </div>

              {/* Stylized UI preview matching Figma card */}
              <div className="relative my-3 space-y-2.5">
                <div className="h-2.5 w-3/4 rounded-full bg-[#b7decb]/85" />
                <div className="h-2 w-1/2 rounded-full bg-[#639882]/70" />
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="h-14 rounded-lg bg-[#8ec2ab]/45" />
                  <div className="space-y-2">
                    <div className="h-6 rounded-md bg-[#74ab93]/45" />
                    <div className="h-6 rounded-md bg-[#5e927c]/45" />
                  </div>
                </div>

                {/* Centered White Play Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    if (pickupTarget.unit) {
                      onLaunchUnit(pickupTarget.space, pickupTarget.unit, pickupTarget.child);
                    }
                  }}
                  aria-label={`Open ${pickupTarget.title}`}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#133b2d] shadow-md hover:scale-105 transition-transform cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                </button>
              </div>

              <span className="text-[9px] font-semibold uppercase tracking-[0.07em] text-[#8ab4a3] truncate">
                {pickupTarget.moduleCode}
              </span>
            </div>
          </div>

          {/* Weekly Study Time Card (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl border border-[#e2e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#16211c]">Study time</h3>
                <span className="text-xs font-medium text-[#78857e]">This week</span>
              </div>

              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tracking-tight text-[#16211c]">
                  {formatDurationWords(analytics.thisWeekSeconds)}
                </span>
                <span className="text-xs font-semibold text-student-primary">
                  {analytics.weekDeltaPct === null
                    ? analytics.thisWeekSeconds > 0
                      ? 'Active this week'
                      : 'Ready to start'
                    : `${analytics.weekDeltaPct >= 0 ? '↑' : '↓'} ${Math.abs(analytics.weekDeltaPct)}% vs last week`}
                </span>
              </div>
            </div>

            {/* Mon–Sun Vertical Bar Chart */}
            <div className="mt-4">
              <div className="relative h-28 flex items-end gap-2 pl-7">
                {/* Y-Axis Labels & Hairline Grid */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  {[analytics.yTop, analytics.yMid, 0].map((tick) => (
                    <div key={tick} className="flex items-center">
                      <span className="w-6 text-right pr-1.5 text-[10px] text-[#94a09a]">
                        {tick}
                      </span>
                      <div className="flex-1 border-b border-dashed border-[#eef2ef]" />
                    </div>
                  ))}
                </div>

                {/* 7 Day Bars */}
                <div className="relative z-10 flex w-full items-end justify-between gap-2 h-full pt-2">
                  {analytics.weeklyBars.map((bar, idx) => {
                    const heightPct =
                      bar.minutes > 0 ? Math.max(14, Math.min(100, (bar.minutes / analytics.yTop) * 100)) : 4;
                    const isPeak =
                      bar.minutes > 0 &&
                      (bar.minutes === analytics.peakBarMinutes || bar.isToday);
                    return (
                      <div
                        key={bar.key}
                        onMouseEnter={() => setHoveredDayIndex(idx)}
                        onMouseLeave={() => setHoveredDayIndex(null)}
                        className="relative flex-1 flex flex-col items-center justify-end h-full group"
                      >
                        {hoveredDayIndex === idx && (
                          <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#16211c] px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm z-20">
                            {bar.fullName.slice(0, 3)}: {bar.minutes}m
                          </div>
                        )}
                        <div
                          className={`w-full max-w-[20px] rounded-t-md transition-all duration-300 ${
                            bar.minutes === 0
                              ? 'bg-[#e7eeea]'
                              : isPeak
                                ? 'bg-student-primary'
                                : 'bg-[#b5dbca] group-hover:bg-[#8ec9ae]'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Day Letters Row */}
              <div className="mt-1.5 flex items-center justify-between gap-2 pl-7">
                {analytics.weeklyBars.map((bar) => (
                  <span
                    key={bar.key}
                    className={`flex-1 text-center text-[10px] font-semibold ${
                      bar.isToday ? 'text-student-primary' : 'text-[#84918b]'
                    }`}
                  >
                    {bar.letter}
                  </span>
                ))}
              </div>

              <p className="mt-2.5 text-[10px] text-[#84918b]">
                Minutes spent learning · Mon–Sun
              </p>
            </div>
          </div>
        </div>

        {/* ── ROW 3: YOUR SYLLABUS (LEFT) + YOUR LEARNING RHYTHM (RIGHT) ───────── */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Your Syllabus Card (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl border border-[#e2e8e4] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#16211c]">Your syllabus</h3>
                  <p className="mt-0.5 text-xs text-[#68756f] line-clamp-1">
                    {currentCourseSubtitle}
                  </p>
                </div>

                {/* Legend Dots */}
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 text-student-primary">
                    <span className="h-2 w-2 rounded-full bg-student-primary" />
                    <span>{completedModulesCount} completed</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#78857e]">
                    <span className="h-2 w-2 rounded-full bg-[#c4ceca]" />
                    <span>{remainingModulesCount} remaining</span>
                  </span>
                </div>
              </div>

              {/* Table Columns Header */}
              <div className="mt-5 grid grid-cols-12 items-center border-b border-[#eef2ef] px-3 pb-2.5 text-[10px] font-bold uppercase tracking-wider text-[#84918b]">
                <div className="col-span-6 sm:col-span-7">MODULE</div>
                <div className="col-span-2 text-center">LESSONS</div>
                <div className="col-span-3 sm:col-span-2 text-center">STATUS</div>
                <div className="col-span-1" />
              </div>

              {/* Syllabus Rows */}
              <div className="mt-1.5 space-y-1">
                {rows.map((row) => {
                  const isInProgress = row.status === 'In progress';
                  const isCompleted = row.status === 'Completed';
                  const isLocked = row.status === 'Locked' || !row.unlocked;
                  const isExpanded = expandedRowId === row.id;
                  const canInteractRow = row.isFolder || !isLocked;

                  return (
                    <div key={row.id}>
                      <button
                        type="button"
                        disabled={!canInteractRow}
                        title={isLocked ? row.lockedReason : row.title}
                        onClick={() => {
                          if (row.isFolder) {
                            setExpandedRowId((prev) => (prev === row.id ? null : row.id));
                            return;
                          }
                          if (isLocked) return;
                          if (row.isCourseRow) {
                            setScopeId(row.space.id);
                            setExpandedRowId(null);
                            onSelectCourseScope(row.space.id);
                            return;
                          }
                          if (row.unit) {
                            onLaunchUnit(row.space, row.unit);
                          }
                        }}
                        className={`grid w-full grid-cols-12 items-center rounded-xl px-3 py-2.5 text-left transition-all ${
                          !canInteractRow
                            ? 'cursor-not-allowed opacity-65 bg-[#fafcfb] border border-transparent'
                            : isLocked
                              ? 'cursor-pointer opacity-75 bg-[#fafcfb] border border-transparent hover:bg-[#f2f5f3]'
                              : isInProgress
                                ? 'cursor-pointer border border-[#c6e2d5] bg-[#ebf5f0] hover:bg-[#e1f1e9]'
                                : 'cursor-pointer border border-transparent hover:bg-[#f6f9f7]'
                        }`}
                      >
                        {/* Module Name & Status Icon */}
                        <div className="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0 pr-2">
                          {isCompleted ? (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e3f3eb] text-student-primary">
                              <Check className="h-3 w-3 stroke-[2.75]" />
                            </span>
                          ) : isLocked ? (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eff2f0] text-[#8c9791]">
                              <Lock className="h-3 w-3" />
                            </span>
                          ) : (
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center text-[11px] font-semibold ${
                                isInProgress ? 'text-[#0e5a40] font-bold' : 'text-[#9aa59f]'
                              }`}
                            >
                              {row.indexNumber}
                            </span>
                          )}
                          <div className="min-w-0">
                            <span
                              className={`block truncate text-xs ${
                                isLocked
                                  ? 'font-medium text-[#7b8680]'
                                  : isInProgress
                                    ? 'font-bold text-[#0f523b]'
                                    : isCompleted
                                      ? 'font-medium text-[#24322b]'
                                      : 'font-medium text-[#4e5b54]'
                              }`}
                            >
                              {row.title}
                            </span>
                            {isLocked && row.lockedReason && (
                              <span className="block truncate text-[10px] text-[#8d9892]">
                                {row.lockedReason}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Lessons Ratio */}
                        <div
                          className={`col-span-2 text-center text-xs font-medium ${
                            isInProgress ? 'font-semibold text-[#125d43]' : 'text-[#68756f]'
                          }`}
                        >
                          {row.doneLessons} / {row.totalLessons}
                        </div>

                        {/* Status Badge */}
                        <div className="col-span-3 sm:col-span-2 flex justify-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              isCompleted
                                ? 'bg-[#e6f4ed] text-[#177254]'
                                : isInProgress
                                  ? 'bg-[#c4e5d6] text-[#0d583e]'
                                  : isLocked
                                    ? 'bg-[#eff2f0] text-[#7c8782]'
                                    : 'bg-[#eff2f0] text-[#6d7973]'
                            }`}
                          >
                            {isLocked && <Lock className="h-2.5 w-2.5" />}
                            {row.status}
                          </span>
                        </div>

                        {/* Right Chevron / Lock */}
                        <div className="col-span-1 flex justify-end text-[#84918b]">
                          {row.isFolder ? (
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? 'rotate-180 text-student-primary' : ''
                              }`}
                            />
                          ) : isLocked ? (
                            <Lock className="h-3.5 w-3.5 text-[#9ca7a1]" />
                          ) : (
                            <ChevronRight
                              className={`h-4 w-4 ${isInProgress ? 'text-[#0e5a40]' : ''}`}
                            />
                          )}
                        </div>
                      </button>

                      {/* Expanded Sub-lessons Accordion (for Folder Units like A1 Foundation) */}
                      {row.isFolder && isExpanded && row.childrenStatus && (
                        <div className="mx-3 mt-1 mb-2 rounded-xl border border-[#e3eae6] bg-[#fafcfb] p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {row.childrenStatus.map((ch) => (
                            <button
                              key={ch.item.id}
                              type="button"
                              disabled={!ch.unlocked}
                              title={ch.unlocked ? ch.item.displayName || ch.item.name : ch.lockedReason}
                              onClick={() => {
                                if (!ch.unlocked) return;
                                if (row.unit) {
                                  onLaunchUnit(row.space, row.unit, ch.item);
                                }
                              }}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all ${
                                !ch.unlocked
                                  ? 'border-[#e8eeea] bg-[#f5f8f6] opacity-65 cursor-not-allowed'
                                  : 'border-[#e5ece8] bg-white hover:border-student-primary/50 hover:bg-[#f4faf7] cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {ch.done ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-student-primary shrink-0" />
                                ) : !ch.unlocked ? (
                                  <Lock className="h-3.5 w-3.5 text-[#96a19b] shrink-0" />
                                ) : (
                                  <span className="h-2 w-2 rounded-full bg-student-primary shrink-0 ml-0.5 mr-1" />
                                )}
                                <span
                                  className={`truncate text-xs font-semibold ${
                                    !ch.unlocked ? 'text-[#7c8782]' : 'text-[#223029]'
                                  }`}
                                >
                                  {ch.item.displayName || ch.item.name}
                                </span>
                              </div>
                              <span
                                className={`shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                  ch.done
                                    ? 'bg-[#e6f4ed] text-[#177254]'
                                    : !ch.unlocked
                                      ? 'bg-[#eaeeec] text-[#7c8782]'
                                      : 'bg-[#133b2d] text-white'
                                }`}
                              >
                                {ch.done ? (
                                  <>
                                    <RotateCcw className="h-2.5 w-2.5" />
                                    Revisit
                                  </>
                                ) : !ch.unlocked ? (
                                  <>
                                    <Lock className="h-2.5 w-2.5" />
                                    Locked
                                  </>
                                ) : (
                                  'Start'
                                )}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2ef] pt-3 text-[11px] text-[#84918b]">
              <span>
                {totalLessons} lessons · {rows.length} modules · Learn at your own pace
              </span>
              {activeSpace && activeSpace.units.some((u) => u.children && u.children.length > 0) && (
                <span>Click any module row to expand and launch lessons</span>
              )}
            </div>
          </div>

          {/* Your Learning Rhythm Card (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl border border-[#e2e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-sm font-bold text-[#16211c]">Your learning rhythm</h3>
              <p className="mt-0.5 text-xs text-[#68756f]">A little consistency goes a long way.</p>

              {/* Warm Streak Box */}
              <div className="mt-4 rounded-xl border border-[#efdfc8] bg-[#f7efe3] p-4 flex items-center gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#efe2cd] text-[#9b611e]">
                  <Zap className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-base font-bold text-[#8a5116] leading-tight">
                    {analytics.streakDays}-day streak
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#a3743f] leading-snug">
                    {analytics.streakSubtitle}
                  </p>
                </div>
              </div>

              {/* Total Time Invested */}
              <div className="mt-5 pt-4 border-t border-[#eef2ef]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#78857e]">
                  TOTAL TIME INVESTED
                </span>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-[#16211c]">
                    {formatDurationCompact(analytics.totalInvestedSec)}
                  </span>
                  <span className="text-xs text-[#78857e]">across your completed lessons</span>
                </div>

                {/* Stacked Progress Bar */}
                <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-[#e6eeea] gap-0.5">
                  <div
                    className="h-full bg-student-primary rounded-l-full transition-all duration-500"
                    style={{ width: `${analytics.totalInvestedSec > 0 ? analytics.lessonSharePct : 65}%` }}
                  />
                  <div
                    className="h-full bg-[#97cdb6] rounded-r-full transition-all duration-500"
                    style={{
                      width: `${analytics.totalInvestedSec > 0 ? Math.max(0, 100 - analytics.lessonSharePct) : 35}%`,
                    }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#68756f]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-student-primary" />
                    <span>Lessons</span>
                    <strong className="text-[#16211c] font-bold ml-1">
                      {formatDurationWords(analytics.totalLessonSec)}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#97cdb6]" />
                    <span>Tests &amp; review</span>
                    <strong className="text-[#16211c] font-bold ml-1">
                      {formatDurationWords(analytics.totalReviewSec)}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Favourite Marked Videos (Scrollable Div) */}
              <div className="mt-5 pt-4 border-t border-[#eef2ef]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#78857e] flex items-center gap-1.5">
                    <Bookmark className="h-3 w-3 text-student-primary fill-student-primary" />
                    <span>FAVOURITE VIDEOS</span>
                  </span>
                  {favouriteVideos.length > 0 && (
                    <span className="rounded-full bg-student-soft px-2 py-0.5 text-[10px] font-bold text-student-primary">
                      {favouriteVideos.length} marked
                    </span>
                  )}
                </div>

                {favouriteVideos.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#dce4e0] bg-[#f8faf9] p-3 text-center">
                    <p className="text-xs font-semibold text-[#78857e]">
                      No favourite videos marked yet.
                    </p>
                    <p className="text-[10px] text-[#9aa7a0] mt-0.5">
                      Click "Favourite" below any lesson video to save it here.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                    {favouriteVideos.map((fav) => (
                      <div
                        key={fav.id || fav.videoUrl}
                        className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#e2e8e4] bg-white p-2.5 hover:border-student-primary hover:bg-student-soft/25 transition-all shadow-card"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenFavouriteVideo(fav)}
                          className="flex flex-1 items-center gap-2.5 text-left min-w-0 cursor-pointer"
                          title={`Click to open and play ${fav.title || fav.lessonTitle}`}
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-soft text-student-primary group-hover:bg-student-primary group-hover:text-white transition-colors">
                            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-[#16211c] group-hover:text-student-primary transition-colors">
                              {fav.title || fav.lessonTitle || 'Lesson Video'}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#78857e]">
                              {fav.levelBadge && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.2 font-semibold text-slate-700">
                                  {fav.levelBadge}
                                </span>
                              )}
                              <span className="truncate">{fav.lessonTitle}</span>
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenFavouriteVideo(fav)}
                            className="rounded-lg bg-student-soft hover:bg-student-soft text-student-primary px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                            title="Play Video"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>Play</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveFavourite(fav.id || fav.videoUrl);
                            }}
                            className="rounded-lg p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remove from favourites"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Next Milestone */}
            <div className="pt-4 border-t border-[#eef2ef]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#78857e]">
                NEXT MILESTONE
              </span>
              {nextMilestoneRow ? (
                <>
                  <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-[#16211c]">
                    <span>{nextMilestoneRow.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#68756f] leading-relaxed">
                    Finish {nextMilestoneRow.title} ({nextMilestoneRow.totalLessons - nextMilestoneRow.doneLessons}{' '}
                    lesson{nextMilestoneRow.totalLessons - nextMilestoneRow.doneLessons === 1 ? '' : 's'} remaining) to
                    move one step closer.
                  </p>
                </>
              ) : (
                <>
                  <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-student-primary">
                    <Sparkles className="h-4 w-4" />
                    <span>Course Path Completed!</span>
                  </div>
                  <p className="mt-1 text-xs text-[#68756f] leading-relaxed">
                    Every module in {currentCourseLabel} is complete. Switch courses above to advance further.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Active Favourite Video Player Modal */}
      <VideoPlayerModal
        video={activePlayingVideo}
        isOpen={Boolean(activePlayingVideo)}
        onClose={() => setActivePlayingVideo(null)}
        onLaunchLesson={handleLaunchLessonFromVideo}
      />
    </main>
  );
}

