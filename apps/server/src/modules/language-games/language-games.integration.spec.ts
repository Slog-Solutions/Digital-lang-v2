import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { UserRole } from '@lab/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '../../../generated/prisma';

const TEST_DB_URL = process.env.LANGUAGE_GAMES_TEST_DATABASE_URL;
const RUN_INTEGRATION = Boolean(TEST_DB_URL);

function isDisposableTestDatabase(value: string): boolean {
  try {
    const target = new URL(value);
    return ['postgresql:', 'postgres:'].includes(target.protocol) && target.pathname === '/lgtestdb';
  } catch {
    return false;
  }
}

it('requires the disposable database name regardless of port or connection parameters', () => {
  expect(isDisposableTestDatabase('postgresql://localhost:15433/labportal')).toBe(false);
  expect(isDisposableTestDatabase('postgresql://localhost/labportal?schema=lgtestdb')).toBe(false);
  expect(isDisposableTestDatabase('postgresql://localhost:5432/lgtestdb')).toBe(true);
});

describe.runIf(RUN_INTEGRATION)('LanguageGames end-to-end HTTP + PostgreSQL integration', () => {
  let serverProc: ChildProcess | null = null;
  let baseUrl = '';
  let prisma: PrismaClient | null = null;
  let tempRoot = '';
  let outsideDir = '';
  let studentToken = '';
  let otherStudentToken = '';
  let teacherToken = '';
  let stationToken = '';
  let guestStationToken = '';

  const ids = {
    teacherId: 'lg-it-teacher',
    studentId: 'lg-it-student',
    otherStudentId: 'lg-it-student-2',
    stationId: 'lg-it-station',
    guestStationId: 'lg-it-guest-station',
    pubPkgId: 'lg-it-pkg-pub',
    draftPkgId: 'lg-it-pkg-draft',
    esPkg1Id: 'lg-it-pkg-es-1',
    esPkg2Id: 'lg-it-pkg-es-2',
    catNounsId: 'lg-it-cat-nouns',
    catVerbsId: 'lg-it-cat-verbs',
    catTravelId: 'lg-it-cat-travel',
    pubGameId: 'lg-it-game-artikel',
    staticGameId: 'lg-it-game-static',
    draftGameId: 'lg-it-game-draft',
    archivedGameId: 'lg-it-game-archived',
    pkgDraftGameId: 'lg-it-game-pkg-draft',
    esGame1Id: 'lg-it-game-es-verbo',
    esGame2Id: 'lg-it-game-es-madrid',
    esDraftGameId: 'lg-it-game-es-draft',
  };

  beforeAll(async () => {
    if (!TEST_DB_URL) return;
    // Safety guard: never accidentally execute integration setup against production labportal
    if (!isDisposableTestDatabase(TEST_DB_URL)) {
      throw new Error('Refusing to run integration tests on non-disposable DATABASE_URL');
    }

    const serverRoot = path.resolve(__dirname, '../../..');
    const distRoot = path.join(serverRoot, 'dist');
    if (!existsSync(path.join(distRoot, 'modules', 'language-games', 'language-games.module.js'))) {
      throw new Error(
        `Missing compiled server dist under ${distRoot}; run npm run build --workspace=@lab/server first`,
      );
    }

    // Create synthetic fixture files outside repo
    tempRoot = mkdtempSync(path.join(os.tmpdir(), 'lg-it-storage-'));
    const pkgDir = path.join(tempRoot, 'synth-de-suite');
    outsideDir = mkdtempSync(path.join(os.tmpdir(), 'lg-it-outside-'));
    writeFileSync(path.join(outsideDir, 'secret.txt'), 'OUTSIDE_SECRET_CONTENT', 'utf8');

    mkdirSync(path.join(pkgDir, 'site', 'games'), { recursive: true });
    mkdirSync(path.join(pkgDir, 'site', '_next', 'static', 'chunks'), { recursive: true });
    mkdirSync(path.join(pkgDir, 'bcdn', 'game-images'), { recursive: true });
    mkdirSync(path.join(pkgDir, 'bcdn', 'word-images'), { recursive: true });
    mkdirSync(path.join(pkgDir, 'data'), { recursive: true });

    writeFileSync(path.join(pkgDir, '.env'), 'SECRET=leak', 'utf8');
    writeFileSync(path.join(pkgDir, 'serve.py'), 'print("no")', 'utf8');
    try {
      symlinkSync(outsideDir, path.join(pkgDir, 'outside-escape'), 'junction');
    } catch {
      // Ignore if environment forbids junction creation
    }

    writeFileSync(
      path.join(pkgDir, 'site', 'games', 'artikel-drop.html'),
      `<!doctype html><html><head><title>Artikel Drop</title><script>window.__GG_NEXT_BASE="/_next";window.__GG_BCDN="/_bcdn";</script><script src="/offline_db.js"></script><link rel="stylesheet" href="/_next/static/chunks/app.css"></head><body><div id="game">Artikel</div><script src="/_next/static/chunks/main.js"></script></body></html>`,
      'utf8',
    );
    writeFileSync(
      path.join(pkgDir, 'site', 'games', 'static-mini.html'),
      '<!doctype html><html><head><title>Mini Static</title></head><body><h1>Mini</h1></body></html>',
      'utf8',
    );
    writeFileSync(
      path.join(pkgDir, 'site', 'games', 'draft-game.html'),
      '<!doctype html><html><body>Draft</body></html>',
      'utf8',
    );
    writeFileSync(path.join(pkgDir, 'site', '_next', 'static', 'chunks', 'main.js'), 'window.__LOADED=true;', 'utf8');
    writeFileSync(path.join(pkgDir, 'site', '_next', 'static', 'chunks', 'app.css'), 'body{margin:0}', 'utf8');
    const pngBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    writeFileSync(path.join(pkgDir, 'bcdn', 'game-images', 'artikel.png'), pngBytes);
    writeFileSync(path.join(pkgDir, 'bcdn', 'word-images', 'hund.webp'), Buffer.from('RIFFWEBP'));
    writeFileSync(
      path.join(pkgDir, 'data', 'words.json'),
      JSON.stringify([
        { id: 1, de: 'Hund', article: 'der', is_hidden: null },
        { id: 2, de: 'Katze', article: 'die', is_hidden: false },
        { id: 3, de: 'Hidden', article: 'das', is_hidden: true },
      ]),
      'utf8',
    );

    prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL } } });
    await prisma.$connect();
    await cleanupSeededRows(prisma, ids);

    await prisma.user.createMany({
      data: [
        {
          id: ids.teacherId,
          serviceNumber: 'LG_TEACHER_01',
          fullName: 'LG Teacher',
          role: UserRole.TEACHER,
          passwordHash: 'hash',
          active: true,
        },
        {
          id: ids.studentId,
          serviceNumber: 'LG_STUDENT_01',
          fullName: 'LG Student',
          role: UserRole.STUDENT,
          passwordHash: 'hash',
          active: true,
        },
        {
          id: ids.otherStudentId,
          serviceNumber: 'LG_STUDENT_02',
          fullName: 'LG Student Two',
          role: UserRole.STUDENT,
          passwordHash: 'hash',
          active: true,
        },
      ],
    });

    await prisma.station.createMany({
      data: [
        {
          id: ids.stationId,
          machineGuid: 'lg-it-guid-01',
          hostname: 'lg-it-pc01',
          macs: ['AA:BB:CC:DD:EE:01'],
          currentUserId: ids.studentId,
        },
        {
          id: ids.guestStationId,
          machineGuid: 'lg-it-guid-02',
          hostname: 'lg-it-pc02',
          macs: ['AA:BB:CC:DD:EE:02'],
          currentUserId: null,
        },
      ],
    });

    await prisma.languageGamePackage.create({
      data: {
        id: ids.pubPkgId,
        key: 'lg-it-pub-suite',
        title: 'Synthetic German Suite',
        languageCode: 'de',
        storageRootKey: 'synth-de-suite',
        status: 'PUBLISHED',
        metadata: { runtimeMode: 'nextjs-bundle' },
      },
    });
    await prisma.languageGamePackage.create({
      data: {
        id: ids.draftPkgId,
        key: 'lg-it-draft-suite',
        title: 'Draft Suite',
        languageCode: 'de',
        storageRootKey: 'synth-de-suite',
        status: 'DRAFT',
      },
    });
    await prisma.languageGamePackage.createMany({
      data: [
        {
          id: ids.esPkg1Id,
          key: 'lg-it-es-suite-1',
          title: 'Spanish Verbs Suite',
          languageCode: 'es',
          storageRootKey: 'synth-de-suite',
          status: 'PUBLISHED',
        },
        {
          id: ids.esPkg2Id,
          key: 'lg-it-es-suite-2',
          title: 'Spanish Travel Suite',
          languageCode: 'SPA',
          storageRootKey: 'synth-de-suite',
          status: 'PUBLISHED',
        },
      ],
    });

    await prisma.languageGameCategory.createMany({
      data: [
        { id: ids.catNounsId, key: 'lg-it-nouns', name: 'Nouns', sortOrder: 1 },
        { id: ids.catVerbsId, key: 'lg-it-verbs', name: 'Verbs', sortOrder: 2 },
        { id: ids.catTravelId, key: 'lg-it-travel', name: 'Travel', sortOrder: 3 },
      ],
    });

    await prisma.languageGame.createMany({
      data: [
        {
          id: ids.pubGameId,
          packageId: ids.pubPkgId,
          slug: 'lg-it-artikel-drop',
          gameType: 'artikel-drop',
          title: 'Artikel Drop',
          description: 'Master der/die/das articles',
          languageCode: 'de',
          cefrLevel: 'A1-B1',
          thumbnailAssetPath: 'bcdn/game-images/artikel.png',
          entryHtmlPath: 'site/games/artikel-drop.html',
          status: 'PUBLISHED',
          sortOrder: 1,
          publishedAt: new Date(),
        },
        {
          id: ids.staticGameId,
          packageId: ids.pubPkgId,
          slug: 'lg-it-static-mini',
          gameType: 'mini',
          title: 'Mini Static Game',
          description: 'Static fixture',
          languageCode: 'de',
          cefrLevel: 'A1',
          entryHtmlPath: 'site/games/static-mini.html',
          status: 'PUBLISHED',
          sortOrder: 2,
          publishedAt: new Date(),
        },
        {
          id: ids.draftGameId,
          packageId: ids.pubPkgId,
          slug: 'lg-it-draft-game',
          gameType: 'draft',
          title: 'Unpublished Draft Game',
          languageCode: 'de',
          entryHtmlPath: 'site/games/draft-game.html',
          status: 'DRAFT',
          sortOrder: 3,
        },
        {
          id: ids.archivedGameId,
          packageId: ids.pubPkgId,
          slug: 'lg-it-archived-game',
          gameType: 'archived',
          title: 'Archived Game',
          languageCode: 'de',
          entryHtmlPath: 'site/games/draft-game.html',
          status: 'ARCHIVED',
          sortOrder: 4,
        },
        {
          id: ids.pkgDraftGameId,
          packageId: ids.draftPkgId,
          slug: 'lg-it-pkg-draft-game',
          gameType: 'pkg-draft',
          title: 'Game In Draft Package',
          languageCode: 'de',
          entryHtmlPath: 'site/games/static-mini.html',
          status: 'PUBLISHED',
          sortOrder: 5,
        },
        {
          id: ids.esGame1Id,
          packageId: ids.esPkg1Id,
          slug: 'lg-it-es-verbo-sprint',
          gameType: 'quiz',
          title: 'Verbo Sprint',
          description: 'Spanish verbs practice',
          languageCode: 'es',
          cefrLevel: 'A1',
          entryHtmlPath: 'site/games/static-mini.html',
          status: 'PUBLISHED',
          sortOrder: 1,
          publishedAt: new Date(),
        },
        {
          id: ids.esGame2Id,
          packageId: ids.esPkg2Id,
          slug: 'lg-it-es-cafe-madrid',
          gameType: 'roleplay',
          title: 'Café Madrid',
          description: 'Spanish travel cafe',
          languageCode: 'SPA',
          cefrLevel: 'A2',
          entryHtmlPath: 'site/games/static-mini.html',
          status: 'PUBLISHED',
          sortOrder: 2,
          publishedAt: new Date(),
        },
        {
          id: ids.esDraftGameId,
          packageId: ids.esPkg2Id,
          slug: 'lg-it-es-draft',
          gameType: 'draft',
          title: 'Spanish Draft Game',
          languageCode: 'es',
          entryHtmlPath: 'site/games/draft-game.html',
          status: 'DRAFT',
          sortOrder: 3,
        },
      ],
    });

    await prisma.languageGameCategoryLink.createMany({
      data: [
        {
          gameId: ids.pubGameId,
          categoryId: ids.catNounsId,
          sortOrder: 1,
        },
        {
          gameId: ids.esGame1Id,
          categoryId: ids.catVerbsId,
          sortOrder: 1,
        },
        {
          gameId: ids.esGame1Id,
          categoryId: ids.catTravelId,
          sortOrder: 2,
        },
        {
          gameId: ids.esGame2Id,
          categoryId: ids.catTravelId,
          sortOrder: 1,
        },
      ],
    });

    const bootScriptPath = path.join(tempRoot, 'boot-integration-server.mjs');
    const distUrl = pathToUrl(distRoot);
    const nodeModulesUrl = pathToUrl(path.join(path.resolve(serverRoot, '../..'), 'node_modules'));
    const serverNodeModulesUrl = pathToUrl(path.join(serverRoot, 'node_modules'));

    writeFileSync(
      bootScriptPath,
      `
import ${JSON.stringify(`${nodeModulesUrl}/reflect-metadata/Reflect.js`)};
import { Module } from ${JSON.stringify(`${nodeModulesUrl}/@nestjs/common/index.js`)};
import { ConfigModule } from ${JSON.stringify(`${nodeModulesUrl}/@nestjs/config/dist/index.js`)};
import { NestFactory } from ${JSON.stringify(`${nodeModulesUrl}/@nestjs/core/index.js`)};
import { JwtService } from ${JSON.stringify(`${nodeModulesUrl}/@nestjs/jwt/dist/index.js`)};
import helmet from ${JSON.stringify(`${nodeModulesUrl}/helmet/index.cjs`)};
import { PrismaModule } from ${JSON.stringify(`${distUrl}/prisma/prisma.module.js`)};
import { AuditModule } from ${JSON.stringify(`${distUrl}/modules/audit/audit.module.js`)};
import { StationsModule } from ${JSON.stringify(`${distUrl}/modules/stations/stations.module.js`)};
import { AuthModule } from ${JSON.stringify(`${distUrl}/modules/auth/auth.module.js`)};
import { LanguageGamesModule } from ${JSON.stringify(`${distUrl}/modules/language-games/language-games.module.js`)};

class TestAppModule {}
Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      load: [() => ({
        NODE_ENV: 'test',
        PORT: 0,
        DATABASE_URL: process.env.DATABASE_URL,
        JWT_SECRET: process.env.JWT_SECRET,
        LAB_DATA_ROOT: process.env.LAB_DATA_ROOT,
        LANGUAGE_GAMES_STORAGE_ROOT: process.env.LANGUAGE_GAMES_STORAGE_ROOT,
      })],
    }),
    PrismaModule,
    AuditModule,
    StationsModule,
    AuthModule,
    LanguageGamesModule,
  ],
})(TestAppModule);

const app = await NestFactory.create(TestAppModule, { logger: ['error', 'warn'] });
app.enableCors((req, callback) => {
  const requestUrl = req.originalUrl ?? req.url ?? '';
  if (requestUrl.startsWith('/api/language-games/runtime/')) {
    callback(null, {
      origin: '*',
      credentials: false,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Accept',
        'Prefer',
        'Range',
        'Authorization',
        'apikey',
        'accept-profile',
        'content-profile',
        'x-client-info',
        'x-supabase-api-version',
        'x-upsert',
      ],
      exposedHeaders: ['Content-Range', 'Accept-Ranges', 'Content-Length'],
    });
    return;
  }
  if (req.headers.origin === 'null') {
    callback(null, { origin: false, credentials: false });
    return;
  }
  callback(null, { origin: true, credentials: true });
});
app.use(helmet());
app.setGlobalPrefix('api');
await app.listen(0, '127.0.0.1');
const baseUrl = await app.getUrl();
const jwt = app.get(JwtService);
const tokens = {
  baseUrl,
  studentToken: await jwt.signAsync({ sub: ${JSON.stringify(ids.studentId)}, role: 'STUDENT', serviceNumber: 'LG_STUDENT_01', kind: 'user' }),
  otherStudentToken: await jwt.signAsync({ sub: ${JSON.stringify(ids.otherStudentId)}, role: 'STUDENT', serviceNumber: 'LG_STUDENT_02', kind: 'user' }),
  teacherToken: await jwt.signAsync({ sub: ${JSON.stringify(ids.teacherId)}, role: 'TEACHER', serviceNumber: 'LG_TEACHER_01', kind: 'user' }),
  stationToken: await jwt.signAsync({ sub: ${JSON.stringify(ids.stationId)}, role: 'STATION', kind: 'station' }),
  guestStationToken: await jwt.signAsync({ sub: ${JSON.stringify(ids.guestStationId)}, role: 'STATION', kind: 'station' }),
};
process.stdout.write('READY:' + JSON.stringify(tokens) + '\\n');
process.stdin.resume();
process.on('SIGTERM', async () => { await app.close(); process.exit(0); });
`,
      'utf8',
    );
    void serverNodeModulesUrl;

    const testJwtSecret = 'integration-test-jwt-secret-min-32-chars-ok';
    const ready = await new Promise<{
      baseUrl: string;
      studentToken: string;
      otherStudentToken: string;
      teacherToken: string;
      stationToken: string;
      guestStationToken: string;
    }>((resolve, reject) => {
      const child = spawn(process.execPath, [bootScriptPath], {
        cwd: serverRoot,
        env: {
          ...process.env,
          DATABASE_URL: TEST_DB_URL,
          JWT_SECRET: testJwtSecret,
          LAB_DATA_ROOT: tempRoot,
          LANGUAGE_GAMES_STORAGE_ROOT: tempRoot,
        },
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      serverProc = child;

      let stderr = '';
      let stdout = '';
      const timer = setTimeout(() => {
        reject(new Error('Integration server boot timeout'));
      }, 15_000);

      child.stdout?.on('data', (chunk) => {
        stdout += chunk.toString();
        const line = stdout.split('\n').slice(0, -1).find((l) => l.startsWith('READY:'));
        if (line) {
          clearTimeout(timer);
          resolve(JSON.parse(line.slice('READY:'.length)));
        }
      });
      child.stderr?.on('data', (chunk) => {
        stderr += chunk.toString();
      });
      child.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`Integration server exited early (${code}). stderr=${stderr}`));
      });
    });

    baseUrl = ready.baseUrl;
    studentToken = ready.studentToken;
    otherStudentToken = ready.otherStudentToken;
    teacherToken = ready.teacherToken;
    stationToken = ready.stationToken;
    guestStationToken = ready.guestStationToken;
  }, 30_000);

  afterAll(async () => {
    if (serverProc) {
      serverProc.kill();
      serverProc = null;
    }
    if (prisma) {
      await cleanupSeededRows(prisma, ids);
      await prisma.$disconnect();
      prisma = null;
    }
    if (tempRoot) {
      rmSync(tempRoot, { recursive: true, force: true });
    }
    if (outsideDir) {
      rmSync(outsideDir, { recursive: true, force: true });
    }
  });

  it('enforces auth and PUBLISHED-only catalog visibility for students and stations vs includeDrafts for staff', async () => {
    const anonRes = await fetch(`${baseUrl}/api/language-games`);
    expect(anonRes.status).toBe(401);

    const stuRes = await fetch(`${baseUrl}/api/language-games?includeDrafts=true`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(stuRes.status).toBe(200);
    const stuBody = (await stuRes.json()) as any;
    expect(stuBody.available).toBe(true);
    expect(stuBody.studentSignedIn).toBe(true);
    const stuSlugs = stuBody.games.map((g: any) => g.slug);
    expect(stuSlugs).toContain('lg-it-artikel-drop');
    expect(stuSlugs).toContain('lg-it-static-mini');
    expect(stuSlugs).not.toContain('lg-it-draft-game');
    expect(stuSlugs).not.toContain('lg-it-archived-game');
    expect(stuSlugs).not.toContain('lg-it-pkg-draft-game');

    const teaRes = await fetch(`${baseUrl}/api/language-games?includeDrafts=true`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    expect(teaRes.status).toBe(200);
    const teaSlugs = ((await teaRes.json()) as any).games.map((g: any) => g.slug);
    expect(teaSlugs).toContain('lg-it-draft-game');
    expect(teaSlugs).toContain('lg-it-pkg-draft-game');
    expect(teaSlugs).not.toContain('lg-it-archived-game');
  });

  it('launches scoped runtime HTML, serves chunk/image/data endpoints, and blocks escapes/tampering', async () => {
    const thumbRes = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/thumbnail`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(thumbRes.status).toBe(200);
    expect(thumbRes.headers.get('content-type')).toBe('image/png');

    const launchRes = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/launch`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(launchRes.status).toBe(201);
    const launch = (await launchRes.json()) as { launchUrl: string; runtimeMode: string };
    expect(launch.runtimeMode).toBe('nextjs-bundle');
    expect(launch.launchUrl).not.toContain(studentToken);

    const token = decodeURIComponent(launch.launchUrl.split('/api/language-games/runtime/')[1]!.split('/')[0]!);

    // Fetch launched HTML without Bearer header (iframe behavior)
    const htmlRes = await fetch(`${baseUrl}${launch.launchUrl}`);
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get('x-frame-options')).toBeNull();
    expect(htmlRes.headers.get('cross-origin-resource-policy')).toBe('cross-origin');
    expect(htmlRes.headers.get('access-control-allow-origin')).toBe('*');
    const csp = htmlRes.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("frame-ancestors 'self' app: http: https:");
    const html = await htmlRes.text();
    expect(html).not.toContain('offline_db.js');
    expect(html).toContain(`/api/language-games/runtime/${encodeURIComponent(token)}/_next/static/chunks/main.js`);

    // Serve runtime JS chunk, proxied word image, and filtered dataset JSON
    const jsRes = await fetch(`${baseUrl}/api/language-games/runtime/${token}/_next/static/chunks/main.js`);
    expect(jsRes.status).toBe(200);
    expect(await jsRes.text()).toBe('window.__LOADED=true;');

    const imgRes = await fetch(
      `${baseUrl}/api/language-games/runtime/${token}/_next/image?url=${encodeURIComponent('/_bcdn/word-images/hund.webp')}`,
    );
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers.get('content-type')).toBe('image/webp');

    const wordsRes = await fetch(
      `${baseUrl}/api/language-games/runtime/${token}/rest/v1/words?or=(is_hidden.is.null,is_hidden.eq.false)&order=id.asc`,
    );
    expect(wordsRes.status).toBe(200);
    expect(await wordsRes.json()).toEqual([
      { id: 1, de: 'Hund', article: 'der', is_hidden: null },
      { id: 2, de: 'Katze', article: 'die', is_hidden: false },
    ]);

    // Security assertions: reject portal JWT as runtime token, blocked files, traversal, external image URL
    const jwtAsTokenRes = await fetch(
      `${baseUrl}/api/language-games/runtime/${encodeURIComponent(studentToken)}/site/games/artikel-drop.html`,
    );
    expect(jwtAsTokenRes.status).toBe(403);

    const pyRes = await fetch(`${baseUrl}/api/language-games/runtime/${token}/serve.py`);
    expect(pyRes.status).toBe(403);

    const dotEnvRes = await fetch(`${baseUrl}/api/language-games/runtime/${token}/.env`);
    expect(dotEnvRes.status).toBe(403);

    const escapeRes = await fetch(`${baseUrl}/api/language-games/runtime/${token}/outside-escape/secret.txt`);
    expect([403, 404]).toContain(escapeRes.status);

    const extImgRes = await fetch(
      `${baseUrl}/api/language-games/runtime/${token}/_next/image?url=${encodeURIComponent('https://image.tmdb.org/t/p/w185/x.jpg')}`,
    );
    expect(extImgRes.status).toBe(403);

    // Sibling HTML in shared package is denied when using token minted for artikel-drop
    const siblingHtmlRes = await fetch(
      `${baseUrl}/api/language-games/runtime/${token}/site/games/draft-game.html`,
    );
    expect(siblingHtmlRes.status).toBe(403);

    // GET launch is disallowed (POST only)
    const getLaunchRes = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/launch`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect([404, 405]).toContain(getLaunchRes.status);

    // Opaque null origin CORS works uncredentialed on runtime, denied on portal APIs
    const runtimePreflight = await fetch(
      `${baseUrl}/api/language-games/runtime/${token}/rest/v1/words`,
      {
        method: 'OPTIONS',
        headers: {
          Origin: 'null',
          'Access-Control-Request-Method': 'GET',
        },
      },
    );
    expect(runtimePreflight.status).toBe(204);
    expect(runtimePreflight.headers.get('access-control-allow-origin')).toBe('*');
    expect(runtimePreflight.headers.get('access-control-allow-credentials')).toBeNull();

    const portalNullOrigin = await fetch(`${baseUrl}/api/language-games`, {
      headers: { Authorization: `Bearer ${studentToken}`, Origin: 'null' },
    });
    expect(portalNullOrigin.headers.get('access-control-allow-origin')).toBeNull();
    expect(portalNullOrigin.headers.get('access-control-allow-credentials')).toBeNull();

    // Role enforcement + live revocation when teacher moves game back to DRAFT
    const stuPatch = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'DRAFT' }),
    });
    expect(stuPatch.status).toBe(403);

    const teaPatchDraft = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${teacherToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'DRAFT' }),
    });
    expect(teaPatchDraft.status).toBe(200);

    const revokedRes = await fetch(`${baseUrl}${launch.launchUrl}`);
    expect(revokedRes.status).toBe(403);

    // Restore PUBLISHED status
    const teaPatchPub = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/status`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${teacherToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'PUBLISHED' }),
    });
    expect(teaPatchPub.status).toBe(200);
  });

  it('persists student and station-student progress cleanly in PostgreSQL', async () => {
    const r1 = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        submissionId: 'it-sub-1',
        score: 140,
        totalQuestions: 10,
        correctAnswers: 9,
        wrongAnswers: 1,
        maxStreak: 6,
        durationSec: 40,
        difficulty: 'easy',
        mode: 'classic',
      }),
    });
    expect(r1.status).toBe(201);
    const b1 = (await r1.json()) as any;
    expect(b1.saved).toBe(true);
    expect(b1.deduplicated).toBe(false);
    expect(b1.progress.bestScore).toBe(140);

    // Submit second session through assigned station token
    const r2 = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stationToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        submissionId: 'it-sub-2',
        score: 95,
        totalQuestions: 8,
        correctAnswers: 6,
        wrongAnswers: 2,
        maxStreak: 4,
        durationSec: 25,
      }),
    });
    expect(r2.status).toBe(201);
    const b2 = (await r2.json()) as any;
    expect(b2.saved).toBe(true);
    expect(b2.progress).toMatchObject({
      sessionsCount: 2,
      bestScore: 140,
      lastScore: 95,
      totalQuestions: 18,
      correctAnswers: 15,
      wrongAnswers: 3,
      maxStreak: 6,
      totalDurationSec: 65,
    });

    // Unassigned station does not fail and does not write anonymous DB row
    const r3 = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${guestStationToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ submissionId: 'it-sub-guest', score: 50, totalQuestions: 5, correctAnswers: 4, wrongAnswers: 1 }),
    });
    expect(r3.status).toBe(201);
    expect(await r3.json()).toEqual({ saved: false, studentSignedIn: false, progress: null });

    // Invalid, missing, or oversized submissionId and oversized metadata are rejected (400)
    for (const invalidBody of [
      { score: 10 },
      { submissionId: '', score: 10 },
      { submissionId: '   ', score: 10 },
      { submissionId: 'bad/slash', score: 10 },
      { submissionId: 'x'.repeat(129), score: 10 },
      { submissionId: 'valid-id', score: 10, metadata: { padding: 'x'.repeat(9000) } },
    ]) {
      const badRes = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${studentToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invalidBody),
      });
      expect(badRes.status).toBe(400);
    }

    // Cannot submit progress against an unpublished draft game or spoof studentId/gameId in body
    const draftProgressRes = await fetch(`${baseUrl}/api/language-games/${ids.draftGameId}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ submissionId: 'it-draft-sub', score: 100 }),
    });
    expect(draftProgressRes.status).toBe(404);

    // Concurrent identical submissionIds: only ONE request increments sessionsCount (atomic Postgres claim)
    const concurrentSame = await Promise.all(
      Array.from({ length: 4 }).map(() =>
        fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${studentToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            submissionId: 'it-concurrent-same',
            studentId: ids.teacherId,
            gameId: ids.staticGameId,
            score: 160,
            totalQuestions: 5,
            correctAnswers: 5,
            wrongAnswers: 0,
            maxStreak: 5,
            durationSec: 20,
          }),
        }).then((r) => r.json() as Promise<any>),
      ),
    );
    expect(concurrentSame.every((r) => r.saved === true)).toBe(true);
    expect(concurrentSame.filter((r) => r.deduplicated === false)).toHaveLength(1);
    expect(concurrentSame.filter((r) => r.deduplicated === true)).toHaveLength(3);

    // Concurrent distinct submissionIds: BOTH are recorded without lost updates
    await Promise.all([
      fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: 'it-par-a', score: 170, totalQuestions: 2, correctAnswers: 2, wrongAnswers: 0, maxStreak: 2, durationSec: 10 }),
      }),
      fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: 'it-par-b', score: 180, totalQuestions: 2, correctAnswers: 2, wrongAnswers: 0, maxStreak: 2, durationSec: 10 }),
      }),
    ]);

    // Replay resistance beyond 20 sessions: record 22 distinct submissions, then replay the 1st -> must deduplicate!
    for (let i = 1; i <= 22; i += 1) {
      const rr = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: `it-ring-${i}`,
          score: 10,
          totalQuestions: 1,
          correctAnswers: 1,
          wrongAnswers: 0,
          maxStreak: 1,
          durationSec: 5,
        }),
      });
      expect(rr.status).toBe(201);
    }
    const afterRing = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId: 'it-ring-1',
        score: 9999,
        totalQuestions: 10,
        correctAnswers: 10,
        wrongAnswers: 0,
        maxStreak: 10,
        durationSec: 50,
      }),
    });
    const afterRingBody = (await afterRing.json()) as any;
    expect(afterRingBody.deduplicated).toBe(true);
    // Expected count so far: 2 (initial) + 1 (concurrent-same) + 2 (par) + 22 (ring) = 27
    expect(afterRingBody.progress.sessionsCount).toBe(27);
    expect(afterRingBody.progress.bestScore).toBe(180);

    // Execute the exact injected runtime HTML bridge script inside node:vm and
    // verify an in-game record_anonymous_game_session fetch posts a valid
    // session-complete event to window.parent that persists cleanly to Postgres
    const bridgeLaunchRes = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/launch`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(bridgeLaunchRes.status).toBe(201);
    const bridgeLaunch = (await bridgeLaunchRes.json()) as { launchUrl: string };
    const bridgeHtml = await (await fetch(`${baseUrl}${bridgeLaunch.launchUrl}`)).text();
    const scriptMatch = /<base [^>]+><script>([\s\S]*?)<\/script>/i.exec(bridgeHtml);
    expect(scriptMatch?.[1]).toBeTruthy();

    const postedMessages: Array<{ msg: unknown; targetOrigin: string }> = [];
    const sandboxWindow: Record<string, unknown> = {
      location: { protocol: 'http:', host: new URL(baseUrl).host },
      parent: {
        postMessage(msg: unknown, targetOrigin: string) {
          postedMessages.push({ msg, targetOrigin });
        },
      },
      fetch: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
    };
    sandboxWindow.window = sandboxWindow;
    const context = vm.createContext({
      window: sandboxWindow,
      document: { addEventListener: () => undefined },
      Response,
      Request,
      JSON,
      Number,
    });
    vm.runInContext(scriptMatch![1]!, context);

    await (sandboxWindow.fetch as (u: string, i: { method: string; body: string }) => Promise<unknown>)(
      '/rest/v1/rpc/record_anonymous_game_session',
      {
        method: 'POST',
        body: JSON.stringify({
          p_score: 210,
          p_total_questions: 12,
          p_correct_answers: 10,
          p_wrong_answers: 2,
          p_duration_seconds: 55,
          p_max_streak: 6,
          p_difficulty: 'hard',
          p_mode: 'blitz',
        }),
      },
    );
    expect(postedMessages).toHaveLength(1);
    const envelope = postedMessages[0]!.msg as {
      source: string;
      type: string;
      payload: Record<string, unknown>;
    };
    expect(envelope.source).toBe('lab-language-game');
    expect(envelope.type).toBe('session-complete');

    const r4 = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(envelope.payload),
    });
    expect(r4.status).toBe(201);
    const b4 = (await r4.json()) as any;
    expect(b4.progress).toMatchObject({
      sessionsCount: 28,
      bestScore: 210,
      lastScore: 210,
      maxStreak: 6,
      lastDifficulty: 'hard',
      lastMode: 'blitz',
    });

    // Duplicate delivery of the exact same submissionId must NOT inflate sessionsCount
    const r4Dup = await fetch(`${baseUrl}/api/language-games/${ids.pubGameId}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(envelope.payload),
    });
    expect(r4Dup.status).toBe(201);
    const b4Dup = (await r4Dup.json()) as any;
    expect(b4Dup.deduplicated).toBe(true);
    expect(b4Dup.progress.sessionsCount).toBe(28);
    expect(b4Dup.progress.bestScore).toBe(210);

    // Runtime REST endpoints reject arbitrary non-allowlisted tables
    const token = decodeURIComponent(bridgeLaunch.launchUrl.split('/api/language-games/runtime/')[1]!.split('/')[0]!);
    const forbiddenTableRes = await fetch(
      `${baseUrl}/api/language-games/runtime/${token}/rest/v1/users`,
    );
    expect(forbiddenTableRes.status).toBe(404);

    // Runtime token cannot authenticate portal endpoints (/api/language-games)
    const runtimeAsPortalRes = await fetch(`${baseUrl}/api/language-games`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(runtimeAsPortalRes.status).toBe(401);

    // Catalog includes updated persisted progress
    const listRes = await fetch(`${baseUrl}/api/language-games`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const listBody = (await listRes.json()) as any;
    const artikel = listBody.games.find((g: any) => g.id === ids.pubGameId);
    expect(artikel.progress.sessionsCount).toBe(28);
    expect(artikel.progress.bestScore).toBe(210);
  });

  it('separates German and Spanish games, normalizes aliases, scopes search/categories, groups multiple packages, and isolates student progress', async () => {
    // German query returns only German published games and German-only category counts
    const deRes = await fetch(`${baseUrl}/api/language-games?language=de`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(deRes.status).toBe(200);
    const deBody = (await deRes.json()) as any;
    expect(deBody.games.map((g: any) => g.slug)).toEqual(['lg-it-artikel-drop', 'lg-it-static-mini']);
    expect(deBody.games.every((g: any) => g.languageCode === 'de')).toBe(true);
    expect(deBody.categories.map((c: any) => `${c.key}:${c.gameCount}`)).toEqual(['lg-it-nouns:1']);

    // Spanish aliases ('es', 'spa', 'Spanish') normalize and group both Spanish packages together
    for (const langParam of ['es', 'spa', 'Spanish']) {
      const esRes = await fetch(`${baseUrl}/api/language-games?language=${encodeURIComponent(langParam)}`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      expect(esRes.status).toBe(200);
      const esBody = (await esRes.json()) as any;
      expect(esBody.games.map((g: any) => g.slug)).toEqual([
        'lg-it-es-verbo-sprint',
        'lg-it-es-cafe-madrid',
      ]);
      expect(esBody.games.every((g: any) => g.languageCode === 'es')).toBe(true);
      expect(esBody.categories.map((c: any) => `${c.key}:${c.gameCount}`)).toEqual([
        'lg-it-verbs:1',
        'lg-it-travel:2',
      ]);
    }

    // Combined language + search query scopes strictly to Spanish without matching German games
    const esSearchMadrid = await fetch(`${baseUrl}/api/language-games?language=es&q=Madrid`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(esSearchMadrid.status).toBe(200);
    const esMadridBody = (await esSearchMadrid.json()) as any;
    expect(esMadridBody.games.map((g: any) => g.slug)).toEqual(['lg-it-es-cafe-madrid']);

    const esSearchGerman = await fetch(`${baseUrl}/api/language-games?language=es&q=Artikel`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    expect(esSearchGerman.status).toBe(200);
    const esGermanBody = (await esSearchGerman.json()) as any;
    expect(esGermanBody.games).toHaveLength(0);

    // Student 1 records Spanish progress; Student 2 must not see Student 1's progress
    const saveEsRes = await fetch(`${baseUrl}/api/language-games/${ids.esGame1Id}/progress`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        submissionId: 'it-es-stu1-1',
        score: 215,
        totalQuestions: 10,
        correctAnswers: 10,
        wrongAnswers: 0,
        maxStreak: 10,
        durationSec: 30,
      }),
    });
    expect(saveEsRes.status).toBe(201);

    const stu1Es = (await (
      await fetch(`${baseUrl}/api/language-games?language=es`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      })
    ).json()) as any;
    const stu2Es = (await (
      await fetch(`${baseUrl}/api/language-games?language=es`, {
        headers: { Authorization: `Bearer ${otherStudentToken}` },
      })
    ).json()) as any;

    expect(stu1Es.games.find((g: any) => g.id === ids.esGame1Id)?.progress?.bestScore).toBe(215);
    expect(stu2Es.games.find((g: any) => g.id === ids.esGame1Id)?.progress).toBeNull();
  });
});

function pathToUrl(filePath: string): string {
  const normalized = path.resolve(filePath).replace(/\\/g, '/');
  return normalized.startsWith('/') ? `file://${normalized}` : `file:///${normalized}`;
}

