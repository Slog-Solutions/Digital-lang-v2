import { describe, expect, it } from 'vitest';
import {
  FEATURED_GAME_LANGUAGES,
  expandLanguageGameCodeVariants,
  getGameLanguageLabel,
  normalizeLanguageGameCode,
} from './language-games-languages';

describe('language-games-languages', () => {
  it('normalizes ISO-639-1, ISO-639-3, locale tags, and language names consistently', () => {
    expect(normalizeLanguageGameCode('DE')).toBe('de');
    expect(normalizeLanguageGameCode('deu')).toBe('de');
    expect(normalizeLanguageGameCode('German')).toBe('de');
    expect(normalizeLanguageGameCode('es')).toBe('es');
    expect(normalizeLanguageGameCode('SPA')).toBe('es');
    expect(normalizeLanguageGameCode('es-ES')).toBe('es');
    expect(normalizeLanguageGameCode('Spanish')).toBe('es');
    expect(normalizeLanguageGameCode('cmn')).toBe('zh');
    expect(normalizeLanguageGameCode('jpn')).toBe('ja');
    expect(normalizeLanguageGameCode('pt_BR')).toBe('pt');
    expect(normalizeLanguageGameCode('sw')).toBe('sw');
  });

  it('expands known variants and formats labels cleanly', () => {
    expect(expandLanguageGameCodeVariants('spa')).toContain('es');
    expect(expandLanguageGameCodeVariants('spa')).toContain('spa');
    expect(getGameLanguageLabel('es')).toBe('Spanish');
    expect(getGameLanguageLabel('deu')).toBe('German');
    expect(getGameLanguageLabel('sw')).toBe('SW');
    expect(FEATURED_GAME_LANGUAGES.map((l) => l.code)).toEqual([
      'de',
      'es',
      'en',
      'fr',
      'ar',
      'zh',
      'ja',
    ]);
  });
});
