import {
  FEATURED_GAME_LANGUAGES,
  SUPPORTED_GAME_LANGUAGES,
  getGameLanguageLabel,
  normalizeLanguageGameCode,
  zRecordLanguageGameProgressDto,
  type ScoreDisplayKind,
  type LanguageGameCategoryView,
  type LanguageGameListResponse,
  type LanguageGameSummaryView,
  type RecordLanguageGameProgressDto,
} from '@lab/shared';

/**
 * Verify that an incoming `postMessage` progress notification came strictly
 * from the active sandboxed game iframe (`event.source === expectedWindow`
 * and opaque `'null'` origin from `sandbox="allow-scripts"` without
 * `allow-same-origin`), and validate its payload with the shared Zod DTO.
 * Student identity and game identity are never accepted from the message; the
 * host always submits strictly to the active launched game via authenticated API.
 */
export function extractVerifiedGameProgressMessage(
  event: Pick<MessageEvent, 'origin' | 'source' | 'data'>,
  expectedWindow: Window | null | undefined,
): RecordLanguageGameProgressDto | null {
  if (!expectedWindow || event.source !== expectedWindow) {
    return null;
  }
  if (event.origin !== 'null') {
    return null;
  }

  const envelope = event.data as Record<string, unknown> | null | undefined;
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) {
    return null;
  }
  if (envelope.source !== 'lab-language-game' || envelope.type !== 'session-complete') {
    return null;
  }

  const parsed = zRecordLanguageGameProgressDto.safeParse(envelope.payload);
  return parsed.success ? parsed.data : null;
}

/** Validate that a backend launchUrl stays safely scoped to the runtime path. */
export function isSafeGameRuntimePath(launchUrl: string): boolean {
  return launchUrl.startsWith('/api/language-games/runtime/') && !launchUrl.includes('..');
}

export function formatGameLanguageLabel(code: string): string {
  return getGameLanguageLabel(code);
}

export interface LanguageGameCardSummary {
  code: string;
  name: string;
  gameCount: number;
}

const REGISTRY_ORDER = new Map(SUPPORTED_GAME_LANGUAGES.map((l, idx) => [l.code, idx]));

/**
 * Build language-selection cards dynamically from backend-published games and
 * the supported language registry. Multiple packages for the same language are
 * merged automatically by normalized `languageCode`, and unpublished games are excluded.
 */
