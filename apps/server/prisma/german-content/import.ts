import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { LearningStatus, Prisma, PrismaClient } from '../../generated/prisma';
import { hashOf } from '../learning-content/bundle-types';
import {
  classifyGermanSourceFile,
  GERMAN_LEVEL_DESCRIPTIONS,
  GERMAN_MODULES,
  parseGermanDocument,
  scanGermanContentSource,
  type ParsedGermanDocument,
  type ScannedSourceFile,
} from './parser';

loadEnv({ path: path.resolve(__dirname, '../../.env') });

const DEFAULT_SOURCE = 'C:\\Users\\Sajal\\Desktop\\Shared\\German content.zip';
const DEFAULT_TARGET = process.env.LEARNING_CONTENT_STORAGE_ROOT || 'C:\\LabManagementPrivate\\learning-content';

const EXISTING_INTRO_A1_PLACEMENT: Record<string, { moduleKey: string; sortOrder: number; cefr: string | null; skill: string }> = {
  '00__01_Course_Overview': { moduleKey: '00_mod_overview', sortOrder: 0, cefr: null, skill: 'orientation' },
  '00__04_German_Language_Introduction': { moduleKey: '00_mod_overview', sortOrder: 1, cefr: null, skill: 'orientation' },
  '01__01_Alphabet_and_Pronunciation': { moduleKey: '01_mod_foundations', sortOrder: 0, cefr: 'A1', skill: 'pronunciation' },
  '01__02_Greetings_and_Basic_Expressions': { moduleKey: '01_mod_foundations', sortOrder: 1, cefr: 'A1', skill: 'communication' },
  '01__03_Self_Introduction': { moduleKey: '01_mod_foundations', sortOrder: 2, cefr: 'A1', skill: 'speaking' },
  '01__05_Personal_Information': { moduleKey: '01_mod_foundations', sortOrder: 3, cefr: 'A1', skill: 'communication' },
  '01__04_Numbers_Dates_and_Time': { moduleKey: '01_mod_numbers_nouns', sortOrder: 0, cefr: 'A1', skill: 'vocabulary' },
  '01__07_German_Nouns_and_Gender': { moduleKey: '01_mod_numbers_nouns', sortOrder: 1, cefr: 'A1', skill: 'grammar' },
};

export interface GermanImportOptions {
  sourcePath: string;
  targetDir: string;
  courseKey: string;
  apply: boolean;
  syncFilesOnly: boolean;
  publishVerified: boolean;
  rightsConfirmed: boolean;
  manifestOut: string | null;
  reportDir: string | null;
}

export interface GermanImportSummary {
  mode: 'dry-run' | 'sync-files-only' | 'apply-draft' | 'apply-published';
  sourceType: 'zip' | 'directory';
  sourcePath: string;
  targetDir: string;
  archiveSha256: string | null;
  discoveredFiles: number;
  eligibleFiles: number;
  rejectedEntries: Array<{ entry: string; reason: string }>;
  duplicateFiles: Array<{ file: string; duplicateOf: string }>;
  corruptedOrEmptyFiles: Array<{ file: string; reason: string }>;
  unsupportedFiles: Array<{ file: string; ext: string }>;
  levels: Record<string, { lessons: number; vocabRows: number; mcqQuestions: number; sourceBytes: number }>;
  counts: {
    modulesUpserted: number;
    lessonsUpserted: number;
    blocksUpserted: number;
    exercisesUpserted: number;
    questionsUpserted: number;
    vocabularyUpserted: number;
    assessmentsUpserted: number;
    mediaSynced: number;
    mediaLinksUpserted: number;
    unpopulatedStubsDemotedToDraft: number;
    introA1LessonsLinked: number;
  };
  warnings: string[];
  importRunId: string | null;
  documents: Array<{
    lessonKey: string;
    moduleKey: string;
    levelKey: string;
    cefr: string;
    sourceFilename: string;
    sourceSha256: string;
    storageKey: string;
    vocabCount: number;
    mcqCount: number;
    tableCount: number;
    promptCount: number;
    answerKeyStatus: string;
    confidence: string;
  }>;
}

