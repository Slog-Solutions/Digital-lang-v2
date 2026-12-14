/**
 * Language Games content scanner, private storage sync, and database importer.
 *
 * Usage examples:
 *   Host dry-run (no disk or DB changes):
 *     npx tsx prisma/language-games/import.ts --source "C:/.../German_Games" --target "C:/LabManagementPrivate/language-games" --sync-files-only
 *
 *   Host file sync + manifest export (no DB connection required):
 *     npx tsx prisma/language-games/import.ts --source "C:/.../German_Games" --target "C:/LabManagementPrivate/language-games" --sync-files-only --apply
 *
 *   Docker server container DB import as DRAFT (verifies mounted /data/language-games files):
 *     docker compose exec -T server npx tsx prisma/language-games/import.ts --manifest-stdin --apply < prisma/language-games/german-games.language-games-manifest.json
 *
 *   Docker server container promotion after runtime verification:
 *     docker compose exec -T server npx tsx prisma/language-games/import.ts --manifest-stdin --apply --publish-verified < prisma/language-games/german-games.language-games-manifest.json
 */
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import {
  Prisma,
  PrismaClient,
  type LanguageGameAssetKind,
  type LanguageGameStatus,
} from '../../generated/prisma';
import {
  CHINESE_ADAPTER_ID,
  CHINESE_DEFAULT_PACKAGE_KEY,
  CHINESE_DEFAULT_PACKAGE_TITLE,
  scanChineseGamesSource,
} from './chinese-games-adapter';
import {
  scanLanguageGamesSource,
  sha256Buffer,
  type ScannedPackageManifest,
} from './package-scanner';

export interface ImportCliOptions {
  sourceDir?: string;
  /** Optional directory of derived replacement files (same relative paths as the source package). */
  assetOverlayDir?: string;
  targetRoot: string;
  manifestPath?: string;
  manifestStdin: boolean;
  manifestOutPath?: string;
  packageKey: string;
  packageTitle: string;
  languageCode: string;
  excludeSlugs: string[];
  /** Source adapter. Omitted = legacy German Next.js scanner; 'chinese-static' = Chinese static HTML package. */
  adapter?: string;
  apply: boolean;
  publishVerified: boolean;
  /** When non-empty, --publish-verified publishes ONLY these game slugs (others keep their status). */
  publishSlugs: string[];
  /** Explicit owner confirmation that usage/adaptation rights were verified for packages flagged UNVERIFIED. */
  rightsConfirmed: boolean;
  syncFilesOnly: boolean;
  skipStorageVerify: boolean;
  reportDir: string;
}

export interface FileSyncSummary {
  mode: 'apply' | 'dry-run' | 'skipped';
  targetPackageDir: string;
  copied: number;
  updated: number;
  skippedUnchanged: number;
  removedOrphans: number;
  bytesTotal: number;
}

export interface EntityCounts {
  inserted: number;
  updated: number;
  skipped: number;
  deleted: number;
}

export interface DbSyncSummary {
  mode: 'apply' | 'dry-run' | 'skipped';
  published: boolean;
  packages: EntityCounts;
  categories: EntityCounts;
  games: EntityCounts;
  categoryLinks: EntityCounts;
  assets: EntityCounts;
}

export interface ImportRunReport {
  schemaVersion: 1;
  mode: 'apply' | 'dry-run';
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  packageKey: string;
  checksum: string;
  publishVerified: boolean;
  syncFilesOnly: boolean;
  discoveredGames: number;
  excludedCount: number;
  excludedItems: ScannedPackageManifest['excluded'];
  dataStats: ScannedPackageManifest['dataStats'];
  fileSync: FileSyncSummary;
  storageVerify: {
    checked: boolean;
    verifiedFiles: number;
    errors: string[];
  };
  dbSync: DbSyncSummary;
  warnings: string[];
  errors: string[];
}

const DEFAULT_REPORT_DIR = path.resolve(__dirname, 'reports');
const DEFAULT_MANIFEST_OUT = path.resolve(__dirname, 'german-games.language-games-manifest.json');

/** Per-package default manifest path so one package's manifest can never overwrite another's. */
function defaultManifestOutFor(packageKey: string): string {
  return packageKey === 'german-games-suite'
    ? DEFAULT_MANIFEST_OUT
    : path.resolve(__dirname, `${packageKey}.language-games-manifest.json`);
}

function blankCounts(): EntityCounts {
  return { inserted: 0, updated: 0, skipped: 0, deleted: 0 };
}

function stableSortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableSortJson);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      out[k] = stableSortJson((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

function stableJsonString(value: unknown): string {
  return JSON.stringify(stableSortJson(value ?? null));
}

function toJsonInput(value: unknown): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput {
  if (value === null || value === undefined) return Prisma.DbNull;
  return value as Prisma.InputJsonValue;
}

export function parseCliArgs(argv: string[]): ImportCliOptions {
  const getOption = (name: string): string | undefined => {
    const idx = argv.findIndex((a) => a === name || a.startsWith(`${name}=`));
    if (idx < 0) return undefined;
    const raw = argv[idx]!;
    return raw.includes('=') ? raw.slice(raw.indexOf('=') + 1) : argv[idx + 1];
  };
  const hasFlag = (name: string): boolean => argv.includes(name);

  const adapter = getOption('--adapter');
  if (adapter !== undefined && adapter !== CHINESE_ADAPTER_ID) {
    throw new Error(`Unknown --adapter "${adapter}" (supported: ${CHINESE_ADAPTER_ID})`);
  }
  const isChinese = adapter === CHINESE_ADAPTER_ID;

  const excludeRaw = getOption('--exclude');
  const excludeSlugs = excludeRaw
    ? excludeRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : isChinese
      ? []
      : ['german-movie-titles'];
  const publishSlugsRaw = getOption('--publish-slugs');
  const publishSlugs = publishSlugsRaw
    ? publishSlugsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const packageKey = getOption('--package-key') ?? (isChinese ? CHINESE_DEFAULT_PACKAGE_KEY : 'german-games-suite');

  const targetRoot = path.resolve(
    getOption('--target') ?? process.env.LANGUAGE_GAMES_STORAGE_ROOT ?? '/data/language-games',
  );
  const sourceOpt = getOption('--source') ?? process.env.LANGUAGE_GAMES_SOURCE_DIR;
  const manifestOpt = getOption('--manifest');
  const manifestOutOpt = getOption('--manifest-out');
  const syncFilesOnly = hasFlag('--sync-files-only');

  return {
    sourceDir: sourceOpt ? path.resolve(sourceOpt) : undefined,
    assetOverlayDir: getOption('--asset-overlay') ? path.resolve(getOption('--asset-overlay') as string) : undefined,
    targetRoot,
    manifestPath: manifestOpt ? path.resolve(manifestOpt) : undefined,
    manifestStdin: hasFlag('--manifest-stdin'),
    manifestOutPath: manifestOutOpt
      ? path.resolve(manifestOutOpt)
      : syncFilesOnly
        ? defaultManifestOutFor(packageKey)
        : undefined,
    packageKey,
    packageTitle:
      getOption('--package-title') ?? (isChinese ? CHINESE_DEFAULT_PACKAGE_TITLE : 'German Games Suite'),
    languageCode: getOption('--language') ?? (isChinese ? 'zh' : 'de'),
    excludeSlugs,
    adapter,
    apply: hasFlag('--apply'),
    publishVerified: hasFlag('--publish-verified'),
    publishSlugs,
    rightsConfirmed: hasFlag('--rights-confirmed'),
    syncFilesOnly,
    skipStorageVerify: hasFlag('--skip-storage-verify'),
    reportDir: path.resolve(getOption('--report-dir') ?? DEFAULT_REPORT_DIR),
  };
}

function listExistingTargetFiles(
  targetPkgDir: string,
  errors: string[],
): string[] {
  if (!existsSync(targetPkgDir)) return [];
  const rootStat = lstatSync(targetPkgDir);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    errors.push(`Target package path is not a safe directory: ${targetPkgDir}`);
    return [];
  }

  const out: string[] = [];
  const queue: string[] = [''];
  while (queue.length > 0) {
    const relDir = queue.shift() ?? '';
    const absDir = relDir ? path.join(targetPkgDir, relDir) : targetPkgDir;
    for (const name of readdirSync(absDir)) {
      const rel = relDir ? `${relDir}/${name}` : name;
      const abs = path.join(targetPkgDir, rel);
      const st = lstatSync(abs);
      if (st.isSymbolicLink()) {
        errors.push(`Symlink found inside target storage directory: ${abs}`);
        continue;
      }
      if (st.isDirectory()) {
        queue.push(rel);
      } else if (st.isFile()) {
        out.push(rel);
      }
    }
  }
  return out;
}

function pruneEmptyDirs(dirPath: string, stopAtDir: string): void {
  if (path.resolve(dirPath) === path.resolve(stopAtDir)) return;
  if (!existsSync(dirPath)) return;
  if (readdirSync(dirPath).length === 0) {
    rmdirSync(dirPath);
    pruneEmptyDirs(path.dirname(dirPath), stopAtDir);
  }
}

/**
 * Idempotently mirrors validated runtime assets from `sourceDir` into
 * `<targetRoot>/<storageRootKey>`, using size + SHA-256 comparison and atomic renames.
 */
export function syncPackageFiles(
  manifest: ScannedPackageManifest,
  sourceDir: string,
  targetRoot: string,
  apply: boolean,
  errors: string[],
  overlayDir?: string,
): FileSyncSummary {
  const targetPkgDir = path.join(targetRoot, manifest.package.storageRootKey);
  const summary: FileSyncSummary = {
    mode: apply ? 'apply' : 'dry-run',
    targetPackageDir: targetPkgDir,
    copied: 0,
    updated: 0,
    skippedUnchanged: 0,
    removedOrphans: 0,
    bytesTotal: manifest.package.sizeBytes,
  };

  if (manifest.errors.length > 0) {
    return summary;
  }

  if (existsSync(targetRoot)) {
    const st = lstatSync(targetRoot);
    if (st.isSymbolicLink() || !st.isDirectory()) {
      errors.push(`Target root is not a safe directory: ${targetRoot}`);
      return summary;
    }
  } else if (apply) {
    mkdirSync(targetRoot, { recursive: true });
  }

  const existingFiles = listExistingTargetFiles(targetPkgDir, errors);
  if (errors.length > 0) return summary;

  const expectedSet = new Set(manifest.assets.map((a) => a.relativePath));
  if (apply) {
    mkdirSync(targetPkgDir, { recursive: true });
  }

  for (const rel of existingFiles) {
    if (expectedSet.has(rel)) continue;
    summary.removedOrphans += 1;
    if (apply) {
      const abs = path.join(targetPkgDir, rel);
      unlinkSync(abs);
      pruneEmptyDirs(path.dirname(abs), targetPkgDir);
    }
  }

  for (const asset of manifest.assets) {
    const overlayAbs = overlayDir ? path.join(overlayDir, asset.relativePath) : undefined;
    const srcAbs = overlayAbs && existsSync(overlayAbs) ? overlayAbs : path.join(sourceDir, asset.relativePath);
    const dstAbs = path.join(targetPkgDir, asset.relativePath);

    if (!existsSync(srcAbs)) {
      errors.push(`Missing source file during sync: ${asset.relativePath}`);
      continue;
    }

    if (existsSync(dstAbs)) {
      const dstStat = lstatSync(dstAbs);
      if (dstStat.isSymbolicLink() || !dstStat.isFile()) {
        errors.push(`Unsafe destination file (symlink or directory): ${dstAbs}`);
        continue;
      }
      if (dstStat.size === asset.sizeBytes) {
        const existingSha = sha256Buffer(readFileSync(dstAbs));
        if (existingSha === asset.sha256) {
          summary.skippedUnchanged += 1;
          continue;
        }
      }
      summary.updated += 1;
    } else {
      summary.copied += 1;
    }

    if (apply) {
      mkdirSync(path.dirname(dstAbs), { recursive: true });
      const tmpPath = `${dstAbs}.tmp-${process.pid}`;
      copyFileSync(srcAbs, tmpPath);
      renameSync(tmpPath, dstAbs);
    }
  }

  return summary;
}

/**
 * Verifies inside the DB-import environment (e.g. Docker container mount) that all
 * manifest files are present and size-matched under `<targetRoot>/<storageRootKey>`,
 * and that no excluded game HTML leaked into storage.
 */
export function verifyTargetStorageFiles(
  manifest: ScannedPackageManifest,
  targetRoot: string,
  excludeSlugs: string[],
): { checked: boolean; verifiedFiles: number; errors: string[] } {
  const pkgDir = path.join(targetRoot, manifest.package.storageRootKey);
  const errors: string[] = [];
  if (!existsSync(pkgDir)) {
    errors.push(`Private storage package directory does not exist: ${pkgDir}`);
    return { checked: true, verifiedFiles: 0, errors };
  }

  const dirStat = lstatSync(pkgDir);
  if (dirStat.isSymbolicLink() || !dirStat.isDirectory()) {
    errors.push(`Private storage package path is not a safe directory: ${pkgDir}`);
    return { checked: true, verifiedFiles: 0, errors };
  }

  for (const slug of excludeSlugs) {
    const forbiddenHtml = path.join(pkgDir, 'site', 'games', `${slug}.html`);
    if (existsSync(forbiddenHtml)) {
      errors.push(`Excluded game file is present in private storage: ${forbiddenHtml}`);
    }
  }

  let verified = 0;
  for (const asset of manifest.assets) {
    const abs = path.join(pkgDir, asset.relativePath);
    if (!existsSync(abs)) {
      errors.push(`Missing private storage asset: ${asset.relativePath}`);
      continue;
    }
    const st = lstatSync(abs);
    if (st.isSymbolicLink() || !st.isFile()) {
      errors.push(`Private storage asset is a symlink or non-file: ${asset.relativePath}`);
      continue;
    }
    if (st.size !== asset.sizeBytes) {
      errors.push(
        `Private storage size mismatch for ${asset.relativePath}: expected ${asset.sizeBytes}, found ${st.size}`,
      );
      continue;
    }
    verified += 1;
  }

  return { checked: true, verifiedFiles: verified, errors };
}

/**
 * Applies (or computes in dry-run) an idempotent relational sync into PostgreSQL
 * using `LanguageGamePackage`, `LanguageGameCategory`, `LanguageGame`,
 * `LanguageGameCategoryLink`, and `LanguageGameAsset`.
 */
export async function syncDatabaseWithManifest(
  prisma: PrismaClient,
  manifest: ScannedPackageManifest,
  options: {
    apply: boolean;
    publishVerified: boolean;
    excludeSlugs: string[];
    /** Restrict publication to these slugs (others keep their current status, DRAFT for new rows). */
    publishSlugs?: string[];
  },
): Promise<DbSyncSummary> {
  const summary: DbSyncSummary = {
    mode: options.apply ? 'apply' : 'dry-run',
    published: options.publishVerified,
    packages: blankCounts(),
    categories: blankCounts(),
    games: blankCounts(),
    categoryLinks: blankCounts(),
    assets: blankCounts(),
  };

  const excludedSet = new Set(options.excludeSlugs);
  for (const g of manifest.games) {
    if (excludedSet.has(g.slug)) {
      throw new Error(`Refusing to import excluded game slug: ${g.slug}`);
    }
  }
  const publishSet =
    options.publishSlugs && options.publishSlugs.length > 0 ? new Set(options.publishSlugs) : null;
  if (publishSet) {
    const known = new Set(manifest.games.map((g) => g.slug));
    const unknown = [...publishSet].filter((slug) => !known.has(slug));
    if (unknown.length > 0) {
      throw new Error(`--publish-slugs contains slug(s) not present in the manifest: ${unknown.join(', ')}`);
    }
  }

  const runDbWork = async (tx: Prisma.TransactionClient): Promise<void> => {
    const now = new Date();

    // Verify no excluded game slipped into active DB state previously.
    if (options.excludeSlugs.length > 0) {
      const forbiddenExisting = await tx.languageGame.findMany({
        where: { slug: { in: options.excludeSlugs }, status: { not: 'ARCHIVED' } },
        select: { slug: true, status: true },
      });
      if (forbiddenExisting.length > 0) {
        throw new Error(
          `Database contains excluded active game(s): ${forbiddenExisting.map((g) => `${g.slug}(${g.status})`).join(', ')}`,
        );
      }
    }

    // 1. Package
    const existingPkg = await tx.languageGamePackage.findUnique({
      where: { key: manifest.package.key },
    });
    const desiredPkgStatus: LanguageGameStatus = options.publishVerified
      ? 'PUBLISHED'
      : (existingPkg?.status ?? 'DRAFT');

    const pkgNeedsUpdate =
      existingPkg !== null &&
      (existingPkg.title !== manifest.package.title ||
        existingPkg.languageCode !== manifest.package.languageCode ||
        existingPkg.storageRootKey !== manifest.package.storageRootKey ||
        existingPkg.assetCount !== manifest.package.assetCount ||
        existingPkg.sizeBytes !== BigInt(manifest.package.sizeBytes) ||
        existingPkg.checksum !== manifest.package.checksum ||
        existingPkg.status !== desiredPkgStatus ||
        stableJsonString(existingPkg.metadata) !== stableJsonString(manifest.package.metadata));

    let packageId = existingPkg?.id ?? 'dry-run-package-id';
    if (!existingPkg) {
      summary.packages.inserted += 1;
      if (options.apply) {
        const created = await tx.languageGamePackage.create({
          data: {
            key: manifest.package.key,
            title: manifest.package.title,
            languageCode: manifest.package.languageCode,
            storageRootKey: manifest.package.storageRootKey,
            assetCount: manifest.package.assetCount,
            sizeBytes: BigInt(manifest.package.sizeBytes),
            checksum: manifest.package.checksum,
            status: desiredPkgStatus,
            metadata: toJsonInput(manifest.package.metadata),
            importedAt: now,
          },
          select: { id: true },
        });
        packageId = created.id;
      }
    } else if (pkgNeedsUpdate) {
      summary.packages.updated += 1;
      if (options.apply) {
        await tx.languageGamePackage.update({
          where: { id: existingPkg.id },
          data: {
            title: manifest.package.title,
            languageCode: manifest.package.languageCode,
            storageRootKey: manifest.package.storageRootKey,
            assetCount: manifest.package.assetCount,
            sizeBytes: BigInt(manifest.package.sizeBytes),
            checksum: manifest.package.checksum,
            status: desiredPkgStatus,
            metadata: toJsonInput(manifest.package.metadata),
            importedAt: now,
          },
        });
      }
    } else {
      summary.packages.skipped += 1;
    }

    // 2. Categories
    const categoryIdByKey = new Map<string, string>();
    const existingCats = await tx.languageGameCategory.findMany({
      where: { key: { in: manifest.categories.map((c) => c.key) } },
    });
    const catMap = new Map(existingCats.map((c) => [c.key, c]));

    for (const cat of manifest.categories) {
      const existing = catMap.get(cat.key);
      if (!existing) {
        summary.categories.inserted += 1;
        if (options.apply) {
          const created = await tx.languageGameCategory.create({
            data: {
              key: cat.key,
              name: cat.name,
              description: cat.description,
              sortOrder: cat.sortOrder,
            },
            select: { id: true },
          });
          categoryIdByKey.set(cat.key, created.id);
        } else {
          categoryIdByKey.set(cat.key, `dry-cat-${cat.key}`);
        }
      } else {
        // Category keys are global. Never rewrite a category that games of another package use
        // (e.g. a Chinese manifest must not touch German 'nouns'/'verbs' rows).
        const foreignLinks = await tx.languageGameCategoryLink.count({
          where: { categoryId: existing.id, game: { packageId: { not: packageId } } },
        });
        if (foreignLinks > 0) {
          throw new Error(
            `Category key "${cat.key}" is already used by ${foreignLinks} game(s) of another package; use a package-specific category key`,
          );
        }
        categoryIdByKey.set(cat.key, existing.id);
        const changed =
          existing.name !== cat.name ||
          (existing.description ?? null) !== cat.description ||
          existing.sortOrder !== cat.sortOrder;
        if (changed) {
          summary.categories.updated += 1;
          if (options.apply) {
            await tx.languageGameCategory.update({
              where: { id: existing.id },
              data: {
                name: cat.name,
                description: cat.description,
                sortOrder: cat.sortOrder,
              },
            });
          }
        } else {
          summary.categories.skipped += 1;
        }
      }
    }

    // 3. Games
    const gameIdBySlug = new Map<string, string>();
    const existingGames = existingPkg
      ? await tx.languageGame.findMany({
          where: { slug: { in: manifest.games.map((g) => g.slug) } },
        })
      : [];
    const existingGameMap = new Map(existingGames.map((g) => [g.slug, g]));

    for (const game of manifest.games) {
      const existing = existingGameMap.get(game.slug);
      const desiredStatus: LanguageGameStatus =
        options.publishVerified && (!publishSet || publishSet.has(game.slug))
          ? 'PUBLISHED'
          : (existing?.status ?? 'DRAFT');
      const desiredPublishedAt =
        desiredStatus === 'PUBLISHED' ? (existing?.publishedAt ?? now) : (existing?.publishedAt ?? null);
      const extDeps = game.externalDependencies.length > 0 ? game.externalDependencies : null;

      if (!existing) {
        summary.games.inserted += 1;
        if (options.apply) {
          const created = await tx.languageGame.create({
            data: {
              packageId,
              slug: game.slug,
              gameType: game.gameType,
              title: game.title,
              description: game.description,
              languageCode: game.languageCode,
              cefrLevel: game.cefrLevel,
              thumbnailAssetPath: game.thumbnailAssetPath,
              entryHtmlPath: game.entryHtmlPath,
              mobileFriendly: game.mobileFriendly,
              status: desiredStatus,
              sortOrder: game.sortOrder,
              contentHash: game.contentHash,
              externalDependencies: toJsonInput(extDeps),
              metadata: toJsonInput(game.metadata),
              publishedAt: desiredPublishedAt,
            },
            select: { id: true },
          });
          gameIdBySlug.set(game.slug, created.id);
        } else {
          gameIdBySlug.set(game.slug, `dry-game-${game.slug}`);
        }
      } else {
        gameIdBySlug.set(game.slug, existing.id);
        const changed =
          existing.packageId !== packageId ||
          existing.gameType !== game.gameType ||
          existing.title !== game.title ||
          (existing.description ?? null) !== game.description ||
          existing.languageCode !== game.languageCode ||
          (existing.cefrLevel ?? null) !== game.cefrLevel ||
          (existing.thumbnailAssetPath ?? null) !== game.thumbnailAssetPath ||
          existing.entryHtmlPath !== game.entryHtmlPath ||
          existing.mobileFriendly !== game.mobileFriendly ||
          existing.status !== desiredStatus ||
          existing.sortOrder !== game.sortOrder ||
          (existing.contentHash ?? null) !== game.contentHash ||
          stableJsonString(existing.externalDependencies) !== stableJsonString(extDeps) ||
          stableJsonString(existing.metadata) !== stableJsonString(game.metadata);

        if (changed) {
          summary.games.updated += 1;
          if (options.apply) {
            await tx.languageGame.update({
              where: { id: existing.id },
              data: {
                packageId,
                gameType: game.gameType,
                title: game.title,
                description: game.description,
                languageCode: game.languageCode,
                cefrLevel: game.cefrLevel,
                thumbnailAssetPath: game.thumbnailAssetPath,
                entryHtmlPath: game.entryHtmlPath,
                mobileFriendly: game.mobileFriendly,
                status: desiredStatus,
                sortOrder: game.sortOrder,
                contentHash: game.contentHash,
                externalDependencies: toJsonInput(extDeps),
                metadata: toJsonInput(game.metadata),
                publishedAt: desiredPublishedAt,
              },
            });
          }
        } else {
          summary.games.skipped += 1;
        }
      }
    }

    // 4. Category links
    const realGameIds = [...gameIdBySlug.values()].filter((id) => !id.startsWith('dry-game-'));
    const existingLinks =
      realGameIds.length > 0
        ? await tx.languageGameCategoryLink.findMany({
            where: { gameId: { in: realGameIds } },
          })
        : [];
    const linkByKey = new Map(existingLinks.map((l) => [`${l.gameId}:${l.categoryId}`, l]));
    const desiredLinkKeys = new Set<string>();

    for (const game of manifest.games) {
      const gameId = gameIdBySlug.get(game.slug);
      if (!gameId) continue;
      game.categories.forEach((catKey, idx) => {
        const categoryId = categoryIdByKey.get(catKey);
        if (!categoryId) return;
        const linkKey = `${gameId}:${categoryId}`;
        desiredLinkKeys.add(linkKey);
        const desiredSort = idx + 1;
        const existingLink = linkByKey.get(linkKey);
        if (!existingLink) {
          summary.categoryLinks.inserted += 1;
        } else if (existingLink.sortOrder !== desiredSort) {
          summary.categoryLinks.updated += 1;
        } else {
          summary.categoryLinks.skipped += 1;
        }
      });
    }

    const staleLinkIds = existingLinks
      .filter((l) => !desiredLinkKeys.has(`${l.gameId}:${l.categoryId}`))
      .map((l) => l.id);
    summary.categoryLinks.deleted += staleLinkIds.length;

    if (options.apply) {
      if (staleLinkIds.length > 0) {
        await tx.languageGameCategoryLink.deleteMany({ where: { id: { in: staleLinkIds } } });
      }
      for (const game of manifest.games) {
        const gameId = gameIdBySlug.get(game.slug)!;
        for (const [idx, catKey] of game.categories.entries()) {
          const categoryId = categoryIdByKey.get(catKey);
          if (!categoryId) continue;
          const linkKey = `${gameId}:${categoryId}`;
          const desiredSort = idx + 1;
          const existingLink = linkByKey.get(linkKey);
          if (!existingLink) {
            await tx.languageGameCategoryLink.create({
              data: { gameId, categoryId, sortOrder: desiredSort },
            });
          } else if (existingLink.sortOrder !== desiredSort) {
            await tx.languageGameCategoryLink.update({
              where: { id: existingLink.id },
              data: { sortOrder: desiredSort },
            });
          }
        }
      }
    }

    // 5. Assets
    const existingAssets = existingPkg
      ? await tx.languageGameAsset.findMany({
          where: { packageId: existingPkg.id },
          select: {
            id: true,
            gameId: true,
            relativePath: true,
            assetKind: true,
            mimeType: true,
            sizeBytes: true,
            sha256: true,
          },
        })
      : [];
    const existingAssetByPath = new Map(existingAssets.map((a) => [a.relativePath, a]));
    const manifestPathSet = new Set(manifest.assets.map((a) => a.relativePath));

    const assetsToInsert: Array<{
      packageId: string;
      gameId: string | null;
      relativePath: string;
      assetKind: LanguageGameAssetKind;
      mimeType: string;
      sizeBytes: number;
      sha256: string;
    }> = [];
    const assetsToUpdate: Array<{
      id: string;
      gameId: string | null;
      assetKind: LanguageGameAssetKind;
      mimeType: string;
      sizeBytes: number;
      sha256: string;
    }> = [];

    for (const asset of manifest.assets) {
      const targetGameId = asset.gameSlug ? (gameIdBySlug.get(asset.gameSlug) ?? null) : null;
      const existing = existingAssetByPath.get(asset.relativePath);
      if (!existing) {
        summary.assets.inserted += 1;
        assetsToInsert.push({
          packageId,
          gameId: targetGameId,
          relativePath: asset.relativePath,
          assetKind: asset.assetKind,
          mimeType: asset.mimeType,
          sizeBytes: asset.sizeBytes,
          sha256: asset.sha256,
        });
      } else {
        const resolvedTargetGameId = targetGameId?.startsWith('dry-game-')
          ? existing.gameId
          : targetGameId;
        const changed =
          (existing.gameId ?? null) !== resolvedTargetGameId ||
          existing.assetKind !== asset.assetKind ||
          existing.mimeType !== asset.mimeType ||
          existing.sizeBytes !== asset.sizeBytes ||
          existing.sha256 !== asset.sha256;
        if (changed) {
          summary.assets.updated += 1;
          assetsToUpdate.push({
            id: existing.id,
            gameId: resolvedTargetGameId,
            assetKind: asset.assetKind,
            mimeType: asset.mimeType,
            sizeBytes: asset.sizeBytes,
            sha256: asset.sha256,
          });
        } else {
          summary.assets.skipped += 1;
        }
      }
    }

    const staleAssetIds = existingAssets
      .filter((a) => !manifestPathSet.has(a.relativePath))
      .map((a) => a.id);
    summary.assets.deleted += staleAssetIds.length;

    if (options.apply) {
      if (staleAssetIds.length > 0) {
        await tx.languageGameAsset.deleteMany({ where: { id: { in: staleAssetIds } } });
      }
      for (let i = 0; i < assetsToInsert.length; i += 500) {
        await tx.languageGameAsset.createMany({ data: assetsToInsert.slice(i, i + 500) });
      }
      for (const row of assetsToUpdate) {
        await tx.languageGameAsset.update({
          where: { id: row.id },
          data: {
            gameId: row.gameId,
            assetKind: row.assetKind,
            mimeType: row.mimeType,
            sizeBytes: row.sizeBytes,
            sha256: row.sha256,
          },
        });
      }
    }
  };

  if (options.apply) {
    await prisma.$transaction(async (tx) => runDbWork(tx), {
      timeout: 120_000,
      maxWait: 30_000,
    });
  } else {
    await prisma.$transaction(async (tx) => runDbWork(tx), {
      timeout: 60_000,
      maxWait: 15_000,
    });
  }

  return summary;
}

function writeReports(reportDir: string, report: ImportRunReport): { jsonPath: string; mdPath: string } {
  mkdirSync(reportDir, { recursive: true });
  const stamp = report.startedAt.replace(/[:.]/g, '-');
  const suffix = report.syncFilesOnly ? `${report.mode}-files` : report.mode;
  const base = path.join(reportDir, `language-games-import-${stamp}-${suffix}`);
  const jsonPath = `${base}.json`;
  const mdPath = `${base}.md`;

  writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

  const countRow = (name: string, c: EntityCounts): string =>
    `| ${name} | ${c.inserted} | ${c.updated} | ${c.skipped} | ${c.deleted} |`;

  const md = [
    `# Language Games Import Report (${report.mode})`,
    '',
    `- Started: ${report.startedAt}`,
    `- Duration: ${report.durationMs} ms`,
    `- Package: \`${report.packageKey}\` (checksum \`${report.checksum.slice(0, 16)}...\`)`,
    `- Publish verified: ${report.publishVerified ? 'yes (`PUBLISHED`)' : 'no (`DRAFT` / preserve)'}`,
    `- Discovered catalog games: **${report.discoveredGames}**`,
    `- Excluded items: **${report.excludedCount}** (${report.excludedItems.filter((e) => e.kind === 'game').map((e) => e.slug).join(', ') || 'none'})`,
    '',
    '## Private Storage Sync',
    '',
    `- Mode: \`${report.fileSync.mode}\` (\`${report.fileSync.targetPackageDir}\`)`,
    `- Copied: ${report.fileSync.copied}, Updated: ${report.fileSync.updated}, Unchanged skipped: ${report.fileSync.skippedUnchanged}, Orphans removed: ${report.fileSync.removedOrphans}`,
    `- Total runtime size: ${(report.fileSync.bytesTotal / (1024 * 1024)).toFixed(2)} MiB`,
    `- Container/Target verification: ${report.storageVerify.checked ? `${report.storageVerify.verifiedFiles} verified files, ${report.storageVerify.errors.length} error(s)` : 'not run'}`,
    '',
    '## Database Sync',
    '',
    `- Mode: \`${report.dbSync.mode}\``,
    '',
    '| Entity | Inserted | Updated | Skipped | Deleted |',
    '|---|---:|---:|---:|---:|',
    countRow('packages', report.dbSync.packages),
    countRow('categories', report.dbSync.categories),
    countRow('games', report.dbSync.games),
    countRow('categoryLinks', report.dbSync.categoryLinks),
    countRow('assets', report.dbSync.assets),
    '',
    ...(report.warnings.length ? ['## Warnings', '', ...report.warnings.map((w) => `- ${w}`), ''] : []),
    ...(report.errors.length ? ['## Errors', '', ...report.errors.map((e) => `- ${e}`), ''] : ['Errors: none.', '']),
  ].join('\n');

  writeFileSync(mdPath, md, 'utf8');
  return { jsonPath, mdPath };
}

/**
 * Executes the complete scan -> validate -> file sync -> DB import workflow
 * for the given CLI options and returns the structured report.
 */
export async function runLanguageGamesImport(
  options: ImportCliOptions,
  prismaClient?: PrismaClient,
): Promise<{ report: ImportRunReport; manifest: ScannedPackageManifest | null }> {
  const started = new Date();
  const errors: string[] = [];
  const warnings: string[] = [];

  if (options.publishVerified && !options.apply) {
    errors.push('--publish-verified requires --apply (cannot publish during dry-run)');
  }

  let manifest: ScannedPackageManifest | null = null;
  if (options.manifestStdin) {
    const raw = readFileSync(0, 'utf8');
    manifest = JSON.parse(raw) as ScannedPackageManifest;
  } else if (options.manifestPath) {
    manifest = JSON.parse(readFileSync(options.manifestPath, 'utf8')) as ScannedPackageManifest;
  } else if (options.sourceDir) {
    manifest =
      options.adapter === CHINESE_ADAPTER_ID
        ? scanChineseGamesSource({
            sourceDir: options.sourceDir,
            packageKey: options.packageKey,
            packageTitle: options.packageTitle,
            languageCode: options.languageCode,
            assetOverlayDir: options.assetOverlayDir,
          })
        : scanLanguageGamesSource({
            sourceDir: options.sourceDir,
            packageKey: options.packageKey,
            packageTitle: options.packageTitle,
            languageCode: options.languageCode,
            excludeSlugs: options.excludeSlugs,
          });
  } else {
    errors.push('Specify --source <dir>, --manifest <file>, or --manifest-stdin');
  }

  if (manifest) {
    warnings.push(...manifest.warnings);
    errors.push(...manifest.errors);
    if (
      options.publishVerified &&
      manifest.package.metadata.rightsVerification === 'UNVERIFIED' &&
      !options.rightsConfirmed
    ) {
      errors.push(
        'Package metadata.rightsVerification is UNVERIFIED: publication requires the owner to confirm usage/adaptation rights (pass --rights-confirmed)',
      );
    }
  }

  let fileSync: FileSyncSummary = {
    mode: 'skipped',
    targetPackageDir: path.join(options.targetRoot, manifest?.package.storageRootKey ?? options.packageKey),
    copied: 0,
    updated: 0,
    skippedUnchanged: 0,
    removedOrphans: 0,
    bytesTotal: manifest?.package.sizeBytes ?? 0,
  };

  if (manifest && options.sourceDir && !options.manifestPath && !options.manifestStdin) {
    fileSync = syncPackageFiles(
      manifest,
      options.sourceDir,
      options.targetRoot,
      options.apply && errors.length === 0,
      errors,
      options.assetOverlayDir,
    );
  }

  if (manifest && options.manifestOutPath && options.apply && errors.length === 0) {
    mkdirSync(path.dirname(options.manifestOutPath), { recursive: true });
    writeFileSync(options.manifestOutPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }

  let storageVerify = { checked: false, verifiedFiles: 0, errors: [] as string[] };
  if (manifest && !options.syncFilesOnly && !options.skipStorageVerify) {
    const shouldVerifyDisk =
      options.manifestPath !== undefined ||
      options.manifestStdin ||
      options.apply;
    if (shouldVerifyDisk) {
      storageVerify = verifyTargetStorageFiles(manifest, options.targetRoot, options.excludeSlugs);
      errors.push(...storageVerify.errors);
    }
  }

  let dbSync: DbSyncSummary = {
    mode: 'skipped',
    published: false,
    packages: blankCounts(),
    categories: blankCounts(),
    games: blankCounts(),
    categoryLinks: blankCounts(),
    assets: blankCounts(),
  };

  if (manifest && !options.syncFilesOnly && errors.length === 0) {
    const ownsClient = !prismaClient;
    const prisma = prismaClient ?? new PrismaClient();
    try {
      dbSync = await syncDatabaseWithManifest(prisma, manifest, {
        apply: options.apply,
        publishVerified: options.apply && options.publishVerified,
        excludeSlugs: options.excludeSlugs,
        publishSlugs: options.publishSlugs,
      });
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    } finally {
      if (ownsClient) {
        await prisma.$disconnect().catch(() => undefined);
      }
    }
  }

  const finished = new Date();
  const report: ImportRunReport = {
    schemaVersion: 1,
    mode: options.apply ? 'apply' : 'dry-run',
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    durationMs: finished.getTime() - started.getTime(),
    packageKey: manifest?.package.key ?? options.packageKey,
    checksum: manifest?.package.checksum ?? '',
    publishVerified: options.publishVerified,
    syncFilesOnly: options.syncFilesOnly,
    discoveredGames: manifest?.games.length ?? 0,
    excludedCount: manifest?.excluded.length ?? 0,
    excludedItems: manifest?.excluded ?? [],
    dataStats: manifest?.dataStats ?? {},
    fileSync,
    storageVerify,
    dbSync,
    warnings: [...new Set(warnings)],
    errors: [...new Set(errors)],
  };

  return { report, manifest };
}

async function main(): Promise<void> {
  const options = parseCliArgs(process.argv.slice(2));
  const { report } = await runLanguageGamesImport(options);
  const { jsonPath, mdPath } = writeReports(options.reportDir, report);

  console.log(readFileSync(mdPath, 'utf8'));
  console.log(`JSON report: ${jsonPath}`);
  console.log(`Markdown report: ${mdPath}`);
  if (options.manifestOutPath && options.apply && report.errors.length === 0) {
    console.log(`Manifest written: ${options.manifestOutPath}`);
  }

  if (report.errors.length > 0) {
    process.exitCode = 1;
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]).replace(/\\/g, '/') : '';
if (!process.env.VITEST && invokedPath.endsWith('prisma/language-games/import.ts')) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
