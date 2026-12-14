/**
 * Chinese static-HTML Language Games package adapter.
 *
 * Builds a `ScannedPackageManifest` (the same manifest the German importer consumes) from the
 * offline "CG" Chinese games package: 20 arcade games (`all-games/`), and match / which-one
 * topic games (`matchgame/`, `whichone/`) described by `data/games_data.json`.
 *
 * Everything is derived from the source package itself (navigation page cards, JSON-LD,
 * games_data.json); no game titles, counts or categories are hardcoded. Source files are only
 * read, never modified.
 */
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  classifyAsset,
  collectSafeFiles,
  sha256Buffer,
  toPosixPath,
  type DataFileCheck,
  type ExcludedItem,
  type ScannedAsset,
  type ScannedCategory,
  type ScannedGame,
  type ScannedPackageManifest,
} from './package-scanner';

export const CHINESE_ADAPTER_ID = 'chinese-static';
export const CHINESE_DEFAULT_PACKAGE_KEY = 'chinese-games-suite';
export const CHINESE_DEFAULT_PACKAGE_TITLE = 'Chinese Games Suite';

/** Host launchers shipped with the source package: never copied to server storage. */
export const CHINESE_HOST_LAUNCHERS = ['serve.py', 'start.bat', 'open_cg.vbs'];

/** Source navigation pages. LabPortal replaces them with its own catalogue. */
const NAV_PAGES = new Set(['index.html', 'arcade-games.html', 'mandarin-topics.html']);

export type ChineseProgressAdapter = 'match-save-score' | 'whichone-save-score' | 'arcade-game-over';

export interface ChineseScanOptions {
  sourceDir: string;
  packageKey?: string;
  packageTitle?: string;
  languageCode?: string;
  storageRootKey?: string;
  /**
   * Per-arcade-game completion signal definitions confirmed by runtime inspection
   * (slug -> signal). Games without an entry are imported with `progress.supported=false`.
   */
  arcadeSignals?: Record<string, ChineseArcadeSignal>;
  /**
   * Optional directory of DERIVED replacement files, keyed by the same relative path as the source
   * package (for example a rebuilt copy of a zero-byte source audio file). The source package is never
   * modified: a file that exists both here and in the source is scanned, hashed and synced from this
   * directory instead, and the replacement is recorded in the manifest warnings and package metadata.
   */
  assetOverlayDir?: string;
}

export interface ChineseArcadeSignal {
  /** Element ids (modals) whose `shown.bs.modal` / visibility denotes a finished round. */
  completeModalIds: string[];
  /** Optional element ids that, when visible, mean "time up" rather than a completed round. */
  timeUpModalIds?: string[];
  /** Optional selectors of elements holding the genuine on-screen score/progress text. */
  scoreSelector?: string;
  /** Optional selector of the score element shown inside the time-up modal. */
  timeUpScoreSelector?: string;
  /** Shared-modal games: the round is complete only when this element's text equals `completeText`. */
  completeTextSelector?: string;
  completeText?: string;
  /** Selector of the game's own elapsed-time text (seconds or mm:ss). */
  durationSelector?: string;
  /** What the reported score means (recorded in submission metadata). */
  scoreKind?: string;
  /** The game's own End Game button: a round ended through it is abandoned and never reported. */
  endButtonSelector?: string;
}

/**
 * Completion signals for arcade games, derived from the markup of each game's own end-of-round modals
 * and confirmed by running the games in the sandboxed runtime (see docs/audits/chinese-games/).
 * `completeModalIds` = natural completion; `timeUpModalIds` = the game declared the round over
 * because the timer expired or the player pressed "End Game". Games not listed here are
 * imported with progress unsupported.
 */
