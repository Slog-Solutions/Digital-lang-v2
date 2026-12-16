import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Prisma, PrismaClient } from '../../../generated/prisma';
import { scanChineseGamesSource } from '../../../prisma/language-games/chinese-games-adapter';
import {
  parseCliArgs,
  runLanguageGamesImport,
  syncDatabaseWithManifest,
  verifyTargetStorageFiles,
} from '../../../prisma/language-games/import';
import { scanLanguageGamesSource } from '../../../prisma/language-games/package-scanner';
import { buildChinesePackage } from './language-games.chinese-fixture';

const tempDirs: string[] = [];

function createTempDir(prefix: string): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0, tempDirs.length)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function createSyntheticNextBundle(options?: {
  breakChunkRef?: boolean;
  breakJson?: boolean;
  addSymlink?: boolean;
}): string {
  const src = createTempDir('lg-imp-src-');
  mkdirSync(path.join(src, 'site', 'games'), { recursive: true });
  mkdirSync(path.join(src, 'site', 'game-categories'), { recursive: true });
  mkdirSync(path.join(src, 'site', '_next', 'static', 'chunks'), { recursive: true });
  mkdirSync(path.join(src, 'bcdn', 'game-images'), { recursive: true });
  mkdirSync(path.join(src, 'data'), { recursive: true });
  mkdirSync(path.join(src, 'rsc', 'games'), { recursive: true });

  writeFileSync(path.join(src, 'serve.py'), 'print("host only")', 'utf8');
  writeFileSync(path.join(src, 'start.bat'), '@echo off', 'utf8');
  writeFileSync(path.join(src, '.env'), 'SECRET=do-not-copy', 'utf8');

  writeFileSync(
    path.join(src, 'site', '_next', 'static', 'chunks', 'main.js'),
    'console.log("ok");',
    'utf8',
  );
  writeFileSync(
    path.join(src, 'site', '_next', 'static', 'chunks', 'catalog.js'),
    [
      'var n={SHARED_GAME_IMAGES_CDN:"/_bcdn/game-images",GERMAN_ASSETS_CDN:"/_assets2"};',
      'let t=n.SHARED_GAME_IMAGES_CDN,i={"artikel-drop":["articles"],"number-drop":["numbers"]},',
      'o=[',
      '{gameType:"artikel-drop",title:"Artikel Drop",seoTitle:"Artikel Drop A1-B1",description:"Practice der die das",imageV2:`${t}/artikel-v2.jpg`,link:"/games/artikel-drop",categories:["nouns"],mobileFriendly:!0},',
      '{gameType:"number-drop",title:"Number Drop",seoTitle:"Number Drop A1",description:"Catch numbers",imageV2:`${t}/number-v2.jpg`,link:"/games/number-drop",categories:["numbers"],mobileFriendly:!0}',
      '].sort((a,b)=>0);',
    ].join(''),
    'utf8',
  );
  writeFileSync(
    path.join(src, 'site', '_next', 'static', 'chunks', 'movie-chunk.js'),
    'var tmdb="https://image.tmdb.org/t/p/w500";',
    'utf8',
  );

  writeFileSync(
    path.join(src, 'site', 'game-categories', 'nouns.html'),
    '<html><head><title>Nouns</title><meta name="description" content="Master der, die, das &amp; nouns"></head></html>',
    'utf8',
  );

  const missingScriptTag = options?.breakChunkRef
    ? '<script src="/_next/static/chunks/does-not-exist.js"></script>'
    : '<script src="/_next/static/chunks/main.js"></script>';

  writeFileSync(
    path.join(src, 'site', 'games', 'artikel-drop.html'),
    `<!doctype html><html><head><script src="/offline_db.js"></script></head><body>${missingScriptTag}</body></html>`,
    'utf8',
  );
  writeFileSync(
    path.join(src, 'site', 'games', 'number-drop.html'),
    '<!doctype html><html><head><script src="../../data/offline_db.js"></script></head><body><img src="../../bcdn/game-images/number-v2.jpg"><script src="../_next/static/chunks/main.js?dpl=test"></script></body></html>',
    'utf8',
  );
  writeFileSync(
    path.join(src, 'site', 'games', 'german-movie-titles.html'),
    '<!doctype html><html><head><title>Guess the Movie</title></head><body>Unlisted TMDB game</body></html>',
    'utf8',
  );
  writeFileSync(path.join(src, 'rsc', 'games', 'german-movie-titles.rsc'), '0:["tmdb"]', 'utf8');
  writeFileSync(path.join(src, 'bcdn', 'game-images', 'artikel-v2.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  writeFileSync(path.join(src, 'bcdn', 'game-images', 'number-v2.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  writeFileSync(path.join(src, 'data', 'offline_db.js'), 'window.__OFFLINE_DB=true;', 'utf8');
  writeFileSync(
    path.join(src, 'data', 'words.json'),
    options?.breakJson ? '{bad json' : JSON.stringify([{ id: 1, de: 'Haus', article: 'das' }]),
    'utf8',
  );

  if (options?.addSymlink) {
    const outside = createTempDir('lg-imp-outside-');
    writeFileSync(path.join(outside, 'secret.txt'), 'secret', 'utf8');
    symlinkSync(outside, path.join(src, 'escape-link'), 'junction');
  }

  return src;
}

function normalizePgRow(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined || v === Prisma.DbNull || v === Prisma.JsonNull || v === Prisma.AnyNull) {
      out[k] = null;
    } else {
      out[k] = v;
    }
  }
  return out;
}

