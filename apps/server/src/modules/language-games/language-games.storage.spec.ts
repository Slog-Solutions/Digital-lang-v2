import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it } from 'vitest';
import {
  adaptGameHtmlForRuntime,
  buildRuntimeCspHeader,
  clearLanguageGamesTableCache,
  inspectLanguageGamesStorage,
  queryPackageDataTable,
  resolvePackageRoot,
  resolveProxiedImage,
  resolveRuntimeStaticFile,
  resolveSafeCspSelfOrigin,
  resolveSafePackageFile,
  sanitizeRelativeAssetPath,
} from './language-games.storage';

const tempDirs: string[] = [];

function createTempDir(prefix: string): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  clearLanguageGamesTableCache();
  for (const dir of tempDirs.splice(0, tempDirs.length)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function buildSyntheticPackage(): { storageRoot: string; pkgRoot: string; outsideFile: string } {
  const base = createTempDir('lg-storage-fixture-');
  const storageRoot = path.join(base, 'private-storage');
  const pkgRoot = path.join(storageRoot, 'synth-german-suite');
  const outsideDir = path.join(base, 'outside-secret');
  const outsideFile = path.join(outsideDir, 'secret.txt');

  mkdirSync(path.join(pkgRoot, 'site', 'games'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'site', '_next', 'static', 'chunks'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'site', 'cafe-berlin'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'bcdn', 'game-images'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'assets2'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'data'), { recursive: true });
  mkdirSync(outsideDir, { recursive: true });

  writeFileSync(outsideFile, 'TOP_SECRET_DO_NOT_SERVE', 'utf8');
  writeFileSync(path.join(pkgRoot, '.env'), 'SECRET=1', 'utf8');
  writeFileSync(path.join(pkgRoot, 'serve.py'), 'print("blocked")', 'utf8');
  writeFileSync(path.join(pkgRoot, 'start.bat'), '@echo off', 'utf8');
  writeFileSync(path.join(pkgRoot, 'Open_German_Games.vbs'), 'MsgBox "x"', 'utf8');

  writeFileSync(
    path.join(pkgRoot, 'site', 'games', 'artikel-fixture.html'),
    `<!doctype html>
<html>
<head>
  <title>Artikel Fixture</title>
  <script>window.__GG_NEXT_BASE="/_next";window.__GG_BCDN="/_bcdn";</script>
  <script src="/offline_db.js"></script>
  <link rel="stylesheet" href="/_next/static/chunks/app.css" />
</head>
<body>
  <img src="/_bcdn/game-images/artikel.png" />
  <script src="/_next/static/chunks/main.js"></script>
</body>
</html>`,
    'utf8',
  );
  writeFileSync(path.join(pkgRoot, 'site', '_next', 'static', 'chunks', 'main.js'), 'console.log("ok");', 'utf8');
  writeFileSync(path.join(pkgRoot, 'site', '_next', 'static', 'chunks', 'app.css'), 'body{color:#111}', 'utf8');
  writeFileSync(path.join(pkgRoot, 'bcdn', 'game-images', 'artikel.png'), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  writeFileSync(path.join(pkgRoot, 'assets2', 'badge.webp'), Buffer.from('RIFFWEBP'));
  writeFileSync(path.join(pkgRoot, 'site', 'cafe-berlin', 'menu.webp'), Buffer.from('RIFFWEBP'));

  writeFileSync(
    path.join(pkgRoot, 'data', 'app_word_categories.json'),
    JSON.stringify([
      { id: 1, key: 'nouns', name: 'Nouns', is_hidden: false, sort_order: 1 },
      { id: 2, key: 'hidden_cat', name: 'Hidden', is_hidden: true, sort_order: 2 },
    ]),
    'utf8',
  );
  writeFileSync(
    path.join(pkgRoot, 'data', 'words.json'),
    JSON.stringify([
      { id: 10, de: 'Hund', en: 'dog', category: 'nouns', article: 'der', difficulty: 1, is_hidden: null },
      { id: 11, de: 'Katze', en: 'cat', category: 'nouns', article: 'die', difficulty: 1, is_hidden: false },
      { id: 12, de: 'Gehen', en: 'go', category: 'verbs', article: null, difficulty: 2, is_hidden: false },
    ]),
    'utf8',
  );

  return { storageRoot, pkgRoot, outsideFile };
}

describe('language-games.storage', () => {
  it('reports unavailable storage without exposing host paths', () => {
    const missing = inspectLanguageGamesStorage(undefined);
    expect(missing.available).toBe(false);
    expect(missing.unavailableReason).toContain('not configured');

    const badPath = path.join(os.tmpdir(), 'definitely-missing-language-games-dir-12345');
    const unavailable = inspectLanguageGamesStorage(badPath);
    expect(unavailable.available).toBe(false);
    expect(unavailable.unavailableReason).not.toContain(badPath);
    expect(unavailable.unavailableReason).not.toContain(os.tmpdir());
  });

  it('rejects traversal, dotfiles, unknown extensions, and executable script files', () => {
    expect(sanitizeRelativeAssetPath('../secret.txt')).toBeNull();
    expect(sanitizeRelativeAssetPath('site/../../secret.txt')).toBeNull();
    expect(sanitizeRelativeAssetPath('%2e%2e/secret.txt')).toBeNull();
    expect(sanitizeRelativeAssetPath('site\\games\\foo.html')).toBeNull();
    expect(sanitizeRelativeAssetPath('bad\0byte.html')).toBeNull();
    expect(sanitizeRelativeAssetPath('.env')).toBeNull();
    expect(sanitizeRelativeAssetPath('.git/config')).toBeNull();
    expect(sanitizeRelativeAssetPath('serve.py')).toBeNull();
    expect(sanitizeRelativeAssetPath('start.bat')).toBeNull();
    expect(sanitizeRelativeAssetPath('Open_German_Games.vbs')).toBeNull();
    expect(sanitizeRelativeAssetPath('dump.sql')).toBeNull();
    expect(sanitizeRelativeAssetPath('site/games/artikel-fixture.html')).toBe('site/games/artikel-fixture.html');
  });

  it('blocks symlink/junction directory escape out of packageRoot', () => {
    const { storageRoot, pkgRoot, outsideFile } = buildSyntheticPackage();
    const escapeLink = path.join(pkgRoot, 'escape-dir');
    try {
      symlinkSync(path.dirname(outsideFile), escapeLink, 'junction');
    } catch {
      return;
    }

    expect(() => resolvePackageRoot(storageRoot, '../escape')).toThrow();
    expect(() => resolveSafePackageFile(pkgRoot, 'escape-dir/secret.txt')).toThrow();
    expect(() => resolveSafePackageFile(pkgRoot, 'serve.py')).toThrow();
    expect(() => resolveSafePackageFile(pkgRoot, '.env')).toThrow();

    const valid = resolveSafePackageFile(pkgRoot, 'site/games/artikel-fixture.html');
    expect(valid.mimeType).toContain('text/html');
  });

  it('maps runtime static assets and proxied images safely', () => {
    const { pkgRoot } = buildSyntheticPackage();

    const chunk = resolveRuntimeStaticFile(pkgRoot, 'site/games/artikel-fixture.html', '_next/static/chunks/main.js');
    expect(chunk.relativePath).toBe('site/_next/static/chunks/main.js');

    const img1 = resolveProxiedImage(pkgRoot, '/_bcdn/game-images/artikel.png');
    expect(img1.mimeType).toBe('image/png');

    const img2 = resolveProxiedImage(pkgRoot, '/_assets2/badge.webp');
    expect(img2.mimeType).toBe('image/webp');

    const img3 = resolveProxiedImage(pkgRoot, '/cafe-berlin/menu.webp');
    expect(img3.mimeType).toBe('image/webp');

    expect(() => resolveProxiedImage(pkgRoot, 'https://image.tmdb.org/t/p/w185/poster.jpg')).toThrow();
    expect(() => resolveProxiedImage(pkgRoot, '/_next/static/chunks/main.js')).toThrow();
  });

  it('evaluates PostgREST-compatible filters, ordering, pagination, and projections on data JSON', () => {
    const { pkgRoot } = buildSyntheticPackage();

    const res = queryPackageDataTable(
      pkgRoot,
      'words',
      {
        select: 'id,de,article',
        or: '(is_hidden.is.null,is_hidden.eq.false)',
        category: 'eq.nouns',
        order: 'id.desc',
      },
      undefined,
      'count=exact',
    );
    expect(res.status).toBe(200);
    expect(res.headers?.['Content-Range']).toBe('0-1/2');
    expect(JSON.parse(res.body ?? '[]')).toEqual([
      { id: 11, de: 'Katze', article: 'die' },
      { id: 10, de: 'Hund', article: 'der' },
    ]);

    const single = queryPackageDataTable(
      pkgRoot,
      'words',
      { id: 'eq.10' },
      'application/vnd.pgrst.object+json',
    );
    expect(single.status).toBe(200);
    expect(JSON.parse(single.body ?? '{}').de).toBe('Hund');

    const missing = queryPackageDataTable(
      pkgRoot,
      'words',
      { id: 'eq.9999' },
      'application/vnd.pgrst.object+json',
    );
    expect(missing.status).toBe(406);
  });

  it('enforces strict REST table allowlist, wildcard linear matching, and query parameter bounds', () => {
    const { pkgRoot } = buildSyntheticPackage();
    writeFileSync(path.join(pkgRoot, 'data', 'users.json'), JSON.stringify([{ email: 'x@test.local' }]), 'utf8');

    expect(() => queryPackageDataTable(pkgRoot, 'users', {})).toThrow();

    const ilikeRes = queryPackageDataTable(pkgRoot, 'words', { de: 'ilike.*h*d*' });
    expect(JSON.parse(ilikeRes.body ?? '[]')).toHaveLength(1);

    expect(() => queryPackageDataTable(pkgRoot, 'words', { de: `ilike.${'a'.repeat(110)}` })).toThrow();

    const tooManyParams: Record<string, string> = {};
    for (let i = 0; i < 30; i += 1) tooManyParams[`c${i}`] = 'eq.1';
    expect(() => queryPackageDataTable(pkgRoot, 'words', tooManyParams)).toThrow();
  });

  it('rewrites Next.js relative paths, strips IS_FILE shim, preserves trailing slashes, and isolates history API', async () => {
    const tokenBase = '/api/language-games/runtime/tok123';
    const rawHtml = `<!doctype html><html><head><script src="../../data/offline_db.js"></script><script>(function(){var IS_FILE=(location.protocol==="file:");window.__GG_NEXT_BASE=IS_FILE?"../_next/":"/_next/";window.__GG_BCDN="/_bcdn";})();</script><link rel="stylesheet" href="../_next/static/chunks/app.css"></head><body><img src="../../bcdn/game-images/a.png"><script src="../_next/static/chunks/main.js"></script></body></html>`;
    const adapted = adaptGameHtmlForRuntime(rawHtml, tokenBase, 'site/games/artikel-drop.html');

    expect(adapted).toContain(`<base href="${tokenBase}/site/games/artikel-drop.html">`);
    expect(adapted).not.toContain('offline_db.js');
    expect(adapted).not.toContain('var IS_FILE=');
    expect(adapted).toContain(`href="${tokenBase}/_next/static/chunks/app.css"`);
    expect(adapted).toContain(`src="${tokenBase}/_next/static/chunks/main.js"`);
    expect(adapted).toContain(`src="${tokenBase}/_bcdn/game-images/a.png"`);

    const scriptMatch = /<base [^>]+><script>([\s\S]*?)<\/script>/i.exec(adapted);
    expect(scriptMatch?.[1]).toBeTruthy();

    const fetchedUrls: string[] = [];
    const xhrOpened: string[] = [];
    class FakeXhr {
      open(_method: string, url: string) {
        xhrOpened.push(url);
      }
    }

    const mockHistory = {
      pushState(..._args: unknown[]) {
        throw new Error('SecurityError: sandboxed opaque origin');
      },
      replaceState(..._args: unknown[]) {
        throw new Error('SecurityError: sandboxed opaque origin');
      },
    };

    const sandboxWindow: Record<string, unknown> = {
      origin: 'null',
      location: { protocol: 'https:', host: 'lab.local', origin: 'null' },
      parent: { postMessage: () => undefined },
      fetch: async (url: string) => {
        fetchedUrls.push(url);
        return new Response('[]', { status: 200 });
      },
    };
    Object.defineProperty(sandboxWindow, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: sandboxed opaque origin');
      },
    });
    const fakeNavigator: Record<string, unknown> = {};
    sandboxWindow.window = sandboxWindow;
    const context = vm.createContext({
      window: sandboxWindow,
      navigator: fakeNavigator,
      history: mockHistory,
      XMLHttpRequest: FakeXhr,
      document: { addEventListener: () => undefined },
      Response,
      Request,
      JSON,
      Number,
      crypto: { randomUUID: () => 'uuid-test-123' },
    });
    vm.runInContext(scriptMatch![1]!, context);

    expect(sandboxWindow.__GG_NEXT_BASE).toBe(`${tokenBase}/_next/`);
    expect(sandboxWindow.__GG_CAFE).toBe(`${tokenBase}/cafe-berlin/`);
    expect(sandboxWindow.__GG_BCDN).toBe(`${tokenBase}/_bcdn`);

    // Must fall back cleanly in opaque sandbox origins for LockManager and Web Storage
    const locks = fakeNavigator.locks as { request: (n: string, fn: () => string) => Promise<string> };
    expect(await locks.request('supabase-auth', () => 'lock-ok')).toBe('lock-ok');
    const storage = sandboxWindow.localStorage as Storage;
    storage.setItem('k1', 'v1');
    expect(storage.getItem('k1')).toBe('v1');
    storage.removeItem('k1');
    expect(storage.getItem('k1')).toBeNull();

    // Must not throw SecurityError when Next.js calls history.replaceState in opaque sandbox
    expect(() => mockHistory.replaceState({}, '', '/games/artikel-drop')).not.toThrow();
    expect(() => mockHistory.pushState({}, '', '/games/artikel-drop')).not.toThrow();

    // Dynamic preload / stylesheet URLs injected by Next.js must stay scoped to tokenBase
    const setAttrs: Array<[string, string]> = [];
    function FakeElement() {}
    FakeElement.prototype.setAttribute = function (name: string, val: string) {
      setAttrs.push([name, val]);
    };
    const fakeElCtx = vm.createContext({
      window: sandboxWindow,
      navigator: fakeNavigator,
      history: mockHistory,
      XMLHttpRequest: FakeXhr,
      Element: FakeElement,
      document: { addEventListener: () => undefined },
      Response,
      Request,
      JSON,
      Number,
      crypto: { randomUUID: () => 'uuid-test-123' },
    });
    vm.runInContext(scriptMatch![1]!, fakeElCtx);
    const linkEl = new (FakeElement as unknown as new () => { setAttribute: (k: string, v: string) => void })();
    linkEl.setAttribute('href', '/cafe-berlin/scene-counter.webp');
    expect(setAttrs[0]).toEqual(['href', `${tokenBase}/cafe-berlin/scene-counter.webp`]);

    const htmlWithCssUrl = adaptGameHtmlForRuntime(
      '<div style="background-image:url(/cafe-berlin/scene-counter.webp)"></div>',
      tokenBase,
    );
    expect(htmlWithCssUrl).toContain(`url(${tokenBase}/cafe-berlin/scene-counter.webp)`);

    await (sandboxWindow.fetch as (u: string) => Promise<unknown>)(
      'https://pplxjmhalnzivzygdjvc.supabase.co/rest/v1/words?select=id',
    );
    expect(fetchedUrls[0]).toBe(`${tokenBase}/rest/v1/words?select=id`);

    await (sandboxWindow.fetch as (u: URL) => Promise<unknown>)(
      new URL('https://pplxjmhalnzivzygdjvc.supabase.co/rest/v1/sentences?select=id'),
    );
    expect(fetchedUrls[1]).toBe(`${tokenBase}/rest/v1/sentences?select=id`);

    const rscResp = (await (sandboxWindow.fetch as (u: URL) => Promise<Response>)(
      new URL('https://lab.local/auth/login?_rsc=1k81x'),
    ));
    expect(rscResp.status).toBe(200);
    expect(fetchedUrls).toHaveLength(2);

    const xhr = new FakeXhr();
    xhr.open('GET', '/rest/v1/app_word_categories');
    expect(xhrOpened[0]).toBe(`${tokenBase}/rest/v1/app_word_categories`);
  });

  it('builds strict offline CSP without external internet domains', () => {
    const origin = resolveSafeCspSelfOrigin('https', '192.168.1.100:443');
    expect(origin).toBe('https://192.168.1.100:443');
    expect(resolveSafeCspSelfOrigin('http', 'evil.com\r\nx:y')).toBeNull();

    const csp = buildRuntimeCspHeader(origin);
    expect(csp).toContain("connect-src 'self' https://192.168.1.100:443 data: blob:");
    expect(csp).not.toContain('tmdb.org');
    expect(csp).not.toContain('supabase.co');
  });
});