function prefixSignal(prefix: string): ChineseArcadeSignal {
  return {
    completeModalIds: [`${prefix}-gameOverModal`],
    timeUpModalIds: [`${prefix}-timeUpModal`],
    scoreSelector: `#${prefix}-go-score`,
    timeUpScoreSelector: `#${prefix}-tu-score`,
    endButtonSelector: `#${prefix}-end-game`,
  };
}
const AG_SIGNAL: ChineseArcadeSignal = {
  completeModalIds: ['ag-done-modal'],
  scoreSelector: '#ag-done-score',
  timeUpScoreSelector: '#ag-done-score',
  completeTextSelector: '#ag-done-message',
  completeText: 'Great job!',
  durationSelector: '#ag-done-time',
  endButtonSelector: '#ag-end',
};
const PLAIN_MODALS = { completeModalIds: ['gameOverModal'], timeUpModalIds: ['timeUpModal'] };
export const CHINESE_ARCADE_SIGNALS: Record<string, ChineseArcadeSignal> = {
  'zh-arcade-antonym-match': AG_SIGNAL,
  'zh-arcade-antonym-picture-opposites': AG_SIGNAL,
  'zh-arcade-antonym-puzzle': AG_SIGNAL,
  'zh-arcade-build-pinyin': prefixSignal('bp'),
  'zh-arcade-feed-panda': prefixSignal('fp'),
  'zh-arcade-pinyin-race': prefixSignal('pr'),
  'zh-arcade-sort-sounds': prefixSignal('ss'),
  'zh-arcade-sound-battle': prefixSignal('sb'),
  'zh-arcade-sound-detective': { ...prefixSignal('sd'), endButtonSelector: '#end-game' },
  'zh-arcade-tone-target': prefixSignal('tt'),
  'zh-arcade-yw-rule': prefixSignal('yw'),
  // Verified at runtime through the game's own time-up modal (natural 60 s timer expiry).
  'zh-arcade-hanzi-game': { ...PLAIN_MODALS, scoreSelector: '#score', timeUpScoreSelector: '#score' },
  // Drag and Match: native result = on-screen accuracy % (matches / attempts); the game has no points.
  'zh-arcade-drag-and-match': { ...PLAIN_MODALS, scoreSelector: '#accuracy-score', timeUpScoreSelector: '#accuracy-score', scoreKind: 'accuracy-percent' },
  // Whack-a-Mole: one shared "game-over" modal; win text vs time-up text decides completed vs timeUp.
  'zh-arcade-whack-a-mole-game': {
    completeModalIds: ['game-over'],
    scoreSelector: '#final-score',
    timeUpScoreSelector: '#final-score',
    completeTextSelector: '#game-result-message',
    completeText: '恭喜你赢了! / Congratulations you won!',
    endButtonSelector: '#end-game',
  },
  // Balloon Match: natural completion = every word matched -> gameOverModal. "End Game" (user stop) opens no modal.
  'zh-arcade-balloon-match-game': { completeModalIds: ['gameOverModal'], scoreSelector: '#score', durationSelector: '#timer' },
  // Bingo: a completed line -> successModal; running out of pictures -> gameOverModal (ended without bingo).
  'zh-arcade-bingo-game': { completeModalIds: ['successModal'], timeUpModalIds: ['gameOverModal'], scoreSelector: '#bingo-score', timeUpScoreSelector: '#bingo-score', durationSelector: '#bingo-timer' },
  // Memory Card has no native score: completion (all pairs matched) + the game's own elapsed time only.
  'zh-arcade-memory-card': { completeModalIds: ['gameOverModal'], timeUpModalIds: ['timeUpModal'], durationSelector: '#timer' },
  // Sentence Unscrambler: the game's score is never shown; its on-screen accuracy % is the native displayed result.
  'zh-arcade-sentence-unscrambler': { completeModalIds: ['gameOverModal'], scoreSelector: '#accuracy-score', durationSelector: '#time', scoreKind: 'accuracy-percent', endButtonSelector: '#end-game' },
  // Word Swipe: all triplets matched -> successModal; failure -> gameOverModal. HUD score reuses #bingo-score.
  'zh-arcade-word-swipe-game': { completeModalIds: ['successModal'], timeUpModalIds: ['gameOverModal'], scoreSelector: '#bingo-score', timeUpScoreSelector: '#bingo-score', durationSelector: '#bingo-timer' },
  // NOT listed on purpose: handwriting-game (needs a server-side recognition endpoint that is not part of the
  // package, so it cannot be played offline) - it stays progress-unsupported and is not publishable.
};

