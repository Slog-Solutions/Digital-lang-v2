import { z } from 'zod';
import { BUNDLE_FORMAT, mediaKeyOf, type ContentBundle } from './bundle-types';

/**
 * Validates a content bundle before anything is written: the shape of every
 * row (zod), unique keys, and that every reference (course -> language,
 * lesson -> level/module, media, tags, shared content, assessments) points
 * at something that exists in the same bundle.
 */

const status = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
const text = z.string().min(1);
const nstr = z.string().nullable();
const json = z.record(z.string(), z.unknown());
const hash = z.string().regex(/^[0-9a-f]{64}$/);
const order = z.number().int().min(0);

const zQuestion = z.object({
  key: text,
  kind: text,
  prompt: z.string(),
  options: z.array(z.unknown()).nullable(),
  answer: json.nullable(),
  explanation: nstr,
  translations: json,
  tag: nstr,
  sortOrder: order,
  sourcePath: nstr,
  mediaKey: nstr,
  raw: z.unknown(),
  contentHash: hash,
});

const zExercise = z.object({
  key: text,
  title: nstr,
  instructions: nstr,
  kind: text,
  isAssessment: z.boolean(),
  scoring: json,
  sourceBlock: nstr,
  sourcePath: nstr,
  status,
  sortOrder: order,
  contentHash: hash,
  questions: z.array(zQuestion),
});

const zVocabulary = z.object({
  key: text,
  term: text,
  termNormalized: text,
  translations: json,
  partOfSpeech: nstr,
  gender: nstr,
  plural: nstr,
  ipa: nstr,
  example: nstr,
  exampleTranslations: json,
  audioMediaKey: nstr,
  imageMediaKey: nstr,
  tags: z.array(z.string()),
  sortOrder: order,
  contentHash: hash,
});

const zLesson = z.object({
  courseKey: text,
  levelKey: text,
  moduleKey: nstr,
  key: text,
  name: nstr,
  title: text,
  nodeType: z.enum(['LESSON', 'EXERCISE', 'RESOURCE']),
  renderer: text,
  action: json.nullable(),
  cefr: nstr,
  skill: nstr,
  description: nstr,
  objectives: z.array(z.string()),
  contentLessonKey: nstr,
  status,
  sortOrder: order,
  source: json,
  metadata: json,
  tags: z.array(z.string()),
  blocks: z.array(z.object({ key: text, blockType: text, title: nstr, data: z.unknown(), sortOrder: order, contentHash: hash })),
  exercises: z.array(zExercise),
  vocabulary: z.array(zVocabulary),
  mediaRefs: z.array(z.object({ blockKey: text, path: text, role: text, mediaKey: text })),
  contentHash: hash,
});

