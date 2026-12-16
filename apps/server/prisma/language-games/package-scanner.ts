import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

export type LanguageGameStatusValue = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type LanguageGameAssetKindValue =
  | 'HTML'
  | 'JS'
  | 'CSS'
  | 'FONT'
  | 'IMAGE'
  | 'DATA'
  | 'RSC'
  | 'OTHER';

export interface ScanPackageOptions {
  sourceDir: string;
  packageKey?: string;
  packageTitle?: string;
  languageCode?: string;
  storageRootKey?: string;
  excludeSlugs?: string[];
  excludeHostLaunchers?: string[];
}

export interface ScannedCategory {
  key: string;
  name: string;
  description: string | null;
  sortOrder: number;
}

export interface ScannedGame {
  slug: string;
  gameType: string;
  title: string;
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  languageCode: string;
  cefrLevel: string | null;
  thumbnailAssetPath: string | null;
  entryHtmlPath: string;
  mobileFriendly: boolean;
  sortOrder: number;
  categories: string[];
  topics: string[];
  addedOn: string | null;
  contentHash: string;
  externalDependencies: string[];
  metadata: Record<string, unknown>;
}

export interface ScannedAsset {
  relativePath: string;
  gameSlug: string | null;
  assetKind: LanguageGameAssetKindValue;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
}

export interface ExcludedItem {
  kind: 'game' | 'launcher' | 'system' | 'symlink';
  relativePath: string;
  slug?: string;
  reason: string;
  externalDependencies?: string[];
}

export interface DataFileCheck {
  file: string;
  valid: boolean;
  rowCount?: number;
  error?: string;
}

export interface ScannedPackageManifest {
  schemaVersion: 1;
  scannedAt: string;
  sourceDir: string;
  package: {
    key: string;
    title: string;
    languageCode: string;
    storageRootKey: string;
    runtimeMode: 'nextjs-bundle' | 'static-html';
    assetCount: number;
    sizeBytes: number;
    checksum: string;
    metadata: Record<string, unknown>;
  };
  categories: ScannedCategory[];
  games: ScannedGame[];
  assets: ScannedAsset[];
  excluded: ExcludedItem[];
  dataStats: Record<string, DataFileCheck>;
  warnings: string[];
  errors: string[];
}

interface RawCatalogEntry {
  gameType?: unknown;
  title?: unknown;
  seoTitle?: unknown;
  seoDescription?: unknown;
  description?: unknown;
  imageV1?: unknown;
  imageV2?: unknown;
  link?: unknown;
  addedOn?: unknown;
  categories?: unknown;
  mobileFriendly?: unknown;
  isNew?: unknown;
  relatedBlogPostSlug?: unknown;
}

const DEFAULT_EXCLUDE_SLUGS = ['german-movie-titles'];
const DEFAULT_HOST_LAUNCHERS = ['serve.py', 'start.bat', 'open_german_games.vbs'];
const PREFERRED_CATEGORY_ORDER = ['nouns', 'verbs', 'adjectives', 'numbers'];

const MIME_BY_EXT: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.rsc': 'text/x-component; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
};

export function toPosixPath(value: string): string {
  return value.split(path.sep).join('/').replace(/\\/g, '/');
}

export function sha256Buffer(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

export function classifyAsset(relativePath: string): {
  assetKind: LanguageGameAssetKindValue;
  mimeType: string;
} {
  const ext = path.extname(relativePath).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] ?? 'application/octet-stream';
  if (ext === '.html' || ext === '.htm') return { assetKind: 'HTML', mimeType };
  if (ext === '.js' || ext === '.mjs') return { assetKind: 'JS', mimeType };
  if (ext === '.css') return { assetKind: 'CSS', mimeType };
  if (ext === '.woff2' || ext === '.woff' || ext === '.ttf' || ext === '.otf' || ext === '.eot') {
    return { assetKind: 'FONT', mimeType };
  }
  if (
    ext === '.png' ||
    ext === '.jpg' ||
    ext === '.jpeg' ||
    ext === '.webp' ||
    ext === '.gif' ||
    ext === '.svg' ||
    ext === '.ico'
  ) {
    return { assetKind: 'IMAGE', mimeType };
  }
  if (ext === '.json') return { assetKind: 'DATA', mimeType };
  if (ext === '.rsc') return { assetKind: 'RSC', mimeType };
  return { assetKind: 'OTHER', mimeType };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&uuml;/g, 'ü')
    .replace(/&Uuml;/g, 'Ü')
    .replace(/&auml;/g, 'ä')
    .replace(/&Auml;/g, 'Ä')
    .replace(/&ouml;/g, 'ö')
    .replace(/&Ouml;/g, 'Ö')
    .replace(/&szlig;/g, 'ß');
}

