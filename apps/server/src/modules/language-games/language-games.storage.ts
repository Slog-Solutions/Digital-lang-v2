import { BadRequestException, ForbiddenException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { existsSync, lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  buildCompatScript,
  buildProgressAdapterScript,
  type RuntimeCompatFlag,
  type RuntimeProgressAdapterConfig,
} from './language-games.progress-adapters';

export interface SafeResolvedFile {
  absolutePath: string;
  relativePath: string;
  mimeType: string;
  sizeBytes: number;
}

export interface StorageAvailability {
  available: boolean;
  storageRoot: string | null;
  unavailableReason: string | null;
}

export interface RuntimeHttpResponse {
  kind: 'json' | 'text' | 'file';
  status: number;
  mimeType: string;
  headers?: Record<string, string>;
  body?: string;
  file?: SafeResolvedFile;
}

const PACKAGE_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;
const TABLE_NAME_RE = /^[a-z0-9_]{1,64}$/;

const BLOCKED_EXTENSIONS = new Set([
  '.py',
  '.pyc',
  '.pyo',
  '.bat',
  '.cmd',
  '.vbs',
  '.vbe',
  '.ps1',
  '.psm1',
  '.sh',
  '.bash',
  '.zsh',
  '.exe',
  '.dll',
  '.so',
  '.dylib',
  '.msi',
  '.app',
  '.env',
  '.sql',
  '.sqlite',
  '.sqlite3',
  '.db',
  '.ts',
  '.tsx',
]);

const MIME_BY_EXT: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.rsc': 'text/x-component; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const IMAGE_MIME_PREFIX = 'image/';

interface CachedTable {
  mtimeMs: number;
  rows: Record<string, unknown>[];
}

const tableCache = new Map<string, CachedTable>();

/** Clear in-memory JSON table cache (useful in tests). */
export function clearLanguageGamesTableCache(): void {
  tableCache.clear();
}

/**
 * Inspect whether LANGUAGE_GAMES_STORAGE_ROOT is configured and present on disk.
 * Never returns raw host filesystem paths in public reasons.
 */
export function inspectLanguageGamesStorage(storageRootRaw?: string | null): StorageAvailability {
  const trimmed = storageRootRaw?.trim();
  if (!trimmed) {
    return {
      available: false,
      storageRoot: null,
      unavailableReason: 'Language games storage is not configured on this server.',
    };
  }

  try {
    const resolved = path.resolve(trimmed);
    if (!existsSync(resolved) || !statSync(resolved).isDirectory()) {
      return {
        available: false,
        storageRoot: null,
        unavailableReason: 'Language games storage directory is currently unavailable.',
      };
    }
    return {
      available: true,
      storageRoot: realpathSync(resolved),
      unavailableReason: null,
    };
  } catch {
    return {
      available: false,
      storageRoot: null,
      unavailableReason: 'Language games storage directory cannot be accessed.',
    };
  }
}

/** Resolve a package's root directory safely inside storageRoot. */
export function resolvePackageRoot(storageRootRaw: string | null | undefined, storageRootKey: string): string {
  const availability = inspectLanguageGamesStorage(storageRootRaw);
  if (!availability.available || !availability.storageRoot) {
    throw new ServiceUnavailableException(availability.unavailableReason ?? 'Language games storage unavailable');
  }

  if (!PACKAGE_KEY_RE.test(storageRootKey)) {
    throw new BadRequestException('Invalid language game package storage key');
  }

  const candidate = path.resolve(availability.storageRoot, storageRootKey);
  if (!existsSync(candidate)) {
    throw new ServiceUnavailableException('Language game package files are missing from storage');
  }

  let realPkgRoot: string;
  try {
    const st = lstatSync(candidate);
    if (!st.isDirectory() && !st.isSymbolicLink()) {
      throw new ServiceUnavailableException('Language game package storage target is not a directory');
    }
    realPkgRoot = realpathSync(candidate);
    if (!statSync(realPkgRoot).isDirectory()) {
      throw new ServiceUnavailableException('Language game package storage target is not a directory');
    }
  } catch (err) {
    if (err instanceof ServiceUnavailableException) throw err;
    throw new ServiceUnavailableException('Language game package storage is inaccessible');
  }

  if (
    realPkgRoot !== availability.storageRoot &&
    !realPkgRoot.startsWith(availability.storageRoot + path.sep)
  ) {
    throw new ForbiddenException('Language game package directory escapes storage root');
  }

  return realPkgRoot;
}

/** Validate a relative POSIX asset path inside a game package. */
export function sanitizeRelativeAssetPath(rawPath: string): string | null {
  if (!rawPath || rawPath.length > 512) return null;
  if (rawPath.includes('\0') || rawPath.includes('\\') || rawPath.includes('?') || rawPath.includes('#')) {
    return null;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }

  if (decoded.includes('\0') || decoded.includes('\\')) return null;
  const trimmed = decoded.replace(/^\/+/, '');
  if (!trimmed) return null;

  const segments = trimmed.split('/');
  for (const segment of segments) {
    if (!segment || segment === '.' || segment === '..' || segment.startsWith('.')) {
      return null;
    }
    if (segment.length > 160) return null;
  }

  const ext = path.extname(segments[segments.length - 1] ?? '').toLowerCase();
  if (!ext || BLOCKED_EXTENSIONS.has(ext) || !(ext in MIME_BY_EXT)) {
    return null;
  }

  return segments.join('/');
}

/** Resolve a verified static file inside packageRoot, blocking symlink escapes. */
export function resolveSafePackageFile(packageRoot: string, rawRelativePath: string): SafeResolvedFile {
  const safeRelative = sanitizeRelativeAssetPath(rawRelativePath);
  if (!safeRelative) {
    throw new ForbiddenException('Invalid or unsupported game asset path');
  }

  const realRoot = realpathSync(packageRoot);
  const candidate = path.resolve(realRoot, safeRelative);
  if (candidate !== realRoot && !candidate.startsWith(realRoot + path.sep)) {
    throw new ForbiddenException('Path escapes game package root');
  }

  if (!existsSync(candidate)) {
    throw new NotFoundException('Game asset not found');
  }

  const realFile = realpathSync(candidate);
  if (realFile !== realRoot && !realFile.startsWith(realRoot + path.sep)) {
    throw new ForbiddenException('Symlink target escapes game package root');
  }

  const st = statSync(realFile);
  if (!st.isFile()) {
    throw new NotFoundException('Game asset not found');
  }

  const ext = path.extname(realFile).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] ?? 'application/octet-stream';

  return {
    absolutePath: realFile,
    relativePath: safeRelative,
    mimeType,
    sizeBytes: st.size,
  };
}

