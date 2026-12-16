import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { BUNDLE_FORMAT, hashOf, type BundleMedia, type ContentBundle } from '../../../prisma/learning-content/bundle-types';
import { isQuestionLike, isVocabularyLike, jsonProblems, projectBlock, registerMedia, type ProjectContext } from '../../../prisma/learning-content/project';
import { validateBundle } from '../../../prisma/learning-content/validate';

/** The importer's pure parts, on small synthetic content (no real lessons). */

function ctx(publicDir = mkdtempSync(path.join(tmpdir(), 'lc-'))): ProjectContext {
  return { publicDir, mediaFolders: {}, media: new Map<string, BundleMedia>(), warnings: [] };
}

describe('question detection and normalisation', () => {
  it('reads the different answer spellings the lesson files use', () => {
    const data = [
      { id: 1, question: 'Pick A', options: ['x', 'y', 'z'], correctOption: 'B' },
      { id: 2, questionEn: 'Pick z', options: ['x', 'y', 'z'], correctIndex: 2 },
      { id: 3, question: 'Pick y', options: ['x', 'y', 'z'], correctAnswer: 'y' },
      { id: 4, before: 'I', after: 'a student.', choices: ['am', 'is'], answer: 'am' },
      { id: 5, sentence: 'She ___ tea.', acceptedAnswers: ['drinks', 'likes'] },
    ];
    const block = { key: 'QUIZ', blockType: 'exercise', title: null, data, sortOrder: 0, contentHash: hashOf(data) };
    const p = projectBlock('lesson', block, ctx(), 0);
    expect(p.exercises).toHaveLength(1);
    const qs = p.exercises[0]!.questions;
    expect(qs.map((q) => q.answer)).toEqual([
      { index: 1, value: 'y' },
      { index: 2, value: 'z' },
      { index: 1, value: 'y' },
      { index: 0, value: 'am' },
      { accepted: ['drinks', 'likes'] },
    ]);
    expect(qs[3]!.prompt).toBe('I ___ a student.');
    expect(qs[4]!.kind).toBe('gap');
    expect(p.unmappedQuestions).toBe(0);
    // the block itself is not touched
    expect(block.data[0]).toEqual({ id: 1, question: 'Pick A', options: ['x', 'y', 'z'], correctOption: 'B' });
  });

  it('keeps Hindi fields as translations and flags an answer that is not an option', () => {
    const data = [{ question: 'Q', questionHi: 'प्रश्न', options: ['a', 'b'], correctAnswer: 'c' }];
    const p = projectBlock('lesson', { key: 'Q', blockType: 'exercise', title: null, data, sortOrder: 0, contentHash: hashOf(data) }, ctx(), 0);
    expect(p.exercises[0]!.questions[0]!.translations).toEqual({ hi: { questionHi: 'प्रश्न' } });
    expect(p.unmappedQuestions).toBe(1);
  });

  it('tells vocabulary from questions', () => {
    expect(isVocabularyLike({ german: 'Hallo!', english: 'Hello!' })).toBe(true);
    expect(isVocabularyLike({ word: 'Hare', hindi: 'खरगोश' })).toBe(true);
    expect(isVocabularyLike({ question: 'Q', options: ['a', 'b'], correct: 0 })).toBe(false);
    expect(isQuestionLike({ title: 'Just a heading', text: 'no answer' })).toBe(false);
  });
});

