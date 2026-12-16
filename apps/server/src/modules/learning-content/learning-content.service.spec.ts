import { describe, expect, it, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { LearningContentService, buildTree } from './learning-content.service';
import { LearningContentController } from './learning-content.controller';
import type { PrismaService } from '../../prisma/prisma.service';
import type { StorageService } from '../../common/storage/storage.service';

const now = new Date('2026-12-02T10:00:00Z');

function lessonRow(over: Record<string, unknown>) {
  return {
    id: 'l1',
    key: 'a2_u01',
    name: 'Daily',
    title: 'Daily Routines',
    nodeType: 'LESSON',
    renderer: 'DailyRoutinesLessonView',
    action: { type: 'daily_routines' },
    cefr: 'A2',
    skill: null,
    description: null,
    objectives: [],
    sortOrder: 0,
    version: 1,
    metadata: {},
    moduleId: null,
    levelId: 'lv1',
    updatedAt: now,
    ...over,
  };
}

function moduleRow(over: Record<string, unknown>) {
  return { id: 'm1', key: 'unit1', title: 'Unit 1', description: null, skill: null, objectives: [], sortOrder: 0, metadata: {}, parentId: null, levelId: 'lv1', updatedAt: now, ...over };
}

function makeSvc(prisma: Record<string, unknown>, root = '/data/LabData') {
  const storage = { root, resolve: (rel: string) => `${root}/${rel}` } as unknown as StorageService;
  return new LearningContentService(prisma as unknown as PrismaService, storage);
}

describe('buildTree', () => {
  it('nests folders, keeps order and counts what is visible', () => {
    const modules = [moduleRow({ id: 'm1', key: 'u1' }), moduleRow({ id: 'm2', key: 'u1a', parentId: 'm1' })];
    const lessons = [
      lessonRow({ id: 'a', key: 'top', moduleId: null }),
      lessonRow({ id: 'b', key: 'in-u1', moduleId: 'm1', sortOrder: 1 }),
      lessonRow({ id: 'c', key: 'in-u1a', moduleId: 'm2' }),
      // its folder is not in the (visible) module list: must not appear anywhere
      lessonRow({ id: 'd', key: 'in-hidden-folder', moduleId: 'hidden' }),
    ];
    const tree = buildTree(modules as never, lessons as never);
    expect(tree.lessons.map((l) => l.key)).toEqual(['top']);
    expect(tree.modules).toHaveLength(1);
    expect(tree.modules[0]!.lessons.map((l) => l.key)).toEqual(['in-u1']);
    expect(tree.modules[0]!.modules[0]!.lessons.map((l) => l.key)).toEqual(['in-u1a']);
    expect(tree.moduleCount).toBe(2);
    expect(tree.lessonCount).toBe(3);
    expect(JSON.stringify(tree)).not.toContain('in-hidden-folder');
  });
});

describe('LearningContentService', () => {
  it('shows learners PUBLISHED content only, and staff previews everything but ARCHIVED', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const svc = makeSvc({ learningLanguage: { findMany } });
    await svc.languages(false);
    expect(findMany.mock.calls[0]![0].where).toEqual({ status: 'PUBLISHED' });
    expect(findMany.mock.calls[0]![0].include.courses.where).toEqual({ status: 'PUBLISHED' });
    await svc.languages(true);
    expect(findMany.mock.calls[1]![0].where).toEqual({ status: { not: 'ARCHIVED' } });
  });

  it('404s an unknown language and matches code or slug case-insensitively', async () => {
    const findFirst = vi.fn().mockResolvedValue(null);
    const svc = makeSvc({ learningLanguage: { findFirst } });
    await expect(svc.levels('Klingon', undefined, false)).rejects.toBeInstanceOf(NotFoundException);
    expect(findFirst.mock.calls[0]![0].where.OR).toEqual([{ code: 'klingon' }, { slug: 'klingon' }]);
  });

  it('serves a shared lesson with the blocks of the lesson that owns the content', async () => {
    const blocks = vi.fn().mockResolvedValue([{ key: 'LESSON_CONFIGS', blockType: 'data', title: null, data: { a: 1 }, sortOrder: 0 }]);
    const prisma = {
      learningLesson: {
        findFirst: vi.fn().mockResolvedValue({
          ...lessonRow({ id: 'shared', key: 'a1_u06_dialogues' }),
          language: { code: 'en' },
          course: { key: 'english-lab' },
          level: { key: '02_level_a1_foundation', code: 'a1', title: 'A1 Foundation' },
          module: { key: 'a1_u06', title: 'First Conversations' },
          contentLesson: { id: 'owner', key: 'a1_u06_self_intro' },
        }),
      },
      learningLessonBlock: { findMany: blocks },
      learningLessonMedia: { findMany: vi.fn().mockResolvedValue([]) },
      learningExercise: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const view = await makeSvc(prisma).lessonByKey('english-lab', 'a1_u06_dialogues', false);
    expect(blocks.mock.calls[0]![0].where).toEqual({ lessonId: 'owner' });
    expect(view.contentLessonKey).toBe('a1_u06_self_intro');
    expect(view.blocks[0]!.data).toEqual({ a: 1 });
    // the lesson lookup carries the full visibility chain
    const where = prisma.learningLesson.findFirst.mock.calls[0]![0].where;
    expect(where.AND[1]).toMatchObject({ status: 'PUBLISHED', level: { status: 'PUBLISHED', course: { status: 'PUBLISHED', language: { status: 'PUBLISHED' } } } });
  });

  it('pages vocabulary with the requested limit and offset', async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma = {
      learningLanguage: { findFirst: vi.fn().mockResolvedValue({ id: 'en', code: 'en', slug: 'english', name: 'English' }) },
      learningVocabulary: { count: vi.fn().mockResolvedValue(123), findMany },
    };
    const page = await makeSvc(prisma).vocabulary({ language: 'english', limit: 20, offset: 40, includeDrafts: false }, false);
    expect(page).toEqual({ items: [], total: 123, limit: 20, offset: 40 });
    expect(findMany.mock.calls[0]![0]).toMatchObject({ skip: 40, take: 20 });
  });

  it('needs a language to filter assessments by level', async () => {
    const svc = makeSvc({ learningAssessment: { count: vi.fn(), findMany: vi.fn() } });
    await expect(svc.assessments({ level: 'a2', limit: 50, offset: 0, includeDrafts: false }, false)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('builds a media URL per storage type', () => {
    const svc = makeSvc({});
    const base = { kind: 'audio', mimeType: 'audio/mpeg', title: null, altText: null, transcript: null, sizeBytes: null, durationMs: null, checksum: null, description: null, createdAt: now, updatedAt: now };
    expect(svc.mediaView({ ...base, id: 'a', storage: 'WEB_PUBLIC', storageKey: '/assets/x.mp3', status: 'AVAILABLE' } as never).url).toBe('/assets/x.mp3');
    expect(svc.mediaView({ ...base, id: 'b', storage: 'LAB_DATA', storageKey: 'learning-media/b.mp3', status: 'AVAILABLE' } as never).url).toBe('/api/learning/media/b/file');
    expect(svc.mediaView({ ...base, id: 'c', storage: 'EXTERNAL', storageKey: 'https://example.org/x.png', status: 'UNVERIFIED' } as never).url).toBe('https://example.org/x.png');
  });

  it('never streams a LAB_DATA file outside the data folder', async () => {
    const prisma = { learningMedia: { findFirst: vi.fn().mockResolvedValue({ id: 'm', storage: 'LAB_DATA', storageKey: '../../etc/passwd', mimeType: null }) } };
    await expect(makeSvc(prisma).labDataMedia('m')).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('LearningContentController', () => {
  const user = (role: string) => ({ user: { sub: 'u', role, serviceNumber: 'X' } }) as never;

  it('only lets teachers and admins preview drafts', async () => {
    const languages = vi.fn().mockResolvedValue([]);
    const ctrl = new LearningContentController({ languages } as never);
    await ctrl.languages({ includeDrafts: true }, user('STUDENT'));
    await ctrl.languages({ includeDrafts: true }, user('TEACHER'));
    await ctrl.languages({ includeDrafts: false }, user('ADMIN'));
    expect(languages.mock.calls.map((c) => c[0])).toEqual([false, true, false]);
  });

  it('turns a malformed id into a 404 before any query', async () => {
    const lesson = vi.fn();
    const ctrl = new LearningContentController({ lesson } as never);
    expect(() => ctrl.lesson('../../secret', { includeDrafts: false }, user('STUDENT'))).toThrow(NotFoundException);
    expect(lesson).not.toHaveBeenCalled();
  });
});

describe('answer keys of English Course tests', () => {
  function prismaFor(metadata: Record<string, unknown>) {
    return {
      learningLesson: {
        findFirst: vi.fn().mockResolvedValue({
          ...lessonRow({ id: 'test1', key: 'grammar-test', metadata }),
          language: { code: 'en' },
          course: { key: 'english-course' },
          level: { key: 'grammar', code: 'grammar', title: 'Grammar' },
          module: null,
          contentLesson: null,
          contentLessonId: null,
        }),
      },
      learningLessonBlock: { findMany: vi.fn().mockResolvedValue([{ key: 'activity', blockType: 'activity', title: null, data: { items: [{ id: 'i1', answer: 'b' }] }, sortOrder: 0 }]) },
      learningLessonMedia: { findMany: vi.fn().mockResolvedValue([]) },
      learningExercise: {
        findMany: vi.fn().mockResolvedValue([
          { key: 'items', title: 'T', instructions: null, kind: 'quiz', isAssessment: true, scoring: {}, sortOrder: 0, _count: { questions: 1 }, questions: [{ key: 'i1', kind: 'choice', prompt: 'P', options: ['a', 'b'], answer: { value: 'b' }, explanation: 'because', translations: {}, tag: null, sortOrder: 0, media: null }] },
        ]),
      },
    };
  }

  it('keeps a test\'s blocks and answers from learners', async () => {
    const svc = makeSvc(prismaFor({ answersHidden: true }));
    const view = await svc.lesson('test1', false, false);
    expect(view.blocks).toEqual([]);
    const exercises = await svc.lessonExercises('test1', false, false);
    expect(exercises[0]!.questions[0]).toMatchObject({ answer: null, explanation: null, options: ['a', 'b'] });
  });

  it('shows them to teachers and admins', async () => {
    const svc = makeSvc(prismaFor({ answersHidden: true }));
    expect((await svc.lesson('test1', false, true)).blocks).toHaveLength(1);
    expect((await svc.lessonExercises('test1', false, true))[0]!.questions[0]!.answer).toEqual({ value: 'b' });
  });

  it('does not hide anything in an ordinary practice lesson', async () => {
    const svc = makeSvc(prismaFor({}));
    expect((await svc.lesson('test1', false, false)).blocks).toHaveLength(1);
    expect((await svc.lessonExercises('test1', false, false))[0]!.questions[0]!.answer).toEqual({ value: 'b' });
  });
});
