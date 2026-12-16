/**
 * Builds the learning-content bundle from the original source files.
 *
 * Run on a developer machine (it reads apps/web sources), from apps/server:
 *   npm run content:extract
 *
 * Reads only. Writes ./bundle/learning-content.bundle.json (+ .sha256), which
 * is git-ignored: it contains the language content. Load it with import.ts.
 */
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  BUNDLE_FORMAT,
  hashOf,
  type BundleAssessment,
  type BundleBlock,
  type BundleExercise,
  type BundleLesson,
  type BundleLevel,
  type BundleMedia,
  type BundleModule,
  type BundleQuestion,
  type BundleStatus,
  type BundleTag,
  type BundleWarning,
  type ContentBundle,
  type JsonObject,
} from './bundle-types';
import { readComponentConstants } from './component-constants';
import { ASSESSMENTS, COURSES, ENGLISH_COURSE, ENGLISH_LAB, GERMAN_LAB, LANGUAGES, type LessonContentDef } from './manifest';
import { jsonProblems, projectBlock, type MediaFolders, type ProjectContext } from './project';
import { validateBundle } from './validate';

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const OUT_DIR = path.join(__dirname, 'bundle');
const PUBLISHED: BundleStatus = 'PUBLISHED';

const warnings: BundleWarning[] = [];
const warn = (code: string, message: string, where?: string) => warnings.push({ code, message, ...(where ? { where } : {}) });
const files = new Set<string>();
const media = new Map<string, BundleMedia>();
const modCache = new Map<string, Record<string, unknown>>();

async function load(rel: string): Promise<Record<string, unknown>> {
  if (!modCache.has(rel)) {
    files.add(rel);
    modCache.set(rel, (await import(pathToFileURL(path.join(REPO, rel)).href)) as Record<string, unknown>);
  }
  return modCache.get(rel)!;
}

const isPlain = (v: unknown): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v);
const nul = <T>(v: T | undefined): T | null => (v === undefined ? null : v);

/** "ASSET:assets/german/x.jpg" (a bundler import) -> the site path of a public copy. */
function fixAssets(value: unknown, where: string): unknown {
  if (typeof value === 'string' && value.startsWith('ASSET:')) {
    const rel = value.slice('ASSET:'.length);
    const germanPrefix = GERMAN_LAB.importedAssetFolder.replace(/^apps\/web\/src\//, '');
    if (rel.startsWith(germanPrefix)) return GERMAN_LAB.importedAssetSitePath + rel.slice(germanPrefix.length);
    warn('bundled-asset', `${value} is a bundler import with no public copy; stored as /${rel}`, where);
    return '/' + rel;
  }
  if (Array.isArray(value)) return value.map((v) => fixAssets(v, where));
  if (isPlain(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixAssets(v, where)]));
  return value;
}

function blockTypeOf(key: string): string {
  const k = key.toUpperCase();
  if (/VIDEO/.test(k)) return 'video';
  if (/QUIZ|MCQ|QUESTION|EXERCISE|PRACTICE|FILL|DRILL|ACTIVITY|TASK/.test(k)) return 'exercise';
  if (/VOCAB|WORDS/.test(k)) return 'vocabulary';
  if (/EXAMPLE|SENTENCE/.test(k)) return 'examples';
  if (/RULE|TABLE|ROWS/.test(k)) return 'table';
  if (/DIALOGUE|CONVERSATION/.test(k)) return 'dialogue';
  return 'data';
}

function legacyOf(obj: JsonObject, mapped: string[], skip: string[]): JsonObject {
  const extras: JsonObject = {};
  for (const [k, v] of Object.entries(obj)) if (!mapped.includes(k) && !skip.includes(k)) extras[k] = v;
  // keys keeps the original order, including where the child list (units/children) sat
  return { keys: Object.keys(obj), extras };
}

function withHash<T extends object>(row: T): T & { contentHash: string } {
  return { ...row, contentHash: hashOf(row) };
}

function rehashExercise(e: BundleExercise): BundleExercise {
  const { contentHash: _old, ...rest } = e;
  return { ...rest, contentHash: hashOf(rest) };
}

type LessonDraft = Omit<BundleLesson, 'contentHash'>;

