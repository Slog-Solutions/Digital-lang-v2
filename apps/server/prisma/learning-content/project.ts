import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  hashOf,
  mediaKeyOf,
  type BundleBlock,
  type BundleExercise,
  type BundleMedia,
  type BundleMediaRef,
  type BundleQuestion,
  type BundleVocabulary,
  type BundleWarning,
  type JsonObject,
} from './bundle-types';

/**
 * Derives the normalised rows (exercises + questions, vocabulary, media
 * references) from a block's data. The block itself is never changed: the
 * rows are an index over it, so every field name variant in the source
 * (correctAnswer / correctOption / correctIndex / acceptedAnswers ...,
 * hindi / questionHi / explanationHindi ...) is read here, not rewritten.
 * Anything that does not fit is counted as unmapped and stays in the block.
 */

const MEDIA_EXT = /\.(mp3|mp4|wav|ogg|m4a|webm|png|jpe?g|gif|webp|svg|pdf)$/i;
const MEDIA_HOSTS = /(^|\.)images\.openai\.com$|(^|\.)commondatastorage\.googleapis\.com$/i;
const MEDIA_KEY_HINT = /(image|img|video|audio|poster|thumb|src|url|picture|photo|icon)/i;

const MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
};

export interface MediaFolders {
  audio?: string[];
  image?: string[];
}

export interface ProjectContext {
  /** apps/web/public on disk */
  publicDir: string;
  /** Folders (site paths, tried in order) a relative media path is resolved against, as the screen does. */
  mediaFolders: MediaFolders;
  media: Map<string, BundleMedia>;
  warnings: BundleWarning[];
}

export interface Projection {
  exercises: BundleExercise[];
  vocabulary: BundleVocabulary[];
  mediaRefs: BundleMediaRef[];
  unmappedQuestions: number;
}