function createFakePrisma() {
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}-${seq++}`;

  const state = {
    packages: [] as Array<Record<string, unknown>>,
    categories: [] as Array<Record<string, unknown>>,
    games: [] as Array<Record<string, unknown>>,
    categoryLinks: [] as Array<Record<string, unknown>>,
    assets: [] as Array<Record<string, unknown>>,
  };

  const txClient = {
    languageGamePackage: {
      findUnique: async ({ where }: { where: { key: string } }) =>
        state.packages.find((p) => p.key === where.key) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = normalizePgRow({ id: nextId('pkg'), ...data });
        state.packages.push(row);
        return row;
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const idx = state.packages.findIndex((p) => p.id === where.id);
        state.packages[idx] = normalizePgRow({ ...state.packages[idx], ...data });
        return state.packages[idx];
      },
    },
    languageGameCategory: {
      findMany: async ({ where }: { where: { key: { in: string[] } } }) =>
        state.categories.filter((c) => where.key.in.includes(c.key as string)),
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = normalizePgRow({ id: nextId('cat'), ...data });
        state.categories.push(row);
        return row;
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const idx = state.categories.findIndex((c) => c.id === where.id);
        state.categories[idx] = normalizePgRow({ ...state.categories[idx], ...data });
        return state.categories[idx];
      },
    },
    languageGame: {
      findMany: async ({ where }: { where?: Record<string, unknown> }) => {
        if (where?.slug && typeof where.slug === 'object' && 'in' in where.slug) {
          const slugs = (where.slug as { in: string[] }).in;
          if (where.status && typeof where.status === 'object' && 'not' in where.status) {
            const notStatus = (where.status as { not: string }).not;
            return state.games.filter(
              (g) => slugs.includes(g.slug as string) && g.status !== notStatus,
            );
          }
          return state.games.filter((g) => slugs.includes(g.slug as string));
        }
        return [...state.games];
      },
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = normalizePgRow({ id: nextId('game'), ...data });
        state.games.push(row);
        return row;
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const idx = state.games.findIndex((g) => g.id === where.id);
        state.games[idx] = normalizePgRow({ ...state.games[idx], ...data });
        return state.games[idx];
      },
    },
    languageGameCategoryLink: {
      count: async ({
        where,
      }: {
        where: { categoryId: string; game: { packageId: { not: string } } };
      }) =>
        state.categoryLinks.filter((l) => {
          if (l.categoryId !== where.categoryId) return false;
          const game = state.games.find((g) => g.id === l.gameId);
          return !!game && game.packageId !== where.game.packageId.not;
        }).length,
      findMany: async ({ where }: { where: { gameId: { in: string[] } } }) =>
        state.categoryLinks.filter((l) => where.gameId.in.includes(l.gameId as string)),
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = normalizePgRow({ id: nextId('link'), ...data });
        state.categoryLinks.push(row);
        return row;
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const idx = state.categoryLinks.findIndex((l) => l.id === where.id);
        state.categoryLinks[idx] = normalizePgRow({ ...state.categoryLinks[idx], ...data });
        return state.categoryLinks[idx];
      },
      deleteMany: async ({ where }: { where: { id: { in: string[] } } }) => {
        state.categoryLinks = state.categoryLinks.filter((l) => !where.id.in.includes(l.id as string));
      },
    },
    languageGameAsset: {
      findMany: async ({ where }: { where: { packageId: string } }) =>
        state.assets.filter((a) => a.packageId === where.packageId),
      createMany: async ({ data }: { data: Array<Record<string, unknown>> }) => {
        for (const item of data) {
          state.assets.push(normalizePgRow({ id: nextId('asset'), ...item }));
        }
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const idx = state.assets.findIndex((a) => a.id === where.id);
        state.assets[idx] = normalizePgRow({ ...state.assets[idx], ...data });
        return state.assets[idx];
      },
      deleteMany: async ({ where }: { where: { id: { in: string[] } } }) => {
        state.assets = state.assets.filter((a) => !where.id.in.includes(a.id as string));
      },
    },
  };

  const client = {
    ...txClient,
    $transaction: async <T>(fn: (tx: typeof txClient) => Promise<T>) => fn(txClient),
    $disconnect: async () => undefined,
  };

  return { prisma: client as unknown as PrismaClient, state };
}

describe('Language Games package scanner and idempotent importer', () => {
  it('scans Next.js bundle accurately and excludes host launchers and unlisted TMDB game', () => {
    const src = createSyntheticNextBundle();
    const manifest = scanLanguageGamesSource({ sourceDir: src });

    expect(manifest.errors).toEqual([]);
    expect(manifest.games.map((g) => g.slug)).toEqual(['artikel-drop', 'number-drop']);
    expect(manifest.games[0]?.cefrLevel).toBe('A1-B1');
    expect(manifest.categories.map((c) => c.key)).toEqual(['nouns', 'numbers']);
    expect(manifest.categories[0]?.description).toBe('Master der, die, das & nouns');
    expect(manifest.dataStats.words?.valid).toBe(true);
    expect(manifest.dataStats.words?.rowCount).toBe(1);

    const excludedGame = manifest.excluded.find((e) => e.kind === 'game');
    expect(excludedGame?.slug).toBe('german-movie-titles');
    expect(excludedGame?.externalDependencies).toContain('https://image.tmdb.org/t/p/w500');
    expect(manifest.assets.some((a) => a.relativePath.includes('german-movie-titles'))).toBe(false);
    expect(manifest.assets.some((a) => a.relativePath === 'serve.py')).toBe(false);
    expect(manifest.assets.some((a) => a.relativePath === '.env')).toBe(false);
  });

  it('supports dry-run -> DRAFT apply -> idempotent re-run -> publish-verified -> idempotent re-run', async () => {
    const src = createSyntheticNextBundle();
    const target = createTempDir('lg-imp-target-');
    const reportDir = createTempDir('lg-imp-reports-');
    const { prisma, state } = createFakePrisma();

    // Pre-plant a rogue/excluded file inside target to verify orphan pruning on --apply
    const roguePath = path.join(target, 'german-games-suite', 'site', 'games', 'german-movie-titles.html');
    mkdirSync(path.dirname(roguePath), { recursive: true });
    writeFileSync(roguePath, 'stale excluded file', 'utf8');

    // 1. Dry-run leaves rogue file untouched and DB empty
    const dryOpts = parseCliArgs([
      '--source',
      src,
      '--target',
      target,
      '--report-dir',
      reportDir,
    ]);
    const dryRes = await runLanguageGamesImport(dryOpts, prisma);
    expect(dryRes.report.mode).toBe('dry-run');
    expect(dryRes.report.errors).toEqual([]);
    expect(dryRes.report.fileSync.removedOrphans).toBe(1);
    expect(existsSync(roguePath)).toBe(true);
    expect(state.games).toHaveLength(0);

    // 2. Apply initially registers package and games as DRAFT and prunes excluded/orphan files
    const applyDraftOpts = parseCliArgs([
      '--source',
      src,
      '--target',
      target,
      '--report-dir',
      reportDir,
      '--apply',
    ]);
    const draftRes = await runLanguageGamesImport(applyDraftOpts, prisma);
    expect(draftRes.report.errors).toEqual([]);
    expect(existsSync(roguePath)).toBe(false);
    expect(draftRes.report.dbSync.games.inserted).toBe(2);
    expect(state.packages[0]?.status).toBe('DRAFT');
    expect(state.games.every((g) => g.status === 'DRAFT')).toBe(true);

    // Verify storage check passes cleanly
    const check = verifyTargetStorageFiles(draftRes.manifest!, target, ['german-movie-titles']);
    expect(check.errors).toEqual([]);
    expect(check.verifiedFiles).toBe(draftRes.manifest!.assets.length);

    // 3. Re-running DRAFT apply is 100% idempotent (0 copied, 0 updated, 0 inserted)
    const idempDraft = await runLanguageGamesImport(applyDraftOpts, prisma);
    expect(idempDraft.report.fileSync.copied).toBe(0);
    expect(idempDraft.report.fileSync.updated).toBe(0);
    expect(idempDraft.report.fileSync.skippedUnchanged).toBe(draftRes.manifest!.assets.length);
    expect(idempDraft.report.dbSync.packages.skipped).toBe(1);
    expect(idempDraft.report.dbSync.games.skipped).toBe(2);
    expect(idempDraft.report.dbSync.games.updated).toBe(0);
    expect(idempDraft.report.dbSync.assets.updated).toBe(0);
    expect(idempDraft.report.dbSync.assets.skipped).toBe(draftRes.manifest!.assets.length);

    // 4. --publish-verified promotes only validated games
    const publishOpts = parseCliArgs([
      '--source',
      src,
      '--target',
      target,
      '--report-dir',
      reportDir,
      '--apply',
      '--publish-verified',
    ]);
    const pubRes = await runLanguageGamesImport(publishOpts, prisma);
    expect(pubRes.report.errors).toEqual([]);
    expect(pubRes.report.dbSync.packages.updated).toBe(1);
    expect(pubRes.report.dbSync.games.updated).toBe(2);
    expect(state.packages[0]?.status).toBe('PUBLISHED');
    expect(state.games.every((g) => g.status === 'PUBLISHED' && Boolean(g.publishedAt))).toBe(true);

    // 5. Re-running publish-verified is 100% idempotent
    const idempPub = await runLanguageGamesImport(publishOpts, prisma);
    expect(idempPub.report.dbSync.packages.skipped).toBe(1);
    expect(idempPub.report.dbSync.games.skipped).toBe(2);
    expect(idempPub.report.dbSync.games.updated).toBe(0);
    expect(idempPub.report.dbSync.categoryLinks.skipped).toBe(2);
    expect(idempPub.report.dbSync.assets.skipped).toBe(draftRes.manifest!.assets.length);
  });

  it('supports two-step host --sync-files-only -> --manifest verification import workflow', async () => {
    const src = createSyntheticNextBundle();
    const target = createTempDir('lg-imp-target2-');
    const manifestFile = path.join(createTempDir('lg-imp-man-'), 'out.language-games-manifest.json');
    const reportDir = createTempDir('lg-imp-rep2-');
    const { prisma, state } = createFakePrisma();

    // Host file sync only (no DB writes)
    const syncOpts = parseCliArgs([
      '--source',
      src,
      '--target',
      target,
      '--sync-files-only',
      '--manifest-out',
      manifestFile,
      '--report-dir',
      reportDir,
      '--apply',
    ]);
    const syncRes = await runLanguageGamesImport(syncOpts);
    expect(syncRes.report.errors).toEqual([]);
    expect(syncRes.report.dbSync.mode).toBe('skipped');
    expect(existsSync(manifestFile)).toBe(true);

    // Manifest import inside target runtime (verifies mounted storage before DB writes)
    const dbOpts = parseCliArgs([
      '--manifest',
      manifestFile,
      '--target',
      target,
      '--report-dir',
      reportDir,
      '--apply',
      '--publish-verified',
    ]);
    const dbRes = await runLanguageGamesImport(dbOpts, prisma);
    expect(dbRes.report.errors).toEqual([]);
    expect(dbRes.report.storageVerify.checked).toBe(true);
    expect(state.games).toHaveLength(2);
    expect(JSON.parse(readFileSync(manifestFile, 'utf8')).games).toHaveLength(2);
  });

  it('fails closed on missing asset references, corrupt JSON, symlinks, and dry-run publish', async () => {
    const target = createTempDir('lg-imp-badtarget-');
    const { prisma, state } = createFakePrisma();

    const brokenRefSrc = createSyntheticNextBundle({ breakChunkRef: true });
    const brokenRefRes = await runLanguageGamesImport(
      parseCliArgs(['--source', brokenRefSrc, '--target', target, '--apply', '--publish-verified']),
      prisma,
    );
    expect(brokenRefRes.report.errors.some((e) => e.includes('does-not-exist.js'))).toBe(true);
    expect(state.games).toHaveLength(0);

    const badJsonSrc = createSyntheticNextBundle({ breakJson: true });
    const badJsonRes = await runLanguageGamesImport(
      parseCliArgs(['--source', badJsonSrc, '--target', target, '--apply']),
      prisma,
    );
    expect(badJsonRes.report.errors.some((e) => e.includes('Corrupted JSON'))).toBe(true);
    expect(state.games).toHaveLength(0);

    try {
      const symlinkSrc = createSyntheticNextBundle({ addSymlink: true });
      const symlinkRes = await runLanguageGamesImport(
        parseCliArgs(['--source', symlinkSrc, '--target', target, '--apply']),
        prisma,
      );
      expect(symlinkRes.report.errors.some((e) => e.includes('Symlink rejected'))).toBe(true);
      expect(state.games).toHaveLength(0);
    } catch (err) {
      // Windows sandbox may disallow symlink/junction creation with EPERM
      if (!(err instanceof Error) || !/EPERM|operation not permitted/i.test(err.message)) {
        throw err;
      }
    }

    const dryPubRes = await runLanguageGamesImport(
      parseCliArgs(['--source', createSyntheticNextBundle(), '--target', target, '--publish-verified']),
      prisma,
    );
    expect(dryPubRes.report.errors.some((e) => e.includes('--publish-verified requires --apply'))).toBe(true);
  });
});

describe('Chinese static-package import (adapter chinese-static)', () => {
  const zhArgs = (src: string, target: string, extra: string[] = []): string[] => [
    '--adapter',
    'chinese-static',
    '--source',
    src,
    '--target',
    target,
    '--report-dir',
    createTempDir('lg-zh-rep-'),
    ...extra,
  ];

  it('defaults to package chinese-games-suite / zh, imports as DRAFT, and is idempotent', async () => {
    const src = buildChinesePackage();
    const target = createTempDir('lg-zh-target-');
    const { prisma, state } = createFakePrisma();
    const opts = parseCliArgs(zhArgs(src, target, ['--apply']));
    expect(opts.packageKey).toBe('chinese-games-suite');
    expect(opts.languageCode).toBe('zh');
    expect(opts.excludeSlugs).toEqual([]);
    // Source-derived manifests stay out of the German default location.
    const syncOnly = parseCliArgs(zhArgs(src, target, ['--sync-files-only']));
    expect(syncOnly.manifestOutPath).toContain('chinese-games-suite.language-games-manifest.json');
    expect(syncOnly.manifestOutPath).not.toContain('german-games');

    const first = await runLanguageGamesImport(opts, prisma);
    expect(first.report.errors).toEqual([]);
    expect(first.report.dbSync.games.inserted).toBe(3);
    expect(state.games.every((g) => g.status === 'DRAFT' && g.languageCode === 'zh')).toBe(true);
    expect(existsSync(path.join(target, 'chinese-games-suite', 'matchgame', 'colors.html'))).toBe(true);
    expect(existsSync(path.join(target, 'chinese-games-suite', 'serve.py'))).toBe(false);
    expect(existsSync(path.join(target, 'chinese-games-suite', 'index.html'))).toBe(false);

    const second = await runLanguageGamesImport(opts, prisma);
    expect(second.report.dbSync.games.skipped).toBe(3);
    expect(second.report.dbSync.games.updated).toBe(0);
    expect(second.report.dbSync.categories.updated).toBe(0);
    expect(second.report.fileSync.copied).toBe(0);
  });

  it('refuses publication while rights are UNVERIFIED unless the owner confirms', async () => {
    const src = buildChinesePackage();
    const target = createTempDir('lg-zh-target-');
    const { prisma, state } = createFakePrisma();

    const refused = await runLanguageGamesImport(
      parseCliArgs(zhArgs(src, target, ['--apply', '--publish-verified'])),
      prisma,
    );
    expect(refused.report.errors.some((e) => /UNVERIFIED/.test(e))).toBe(true);
    expect(state.games).toHaveLength(0);

    const ok = await runLanguageGamesImport(
      parseCliArgs(zhArgs(src, target, ['--apply', '--publish-verified', '--rights-confirmed'])),
      prisma,
    );
    expect(ok.report.errors).toEqual([]);
    expect(state.games.every((g) => g.status === 'PUBLISHED')).toBe(true);
  });

  it('--publish-slugs publishes only the named games and rejects unknown slugs', async () => {
    const src = buildChinesePackage();
    const target = createTempDir('lg-zh-target-');
    const { prisma, state } = createFakePrisma();

    await runLanguageGamesImport(parseCliArgs(zhArgs(src, target, ['--apply'])), prisma);
    const res = await runLanguageGamesImport(
      parseCliArgs(
        zhArgs(src, target, [
          '--apply',
          '--publish-verified',
          '--rights-confirmed',
          '--publish-slugs',
          'zh-match-colors',
        ]),
      ),
      prisma,
    );
    expect(res.report.errors).toEqual([]);
    const bySlug = Object.fromEntries(state.games.map((g) => [g.slug as string, g.status]));
    expect(bySlug['zh-match-colors']).toBe('PUBLISHED');
    expect(bySlug['zh-whichone-colors']).toBe('DRAFT');
    expect(bySlug['zh-arcade-pinyin-pop']).toBe('DRAFT');

    const bad = await runLanguageGamesImport(
      parseCliArgs(
        zhArgs(src, target, ['--apply', '--publish-verified', '--rights-confirmed', '--publish-slugs', 'zh-nope']),
      ),
      prisma,
    );
    expect(bad.report.errors.some((e) => e.includes('zh-nope'))).toBe(true);
  });

  it('never rewrites a category owned by another package (German rows stay untouched)', async () => {
    const { prisma, state } = createFakePrisma();
    const germanSrc = createSyntheticNextBundle();
    const target = createTempDir('lg-zh-target-');
    const german = await runLanguageGamesImport(
      parseCliArgs(['--source', germanSrc, '--target', target, '--apply', '--report-dir', createTempDir('lg-g-rep-')]),
      prisma,
    );
    expect(german.report.errors).toEqual([]);
    const germanGames = state.games.map((g) => ({ ...g }));
    const germanCats = state.categories.map((c) => ({ ...c }));

    // A hostile/mistaken manifest that reuses a German category key.
    const zhSrc = buildChinesePackage();
    const zhOpts = parseCliArgs(zhArgs(zhSrc, target, ['--apply']));
    const manifest = scanChineseGamesSource({ sourceDir: zhSrc });
    manifest.categories[0]!.key = germanCats[0]!.key as string;
    manifest.games.forEach((g) => (g.categories = [germanCats[0]!.key as string]));
    await expect(
      syncDatabaseWithManifest(prisma, manifest, { apply: true, publishVerified: false, excludeSlugs: [] }),
    ).rejects.toThrow(/already used by .* another package/);
    expect(state.categories.map((c) => ({ ...c }))).toEqual(germanCats);
    expect(state.games.filter((g) => g.languageCode !== 'zh').map((g) => ({ ...g }))).toEqual(germanGames);
    expect(zhOpts.packageKey).toBe('chinese-games-suite');
  });
});