/** Try candidate package-relative locations and return the first safe file match. */
export function resolveFirstExistingPackageFile(
  packageRoot: string,
  candidates: string[],
): SafeResolvedFile {
  let sawForbidden = false;
  for (const rel of candidates) {
    if (!rel) continue;
    const sanitized = sanitizeRelativeAssetPath(rel);
    if (!sanitized) {
      sawForbidden = true;
      continue;
    }
    const candidate = path.resolve(packageRoot, sanitized);
    if (!existsSync(candidate)) continue;
    // Let resolveSafePackageFile run full realpath symlink verification
    return resolveSafePackageFile(packageRoot, sanitized);
  }
  if (sawForbidden) {
    throw new ForbiddenException('Invalid or unsupported game asset path');
  }
  throw new NotFoundException('Game asset not found');
}

/** Resolve a Next.js image proxy path (`/_next/image?url=...`) safely inside packageRoot. */
export function resolveProxiedImage(packageRoot: string, urlParam: string | undefined): SafeResolvedFile {
  if (!urlParam) {
    throw new BadRequestException('Missing image url parameter');
  }
  let target = urlParam.trim();
  if (/^https?:\/\//i.test(target) || target.startsWith('//')) {
    throw new ForbiddenException('External image URLs are blocked');
  }

  target = target.replace(/^\/+/, '');
  const candidates: string[] = [];
  if (target.startsWith('_bcdn/')) {
    candidates.push(`bcdn/${target.slice('_bcdn/'.length)}`);
  } else if (target.startsWith('_assets2/')) {
    candidates.push(`assets2/${target.slice('_assets2/'.length)}`);
  } else if (target.startsWith('cafe-berlin/')) {
    candidates.push(`site/${target}`);
  }
  candidates.push(target, `site/${target}`);

  const file = resolveFirstExistingPackageFile(packageRoot, candidates);
  if (!file.mimeType.startsWith(IMAGE_MIME_PREFIX)) {
    throw new ForbiddenException('Image endpoint only serves image assets');
  }
  return file;
}

