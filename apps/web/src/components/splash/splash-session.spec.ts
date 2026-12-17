import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  initSplashSession,
  isInitialSplashEligible,
  markSplashConsumed,
  normalizeHashPath,
  resetSplashSessionForTest,
  shouldShowInitialSplash,
  shouldShowDesktopSplash,
} from './splash-session';

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
}

function setMockWindow(opts: {
  platform: 'web' | 'desktop';
  hash: string;
  sessionStorage?: ReturnType<typeof createMockStorage>;
}) {
  const storage = opts.sessionStorage ?? createMockStorage();
  Object.defineProperty(globalThis, 'window', {
    value: {
      __LAB__: { platform: opts.platform, serverUrl: 'http://localhost:5173' },
      location: { hash: opts.hash, origin: 'http://localhost:5173' },
      sessionStorage: storage,
    },
    configurable: true,
  });
  return storage;
}

describe('splash-session', () => {
  beforeEach(() => {
    resetSplashSessionForTest();
  });

  afterEach(() => {
    resetSplashSessionForTest();
  });

  it('normalizes hash routes cleanly', () => {
    expect(normalizeHashPath('')).toBe('/');
    expect(normalizeHashPath('#')).toBe('/');
    expect(normalizeHashPath('#/')).toBe('/');
    expect(normalizeHashPath('#/login')).toBe('/login');
    expect(normalizeHashPath('#/login/?redirect=/dashboard')).toBe('/login');
    expect(normalizeHashPath('#/student')).toBe('/student');
    expect(normalizeHashPath('#/dashboard')).toBe('/dashboard');
  });

  it('allows splash only on initial web visit to / or /login', () => {
    expect(isInitialSplashEligible({ platform: 'web', hash: '', seenInSession: false })).toBe(true);
    expect(isInitialSplashEligible({ platform: 'web', hash: '#/', seenInSession: false })).toBe(true);
    expect(isInitialSplashEligible({ platform: 'web', hash: '#/login', seenInSession: false })).toBe(true);

    expect(isInitialSplashEligible({ platform: 'web', hash: '#/login', seenInSession: true })).toBe(false);
    expect(isInitialSplashEligible({ platform: 'web', hash: '#/dashboard', seenInSession: false })).toBe(false);
    expect(isInitialSplashEligible({ platform: 'web', hash: '#/admin/users', seenInSession: false })).toBe(false);
    expect(isInitialSplashEligible({ platform: 'web', hash: '#/student', seenInSession: false })).toBe(false);
    expect(isInitialSplashEligible({ platform: 'desktop', hash: '', seenInSession: false })).toBe(false);
    expect(isInitialSplashEligible({ platform: 'desktop', hash: '#/login', seenInSession: false })).toBe(false);
  });

  it('survives React Strict Mode double-mount on initial web launch, then blocks replay after consumption', () => {
    const storage = setMockWindow({ platform: 'web', hash: '' });
    initSplashSession();

    // First StrictMode render & synthetic remount before playback completes
    expect(shouldShowInitialSplash()).toBe(true);
    expect(shouldShowInitialSplash()).toBe(true);

    // Once playback completes or starts ticking, logout/return to /login must not replay
    markSplashConsumed();
    expect(shouldShowInitialSplash()).toBe(false);

    // Simulating a browser refresh in the same tab (fresh JS runtime, preserved sessionStorage)
    resetSplashSessionForTest();
    setMockWindow({ platform: 'web', hash: '#/login', sessionStorage: storage });
    initSplashSession();
    expect(shouldShowInitialSplash()).toBe(false);
  });

  it('prevents splash after logout when user opened an authenticated dashboard directly', () => {
    const storage = setMockWindow({ platform: 'web', hash: '#/dashboard' });
    initSplashSession();
    expect(shouldShowInitialSplash()).toBe(false);

    // User signs out -> router redirects to /login in the same session
    window.location.hash = '#/login';
    expect(shouldShowInitialSplash()).toBe(false);
    expect(storage.getItem('dll.web.splash.seen')).toBe('1');
  });

  it.each(['', '#/', '#/student', '#/student?from=tray'])(
    'shows only the desktop splash once per window for %s',
    (hash) => {
      const sessionStorage = setMockWindow({ platform: 'desktop', hash });
      initSplashSession();
      expect(shouldShowDesktopSplash()).toBe(true);
      expect(shouldShowDesktopSplash()).toBe(true);
      expect(shouldShowInitialSplash()).toBe(false);
      expect(sessionStorage.getItem('dll.web.splash.seen')).toBeNull();
      markSplashConsumed();
      expect(shouldShowDesktopSplash()).toBe(false);

      resetSplashSessionForTest();
      setMockWindow({ platform: 'desktop', hash: '#/student', sessionStorage });
      expect(shouldShowDesktopSplash()).toBe(false);

      resetSplashSessionForTest();
      setMockWindow({ platform: 'desktop', hash: '' });
      expect(shouldShowDesktopSplash()).toBe(true);
    },
  );

  it.each(['', '#/login', '#/student', '#/dashboard'])(
    'keeps the desktop splash off browser routes including %s',
    (hash) => {
      setMockWindow({ platform: 'web', hash });
      expect(shouldShowDesktopSplash()).toBe(false);
    },
  );

  it('keeps the staff splash off Electron and the student route', () => {
    setMockWindow({ platform: 'desktop', hash: '#/login' });
    initSplashSession();
    expect(shouldShowDesktopSplash()).toBe(false);
    expect(shouldShowInitialSplash()).toBe(false);

    resetSplashSessionForTest();
    setMockWindow({ platform: 'web', hash: '#/student' });
    initSplashSession();
    expect(shouldShowInitialSplash()).toBe(false);
  });

  it('degrades safely if sessionStorage throws', () => {
    Object.defineProperty(globalThis, 'window', {
      value: {
        __LAB__: { platform: 'web', serverUrl: 'http://localhost:5173' },
        location: { hash: '#/login', origin: 'http://localhost:5173' },
        get sessionStorage() {
          throw new Error('SecurityError');
        },
      },
      configurable: true,
    });
    expect(() => initSplashSession()).not.toThrow();
    expect(shouldShowInitialSplash()).toBe(true);
    expect(() => markSplashConsumed()).not.toThrow();
    expect(shouldShowInitialSplash()).toBe(false);
  });
});
