import type { LearningLessonSummary, LearningLevelTree, LearningModuleView, LearningSyllabusView } from '@lab/shared';
import type { GermanCourseSpace, GermanUnitItem } from './types/german-syllabus-data';
import type { SyllabusNodeItem, SyllabusSpace } from './types/syllabus-data';

/**
 * Turns the syllabus tree from the API back into the exact objects the
 * screens were written for (SyllabusSpace[], GermanCourseSpace[]).
 *
 * The importer kept each original object's key order and the fields that have
 * no column (metadata.legacy = { keys, extras }), so an imported space or node
 * is rebuilt key-for-key. A level or lesson added to the database later has
 * no legacy record; it gets sensible defaults instead, so new content shows
 * up without code changes.
 */

interface Legacy {
  keys: string[];
  extras: Record<string, unknown>;
}

function legacyOf(metadata: Record<string, unknown>): Legacy | null {
  const l = metadata.legacy as Legacy | undefined;
  return l && Array.isArray(l.keys) && l.extras && typeof l.extras === 'object' ? l : null;
}

function rebuild(legacy: Legacy, columns: Record<string, unknown>, childKey?: string, children?: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of legacy.keys) {
    if (childKey && k === childKey) out[k] = children;
    else if (k in columns) out[k] = columns[k];
    else out[k] = legacy.extras[k];
  }
  return out;
}

type Child = { sortOrder: number; module?: LearningModuleView; lesson?: LearningLessonSummary };

/** Folders and lessons under one parent, in their shared syllabus order. */
function childrenOf(modules: LearningModuleView[], lessons: LearningLessonSummary[]): Child[] {
  return [...modules.map((m) => ({ sortOrder: m.sortOrder, module: m })), ...lessons.map((l) => ({ sortOrder: l.sortOrder, lesson: l }))].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}

function englishNode(c: Child): SyllabusNodeItem {
  if (c.module) {
    const m = c.module;
    const children = childrenOf(m.modules, m.lessons).map(englishNode);
    const legacy = legacyOf(m.metadata);
    if (legacy) {
      return rebuild(legacy, { id: m.key, displayName: m.title, description: m.description, objectives: m.objectives }, 'children', children) as unknown as SyllabusNodeItem;
    }
    return { id: m.key, name: m.key, displayName: m.title, type: 'folder', ...(m.description ? { description: m.description } : {}), children };
  }
  const l = c.lesson!;
  const legacy = legacyOf(l.metadata);
  const type = l.nodeType.toLowerCase() as SyllabusNodeItem['type'];
  if (legacy) {
    return rebuild(legacy, {
      id: l.key,
      name: l.name,
      displayName: l.title,
      type,
      description: l.description,
      action: l.action,
      objectives: l.objectives,
    }) as unknown as SyllabusNodeItem;
  }
  return {
    id: l.key,
    name: l.name ?? l.key,
    displayName: l.title,
    type,
    ...(l.description ? { description: l.description } : {}),
    action: (l.action as SyllabusNodeItem['action']) ?? null,
    ...(l.objectives.length ? { objectives: l.objectives } : {}),
  };
}

function countLeaves(nodes: SyllabusNodeItem[]): { lessons: number; exercises: number; items: number } {
  let lessons = 0;
  let exercises = 0;
  let items = 0;
  const walk = (n: SyllabusNodeItem) => {
    if (n.type === 'folder') return (n.children ?? []).forEach(walk);
    items += 1;
    if (n.type === 'exercise') exercises += 1;
    else lessons += 1;
  };
  nodes.forEach(walk);
  return { lessons, exercises, items };
}

function englishSpace(level: LearningLevelTree): SyllabusSpace {
  const units = childrenOf(level.modules, level.lessons).map(englishNode);
  const legacy = legacyOf(level.metadata);
  if (legacy) {
    return rebuild(
      legacy,
      { id: level.key, displayName: level.title, sidebarLabel: level.sidebarLabel, tag: level.tag, description: level.description },
      'units',
      units,
    ) as unknown as SyllabusSpace;
  }
  const counts = countLeaves(units);
  const cefrLabel = level.cefr ? level.cefr.replace('PRE_', 'Pre-') : 'All Levels';
  return {
    id: level.key,
    slug: level.code,
    sidebarLabel: level.sidebarLabel ?? level.title,
    displayName: level.title,
    tag: level.tag ?? cefrLabel,
    cefr: cefrLabel,
    description: level.description ?? '',
    iconType: (level.iconKey as SyllabusSpace['iconType']) ?? 'book',
    totalItems: counts.items,
    totalLessons: counts.lessons,
    totalExercises: counts.exercises,
    completedCount: 0,
    progressPercent: 0,
    averageScore: null,
    timeSpentMinutes: 0,
    pickup: { unit: '', lesson: '', category: '', timeEstimate: '', questionProgress: '', description: '' },
    units,
  };
}

export function toSyllabusSpaces(view: LearningSyllabusView): SyllabusSpace[] {
  return view.levels.map(englishSpace);
}

function germanUnit(l: LearningLessonSummary): GermanUnitItem {
  const legacy = legacyOf(l.metadata);
  const columns = { id: l.key, folderName: l.name ?? l.key, displayName: l.title, type: l.nodeType.toLowerCase() as GermanUnitItem['type'] };
  return legacy ? (rebuild(legacy, columns) as unknown as GermanUnitItem) : columns;
}

export function toGermanSpaces(view: LearningSyllabusView): GermanCourseSpace[] {
  return view.levels.map((level) => {
    // German units sit directly under a level; folders (if any are added later) are flattened in order
    const units: GermanUnitItem[] = [];
    const walk = (children: Child[]) =>
      children.forEach((c) => (c.module ? walk(childrenOf(c.module.modules, c.module.lessons)) : units.push(germanUnit(c.lesson!))));
    walk(childrenOf(level.modules, level.lessons));
    const legacy = legacyOf(level.metadata);
    if (legacy) {
      return rebuild(
        legacy,
        { id: level.key, displayName: level.title, sidebarLabel: level.sidebarLabel, tag: level.tag, description: level.description, iconKey: level.iconKey },
        'units',
        units,
      ) as unknown as GermanCourseSpace;
    }
    return {
      id: level.key,
      folderName: level.key,
      sidebarLabel: level.sidebarLabel ?? level.title,
      displayName: level.title,
      tag: level.tag ?? (level.cefr ? `CEFR ${level.cefr}` : ''),
      description: level.description ?? '',
      iconKey: (level.iconKey as GermanCourseSpace['iconKey']) ?? 'resources',
      units,
    };
  });
}

/** Keys of the German units that have a unit page (GERMAN_UNIT_CONTENT). */
export function germanUnitKeysWithContent(view: LearningSyllabusView): string[] {
  const keys: string[] = [];
  const walk = (children: Child[]) =>
    children.forEach((c) => (c.module ? walk(childrenOf(c.module.modules, c.module.lessons)) : c.lesson!.metadata.hasContent === true && keys.push(c.lesson!.key)));
  for (const level of view.levels) walk(childrenOf(level.modules, level.lessons));
  return keys;
}
