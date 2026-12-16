export interface SupportedGameLanguage {
  code: string;
  name: string;
  featured: boolean;
}

/**
 * Canonical Language Games language registry aligned with the Student Portal's
 * verified offline language set (ISO-639-1 lowercase codes).
 */
export const SUPPORTED_GAME_LANGUAGES: readonly SupportedGameLanguage[] = [
  { code: 'de', name: 'German', featured: true },
  { code: 'es', name: 'Spanish', featured: true },
  { code: 'en', name: 'English', featured: true },
  { code: 'fr', name: 'French', featured: true },
  { code: 'ar', name: 'Arabic', featured: true },
  { code: 'zh', name: 'Chinese', featured: true },
  { code: 'ja', name: 'Japanese', featured: true },
  { code: 'hi', name: 'Hindi', featured: false },
  { code: 'it', name: 'Italian', featured: false },
  { code: 'ko', name: 'Korean', featured: false },
  { code: 'pt', name: 'Portuguese', featured: false },
  { code: 'ru', name: 'Russian', featured: false },
  { code: 'tr', name: 'Turkish', featured: false },
  { code: 'nl', name: 'Dutch', featured: false },
] as const;

export const FEATURED_GAME_LANGUAGES: readonly SupportedGameLanguage[] =
  SUPPORTED_GAME_LANGUAGES.filter((l) => l.featured);

const ALIAS_GROUPS: Record<string, readonly string[]> = {
  de: ['de', 'deu', 'ger', 'german', 'deutsch'],
  es: ['es', 'spa', 'spanish', 'espanol', 'español'],
  en: ['en', 'eng', 'english'],
  fr: ['fr', 'fra', 'fre', 'french', 'francais', 'français'],
  ar: ['ar', 'arb', 'ara', 'arabic'],
  zh: ['zh', 'cmn', 'zho', 'chi', 'chinese', 'mandarin'],
  ja: ['ja', 'jpn', 'japanese'],
  hi: ['hi', 'hin', 'hindi'],
  it: ['it', 'ita', 'italian'],
  ko: ['ko', 'kor', 'korean'],
  pt: ['pt', 'por', 'portuguese'],
  ru: ['ru', 'rus', 'russian'],
  tr: ['tr', 'tur', 'turkish'],
  nl: ['nl', 'nld', 'dut', 'dutch'],
};

const ALIAS_TO_CANONICAL = new Map<string, string>();
for (const [canonical, aliases] of Object.entries(ALIAS_GROUPS)) {
  for (const alias of aliases) {
    ALIAS_TO_CANONICAL.set(alias, canonical);
  }
}

const NAME_BY_CODE = new Map(SUPPORTED_GAME_LANGUAGES.map((l) => [l.code, l.name]));

/**
 * Normalize a language identifier (ISO-639-1, ISO-639-3, locale tag like `es-ES`,
 * or language name) to the canonical lowercase code used across Language Games.
 */
export function normalizeLanguageGameCode(raw: string): string {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return '';
  const direct = ALIAS_TO_CANONICAL.get(cleaned);
  if (direct) return direct;

  const sepIdx = cleaned.search(/[-_]/);
  if (sepIdx > 0) {
    const primary = cleaned.slice(0, sepIdx);
    return ALIAS_TO_CANONICAL.get(primary) ?? primary;
  }
  return cleaned;
}

/** Return known stored aliases for a language code (for case-insensitive DB matching). */
export function expandLanguageGameCodeVariants(raw: string): string[] {
  const canonical = normalizeLanguageGameCode(raw);
  if (!canonical) return [];
  const aliases = ALIAS_GROUPS[canonical];
  if (!aliases) return [canonical];
  return [...aliases];
}

/** Return the human-readable language name for a Language Games language code. */
export function getGameLanguageLabel(code: string): string {
  const canonical = normalizeLanguageGameCode(code);
  if (!canonical) return 'Unknown';
  return NAME_BY_CODE.get(canonical) ?? canonical.toUpperCase();
}