function extractHtmlHeadMetadata(html: string): { title: string | null; description: string | null } {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const descMatch =
    /<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i.exec(html) ??
    /<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i.exec(html);
  return {
    title: titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1].trim()) : null,
    description: descMatch?.[1] ? decodeHtmlEntities(descMatch[1].trim()) : null,
  };
}

function deriveCefrLevel(texts: Array<string | null | undefined>): string | null {
  const combined = texts.filter((t): t is string => Boolean(t)).join(' ');
  const found = new Set<string>();
  const matches = combined.match(/\b(A1|A2|B1|B2|C1|C2)\b/g);
  if (!matches || matches.length === 0) return null;
  for (const level of matches) found.add(level);
  const order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const sorted = order.filter((lvl) => found.has(lvl));
  if (sorted.length === 0) return null;
  if (sorted.length === 1) return sorted[0] ?? null;
  if (/\b(?:to|through|-)\b/i.test(combined) && sorted.length === 2) {
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    return first && last ? `${first}-${last}` : sorted.join(', ');
  }
  return sorted.join(', ');
}

function formatCategoryName(key: string): string {
  return key
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeVirtualAssetUrl(url: string, fromFileRelPath?: string): string | null {
  const cleaned = url.split('#')[0]?.split('?')[0]?.trim() ?? '';
  if (!cleaned) return null;
  if (
    cleaned.startsWith('http://') ||
    cleaned.startsWith('https://') ||
    cleaned.startsWith('//') ||
    cleaned.startsWith('data:') ||
    cleaned.startsWith('blob:')
  ) {
    return null;
  }
  if (cleaned.startsWith('/_next/')) return `site${cleaned}`;
  if (cleaned.startsWith('/_bcdn/')) return `bcdn/${cleaned.slice('/_bcdn/'.length)}`;
  if (cleaned.startsWith('/_assets2/')) return `assets2/${cleaned.slice('/_assets2/'.length)}`;
  if (cleaned.startsWith('/_cafe-berlin/')) return `site/cafe-berlin/${cleaned.slice('/_cafe-berlin/'.length)}`;
  if (cleaned.startsWith('/cafe-berlin/')) return `site${cleaned}`;
  if (cleaned.startsWith('/')) return cleaned.replace(/^\/+/, '');
  if (fromFileRelPath) {
    const baseDir = path.posix.dirname(fromFileRelPath);
    const resolved = path.posix.normalize(baseDir === '.' ? cleaned : `${baseDir}/${cleaned}`);
    return resolved;
  }
  return cleaned;
}

function extractLocalHtmlRefs(
  html: string,
  entryHtmlPath: string,
): Array<{ tag: string; rawUrl: string; candidatePaths: string[] }> {
  const refs: Array<{ tag: string; rawUrl: string; candidatePaths: string[] }> = [];
  const patterns: Array<{ tag: string; regex: RegExp }> = [
    { tag: 'script', regex: /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi },
    {
      tag: 'link',
      regex: /<link\b(?=[^>]*\brel=["'](?:stylesheet|preload|modulepreload)["'])[^>]*\bhref=["']([^"']+)["'][^>]*>/gi,
    },
    { tag: 'img', regex: /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi },
  ];

  for (const { tag, regex } of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
      const rawUrl = match[1]?.trim();
      if (!rawUrl) continue;
      const normalized = normalizeVirtualAssetUrl(rawUrl, entryHtmlPath);
      if (!normalized) continue;
      const candidates = [normalized];
      if (normalized === 'offline_db.js') {
        candidates.push('data/offline_db.js');
      } else if (!normalized.startsWith('site/') && !normalized.startsWith('data/') && !normalized.startsWith('..')) {
        candidates.push(`site/${normalized}`);
      }
      refs.push({ tag, rawUrl, candidatePaths: candidates });
    }
  }
  return refs;
}

export function collectSafeFiles(
  sourceDir: string,
  excludedLaunchers: Set<string>,
): {
  files: Array<{ absPath: string; relativePath: string; sizeBytes: number }>;
  excluded: ExcludedItem[];
  errors: string[];
} {
  const files: Array<{ absPath: string; relativePath: string; sizeBytes: number }> = [];
  const excluded: ExcludedItem[] = [];
  const errors: string[] = [];

  if (!existsSync(sourceDir)) {
    errors.push(`Source directory does not exist: ${sourceDir}`);
    return { files, excluded, errors };
  }
  const rootStat = lstatSync(sourceDir);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    errors.push(`Source path must be a real directory (not a symlink): ${sourceDir}`);
    return { files, excluded, errors };
  }

  const queue: string[] = [''];
  while (queue.length > 0) {
    const relDir = queue.shift() ?? '';
    const absDir = relDir ? path.join(sourceDir, relDir) : sourceDir;
    const entries = readdirSync(absDir).sort((a, b) => a.localeCompare(b));
    for (const name of entries) {
      const rel = relDir ? `${relDir}/${name}` : name;
      const abs = path.join(sourceDir, rel);
      const st = lstatSync(abs);
      if (st.isSymbolicLink()) {
        excluded.push({
          kind: 'symlink',
          relativePath: rel,
          reason: 'Symlink rejected during source validation',
        });
        errors.push(`Symlink rejected in source directory: ${rel}`);
        continue;
      }

      const lowerName = name.toLowerCase();
      if (
        lowerName === '.git' ||
        lowerName === 'node_modules' ||
        lowerName === '.ds_store' ||
        lowerName === 'thumbs.db' ||
        lowerName.startsWith('.env')
      ) {
        excluded.push({
          kind: 'system',
          relativePath: rel,
          reason: 'OS/VCS/secret file excluded from runtime package',
        });
        continue;
      }

      if (st.isDirectory()) {
        queue.push(rel);
        continue;
      }

      if (!st.isFile()) continue;
      if (excludedLaunchers.has(lowerName)) {
        excluded.push({
          kind: 'launcher',
          relativePath: rel,
          reason: 'Standalone desktop launcher script excluded from offline server storage',
        });
        continue;
      }

      files.push({
        absPath: abs,
        relativePath: rel,
        sizeBytes: st.size,
      });
    }
  }

  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return { files, excluded, errors };
}

function tryExtractNextJsCatalog(
  files: Array<{ absPath: string; relativePath: string }>,
): {
  catalogItems: RawCatalogEntry[];
  topicMap: Record<string, string[]>;
  externalUrlsBySlug: Map<string, string[]>;
} | null {
  const chunkFiles = files.filter((f) => /^site\/_next\/static\/chunks\/.+\.js$/.test(f.relativePath));
  if (chunkFiles.length === 0) return null;

  let catalogContent: string | null = null;
  const externalUrlsBySlug = new Map<string, string[]>();

  for (const file of chunkFiles) {
    const content = readFileSync(file.absPath, 'utf8');
    if (content.includes(',i={') && content.includes(',o=[{gameType:')) {
      catalogContent = content;
    }
    if (content.includes('image.tmdb.org')) {
      const urls = new Set<string>(externalUrlsBySlug.get('german-movie-titles') ?? []);
      const matches = content.match(/https:\/\/image\.tmdb\.org\/[^\s"'`)]+/g) ?? ['https://image.tmdb.org/t/p'];
      for (const m of matches) urls.add(m);
      externalUrlsBySlug.set('german-movie-titles', [...urls]);
    }
  }

  if (!catalogContent) return null;

  const iStart = catalogContent.indexOf(',i={') + 3;
  const oStart = catalogContent.indexOf(',o=[{gameType:');
  const sortIdx = catalogContent.indexOf('].sort(', oStart);
  if (iStart < 3 || oStart <= iStart || sortIdx <= oStart) {
    return null;
  }

  const topicExpr = catalogContent.slice(iStart, oStart);
  const catalogExpr = catalogContent.slice(oStart + 3, sortIdx + 1);
  const sandbox = {
    t: '/_bcdn/game-images',
    n: {
      SHARED_GAME_IMAGES_CDN: '/_bcdn/game-images',
      GERMAN_ASSETS_CDN: '/_assets2',
    },
  };

  const topicMap = vm.runInNewContext(`(${topicExpr})`, sandbox) as Record<string, string[]>;
  const catalogItems = vm.runInNewContext(`(${catalogExpr})`, sandbox) as RawCatalogEntry[];
  return { catalogItems, topicMap, externalUrlsBySlug };
}

function buildCategories(
  sourceDir: string,
  categoryKeys: Set<string>,
  fileSet: Set<string>,
): ScannedCategory[] {
  const orderedKeys = [
    ...PREFERRED_CATEGORY_ORDER.filter((k) => categoryKeys.has(k)),
    ...[...categoryKeys].filter((k) => !PREFERRED_CATEGORY_ORDER.includes(k)).sort(),
  ];

  return orderedKeys.map((key, idx) => {
    let description: string | null = null;
    const catHtmlRel = `site/game-categories/${key}.html`;
    if (fileSet.has(catHtmlRel)) {
      const catHtml = readFileSync(path.join(sourceDir, catHtmlRel), 'utf8');
      description = extractHtmlHeadMetadata(catHtml).description;
    }
    return {
      key,
      name: formatCategoryName(key),
      description,
      sortOrder: idx + 1,
    };
  });
}

function validateDataFiles(
  sourceDir: string,
  files: Array<{ absPath: string; relativePath: string }>,
  errors: string[],
): Record<string, DataFileCheck> {
  const stats: Record<string, DataFileCheck> = {};
  for (const file of files) {
    if (!/^data\/.+\.json$/i.test(file.relativePath)) continue;
    const key = path.basename(file.relativePath, '.json');
    try {
      const parsed: unknown = JSON.parse(readFileSync(file.absPath, 'utf8'));
      const rowCount = Array.isArray(parsed)
        ? parsed.length
        : parsed && typeof parsed === 'object'
          ? Object.keys(parsed).length
          : 1;
      stats[key] = { file: file.relativePath, valid: true, rowCount };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      stats[key] = { file: file.relativePath, valid: false, error: msg };
      errors.push(`Corrupted JSON data file ${file.relativePath}: ${msg}`);
    }
  }
  return stats;
}

/**
 * Scans a raw Language Games source folder, validates integrity and security boundaries,
 * separates unlisted/excluded games, and builds an immutable manifest with SHA-256 checksums.
 */
export function scanLanguageGamesSource(options: ScanPackageOptions): ScannedPackageManifest {
  const sourceDir = path.resolve(options.sourceDir);
  const packageKey = options.packageKey ?? 'german-games-suite';
  const packageTitle = options.packageTitle ?? 'German Games Suite';
  const languageCode = options.languageCode ?? 'de';
  const storageRootKey = options.storageRootKey ?? packageKey;
  const excludeSlugs = new Set(options.excludeSlugs ?? DEFAULT_EXCLUDE_SLUGS);
  const excludeLaunchers = new Set(
    (options.excludeHostLaunchers ?? DEFAULT_HOST_LAUNCHERS).map((s) => s.toLowerCase()),
  );

  const { files: rawFiles, excluded, errors } = collectSafeFiles(sourceDir, excludeLaunchers);
  const warnings: string[] = [];

  if (rawFiles.length === 0) {
    errors.push(`No source files found under ${sourceDir}`);
  }

  const nextCatalog = tryExtractNextJsCatalog(rawFiles);
  const runtimeMode: 'nextjs-bundle' | 'static-html' = rawFiles.some((f) =>
    f.relativePath.startsWith('site/_next/'),
  )
    ? 'nextjs-bundle'
    : 'static-html';

  const htmlGameFiles = rawFiles.filter((f) => /^site\/games\/[^/]+\.html$/.test(f.relativePath));
  const excludedAssetPaths = new Set<string>();
  const discoveredGames: ScannedGame[] = [];
  const includedSlugSet = new Set<string>();

  if (nextCatalog) {
    nextCatalog.catalogItems.forEach((raw, idx) => {
      const link = typeof raw.link === 'string' ? raw.link.trim() : '';
      const slug = link.replace(/^\/games\//, '').replace(/\/+$/, '');
      if (!slug) {
        errors.push(`Catalog item at index ${idx} is missing a valid /games/<slug> link`);
        return;
      }
      if (excludeSlugs.has(slug)) {
        errors.push(`Excluded slug "${slug}" appeared inside official catalog definition`);
        return;
      }
      includedSlugSet.add(slug);

      const v2 = typeof raw.imageV2 === 'string' ? raw.imageV2 : '';
      const v1 = typeof raw.imageV1 === 'string' ? raw.imageV1 : '';
      const thumbPath = normalizeVirtualAssetUrl(v2 || v1);
      const categories = Array.isArray(raw.categories)
        ? raw.categories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        : [];
      const gameType = typeof raw.gameType === 'string' && raw.gameType.trim() ? raw.gameType.trim() : slug;
      const topics = Array.isArray(nextCatalog.topicMap[gameType]) ? nextCatalog.topicMap[gameType]! : [];
      const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : slug;
      const description = typeof raw.description === 'string' ? raw.description.trim() : null;
      const seoTitle = typeof raw.seoTitle === 'string' ? raw.seoTitle.trim() : null;
      const seoDescription = typeof raw.seoDescription === 'string' ? raw.seoDescription.trim() : null;
      const cefrLevel = deriveCefrLevel([seoTitle, seoDescription, description]);

      discoveredGames.push({
        slug,
        gameType,
        title,
        description,
        seoTitle,
        seoDescription,
        languageCode,
        cefrLevel,
        thumbnailAssetPath: thumbPath,
        entryHtmlPath: `site/games/${slug}.html`,
        mobileFriendly: raw.mobileFriendly !== false,
        sortOrder: idx + 1,
        categories,
        topics,
        addedOn: typeof raw.addedOn === 'string' ? raw.addedOn : null,
        contentHash: '',
        externalDependencies: [],
        metadata: {
          topics,
          addedOn: typeof raw.addedOn === 'string' ? raw.addedOn : null,
          isNew: Boolean(raw.isNew),
          relatedBlogPostSlug: typeof raw.relatedBlogPostSlug === 'string' ? raw.relatedBlogPostSlug : null,
          seoTitle,
          seoDescription,
        },
      });
    });
  } else {
    // Fallback for synthetic test packages without a Next.js catalog chunk.
    const synthCatalogPath = path.join(sourceDir, 'catalog.json');
    if (existsSync(synthCatalogPath)) {
      const parsed = JSON.parse(readFileSync(synthCatalogPath, 'utf8')) as {
        games?: Array<Partial<ScannedGame>>;
      };
      for (const [idx, g] of (parsed.games ?? []).entries()) {
        const slug = String(g.slug ?? '').trim();
        if (!slug || excludeSlugs.has(slug)) continue;
        includedSlugSet.add(slug);
        discoveredGames.push({
          slug,
          gameType: g.gameType ?? slug,
          title: g.title ?? formatCategoryName(slug),
          description: g.description ?? null,
          seoTitle: g.seoTitle ?? null,
          seoDescription: g.seoDescription ?? null,
          languageCode: g.languageCode ?? languageCode,
          cefrLevel: g.cefrLevel ?? null,
          thumbnailAssetPath: g.thumbnailAssetPath ?? null,
          entryHtmlPath: g.entryHtmlPath ?? `site/games/${slug}.html`,
          mobileFriendly: g.mobileFriendly !== false,
          sortOrder: g.sortOrder ?? idx + 1,
          categories: Array.isArray(g.categories) ? g.categories : ['general'],
          topics: Array.isArray(g.topics) ? g.topics : [],
          addedOn: g.addedOn ?? null,
          contentHash: '',
          externalDependencies: Array.isArray(g.externalDependencies) ? g.externalDependencies : [],
          metadata: g.metadata ?? {},
        });
      }
    } else {
      for (const [idx, f] of htmlGameFiles.entries()) {
        const slug = path.basename(f.relativePath, '.html');
        if (excludeSlugs.has(slug)) continue;
        includedSlugSet.add(slug);
        const html = readFileSync(f.absPath, 'utf8');
        const headMeta = extractHtmlHeadMetadata(html);
        discoveredGames.push({
          slug,
          gameType: slug,
          title: headMeta.title ?? formatCategoryName(slug),
          description: headMeta.description,
          seoTitle: headMeta.title,
          seoDescription: headMeta.description,
          languageCode,
          cefrLevel: deriveCefrLevel([headMeta.title, headMeta.description]),
          thumbnailAssetPath: null,
          entryHtmlPath: f.relativePath,
          mobileFriendly: true,
          sortOrder: idx + 1,
          categories: ['general'],
          topics: [],
          addedOn: null,
          contentHash: '',
          externalDependencies: [],
          metadata: {},
        });
      }
    }
  }

  // Detect and exclude unlisted or explicitly blocked HTML games (+ matching RSC files).
  for (const htmlFile of htmlGameFiles) {
    const slug = path.basename(htmlFile.relativePath, '.html');
    if (includedSlugSet.has(slug)) continue;

    excludedAssetPaths.add(htmlFile.relativePath);
    const matchingRsc = `rsc/games/${slug}.rsc`;
    if (rawFiles.some((f) => f.relativePath === matchingRsc)) {
      excludedAssetPaths.add(matchingRsc);
    }

    const extDeps = nextCatalog?.externalUrlsBySlug.get(slug) ?? [];
    const htmlContent = readFileSync(htmlFile.absPath, 'utf8');
    const title = extractHtmlHeadMetadata(htmlContent).title ?? slug;
    excluded.push({
      kind: 'game',
      slug,
      relativePath: htmlFile.relativePath,
      reason: excludeSlugs.has(slug)
        ? `Excluded by policy (${title}); kept out of catalogue and private runtime storage`
        : `Unlisted HTML game (${title}) not present in official catalogue`,
      externalDependencies: extDeps.length > 0 ? extDeps : undefined,
    });
    warnings.push(`Excluded unlisted/blocked game: ${slug} (${htmlFile.relativePath})`);
  }

  const includedFiles = rawFiles.filter((f) => !excludedAssetPaths.has(f.relativePath));
  const includedFileSet = new Set(includedFiles.map((f) => f.relativePath));

  // Count how many games reference each thumbnail so shared assets stay package-level.
  const thumbUsageCount = new Map<string, string[]>();
  for (const game of discoveredGames) {
    if (!game.thumbnailAssetPath) continue;
    const users = thumbUsageCount.get(game.thumbnailAssetPath) ?? [];
    users.push(game.slug);
    thumbUsageCount.set(game.thumbnailAssetPath, users);
  }

  const fileOwnerSlug = new Map<string, string>();
  for (const game of discoveredGames) {
    fileOwnerSlug.set(game.entryHtmlPath, game.slug);
    const rscPath = `rsc/games/${game.slug}.rsc`;
    if (includedFileSet.has(rscPath)) fileOwnerSlug.set(rscPath, game.slug);
    if (game.thumbnailAssetPath && (thumbUsageCount.get(game.thumbnailAssetPath)?.length ?? 0) === 1) {
      fileOwnerSlug.set(game.thumbnailAssetPath, game.slug);
    }
  }

  const assets: ScannedAsset[] = [];
  const assetShaByPath = new Map<string, string>();
  let totalBytes = 0;

  for (const file of includedFiles) {
    const content = readFileSync(file.absPath);
    const sha256 = sha256Buffer(content);
    const { assetKind, mimeType } = classifyAsset(file.relativePath);
    totalBytes += file.sizeBytes;
    assetShaByPath.set(file.relativePath, sha256);
    assets.push({
      relativePath: file.relativePath,
      gameSlug: fileOwnerSlug.get(file.relativePath) ?? null,
      assetKind,
      mimeType,
      sizeBytes: file.sizeBytes,
      sha256,
    });
  }

  const dataStats = validateDataFiles(sourceDir, includedFiles, errors);
  const categoryKeys = new Set<string>();

  for (const game of discoveredGames) {
    for (const c of game.categories) categoryKeys.add(c);

    if (!includedFileSet.has(game.entryHtmlPath)) {
      errors.push(`Missing entry HTML for game "${game.slug}": ${game.entryHtmlPath}`);
    } else {
      const html = readFileSync(path.join(sourceDir, game.entryHtmlPath), 'utf8');
      for (const ref of extractLocalHtmlRefs(html, game.entryHtmlPath)) {
        const exists = ref.candidatePaths.some((candidate) => includedFileSet.has(candidate));
        if (!exists) {
          errors.push(
            `Broken local <${ref.tag}> reference in ${game.entryHtmlPath}: ${ref.rawUrl} (checked: ${ref.candidatePaths.join(', ')})`,
          );
        }
      }
    }

    if (game.thumbnailAssetPath) {
      if (!includedFileSet.has(game.thumbnailAssetPath)) {
        errors.push(`Missing thumbnail asset for game "${game.slug}": ${game.thumbnailAssetPath}`);
      }
    } else if (runtimeMode === 'nextjs-bundle') {
      errors.push(`Missing thumbnailAssetPath for Next.js catalog game "${game.slug}"`);
    }

    const entrySha = assetShaByPath.get(game.entryHtmlPath) ?? '';
    const thumbSha = game.thumbnailAssetPath ? (assetShaByPath.get(game.thumbnailAssetPath) ?? '') : '';
    game.contentHash = sha256Buffer(
      JSON.stringify({
        slug: game.slug,
        gameType: game.gameType,
        title: game.title,
        description: game.description,
        cefrLevel: game.cefrLevel,
        thumbnailAssetPath: game.thumbnailAssetPath,
        entryHtmlPath: game.entryHtmlPath,
        entrySha,
        thumbSha,
        mobileFriendly: game.mobileFriendly,
        sortOrder: game.sortOrder,
        categories: game.categories,
        topics: game.topics,
        metadata: game.metadata,
      }),
    );
  }

  if (discoveredGames.length === 0) {
    errors.push(`No valid games discovered under ${sourceDir}`);
  }

  const categories = buildCategories(sourceDir, categoryKeys, includedFileSet);
  const packageChecksum = sha256Buffer(
    assets.map((a) => `${a.relativePath}:${a.sizeBytes}:${a.sha256}`).join('\n'),
  );

  return {
    schemaVersion: 1,
    scannedAt: new Date().toISOString(),
    sourceDir: toPosixPath(sourceDir),
    package: {
      key: packageKey,
      title: packageTitle,
      languageCode,
      storageRootKey,
      runtimeMode,
      assetCount: assets.length,
      sizeBytes: totalBytes,
      checksum: packageChecksum,
      metadata: {
        runtimeMode,
        excludedSlugs: excluded.filter((e) => e.kind === 'game').map((e) => e.slug),
        dataStats,
        scannedFileCount: assets.length,
        scannedTotalBytes: totalBytes,
      },
    },
    categories,
    games: discoveredGames,
    assets,
    excluded,
    dataStats,
    warnings,
    errors,
  };
}
