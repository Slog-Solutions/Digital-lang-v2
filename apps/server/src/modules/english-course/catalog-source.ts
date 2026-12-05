import { Logger } from '@nestjs/common';
import type { CourseTrack } from '@lab/shared';
import type { PrismaService } from '../../prisma/prisma.service';
import type { CatalogActivity, CatalogTag, CatalogTrack, CatalogUnit } from './catalog/types';

/** The learning-content course that holds the English Course (see prisma/learning-content). */
export const ENGLISH_COURSE_KEY = 'english-course';

export interface CatalogEntry {
  activity: CatalogActivity;
  track: CatalogTrack;
  unit: CatalogUnit;
}

export interface LoadedCatalog {
  tracks: CatalogTrack[];
  tags: Record<string, CatalogTag>;
  index: ReadonlyMap<string, CatalogEntry>;
}

export const EMPTY_CATALOG: LoadedCatalog = { tracks: [], tags: {}, index: new Map() };

/**
 * Rebuilds the English Course catalog from the database: tracks are the
 * course's levels, units its modules, activities its lessons (each lesson's
 * "activity" block is the activity exactly as authored), and the review tags
 * the learning_tags of kind "review" that belong to this course. Order is the
 * stored sortOrder, which is the authored order.
 *
 * Returns null when the course has not been imported yet.
 */
export async function loadCatalogFromDb(prisma: PrismaService, logger?: Logger): Promise<LoadedCatalog | null> {
  const course = await prisma.learningCourse.findUnique({ where: { key: ENGLISH_COURSE_KEY }, select: { id: true, status: true } });
  if (!course || course.status !== 'PUBLISHED') return null;
  const [levels, modules, lessons, tagRows] = await Promise.all([
    prisma.learningLevel.findMany({ where: { courseId: course.id, status: 'PUBLISHED' }, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
    prisma.learningModule.findMany({ where: { level: { courseId: course.id }, status: 'PUBLISHED' }, orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }] }),
    prisma.learningLesson.findMany({
      where: { courseId: course.id, status: 'PUBLISHED' },
      orderBy: [{ sortOrder: 'asc' }, { key: 'asc' }],
      select: { key: true, moduleId: true, blocks: { where: { key: 'activity' }, select: { data: true } } },
    }),
    prisma.learningTag.findMany({ where: { kind: 'review' } }),
  ]);
  const tracks: CatalogTrack[] = levels.map((level) => ({
    key: level.key as CourseTrack,
    title: level.title,
    description: level.description ?? '',
    units: modules
      .filter((m) => m.levelId === level.id)
      .map((m) => ({
        key: m.key,
        title: m.title,
        ...(m.description ? { description: m.description } : {}),
        activities: lessons.flatMap((l) => {
          if (l.moduleId !== m.id) return [];
          const data = l.blocks[0]?.data;
          if (!data || typeof data !== 'object') {
            logger?.warn(`English Course: lesson ${l.key} has no "activity" block; skipped`);
            return [];
          }
          return [data as unknown as CatalogActivity];
        }),
      })),
  }));
  const tags: Record<string, CatalogTag> = {};
  for (const t of tagRows) {
    const meta = (t.metadata ?? {}) as { course?: string; activityKey?: string };
    if (meta.course !== ENGLISH_COURSE_KEY) continue;
    tags[t.key] = { label: t.label, ...(meta.activityKey ? { activityKey: meta.activityKey } : {}) };
  }
  const index = new Map<string, CatalogEntry>(
    tracks.flatMap((track) => track.units.flatMap((unit) => unit.activities.map((activity) => [activity.key, { activity, track, unit }] as const))),
  );
  return { tracks, tags, index };
}