/** Resolve candidate paths for a runtime static file URL inside a Next.js or standalone bundle. */
export function resolveRuntimeStaticFile(
  packageRoot: string,
  entryHtmlPath: string,
  requestRelativePath: string,
): SafeResolvedFile {
  const normalized = requestRelativePath.replace(/^\/+/, '');
  if (!normalized) {
    return resolveSafePackageFile(packageRoot, entryHtmlPath);
  }

  const candidates: string[] = [];
  if (normalized.startsWith('_next/')) {
    candidates.push(`site/${normalized}`, normalized);
  } else if (normalized.startsWith('_bcdn/')) {
    candidates.push(`bcdn/${normalized.slice('_bcdn/'.length)}`, normalized);
  } else if (normalized.startsWith('_assets2/')) {
    candidates.push(`assets2/${normalized.slice('_assets2/'.length)}`, normalized);
  } else if (normalized.startsWith('cafe-berlin/')) {
    candidates.push(`site/${normalized}`, normalized);
  } else if (normalized.startsWith('games/')) {
    candidates.push(`site/${normalized}`, normalized);
  } else {
    candidates.push(normalized, `site/${normalized}`);
    const entryDir = path.posix.dirname(entryHtmlPath);
    if (entryDir && entryDir !== '.') {
      candidates.push(`${entryDir}/${normalized}`);
    }
  }

  return resolveFirstExistingPackageFile(packageRoot, candidates);
}

const ALLOWED_REST_TABLES = new Set(['words', 'app_word_categories', 'sentences']);
const MAX_REST_QUERY_PARAMS = 25;
const MAX_REST_PARAM_LENGTH = 512;
const MAX_REST_IN_ITEMS = 200;
const MAX_REST_PATTERN_LENGTH = 100;
const MAX_REST_ORDER_TERMS = 4;
const MAX_REST_ROWS = 5000;

/** Load and mtime-cache an explicitly allowlisted JSON array dataset under `<packageRoot>/data/<table>.json`. */
function loadPackageDataTable(packageRoot: string, tableName: string): Record<string, unknown>[] {
  if (!TABLE_NAME_RE.test(tableName) || !ALLOWED_REST_TABLES.has(tableName)) {
    throw new NotFoundException('Dataset table not found');
  }

  const file = resolveSafePackageFile(packageRoot, `data/${tableName}.json`);
  const cached = tableCache.get(file.absolutePath);
  const st = statSync(file.absolutePath);
  if (cached && cached.mtimeMs === st.mtimeMs) {
    return cached.rows;
  }

  const parsed = JSON.parse(readFileSync(file.absolutePath, 'utf8'));
  const rows = Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [];
  tableCache.set(file.absolutePath, { mtimeMs: st.mtimeMs, rows });
  return rows;
}

/** Linear-time wildcard matcher for `*` and `%` (avoids dynamic RegExp ReDoS). */
function matchesWildcardPattern(text: string, rawPattern: string, caseInsensitive: boolean): boolean {
  if (rawPattern.length > MAX_REST_PATTERN_LENGTH) {
    throw new BadRequestException('Filter pattern is too long');
  }
  const source = caseInsensitive ? text.toLowerCase() : text;
  const pattern = caseInsensitive ? rawPattern.toLowerCase() : rawPattern;

  let sIdx = 0;
  let pIdx = 0;
  let starIdx = -1;
  let matchIdx = 0;

  while (sIdx < source.length) {
    const pc = pattern[pIdx];
    if (pc === '*' || pc === '%') {
      starIdx = pIdx;
      matchIdx = sIdx;
      pIdx += 1;
    } else if (pIdx < pattern.length && pc === source[sIdx]) {
      sIdx += 1;
      pIdx += 1;
    } else if (starIdx !== -1) {
      pIdx = starIdx + 1;
      matchIdx += 1;
      sIdx = matchIdx;
    } else {
      return false;
    }
  }

  while (pIdx < pattern.length && (pattern[pIdx] === '*' || pattern[pIdx] === '%')) {
    pIdx += 1;
  }
  return pIdx === pattern.length;
}

function coerceFilterScalar(raw: string): string | number | boolean | null {
  if (raw === 'null') return null;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(raw)) {
    const num = Number(raw);
    if (Number.isFinite(num)) return num;
  }
  return raw;
}