function newLesson(fields: Partial<LessonDraft> & Pick<LessonDraft, 'courseKey' | 'levelKey' | 'key' | 'title' | 'nodeType' | 'renderer'>): LessonDraft {
  return {
    moduleKey: null,
    name: null,
    action: null,
    cefr: null,
    skill: null,
    description: null,
    objectives: [],
    contentLessonKey: null,
    status: PUBLISHED,
    sortOrder: 0,
    source: {},
    metadata: {},
    tags: [],
    blocks: [],
    exercises: [],
    vocabulary: [],
    mediaRefs: [],
    ...fields,
  };
}

/** Blocks (and their projections) for one content definition. */
async function fillContent(lesson: LessonDraft, def: LessonContentDef): Promise<void> {
  const mediaFolders = new Map<string, MediaFolders>();
  const sourceInfo: JsonObject[] = [];
  const icons: JsonObject = {};
  const addBlock = (name: string, raw: unknown, origin: string, folders: MediaFolders) => {
    const where = `${lesson.courseKey}/${lesson.key}:${name}`;
    const value = fixAssets(raw, where);
    const { errors, dropped } = jsonProblems(value);
    if (errors.length) {
      warn('block-not-json', `${errors.length} value(s) cannot be stored as JSON, e.g. ${errors[0]}; block skipped`, where);
      return;
    }
    if (dropped.length) warn('undefined-dropped', `${dropped.length} properties set to undefined are omitted (same as absent)`, where);
    if (lesson.blocks.some((b) => b.key === name)) {
      warn('duplicate-block', `a second "${name}" from ${origin} was ignored`, where);
      return;
    }
    const data = JSON.parse(JSON.stringify(value)) as unknown;
    lesson.blocks.push({ key: name, blockType: blockTypeOf(name), title: null, data, sortOrder: lesson.blocks.length, contentHash: hashOf(data) });
    mediaFolders.set(name, folders);
  };

  for (const src of def.sources) {
    if (src.file) {
      const mod = await load(src.file);
      const names = src.exports ?? Object.keys(mod).filter((k) => k !== 'default' && k !== '__esModule' && k !== 'module.exports');
      const skipped: string[] = [];
      for (const name of names) {
        if (!(name in mod)) {
          warn('missing-export', `${src.file} has no export "${name}"`, lesson.key);
          continue;
        }
        const value = mod[name];
        if (typeof value === 'function') {
          skipped.push(name);
          continue;
        }
        addBlock(name, value, src.file, src.mediaFolders ?? {});
      }
      sourceInfo.push({ file: src.file, exports: names.filter((n) => !skipped.includes(n)), ...(skipped.length ? { codeLeftInFile: skipped } : {}) });
    }
    if (src.component) {
      files.add(src.component);
      const r = readComponentConstants(path.join(REPO, src.component), src.constants ?? []);
      for (const [name, why] of Object.entries(r.problems)) warn('constant-not-extracted', `${name}: ${why}`, src.component);
      for (const [name, v] of Object.entries(r.values)) addBlock(name, v, src.component, src.mediaFolders ?? {});
      Object.assign(icons, r.icons);
      sourceInfo.push({ component: src.component, constants: Object.keys(r.values) });
    }
  }
  lesson.source = { sources: sourceInfo };
  if (Object.keys(icons).length) lesson.metadata = { ...lesson.metadata, iconFields: icons };

  for (const block of lesson.blocks) {
    const ctx: ProjectContext = { publicDir: path.join(REPO, 'apps/web/public'), mediaFolders: mediaFolders.get(block.key) ?? {}, media, warnings };
    const p = projectBlock(lesson.key, block, ctx, lesson.vocabulary.length);
    for (const e of p.exercises) lesson.exercises.push(rehashExercise({ ...e, sortOrder: lesson.exercises.length }));
    lesson.vocabulary.push(...p.vocabulary);
    lesson.mediaRefs.push(...p.mediaRefs);
    if (p.unmappedQuestions) warn('question-answer-unmapped', `${p.unmappedQuestions} question(s) whose answer could not be matched to an option; kept as-is in the block`, `${lesson.key}:${block.key}`);
  }
}

// ---------------------------------------------------------------- English Lab