interface IntegrationIds {
  teacherId: string;
  studentId: string;
  otherStudentId: string;
  stationId: string;
  guestStationId: string;
  pubPkgId: string;
  draftPkgId: string;
  esPkg1Id: string;
  esPkg2Id: string;
  catNounsId: string;
  catVerbsId: string;
  catTravelId: string;
  pubGameId: string;
  staticGameId: string;
  draftGameId: string;
  archivedGameId: string;
  pkgDraftGameId: string;
  esGame1Id: string;
  esGame2Id: string;
  esDraftGameId: string;
}

async function cleanupSeededRows(prisma: PrismaClient, ids: IntegrationIds) {
  await prisma.auditLog.deleteMany({
    where: {
      OR: [
        { actorId: { in: [ids.teacherId, ids.studentId, ids.otherStudentId] } },
        { stationId: { in: [ids.stationId, ids.guestStationId] } },
      ],
    },
  });
  await prisma.languageGameSubmission.deleteMany({
    where: { studentId: { in: [ids.studentId, ids.otherStudentId] } },
  });
  await prisma.languageGameProgress.deleteMany({
    where: { studentId: { in: [ids.studentId, ids.otherStudentId] } },
  });
  await prisma.languageGameCategoryLink.deleteMany({
    where: {
      gameId: {
        in: [
          ids.pubGameId,
          ids.staticGameId,
          ids.draftGameId,
          ids.archivedGameId,
          ids.pkgDraftGameId,
          ids.esGame1Id,
          ids.esGame2Id,
          ids.esDraftGameId,
        ],
      },
    },
  });
  await prisma.languageGame.deleteMany({
    where: {
      id: {
        in: [
          ids.pubGameId,
          ids.staticGameId,
          ids.draftGameId,
          ids.archivedGameId,
          ids.pkgDraftGameId,
          ids.esGame1Id,
          ids.esGame2Id,
          ids.esDraftGameId,
        ],
      },
    },
  });
  await prisma.languageGameCategory.deleteMany({
    where: { id: { in: [ids.catNounsId, ids.catVerbsId, ids.catTravelId] } },
  });
  await prisma.languageGamePackage.deleteMany({
    where: { id: { in: [ids.pubPkgId, ids.draftPkgId, ids.esPkg1Id, ids.esPkg2Id] } },
  });
  await prisma.station.deleteMany({
    where: { id: { in: [ids.stationId, ids.guestStationId] } },
  });
  await prisma.user.deleteMany({
    where: { id: { in: [ids.teacherId, ids.studentId, ids.otherStudentId] } },
  });
}
