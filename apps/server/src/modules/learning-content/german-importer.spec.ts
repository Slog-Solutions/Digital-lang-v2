import AdmZip from 'adm-zip';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '../../../generated/prisma';
import {
  buildGermanImportPlan,
  runGermanContentImport,
  syncPrivateAssetAtomic,
} from '../../../prisma/german-content/import';
import {
  classifyGermanSourceFile,
  parseGermanDocument,
  scanGermanContentSource,
  validateRelativeEntryPath,
  type ScannedSourceFile,
} from '../../../prisma/german-content/parser';

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('German content parser & security scanner', () => {
  it('rejects zip-slip path traversal and absolute paths', () => {
    expect(validateRelativeEntryPath('../outside.txt').ok).toBe(false);
    expect(validateRelativeEntryPath('sub/../../evil.txt').ok).toBe(false);
    expect(validateRelativeEntryPath('/etc/passwd').ok).toBe(false);
    expect(validateRelativeEntryPath('C:\\Windows\\system32\\cmd.exe').ok).toBe(false);
    expect(validateRelativeEntryPath('New folder (2)/A2 elementry Dativ Case.txt')).toEqual({
      ok: true,
      normalized: 'New folder (2)/A2 elementry Dativ Case.txt',
    });
  });

  it('scans ZIP safely: blocks scripts, detects duplicates, empty files, corrupted UTF-8, and preserves umlauts', () => {
    const work = makeTempDir('de-scan-');
    const zipPath = path.join(work, 'sample.zip');
    const zip = new AdmZip();

    const validText = Buffer.from(
      'Präteritum – Übung\n\nHallo Straße, Größe, Bäcker, Öfen, Bücher, नमस्ते\n',
      'utf8',
    );
    zip.addFile('New folder (2)/B1 intermediate Präteritum – German Simple Past Ten.txt', validText);
    zip.addFile('New folder (2)/duplicate-copy.txt', validText);
    zip.addFile('New folder (2)/empty.txt', Buffer.from('   \r\n  ', 'utf8'));
    zip.addFile('New folder (2)/corrupt.txt', Buffer.from([0xff, 0xfe, 0x80, 0x81]));
    zip.addFile('New folder (2)/payload.exe', Buffer.from('MZ', 'utf8'));
    zip.addFile('New folder (2)/script.ps1', Buffer.from('Write-Host hi', 'utf8'));
    zip.addFile('New folder (2)/archive.xyz', Buffer.from('binary', 'utf8'));
    zip.writeZip(zipPath);

    // Force an unsafe entry header test via direct scan result + explicit path check
    const scan = scanGermanContentSource(zipPath);
    expect(scan.sourceType).toBe('zip');
    expect(scan.archiveSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(scan.rejectedEntries.map((r) => r.entry)).toEqual([
      'New folder (2)/payload.exe',
      'New folder (2)/script.ps1',
    ]);

    const prateritum = scan.files.find((f) => f.filename.includes('Präteritum'));
    expect(prateritum).toBeDefined();
    expect(prateritum?.corruptedReason).toBeNull();
    expect(prateritum?.empty).toBe(false);
    expect(prateritum?.buffer.toString('utf8')).toContain('Straße, Größe');

    const dup = scan.files.find((f) => f.filename === 'duplicate-copy.txt');
    expect(dup?.duplicateOf).toBe('New folder (2)/B1 intermediate Präteritum – German Simple Past Ten.txt');

    const empty = scan.files.find((f) => f.filename === 'empty.txt');
    expect(empty?.empty).toBe(true);

    const corrupt = scan.files.find((f) => f.filename === 'corrupt.txt');
    expect(corrupt?.corruptedReason).toContain('Invalid UTF-8');

    const unsupported = scan.files.find((f) => f.filename === 'archive.xyz');
    expect(unsupported?.supported).toBe(false);
  });

  it('parses tables, dialogues, reading passages, concatenated Show-Answers headings, and unprefixed MCQs without fabricating answers', () => {
    const sampleDoc = [
      'B1 German Vocabulary: Communication and Social Life (B1)',
      'Topic: German vocabulary, expressions and social relationships.',
      'By the end of this lesson, you will handle B1 social situations.',
      '',
      '1. Key Expressions',
      'German\tEnglish\tHindi',
      'die Beziehung\trelationship\tरिश्ता',
      'jemanden einladen\tto invite someone\tकिसी को आमंत्रित करना',
      '',
      '2. Conversation Practice',
      'Conversation 1: Making Plans',
      '',
      '',
      'ton-voyage.com',
      '',
      '',
      'Person A: Wollen wir am Freitag ins Kino gehen?',
      'Shall we go to the cinema on Friday?',
      'क्या हम शुक्रवार को सिनेमा चलें?',
      'Person B: Ja, das klingt super!',
      'Yes, that sounds great!',
      'हाँ, यह बहुत अच्छा लगता है!',
      '',
      '3. Reading Comprehension',
      'Ein Treffen mit Freunden',
      'Gestern habe ich meine Freunde in München getroffen. Wir haben viel gelacht.',
      'English translation',
      'Yesterday I met my friends in Munich. We laughed a lot.',
      'Hindi translation',
      'कल मैं म्यूनिख में अपने दोस्तों से मिला।',
      'Comprehension Questions',
      '1. Wen habe ich gestern getroffen?',
      '2. Wie war das Treffen?',
      '',
      '11. Translation Practice',
      'Translate into German:',
      '1. I invite my friends.',
      '2. We met in Berlin.',
      '',
      'Show translation answers12. MCQ Test – 30 Questions',
      'Choose the best answer.',
      '',
      '1. Was bedeutet „einladen“?',
      'to invite',
      'to sleep',
      'to wait',
      'to leave',
      '',
      '2. Ergänzen Sie: Ich treffe ___ Freund.',
      'A. meinen',
      'B. mein',
      'C. meiner',
      'D. meines',
    ].join('\n');

    const buf = Buffer.from(sampleDoc, 'utf8');
    const scanned: ScannedSourceFile = {
      filename: 'B1 intermediate Communication and Social Life.txt',
      relativePath: 'New folder (2)/B1 intermediate Communication and Social Life.txt',
      ext: '.txt',
      sizeBytes: buf.length,
      sha256: 'abc123'.padEnd(64, '0'),
      buffer: buf,
      supported: true,
      empty: false,
      corruptedReason: null,
      duplicateOf: null,
    };
    const mapping = classifyGermanSourceFile(scanned, 0);
    expect(mapping.cefr).toBe('B1');
    expect(mapping.levelKey).toBe('03_B1_INTERMEDIATE');
    expect(mapping.lessonKey).toBe('03__02_Communication_and_Social_Life');

    const parsed = parseGermanDocument(scanned, mapping, 'german');
    expect(parsed.lessonBlock.strippedArtifacts.some((a) => a.value === 'ton-voyage.com')).toBe(true);
    expect(parsed.vocabulary).toHaveLength(2);
    expect(parsed.vocabulary[0]?.term).toBe('die Beziehung');
    expect(parsed.vocabulary[0]?.gender).toBe('die');

    const dialogueSec = parsed.lessonBlock.sections.find((s) => s.kind === 'dialogue');
    expect(dialogueSec?.dialogue).toHaveLength(2);
    expect(dialogueSec?.dialogue?.[0]?.speaker).toBe('Person A');
    expect(dialogueSec?.dialogue?.[0]?.hindi).toContain('शुक्रवार');

    const readingSec = parsed.lessonBlock.sections.find((s) => s.kind === 'reading');
    expect(readingSec?.reading?.title).toBe('Ein Treffen mit Freunden');
    expect(readingSec?.reading?.english).toEqual(['Yesterday I met my friends in Munich. We laughed a lot.']);
    expect(readingSec?.reading?.questions).toHaveLength(2);

    const translationSec = parsed.lessonBlock.sections.find((s) => s.kind === 'translation_practice');
    expect(translationSec?.prompts).toHaveLength(2);
    expect(translationSec?.answerKeyMissing).toBe(true);

    expect(parsed.quiz?.title).toBe('MCQ Test – 30 Questions');
    expect(parsed.quiz?.questions).toHaveLength(2);
    expect(parsed.quiz?.questions[0]?.options).toEqual(['to invite', 'to sleep', 'to wait', 'to leave']);
    expect(parsed.quiz?.questions[0]?.answer).toBeNull();
    expect(parsed.quiz?.answerKeyStatus).toBe('MISSING_IN_SOURCE');
  });

  it('syncPrivateAssetAtomic verifies SHA-256 and blocks path escapes outside target root', () => {
    const dir = makeTempDir('de-priv-');
    const data = Buffer.from('Deutsch A2 lesson test', 'utf8');
    const hash = 'badhash';
    expect(() => syncPrivateAssetAtomic(dir, 'german/a2/test.txt', data, hash)).toThrow(/SHA-256 mismatch/);

    const realDir = makeTempDir('de-dir-');
    writeFileSync(path.join(realDir, 'sample.txt'), 'test');
    expect(() => syncPrivateAssetAtomic(realDir, '../escape.txt', data, hash)).toThrow(/Unsafe storageKey/);
    expect(() => syncPrivateAssetAtomic(realDir, '', data, hash)).toThrow(/Unsafe storageKey/);
  });

  it('runGermanContentImport enforces rights confirmation on publish and stays dry-run by default', async () => {
    const work = makeTempDir('de-imp-');
    const sourceDir = path.join(work, 'src');
    const targetDir = path.join(work, 'priv');
    const nested = path.join(sourceDir, 'New folder (2)');
    const { mkdirSync } = await import('node:fs');
    mkdirSync(nested, { recursive: true });
    writeFileSync(
      path.join(nested, 'A2 elementry Dativ Case.txt'),
      'A2 Dativ Case\n1. Grammar\nGerman\tEnglish\nder Mann\tthe man\n11. MCQ Test\n1. Question?\nA. dem\nB. den\n',
      'utf8',
    );

    const mockPrisma = { $transaction: vi.fn() } as unknown as PrismaClient;

    const dry = await runGermanContentImport(mockPrisma, {
      sourcePath: sourceDir,
      targetDir,
      courseKey: 'german-lab',
      apply: false,
      syncFilesOnly: false,
      publishVerified: false,
      rightsConfirmed: false,
      manifestOut: null,
      reportDir: null,
    });
    expect(dry.mode).toBe('dry-run');
    expect(dry.eligibleFiles).toBe(1);
    expect(dry.counts.vocabularyUpserted).toBe(1);
    expect(dry.counts.questionsUpserted).toBe(1);
    expect(existsSync(path.join(targetDir, 'german/a2/A2 elementry Dativ Case.txt'))).toBe(false);
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();

    await expect(
      runGermanContentImport(mockPrisma, {
        sourcePath: sourceDir,
        targetDir,
        courseKey: 'german-lab',
        apply: true,
        syncFilesOnly: false,
        publishVerified: true,
        rightsConfirmed: false,
        manifestOut: null,
        reportDir: null,
      }),
    ).rejects.toThrow(/rights-confirmed/);

    const plan = buildGermanImportPlan({ sourcePath: sourceDir, targetDir });
    const synced = await runGermanContentImport(mockPrisma, {
      sourcePath: sourceDir,
      targetDir,
      courseKey: 'german-lab',
      apply: false,
      syncFilesOnly: true,
      publishVerified: false,
      rightsConfirmed: false,
      manifestOut: null,
      reportDir: null,
    });
    expect(synced.mode).toBe('sync-files-only');
    const storedFile = path.join(targetDir, 'german', 'a2', 'A2 elementry Dativ Case.txt');
    expect(existsSync(storedFile)).toBe(true);
    expect(readFileSync(storedFile, 'utf8')).toBe(plan.parsedDocs[0]!.file.buffer.toString('utf8'));
  });
});