function parseCliArgs(argv: string[]): GermanImportOptions {
  const getFlagValue = (flag: string): string | null => {
    const idx = argv.indexOf(flag);
    if (idx < 0 || idx + 1 >= argv.length) return null;
    return argv[idx + 1] ?? null;
  };
  return {
    sourcePath: getFlagValue('--source') ?? DEFAULT_SOURCE,
    targetDir: getFlagValue('--target') ?? DEFAULT_TARGET,
    courseKey: getFlagValue('--course') ?? 'german-lab',
    apply: argv.includes('--apply'),
    syncFilesOnly: argv.includes('--sync-files-only'),
    publishVerified: argv.includes('--publish-verified'),
    rightsConfirmed: argv.includes('--rights-confirmed'),
    manifestOut: getFlagValue('--manifest-out'),
    reportDir: getFlagValue('--report-dir'),
  };
}

function sha256File(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex');
}

/** Atomically writes a private learning asset if missing or checksum-different, verifying the final bytes. */
export function syncPrivateAssetAtomic(targetRoot: string, storageKey: string, data: Buffer, expectedSha256: string): string {
  const rawParts = storageKey.replace(/\\/g, '/').split('/');
  if (!storageKey || rawParts.some((p) => p === '..' || p === '.' || p.includes('\0'))) {
    throw new Error(`Unsafe storageKey for private asset: "${storageKey}"`);
  }
  const safeParts = rawParts.filter(Boolean);
  const dest = path.resolve(targetRoot, ...safeParts);
  const rootResolved = path.resolve(targetRoot);
  if (!dest.startsWith(rootResolved + path.sep)) {
    throw new Error(`Unsafe target path outside storage root: ${dest}`);
  }
  if (existsSync(dest) && sha256File(readFileSync(dest)) === expectedSha256) {
    return dest;
  }
  mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.tmp-${process.pid}-${Date.now()}`;
  try {
    writeFileSync(tmp, data);
    const writtenHash = sha256File(data);
    if (writtenHash !== expectedSha256) {
      throw new Error(`SHA-256 mismatch while staging ${storageKey}: expected ${expectedSha256}, got ${writtenHash}`);
    }
    renameSync(tmp, dest);
  } catch (err) {
    if (existsSync(tmp)) unlinkSync(tmp);
    throw err;
  }
  return dest;
}

export function buildGermanImportPlan(opts: Pick<GermanImportOptions, 'sourcePath' | 'targetDir'>) {
  const scan = scanGermanContentSource(opts.sourcePath);
  const duplicateFiles: GermanImportSummary['duplicateFiles'] = [];
  const corruptedOrEmptyFiles: GermanImportSummary['corruptedOrEmptyFiles'] = [];
  const unsupportedFiles: GermanImportSummary['unsupportedFiles'] = [];
  const eligibleFiles: ScannedSourceFile[] = [];

  for (const f of scan.files) {
    if (f.duplicateOf) {
      duplicateFiles.push({ file: f.relativePath, duplicateOf: f.duplicateOf });
      continue;
    }
    if (f.empty || f.corruptedReason) {
      corruptedOrEmptyFiles.push({ file: f.relativePath, reason: f.corruptedReason ?? 'Empty file (0 bytes or whitespace only)' });
      continue;
    }
    if (!f.supported || f.ext !== '.txt') {
      unsupportedFiles.push({ file: f.relativePath, ext: f.ext || '(none)' });
      continue;
    }
    eligibleFiles.push(f);
  }

  const parsedDocs: ParsedGermanDocument[] = eligibleFiles.map((file, idx) => {
    const mapping = classifyGermanSourceFile(file, idx);
    return parseGermanDocument(file, mapping, 'german');
  });

  parsedDocs.sort((a, b) => {
    const lvlCmp = a.mapping.levelKey.localeCompare(b.mapping.levelKey);
    if (lvlCmp !== 0) return lvlCmp;
    const modCmp = a.mapping.moduleKey.localeCompare(b.mapping.moduleKey);
    if (modCmp !== 0) return modCmp;
    return a.mapping.lessonOrder - b.mapping.lessonOrder;
  });

  return { scan, parsedDocs, duplicateFiles, corruptedOrEmptyFiles, unsupportedFiles };
}

function asJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

export async function runGermanContentImport(prisma: PrismaClient, opts: GermanImportOptions): Promise<GermanImportSummary> {
  if (opts.apply && opts.publishVerified && !opts.rightsConfirmed) {
    throw new Error('Refusing --publish-verified without explicit --rights-confirmed flag.');
  }

  const plan = buildGermanImportPlan({ sourcePath: opts.sourcePath, targetDir: opts.targetDir });
  const warnings: string[] = [];
  for (const r of plan.scan.rejectedEntries) warnings.push(`Rejected entry "${r.entry}": ${r.reason}`);
  for (const d of plan.duplicateFiles) warnings.push(`Skipped duplicate "${d.file}" (matches "${d.duplicateOf}")`);
  for (const c of plan.corruptedOrEmptyFiles) warnings.push(`Skipped unusable file "${c.file}": ${c.reason}`);
  for (const u of plan.unsupportedFiles) warnings.push(`Unsupported format skipped "${u.file}" (${u.ext})`);
  for (const doc of plan.parsedDocs) warnings.push(...doc.warnings);

  const levelsSummary: GermanImportSummary['levels'] = {};
  for (const doc of plan.parsedDocs) {
    const cefr = doc.mapping.cefr;
    const bucket = levelsSummary[cefr] ?? { lessons: 0, vocabRows: 0, mcqQuestions: 0, sourceBytes: 0 };
    bucket.lessons += 1;
    bucket.vocabRows += doc.vocabulary.length;
    bucket.mcqQuestions += doc.quiz?.questions.length ?? 0;
    bucket.sourceBytes += doc.file.sizeBytes;
    levelsSummary[cefr] = bucket;
  }

  const counts: GermanImportSummary['counts'] = {
    modulesUpserted: GERMAN_MODULES.length,
    lessonsUpserted: plan.parsedDocs.length,
    blocksUpserted: plan.parsedDocs.length,
    exercisesUpserted: plan.parsedDocs.filter((d) => d.exercise !== null).length,
    questionsUpserted: plan.parsedDocs.reduce((acc, d) => acc + (d.quiz?.questions.length ?? 0), 0),
    vocabularyUpserted: plan.parsedDocs.reduce((acc, d) => acc + d.vocabulary.length, 0),
    assessmentsUpserted: plan.parsedDocs.filter((d) => d.assessment !== null).length,
    mediaSynced: plan.parsedDocs.length,
    mediaLinksUpserted: plan.parsedDocs.length,
    unpopulatedStubsDemotedToDraft: 0,
    introA1LessonsLinked: 0,
  };

  let importRunId: string | null = null;
  const targetStatus: LearningStatus = opts.publishVerified ? LearningStatus.PUBLISHED : LearningStatus.DRAFT;
  const mode: GermanImportSummary['mode'] = opts.syncFilesOnly
    ? 'sync-files-only'
    : !opts.apply
      ? 'dry-run'
      : opts.publishVerified
        ? 'apply-published'
        : 'apply-draft';

  if (opts.apply || opts.syncFilesOnly) {
    for (const doc of plan.parsedDocs) {
      syncPrivateAssetAtomic(opts.targetDir, doc.media.storageKey, doc.file.buffer, doc.file.sha256);
    }
  }

  if (opts.apply && !opts.syncFilesOnly) {
    const importedLessonKeys = new Set(plan.parsedDocs.map((d) => d.mapping.lessonKey));

    await prisma.$transaction(
      async (tx) => {
        const language = await tx.learningLanguage.upsert({
          where: { code: 'de' },
          create: {
            code: 'de',
            slug: 'german',
            name: 'German',
            nativeName: 'Deutsch',
            status: targetStatus,
            sortOrder: 1,
            metadata: {},
          },
          update: {
            name: 'German',
            nativeName: 'Deutsch',
            ...(opts.publishVerified ? { status: LearningStatus.PUBLISHED } : {}),
          },
        });

        const course = await tx.learningCourse.upsert({
          where: { key: opts.courseKey },
          create: {
            languageId: language.id,
            key: opts.courseKey,
            title: 'German Lab',
            description: 'Level-wise CEFR German course from foundations through B1 intermediate.',
            isDefault: true,
            status: LearningStatus.PUBLISHED,
            sortOrder: 0,
            metadata: { curriculumMode: 'cefr-level-wise' },
          },
          update: {
            languageId: language.id,
            title: 'German Lab',
            status: LearningStatus.PUBLISHED,
          },
        });

        // 1. Upsert populated CEFR levels and modules without removing existing levels
        const levelIdByKey = new Map<string, string>();
        const existingLevels = await tx.learningLevel.findMany({ where: { courseId: course.id } });
        for (const lvl of existingLevels) levelIdByKey.set(lvl.key, lvl.id);

        const levelSortMap: Record<string, number> = {
          '00_COURSE_INTRODUCTION': 0,
          '01_A1_BEGINNER': 1,
          '02_A2_ELEMENTARY': 2,
          '03_B1_INTERMEDIATE': 3,
        };

        for (const [levelKey, desc] of Object.entries(GERMAN_LEVEL_DESCRIPTIONS)) {
          const isNewImportLevel = levelKey === '02_A2_ELEMENTARY' || levelKey === '03_B1_INTERMEDIATE';
          const levelHash = hashOf(desc);
          const upserted = await tx.learningLevel.upsert({
            where: { courseId_key: { courseId: course.id, key: levelKey } },
            create: {
              courseId: course.id,
              key: levelKey,
              code: desc.code,
              kind: desc.kind,
              cefr: desc.cefr,
              title: desc.title,
              sidebarLabel: desc.sidebarLabel,
              tag: desc.tag,
              description: desc.description,
              iconKey: desc.iconKey,
              status: isNewImportLevel ? targetStatus : LearningStatus.PUBLISHED,
              sortOrder: levelSortMap[levelKey] ?? 10,
              metadata: { managedBy: 'german-content-importer' },
              contentHash: levelHash,
            },
            update: {
              title: desc.title,
              sidebarLabel: desc.sidebarLabel,
              tag: desc.tag,
              description: desc.description,
              iconKey: desc.iconKey,
              contentHash: levelHash,
              ...(isNewImportLevel && opts.publishVerified ? { status: LearningStatus.PUBLISHED } : {}),
            },
          });
          levelIdByKey.set(levelKey, upserted.id);
        }

        const moduleIdByKey = new Map<string, string>();
        for (const mod of GERMAN_MODULES) {
          const levelId = levelIdByKey.get(mod.levelKey);
          if (!levelId) continue;
          const isImportedModule = mod.levelKey === '02_A2_ELEMENTARY' || mod.levelKey === '03_B1_INTERMEDIATE';
          const modHash = hashOf(mod);
          const upsertedMod = await tx.learningModule.upsert({
            where: { levelId_key: { levelId, key: mod.key } },
            create: {
              levelId,
              key: mod.key,
              title: mod.title,
              description: mod.description,
              skill: mod.skill,
              objectives: mod.objectives,
              status: isImportedModule ? targetStatus : LearningStatus.PUBLISHED,
              sortOrder: mod.sortOrder,
              metadata: { managedBy: 'german-content-importer' },
              contentHash: modHash,
            },
            update: {
              title: mod.title,
              description: mod.description,
              skill: mod.skill,
              objectives: mod.objectives,
              sortOrder: mod.sortOrder,
              contentHash: modHash,
              ...(!isImportedModule || opts.publishVerified ? { status: LearningStatus.PUBLISHED } : { status: targetStatus }),
            },
          });
          moduleIdByKey.set(mod.key, upsertedMod.id);
        }

        // 2. Link existing populated Intro/A1 lessons into their modules without changing blocks
        const existingLessons = await tx.learningLesson.findMany({
          where: { courseId: course.id },
          include: { _count: { select: { blocks: true } } },
        });
        for (const lesson of existingLessons) {
          const placement = EXISTING_INTRO_A1_PLACEMENT[lesson.key];
          if (placement && lesson._count.blocks > 0) {
            const modId = moduleIdByKey.get(placement.moduleKey) ?? null;
            await tx.learningLesson.update({
              where: { id: lesson.id },
              data: {
                moduleId: modId,
                sortOrder: placement.sortOrder,
                cefr: placement.cefr,
                skill: placement.skill,
                status: LearningStatus.PUBLISHED,
              },
            });
            counts.introA1LessonsLinked += 1;
          } else if (lesson._count.blocks === 0 && !importedLessonKeys.has(lesson.key)) {
            // Preserve unauthored DB placeholder rows without exposing empty stubs as published lessons
            if (lesson.status === LearningStatus.PUBLISHED) {
              const prevMeta = (lesson.metadata as Record<string, unknown> | null) ?? {};
              await tx.learningLesson.update({
                where: { id: lesson.id },
                data: {
                  status: LearningStatus.DRAFT,
                  metadata: asJson({ ...prevMeta, unpopulatedPlaceholder: true }),
                },
              });
              counts.unpopulatedStubsDemotedToDraft += 1;
            }
          }
        }

        // Ensure skill/level tags exist
        const ensureTag = async (tagKey: string, label: string, kind: string) => {
          return tx.learningTag.upsert({
            where: { key: tagKey },
            create: { key: tagKey, label, kind, metadata: {} },
            update: { label, kind },
          });
        };

        // 3. Transactional upsert for every parsed German source document
        for (const doc of plan.parsedDocs) {
          const levelId = levelIdByKey.get(doc.mapping.levelKey);
          const moduleId = moduleIdByKey.get(doc.mapping.moduleKey) ?? null;
          if (!levelId) throw new Error(`Missing LearningLevel row for key ${doc.mapping.levelKey}`);

          const lessonHash = hashOf({
            lessonKey: doc.mapping.lessonKey,
            blockHash: doc.block.contentHash,
            quizHash: doc.exercise?.contentHash ?? null,
            vocabCount: doc.vocabulary.length,
          });

          const lessonMeta = {
            managedBy: 'german-content-importer',
            sourceFilename: doc.file.filename,
            sourceSha256: doc.file.sha256,
            sourceSizeBytes: doc.file.sizeBytes,
            cefrRange: doc.mapping.cefrRange,
            skills: doc.mapping.skills,
            answerKeyStatus: doc.lessonBlock.answerKeyStatus,
            classificationConfidence: doc.mapping.confidence,
            classificationReason: doc.mapping.classificationReason,
            vocabCount: doc.vocabulary.length,
            mcqCount: doc.quiz?.questions.length ?? 0,
            tableCount: doc.lessonBlock.sections.filter((s) => s.kind === 'table').length,
          };

          const existingLesson = await tx.learningLesson.findUnique({
            where: { courseId_key: { courseId: course.id, key: doc.mapping.lessonKey } },
          });

          const lesson = await tx.learningLesson.upsert({
            where: { courseId_key: { courseId: course.id, key: doc.mapping.lessonKey } },
            create: {
              languageId: language.id,
              courseId: course.id,
              levelId,
              moduleId,
              key: doc.mapping.lessonKey,
              name: doc.lessonBlock.title,
              title: doc.lessonBlock.title,
              nodeType: 'lesson',
              renderer: 'german_structured_lesson',
              action: asJson({ type: 'german-lesson', key: doc.mapping.lessonKey, cefr: doc.mapping.cefr }),
              cefr: doc.mapping.cefr,
              skill: doc.mapping.skills[0] ?? 'grammar',
              description: doc.lessonBlock.introEn[0] ?? doc.mapping.topic,
              objectives: doc.lessonBlock.objectives,
              status: targetStatus,
              sortOrder: doc.mapping.lessonOrder,
              version: 1,
              contentHash: lessonHash,
              source: asJson({ relativePath: doc.file.relativePath, sha256: doc.file.sha256 }),
              metadata: asJson(lessonMeta),
              publishedAt: targetStatus === LearningStatus.PUBLISHED ? new Date() : null,
            },
            update: {
              levelId,
              moduleId,
              name: doc.lessonBlock.title,
              title: doc.lessonBlock.title,
              nodeType: 'lesson',
              renderer: 'german_structured_lesson',
              action: asJson({ type: 'german-lesson', key: doc.mapping.lessonKey, cefr: doc.mapping.cefr }),
              cefr: doc.mapping.cefr,
              skill: doc.mapping.skills[0] ?? 'grammar',
              description: doc.lessonBlock.introEn[0] ?? doc.mapping.topic,
              objectives: doc.lessonBlock.objectives,
              status: targetStatus,
              sortOrder: doc.mapping.lessonOrder,
              version: (existingLesson?.version ?? 0) + (existingLesson?.contentHash === lessonHash ? 0 : 1),
              contentHash: lessonHash,
              source: asJson({ relativePath: doc.file.relativePath, sha256: doc.file.sha256 }),
              metadata: asJson(lessonMeta),
              publishedAt: targetStatus === LearningStatus.PUBLISHED ? existingLesson?.publishedAt ?? new Date() : existingLesson?.publishedAt ?? null,
            },
          });

          // Upsert primary structured content block
          await tx.learningLessonBlock.upsert({
            where: { lessonId_key: { lessonId: lesson.id, key: doc.block.key } },
            create: {
              lessonId: lesson.id,
              key: doc.block.key,
              blockType: doc.block.blockType,
              title: doc.block.title,
              data: asJson(doc.block.data),
              sortOrder: doc.block.sortOrder,
              contentHash: doc.block.contentHash,
            },
            update: {
              blockType: doc.block.blockType,
              title: doc.block.title,
              data: asJson(doc.block.data),
              sortOrder: doc.block.sortOrder,
              contentHash: doc.block.contentHash,
            },
          });

          // Upsert private learning media + link to lesson
          const media = await tx.learningMedia.upsert({
            where: { storage_storageKey: { storage: 'LEARNING_PRIVATE', storageKey: doc.media.storageKey } },
            create: {
              storage: 'LEARNING_PRIVATE',
              storageKey: doc.media.storageKey,
              kind: doc.media.kind,
              mimeType: doc.media.mimeType,
              sizeBytes: doc.media.sizeBytes,
              checksum: doc.media.checksum,
              status: 'AVAILABLE',
              title: doc.media.title,
              altText: doc.media.altText,
              description: doc.media.description,
            },
            update: {
              mimeType: doc.media.mimeType,
              sizeBytes: doc.media.sizeBytes,
              checksum: doc.media.checksum,
              status: 'AVAILABLE',
              title: doc.media.title,
              description: doc.media.description,
            },
          });

          await tx.learningLessonMedia.upsert({
            where: { lessonId_blockKey_path: { lessonId: lesson.id, blockKey: doc.block.key, path: 'source_document' } },
            create: {
              lessonId: lesson.id,
              mediaId: media.id,
              blockKey: doc.block.key,
              path: 'source_document',
              role: 'source-document',
            },
            update: { mediaId: media.id, role: 'source-document' },
          });

          // Upsert Exercise, Questions & Assessment
          if (doc.exercise) {
            const ex = await tx.learningExercise.upsert({
              where: { lessonId_key: { lessonId: lesson.id, key: doc.exercise.key } },
              create: {
                lessonId: lesson.id,
                key: doc.exercise.key,
                title: doc.exercise.title,
                instructions: doc.exercise.instructions,
                kind: doc.exercise.kind,
                isAssessment: doc.exercise.isAssessment,
                scoring: asJson(doc.exercise.scoring),
                sourceBlock: doc.exercise.sourceBlock,
                sourcePath: doc.exercise.sourcePath,
                status: targetStatus,
                sortOrder: doc.exercise.sortOrder,
                contentHash: doc.exercise.contentHash,
              },
              update: {
                title: doc.exercise.title,
                instructions: doc.exercise.instructions,
                kind: doc.exercise.kind,
                isAssessment: doc.exercise.isAssessment,
                scoring: asJson(doc.exercise.scoring),
                status: targetStatus,
                contentHash: doc.exercise.contentHash,
              },
            });

            const keptKeys: string[] = [];
            for (const q of doc.exercise.questions) {
              keptKeys.push(q.key);
              await tx.learningQuestion.upsert({
                where: { exerciseId_key: { exerciseId: ex.id, key: q.key } },
                create: {
                  exerciseId: ex.id,
                  key: q.key,
                  kind: q.kind,
                  prompt: q.prompt,
                  options: q.options ? asJson(q.options) : Prisma.JsonNull,
                  answer: q.answer ? asJson(q.answer) : Prisma.JsonNull,
                  explanation: q.explanation,
                  translations: asJson(q.translations),
                  tag: q.tag,
                  sortOrder: q.sortOrder,
                  sourcePath: q.sourcePath,
                  raw: asJson(q.raw),
                  contentHash: q.contentHash,
                },
                update: {
                  kind: q.kind,
                  prompt: q.prompt,
                  options: q.options ? asJson(q.options) : Prisma.JsonNull,
                  answer: q.answer ? asJson(q.answer) : Prisma.JsonNull,
                  sortOrder: q.sortOrder,
                  raw: asJson(q.raw),
                  contentHash: q.contentHash,
                },
              });
            }
            await tx.learningQuestion.deleteMany({
              where: { exerciseId: ex.id, key: { notIn: keptKeys } },
            });
          }

          if (doc.assessment) {
            await tx.learningAssessment.upsert({
              where: { languageId_key: { languageId: language.id, key: doc.assessment.key } },
              create: {
                languageId: language.id,
                levelId,
                lessonId: lesson.id,
                key: doc.assessment.key,
                title: doc.assessment.title,
                kind: doc.assessment.kind,
                description: doc.assessment.description,
                timeLimitSec: doc.assessment.timeLimitSec,
                totalMarks: doc.assessment.totalMarks,
                passPercent: doc.assessment.passPercent,
                sections: asJson(doc.assessment.sections),
                status: targetStatus,
                sortOrder: doc.mapping.lessonOrder,
                contentHash: doc.assessment.contentHash,
              },
              update: {
                levelId,
                lessonId: lesson.id,
                title: doc.assessment.title,
                description: doc.assessment.description,
                totalMarks: doc.assessment.totalMarks,
                passPercent: doc.assessment.passPercent,
                sections: asJson(doc.assessment.sections),
                status: targetStatus,
                sortOrder: doc.mapping.lessonOrder,
                contentHash: doc.assessment.contentHash,
              },
            });
          }

          // Upsert lesson vocabulary rows idempotently
          const keptVocabKeys: string[] = [];
          for (const v of doc.vocabulary) {
            keptVocabKeys.push(v.key);
            await tx.learningVocabulary.upsert({
              where: { languageId_key: { languageId: language.id, key: v.key } },
              create: {
                languageId: language.id,
                levelId,
                lessonId: lesson.id,
                key: v.key,
                term: v.term,
                termNormalized: v.termNormalized,
                translations: asJson(v.translations),
                partOfSpeech: v.partOfSpeech,
                gender: v.gender,
                plural: v.plural,
                ipa: v.ipa,
                example: v.example,
                exampleTranslations: asJson(v.exampleTranslations),
                tags: v.tags,
                sortOrder: v.sortOrder,
                contentHash: v.contentHash,
              },
              update: {
                levelId,
                lessonId: lesson.id,
                term: v.term,
                termNormalized: v.termNormalized,
                translations: asJson(v.translations),
                gender: v.gender,
                sortOrder: v.sortOrder,
                contentHash: v.contentHash,
              },
            });
          }
          await tx.learningVocabulary.deleteMany({
            where: {
              lessonId: lesson.id,
              key: { startsWith: `${doc.mapping.lessonKey}#vocab-`, notIn: keptVocabKeys },
            },
          });

          // Attach CEFR + skill tags
          const cefrTag = await ensureTag(`cefr-${doc.mapping.cefr.toLowerCase()}`, `CEFR ${doc.mapping.cefr}`, 'cefr');
          await tx.learningLessonTag.upsert({
            where: { lessonId_tagId: { lessonId: lesson.id, tagId: cefrTag.id } },
            create: { lessonId: lesson.id, tagId: cefrTag.id },
            update: {},
          });
          for (const sk of doc.mapping.skills) {
            const skTag = await ensureTag(`skill-${sk}`, sk[0]!.toUpperCase() + sk.slice(1), 'skill');
            await tx.learningLessonTag.upsert({
              where: { lessonId_tagId: { lessonId: lesson.id, tagId: skTag.id } },
              create: { lessonId: lesson.id, tagId: skTag.id },
              update: {},
            });
          }
        }

        const run = await tx.learningImportRun.create({
          data: {
            mode,
            status: 'SUCCEEDED',
            bundleChecksum: plan.scan.archiveSha256,
            counts: asJson(counts),
            warnings: asJson(warnings),
            errors: asJson([]),
            finishedAt: new Date(),
          },
        });
        importRunId = run.id;
      },
      { timeout: 60_000, maxWait: 15_000 },
    );
  }

  const summary: GermanImportSummary = {
    mode,
    sourceType: plan.scan.sourceType,
    sourcePath: plan.scan.sourcePath,
    targetDir: path.resolve(opts.targetDir),
    archiveSha256: plan.scan.archiveSha256,
    discoveredFiles: plan.scan.files.length,
    eligibleFiles: plan.parsedDocs.length,
    rejectedEntries: plan.scan.rejectedEntries,
    duplicateFiles: plan.duplicateFiles,
    corruptedOrEmptyFiles: plan.corruptedOrEmptyFiles,
    unsupportedFiles: plan.unsupportedFiles,
    levels: levelsSummary,
    counts,
    warnings,
    importRunId,
    documents: plan.parsedDocs.map((d) => ({
      lessonKey: d.mapping.lessonKey,
      moduleKey: d.mapping.moduleKey,
      levelKey: d.mapping.levelKey,
      cefr: d.mapping.cefr,
      sourceFilename: d.file.filename,
      sourceSha256: d.file.sha256,
      storageKey: d.media.storageKey,
      vocabCount: d.vocabulary.length,
      mcqCount: d.quiz?.questions.length ?? 0,
      tableCount: d.lessonBlock.sections.filter((s) => s.kind === 'table').length,
      promptCount: d.lessonBlock.sections
        .filter((s) => s.kind === 'translation_practice')
        .reduce((acc, s) => acc + (s.prompts?.length ?? 0), 0),
      answerKeyStatus: d.lessonBlock.answerKeyStatus,
      confidence: d.mapping.confidence,
    })),
  };

  if (opts.manifestOut) {
    mkdirSync(path.dirname(path.resolve(opts.manifestOut)), { recursive: true });
    writeFileSync(path.resolve(opts.manifestOut), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  }
  if (opts.reportDir) {
    const dir = path.resolve(opts.reportDir);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'import-report.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  }

  return summary;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const prisma = new PrismaClient();
  try {
    const summary = await runGermanContentImport(prisma, opts);
    console.log(
      JSON.stringify(
        {
          mode: summary.mode,
          sourceType: summary.sourceType,
          discoveredFiles: summary.discoveredFiles,
          eligibleFiles: summary.eligibleFiles,
          levels: summary.levels,
          counts: summary.counts,
          warningCount: summary.warnings.length,
          importRunId: summary.importRunId,
        },
        null,
        2,
      ),
    );
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[german:import] failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
