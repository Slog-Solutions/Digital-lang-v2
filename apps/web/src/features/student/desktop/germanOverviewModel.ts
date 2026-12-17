import type { LearningCourseProgressView, LearningProgressStatusName } from '@lab/shared';
import type {
  GermanCourseSpace,
  GermanModuleGroup,
  GermanUnitItem,
} from '../content/types/german-syllabus-data';

export interface GermanPrimaryAction {
  unit: GermanUnitItem | null;
  verb: 'Start' | 'Continue' | 'Review' | null;
  label: string;
  status: LearningProgressStatusName | null;
}

export interface GermanCrossLevelResume {
  space: GermanCourseSpace;
  unit: GermanUnitItem;
  badge: string;
}

export interface GermanSpaceSummaryCounts {
  moduleCount: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  percentage: number;
}

export interface GermanLessonGroup {
  key: string;
  title: string | null;
  description: string | null;
  units: GermanUnitItem[];
  completedLessons: number;
  totalLessons: number;
}

const ICON_KEY_BADGES: Record<GermanCourseSpace['iconKey'], string> = {
  intro: 'Intro',
  a1: 'A1',
  a2: 'A2',
  b1: 'B1',
  b2: 'B2',
  c1: 'C1',
  c2: 'C2',
  resources: 'Res',
  exam: 'Exam',
  media: 'Media',
  teacher: 'Guide',
  student: 'Study',
};

/** Derives a compact identifier (Intro, A1, A2, B1, Res...) from available course space metadata. */
export function getSpaceRailBadge(space: GermanCourseSpace): string {
  const cefr = space.cefr?.trim();
  if (cefr) return cefr.toUpperCase();

  const mapped = ICON_KEY_BADGES[space.iconKey];
  if (mapped) return mapped;

  const match = /\b([ABC][12])\b/i.exec(space.displayName) ?? /([ABC][12])/i.exec(space.id);
  if (match?.[1]) return match[1].toUpperCase();

  const firstWord = space.displayName.trim().split(/\s+/)[0] ?? 'Unit';
  return firstWord.slice(0, 5);
}

/** Accessible label for level rail buttons, always preserving the visible short badge in the name. */
export function getSpaceRailAriaLabel(space: GermanCourseSpace): string {
  const badge = getSpaceRailBadge(space);
  const count = space.units.length;
  const lessonWord = count === 1 ? 'lesson' : 'lessons';
  const startsWithBadge = space.displayName.toLowerCase().startsWith(badge.toLowerCase());
  const titlePart = startsWithBadge ? space.displayName : `${badge} — ${space.displayName}`;
  return `${titlePart} (${count} ${lessonWord})`;
}

/** Computes real module, lesson, completion, and in-progress counts for the active level. */
export function getSpaceSummaryCounts(
  space: GermanCourseSpace,
  progressData?: LearningCourseProgressView,
): GermanSpaceSummaryCounts {
  const totalLessons = space.units.length;
  const moduleCount = space.modules?.length ?? 0;
  const lessonsMap = progressData?.lessons ?? {};
  const levelProg = progressData?.levels.find((l) => l.levelKey === space.id);

  const completedFromUnits = space.units.filter((u) => lessonsMap[u.id]?.status === 'COMPLETED').length;
  const inProgressFromUnits = space.units.filter((u) => lessonsMap[u.id]?.status === 'IN_PROGRESS').length;

  const completedLessons =
    totalLessons === 0
      ? 0
      : levelProg
        ? Math.min(totalLessons, Math.max(0, levelProg.completedLessons))
        : completedFromUnits;

  const inProgressLessons =
    totalLessons === 0
      ? 0
      : levelProg
        ? Math.min(totalLessons - completedLessons, Math.max(0, levelProg.inProgressLessons))
        : inProgressFromUnits;

  const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    moduleCount,
    totalLessons,
    completedLessons,
    inProgressLessons,
    percentage,
  };
}

/** Computes completed/total lesson counts for a single module. */
export function getModuleProgressCounts(
  mod: GermanModuleGroup,
  progressData?: LearningCourseProgressView,
): { completed: number; total: number } {
  const total = mod.units.length;
  if (total === 0) return { completed: 0, total: 0 };

  const modProg = progressData?.modules.find((m) => m.moduleKey === mod.key);
  if (modProg) {
    return {
      completed: Math.min(total, Math.max(0, modProg.completedLessons)),
      total,
    };
  }

  const lessonsMap = progressData?.lessons ?? {};
  const completed = mod.units.filter((u) => lessonsMap[u.id]?.status === 'COMPLETED').length;
  return { completed, total };
}

/**
 * Resolves the single primary action from `displayedUnits` in the selected level & module:
 * 1. Valid last-accessed in-progress lesson inside `displayedUnits`
 * 2. Another in-progress lesson inside `displayedUnits`
 * 3. First incomplete lesson inside `displayedUnits`
 * 4. First lesson for Review when every eligible lesson is completed
 */
