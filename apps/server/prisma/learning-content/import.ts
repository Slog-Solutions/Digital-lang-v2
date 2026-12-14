/**
 * Loads a learning-content bundle (made by extract.ts) into the learning_*
 * tables.
 *
 *   npm run content:import                      dry run: compares, writes nothing but a report
 *   npm run content:import -- --apply           writes the changes
 *   npm run content:import -- --apply --archive-missing
 *                                               also marks rows that are no longer in the
 *                                               bundle ARCHIVED (they are never deleted)
 *   --bundle <file>      default ./bundle/learning-content.bundle.json, or
 *                        $LAB_DATA_ROOT/learning-content/learning-content.bundle.json
 *   --report-dir <dir>   default ./reports, or $LAB_DATA_ROOT/learning-content/reports
 *
 * Safe to run again: rows are matched on their stable keys, and a lesson
 * whose content hash is unchanged is skipped. Each lesson is written in its
 * own transaction, so a failure never leaves half a lesson behind.
 *
 * Inside the server container:
 *   docker compose exec server npx tsx prisma/learning-content/import.ts --apply
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Prisma, PrismaClient } from '../../generated/prisma';
import { hashOf, type BundleLesson, type ContentBundle, type JsonObject } from './bundle-types';
import { validateBundle } from './validate';

interface Counts {
  inserted: number;
  updated: number;
  skipped: number;
  failed: number;
  archived: number;
  notInBundle: number;
}
const blank = (): Counts => ({ inserted: 0, updated: 0, skipped: 0, failed: 0, archived: 0, notInBundle: 0 });
type Entity = 'languages' | 'courses' | 'tags' | 'media' | 'levels' | 'modules' | 'lessons' | 'assessments';
const ENTITIES: Entity[] = ['languages', 'courses', 'tags', 'media', 'levels', 'modules', 'lessons', 'assessments'];

// ------------------------------------------------------------------- options

function option(name: string): string | undefined {
  const argv = process.argv.slice(2);
  const i = argv.findIndex((a) => a === name || a.startsWith(name + '='));
  if (i < 0) return undefined;
  const a = argv[i]!;
  return a.includes('=') ? a.slice(a.indexOf('=') + 1) : argv[i + 1];
}
const flag = (name: string) => process.argv.slice(2).includes(name);

const APPLY = flag('--apply');
const ARCHIVE_MISSING = flag('--archive-missing');
const LAB_DATA = process.env.LAB_DATA_ROOT;
const localBundle = path.join(__dirname, 'bundle', 'learning-content.bundle.json');
const BUNDLE_PATH = path.resolve(
  option('--bundle') ?? (existsSync(localBundle) || !LAB_DATA ? localBundle : path.join(LAB_DATA, 'learning-content', 'learning-content.bundle.json')),
);
const REPORT_DIR = path.resolve(option('--report-dir') ?? (LAB_DATA ? path.join(LAB_DATA, 'learning-content', 'reports') : path.join(__dirname, 'reports')));

/** Hash with sorted keys, for rows read back from jsonb (which reorders keys). */
function stableHash(value: unknown): string {
  const sort = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, sort((v as JsonObject)[k])])) : v;
  return createHash('sha256').update(JSON.stringify(sort(value))).digest('hex');
}

const json = (v: unknown) => v as Prisma.InputJsonValue;
const jsonOrNull = (v: unknown) => (v === null || v === undefined ? Prisma.DbNull : (v as Prisma.InputJsonValue));

// --------------------------------------------------------------------- main