async function englishLab(levels: BundleLevel[], modules: BundleModule[], lessons: LessonDraft[]): Promise<void> {
  const { courseKey } = ENGLISH_LAB;
  const mod = await load(ENGLISH_LAB.syllabusFile);
  const spaces = mod.DATABASE_SYLLABUS_SPACES as JsonObject[];
  spaces.forEach((space, si) => {
    const id = String(space.id);
    const lv = ENGLISH_LAB.levels[id];
    if (!lv) throw new Error(`manifest has no level mapping for English Lab space ${id}`);
    levels.push(
      withHash({
        courseKey,
        key: id,
        code: lv.code,
        kind: lv.kind,
        cefr: lv.cefr,
        title: String(space.displayName),
        sidebarLabel: nul(space.sidebarLabel as string | undefined),
        tag: nul(space.tag as string | undefined),
        description: nul(space.description as string | undefined),
        iconKey: nul(space.iconType as string | undefined),
        status: PUBLISHED,
        sortOrder: si,
        metadata: { legacy: legacyOf(space, ['id', 'displayName', 'sidebarLabel', 'tag', 'description'], ['units']) },
      }),
    );
    const walk = (nodes: JsonObject[], parentKey: string | null) => {
      nodes.forEach((n, i) => {
        const key = String(n.id);
        const type = String(n.type);
        if (type === 'folder') {
          modules.push(
            withHash({
              courseKey,
              levelKey: id,
              key,
              parentKey,
              title: String(n.displayName),
              description: nul(n.description as string | undefined),
              skill: null,
              objectives: Array.isArray(n.objectives) ? (n.objectives as string[]) : [],
              status: PUBLISHED,
              sortOrder: i,
              metadata: { legacy: legacyOf(n, ['id', 'displayName', 'description', 'objectives'], ['children']) },
            }),
          );
          walk((n.children as JsonObject[]) ?? [], key);
          return;
        }
        if (Array.isArray(n.children) && n.children.length) warn('lesson-with-children', `${key} is a ${type} with children; children ignored`, key);
        const action = isPlain(n.action) ? (n.action as JsonObject) : null;
        lessons.push(
          newLesson({
            courseKey,
            levelKey: id,
            moduleKey: parentKey,
            key,
            name: nul(n.name as string | undefined),
            title: String(n.displayName),
            nodeType: type.toUpperCase(),
            renderer:
              ENGLISH_LAB.renderers[key] ??
              (action ? ENGLISH_LAB.actionRenderers[String(action.type)] : undefined) ??
              (type === 'resource' ? 'LingoWorkspace:resource' : 'LingoWorkspace:generic'),
            action,
            cefr: lv.cefr,
            description: nul(n.description as string | undefined),
            objectives: Array.isArray(n.objectives) ? (n.objectives as string[]) : [],
            sortOrder: i,
            metadata: { legacy: legacyOf(n, ['id', 'name', 'displayName', 'type', 'description', 'action', 'objectives'], ['children']) },
          }),
        );
      });
    };
    walk((space.units as JsonObject[]) ?? [], null);
  });
  await attachContent(lessons.filter((l) => l.courseKey === courseKey), ENGLISH_LAB.content);
}

async function attachContent(courseLessons: LessonDraft[], defs: LessonContentDef[]): Promise<void> {
  const byKey = new Map(courseLessons.map((l) => [l.key, l]));
  for (const def of defs) {
    const lesson = byKey.get(def.lessonKey);
    if (!lesson) {
      warn('unknown-lesson', `manifest content for "${def.lessonKey}" has no syllabus node; skipped`);
      continue;
    }
    await fillContent(lesson, def);
    for (const other of def.sharedBy ?? []) {
      const o = byKey.get(other);
      if (!o) warn('unknown-lesson', `"${other}" (shares ${def.lessonKey}) has no syllabus node`);
      else o.contentLessonKey = def.lessonKey;
    }
  }
}

// ----------------------------------------------------------------- German Lab

