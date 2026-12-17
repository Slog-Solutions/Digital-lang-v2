import { getRuntimeConfig } from '@/lib/runtime-config';

const WEB_KEY = 'dll.web.splash.seen';
const DESKTOP_KEY = 'dll.desktop.splash.seen';

let initialized = false;
let bootEligible = false;
let desktopEligible = false;
let sessionKey = WEB_KEY;
let consumed = false;

export interface SplashEligibilityInput {
  platform: 'web' | 'desktop';
  hash: string;
  seenInSession: boolean;
}

/**
 * Normalizes a hash URL string (e.g. `#/login?next=1` or ``) to a clean route path.
 */
export function normalizeHashPath(hash: string): string {
  const withoutHash = hash.replace(/^#/, '');
  const pathOnly = withoutHash.split('?')[0] ?? '';
  const trimmed = pathOnly.replace(/\/+$/, '');
  return trimmed || '/';
}

/**
 * Pure check for whether an initial page load is eligible to display the staff splash screen.
 * Only initial browser visits to the staff web root (`/`) or sign-in route (`/login`) qualify.
 */
export function isInitialSplashEligible({ platform, hash, seenInSession }: SplashEligibilityInput): boolean {
  if (platform === 'desktop') return false;
  if (seenInSession) return false;
  const path = normalizeHashPath(hash);
  return path === '/' || path === '/login';
}

function readSessionSeen(): boolean {
  try {
    return window.sessionStorage.getItem(sessionKey) === '1';
  } catch {
    return false;
  }
}

function writeSessionSeen(): void {
  try {
    window.sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Storage unavailable (private/restricted context); module state still guards this runtime.
  }
}

/**
 * Evaluates and locks session splash eligibility once at application boot.
 * Safe to call repeatedly across React Strict Mode double-invocations.
 */
export function initSplashSession(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const platform = getRuntimeConfig().platform;
  sessionKey = platform === 'desktop' ? DESKTOP_KEY : WEB_KEY;
  const seenInSession = readSessionSeen();
  const hash = window.location.hash;

  bootEligible = isInitialSplashEligible({ platform, hash, seenInSession });
  // Electron starts at the root, then redirects to #/student. The same window
  // retains its session across refresh, tray restore and student sign-out.
  const path = normalizeHashPath(hash);
  desktopEligible = platform === 'desktop' && !seenInSession && (path === '/' || path === '/student');
  // Always mark the tab session as started so direct visits to /dashboard or /student
  // never trigger the splash later when navigating or signing out to /login.
  writeSessionSeen();
}

/**
 * Returns true if the current initial staff sign-in mount should render the splash.
 * Does not consume eligibility on read so React Strict Mode remounts remain consistent.
 */
export function shouldShowInitialSplash(): boolean {
  if (typeof window === 'undefined') return false;
  if (!initialized) initSplashSession();
  if (getRuntimeConfig().platform === 'desktop') return false;
  return bootEligible && !consumed;
}

/** Independent of the staff login gate. Read-only during Strict Mode render. */
export function shouldShowDesktopSplash(): boolean {
  if (typeof window === 'undefined') return false;
  if (!initialized) initSplashSession();
  return desktopEligible && !consumed;
}

/**
 * Marks the initial splash as consumed so subsequent mounts in the same JS session
 * (such as logout -> /login or internal navigation) never replay it.
 */
export function markSplashConsumed(): void {
  consumed = true;
  if (typeof window !== 'undefined') {
    writeSessionSeen();
  }
}

/**
 * Test-only reset helper so unit tests can exercise fresh boot scenarios.
 */
export function resetSplashSessionForTest(): void {
  initialized = false;
  bootEligible = false;
  desktopEligible = false;
  sessionKey = WEB_KEY;
  consumed = false;
}