function matchesCondition(rowValue: unknown, expr: string): boolean {
  if (expr === 'is.null') return rowValue === null || rowValue === undefined;
  if (expr === 'not.is.null') return rowValue !== null && rowValue !== undefined;
  if (expr === 'is.true') return rowValue === true;
  if (expr === 'is.false') return rowValue === false;

  if (expr.startsWith('eq.')) {
    const target = coerceFilterScalar(expr.slice(3));
    return rowValue === target || String(rowValue ?? '') === expr.slice(3);
  }
  if (expr.startsWith('neq.')) {
    const target = coerceFilterScalar(expr.slice(4));
    return rowValue !== target && String(rowValue ?? '') !== expr.slice(4);
  }
  if (expr.startsWith('in.(') && expr.endsWith(')')) {
    const items = expr
      .slice(4, -1)
      .split(',')
      .map((s) => s.trim().replace(/^"|"$/g, ''))
      .filter(Boolean);
    if (items.length > MAX_REST_IN_ITEMS) {
      throw new BadRequestException('Filter list exceeds maximum item count');
    }
    const strVal = String(rowValue ?? '');
    return items.some((item) => item === strVal || coerceFilterScalar(item) === rowValue);
  }
  if (expr.startsWith('ilike.') || expr.startsWith('like.')) {
    const isCaseInsensitive = expr.startsWith('ilike.');
    const rawPattern = expr.slice(isCaseInsensitive ? 6 : 5);
    return matchesWildcardPattern(String(rowValue ?? ''), rawPattern, isCaseInsensitive);
  }
  if (expr.startsWith('gte.')) {
    const target = Number(expr.slice(4));
    return typeof rowValue === 'number' && Number.isFinite(target) && rowValue >= target;
  }
  if (expr.startsWith('gt.')) {
    const target = Number(expr.slice(3));
    return typeof rowValue === 'number' && Number.isFinite(target) && rowValue > target;
  }
  if (expr.startsWith('lte.')) {
    const target = Number(expr.slice(4));
    return typeof rowValue === 'number' && Number.isFinite(target) && rowValue <= target;
  }
  if (expr.startsWith('lt.')) {
    const target = Number(expr.slice(3));
    return typeof rowValue === 'number' && Number.isFinite(target) && rowValue < target;
  }

  return true;
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      parts.push(input.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(input.slice(start));
  return parts.map((s) => s.trim()).filter(Boolean);
}

function matchesOrClause(row: Record<string, unknown>, rawOr: string): boolean {
  const inner = rawOr.startsWith('(') && rawOr.endsWith(')') ? rawOr.slice(1, -1) : rawOr;
  const clauses = splitTopLevelCommas(inner);
  if (clauses.length === 0) return true;
  return clauses.some((clause) => {
    const dot = clause.indexOf('.');
    if (dot <= 0) return true;
    const col = clause.slice(0, dot);
    const expr = clause.slice(dot + 1);
    return matchesCondition(row[col], expr);
  });
}

function projectColumns(row: Record<string, unknown>, selectParam: string | null): Record<string, unknown> {
  if (!selectParam || selectParam.trim() === '*') return row;
  const cols = selectParam
    .split(',')
    .map((s) => s.trim().split(':')[0] ?? '')
    .map((s) => s.replace(/\(.*\)$/, '').trim())
    .filter((s) => s && s !== '*');
  if (cols.length === 0) return row;

  const picked: Record<string, unknown> = {};
  for (const col of cols) {
    if (Object.prototype.hasOwnProperty.call(row, col)) {
      picked[col] = row[col];
    }
  }
  return picked;
}

/** Query local package JSON table using PostgREST-compatible filters, ordering, and pagination. */
export function queryPackageDataTable(
  packageRoot: string,
  tableName: string,
  query: Record<string, string | string[] | undefined>,
  acceptHeader?: string,
  preferHeader?: string,
): RuntimeHttpResponse {
  const entries = Object.entries(query);
  if (entries.length > MAX_REST_QUERY_PARAMS) {
    throw new BadRequestException('Too many query parameters');
  }
  for (const [, rawVal] of entries) {
    const values = Array.isArray(rawVal) ? rawVal : typeof rawVal === 'string' ? [rawVal] : [];
    for (const val of values) {
      if (val.length > MAX_REST_PARAM_LENGTH) {
        throw new BadRequestException('Query parameter exceeds maximum length');
      }
    }
  }

  const allRows = loadPackageDataTable(packageRoot, tableName);

  const singleString = (key: string): string | null => {
    const v = query[key];
    if (Array.isArray(v)) return v[0] ?? null;
    return typeof v === 'string' ? v : null;
  };

  let filtered = allRows.filter((row) => {
    for (const [key, rawVal] of Object.entries(query)) {
      if (key === 'select' || key === 'order' || key === 'offset' || key === 'limit') continue;
      const values = Array.isArray(rawVal) ? rawVal : typeof rawVal === 'string' ? [rawVal] : [];
      for (const val of values) {
        if (key === 'or') {
          if (!matchesOrClause(row, val)) return false;
        } else if (!matchesCondition(row[key], val)) {
          return false;
        }
      }
    }
    return true;
  });

  const orderParam = singleString('order');
  if (orderParam) {
    const orderTerms = orderParam
      .split(',')
      .map((term) => term.trim())
      .filter(Boolean)
      .slice(0, MAX_REST_ORDER_TERMS)
      .map((term) => {
        const [col, dir] = term.split('.');
        return { col: col ?? '', desc: dir?.toLowerCase() === 'desc' };
      })
      .filter((t) => t.col.length > 0);

    filtered = [...filtered].sort((a, b) => {
      for (const term of orderTerms) {
        const av = a[term.col];
        const bv = b[term.col];
        if (av === bv) continue;
        if (av === null || av === undefined) return term.desc ? 1 : -1;
        if (bv === null || bv === undefined) return term.desc ? -1 : 1;
        const cmp =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv));
        if (cmp !== 0) return term.desc ? -cmp : cmp;
      }
      return 0;
    });
  }

  const totalCount = filtered.length;
  const offsetRaw = Number(singleString('offset') ?? 0);
  const limitRaw = singleString('limit') !== null ? Number(singleString('limit')) : null;
  const offset = Number.isFinite(offsetRaw) && offsetRaw > 0 ? Math.floor(offsetRaw) : 0;
  const limit =
    limitRaw !== null && Number.isFinite(limitRaw) && limitRaw >= 0
      ? Math.min(Math.floor(limitRaw), MAX_REST_ROWS)
      : Math.min(filtered.length, MAX_REST_ROWS);

  const sliced = filtered.slice(offset, offset + limit);
  const selectParam = singleString('select');
  const projected = sliced.map((row) => projectColumns(row, selectParam));

  const headers: Record<string, string> = {};
  if (preferHeader?.includes('count=exact')) {
    const end = projected.length > 0 ? offset + projected.length - 1 : offset;
    headers['Content-Range'] = `${offset}-${end}/${totalCount}`;
  }

  if (acceptHeader?.includes('application/vnd.pgrst.object+json')) {
    if (projected.length === 0) {
      return {
        kind: 'json',
        status: 406,
        mimeType: 'application/json; charset=utf-8',
        body: JSON.stringify({ code: 'PGRST116', message: 'No matching row found' }),
      };
    }
    return {
      kind: 'json',
      status: 200,
      mimeType: 'application/json; charset=utf-8',
      headers,
      body: JSON.stringify(projected[0]),
    };
  }

  return {
    kind: 'json',
    status: 200,
    mimeType: 'application/json; charset=utf-8',
    headers,
    body: JSON.stringify(projected),
  };
}

