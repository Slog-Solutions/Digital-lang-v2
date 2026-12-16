import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BrandLogo } from './BrandLogo';
import {
  BRAND_COLORS,
  SPEAKING_BOOK_GREETINGS,
  SPEAKING_BOOK_LEAF_PATH,
  SPEAKING_BOOK_QUOTE_PATHS,
} from './speaking-book-data';

describe('Speaking Book geometry & BrandLogo', () => {
  it('keeps matching coordinate pair counts between resting leaf and quote morph targets', () => {
    const numRe = /[0-9.]+/g;
    const baseCount = (SPEAKING_BOOK_LEAF_PATH.match(numRe) ?? []).length;
    expect(baseCount).toBeGreaterThan(20);
    expect((SPEAKING_BOOK_QUOTE_PATHS[0].match(numRe) ?? []).length).toBe(baseCount);
    expect((SPEAKING_BOOK_QUOTE_PATHS[1].match(numRe) ?? []).length).toBe(baseCount);
  });

  it('includes all 7 approved multilingual greetings starting with English Hello', () => {
    expect(SPEAKING_BOOK_GREETINGS.map((g) => g.lang)).toEqual([
      'en',
      'de',
      'fr',
      'es',
      'ar',
      'zh',
      'ja',
    ]);
    expect(SPEAKING_BOOK_GREETINGS.map((g) => g.value)).toEqual([
      'Hello',
      'Hallo',
      'Bonjour',
      'Hola',
      'مرحبا',
      '你好',
      'こんにちは',
    ]);
  });

  it('renders static light stacked, dark horizontal, compact, and symbol variants', () => {
    const stackedLight = renderToStaticMarkup(
      <BrandLogo variant="stacked" theme="light" size="large" />,
    );
    expect(stackedLight).toContain('viewBox="0 0 640 288"');
    expect(stackedLight).toContain('role="img"');
    expect(stackedLight).toContain(BRAND_COLORS.pine);
    expect(stackedLight).toContain('data-wordmark');
    expect(stackedLight).not.toContain('dll-book-interactive');

    const horizontalDark = renderToStaticMarkup(
      <BrandLogo variant="horizontal" theme="dark" />,
    );
    expect(horizontalDark).toContain('viewBox="0 0 829 112"');
    expect(horizontalDark).toContain(BRAND_COLORS.ivory);
    expect(horizontalDark).toContain('data-wordmark');

    const compact = renderToStaticMarkup(<BrandLogo variant="compact" theme="light" />);
    expect(compact).toContain('viewBox="0 0 571 112"');
    expect(compact).toContain('data-wordmark');

    const symbolDark = renderToStaticMarkup(
      <BrandLogo variant="symbol" theme="dark" decorative />,
    );
    expect(symbolDark).toContain('viewBox="0 0 152 152"');
    expect(symbolDark).toContain('aria-hidden="true"');
    expect(symbolDark).not.toContain('data-wordmark');
    expect(symbolDark).not.toContain('role="img"');
  });

  it('renders interactive button, hinges, and polite live status when animated=true', () => {
    const html = renderToStaticMarkup(
      <BrandLogo variant="stacked" theme="light" animated size="large" />,
    );
    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).toContain('dll-book-interactive');
    expect(html).toContain('dll-book-hinge');
    expect(html).toContain('role="status"');
    expect(html).toContain('Tap the book to say hello');
    expect(html).not.toContain('Pause logo animation');

    const autoHtml = renderToStaticMarkup(
      <BrandLogo variant="stacked" theme="light" animated autoPlay />,
    );
    expect(autoHtml).toContain('Pause logo animation');
    expect(autoHtml).toContain('aria-live="off"');

    const pausedHtml = renderToStaticMarkup(
      <BrandLogo variant="stacked" theme="light" animated autoPlay paused />,
    );
    expect(pausedHtml).not.toContain('Pause logo animation');
  });

  it('preserves legacy image rendering for Student portal variants', () => {
    const legacy = renderToStaticMarkup(<BrandLogo variant="mark" decorative />);
    expect(legacy).toContain('<img');
    expect(legacy).toContain('width="256"');
    expect(legacy).toContain('height="256"');
    expect(legacy).not.toContain('<svg');
  });
});
