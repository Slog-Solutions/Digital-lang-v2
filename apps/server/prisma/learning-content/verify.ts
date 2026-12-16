/**
 * End-to-end check that the database serves exactly the original content.
 *
 * Reads everything back through the live API and compares it, key order
 * included, with the original source files:
 * - the English and German syllabus trees, rebuilt by the web app's own
 *   adapters, against DATABASE_SYLLABUS_SPACES / GERMAN_COURSE_SPACES;
 * - every lesson block against the export or constant it came from.
 *
 * Run on a developer machine (it reads apps/web sources), from apps/server:
 *   LEARNING_API=http://localhost:8080/api LEARNING_USER=TCH-001 LEARNING_PASSWORD=... npm run content:verify
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LearningLessonView, LearningSyllabusView } from '@lab/shared';
import { readComponentConstants } from './component-constants';
import { ENGLISH_COURSE, ENGLISH_LAB, GERMAN_LAB, type LessonContentDef } from './manifest';

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const API = (process.env.LEARNING_API ?? 'http://localhost:8080/api').replace(/\/$/, '');
const USER = process.env.LEARNING_USER;
const PASSWORD = process.env.LEARNING_PASSWORD;

type Json = Record<string, unknown>;
const load = async (rel: string) => (await import(pathToFileURL(path.join(REPO, rel)).href)) as Json;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The same "bundler import -> public copy" mapping extract.ts applies. */
function fixAssets(value: unknown): unknown {
  if (typeof value === 'string' && value.startsWith('ASSET:')) {
    const rel = value.slice('ASSET:'.length);
    const prefix = GERMAN_LAB.importedAssetFolder.replace(/^apps\/web\/src\//, '');
    return rel.startsWith(prefix) ? GERMAN_LAB.importedAssetSitePath + rel.slice(prefix.length) : '/' + rel;
  }
  if (Array.isArray(value)) return value.map(fixAssets);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixAssets(v)]));
  return value;
}

async function main(): Promise<void> {
  if (!USER || !PASSWORD) throw new Error('Set LEARNING_USER and LEARNING_PASSWORD (a teacher or admin account).');
  const login = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceNumber: USER, password: PASSWORD }) });
  if (!login.ok) throw new Error(`Login failed: ${login.status}`);
  const { accessToken } = (await login.json()) as { accessToken: string };
  // the API allows about 100 requests a minute per client: wait and retry when it says so
  const get = async <T>(p: string): Promise<T> => {
    for (let attempt = 0; ; attempt++) {
      const r = await fetch(`${API}${p}`, { headers: { Authorization: `Bearer ${accessToken}` } });
      if (r.status === 429 && attempt < 30) {
        await new Promise((done) => setTimeout(done, (Number(r.headers.get('retry-after')) || 10) * 1000));
        continue;
      }
      if (!r.ok) throw new Error(`GET ${p} -> ${r.status}`);
      return (await r.json()) as T;
    }
  };
  const adapters = await load('apps/web/src/features/student/content/syllabus-adapters.ts');
  const problems: string[] = [];
  let checked = 0;

  // 1. syllabus trees
  const en = await get<LearningSyllabusView>('/learning/languages/en/syllabus?course=english-lab');
  const enOriginal = (await load(ENGLISH_LAB.syllabusFile)).DATABASE_SYLLABUS_SPACES;
  const enRebuilt = (adapters.toSyllabusSpaces as (v: LearningSyllabusView) => unknown)(en);
  checked += 1;
  if (!same(enRebuilt, enOriginal)) problems.push('English Lab syllabus differs from DATABASE_SYLLABUS_SPACES');
  const de = await get<LearningSyllabusView>('/learning/languages/de/syllabus?course=german-lab');
  const deModule = await load(GERMAN_LAB.syllabusFile);
  checked += 1;
  if (!same((adapters.toGermanSpaces as (v: LearningSyllabusView) => unknown)(de), deModule.GERMAN_COURSE_SPACES)) problems.push('German syllabus differs from GERMAN_COURSE_SPACES');

  // 2. German unit pages
  for (const [key, page] of Object.entries(deModule.GERMAN_UNIT_CONTENT as Json)) {
    const lesson = await get<LearningLessonView>(`/learning/courses/german-lab/lessons/${encodeURIComponent(key)}`);
    checked += 1;
    if (!same(lesson.blocks.find((b) => b.key === 'GERMAN_UNIT_CONTENT')?.data, fixAssets(page))) problems.push(`german-lab/${key}: GERMAN_UNIT_CONTENT differs`);
  }

  // 3. every lesson block against its source
  const check = async (course: string, defs: LessonContentDef[]) => {
    for (const def of defs) {
      const lesson = await get<LearningLessonView>(`/learning/courses/${course}/lessons/${encodeURIComponent(def.lessonKey)}`);
      const blocks = new Map(lesson.blocks.map((b) => [b.key, b.data]));
      for (const src of def.sources) {
        const originals: Json = {};
        if (src.file) {
          const mod = await load(src.file);
          for (const name of src.exports ?? Object.keys(mod).filter((k) => k !== 'default' && typeof mod[k] !== 'function')) originals[name] = mod[name];
        }
        if (src.component) Object.assign(originals, readComponentConstants(path.join(REPO, src.component), src.constants ?? []).values);
        for (const [name, value] of Object.entries(originals)) {
          checked += 1;
          // JSON.parse(JSON.stringify()) drops `undefined` properties exactly as storage does
          if (!blocks.has(name)) problems.push(`${course}/${def.lessonKey}: block ${name} missing`);
          else if (!same(blocks.get(name), JSON.parse(JSON.stringify(fixAssets(value))))) problems.push(`${course}/${def.lessonKey}: block ${name} differs from its source`);
        }
      }
      for (const shared of def.sharedBy ?? []) {
        const other = await get<LearningLessonView>(`/learning/courses/${course}/lessons/${encodeURIComponent(shared)}`);
        checked += 1;
        if (other.contentLessonKey !== def.lessonKey || !same(other.blocks, lesson.blocks)) problems.push(`${course}/${shared}: does not show the content of ${def.lessonKey}`);
      }
    }
  };
  await check('english-lab', ENGLISH_LAB.content);
  await check('german-lab', GERMAN_LAB.content);

  // 4. the English Course, as the server now serves it from the database, against the catalog files
  const catalog = await load(ENGLISH_COURSE.catalogFile);
  for (const track of catalog.CATALOG as Json[]) {
    for (const unit of track.units as Json[]) {
      for (const activity of unit.activities as Json[]) {
        const served = await get<Json>(`/english-course/staff/activities/${encodeURIComponent(String(activity.key))}`);
        const { sampleSize: _s, shuffle: _sh, items, ...rest } = activity;
        const expected = { ...rest, exerciseId: served.exerciseId, track: track.key, unitKey: unit.key, items };
        checked += 1;
        if (!same(served, JSON.parse(JSON.stringify(expected)))) problems.push(`english-course/${String(activity.key)}: served activity differs from the catalog`);
      }
    }
  }

  console.log(`Checked ${checked} syllabus trees, unit pages, lesson blocks and English Course activities against their source files.`);
  if (problems.length) {
    console.log(`MISMATCHES (${problems.length}):\n - ${problems.join('\n - ')}`);
    process.exitCode = 1;
  } else console.log('All identical (including key order).');
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