/** Build the runtime bootstrap script injected into launched game HTML. */
function buildRuntimeBridgeScript(runtimeBase: string, entryHtmlPath = ''): string {
  const safeBase = JSON.stringify(runtimeBase);
  const cleanEntry = entryHtmlPath.replace(/^\/+/, '');
  const baseHref = cleanEntry ? `${runtimeBase}/${cleanEntry}` : `${runtimeBase}/`;
  return `<base href=${JSON.stringify(baseHref)}><script>(function(){
  var BASE = ${safeBase};
  window.__GG_RUNTIME_BASE = BASE;
  window.__GG_NEXT_BASE = BASE + '/_next/';
  window.__GG_BCDN = BASE + '/_bcdn';
  window.__GG_ASSETS2 = BASE + '/_assets2';
  window.__GG_CAFE = BASE + '/cafe-berlin/';

  // Next.js App Router & third-party libraries can invoke history.pushState /
  // replaceState, navigator.locks, localStorage, sessionStorage, or document.cookie
  // during client hydration; inside sandbox="allow-scripts" (opaque 'null' origin)
  // native calls throw SecurityError and stall Supabase data queries.
  try {
    if (typeof history !== 'undefined') {
      var origPushState = typeof history.pushState === 'function' ? history.pushState.bind(history) : null;
      var origReplaceState = typeof history.replaceState === 'function' ? history.replaceState.bind(history) : null;
      if (origPushState) {
        history.pushState = function() { try { return origPushState.apply(history, arguments); } catch (_) {} };
      }
      if (origReplaceState) {
        history.replaceState = function() { try { return origReplaceState.apply(history, arguments); } catch (_) {} };
      }
    }
  } catch (_) {}

  try {
    var isOpaqueOrigin = window.origin === 'null' || (window.location && window.location.origin === 'null');
    var fallbackLocks = {
      request: function(name, optsOrFn, maybeFn) {
        var cb = typeof optsOrFn === 'function' ? optsOrFn : maybeFn;
        return Promise.resolve().then(function() {
          return typeof cb === 'function' ? cb({ name: String(name || ''), mode: 'exclusive' }) : undefined;
        });
      },
      query: function() { return Promise.resolve({ held: [], pending: [] }); }
    };
    if (isOpaqueOrigin && typeof LockManager !== 'undefined' && LockManager.prototype) {
      try { LockManager.prototype.request = fallbackLocks.request; } catch (_) {}
    }
    if (typeof navigator !== 'undefined' && (isOpaqueOrigin || !navigator.locks)) {
      try { Object.defineProperty(navigator, 'locks', { value: fallbackLocks, configurable: true }); } catch (_) {}
    }
  } catch (_) {}

  function createMemoryStorage() {
    var store = Object.create(null);
    return {
      get length() { return Object.keys(store).length; },
      key: function(i) { var ks = Object.keys(store); return (i >= 0 && i < ks.length) ? ks[i] : null; },
      getItem: function(k) { var key = String(k); return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
      setItem: function(k, v) { store[String(k)] = String(v); },
      removeItem: function(k) { delete store[String(k)]; },
      clear: function() { store = Object.create(null); }
    };
  }
  try {
    void window.localStorage.length;
  } catch (_) {
    try { Object.defineProperty(window, 'localStorage', { value: createMemoryStorage(), configurable: true }); } catch (_) {}
  }
  try {
    void window.sessionStorage.length;
  } catch (_) {
    try { Object.defineProperty(window, 'sessionStorage', { value: createMemoryStorage(), configurable: true }); } catch (_) {}
  }
  try {
    if (typeof document !== 'undefined') void document.cookie;
  } catch (_) {
    try {
      var memoryCookies = Object.create(null);
      Object.defineProperty(document, 'cookie', {
        configurable: true,
        get: function() {
          return Object.keys(memoryCookies).map(function(k) { return k + '=' + memoryCookies[k]; }).join('; ');
        },
        set: function(raw) {
          var first = String(raw || '').split(';')[0] || '';
          var eq = first.indexOf('=');
          if (eq <= 0) return;
          var name = first.slice(0, eq).trim();
          var val = first.slice(eq + 1).trim();
          if (/max-age=0/i.test(String(raw || ''))) {
            delete memoryCookies[name];
          } else {
            memoryCookies[name] = val;
          }
        }
      });
    } catch (_) {}
  }

  function makeSubmissionId() {
    try {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
    } catch (_) {}
    return 'lg-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
  }

  function postProgress(raw) {
    try {
      var p = raw && typeof raw === 'object' ? raw : {};
      var submissionId = p.submissionId || p.p_submission_id || makeSubmissionId();
      var payload = {
        submissionId: String(submissionId).slice(0, 120),
        score: Number(p.p_score ?? p.score ?? 0) || 0,
        totalQuestions: Number(p.p_total_questions ?? p.totalQuestions ?? 0) || 0,
        correctAnswers: Number(p.p_correct_answers ?? p.correctAnswers ?? 0) || 0,
        wrongAnswers: Number(p.p_wrong_answers ?? p.wrongAnswers ?? 0) || 0,
        maxStreak: Number(p.p_max_streak ?? p.maxStreak ?? 0) || 0,
        durationSec: Number(p.p_duration_seconds ?? p.durationSec ?? 0) || 0,
        difficulty: p.p_difficulty ?? p.difficulty ?? null,
        mode: p.p_mode ?? p.mode ?? null,
        metadata: p.p_metadata ?? p.metadata ?? undefined
      };
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ source: 'lab-language-game', type: 'session-complete', payload: payload }, '*');
      }
    } catch (_) {}
  }

  window.LabLanguageGame = { reportProgress: postProgress };

  function rewriteRuntimeUrl(url) {
    if (typeof url !== 'string') return url;
    if (url.indexOf(BASE + '/') === 0 || url === BASE) return url;
    var target = url;
    var supaMatch = /^https:\\/\\/[a-z0-9-]+\\.supabase\\.co(\\/rest\\/v1\\/.*)$/i.exec(target);
    if (supaMatch) {
      target = supaMatch[1];
    } else {
      try {
        var hostPrefix = window.location.protocol + '//' + window.location.host;
        if (hostPrefix.length > 5 && target.indexOf(hostPrefix + '/') === 0) {
          target = target.slice(hostPrefix.length);
        }
      } catch (_) {}
    }
    if (target.indexOf('/rest/v1/') === 0 || target.indexOf('/_next/') === 0 || target.indexOf('/_bcdn/') === 0 || target.indexOf('/_assets2/') === 0 || target.indexOf('/cafe-berlin/') === 0 || target === '/_noop.js' || target === '/site/_noop.js') {
      return target === '/site/_noop.js' ? (BASE + '/_noop.js') : (BASE + target);
    }
    return url;
  }

  try {
    function patchUrlProp(Proto, prop) {
      if (!Proto) return;
      var desc = Object.getOwnPropertyDescriptor(Proto, prop);
      if (desc && typeof desc.set === 'function' && desc.configurable) {
        Object.defineProperty(Proto, prop, {
          configurable: true,
          enumerable: desc.enumerable,
          get: desc.get,
          set: function(val) {
            return desc.set.call(this, typeof val === 'string' ? rewriteRuntimeUrl(val) : val);
          }
        });
      }
    }
    patchUrlProp(typeof HTMLLinkElement !== 'undefined' ? HTMLLinkElement.prototype : null, 'href');
    patchUrlProp(typeof HTMLScriptElement !== 'undefined' ? HTMLScriptElement.prototype : null, 'src');
    patchUrlProp(typeof HTMLImageElement !== 'undefined' ? HTMLImageElement.prototype : null, 'src');
    if (typeof Element !== 'undefined' && Element.prototype && typeof Element.prototype.setAttribute === 'function') {
      var origSetAttr = Element.prototype.setAttribute;
      Element.prototype.setAttribute = function(name, value) {
        var lower = typeof name === 'string' ? name.toLowerCase() : '';
        if ((lower === 'src' || lower === 'href') && typeof value === 'string') {
          return origSetAttr.call(this, name, rewriteRuntimeUrl(value));
        }
        return origSetAttr.call(this, name, value);
      };
    }
  } catch (_) {}

  var origFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = function(input, init) {
      var rawUrl = typeof input === 'string'
        ? input
        : (input && typeof input.url === 'string'
          ? input.url
          : (input && typeof input.href === 'string' ? input.href : ''));
      if (rawUrl.indexOf('/rest/v1/rpc/record_anonymous_game_session') !== -1) {
        try {
          if (init && typeof init.body === 'string') {
            postProgress(JSON.parse(init.body));
          }
        } catch (_) {}
        return Promise.resolve(new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }));
      }
      if (rawUrl.indexOf('plausible.io') !== -1 || rawUrl.indexOf('analytics.ahrefs.com') !== -1 || rawUrl.indexOf('/api/broadcast') !== -1) {
        return Promise.resolve(new Response('{}', {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }));
      }
      if (rawUrl.indexOf('_rsc=') !== -1) {
        return Promise.resolve(new Response('', {
          status: 200,
          headers: { 'Content-Type': 'text/x-component' }
        }));
      }
      if (typeof input === 'string') {
        return origFetch(rewriteRuntimeUrl(input), init);
      }
      if (input && typeof input.url === 'string') {
        var nextUrl = rewriteRuntimeUrl(input.url);
        if (nextUrl !== input.url) {
          return origFetch(new Request(nextUrl, input), init);
        }
      } else if (input && typeof input.href === 'string') {
        var nextHref = rewriteRuntimeUrl(input.href);
        if (nextHref !== input.href) {
          return origFetch(nextHref, init);
        }
      }
      return origFetch(input, init);
    };
  }

  try {
    if (typeof XMLHttpRequest !== 'undefined' && XMLHttpRequest.prototype && typeof XMLHttpRequest.prototype.open === 'function') {
      var origXhrOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function(method, url) {
        var args = Array.prototype.slice.call(arguments);
        if (typeof url === 'string') {
          args[1] = rewriteRuntimeUrl(url);
        }
        return origXhrOpen.apply(this, args);
      };
    }
  } catch (_) {}

  try { window.open = function() { return null; }; } catch (_) {}
  document.addEventListener('click', function(ev) {
    var el = ev.target;
    while (el && el.tagName !== 'A') el = el.parentElement;
    if (!el) return;
    var href = el.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return;
    // Block external navigation and cross-route links inside the sandboxed viewer
    // (the parent Language Games panel handles navigation back to catalogue/home).
    if (/^(https?:)?\\/\\//i.test(href) || href.charAt(0) === '/') {
      ev.preventDefault();
      ev.stopPropagation();
    }
  }, true);
})();</script>`;
}