interface TopicRow {
  game_master_id?: string;
  game_url?: string;
  game_title?: string;
  game_thumbnail?: string | null;
  game_type?: string;
  game_category?: string;
  game_description?: string;
  game_list_id?: string;
  is_active?: string;
}

const CATEGORY_DEFS: Array<{ key: string; name: string; description: string }> = [
  { key: 'zh-arcade', name: 'Arcade Games', description: 'Stand-alone Mandarin practice games for pinyin, hanzi and vocabulary.' },
  { key: 'zh-match', name: 'Match Games', description: 'Match Mandarin words with their pictures.' },
  { key: 'zh-which-one', name: 'Which One', description: 'Pick the right answer for each Mandarin word.' },
  { key: 'zh-pinyin-sounds', name: 'Pinyin & Sounds', description: 'Pinyin, tones and Mandarin pronunciation.' },
  { key: 'zh-hanzi', name: 'Hanzi & Characters', description: 'Recognise and write Chinese characters.' },
  { key: 'zh-vocabulary', name: 'Vocabulary', description: 'Mandarin words, antonyms and sentences.' },
];

const SKILL_RULES: Array<{ key: string; test: RegExp }> = [
  { key: 'zh-pinyin-sounds', test: /pinyin|pronunciation|phon|sound|tone/i },
  { key: 'zh-hanzi', test: /character|hanzi|stroke|writing/i },
  { key: 'zh-vocabulary', test: /vocabulary|antonym|word|sentence|grammar/i },
];

/** Query strings come from source data and are re-validated before ever reaching a launch URL. */
const SAFE_QUERY_RE = /^[A-Za-z0-9_.~%+()=&-]{0,300}$/;

function decodeEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function stripTags(input: string): string {
  return decodeEntities(input.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function kebab(input: string): string {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .toLowerCase();
}

interface ArcadeCard {
  slug: string;
  title: string;
  description: string;
  thumbnailPath: string | null;
}

function parseArcadeNavigation(html: string): ArcadeCard[] {
  const cards: ArcadeCard[] = [];
  const re =
    /<img\s+src="([^"]+)"\s+class="card-img-top"[^>]*>[\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>\s*<p class="card-text">([\s\S]*?)<\/p>[\s\S]*?href="\.\/all-games\/([^"/]+)\.html"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    cards.push({
      slug: m[4]!,
      title: stripTags(m[2]!),
      description: stripTags(m[3]!),
      thumbnailPath: path.posix.normalize(m[1]!.replace(/^\.\//, '')),
    });
  }
  return cards;
}

interface ArcadeJsonLd {
  name: string | null;
  description: string | null;
  teaches: string[];
}

function parseArcadeJsonLd(html: string): ArcadeJsonLd {
  const out: ArcadeJsonLd = { name: null, description: null, teaches: [] };
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(m[1]!) as Record<string, unknown>;
      const type = parsed['@type'];
      const types = Array.isArray(type) ? type : [type];
      if (types.includes('Game')) {
        out.name = typeof parsed.name === 'string' ? parsed.name : null;
        out.description = typeof parsed.description === 'string' ? parsed.description : null;
        out.teaches = Array.isArray(parsed.teaches)
          ? parsed.teaches.filter((t): t is string => typeof t === 'string')
          : [];
      }
    } catch {
      // ignore malformed JSON-LD blocks
    }
  }
  return out;
}

function htmlTitle(html: string): string | null {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return m ? stripTags(m[1]!) : null;
}

/** Local + external resource references in *loading* contexts only (not anchors/canonical/JSON-LD). */
export function extractLoadingRefs(rawHtml: string): { local: string[]; external: string[] } {
  const local = new Set<string>();
  const external = new Set<string>();
  // Inline script bodies hold JS string templates (e.g. '<img src="dir/' + name + '">'); keep the
  // <script src=...> tags but drop their bodies so those fragments are not read as markup.
  const html = rawHtml.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, '<script$1></script>');
  const add = (raw: string | undefined): void => {
    if (!raw) return;
    const url = raw.trim();
    // A trailing slash means a directory fragment of a runtime-built URL, not a file.
    if (!url || url === 'null' || /['"+{}$]/.test(url) || url.startsWith('#') || url.endsWith('/')) return;
    if (/^(data:|blob:|javascript:|mailto:|tel:|about:)/i.test(url)) return;
    if (/^(https?:)?\/\//i.test(url)) {
      external.add(url);
      return;
    }
    local.add(url);
  };
  const tagRe = /<(script|img|audio|source|video|iframe|embed|link)\b([^>]*)>/gi;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(html)) !== null) {
    const tag = m[1]!.toLowerCase();
    const attrs = m[2]!;
    if (tag === 'link') {
      const rel = /\brel\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1]?.toLowerCase() ?? '';
      if (!/(stylesheet|preload|modulepreload|icon|prefetch)/.test(rel)) continue;
      add(/\bhref\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1]);
    } else {
      add(/\bsrc\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1]);
    }
  }
  // Only complete url("..."), url('...') and url(bare) tokens; JS string concatenations such as
  // url('dir/' + name + '') must not be mistaken for CSS references.
  const cssUrl = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]+))\s*\)/gi;
  while ((m = cssUrl.exec(html)) !== null) add(m[1] ?? m[2] ?? m[3]);
  return { local: [...local], external: [...external] };
}