async function germanLab(levels: BundleLevel[], lessons: LessonDraft[]): Promise<void> {
  const { courseKey } = GERMAN_LAB;
  const mod = await load(GERMAN_LAB.syllabusFile);
  const spaces = mod.GERMAN_COURSE_SPACES as JsonObject[];
  const unitContent = mod.GERMAN_UNIT_CONTENT as Record<string, unknown>;
  const used = new Set<string>();
  spaces.forEach((space, si) => {
    const id = String(space.id);
    const lv = GERMAN_LAB.levels[id];
    if (!lv) throw new Error(`manifest has no level mapping for German space ${id}`);
    levels.push(
      withHash({
        courseKey,
        key: id,
        code: lv.code,
        kind: lv.kind,
        cefr: lv.cefr,
        title: String(space.displayName),
        sidebarLabel: nul(space.sidebarLabel as string | undefined),
        tag: nul(space.tag as string | undefined),
        description: nul(space.description as string | undefined),
        iconKey: nul(space.iconKey as string | undefined),
        status: PUBLISHED,
        sortOrder: si,
        metadata: { legacy: legacyOf(space, ['id', 'displayName', 'sidebarLabel', 'tag', 'description', 'iconKey'], ['units']) },
      }),
    );
    ((space.units as JsonObject[]) ?? []).forEach((u, i) => {
      const key = String(u.id);
      const lesson = newLesson({
        courseKey,
        levelKey: id,
        key,
        name: nul(u.folderName as string | undefined),
        title: String(u.displayName),
        nodeType: String(u.type).toUpperCase(),
        renderer: 'german-unit',
        cefr: lv.cefr,
        sortOrder: i,
        metadata: { legacy: legacyOf(u, ['id', 'folderName', 'displayName', 'type'], []) },
      });
      if (unitContent[key] !== undefined) {
        used.add(key);
        const where = `${courseKey}/${key}:GERMAN_UNIT_CONTENT`;
        const value = fixAssets(unitContent[key], where);
        const { errors } = jsonProblems(value);
        if (errors.length) warn('block-not-json', `${errors[0]}; block skipped`, where);
        else {
          const data = JSON.parse(JSON.stringify(value)) as unknown;
          lesson.blocks.push({ key: 'GERMAN_UNIT_CONTENT', blockType: 'data', title: null, data, sortOrder: 0, contentHash: hashOf(data) });
          lesson.source = { sources: [{ file: GERMAN_LAB.syllabusFile, exports: [`GERMAN_UNIT_CONTENT['${key}']`] }] };
        }
      }
      lessons.push(lesson);
    });
  });
  for (const k of Object.keys(unitContent)) if (!used.has(k)) warn('orphan-unit-content', `GERMAN_UNIT_CONTENT["${k}"] has no unit in GERMAN_COURSE_SPACES; skipped`);
  const courseLessons = lessons.filter((l) => l.courseKey === courseKey);
  const byKey = new Map(courseLessons.map((l) => [l.key, l]));
  for (const def of GERMAN_LAB.content) {
    const lesson = byKey.get(def.lessonKey);
    if (!lesson) {
      warn('unknown-lesson', `German content "${def.lessonKey}" has no unit; skipped`);
      continue;
    }
    // keep the unit's own GERMAN_UNIT_CONTENT block and source, then add the screen's constants
    const before = { blocks: lesson.blocks, source: lesson.source };
    lesson.blocks = [];
    await fillContent(lesson, def);
    const added = lesson.blocks.map((b) => ({ ...b, sortOrder: b.sortOrder + before.blocks.length }));
    lesson.blocks = [...before.blocks, ...added];
    lesson.source = { sources: [...(((before.source as JsonObject).sources as unknown[]) ?? []), ...(((lesson.source as JsonObject).sources as unknown[]) ?? [])] };
  }
  // the unit's own GERMAN_UNIT_CONTENT block may hold media too
  for (const lesson of courseLessons) {
    const own = lesson.blocks.find((b) => b.key === 'GERMAN_UNIT_CONTENT');
    if (!own) continue;
    const p = projectBlock(lesson.key, own, { publicDir: path.join(REPO, 'apps/web/public'), mediaFolders: {}, media, warnings }, lesson.vocabulary.length);
    lesson.mediaRefs.push(...p.mediaRefs);
    lesson.vocabulary.push(...p.vocabulary);
    for (const e of p.exercises) lesson.exercises.push(rehashExercise({ ...e, sortOrder: lesson.exercises.length }));
  }
}

// ------------------------------------------------------------- English Course