/**
 * Adapt game HTML so every asset, REST query, and score webhook stays strictly
 * scoped inside `/api/language-games/runtime/:token` and works 100% offline.
 */
export function adaptGameHtmlForRuntime(
  html: string,
  runtimeBase: string,
  entryHtmlPath = '',
  progressAdapter: RuntimeProgressAdapterConfig | null = null,
  compat: readonly RuntimeCompatFlag[] = [],
): string {
  // Strip any existing <base> tags so injected base wins
  let output = html.replace(/<base\b[^>]*>/gi, '');

  // Strip offline_db.js inline/script bundle when present so Next.js games query live server /rest/v1/* fast
  output = output.replace(
    /<script\b[^>]*\bsrc=["'][^"']*offline_db\.js[^"']*["'][^>]*>\s*<\/script>/gi,
    '',
  );

  // Strip the original captured IS_FILE inline shim so it cannot reset
  // window.__GG_NEXT_BASE / __GG_BCDN / __GG_ASSETS2 / __GG_CAFE back to root paths
  output = output.replace(
    /<script>\(function\(\)\{var IS_FILE=\(location\.protocol==="file:"\)[\s\S]*?\}\)\(\);<\/script>/gi,
    '',
  );

  // Rewrite both root-leading (/...) and relative (../ or ../../) asset paths in HTML
  // attributes so every chunk, stylesheet, and image stays inside runtimeBase.
  output = output
    .replace(/(src|href)=("|')(?:\.\.\/|\.\/)*\/?_next\//gi, `$1=$2${runtimeBase}/_next/`)
    .replace(/(src|href)=("|')(?:\.\.\/|\.\/)*\/?(?:_bcdn|bcdn)\//gi, `$1=$2${runtimeBase}/_bcdn/`)
    .replace(/(src|href)=("|')(?:\.\.\/|\.\/)*\/?(?:_assets2|assets2)\//gi, `$1=$2${runtimeBase}/_assets2/`)
    .replace(/(src|href)=("|')(?:\.\.\/|\.\/)*\/?cafe-berlin\//gi, `$1=$2${runtimeBase}/cafe-berlin/`)
    .replace(/(src|href)=("|')(?:\.\.\/|\.\/)*\/?_noop\.js/gi, `$1=$2${runtimeBase}/_noop.js`)
    .replace(
      /url\(\s*(['"]?)(?:\.\.\/|\.\/)*\/?(_next|_bcdn|bcdn|_assets2|assets2|cafe-berlin)\//gi,
      (_, quote: string, dir: string) => {
        const lower = dir.toLowerCase();
        const mapped = lower === 'bcdn' ? '_bcdn' : lower === 'assets2' ? '_assets2' : dir;
        return `url(${quote}${runtimeBase}/${mapped}/`;
      },
    );

  // Rewrite quoted Next.js/asset root prefixes inside any remaining inline bootstrap scripts
  output = output.replace(
    /(window\.__GG_(?:NEXT_BASE|BCDN|ASSETS2|CAFE)\s*=\s*)(["'])(\/[^"']+)\2/g,
    `$1$2${runtimeBase}$3$2`,
  );

  const bridge =
    buildRuntimeBridgeScript(runtimeBase, entryHtmlPath) +
    buildCompatScript(compat) +
    (progressAdapter ? buildProgressAdapterScript(progressAdapter) : '');
  if (/<head(\s[^>]*)?>/i.test(output)) {
    output = output.replace(/<head(\s[^>]*)?>/i, (match) => `${match}\n${bridge}`);
  } else {
    output = `${bridge}\n${output}`;
  }

  return output;
}

/** Extract safe request origin (`http://host` or `https://host`) for opaque-frame CSP fallback. */
export function resolveSafeCspSelfOrigin(
  protocol: string | undefined,
  hostHeader: string | undefined,
  forwardedProto?: string | undefined,
): string | null {
  if (!hostHeader) return null;
  const cleanHost = hostHeader.trim();
  if (!/^[A-Za-z0-9.\-:\[\]]+$/.test(cleanHost)) return null;
  const protoCandidate = forwardedProto?.split(',')[0]?.trim().toLowerCase() ?? protocol?.trim().toLowerCase();
  const cleanProto = protoCandidate === 'https' ? 'https' : 'http';
  return `${cleanProto}://${cleanHost}`;
}

/** Strict offline CSP permitting only local runtime assets and blocking internet origins. */
export function buildRuntimeCspHeader(selfOrigin: string | null): string {
  const originToken = selfOrigin ? ` ${selfOrigin}` : '';
  return [
    `default-src 'self'${originToken} data: blob:`,
    `script-src 'self'${originToken} 'unsafe-inline' 'unsafe-eval' blob:`,
    `style-src 'self'${originToken} 'unsafe-inline'`,
    `img-src 'self'${originToken} data: blob:`,
    `media-src 'self'${originToken} data: blob:`,
    `font-src 'self'${originToken} data:`,
    `connect-src 'self'${originToken} data: blob:`,
    `frame-ancestors 'self' app: http: https:`,
  ].join('; ');
}