export const zBundle = z.object({
  format: z.literal(BUNDLE_FORMAT),
  generatedAt: text,
  source: z.object({ commit: nstr, dirty: z.boolean(), files: z.array(z.string()) }),
  languages: z.array(
    z.object({
      code: z.string().regex(/^[a-z]{2,3}$/),
      slug: z.string().regex(/^[a-z][a-z0-9-]*$/),
      name: text,
      nativeName: nstr,
      flagCode: nstr,
      description: nstr,
      status,
      sortOrder: order,
      metadata: json,
    }),
  ),
  courses: z.array(
    z.object({ key: z.string().regex(/^[a-z][a-z0-9-]*$/), languageCode: text, title: text, description: nstr, isDefault: z.boolean(), status, sortOrder: order, metadata: json }),
  ),
  levels: z.array(
    z.object({
      courseKey: text,
      key: text,
      code: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
      kind: text,
      cefr: nstr,
      title: text,
      sidebarLabel: nstr,
      tag: nstr,
      description: nstr,
      iconKey: nstr,
      status,
      sortOrder: order,
      metadata: json,
      contentHash: hash,
    }),
  ),
  modules: z.array(
    z.object({
      courseKey: text,
      levelKey: text,
      key: text,
      parentKey: nstr,
      title: text,
      description: nstr,
      skill: nstr,
      objectives: z.array(z.string()),
      status,
      sortOrder: order,
      metadata: json,
      contentHash: hash,
    }),
  ),
  lessons: z.array(zLesson),
  media: z.array(
    z.object({
      key: text,
      storage: z.enum(['WEB_PUBLIC', 'LAB_DATA', 'LEARNING_PRIVATE', 'EXTERNAL']),
      storageKey: text,
      kind: z.enum(['audio', 'video', 'image', 'document']),
      mimeType: nstr,
      sizeBytes: z.number().int().min(0).nullable(),
      checksum: nstr,
      status: z.enum(['AVAILABLE', 'MISSING', 'UNVERIFIED']),
      title: nstr,
      altText: nstr,
      description: nstr,
    }),
  ),
  tags: z.array(z.object({ key: text, label: text, kind: text, metadata: json })),
  assessments: z.array(
    z.object({
      languageCode: text,
      key: text,
      title: text,
      kind: text,
      description: nstr,
      courseKey: nstr,
      levelKey: nstr,
      lessonKey: nstr,
      timeLimitSec: z.number().int().positive().nullable(),
      totalMarks: z.number().nonnegative().nullable(),
      passPercent: z.number().min(0).max(100).nullable(),
      sections: z.array(z.unknown()),
      status,
      sortOrder: order,
      contentHash: hash,
    }),
  ),
  warnings: z.array(z.object({ code: text, message: text, where: z.string().optional() })),
});

export interface ValidationResult {
  bundle: ContentBundle | null;
  errors: string[];
}