const isPlain = (v: unknown): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v : null);
export const pointerPart = (k: string | number) => '/' + String(k).replace(/~/g, '~0').replace(/\//g, '~1');

function extOf(p: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(p.split('?')[0]!.split('#')[0]!);
  return m ? m[1]!.toLowerCase() : '';
}

function kindOfExt(ext: string): string {
  if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return 'audio';
  if (['mp4', 'webm'].includes(ext)) return 'video';
  if (ext === 'pdf') return 'document';
  return 'image';
}

function fileFacts(absolute: string): { sizeBytes: number; checksum: string } | null {
  try {
    const st = statSync(absolute);
    if (!st.isFile()) return null;
    return { sizeBytes: st.size, checksum: createHash('sha256').update(readFileSync(absolute)).digest('hex') };
  } catch {
    return null;
  }
}

/** A string that points at a media file, registered in the media table. */
export function registerMedia(value: string, keyName: string | null, ctx: ProjectContext): { mediaKey: string; role: string } | null {
  const v = value.trim();
  if (!v || /\s/.test(v) || v.startsWith('data:') || v.startsWith('blob:')) return null;

  if (/^https?:\/\//i.test(v)) {
    let url: URL;
    try {
      url = new URL(v);
    } catch {
      return null;
    }
    const ext = extOf(url.pathname);
    const looksMedia = MEDIA_EXT.test(url.pathname) || MEDIA_HOSTS.test(url.hostname) || (keyName !== null && MEDIA_KEY_HINT.test(keyName));
    if (!looksMedia) return null;
    const kind = ext ? kindOfExt(ext) : keyName && /video/i.test(keyName) ? 'video' : keyName && /audio/i.test(keyName) ? 'audio' : 'image';
    const key = mediaKeyOf('EXTERNAL', v);
    if (!ctx.media.has(key)) {
      ctx.media.set(key, {
        key,
        storage: 'EXTERNAL',
        storageKey: v,
        kind,
        mimeType: ext ? MIME[ext] ?? null : null,
        sizeBytes: null,
        checksum: null,
        status: 'UNVERIFIED',
        title: null,
        altText: null,
        description: null,
      });
    }
    return { mediaKey: key, role: kind };
  }

  if (!MEDIA_EXT.test(v.split('?')[0]!)) return null;
  let sitePath: string;
  if (v.startsWith('/')) sitePath = v;
  else if (v.startsWith('./')) sitePath = v.slice(1);
  else {
    // a relative name ("04.mp3", "lessons/4/01.mp3"): the screen tries its folders in order,
    // with the full path, without a leading "lessons/", and with the file name only
    const folders = kindOfExt(extOf(v)) === 'audio' ? ctx.mediaFolders.audio : ctx.mediaFolders.image;
    if (!folders || folders.length === 0) {
      if (!v.includes('/')) return null;
      sitePath = '/' + v;
    } else {
      const file = v.split('/').pop()!;
      const candidates = [...new Set(folders.flatMap((f) => [f + v, f + v.replace(/^lessons\//, ''), f + file]))];
      sitePath = candidates.find((c) => existsSync(path.join(ctx.publicDir, c))) ?? candidates[0]!;
    }
  }
  sitePath = sitePath.split('?')[0]!;

  const key = mediaKeyOf('WEB_PUBLIC', sitePath);
  if (!ctx.media.has(key)) {
    const ext = extOf(sitePath);
    const facts = fileFacts(path.join(ctx.publicDir, sitePath));
    ctx.media.set(key, {
      key,
      storage: 'WEB_PUBLIC',
      storageKey: sitePath,
      kind: kindOfExt(ext),
      mimeType: MIME[ext] ?? null,
      sizeBytes: facts?.sizeBytes ?? null,
      checksum: facts?.checksum ?? null,
      status: facts ? 'AVAILABLE' : 'MISSING',
      title: null,
      altText: null,
      description: null,
    });
  }
  return { mediaKey: key, role: kindOfExt(extOf(sitePath)) };
}

// ------------------------------------------------------------------ questions

const PROMPT_KEYS = ['question', 'questionEn', 'prompt', 'sentence', 'sentenceEnglish', 'statement', 'text', 'q', 'title', 'word', 'spokenWord', 'situation', 'incompleteWord', 'hint', 'picture', 'pictureEmoji', 'hindi'];
const OPTION_KEYS = ['options', 'choices'];
const ANSWER_KEYS = ['correctIndex', 'correctOption', 'correctAnswer', 'correct', 'answer', 'correctAnswers', 'acceptedAnswers', 'answers'];
/** Free-text answers: a list of accepted answers, or one expected answer. */
const ACCEPTED_KEYS = ['acceptedAnswers', 'acceptableAnswers', 'correctAnswers', 'accepted'];
const SINGLE_ANSWER_KEYS = ['correctAnswer', 'answer', 'correctWord'];
/** Sentences with the blank between (or before) fields. */
const SPLIT_PROMPTS: Array<[string | null, string | null]> = [
  ['before', 'after'],
  ['sentenceBefore', 'sentenceAfter'],
  [null, 'sentenceAfterBlank'],
  [null, 'afterBlank'],
];
const splitPrompt = (o: JsonObject): string | null => {
  const pair = SPLIT_PROMPTS.find(([a, b]) => (a !== null && typeof o[a] === 'string') || (b !== null && typeof o[b] === 'string'));
  if (!pair) return null;
  const [a, b] = pair;
  return `${a ? String(o[a] ?? '') : ''} ___ ${b ? String(o[b] ?? '') : ''}`.trim();
};
const EXPLAIN_KEYS = ['explanation', 'explanationEn', 'explanationEnglish', 'explain', 'rationale', 'feedback'];
const HINDI_KEY = /(Hi|Hindi)$|^hindi|^hi$/;

function optionText(o: unknown): string {
  if (typeof o === 'string') return o;
  if (typeof o === 'number' || typeof o === 'boolean') return String(o);
  if (isPlain(o)) return str(o.text) ?? str(o.label) ?? str(o.value) ?? str(o.option) ?? JSON.stringify(o);
  return JSON.stringify(o);
}

export function isQuestionLike(o: unknown): o is JsonObject {
  if (!isPlain(o)) return false;
  const options = OPTION_KEYS.map((k) => o[k]).find((v) => Array.isArray(v) && v.length >= 2);
  const hasAnswer = ANSWER_KEYS.some((k) => o[k] !== undefined && o[k] !== null && o[k] !== '');
  if (options && (hasAnswer || (options as unknown[]).some((x) => isPlain(x) && x.correct === true))) return true;
  const hasPrompt = splitPrompt(o) !== null || PROMPT_KEYS.some((k) => str(o[k]) !== null);
  if (!options && hasPrompt) {
    if (ACCEPTED_KEYS.some((k) => Array.isArray(o[k]) && (o[k] as unknown[]).length > 0)) return true;
    if (SINGLE_ANSWER_KEYS.some((k) => str(o[k]) !== null)) return true;
  }
  return false;
}

const loose = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function choiceAnswer(o: JsonObject, options: string[], rawOptions: unknown[]): JsonObject | null {
  const asIndex = (n: number): JsonObject =>
    Number.isInteger(n) && n >= 0 && n < options.length ? { index: n, value: options[n] } : { index: n, unmatched: true };
  const asText = (s: string): JsonObject => {
    let i = options.indexOf(s);
    if (i < 0) i = options.findIndex((x) => loose(x) === loose(s));
    if (i >= 0) return { index: i, value: options[i] };
    if (/^[A-Za-z]$/.test(s.trim())) {
      const letter = s.trim().toUpperCase().charCodeAt(0) - 65;
      if (letter >= 0 && letter < options.length) return { index: letter, value: options[letter] };
    }
    return { value: s, unmatched: true };
  };
  for (const k of ['correctIndex', 'correctOption', 'correctAnswer', 'correct', 'answer']) {
    const v = o[k];
    if (typeof v === 'number') return asIndex(v);
    if (typeof v === 'string' && v.trim()) return asText(v);
    if (Array.isArray(v) && v.length) return { values: v.map(optionText) };
  }
  if (Array.isArray(o.correctAnswers) && o.correctAnswers.length) return { values: o.correctAnswers.map(optionText) };
  const flagged = rawOptions.findIndex((x) => isPlain(x) && x.correct === true);
  if (flagged >= 0) return { index: flagged, value: options[flagged] };
  return null;
}

function toQuestion(o: JsonObject, index: number, pointer: string, usedKeys: Set<string>, ctx: ProjectContext): BundleQuestion {
  const rawOptions = (OPTION_KEYS.map((k) => o[k]).find((v) => Array.isArray(v)) as unknown[] | undefined) ?? null;
  const options = rawOptions ? rawOptions.map(optionText) : null;
  // "before ___ after" sentences keep the blank between (or before) fields
  const prompt = splitPrompt(o) ?? PROMPT_KEYS.map((k) => str(o[k])).find((v) => v !== null) ?? '';
  let kind: string;
  let answer: JsonObject | null;
  if (typeof o.correct === 'boolean' && !options) {
    kind = 'true-false';
    answer = { value: o.correct };
  } else if (options) {
    answer = choiceAnswer(o, options, rawOptions!);
    kind = answer && Array.isArray(answer.values) && answer.values.length > 1 ? 'multi' : 'choice';
  } else {
    const list = ACCEPTED_KEYS.map((k) => o[k]).find((v) => Array.isArray(v) && v.length > 0) as unknown[] | undefined;
    const accepted = (list ?? [SINGLE_ANSWER_KEYS.map((k) => o[k]).find((v) => typeof v === 'string' && v.trim())])
      .filter((x) => x !== undefined && x !== null)
      .map(String);
    answer = { accepted };
    kind = /_{2,}|\(\s*\)|\[\s*\]/.test(prompt) ? 'gap' : 'short-answer';
  }
  const translations: JsonObject = {};
  for (const [k, v] of Object.entries(o)) if (HINDI_KEY.test(k) && (typeof v === 'string' || Array.isArray(v))) translations[k] = v;
  let key = typeof o.id === 'string' || typeof o.id === 'number' ? String(o.id) : `q${index + 1}`;
  if (usedKeys.has(key)) key = `q${index + 1}`;
  if (usedKeys.has(key)) key = `q${index + 1}-${usedKeys.size}`;
  usedKeys.add(key);
  let mediaKey: string | null = null;
  for (const mk of ['audio', 'audioUrl', 'audioSrc', 'image', 'imageUrl', 'img', 'video', 'videoUrl']) {
    const v = str(o[mk]);
    if (v) {
      const m = registerMedia(v, mk, ctx);
      if (m) {
        mediaKey = m.mediaKey;
        break;
      }
    }
  }
  const tag = str(o.tag) ?? str(o.category) ?? null;
  const q: Omit<BundleQuestion, 'contentHash'> = {
    key,
    kind,
    prompt,
    options,
    answer,
    explanation: EXPLAIN_KEYS.map((k) => str(o[k])).find((v) => v !== null) ?? null,
    translations: Object.keys(translations).length ? { hi: translations } : {},
    tag,
    sortOrder: index,
    sourcePath: pointer,
    mediaKey,
    raw: o,
  };
  return { ...q, contentHash: hashOf(q) };
}

// ----------------------------------------------------------------- vocabulary

const TERM_KEYS = ['word', 'term', 'german', 'noun', 'headword', 'phrase'];
const EN_KEYS = ['english', 'meaning', 'definition', 'translation', 'en'];
const HI_KEYS = ['hindi', 'hindiMeaning', 'hi', 'meaningHindi', 'hindiTranslation'];

export function isVocabularyLike(o: unknown): o is JsonObject {
  if (!isPlain(o) || isQuestionLike(o)) return false;
  const term = TERM_KEYS.map((k) => str(o[k])).find((v) => v !== null);
  if (!term || term.length > 80) return false;
  return [...EN_KEYS, ...HI_KEYS].some((k) => str(o[k]) !== null && k !== TERM_KEYS.find((t) => str(o[t]) !== null));
}

function toVocabulary(o: JsonObject, lessonKey: string, blockKey: string, pointer: string, sortOrder: number, ctx: ProjectContext): BundleVocabulary {
  const termKey = TERM_KEYS.find((k) => str(o[k]) !== null)!;
  const term = str(o[termKey])!;
  const translations: JsonObject = {};
  const en = EN_KEYS.filter((k) => k !== termKey).map((k) => str(o[k])).find((v) => v !== null);
  const hi = HI_KEYS.map((k) => str(o[k])).find((v) => v !== null);
  if (en) translations.en = en;
  if (hi) translations.hi = hi;
  const exampleTranslations: JsonObject = {};
  const exHi = str(o.exampleHindi) ?? str(o.exampleHi) ?? null;
  if (exHi) exampleTranslations.hi = exHi;
  const media = (keys: string[]) => {
    for (const k of keys) {
      const v = str(o[k]);
      const m = v ? registerMedia(v, k, ctx) : null;
      if (m) return m.mediaKey;
    }
    return null;
  };
  const gender = [str(o.gender), str(o.article)].find((g) => g && /^(der|die|das|m|f|n|masculine|feminine|neuter)$/i.test(g)) ?? null;
  const v: Omit<BundleVocabulary, 'contentHash'> = {
    key: `${lessonKey}#${blockKey}${pointer}`,
    term,
    termNormalized: term.toLowerCase().normalize('NFC').trim(),
    translations,
    partOfSpeech: str(o.partOfSpeech) ?? str(o.pos) ?? null,
    gender,
    plural: str(o.plural),
    ipa: str(o.ipa),
    example: str(o.example) ?? str(o.exampleSentence) ?? null,
    exampleTranslations,
    audioMediaKey: media(['audio', 'audioUrl', 'audioSrc']),
    imageMediaKey: media(['image', 'imageUrl', 'img', 'picture']),
    tags: [],
    sortOrder,
  };
  return { ...v, contentHash: hashOf(v) };
}

// -------------------------------------------------------------------- walking

function humanize(key: string): string {
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase());
}

export function projectBlock(lessonKey: string, block: BundleBlock, ctx: ProjectContext, vocabStart: number): Projection {
  const out: Projection = { exercises: [], vocabulary: [], mediaRefs: [], unmappedQuestions: 0 };

  // 1. every media reference anywhere in the block
  const scanMedia = (v: unknown, pointer: string, keyName: string | null) => {
    if (typeof v === 'string') {
      const m = registerMedia(v, keyName, ctx);
      if (m) out.mediaRefs.push({ blockKey: block.key, path: pointer || '/', role: m.role, mediaKey: m.mediaKey });
    } else if (Array.isArray(v)) v.forEach((x, i) => scanMedia(x, pointer + pointerPart(i), keyName));
    else if (isPlain(v)) for (const [k, x] of Object.entries(v)) scanMedia(x, pointer + pointerPart(k), k);
  };
  scanMedia(block.data, '', null);

  // 2. question sets and vocabulary
  const walk = (v: unknown, pointer: string, parent: JsonObject | null) => {
    if (Array.isArray(v)) {
      const questionIdx = v.map((x, i) => (isQuestionLike(x) ? i : -1)).filter((i) => i >= 0);
      if (questionIdx.length > 0) {
        const used = new Set<string>();
        const questions = questionIdx.map((i, n) => toQuestion(v[i] as JsonObject, n, pointer + pointerPart(i), used, ctx));
        const kinds = new Set(questions.map((q) => q.kind));
        const kind = kinds.size > 1 ? 'mixed' : questions[0]!.kind === 'choice' || questions[0]!.kind === 'multi' ? 'quiz' : questions[0]!.kind === 'gap' ? 'fill-blank' : questions[0]!.kind;
        const key = block.key + (pointer || '');
        const title = (parent && (str(parent.title) ?? str(parent.heading) ?? str(parent.name))) ?? humanize(block.key);
        const instructions = parent ? str(parent.instructions) ?? str(parent.instruction) ?? null : null;
        const ex: Omit<BundleExercise, 'contentHash'> = {
          key,
          title,
          instructions,
          kind,
          isAssessment: false,
          scoring: {},
          sourceBlock: block.key,
          sourcePath: pointer || '/',
          status: 'PUBLISHED',
          sortOrder: 0,
          questions,
        };
        out.exercises.push({ ...ex, contentHash: hashOf(ex) });
        for (const q of questions) if (!q.answer || (q.answer as JsonObject).unmatched) out.unmappedQuestions += 1;
      }
      v.forEach((x, i) => {
        if (isQuestionLike(x)) return;
        if (isVocabularyLike(x)) out.vocabulary.push(toVocabulary(x, lessonKey, block.key, pointer + pointerPart(i), vocabStart + out.vocabulary.length, ctx));
        walk(x, pointer + pointerPart(i), isPlain(v) ? (v as JsonObject) : parent);
      });
    } else if (isPlain(v)) {
      for (const [k, x] of Object.entries(v)) walk(x, pointer + pointerPart(k), v);
    }
  };
  if (isQuestionLike(block.data)) {
    walk([block.data], '', null);
  } else walk(block.data, '', null);
  return out;
}

/** Problems that would change a value on its way through JSON. */
export function jsonProblems(value: unknown, pointer = ''): { errors: string[]; dropped: string[] } {
  const errors: string[] = [];
  const dropped: string[] = [];
  const visit = (v: unknown, p: string) => {
    if (typeof v === 'function') errors.push(`${p || '/'}: function`);
    else if (typeof v === 'bigint' || typeof v === 'symbol') errors.push(`${p || '/'}: ${typeof v}`);
    else if (typeof v === 'number' && !Number.isFinite(v)) errors.push(`${p || '/'}: ${v}`);
    else if (Array.isArray(v))
      v.forEach((x, i) => {
        if (x === undefined) errors.push(`${p}/${i}: undefined inside an array (would become null)`);
        else visit(x, p + pointerPart(i));
      });
    else if (typeof v === 'object' && v !== null) {
      const proto = Object.getPrototypeOf(v);
      if (proto !== Object.prototype && proto !== null) errors.push(`${p || '/'}: ${(v as object).constructor?.name ?? 'object'} is not plain JSON`);
      else
        for (const [k, x] of Object.entries(v)) {
          if (x === undefined) dropped.push(p + pointerPart(k));
          else visit(x, p + pointerPart(k));
        }
    }
  };
  visit(value, pointer);
  return { errors, dropped };
}
