import { describe, expect, it, vi } from 'vitest';
import { loadCatalogFromDb } from './catalog-source';
import { EnglishCourseService } from './english-course.service';
import type { PrismaService } from '../../prisma/prisma.service';

const activity = (key: string, extra: Record<string, unknown> = {}) => ({
  key,
  title: key.toUpperCase(),
  kind: 'quiz',
  cefr: 'A2',
  skill: 'grammar',
  mode: 'practice',
  items: [{ id: 'i1', kind: 'choice', prompt: 'P', choices: ['a', 'b'], answer: 'a', tag: 'past-simple' }],
  ...extra,
});

function prismaWith(opts: { course?: object | null; activities?: Array<ReturnType<typeof activity>>; tagCourse?: string } = {}) {
  const acts = opts.activities ?? [activity('g1'), activity('g2')];
  return {
    learningCourse: { findUnique: vi.fn().mockResolvedValue(opts.course === undefined ? { id: 'c', status: 'PUBLISHED' } : opts.course) },
    learningLevel: { findMany: vi.fn().mockResolvedValue([{ id: 'lv', key: 'grammar', title: 'Grammar', description: 'Grammar track' }]) },
    learningModule: {
      findMany: vi.fn().mockResolvedValue([
        { id: 'm1', levelId: 'lv', key: 'unit-1', title: 'Unit 1', description: null },
        { id: 'm2', levelId: 'lv', key: 'unit-2', title: 'Unit 2', description: 'Second' },
      ]),
    },
    learningLesson: {
      findMany: vi.fn().mockResolvedValue(acts.map((a, i) => ({ key: a.key, moduleId: i === 0 ? 'm1' : 'm2', blocks: [{ data: a }] }))),
    },
    learningTag: {
      findMany: vi.fn().mockResolvedValue([
        { key: 'past-simple', label: 'Past simple', kind: 'review', metadata: { course: opts.tagCourse ?? 'english-course', activityKey: 'g1' } },
        { key: 'other', label: 'Other', kind: 'review', metadata: { course: 'someone-else' } },
      ]),
    },
    exercise: { findMany: vi.fn().mockResolvedValue([]), upsert: vi.fn().mockImplementation(({ where }) => ({ id: 'ex-' + where.catalogKey })) },
  };
}

describe('loadCatalogFromDb', () => {
  it('rebuilds tracks, units, activities and this course\'s review tags in stored order', async () => {
    const c = await loadCatalogFromDb(prismaWith() as unknown as PrismaService);
    expect(c!.tracks).toEqual([
      {
        key: 'grammar',
        title: 'Grammar',
        description: 'Grammar track',
        units: [
          { key: 'unit-1', title: 'Unit 1', activities: [activity('g1')] },
          { key: 'unit-2', title: 'Unit 2', description: 'Second', activities: [activity('g2')] },
        ],
      },
    ]);
    expect(c!.tags).toEqual({ 'past-simple': { label: 'Past simple', activityKey: 'g1' } });
    expect([...c!.index.keys()]).toEqual(['g1', 'g2']);
    expect(c!.index.get('g2')!.unit.key).toBe('unit-2');
  });

  it('returns null until the course has been imported', async () => {
    expect(await loadCatalogFromDb(prismaWith({ course: null }) as unknown as PrismaService)).toBeNull();
  });
});

describe('EnglishCourseService start-up', () => {
  it('serves an empty course (and does not crash) when the database has none yet', async () => {
    const svc = new EnglishCourseService(prismaWith({ course: null }) as unknown as PrismaService);
    await svc.onModuleInit();
    expect((await svc.catalog(null)).tracks).toEqual([]);
  });

  it('refuses an invalid catalog without taking the server down', async () => {
    // the item's tag is not one of this course's review tags -> validateCatalog reports it
    const svc = new EnglishCourseService(prismaWith({ tagCourse: 'someone-else' }) as unknown as PrismaService);
    await expect(svc.onModuleInit()).resolves.toBeUndefined();
    expect((await svc.catalog(null)).tracks).toEqual([]);
  });

  it('loads a valid catalog and registers its activities', async () => {
    const prisma = prismaWith();
    const svc = new EnglishCourseService(prisma as unknown as PrismaService);
    await svc.onModuleInit();
    const view = await svc.catalog(null);
    expect(view.tracks[0]!.units.map((u) => u.activities.map((a) => a.key))).toEqual([['g1'], ['g2']]);
    expect(prisma.exercise.upsert).toHaveBeenCalledTimes(2);
  });
});