export function validateBundle(raw: unknown): ValidationResult {
  const parsed = zBundle.safeParse(raw);
  if (!parsed.success) {
    return { bundle: null, errors: parsed.error.issues.slice(0, 50).map((i) => `shape: ${i.path.join('.')}: ${i.message}`) };
  }
  const b = raw as ContentBundle;
  const errors: string[] = [];
  const dup = (what: string, keys: string[]) => {
    const seen = new Set<string>();
    for (const k of keys) {
      if (seen.has(k)) errors.push(`duplicate ${what}: ${k}`);
      seen.add(k);
    }
  };

  dup('language code', b.languages.map((l) => l.code));
  dup('language slug', b.languages.map((l) => l.slug));
  const languages = new Set(b.languages.map((l) => l.code));

  dup('course key', b.courses.map((c) => c.key));
  const courses = new Map(b.courses.map((c) => [c.key, c]));
  for (const c of b.courses) if (!languages.has(c.languageCode)) errors.push(`course ${c.key}: unknown language ${c.languageCode}`);
  for (const code of languages) if (b.courses.filter((c) => c.languageCode === code && c.isDefault).length > 1) errors.push(`language ${code}: more than one default course`);

  dup('level key', b.levels.map((l) => `${l.courseKey}/${l.key}`));
  dup('level code', b.levels.map((l) => `${l.courseKey}/${l.code}`));
  const levels = new Set(b.levels.map((l) => `${l.courseKey}/${l.key}`));
  for (const l of b.levels) if (!courses.has(l.courseKey)) errors.push(`level ${l.key}: unknown course ${l.courseKey}`);

  dup('module key', b.modules.map((m) => `${m.courseKey}/${m.levelKey}/${m.key}`));
  const modules = new Map(b.modules.map((m) => [`${m.courseKey}/${m.levelKey}/${m.key}`, m]));
  for (const m of b.modules) {
    if (!levels.has(`${m.courseKey}/${m.levelKey}`)) errors.push(`module ${m.key}: unknown level ${m.levelKey}`);
    if (m.parentKey && !modules.has(`${m.courseKey}/${m.levelKey}/${m.parentKey}`)) errors.push(`module ${m.key}: unknown parent ${m.parentKey}`);
    let p = m.parentKey;
    const chain = new Set([m.key]);
    while (p) {
      if (chain.has(p)) {
        errors.push(`module ${m.key}: parent cycle`);
        break;
      }
      chain.add(p);
      p = modules.get(`${m.courseKey}/${m.levelKey}/${p}`)?.parentKey ?? null;
    }
  }

  const media = new Set(b.media.map((m) => m.key));
  dup('media key', b.media.map((m) => m.key));
  for (const m of b.media) if (m.key !== mediaKeyOf(m.storage, m.storageKey)) errors.push(`media ${m.key}: key does not match storage + storageKey`);
  const tags = new Set(b.tags.map((t) => t.key));
  dup('tag key', b.tags.map((t) => t.key));

  dup('lesson key', b.lessons.map((l) => `${l.courseKey}/${l.key}`));
  const lessons = new Map(b.lessons.map((l) => [`${l.courseKey}/${l.key}`, l]));
  const courseLanguage = (courseKey: string) => courses.get(courseKey)?.languageCode ?? '?';
  dup('vocabulary key', b.lessons.flatMap((l) => l.vocabulary.map((v) => `${courseLanguage(l.courseKey)}/${v.key}`)));
  for (const l of b.lessons) {
    const where = `lesson ${l.courseKey}/${l.key}`;
    if (!levels.has(`${l.courseKey}/${l.levelKey}`)) errors.push(`${where}: unknown level ${l.levelKey}`);
    if (l.moduleKey && !modules.has(`${l.courseKey}/${l.levelKey}/${l.moduleKey}`)) errors.push(`${where}: unknown module ${l.moduleKey} in level ${l.levelKey}`);
    if (l.contentLessonKey) {
      const target = lessons.get(`${l.courseKey}/${l.contentLessonKey}`);
      if (!target) errors.push(`${where}: shares content of unknown lesson ${l.contentLessonKey}`);
      else if (target.contentLessonKey) errors.push(`${where}: shares content of ${l.contentLessonKey}, which itself shares content`);
      if (l.blocks.length) errors.push(`${where}: has its own blocks and also shares ${l.contentLessonKey}`);
    }
    dup(`block key in ${where}`, l.blocks.map((x) => x.key));
    dup(`exercise key in ${where}`, l.exercises.map((x) => x.key));
    for (const e of l.exercises) {
      dup(`question key in ${where} ${e.key}`, e.questions.map((q) => q.key));
      for (const q of e.questions) if (q.mediaKey && !media.has(q.mediaKey)) errors.push(`${where}: question ${q.key} uses unknown media ${q.mediaKey}`);
    }
    for (const v of l.vocabulary) {
      if (v.audioMediaKey && !media.has(v.audioMediaKey)) errors.push(`${where}: vocabulary ${v.key} uses unknown media`);
      if (v.imageMediaKey && !media.has(v.imageMediaKey)) errors.push(`${where}: vocabulary ${v.key} uses unknown media`);
    }
    const blockKeys = new Set(l.blocks.map((x) => x.key));
    dup(`media reference in ${where}`, l.mediaRefs.map((r) => `${r.blockKey}${r.path}`));
    for (const r of l.mediaRefs) {
      if (!media.has(r.mediaKey)) errors.push(`${where}: unknown media ${r.mediaKey}`);
      if (!blockKeys.has(r.blockKey)) errors.push(`${where}: media reference to unknown block ${r.blockKey}`);
    }
    for (const t of l.tags) if (!tags.has(t)) errors.push(`${where}: unknown tag ${t}`);
  }

  dup('assessment key', b.assessments.map((a) => `${a.languageCode}/${a.key}`));
  for (const a of b.assessments) {
    const where = `assessment ${a.key}`;
    if (!languages.has(a.languageCode)) errors.push(`${where}: unknown language ${a.languageCode}`);
    if (a.courseKey && !courses.has(a.courseKey)) errors.push(`${where}: unknown course ${a.courseKey}`);
    if (a.levelKey && !levels.has(`${a.courseKey}/${a.levelKey}`)) errors.push(`${where}: unknown level ${a.levelKey}`);
    if (a.lessonKey && !lessons.has(`${a.courseKey}/${a.lessonKey}`)) errors.push(`${where}: unknown lesson ${a.lessonKey}`);
  }
  return { bundle: errors.length ? null : b, errors };
}
