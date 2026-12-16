import { createHash } from 'node:crypto';

/**
 * The content bundle: everything the importer writes, as plain JSON.
 *
 * extract.ts builds it on a developer machine from the original source
 * files (web data files, lesson components, the server English Course
 * catalog); import.ts loads it into the learning_* tables. The bundle
 * holds language content, so it lives in the git-ignored ./bundle folder
 * and is never committed.
 */
export const BUNDLE_FORMAT = 'lab-learning-content/1';

export type BundleStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type BundleMediaStorage = 'WEB_PUBLIC' | 'LAB_DATA' | 'LEARNING_PRIVATE' | 'EXTERNAL';
export type BundleMediaStatus = 'AVAILABLE' | 'MISSING' | 'UNVERIFIED';
export type JsonObject = Record<string, unknown>;

export interface BundleLanguage {
  code: string;
  slug: string;
  name: string;
  nativeName: string | null;
  flagCode: string | null;
  description: string | null;
  status: BundleStatus;
  sortOrder: number;
  metadata: JsonObject;
}

export interface BundleCourse {
  key: string;
  languageCode: string;
  title: string;
  description: string | null;
  isDefault: boolean;
  status: BundleStatus;
  sortOrder: number;
  metadata: JsonObject;
}

export interface BundleLevel {
  courseKey: string;
  key: string;
  code: string;
  kind: string;
  cefr: string | null;
  title: string;
  sidebarLabel: string | null;
  tag: string | null;
  description: string | null;
  iconKey: string | null;
  status: BundleStatus;
  sortOrder: number;
  metadata: JsonObject;
  contentHash: string;
}

export interface BundleModule {
  courseKey: string;
  levelKey: string;
  key: string;
  parentKey: string | null;
  title: string;
  description: string | null;
  skill: string | null;
  objectives: string[];
  status: BundleStatus;
  sortOrder: number;
  metadata: JsonObject;
  contentHash: string;
}

export interface BundleBlock {
  key: string;
  blockType: string;
  title: string | null;
  data: unknown;
  sortOrder: number;
  contentHash: string;
}

export interface BundleQuestion {
  key: string;
  kind: string;
  prompt: string;
  options: unknown[] | null;
  answer: JsonObject | null;
  explanation: string | null;
  translations: JsonObject;
  tag: string | null;
  sortOrder: number;
  sourcePath: string | null;
  mediaKey: string | null;
  raw: unknown;
  contentHash: string;
}

export interface BundleExercise {
  key: string;
  title: string | null;
  instructions: string | null;
  kind: string;
  isAssessment: boolean;
  scoring: JsonObject;
  sourceBlock: string | null;
  sourcePath: string | null;
  status: BundleStatus;
  sortOrder: number;
  contentHash: string;
  questions: BundleQuestion[];
}

export interface BundleVocabulary {
  key: string;
  term: string;
  termNormalized: string;
  translations: JsonObject;
  partOfSpeech: string | null;
  gender: string | null;
  plural: string | null;
  ipa: string | null;
  example: string | null;
  exampleTranslations: JsonObject;
  audioMediaKey: string | null;
  imageMediaKey: string | null;
  tags: string[];
  sortOrder: number;
  contentHash: string;
}

export interface BundleMediaRef {
  blockKey: string;
  path: string;
  role: string;
  mediaKey: string;
}

export interface BundleLesson {
  courseKey: string;
  levelKey: string;
  moduleKey: string | null;
  key: string;
  name: string | null;
  title: string;
  nodeType: string;
  renderer: string;
  action: JsonObject | null;
  cefr: string | null;
  skill: string | null;
  description: string | null;
  objectives: string[];
  contentLessonKey: string | null;
  status: BundleStatus;
  sortOrder: number;
  source: JsonObject;
  metadata: JsonObject;
  tags: string[];
  blocks: BundleBlock[];
  exercises: BundleExercise[];
  vocabulary: BundleVocabulary[];
  mediaRefs: BundleMediaRef[];
  contentHash: string;
}

export interface BundleMedia {
  key: string;
  storage: BundleMediaStorage;
  storageKey: string;
  kind: string;
  mimeType: string | null;
  sizeBytes: number | null;
  checksum: string | null;
  status: BundleMediaStatus;
  title: string | null;
  altText: string | null;
  description: string | null;
}

export interface BundleTag {
  key: string;
  label: string;
  kind: string;
  metadata: JsonObject;
}

export interface BundleAssessment {
  languageCode: string;
  key: string;
  title: string;
  kind: string;
  description: string | null;
  courseKey: string | null;
  levelKey: string | null;
  lessonKey: string | null;
  timeLimitSec: number | null;
  totalMarks: number | null;
  passPercent: number | null;
  sections: unknown[];
  status: BundleStatus;
  sortOrder: number;
  contentHash: string;
}

export interface BundleWarning {
  code: string;
  message: string;
  where?: string;
}

export interface ContentBundle {
  format: typeof BUNDLE_FORMAT;
  generatedAt: string;
  source: { commit: string | null; dirty: boolean; files: string[] };
  languages: BundleLanguage[];
  courses: BundleCourse[];
  levels: BundleLevel[];
  modules: BundleModule[];
  lessons: BundleLesson[];
  media: BundleMedia[];
  tags: BundleTag[];
  assessments: BundleAssessment[];
  warnings: BundleWarning[];
}

/** sha256 of a value's JSON text. Key order is part of the hash on purpose:
 * the screens render objects in their authored order. */
export function hashOf(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value) ?? 'undefined').digest('hex');
}

export function mediaKeyOf(storage: BundleMediaStorage, storageKey: string): string {
  return `${storage}:${storageKey}`;
}
