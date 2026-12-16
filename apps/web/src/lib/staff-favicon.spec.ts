import { afterEach, describe, expect, it } from 'vitest';
import {
  isStudentRoutePath,
  shouldUseStaffFavicon,
  syncStaffFavicon,
} from './staff-favicon';

function makeMockLink(initialHref: string) {
  const attrs = new Map<string, string>([
    ['rel', 'icon'],
    ['type', 'image/png'],
    ['href', initialHref],
  ]);
  return {
    rel: 'icon',
    type: 'image/png',
    setAttribute: (k: string, v: string) => attrs.set(k, v),
    getAttribute: (k: string) => attrs.get(k) ?? null,
    hasAttribute: (k: string) => attrs.has(k),
    removeAttribute: (k: string) => attrs.delete(k),
    removed: false,
    remove() {
      this.removed = true;
    },
  };
}

function makeMockDocument() {
  const baseLink = makeMockLink('./brand/favicon-64.png');
  const managed = new Map<string, ReturnType<typeof makeMockLink>>();

  const doc = {
    head: {
      appendChild(el: ReturnType<typeof makeMockLink>) {
        const key = el.getAttribute('data-staff-favicon');
        if (key) managed.set(key, el);
        return el;
      },
      querySelector<T>(selector: string): T | null {
        if (selector.includes(':not([data-staff-favicon])')) {
          return baseLink as unknown as T;
        }
        const m = selector.match(/data-staff-favicon="([^"]+)"/);
        if (m) {
          const entry = managed.get(m[1]!);
          return (entry && !entry.removed ? entry : null) as unknown as T;
        }
        return null;
      },
      querySelectorAll() {
        return Array.from(managed.values()).filter((el) => !el.removed);
      },
    },
    createElement() {
      return makeMockLink('');
    },
  } as unknown as Document;

  return { doc, baseLink, managed };
}

describe('staff-favicon routing & scoping', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('distinguishes /student routes from /student-reports staff routes', () => {
    expect(isStudentRoutePath('#/student')).toBe(true);
    expect(isStudentRoutePath('#/student?seat=4')).toBe(true);
    expect(isStudentRoutePath('#/student/session')).toBe(true);

    expect(isStudentRoutePath('#/student-reports')).toBe(false);
    expect(isStudentRoutePath('#/student-reports/abc')).toBe(false);
    expect(isStudentRoutePath('#/login')).toBe(false);
    expect(isStudentRoutePath('#/dashboard')).toBe(false);
  });

  it('scopes staff favicons exclusively to staff web portal', () => {
    expect(shouldUseStaffFavicon('web', '#/login')).toBe(true);
    expect(shouldUseStaffFavicon('web', '#/dashboard')).toBe(true);
    expect(shouldUseStaffFavicon('web', '#/student-reports')).toBe(true);
    expect(shouldUseStaffFavicon('web', '#/student')).toBe(false);
    expect(shouldUseStaffFavicon('desktop', '#/login')).toBe(false);
    expect(shouldUseStaffFavicon('desktop', '#/student')).toBe(false);
  });

  it('updates <link rel="icon"> entries cleanly when toggling between staff and student routes', () => {
    const { doc, baseLink, managed } = makeMockDocument();

    Object.defineProperty(globalThis, 'window', {
      value: { __LAB__: { platform: 'web', serverUrl: 'http://localhost:5173' } },
      configurable: true,
    });

    syncStaffFavicon(doc, { hash: '#/login', pathname: '/' });
    expect(managed.get('svg')?.getAttribute('href')).toBe('./brand/staff-favicon.svg');
    expect(managed.get('32')?.getAttribute('href')).toBe('./brand/staff-favicon-32.png');
    expect(managed.get('16')?.getAttribute('href')).toBe('./brand/staff-favicon-16.png');
    expect(baseLink.getAttribute('href')).toBe('./brand/staff-favicon-64.png');

    syncStaffFavicon(doc, { hash: '#/student', pathname: '/' });
    expect(Array.from(managed.values()).every((m) => m.removed)).toBe(true);
    expect(baseLink.getAttribute('href')).toBe('./brand/favicon-64.png');
    expect(baseLink.getAttribute('sizes')).toBeNull();
  });
});