function courseAnswer(item: JsonObject): JsonObject | null {
  switch (item.kind) {
    case 'choice': {
      const choices = item.choices as string[];
      return { index: choices.indexOf(String(item.answer)), value: item.answer };
    }
    case 'multi':
      return { values: item.answers };
    case 'gap':
    case 'field':
      return { accepted: item.answers };
    case 'stress':
      return { index: item.answer, value: (item.units as string[])[item.answer as number] };
    case 'write':
      return { minWords: item.minWords, ...(item.mustUse ? { mustUse: item.mustUse, mustUseMin: item.mustUseMin ?? (item.mustUse as string[]).length } : {}), ...(item.model ? { model: item.model } : {}) };
    default:
      return null;
  }
}

async function englishCourse(levels: BundleLevel[], modules: BundleModule[], lessons: LessonDraft[], tags: BundleTag[], assessments: BundleAssessment[]): Promise<void> {
  const { courseKey } = ENGLISH_COURSE;
  // The base catalog is enough for CI, but a deployable bundle needs the private lessons.
  if (!existsSync(path.join(REPO, path.dirname(ENGLISH_COURSE.catalogFile), 'a2', 'index.ts'))) {
    throw new Error('Cannot extract the full English course without the private catalog/a2 sources. See docs/learning-content.md.');
  }
  const mod = await load(ENGLISH_COURSE.catalogFile);
  const validate = mod.validateCatalog as () => string[];
  const problems = validate();
  if (problems.length) throw new Error(`English Course catalog is invalid:\n${problems.join('\n')}`);
  const catalog = mod.CATALOG as JsonObject[];
  const catalogTags = mod.CATALOG_TAGS as Record<string, { label: string; activityKey?: string }>;
  for (const [key, t] of Object.entries(catalogTags)) tags.push({ key, label: t.label, kind: 'review', metadata: t.activityKey ? { activityKey: t.activityKey, course: courseKey } : { course: courseKey } });
  catalog.forEach((track, ti) => {
    const levelKey = String(track.key);
    levels.push(
      withHash({
        courseKey,
        key: levelKey,
        code: levelKey,
        kind: 'TRACK',
        cefr: null,
        title: String(track.title),
        sidebarLabel: null,
        tag: null,
        description: nul(track.description as string | undefined),
        iconKey: null,
        status: PUBLISHED,
        sortOrder: ti,
        metadata: {},
      }),
    );
    (track.units as JsonObject[]).forEach((unit, ui) => {
      const moduleKey = String(unit.key);
      modules.push(
        withHash({
          courseKey,
          levelKey,
          key: moduleKey,
          parentKey: null,
          title: String(unit.title),
          description: nul(unit.description as string | undefined),
          skill: null,
          objectives: [],
          status: PUBLISHED,
          sortOrder: ui,
          metadata: {},
        }),
      );
      (unit.activities as JsonObject[]).forEach((a, ai) => {
        const items = a.items as JsonObject[];
        const data = JSON.parse(JSON.stringify(a)) as unknown;
        const questions: BundleQuestion[] = items.map((item, i) => {
          const q: Omit<BundleQuestion, 'contentHash'> = {
            key: String(item.id),
            kind: String(item.kind),
            prompt: String(item.prompt ?? item.text ?? item.label ?? ''),
            options: (item.choices as unknown[] | undefined) ?? (item.units as unknown[] | undefined) ?? null,
            answer: courseAnswer(item),
            explanation: nul(item.explain as string | undefined),
            translations: {},
            tag: nul(item.tag as string | undefined),
            sortOrder: i,
            sourcePath: `/items/${i}`,
            mediaKey: null,
            raw: item,
          };
          return { ...q, contentHash: hashOf(q) };
        });
        const isTest = a.mode === 'test';
        const exercise = rehashExercise({
          key: 'items',
          title: String(a.title),
          instructions: nul(a.intro as string | undefined),
          kind: String(a.kind),
          isAssessment: isTest,
          scoring: { ...(a.sampleSize !== undefined ? { sampleSize: a.sampleSize } : {}), ...(a.shuffle ? { shuffle: true } : {}), ...(a.followUp ? { followUp: true } : {}) },
          sourceBlock: 'activity',
          sourcePath: '/items',
          status: PUBLISHED,
          sortOrder: 0,
          contentHash: '',
          questions,
        });
        const lessonKey = String(a.key);
        lessons.push(
          newLesson({
            courseKey,
            levelKey,
            moduleKey,
            key: lessonKey,
            title: String(a.title),
            nodeType: isTest ? 'EXERCISE' : 'LESSON',
            renderer: 'course-activity',
            cefr: nul(a.cefr as string | undefined),
            skill: nul(a.skill as string | undefined),
            description: nul(a.intro as string | undefined),
            sortOrder: ai,
            source: { sources: [{ file: ENGLISH_COURSE.catalogFile, activity: lessonKey }] },
            // test-mode answers never go to a student before submission (the English Course grades on the server)
            metadata: { kind: a.kind, mode: a.mode, ...(a.topic ? { topic: a.topic } : {}), ...(isTest ? { answersHidden: true } : {}) },
            tags: [...new Set(items.map((i) => i.tag).filter((t): t is string => typeof t === 'string'))],
            blocks: [{ key: 'activity', blockType: 'activity', title: null, data, sortOrder: 0, contentHash: hashOf(data) }],
            exercises: items.length ? [exercise] : [],
          }),
        );
        if (isTest) {
          assessments.push(
            withHash({
              languageCode: 'en',
              key: `en-course-${lessonKey}`,
              title: String(a.title),
              kind: 'course-test',
              description: nul(a.intro as string | undefined),
              courseKey,
              levelKey,
              lessonKey,
              timeLimitSec: null,
              totalMarks: 100,
              passPercent: null,
              sections: [{ key: 'items', title: String(a.title), exerciseKeys: ['items'], ...(a.sampleSize !== undefined ? { questionsPerAttempt: a.sampleSize } : {}) }],
              status: PUBLISHED,
              sortOrder: assessments.length,
            }),
          );
        }
      });
    });
  });
}

