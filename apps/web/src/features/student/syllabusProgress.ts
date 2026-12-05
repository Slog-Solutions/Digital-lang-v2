import { DATABASE_SYLLABUS_SPACES, PRE_A1_STORIES } from './content/english-lab-content';
import type { SyllabusNodeItem, SyllabusSpace } from './content/types/syllabus-data';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   DATABASE_SYLLABUS_SPACES,
//   PRE_A1_STORIES,
//   type SyllabusNodeItem,
//   type SyllabusSpace,
// } from './syllabus-data';

export interface ProgressAttemptLike {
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

export const UNLOCK_ALL_SYLLABUS = true;

// The syllabus now loads from the server after this module loads, so the set
// is read at call time instead of being built once. Original:
// export const ALWAYS_UNLOCKED_SPACE_IDS = new Set(
//   DATABASE_SYLLABUS_SPACES.map((s) => s.id)
// );
export const ALWAYS_UNLOCKED_SPACE_IDS: Pick<ReadonlySet<string>, 'has'> = {
  has: (id: string) => DATABASE_SYLLABUS_SPACES.some((s) => s.id === id),
};

export function matchesSyllabusSpace(
  attempt: ProgressAttemptLike,
  space: SyllabusSpace
): boolean {
  const aSpace = (attempt.spaceId || '').toLowerCase();
  const aName = (attempt.spaceName || '').toLowerCase();
  return (
    attempt.spaceId === space.id ||
    attempt.spaceId === space.slug ||
    (space.sidebarLabel
      ? aSpace.includes(space.sidebarLabel.toLowerCase()) ||
        aName.includes(space.sidebarLabel.toLowerCase())
      : false) ||
    (space.displayName ? aName === space.displayName.toLowerCase() : false) ||
    (space.id === '10_grammar_and_test_bank' && aSpace === '04_grammer_and_test_bank')
  );
}

export function findUnitAttempt<T extends ProgressAttemptLike>(
  space: SyllabusSpace,
  unit: SyllabusNodeItem,
  attempts: T[]
): T | undefined {
  const unitName = (unit.displayName || unit.name).toLowerCase();
  const rawName = unit.name.toLowerCase();

  if (space.id === 'pre_a1') {
    if (unit.id === '01_pt_reading' || unit.action?.type === 'sentence_reading') {
      return attempts.find(
        (a) =>
          a.spaceId === 'pre_a1' &&
          (a.attemptId.startsWith('01_pt_reading_') ||
            a.topicName.toLowerCase().includes('60 progressive'))
      );
    }
    const matchedStory = PRE_A1_STORIES.find(
      (s) =>
        unit.action?.storyId === s.id ||
        unit.id === `story_${s.id}` ||
        rawName.includes(s.id.split('_')[0] ?? '')
    );
    if (matchedStory) {
      return attempts.find(
        (a) =>
          a.spaceId === 'pre_a1' &&
          (a.attemptId.includes(matchedStory.id) ||
            a.topicName.toLowerCase().includes(matchedStory.title.toLowerCase()) ||
            a.unitName.toLowerCase().includes(matchedStory.title.toLowerCase()))
      );
    }
  }

  return attempts.find((a) => {
    if (!matchesSyllabusSpace(a, space)) return false;
    const aUnit = (a.unitName || '').toLowerCase();
    const aTopic = (a.topicName || '').toLowerCase();
    return (
      a.attemptId.includes(unit.id) ||
      aUnit === unitName ||
      aTopic === rawName ||
      aUnit.includes(unitName) ||
      unitName.includes(aUnit) ||
      aTopic.includes(rawName)
    );
  });
}

export function isLeafUnitDone<T extends ProgressAttemptLike>(
  space: SyllabusSpace,
  unit: SyllabusNodeItem,
  completedStories: string[],
  attempts: T[]
): { done: boolean; attempt?: T } {
  const attempt = findUnitAttempt(space, unit, attempts);

  if (space.id === 'pre_a1') {
    if (unit.id === '01_pt_reading' || unit.action?.type === 'sentence_reading') {
      const done =
        completedStories.includes('01_pt_reading') ||
        completedStories.includes('sentence_reading') ||
        Boolean(attempt);
      return { done, attempt };
    }
    const matchedStory = PRE_A1_STORIES.find(
      (s) =>
        unit.action?.storyId === s.id ||
        unit.id === `story_${s.id}` ||
        unit.name.toLowerCase().includes(s.id.split('_')[0] ?? '')
    );
    const done = Boolean(
      (matchedStory &&
        (completedStories.includes(matchedStory.id) ||
          completedStories.includes(`story_${matchedStory.id}`))) ||
        completedStories.includes(unit.id) ||
        attempt
    );
    return { done, attempt };
  }

  if (
    space.id === '09_reading_and_listening_lab' ||
    space.sidebarLabel === 'Reading_Listening_Lab'
  ) {
    const isActiveListening =
      unit.id.includes('active_listening') || unit.name.toLowerCase().includes('active');
    const done =
      completedStories.includes(unit.id) ||
      completedStories.includes(`lesson_${unit.id}`) ||
      (isActiveListening
        ? completedStories.includes('09_active_listening') ||
          completedStories.includes('lesson_09_active_listening')
        : completedStories.includes('09_read_up_speed_up') ||
          completedStories.includes('lesson_09_read_up_speed_up')) ||
      Boolean(attempt);
    return { done, attempt };
  }

  const done =
    completedStories.includes(unit.id) ||
    completedStories.includes(`lesson_${unit.id}`) ||
    completedStories.includes(unit.name) ||
    Boolean(attempt);

  return { done, attempt };
}

export interface FlattenedLessonState<T extends ProgressAttemptLike = ProgressAttemptLike> {
  unit: SyllabusNodeItem;
  child?: SyllabusNodeItem;
  leaf: SyllabusNodeItem;
  done: boolean;
  unlocked: boolean;
  lockedReason?: string;
  attempt?: T;
  flatIndex: number;
}

export interface UnitProgressState<T extends ProgressAttemptLike = ProgressAttemptLike> {
  unit: SyllabusNodeItem;
  isFolder: boolean;
  doneLessons: number;
  totalLessons: number;
  done: boolean;
  unlocked: boolean;
  lockedReason?: string;
  attempt?: T;
  children?: {
    item: SyllabusNodeItem;
    done: boolean;
    unlocked: boolean;
    lockedReason?: string;
    attempt?: T;
  }[];
}

export interface SpaceProgressState<T extends ProgressAttemptLike = ProgressAttemptLike> {
  space: SyllabusSpace;
  unlocked: boolean;
  lockedReason?: string;
  doneLessons: number;
  totalLessons: number;
  allCompleted: boolean;
  percent: number;
  units: UnitProgressState<T>[];
  flatLessons: FlattenedLessonState<T>[];
  nextUnlockedLesson?: FlattenedLessonState<T>;
  latestAttempt?: T;
}

export function computeSyllabusProgressMap<T extends ProgressAttemptLike>(
  completedStories: string[],
  attempts: T[]
): {
  bySpaceId: Record<string, SpaceProgressState<T>>;
  orderedLearningSpaces: SpaceProgressState<T>[];
} {
  const bySpaceId: Record<string, SpaceProgressState<T>> = {};
  const orderedLearningSpaces: SpaceProgressState<T>[] = [];

  let prevLearningSpace: SpaceProgressState<T> | null = null;

  for (const space of DATABASE_SYLLABUS_SPACES) {
    if (space.id === '13_scores_and_progress') {
      const analyticsState: SpaceProgressState<T> = {
        space,
        unlocked: true,
        doneLessons: attempts.length,
        totalLessons: attempts.length,
        allCompleted: true,
        percent: 100,
        units: [],
        flatLessons: [],
        latestAttempt: attempts[0],
      };
      bySpaceId[space.id] = analyticsState;
      continue;
    }

    const spaceUnlocked =
      UNLOCK_ALL_SYLLABUS ||
      space.id === 'pre_a1' ||
      (prevLearningSpace !== null && prevLearningSpace.allCompleted);

    const spaceLockedReason = spaceUnlocked
      ? undefined
      : prevLearningSpace
        ? `Complete "${prevLearningSpace.space.displayName}" (${prevLearningSpace.doneLessons}/${prevLearningSpace.totalLessons}) to unlock`
        : 'Complete previous syllabus module to unlock';

    const flatLessons: FlattenedLessonState<T>[] = [];
    const unitStates: UnitProgressState<T>[] = [];

    let priorLessonsDone = true;
    let prevLessonTitle: string | null = null;
    let flatIdx = 0;

    for (const unit of space.units) {
      const hasChildren = Boolean(unit.children && unit.children.length > 0);
      if (hasChildren && unit.children) {
        const childStates: NonNullable<UnitProgressState<T>['children']> = [];

        for (const ch of unit.children) {
          const leaf = isLeafUnitDone(space, ch, completedStories, attempts);
          const unlocked = UNLOCK_ALL_SYLLABUS ? true : (spaceUnlocked && priorLessonsDone);
          const done = Boolean(leaf.done);
          const attempt = leaf.attempt;
          const lockedReason = unlocked
            ? undefined
            : (!spaceUnlocked
              ? spaceLockedReason
              : `Save & mark "${prevLessonTitle || 'previous lesson'}" as Done to unlock`);

          const flatItem: FlattenedLessonState<T> = {
            unit,
            child: ch,
            leaf: ch,
            done,
            unlocked,
            lockedReason,
            attempt,
            flatIndex: flatIdx,
          };
          flatLessons.push(flatItem);
          childStates.push({
            item: ch,
            done,
            unlocked,
            lockedReason,
            attempt,
          });

          if (!done) {
            priorLessonsDone = false;
          }
          prevLessonTitle = ch.displayName || ch.name;
          flatIdx += 1;
        }

        const doneCount = childStates.filter((c) => c.done).length;
        const totalCount = childStates.length;
        const unitDone = totalCount > 0 && doneCount >= totalCount;
        const unitUnlocked = UNLOCK_ALL_SYLLABUS
          ? true
          : (spaceUnlocked && childStates.some((c) => c.unlocked));
        const unitLockedReason = unitUnlocked
          ? undefined
          : (!spaceUnlocked
            ? spaceLockedReason
            : childStates[0]?.lockedReason || 'Complete the previous unit first');

        unitStates.push({
          unit,
          isFolder: true,
          doneLessons: doneCount,
          totalLessons: totalCount,
          done: unitDone,
          unlocked: unitUnlocked,
          lockedReason: unitLockedReason,
          children: childStates,
        });
      } else {
        const leaf = isLeafUnitDone(space, unit, completedStories, attempts);
        const unlocked = UNLOCK_ALL_SYLLABUS ? true : (spaceUnlocked && priorLessonsDone);
        const done = Boolean(leaf.done);
        const attempt = leaf.attempt;
        const lockedReason = unlocked
          ? undefined
          : (!spaceUnlocked
            ? spaceLockedReason
            : `Save & mark "${prevLessonTitle || 'previous lesson'}" as Done to unlock`);

        const flatItem: FlattenedLessonState<T> = {
          unit,
          leaf: unit,
          done,
          unlocked,
          lockedReason,
          attempt,
          flatIndex: flatIdx,
        };
        flatLessons.push(flatItem);
        unitStates.push({
          unit,
          isFolder: false,
          doneLessons: done ? 1 : 0,
          totalLessons: 1,
          done,
          unlocked,
          lockedReason,
          attempt,
        });

        if (!done) {
          priorLessonsDone = false;
        }
        prevLessonTitle = unit.displayName || unit.name;
        flatIdx += 1;
      }
    }

    const totalLessons = flatLessons.length;
    const doneLessons = flatLessons.filter((l) => l.done).length;
    const allCompleted = totalLessons > 0 && doneLessons >= totalLessons;
    const percent =
      totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 1000) / 10 : 0;
    const nextUnlockedLesson =
      flatLessons.find((l) => l.unlocked && !l.done) ?? flatLessons[0];
    const spaceAttempts = attempts.filter((a) => matchesSyllabusSpace(a, space));

    const state: SpaceProgressState<T> = {
      space,
      unlocked: spaceUnlocked,
      lockedReason: spaceLockedReason,
      doneLessons,
      totalLessons,
      allCompleted,
      percent,
      units: unitStates,
      flatLessons,
      nextUnlockedLesson,
      latestAttempt: spaceAttempts[0],
    };

    bySpaceId[space.id] = state;
    orderedLearningSpaces.push(state);
    prevLearningSpace = state;
  }

  return { bySpaceId, orderedLearningSpaces };
}