async function main(): Promise<void> {
  const started = new Date();
  if (!existsSync(BUNDLE_PATH)) throw new Error(`No bundle at ${BUNDLE_PATH}. Run "npm run content:extract" first, or pass --bundle <file>.`);
  const text = readFileSync(BUNDLE_PATH, 'utf8');
  const raw = JSON.parse(text) as unknown;
  const checksum = hashOf(raw);
  const shaFile = BUNDLE_PATH + '.sha256';
  if (existsSync(shaFile)) {
    const expected = readFileSync(shaFile, 'utf8').trim();
    if (expected !== checksum) throw new Error(`Checksum mismatch: ${shaFile} says ${expected}, the bundle hashes to ${checksum}. The bundle was changed or truncated.`);
  }
  const { bundle, errors } = validateBundle(raw);
  if (!bundle) {
    console.error(`The bundle is not valid; nothing was written.\n - ${errors.join('\n - ')}`);
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient();
  const counts = Object.fromEntries(ENTITIES.map((e) => [e, blank()])) as Record<Entity, Counts>;
  const rows = { blocks: 0, exercises: 0, questions: 0, vocabulary: 0, mediaLinks: 0, lessonTags: 0 };
  const failures: string[] = [];
  let runId: string | null = null;
  try {
    const db = await loadExisting(prisma);
    if (APPLY) {
      const run = await prisma.learningImportRun.create({
        data: { mode: 'apply', status: 'running', bundleChecksum: checksum, sourceCommit: bundle.source.commit },
        select: { id: true },
      });
      runId = run.id;
    }
    await importAll(prisma, bundle, db, counts, rows, failures);
    if (runId) {
      await prisma.learningImportRun.update({
        where: { id: runId },
        data: {
          status: failures.length ? 'failed' : 'succeeded',
          counts: json({ ...counts, rows }),
          warnings: json(bundle.warnings),
          errors: json(failures),
          finishedAt: new Date(),
        },
      });
    }
  } catch (e) {
    failures.push(String(e instanceof Error ? e.stack ?? e.message : e));
    if (runId) await prisma.learningImportRun.update({ where: { id: runId }, data: { status: 'failed', errors: json(failures), finishedAt: new Date() } }).catch(() => undefined);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
  writeReport(bundle, checksum, started, counts, rows, failures);
  if (failures.length) process.exitCode = 1;
}

// ------------------------------------------------------------ existing rows

interface Existing {
  languages: Map<string, { id: string; fp: string }>;
  courses: Map<string, { id: string; fp: string }>;
  tags: Map<string, { id: string; fp: string }>;
  media: Map<string, { id: string; fp: string }>;
  levels: Map<string, { id: string; hash: string; status: string }>;
  modules: Map<string, { id: string; hash: string; parentId: string | null; status: string }>;
  lessons: Map<string, { id: string; hash: string; contentLessonId: string | null; status: string; metadata?: unknown }>;
  assessments: Map<string, { id: string; hash: string; status: string }>;
}

const languageFp = (l: { code: string; slug: string; name: string; nativeName: string | null; flagCode: string | null; description: string | null; status: string; sortOrder: number; metadata: unknown }) =>
  stableHash([l.code, l.slug, l.name, l.nativeName, l.flagCode, l.description, l.status, l.sortOrder, l.metadata]);
const courseFp = (c: { key: string; title: string; description: string | null; isDefault: boolean; status: string; sortOrder: number; metadata: unknown }, languageCode: string) =>
  stableHash([c.key, languageCode, c.title, c.description, c.isDefault, c.status, c.sortOrder, c.metadata]);
const tagFp = (t: { key: string; label: string; kind: string; metadata: unknown }) => stableHash([t.key, t.label, t.kind, t.metadata]);
const mediaFp = (m: { storage: string; storageKey: string; kind: string; mimeType: string | null; sizeBytes: number | null; checksum: string | null; status: string; title: string | null; altText: string | null; description: string | null }) =>
  stableHash([m.storage, m.storageKey, m.kind, m.mimeType, m.sizeBytes, m.checksum, m.status, m.title, m.altText, m.description]);

async function loadExisting(prisma: PrismaClient): Promise<Existing> {
  const [languages, courses, tags, media, levels, modules, lessons, assessments] = await Promise.all([
    prisma.learningLanguage.findMany(),
    prisma.learningCourse.findMany({ include: { language: { select: { code: true } } } }),
    prisma.learningTag.findMany(),
    prisma.learningMedia.findMany(),
    prisma.learningLevel.findMany({ select: { id: true, key: true, contentHash: true, status: true, course: { select: { key: true } } } }),
    prisma.learningModule.findMany({ select: { id: true, key: true, contentHash: true, parentId: true, status: true, level: { select: { key: true, course: { select: { key: true } } } } } }),
    prisma.learningLesson.findMany({ select: { id: true, key: true, contentHash: true, contentLessonId: true, status: true, metadata: true, course: { select: { key: true } } } }),
    prisma.learningAssessment.findMany({ select: { id: true, key: true, contentHash: true, status: true, language: { select: { code: true } } } }),
  ]);
  return {
    languages: new Map(languages.map((l) => [l.code, { id: l.id, fp: languageFp(l) }])),
    courses: new Map(courses.map((c) => [c.key, { id: c.id, fp: courseFp(c, c.language.code) }])),
    tags: new Map(tags.map((t) => [t.key, { id: t.id, fp: tagFp(t) }])),
    media: new Map(media.map((m) => [`${m.storage}:${m.storageKey}`, { id: m.id, fp: mediaFp(m) }])),
    levels: new Map(levels.map((l) => [`${l.course.key}/${l.key}`, { id: l.id, hash: l.contentHash, status: l.status }])),
    modules: new Map(modules.map((m) => [`${m.level.course.key}/${m.level.key}/${m.key}`, { id: m.id, hash: m.contentHash, parentId: m.parentId, status: m.status }])),
    lessons: new Map(lessons.map((l) => [`${l.course.key}/${l.key}`, { id: l.id, hash: l.contentHash, contentLessonId: l.contentLessonId, status: l.status, metadata: l.metadata }])),
    assessments: new Map(assessments.map((a) => [`${a.language.code}/${a.key}`, { id: a.id, hash: a.contentHash, status: a.status }])),
  };
}

// ------------------------------------------------------------------ writing

async function importAll(
  prisma: PrismaClient,
  b: ContentBundle,
  db: Existing,
  counts: Record<Entity, Counts>,
  rows: Record<'blocks' | 'exercises' | 'questions' | 'vocabulary' | 'mediaLinks' | 'lessonTags', number>,
  failures: string[],
): Promise<void> {
  const ids = {
    language: new Map<string, string>(),
    course: new Map<string, string>(),
    tag: new Map<string, string>(),
    media: new Map<string, string>(),
    level: new Map<string, string>(),
    module: new Map<string, string>(),
    lesson: new Map<string, string>(),
  };
  // Dry run: placeholder ids stand in for rows that would be created.
  const pending = (what: string) => `(new ${what})`;
  const decide = (have: { fp?: string; hash?: string } | undefined, next: string): 'insert' | 'update' | 'skip' =>
    !have ? 'insert' : (have.fp ?? have.hash) === next ? 'skip' : 'update';
  const bump = (e: Entity, d: 'insert' | 'update' | 'skip') => {
    counts[e][d === 'insert' ? 'inserted' : d === 'update' ? 'updated' : 'skipped'] += 1;
  };

  // languages
  for (const l of b.languages) {
    const have = db.languages.get(l.code);
    const d = decide(have, languageFp(l));
    bump('languages', d);
    if (!APPLY || d === 'skip') {
      ids.language.set(l.code, have?.id ?? pending('language'));
      continue;
    }
    const data = { code: l.code, slug: l.slug, name: l.name, nativeName: l.nativeName, flagCode: l.flagCode, description: l.description, status: l.status, sortOrder: l.sortOrder, metadata: json(l.metadata) };
    const row = await prisma.learningLanguage.upsert({ where: { code: l.code }, create: data, update: data, select: { id: true } });
    ids.language.set(l.code, row.id);
  }

  // courses
  for (const c of b.courses) {
    const have = db.courses.get(c.key);
    const d = decide(have, courseFp(c, c.languageCode));
    bump('courses', d);
    if (!APPLY || d === 'skip') {
      ids.course.set(c.key, have?.id ?? pending('course'));
      continue;
    }
    const data = { key: c.key, languageId: ids.language.get(c.languageCode)!, title: c.title, description: c.description, isDefault: c.isDefault, status: c.status, sortOrder: c.sortOrder, metadata: json(c.metadata) };
    const row = await prisma.learningCourse.upsert({ where: { key: c.key }, create: data, update: data, select: { id: true } });
    ids.course.set(c.key, row.id);
  }

  // tags
  for (const t of b.tags) {
    const have = db.tags.get(t.key);
    const d = decide(have, tagFp(t));
    bump('tags', d);
    if (!APPLY || d === 'skip') {
      ids.tag.set(t.key, have?.id ?? pending('tag'));
      continue;
    }
    const data = { key: t.key, label: t.label, kind: t.kind, metadata: json(t.metadata) };
    const row = await prisma.learningTag.upsert({ where: { key: t.key }, create: data, update: data, select: { id: true } });
    ids.tag.set(t.key, row.id);
  }

  // media (location and metadata only; files stay where they are)
  for (const m of b.media) {
    const have = db.media.get(m.key);
    const d = decide(have, mediaFp(m));
    bump('media', d);
    if (!APPLY || d === 'skip') {
      ids.media.set(m.key, have?.id ?? pending('media'));
      continue;
    }
    const data = { storage: m.storage, storageKey: m.storageKey, kind: m.kind, mimeType: m.mimeType, sizeBytes: m.sizeBytes, checksum: m.checksum, status: m.status, title: m.title, altText: m.altText, description: m.description };
    const row = await prisma.learningMedia.upsert({ where: { storage_storageKey: { storage: m.storage, storageKey: m.storageKey } }, create: data, update: data, select: { id: true } });
    ids.media.set(m.key, row.id);
  }

  // levels
  for (const l of b.levels) {
    const k = `${l.courseKey}/${l.key}`;
    const have = db.levels.get(k);
    const d = decide(have ? { hash: have.hash } : undefined, l.contentHash);
    bump('levels', d);
    if (!APPLY || d === 'skip') {
      ids.level.set(k, have?.id ?? pending('level'));
      continue;
    }
    const courseId = ids.course.get(l.courseKey)!;
    const data = { courseId, key: l.key, code: l.code, kind: l.kind, cefr: l.cefr, title: l.title, sidebarLabel: l.sidebarLabel, tag: l.tag, description: l.description, iconKey: l.iconKey, status: l.status, sortOrder: l.sortOrder, metadata: json(l.metadata), contentHash: l.contentHash };
    const row = await prisma.learningLevel.upsert({ where: { courseId_key: { courseId, key: l.key } }, create: data, update: data, select: { id: true } });
    ids.level.set(k, row.id);
  }

  // modules, parents first
  const depth = (m: (typeof b.modules)[number]): number => {
    let n = 0;
    let p = m.parentKey;
    while (p) {
      n += 1;
      p = b.modules.find((x) => x.courseKey === m.courseKey && x.levelKey === m.levelKey && x.key === p)?.parentKey ?? null;
    }
    return n;
  };
  for (const m of [...b.modules].sort((x, y) => depth(x) - depth(y))) {
    const k = `${m.courseKey}/${m.levelKey}/${m.key}`;
    const levelId = ids.level.get(`${m.courseKey}/${m.levelKey}`)!;
    const parentId = m.parentKey ? ids.module.get(`${m.courseKey}/${m.levelKey}/${m.parentKey}`)! : null;
    const have = db.modules.get(k);
    const d = decide(have ? { hash: have.hash } : undefined, m.contentHash);
    bump('modules', d);
    if (!APPLY || d === 'skip') {
      ids.module.set(k, have?.id ?? pending('module'));
      continue;
    }
    const data = { levelId, parentId, key: m.key, title: m.title, description: m.description, skill: m.skill, objectives: m.objectives, status: m.status, sortOrder: m.sortOrder, metadata: json(m.metadata), contentHash: m.contentHash };
    const row = await prisma.learningModule.upsert({ where: { levelId_key: { levelId, key: m.key } }, create: data, update: data, select: { id: true } });
    ids.module.set(k, row.id);
  }

  // lessons: one transaction each
  const courseLanguage = new Map(b.courses.map((c) => [c.key, c.languageCode]));
  for (const l of b.lessons) {
    const k = `${l.courseKey}/${l.key}`;
    const have = db.lessons.get(k);
    const haveMeta = have?.metadata && typeof have.metadata === 'object' ? (have.metadata as Record<string, unknown>) : {};
    if (haveMeta.managedBy === 'german-content-importer' && l.blocks.length === 0) {
      bump('lessons', 'skip');
      ids.lesson.set(k, have!.id);
      continue;
    }
    const d = decide(have ? { hash: have.hash } : undefined, l.contentHash);
    if (d !== 'skip') {
      rows.blocks += l.blocks.length;
      rows.exercises += l.exercises.length;
      rows.questions += l.exercises.reduce((s, e) => s + e.questions.length, 0);
      rows.vocabulary += l.vocabulary.length;
      rows.mediaLinks += l.mediaRefs.length;
      rows.lessonTags += l.tags.length;
    }
    if (!APPLY || d === 'skip') {
      bump('lessons', d);
      ids.lesson.set(k, have?.id ?? pending('lesson'));
      continue;
    }
    try {
      const id = await writeLesson(prisma, l, have?.id ?? null, {
        languageId: ids.language.get(courseLanguage.get(l.courseKey)!)!,
        courseId: ids.course.get(l.courseKey)!,
        levelId: ids.level.get(`${l.courseKey}/${l.levelKey}`)!,
        moduleId: l.moduleKey ? ids.module.get(`${l.courseKey}/${l.levelKey}/${l.moduleKey}`)! : null,
        media: ids.media,
        tags: ids.tag,
      });
      ids.lesson.set(k, id);
      bump('lessons', d);
    } catch (e) {
      counts.lessons.failed += 1;
      failures.push(`lesson ${k}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // shared content links, once every lesson exists
  if (APPLY) {
    const current = new Map(
      (await prisma.learningLesson.findMany({ select: { id: true, contentLessonId: true } })).map((r) => [r.id, r.contentLessonId]),
    );
    for (const l of b.lessons) {
      const id = ids.lesson.get(`${l.courseKey}/${l.key}`);
      if (!id || !current.has(id)) continue;
      const want = l.contentLessonKey ? ids.lesson.get(`${l.courseKey}/${l.contentLessonKey}`) ?? null : null;
      if (current.get(id) !== want) await prisma.learningLesson.update({ where: { id }, data: { contentLessonId: want } });
    }
  }

  // assessments
  for (const a of b.assessments) {
    const k = `${a.languageCode}/${a.key}`;
    const have = db.assessments.get(k);
    const d = decide(have ? { hash: have.hash } : undefined, a.contentHash);
    bump('assessments', d);
    if (!APPLY || d === 'skip') continue;
    const languageId = ids.language.get(a.languageCode)!;
    const data = {
      languageId,
      levelId: a.levelKey && a.courseKey ? ids.level.get(`${a.courseKey}/${a.levelKey}`) ?? null : null,
      lessonId: a.lessonKey && a.courseKey ? ids.lesson.get(`${a.courseKey}/${a.lessonKey}`) ?? null : null,
      key: a.key,
      title: a.title,
      kind: a.kind,
      description: a.description,
      timeLimitSec: a.timeLimitSec,
      totalMarks: a.totalMarks,
      passPercent: a.passPercent,
      sections: json(a.sections),
      status: a.status,
      sortOrder: a.sortOrder,
      contentHash: a.contentHash,
    };
    await prisma.learningAssessment.upsert({ where: { languageId_key: { languageId, key: a.key } }, create: data, update: data });
  }

  // rows in the database that the bundle no longer has: never deleted
  const inBundle = {
    languages: new Set(b.languages.map((l) => l.code)),
    courses: new Set(b.courses.map((c) => c.key)),
    levels: new Set(b.levels.map((l) => `${l.courseKey}/${l.key}`)),
    modules: new Set(b.modules.map((m) => `${m.courseKey}/${m.levelKey}/${m.key}`)),
    lessons: new Set(b.lessons.map((l) => `${l.courseKey}/${l.key}`)),
    assessments: new Set(b.assessments.map((a) => `${a.languageCode}/${a.key}`)),
  };
  const leftovers: Array<[Entity, string[], (ids: string[]) => Promise<unknown>]> = [
    ['levels', [...db.levels].filter(([k, v]) => !inBundle.levels.has(k) && v.status !== 'ARCHIVED').map(([, v]) => v.id), (x) => prisma.learningLevel.updateMany({ where: { id: { in: x } }, data: { status: 'ARCHIVED' } })],
    ['modules', [...db.modules].filter(([k, v]) => !inBundle.modules.has(k) && v.status !== 'ARCHIVED').map(([, v]) => v.id), (x) => prisma.learningModule.updateMany({ where: { id: { in: x } }, data: { status: 'ARCHIVED' } })],
    ['lessons', [...db.lessons].filter(([k, v]) => !inBundle.lessons.has(k) && v.status !== 'ARCHIVED').map(([, v]) => v.id), (x) => prisma.learningLesson.updateMany({ where: { id: { in: x } }, data: { status: 'ARCHIVED' } })],
    ['assessments', [...db.assessments].filter(([k, v]) => !inBundle.assessments.has(k) && v.status !== 'ARCHIVED').map(([, v]) => v.id), (x) => prisma.learningAssessment.updateMany({ where: { id: { in: x } }, data: { status: 'ARCHIVED' } })],
  ];
  for (const [entity, list, archive] of leftovers) {
    counts[entity].notInBundle = list.length;
    if (APPLY && ARCHIVE_MISSING && list.length) {
      await archive(list);
      counts[entity].archived = list.length;
    }
  }
  counts.languages.notInBundle = [...db.languages.keys()].filter((k) => !inBundle.languages.has(k)).length;
  counts.courses.notInBundle = [...db.courses.keys()].filter((k) => !inBundle.courses.has(k)).length;
}

interface LessonRefs {
  languageId: string;
  courseId: string;
  levelId: string;
  moduleId: string | null;
  media: Map<string, string>;
  tags: Map<string, string>;
}

async function writeLesson(prisma: PrismaClient, l: BundleLesson, existingId: string | null, r: LessonRefs): Promise<string> {
  return prisma.$transaction(
    async (tx) => {
      const data = {
        languageId: r.languageId,
        courseId: r.courseId,
        levelId: r.levelId,
        moduleId: r.moduleId,
        key: l.key,
        name: l.name,
        title: l.title,
        nodeType: l.nodeType,
        renderer: l.renderer,
        action: jsonOrNull(l.action),
        cefr: l.cefr,
        skill: l.skill,
        description: l.description,
        objectives: l.objectives,
        status: l.status,
        sortOrder: l.sortOrder,
        contentHash: l.contentHash,
        source: json(l.source),
        metadata: json(l.metadata),
        publishedAt: l.status === 'PUBLISHED' ? new Date() : null,
      };
      let lessonId: string;
      if (existingId) {
        lessonId = existingId;
        await tx.learningLesson.update({ where: { id: existingId }, data: { ...data, version: { increment: 1 } } });
        // the lesson's content is replaced as a whole (rows are identified by their keys)
        await tx.learningLessonBlock.deleteMany({ where: { lessonId } });
        await tx.learningExercise.deleteMany({ where: { lessonId } });
        await tx.learningVocabulary.deleteMany({ where: { lessonId } });
        await tx.learningLessonMedia.deleteMany({ where: { lessonId } });
        await tx.learningLessonTag.deleteMany({ where: { lessonId } });
      } else {
        lessonId = (await tx.learningLesson.create({ data, select: { id: true } })).id;
      }
      if (l.blocks.length)
        await tx.learningLessonBlock.createMany({
          data: l.blocks.map((b) => ({ lessonId, key: b.key, blockType: b.blockType, title: b.title, data: json(b.data), sortOrder: b.sortOrder, contentHash: b.contentHash })),
        });
      for (const e of l.exercises) {
        await tx.learningExercise.create({
          data: {
            lessonId,
            key: e.key,
            title: e.title,
            instructions: e.instructions,
            kind: e.kind,
            isAssessment: e.isAssessment,
            scoring: json(e.scoring),
            sourceBlock: e.sourceBlock,
            sourcePath: e.sourcePath,
            status: e.status,
            sortOrder: e.sortOrder,
            contentHash: e.contentHash,
            questions: {
              createMany: {
                data: e.questions.map((q) => ({
                  key: q.key,
                  kind: q.kind,
                  prompt: q.prompt,
                  options: jsonOrNull(q.options),
                  answer: jsonOrNull(q.answer),
                  explanation: q.explanation,
                  translations: json(q.translations),
                  mediaId: q.mediaKey ? r.media.get(q.mediaKey) ?? null : null,
                  tag: q.tag,
                  sortOrder: q.sortOrder,
                  sourcePath: q.sourcePath,
                  raw: json(q.raw),
                  contentHash: q.contentHash,
                })),
              },
            },
          },
        });
      }
      if (l.vocabulary.length)
        await tx.learningVocabulary.createMany({
          data: l.vocabulary.map((v) => ({
            languageId: r.languageId,
            levelId: r.levelId,
            lessonId,
            key: v.key,
            term: v.term,
            termNormalized: v.termNormalized,
            translations: json(v.translations),
            partOfSpeech: v.partOfSpeech,
            gender: v.gender,
            plural: v.plural,
            ipa: v.ipa,
            example: v.example,
            exampleTranslations: json(v.exampleTranslations),
            audioMediaId: v.audioMediaKey ? r.media.get(v.audioMediaKey) ?? null : null,
            imageMediaId: v.imageMediaKey ? r.media.get(v.imageMediaKey) ?? null : null,
            tags: v.tags,
            sortOrder: v.sortOrder,
            contentHash: v.contentHash,
          })),
        });
      if (l.mediaRefs.length)
        await tx.learningLessonMedia.createMany({
          data: l.mediaRefs.map((m) => ({ lessonId, mediaId: r.media.get(m.mediaKey)!, blockKey: m.blockKey, path: m.path, role: m.role })),
        });
      if (l.tags.length) await tx.learningLessonTag.createMany({ data: l.tags.map((t) => ({ lessonId, tagId: r.tags.get(t)! })) });
      return lessonId;
    },
    { timeout: 120_000, maxWait: 30_000 },
  );
}

// ------------------------------------------------------------------- report

function writeReport(
  b: ContentBundle,
  checksum: string,
  started: Date,
  counts: Record<Entity, Counts>,
  rows: Record<string, number>,
  failures: string[],
): void {
  const finished = new Date();
  const mode = APPLY ? 'apply' : 'dry-run';
  const missing = b.media.filter((m) => m.status === 'MISSING');
  const external = b.media.filter((m) => m.status === 'UNVERIFIED');
  const report = {
    mode,
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    durationMs: finished.getTime() - started.getTime(),
    bundle: { path: BUNDLE_PATH, checksum, generatedAt: b.generatedAt, source: b.source },
    counts,
    rows: { note: APPLY ? 'rows written for inserted/updated lessons' : 'rows that WOULD be written for inserted/updated lessons', ...rows },
    media: { total: b.media.length, available: b.media.length - missing.length - external.length, missing: missing.map((m) => m.storageKey), externalUnverified: external.map((m) => m.storageKey) },
    warnings: b.warnings,
    failures,
  };
  mkdirSync(REPORT_DIR, { recursive: true });
  const stamp = started.toISOString().replace(/[:.]/g, '-');
  const base = path.join(REPORT_DIR, `import-${stamp}-${mode}`);
  writeFileSync(base + '.json', JSON.stringify(report, null, 2) + '\n');
  const line = (e: string, c: Counts) => `| ${e} | ${c.inserted} | ${c.updated} | ${c.skipped} | ${c.failed} | ${c.notInBundle} | ${c.archived} |`;
  const md = [
    `# Learning content import — ${mode}`,
    '',
    `- When: ${started.toISOString()} (${report.durationMs} ms)`,
    `- Bundle: \`${BUNDLE_PATH}\` (sha256 ${checksum.slice(0, 16)}…, generated ${b.generatedAt}, source ${b.source.commit?.slice(0, 7) ?? 'unknown'}${b.source.dirty ? ' + uncommitted changes' : ''})`,
    APPLY ? '- Changes were written to the database.' : '- **Dry run: nothing was written.** Counts show what `--apply` would do.',
    '',
    '| Entity | Inserted | Updated | Skipped (unchanged) | Failed | In DB, not in bundle | Archived |',
    '|---|---|---|---|---|---|---|',
    ...ENTITIES.map((e) => line(e, counts[e])),
    '',
    `Child rows ${APPLY ? 'written' : 'that would be written'} for new or changed lessons: ${Object.entries(rows).map(([k, v]) => `${k} ${v}`).join(', ')}.`,
    '',
    `Media: ${b.media.length} references — ${report.media.available} files present, ${missing.length} missing, ${external.length} on the internet (not checked).`,
    ...(missing.length ? ['', '<details><summary>Missing media files</summary>', '', ...missing.map((m) => `- \`${m.storageKey}\``), '', '</details>'] : []),
    '',
    `Warnings from extraction: ${b.warnings.length}.`,
    ...(failures.length ? ['', '## Failures', '', ...failures.map((f) => `- ${f}`)] : ['', 'Failures: none.']),
    '',
  ].join('\n');
  writeFileSync(base + '.md', md);
  console.log(md.split('\n').filter((l) => !l.startsWith('- `') && !/details>/.test(l)).join('\n'));
  console.log(`Report: ${base}.md (+ .json)`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