// ---------------------------------------------------------------------- main

async function main(): Promise<void> {
  const started = Date.now();
  const levels: BundleLevel[] = [];
  const modules: BundleModule[] = [];
  const lessons: LessonDraft[] = [];
  const tags: BundleTag[] = [];
  const assessments: BundleAssessment[] = [];

  await englishLab(levels, modules, lessons);
  await germanLab(levels, lessons);
  await englishCourse(levels, modules, lessons, tags, assessments);

  // manifest assessments: sections are the lesson's exercises (or the shared content lesson's)
  const lessonByKey = new Map(lessons.map((l) => [`${l.courseKey}/${l.key}`, l]));
  for (const a of ASSESSMENTS) {
    const lesson = lessonByKey.get(`${a.courseKey}/${a.lessonKey}`);
    if (!lesson) {
      warn('unknown-lesson', `assessment ${a.key}: no lesson ${a.lessonKey}`);
      continue;
    }
    const owner = lesson.contentLessonKey ? lessonByKey.get(`${a.courseKey}/${lesson.contentLessonKey}`)! : lesson;
    owner.exercises = owner.exercises.map((e) => rehashExercise({ ...e, isAssessment: true }));
    const tense = owner.blocks.find((b) => b.key === 'TENSE_WISE_QUIZZES_DATA')?.data as JsonObject | undefined;
    const sections = Array.isArray(tense?.sections)
      ? (tense!.sections as JsonObject[]).map((s) => ({ key: String(s.id), title: String(s.title), marks: s.marks ?? null, range: s.range ?? null, exerciseKeys: owner.exercises.map((e) => e.key) }))
      : owner.exercises.map((e) => ({ key: e.key, title: e.title, exerciseKeys: [e.key], questionCount: e.questions.length }));
    const marks = sections.reduce((sum, s) => sum + (typeof (s as JsonObject).marks === 'number' ? ((s as JsonObject).marks as number) : 0), 0);
    assessments.push(
      withHash({
        languageCode: a.languageCode,
        key: a.key,
        title: a.title,
        kind: a.kind,
        description: lesson.description,
        courseKey: a.courseKey,
        levelKey: lesson.levelKey,
        lessonKey: a.lessonKey,
        timeLimitSec: null,
        totalMarks: marks > 0 ? marks : null,
        passPercent: null,
        sections,
        status: PUBLISHED,
        sortOrder: assessments.length,
      }),
    );
  }

  // final lesson fields + hash
  const finished: BundleLesson[] = lessons.map((l) => {
    const hasContent = l.blocks.length > 0 || l.contentLessonKey !== null;
    const draft: LessonDraft = l.courseKey === ENGLISH_COURSE.courseKey ? l : { ...l, metadata: { ...l.metadata, hasContent } };
    return { ...draft, contentHash: hashOf(draft) };
  });

  let commit: string | null = null;
  let dirty = false;
  try {
    commit = execSync('git rev-parse HEAD', { cwd: REPO, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    dirty = execSync('git status --porcelain', { cwd: REPO, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().length > 0;
  } catch {
    /* not a git checkout */
  }

  const bundle: ContentBundle = {
    format: BUNDLE_FORMAT,
    generatedAt: new Date().toISOString(),
    source: { commit, dirty, files: [...files].sort() },
    languages: LANGUAGES.map((l) => ({
      code: l.code,
      slug: l.slug,
      name: l.name,
      nativeName: l.nativeName,
      flagCode: l.flagCode,
      description: l.description,
      status: PUBLISHED,
      sortOrder: l.sortOrder,
      metadata: {},
    })),
    courses: COURSES.map((c) => ({ key: c.key, languageCode: c.languageCode, title: c.title, description: c.description, isDefault: c.isDefault, status: PUBLISHED, sortOrder: c.sortOrder, metadata: {} })),
    levels,
    modules,
    lessons: finished,
    media: [...media.values()].sort((a, b) => a.key.localeCompare(b.key)),
    tags,
    assessments,
    warnings,
  };

  const { errors } = validateBundle(bundle);
  if (errors.length) {
    console.error(`Bundle is NOT valid (${errors.length} problem(s)):\n - ${errors.slice(0, 40).join('\n - ')}`);
    process.exitCode = 1;
    return;
  }
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
  const json = JSON.stringify(bundle);
  const out = path.join(OUT_DIR, 'learning-content.bundle.json');
  writeFileSync(out, json + '\n');
  const sha = hashOf(bundle);
  writeFileSync(out + '.sha256', `${sha}\n`);

  // summary
  const count = (pred: (l: BundleLesson) => boolean) => finished.filter(pred).length;
  const byCode = new Map<string, BundleWarning[]>();
  for (const w of warnings) byCode.set(w.code, [...(byCode.get(w.code) ?? []), w]);
  const sum = (f: (l: BundleLesson) => number) => finished.reduce((s, l) => s + f(l), 0);
  console.log(`Bundle written: ${path.relative(process.cwd(), out)} (${(json.length / 1024 / 1024).toFixed(2)} MB, sha256 ${sha.slice(0, 12)}…)`);
  console.log(`  source: ${commit?.slice(0, 7) ?? 'no git'}${dirty ? ' + uncommitted changes' : ''}, ${files.size} files`);
  console.log(`  languages ${bundle.languages.length}, courses ${bundle.courses.length}, levels ${levels.length}, modules ${modules.length}`);
  for (const c of COURSES)
    console.log(
      `  ${c.key.padEnd(15)} lessons ${count((l) => l.courseKey === c.key)} (with content ${count((l) => l.courseKey === c.key && (l.blocks.length > 0 || !!l.contentLessonKey))}), blocks ${sum((l) => (l.courseKey === c.key ? l.blocks.length : 0))}, exercises ${sum((l) => (l.courseKey === c.key ? l.exercises.length : 0))}, questions ${sum((l) => (l.courseKey === c.key ? l.exercises.reduce((s, e) => s + e.questions.length, 0) : 0))}, vocabulary ${sum((l) => (l.courseKey === c.key ? l.vocabulary.length : 0))}`,
    );
  const ms = [...media.values()];
  console.log(`  media ${ms.length}: available ${ms.filter((m) => m.status === 'AVAILABLE').length}, missing ${ms.filter((m) => m.status === 'MISSING').length}, external ${ms.filter((m) => m.status === 'UNVERIFIED').length}`);
  console.log(`  tags ${tags.length}, assessments ${assessments.length}`);
  console.log(`  warnings ${warnings.length}${[...byCode].map(([c, ws]) => `\n    ${c} (${ws.length}): ${ws.slice(0, 3).map((w) => `${w.where ? w.where + ': ' : ''}${w.message}`).join(' | ')}`).join('')}`);
  console.log(`  done in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