export function buildLanguageGameCards(
  games: readonly LanguageGameSummaryView[],
): LanguageGameCardSummary[] {
  const counts = new Map<string, number>();
  const seenGameIds = new Set<string>();

  for (const game of games) {
    if (game.status !== 'PUBLISHED') continue;
    if (seenGameIds.has(game.id)) continue;
    seenGameIds.add(game.id);
    const code = normalizeLanguageGameCode(game.languageCode);
    if (!code) continue;
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  const codes = new Set<string>(FEATURED_GAME_LANGUAGES.map((l) => l.code));
  for (const code of counts.keys()) {
    codes.add(code);
  }

  const cards: LanguageGameCardSummary[] = [];
  for (const code of codes) {
    cards.push({
      code,
      name: getGameLanguageLabel(code),
      gameCount: counts.get(code) ?? 0,
    });
  }

  cards.sort((a, b) => {
    const aHas = a.gameCount > 0 ? 0 : 1;
    const bHas = b.gameCount > 0 ? 0 : 1;
    if (aHas !== bHas) return aHas - bHas;

    const aOrder = REGISTRY_ORDER.get(a.code) ?? Number.MAX_SAFE_INTEGER;
    const bOrder = REGISTRY_ORDER.get(b.code) ?? Number.MAX_SAFE_INTEGER;
    if (aOrder !== bOrder) return aOrder - bOrder;

    return a.name.localeCompare(b.name);
  });

  return cards;
}

/**
 * Scope a full LanguageGameListResponse strictly to one normalized language,
 * recalculating category chips and counts using only that language's published games.
 */
export function scopeCatalogueToLanguage(
  data: LanguageGameListResponse,
  languageCode: string,
): LanguageGameListResponse {
  const target = normalizeLanguageGameCode(languageCode);
  const seenGameIds = new Set<string>();
  const scopedGames: LanguageGameSummaryView[] = [];
  const categoryMap = new Map<string, { view: LanguageGameCategoryView; count: number }>();

  for (const game of data.games) {
    if (game.status !== 'PUBLISHED') continue;
    if (normalizeLanguageGameCode(game.languageCode) !== target) continue;
    if (seenGameIds.has(game.id)) continue;
    seenGameIds.add(game.id);

    const normalizedGame =
      game.languageCode === target ? game : { ...game, languageCode: target };
    scopedGames.push(normalizedGame);

    const seenCategoriesForGame = new Set<string>();
    for (const cat of game.categories) {
      if (seenCategoriesForGame.has(cat.id)) continue;
      seenCategoriesForGame.add(cat.id);
      const entry = categoryMap.get(cat.id);
      if (entry) {
        entry.count += 1;
      } else {
        categoryMap.set(cat.id, { view: cat, count: 1 });
      }
    }
  }

  const scopedCategories: LanguageGameCategoryView[] = Array.from(categoryMap.values())
    .map(({ view, count }) => ({
      ...view,
      gameCount: count,
    }))
    .sort((a, b) => (a.sortOrder !== b.sortOrder ? a.sortOrder - b.sortOrder : a.name.localeCompare(b.name)));

  return {
    ...data,
    categories: scopedCategories,
    games: scopedGames,
  };
}

/** Filter a language-scoped game list by category key and search query without duplicating multi-category games. */
export function filterLanguageGames(
  games: readonly LanguageGameSummaryView[],
  search: string,
  selectedCategory: string,
): LanguageGameSummaryView[] {
  const term = search.trim().toLowerCase();
  const seen = new Set<string>();
  const result: LanguageGameSummaryView[] = [];

  for (const game of games) {
    if (seen.has(game.id)) continue;
    if (selectedCategory !== 'all') {
      const hasCat = game.categories.some((cat) => cat.key === selectedCategory);
      if (!hasCat) continue;
    }
    if (term) {
      const matches =
        game.title.toLowerCase().includes(term) ||
        (game.description ?? '').toLowerCase().includes(term) ||
        game.slug.toLowerCase().includes(term) ||
        game.categories.some((cat) => cat.name.toLowerCase().includes(term));
      if (!matches) continue;
    }
    seen.add(game.id);
    result.push(game);
  }

  return result;
}

function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = Math.max(0, Math.floor(totalSec % 60));
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Text for the "just saved" chip above the running game. */
export function formatSessionFeedback(
  kind: ScoreDisplayKind,
  input: { saved: boolean; lastScore: number; bestScore?: number; durationSec?: number },
): string {
  const { saved, lastScore, bestScore, durationSec } = input;
  if (kind === 'completion') {
    const time = durationSec && durationSec > 0 ? ` in ${formatDuration(durationSec)}` : '';
    return saved ? `Saved · Completed${time}` : `Completed${time} (Sign in to save)`;
  }
  const unit = kind === 'accuracy' ? '%' : '';
  const label = kind === 'accuracy' ? 'Accuracy' : 'Score';
  if (!saved) return `${label} ${lastScore}${unit} (Sign in to save)`;
  const best = bestScore !== undefined ? ` (Best ${bestScore}${unit})` : '';
  return `Saved · ${label} ${lastScore}${unit}${best}`;
}

/** Text for the "Best ..." badge on a game card. */
export function formatBestBadge(kind: ScoreDisplayKind, bestScore: number): string {
  if (kind === 'completion') return 'Completed';
  return kind === 'accuracy' ? `Best ${bestScore}%` : `Best ${bestScore}`;
}