export function resolveGermanPrimaryAction({
  currentSpace,
  displayedUnits,
  progressData,
}: {
  currentSpace: GermanCourseSpace;
  displayedUnits: GermanUnitItem[];
  progressData?: LearningCourseProgressView;
}): GermanPrimaryAction {
  if (displayedUnits.length === 0) {
    return {
      unit: null,
      verb: null,
      label: 'No lessons available',
      status: null,
    };
  }

  const lessonsMap = progressData?.lessons ?? {};
  const lastAccessed = progressData?.lastAccessedLesson;
  const lastInScope =
    lastAccessed && lastAccessed.levelKey === currentSpace.id
      ? displayedUnits.find((u) => u.id === lastAccessed.lessonKey) ?? null
      : null;

  let target: GermanUnitItem | undefined;

  if (lastInScope && lessonsMap[lastInScope.id]?.status === 'IN_PROGRESS') {
    target = lastInScope;
  } else {
    target =
      displayedUnits.find((u) => lessonsMap[u.id]?.status === 'IN_PROGRESS') ??
      displayedUnits.find((u) => lessonsMap[u.id]?.status !== 'COMPLETED') ??
      displayedUnits[0];
  }

  if (!target) {
    return {
      unit: null,
      verb: null,
      label: 'No lessons available',
      status: null,
    };
  }

  const status: LearningProgressStatusName = lessonsMap[target.id]?.status ?? 'NOT_STARTED';
  const verb: GermanPrimaryAction['verb'] =
    status === 'COMPLETED' ? 'Review' : status === 'IN_PROGRESS' ? 'Continue' : 'Start';

  return {
    unit: target,
    verb,
    label: `${verb} ${target.displayName}`,
    status,
  };
}

/**
 * Resolves a valid saved cross-level resume target if `lastAccessedLesson` belongs to
 * a different populated level and points to an existing space & unit. Returns null for
 * same-level targets or stale/unknown IDs.
 */
export function resolveValidCrossLevelResume({
  spaces,
  currentSpaceId,
  progressData,
}: {
  spaces: GermanCourseSpace[];
  currentSpaceId: string;
  progressData?: LearningCourseProgressView;
}): GermanCrossLevelResume | null {
  const lastAccessed = progressData?.lastAccessedLesson;
  if (!lastAccessed || lastAccessed.levelKey === currentSpaceId) {
    return null;
  }

  const space = spaces.find((s) => s.id === lastAccessed.levelKey);
  if (!space) return null;

  const unit = space.units.find((u) => u.id === lastAccessed.lessonKey);
  if (!unit) return null;

  return {
    space,
    unit,
    badge: getSpaceRailBadge(space),
  };
}

/** Builds clean grouped rows for the lesson list, grouping by module in all-lessons view. */
export function buildLessonRowGroups({
  currentSpace,
  activeModule,
  displayedUnits,
  progressData,
}: {
  currentSpace: GermanCourseSpace;
  activeModule: GermanModuleGroup | null;
  displayedUnits: GermanUnitItem[];
  progressData?: LearningCourseProgressView;
}): GermanLessonGroup[] {
  if (displayedUnits.length === 0) return [];

  const lessonsMap = progressData?.lessons ?? {};
  const countCompleted = (units: GermanUnitItem[]) =>
    units.filter((u) => lessonsMap[u.id]?.status === 'COMPLETED').length;

  if (activeModule) {
    return [
      {
        key: activeModule.key,
        title: activeModule.title,
        description: activeModule.description,
        units: displayedUnits,
        completedLessons: countCompleted(displayedUnits),
        totalLessons: displayedUnits.length,
      },
    ];
  }

  const modules = currentSpace.modules ?? [];
  if (modules.length === 0) {
    return [
      {
        key: currentSpace.id,
        title: null,
        description: null,
        units: displayedUnits,
        completedLessons: countCompleted(displayedUnits),
        totalLessons: displayedUnits.length,
      },
    ];
  }

  const groups: GermanLessonGroup[] = [];
  const groupedUnitIds = new Set<string>();

  for (const mod of modules) {
    if (mod.units.length === 0) continue;
    for (const u of mod.units) groupedUnitIds.add(u.id);
    const counts = getModuleProgressCounts(mod, progressData);
    groups.push({
      key: mod.key,
      title: mod.title,
      description: mod.description,
      units: mod.units,
      completedLessons: counts.completed,
      totalLessons: counts.total,
    });
  }

  const ungrouped = displayedUnits.filter((u) => !groupedUnitIds.has(u.id));
  if (ungrouped.length > 0) {
    groups.push({
      key: `${currentSpace.id}_other`,
      title: 'Additional lessons',
      description: null,
      units: ungrouped,
      completedLessons: countCompleted(ungrouped),
      totalLessons: ungrouped.length,
    });
  }

  return groups;
}

export function getUnitStatusInfo(status?: LearningProgressStatusName): {
  kind: 'completed' | 'in-progress' | 'not-started';
  label: string;
} {
  if (status === 'COMPLETED') {
    return { kind: 'completed', label: 'Completed' };
  }
  if (status === 'IN_PROGRESS') {
    return { kind: 'in-progress', label: 'In progress' };
  }
  return { kind: 'not-started', label: 'Not started' };
}

export function getUnitSubtitle(unit: GermanUnitItem): string | null {
  const desc = unit.description?.trim();
  if (desc) return desc;
  if (unit.type === 'exercise') return 'Practice exercise';
  if (unit.type === 'resource') return 'Study resource';
  return null;
}