function resolveLocal(fromRel: string, raw: string): string | null {
  let u = raw.split('#')[0]!.split('?')[0]!;
  if (!u) return null;
  try {
    u = decodeURIComponent(u);
  } catch {
    // keep raw
  }
  if (u.startsWith('/')) return u.replace(/^\/+/, '');
  const base = path.posix.dirname(fromRel);
  return path.posix.normalize(base === '.' ? u : `${base}/${u}`);
}

function sortedUnique(values: string[]): string[] {
  return [...new Set(values)].sort();
}

export function scanChineseGamesSource(options: ChineseScanOptions): ScannedPackageManifest {
  const sourceDir = path.resolve(options.sourceDir);
  const packageKey = options.packageKey ?? CHINESE_DEFAULT_PACKAGE_KEY;
  const packageTitle = options.packageTitle ?? CHINESE_DEFAULT_PACKAGE_TITLE;
  const languageCode = options.languageCode ?? 'zh';
  const storageRootKey = options.storageRootKey ?? packageKey;
  const arcadeSignals = options.arcadeSignals ?? CHINESE_ARCADE_SIGNALS;

  const warnings: string[] = [];
  const { files: collected, excluded, errors } = collectSafeFiles(sourceDir, new Set(CHINESE_HOST_LAUNCHERS));

  // Exclude navigation pages (replaced by LabPortal catalogue) and third-party tracker script.
  const rawFiles = collected.filter((f) => {
    if (NAV_PAGES.has(f.relativePath)) {
      excluded.push({
        kind: 'system',
        relativePath: f.relativePath,
        reason: 'Source navigation page; replaced by the LabPortal catalogue (contains external links)',
      });
      return false;
    }
    if (f.relativePath.startsWith('other/')) {
      excluded.push({
        kind: 'system',
        relativePath: f.relativePath,
        reason: 'Third-party advertising/tracker script; not referenced by any game and not needed offline',
      });
      return false;
    }
    return true;
  });
  const fileSet = new Set(rawFiles.map((f) => f.relativePath));
  const absByRel = new Map(rawFiles.map((f) => [f.relativePath, f.absPath]));

  // ---- Derived-asset overlay (never touches the source package) -------------------------
  const overlayApplied: Array<{ relativePath: string; sha256: string; sizeBytes: number; replacedSizeBytes: number }> = [];
  if (options.assetOverlayDir) {
    const overlayDir = path.resolve(options.assetOverlayDir);
    for (const f of rawFiles) {
      const candidate = path.join(overlayDir, ...f.relativePath.split('/'));
      if (!existsSync(candidate)) continue;
      const st = lstatSync(candidate);
      if (st.isSymbolicLink() || !st.isFile()) {
        errors.push(`Overlay entry is not a regular file: ${f.relativePath}`);
        continue;
      }
      const replacedSizeBytes = f.sizeBytes;
      f.absPath = candidate;
      f.sizeBytes = st.size;
      absByRel.set(f.relativePath, candidate);
      overlayApplied.push({
        relativePath: f.relativePath,
        sha256: sha256Buffer(readFileSync(candidate)),
        sizeBytes: st.size,
        replacedSizeBytes,
      });
      warnings.push(`asset-overlay: ${f.relativePath} uses a derived replacement (${st.size} bytes; source was ${replacedSizeBytes} bytes)`);
    }
  }

  if (rawFiles.length === 0) {
    errors.push(`No source files found under ${sourceDir}`);
  }

  const readText = (rel: string): string => readFileSync(absByRel.get(rel) ?? path.join(sourceDir, rel), 'utf8');

  // ---- Navigation sources -------------------------------------------------------------
  const arcadeNavPath = path.join(sourceDir, 'arcade-games.html');
  const topicsDataPath = path.join(sourceDir, 'data', 'games_data.json');
  const arcadeCards = existsSync(arcadeNavPath) ? parseArcadeNavigation(readFileSync(arcadeNavPath, 'utf8')) : [];
  if (arcadeCards.length === 0) errors.push('arcade-games.html: no arcade game cards found');

  let topicRows: TopicRow[] = [];
  const dataStats: Record<string, DataFileCheck> = {};
  let decks: Record<string, unknown[]> = {};
  if (!existsSync(topicsDataPath)) {
    errors.push('data/games_data.json is missing');
  } else {
    try {
      const parsed = JSON.parse(readFileSync(topicsDataPath, 'utf8')) as {
        catalogByListId?: Record<string, TopicRow[]>;
        decks?: Record<string, unknown[]>;
      };
      topicRows = Object.values(parsed.catalogByListId ?? {}).flat();
      decks = parsed.decks ?? {};
      dataStats.games_data = {
        file: 'data/games_data.json',
        valid: true,
        rowCount: topicRows.length,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      dataStats.games_data = { file: 'data/games_data.json', valid: false, error: msg };
      errors.push(`Corrupted JSON data file data/games_data.json: ${msg}`);
    }
  }

  const games: ScannedGame[] = [];
  const seenSlugs = new Set<string>();
  const pushGame = (g: ScannedGame): void => {
    if (seenSlugs.has(g.slug)) {
      errors.push(`Duplicate game slug generated: ${g.slug}`);
      return;
    }
    seenSlugs.add(g.slug);
    games.push(g);
  };

  // ---- Arcade games ---------------------------------------------------------------------
  const arcadeFiles = rawFiles
    .map((f) => f.relativePath)
    .filter((p) => /^all-games\/[^/]+\.html$/.test(p))
    .sort();
  const cardBySlug = new Map(arcadeCards.map((c) => [c.slug, c]));
  for (const c of arcadeCards) {
    if (!fileSet.has(`all-games/${c.slug}.html`)) {
      errors.push(`Arcade card "${c.title}" points to missing file all-games/${c.slug}.html`);
    }
  }

  let sortOrder = 0;
  const arcadeOrder = arcadeCards.map((c) => c.slug);
  for (const file of arcadeFiles) {
    const sourceSlug = path.posix.basename(file, '.html');
    if (!cardBySlug.has(sourceSlug)) {
      excluded.push({
        kind: 'game',
        slug: `zh-arcade-${sourceSlug}`,
        relativePath: file,
        reason: 'Arcade HTML not listed on the source navigation page',
      });
      continue;
    }
  }
  for (const sourceSlug of arcadeOrder) {
    const file = `all-games/${sourceSlug}.html`;
    if (!fileSet.has(file)) continue;
    const card = cardBySlug.get(sourceSlug)!;
    const html = readText(file);
    const ld = parseArcadeJsonLd(html);
    const skillKeys = sortedUnique(
      SKILL_RULES.filter((rule) => ld.teaches.some((t) => rule.test.test(t))).map((r) => r.key),
    );
    if (skillKeys.length === 0) {
      errors.push(`Arcade game ${sourceSlug}: no skill category could be derived from JSON-LD "teaches"`);
    }
    const signal = arcadeSignals[`zh-arcade-${sourceSlug}`];
    sortOrder += 1;
    pushGame({
      slug: `zh-arcade-${sourceSlug}`,
      gameType: `arcade:${sourceSlug}`,
      title: card.title || ld.name || htmlTitle(html) || sourceSlug,
      description: card.description || ld.description || null,
      seoTitle: htmlTitle(html),
      seoDescription: ld.description,
      languageCode,
      cefrLevel: null,
      thumbnailAssetPath: card.thumbnailPath,
      entryHtmlPath: file,
      mobileFriendly: true,
      sortOrder,
      categories: ['zh-arcade', ...skillKeys],
      topics: ld.teaches,
      addedOn: null,
      contentHash: '',
      externalDependencies: [],
      metadata: {
        source: 'arcade',
        sourceSlug,
        mode: 'arcade',
        teaches: ld.teaches,
        launch: { query: null },
        progress: signal
          ? { supported: true, adapter: 'arcade-game-over' satisfies ChineseProgressAdapter, signal }
          : { supported: false, adapter: null, reason: 'No verified completion signal for this game yet' },
      },
    });
  }

  // ---- Topic games (match / which one) ------------------------------------------------------
  const seenMasterIds = new Set<string>();
  const topicRowsSorted = [...topicRows].sort(
    (a, b) => Number(a.game_list_id ?? 0) - Number(b.game_list_id ?? 0) || Number(a.game_type ?? 0) - Number(b.game_type ?? 0),
  );
  for (const row of topicRowsSorted) {
    const masterId = String(row.game_master_id ?? '');
    if (!masterId || seenMasterIds.has(masterId)) {
      errors.push(`Topic row has missing/duplicate game_master_id: ${masterId || '(empty)'}`);
      continue;
    }
    seenMasterIds.add(masterId);
    if (row.is_active !== undefined && String(row.is_active) !== '1') {
      excluded.push({
        kind: 'game',
        relativePath: String(row.game_url ?? ''),
        reason: `Source row ${masterId} is inactive`,
      });
      continue;
    }

    const url = String(row.game_url ?? '');
    const [rawPath, rawQuery = ''] = url.split('?', 2) as [string, string | undefined];
    const entry = rawPath ?? '';
    const modeDir = entry.split('/')[0];
    const mode = modeDir === 'matchgame' ? 'match' : modeDir === 'whichone' ? 'whichone' : null;
    if (!mode || !fileSet.has(entry)) {
      errors.push(`Topic row ${masterId} (${row.game_title}): entry "${entry}" is not a package file (exact case required)`);
      continue;
    }
    if (!SAFE_QUERY_RE.test(rawQuery ?? '')) {
      errors.push(`Topic row ${masterId}: launch query contains unsafe characters`);
      continue;
    }
    const params: Record<string, string> = {};
    for (const [k, v] of new URLSearchParams(rawQuery)) params[k] = v;
    const expectedType = mode === 'match' ? '1' : '2';
    if (String(row.game_type) !== expectedType) {
      warnings.push(`Topic row ${masterId}: game_type ${row.game_type} does not match directory ${modeDir}`);
    }
    const deckKey = String(row.game_list_id ?? '');
    const deck = decks[deckKey];
    if (!Array.isArray(deck) || deck.length === 0) {
      errors.push(`Topic row ${masterId} (${row.game_title}): no deck data for game_list_id ${deckKey}`);
    }

    const baseName = path.posix.basename(entry, '.html');
    const topicTitle = String(row.game_title ?? baseName).trim();
    const modeLabel = mode === 'match' ? 'Match Game' : 'Which One';
    const sourceDescription = String(row.game_description ?? '').trim();
    const fallbackDescription =
      mode === 'match'
        ? 'Match each Mandarin word with its picture.'
        : 'Choose the right answer for each Mandarin word.';
    const thumb =
      row.game_thumbnail && row.game_thumbnail !== 'null' ? `pt-content/game_thumb/${row.game_thumbnail}` : null;
    if (thumb && !fileSet.has(thumb)) {
      errors.push(`Topic row ${masterId}: thumbnail ${thumb} is missing`);
    }
    sortOrder += 1;
    pushGame({
      slug: `zh-${mode === 'match' ? 'match' : 'whichone'}-${kebab(baseName)}`,
      gameType: `${mode}:${baseName}`,
      title: `${topicTitle}: ${modeLabel}`,
      description: sourceDescription || fallbackDescription,
      seoTitle: null,
      seoDescription: null,
      languageCode,
      cefrLevel: null,
      thumbnailAssetPath: thumb && fileSet.has(thumb) ? thumb : null,
      entryHtmlPath: entry,
      mobileFriendly: true,
      sortOrder,
      categories: [mode === 'match' ? 'zh-match' : 'zh-which-one', 'zh-vocabulary'],
      topics: [topicTitle],
      addedOn: null,
      contentHash: '',
      externalDependencies: [],
      metadata: {
        source: 'topic',
        sourceId: masterId,
        sourceListId: deckKey,
        sourceCategoryId: String(row.game_category ?? ''),
        mode,
        topic: topicTitle,
        deckSize: Array.isArray(deck) ? deck.length : 0,
        descriptionSource: sourceDescription ? 'source' : 'derived-from-mode',
        launch: { query: rawQuery, params },
        progress: {
          supported: true,
          adapter: (mode === 'match' ? 'match-save-score' : 'whichone-save-score') satisfies ChineseProgressAdapter,
        },
      },
    });
  }

  // ---- Assets -----------------------------------------------------------------------------
  const includedSet = fileSet;
  const owner = new Map<string, string>();
  const thumbUsers = new Map<string, string[]>();
  for (const g of games) {
    if (g.thumbnailAssetPath) thumbUsers.set(g.thumbnailAssetPath, [...(thumbUsers.get(g.thumbnailAssetPath) ?? []), g.slug]);
  }
  for (const g of games) {
    owner.set(g.entryHtmlPath, g.slug);
    if (g.thumbnailAssetPath && thumbUsers.get(g.thumbnailAssetPath)?.length === 1) owner.set(g.thumbnailAssetPath, g.slug);
  }

  const assets: ScannedAsset[] = [];
  const shaByPath = new Map<string, string>();
  let totalBytes = 0;
  for (const file of rawFiles) {
    const sha256 = sha256Buffer(readFileSync(file.absPath));
    const { assetKind, mimeType } = classifyAsset(file.relativePath);
    totalBytes += file.sizeBytes;
    shaByPath.set(file.relativePath, sha256);
    assets.push({
      relativePath: file.relativePath,
      gameSlug: owner.get(file.relativePath) ?? null,
      assetKind,
      mimeType,
      sizeBytes: file.sizeBytes,
      sha256,
    });
  }

  // ---- Dependency validation + content hashes ------------------------------------------------
  const categoryKeys = new Set<string>();
  const emptyFiles = assets.filter((x) => x.sizeBytes === 0).map((x) => x.relativePath);
  if (emptyFiles.length > 0) {
    warnings.push(`Zero-byte asset(s) in source (silent/blank in games): ${emptyFiles.join(', ')}`);
  }
  const unknownMime = new Set<string>();
  for (const a of assets) if (a.mimeType === 'application/octet-stream') unknownMime.add(path.extname(a.relativePath));
  if (unknownMime.size > 0) {
    warnings.push(`Assets with unknown MIME mapping (not servable by runtime): ${[...unknownMime].join(', ')}`);
  }

  for (const g of games) {
    for (const c of g.categories) categoryKeys.add(c);
    const html = readText(g.entryHtmlPath);
    const refs = extractLoadingRefs(html);
    const missing: string[] = [];
    for (const raw of refs.local) {
      const target = resolveLocal(g.entryHtmlPath, raw);
      if (target && !includedSet.has(target)) missing.push(`${raw} -> ${target}`);
    }
    if (missing.length > 0) {
      errors.push(`Broken local reference(s) in ${g.entryHtmlPath}: ${sortedUnique(missing).join('; ')}`);
    }
    g.externalDependencies = sortedUnique(refs.external);
    if (g.externalDependencies.length > 0) {
      warnings.push(`${g.slug}: loads external resource(s): ${g.externalDependencies.join(', ')}`);
    }
    if (g.thumbnailAssetPath === null) {
      warnings.push(`${g.slug}: no thumbnail in source (UI fallback is used)`);
    }

    g.contentHash = sha256Buffer(
      JSON.stringify({
        slug: g.slug,
        title: g.title,
        description: g.description,
        entryHtmlPath: g.entryHtmlPath,
        entrySha: shaByPath.get(g.entryHtmlPath) ?? '',
        thumbSha: g.thumbnailAssetPath ? (shaByPath.get(g.thumbnailAssetPath) ?? '') : '',
        sortOrder: g.sortOrder,
        categories: g.categories,
        topics: g.topics,
        metadata: g.metadata,
        gamesDataSha: shaByPath.get('data/games_data.json') ?? '',
      }),
    );
  }

  if (games.length === 0) errors.push(`No valid games discovered under ${sourceDir}`);

  const categories: ScannedCategory[] = CATEGORY_DEFS.filter((c) => categoryKeys.has(c.key)).map((c, idx) => ({
    key: c.key,
    name: c.name,
    description: c.description,
    sortOrder: idx + 1,
  }));
  for (const key of categoryKeys) {
    if (!CATEGORY_DEFS.some((c) => c.key === key)) errors.push(`Unknown category key generated: ${key}`);
  }

  const packageChecksum = sha256Buffer(assets.map((a) => `${a.relativePath}:${a.sizeBytes}:${a.sha256}`).join('\n'));
  const countByMode = (mode: string): number => games.filter((g) => g.metadata.mode === mode).length;

  return {
    schemaVersion: 1,
    scannedAt: new Date().toISOString(),
    sourceDir: toPosixPath(sourceDir),
    package: {
      key: packageKey,
      title: packageTitle,
      languageCode,
      storageRootKey,
      runtimeMode: 'static-html',
      assetCount: assets.length,
      sizeBytes: totalBytes,
      checksum: packageChecksum,
      metadata: {
        runtimeMode: 'static-html',
        adapter: CHINESE_ADAPTER_ID,
        // Sandboxed frames throw on navigator.serviceWorker (PWA bootstrap in arcade pages).
        runtimeCompat: ['sandbox-service-worker-stub', 'bootstrap-late-binding'],
        attribution: {
          sources: ['PandaTree (pandatree.com)', 'Panda Learn Chinese (pandalearnchinese.com)'],
          note: 'Third-party educational content; attribution must be preserved.',
        },
        // The importer refuses to publish this package unless --rights-confirmed is passed.
        rightsVerification: 'UNVERIFIED',
        ...(overlayApplied.length > 0 ? { assetOverlays: overlayApplied } : {}),
        counts: {
          arcade: countByMode('arcade'),
          match: countByMode('match'),
          whichone: countByMode('whichone'),
          total: games.length,
        },
        excludedPaths: excluded.map((e) => e.relativePath).sort(),
        dataStats,
        scannedFileCount: assets.length,
        scannedTotalBytes: totalBytes,
      },
    },
    categories,
    games,
    assets,
    excluded: excluded as ExcludedItem[],
    dataStats,
    warnings,
    errors,
  };
}