describe('media references', () => {
  it('marks a present file AVAILABLE with its checksum, an absent one MISSING', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'lc-'));
    mkdirSync(path.join(dir, 'assets', 'x', 'audio'), { recursive: true });
    writeFileSync(path.join(dir, 'assets', 'x', 'audio', '01.mp3'), 'abc');
    const c = { ...ctx(dir), mediaFolders: { audio: ['/assets/x/audio/'] } };
    const here = registerMedia('01.mp3', 'audio', c)!;
    const gone = registerMedia('/videos/none.mp4', 'video', c)!;
    expect(c.media.get(here.mediaKey)).toMatchObject({ storage: 'WEB_PUBLIC', storageKey: '/assets/x/audio/01.mp3', status: 'AVAILABLE', sizeBytes: 3 });
    expect(c.media.get(here.mediaKey)!.checksum).toHaveLength(64);
    expect(c.media.get(gone.mediaKey)).toMatchObject({ status: 'MISSING', kind: 'video' });
  });

  it('records internet media as unverified and ignores ordinary text', () => {
    const c = ctx();
    const ext = registerMedia('https://images.openai.com/abc', 'image', c)!;
    expect(c.media.get(ext.mediaKey)).toMatchObject({ storage: 'EXTERNAL', status: 'UNVERIFIED' });
    expect(registerMedia('Listen to track 01.mp3 twice', 'text', c)).toBeNull();
    expect(registerMedia('https://example.org/about', 'link', c)).toBeNull();
  });
});

describe('JSON safety', () => {
  it('rejects values JSON cannot store and reports dropped undefined properties', () => {
    expect(jsonProblems({ a: () => 1 }).errors).toHaveLength(1);
    expect(jsonProblems({ a: Number.NaN }).errors).toHaveLength(1);
    expect(jsonProblems({ a: new Date() }).errors).toHaveLength(1);
    expect(jsonProblems({ a: undefined, b: [1, 'x', { c: null }] })).toEqual({ errors: [], dropped: ['/a'] });
  });
});

describe('validateBundle', () => {
  const h = hashOf('x');
  const base = (): ContentBundle => ({
    format: BUNDLE_FORMAT,
    generatedAt: 'now',
    source: { commit: null, dirty: false, files: [] },
    languages: [{ code: 'en', slug: 'english', name: 'English', nativeName: null, flagCode: null, description: null, status: 'PUBLISHED', sortOrder: 0, metadata: {} }],
    courses: [{ key: 'lab', languageCode: 'en', title: 'Lab', description: null, isDefault: true, status: 'PUBLISHED', sortOrder: 0, metadata: {} }],
    levels: [{ courseKey: 'lab', key: 'A1', code: 'a1', kind: 'CEFR', cefr: 'A1', title: 'A1', sidebarLabel: null, tag: null, description: null, iconKey: null, status: 'PUBLISHED', sortOrder: 0, metadata: {}, contentHash: h }],
    modules: [],
    lessons: [
      {
        courseKey: 'lab',
        levelKey: 'A1',
        moduleKey: null,
        key: 'one',
        name: null,
        title: 'One',
        nodeType: 'LESSON',
        renderer: 'x',
        action: null,
        cefr: null,
        skill: null,
        description: null,
        objectives: [],
        contentLessonKey: null,
        status: 'PUBLISHED',
        sortOrder: 0,
        source: {},
        metadata: {},
        tags: [],
        blocks: [{ key: 'B', blockType: 'data', title: null, data: [1], sortOrder: 0, contentHash: h }],
        exercises: [],
        vocabulary: [],
        mediaRefs: [],
        contentHash: h,
      },
    ],
    media: [],
    tags: [],
    assessments: [],
    warnings: [],
  });

  it('accepts a consistent bundle', () => {
    expect(validateBundle(base()).errors).toEqual([]);
  });

  it('rejects duplicate keys and references to things that do not exist', () => {
    const b = base();
    b.lessons.push({ ...b.lessons[0]!, blocks: [] });
    b.lessons[0]!.moduleKey = 'nope';
    b.lessons[0]!.mediaRefs = [{ blockKey: 'B', path: '/0', role: 'audio', mediaKey: 'WEB_PUBLIC:/missing.mp3' }];
    b.lessons[1]!.contentLessonKey = 'ghost';
    const errors = validateBundle(b).errors.join('\n');
    expect(errors).toMatch(/duplicate lesson key: lab\/one/);
    expect(errors).toMatch(/unknown module nope/);
    expect(errors).toMatch(/unknown media WEB_PUBLIC:\/missing.mp3/);
    expect(errors).toMatch(/shares content of unknown lesson ghost/);
  });

  it('rejects a bundle of another format', () => {
    expect(validateBundle({ ...base(), format: 'something-else' }).errors[0]).toMatch(/^shape: format/);
  });
});
