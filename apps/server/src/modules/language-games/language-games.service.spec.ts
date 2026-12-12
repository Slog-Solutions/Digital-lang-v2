import { ForbiddenException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { UserRole } from '@lab/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { JwtPayload } from '../auth/auth.service';
import { LanguageGamesService } from './language-games.service';

const tempDirs: string[] = [];

function makeTempFixture(): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lg-service-spec-'));
  tempDirs.push(root);
  const pkgRoot = path.join(root, 'synth-pkg');
  mkdirSync(path.join(pkgRoot, 'site', 'games'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'bcdn', 'game-images'), { recursive: true });
  mkdirSync(path.join(pkgRoot, 'data'), { recursive: true });
  writeFileSync(
    path.join(pkgRoot, 'site', 'games', 'artikel-drop.html'),
    '<html><head><script src="/offline_db.js"></script></head><body><script src="/_next/static/a.js"></script></body></html>',
    'utf8',
  );
  writeFileSync(path.join(pkgRoot, 'site', 'games', 'draft-game.html'), '<html><body>draft</body></html>', 'utf8');
  writeFileSync(path.join(pkgRoot, 'bcdn', 'game-images', 'thumb.jpg'), Buffer.from([0xff, 0xd8, 0xff]));
  writeFileSync(path.join(pkgRoot, 'data', 'words.json'), JSON.stringify([{ id: 1, de: 'Haus', en: 'house' }]), 'utf8');
  return root;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0, tempDirs.length)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function createMocks(storageRoot: string | undefined) {
  const prisma = {
    languageGameCategory: { findMany: vi.fn().mockResolvedValue([]) },
    languageGame: {
      findMany: vi.fn().mockResolvedValue([]),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    languageGameCategoryLink: { findMany: vi.fn().mockResolvedValue([]) },
    languageGameProgress: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $queryRaw: vi.fn(),
    $transaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) => fn(prisma)),
  } as any;

  const audit = { log: vi.fn().mockResolvedValue(undefined) } as any;
  const stations = { findById: vi.fn().mockResolvedValue(null) } as any;
  const config = {
    get: vi.fn((key: string) => {
      if (key === 'LANGUAGE_GAMES_STORAGE_ROOT') return storageRoot;
      if (key === 'JWT_SECRET') return 'test-jwt-secret-at-least-32-characters-ok';
      return undefined;
    }),
  } as any;

  const service = new LanguageGamesService(prisma, audit, stations, config);
  return { service, prisma, audit, stations };
}

describe('LanguageGamesService', () => {
  const student: JwtPayload = { sub: 'stu-1', role: UserRole.STUDENT, serviceNumber: 'S001', kind: 'user' };
  const teacher: JwtPayload = { sub: 'tea-1', role: UserRole.TEACHER, serviceNumber: 'T001', kind: 'user' };
  const station: JwtPayload = { sub: 'sta-1', role: 'STATION', serviceNumber: 'STATION', kind: 'station' };

  it('ignores includeDrafts for students/stations and honors it for teachers', async () => {
    const root = makeTempFixture();
    const { service, prisma, stations } = createMocks(root);
    stations.findById.mockResolvedValue({ id: 'sta-1', currentUserId: 'stu-9' });

    await service.listGames({ includeDrafts: true }, student);
    expect(prisma.languageGame.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'PUBLISHED',
          package: { status: 'PUBLISHED' },
        }),
      }),
    );

    await service.listGames({ includeDrafts: true }, station);
    expect(prisma.languageGame.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'PUBLISHED',
          package: { status: 'PUBLISHED' },
        }),
      }),
    );

    await service.listGames({ includeDrafts: true }, teacher);
    expect(prisma.languageGame.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: { not: 'ARCHIVED' },
          package: { status: { not: 'ARCHIVED' } },
        }),
      }),
    );
  });

  it('reports unavailable storage without failing catalog requests and blocks launch cleanly', async () => {
    const { service, prisma } = createMocks(undefined);
    const list = await service.listGames({}, student);
    expect(list.available).toBe(false);
    expect(list.unavailableReason).toBeTruthy();

    prisma.languageGame.findFirst.mockResolvedValue({
      id: 'g-1',
      packageId: 'p-1',
      slug: 'artikel-drop',
      gameType: 'artikel-drop',
      title: 'Artikel Drop',
      description: null,
      languageCode: 'de',
      cefrLevel: 'A1',
      thumbnailAssetPath: 'bcdn/game-images/thumb.jpg',
      entryHtmlPath: 'site/games/artikel-drop.html',
      mobileFriendly: true,
      status: 'PUBLISHED',
      sortOrder: 1,
      publishedAt: new Date(),
      package: { id: 'p-1', key: 'synth-pkg', title: 'Suite', storageRootKey: 'synth-pkg', status: 'PUBLISHED' },
      categories: [],
      _count: { assets: 1 },
    });

    await expect(service.createLaunchSession('g-1', student)).rejects.toThrow(ServiceUnavailableException);
  });

  it('mints scoped launch token, serves runtime content, and revokes when unpublished', async () => {
    const root = makeTempFixture();
    const { service, prisma, audit } = createMocks(root);

    const gameRow = {
      id: 'g-1',
      packageId: 'p-1',
      slug: 'artikel-drop',
      gameType: 'artikel-drop',
      title: 'Artikel Drop',
      description: 'Test',
      languageCode: 'de',
      cefrLevel: 'A1',
      thumbnailAssetPath: 'bcdn/game-images/thumb.jpg',
      entryHtmlPath: 'site/games/artikel-drop.html',
      mobileFriendly: true,
      status: 'PUBLISHED',
      sortOrder: 1,
      publishedAt: new Date(),
      package: {
        id: 'p-1',
        key: 'synth-pkg',
        title: 'Suite',
        storageRootKey: 'synth-pkg',
        status: 'PUBLISHED',
        metadata: { runtimeMode: 'nextjs-bundle' },
      },
      categories: [],
      _count: { assets: 1 },
    };
    prisma.languageGame.findFirst.mockResolvedValue(gameRow);

    const launch = await service.createLaunchSession('g-1', student);
    expect(launch.runtimeMode).toBe('nextjs-bundle');
    expect(launch.launchUrl).toContain('/api/language-games/runtime/');
    expect(launch.launchUrl).toContain('/site/games/artikel-drop.html');
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ actorId: 'stu-1', action: 'language_game.launched' }),
    );

    const token = decodeURIComponent(launch.launchUrl.split('/api/language-games/runtime/')[1]!.split('/')[0]!);
    const htmlRes = await service.handleRuntimeRequest({
      token,
      wildcardPath: 'site/games/artikel-drop.html',
      method: 'GET',
      query: {},
    });
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.body).not.toContain('offline_db.js');
    expect(htmlRes.body).toContain(token);

    const dataRes = await service.handleRuntimeRequest({
      token,
      wildcardPath: 'rest/v1/words',
      method: 'GET',
      query: { de: 'eq.Haus' },
    });
    expect(dataRes.status).toBe(200);
    expect(JSON.parse(dataRes.body ?? '[]')).toHaveLength(1);

    // Token minted for artikel-drop cannot fetch sibling HTML files inside the shared package
    await expect(
      service.handleRuntimeRequest({
        token,
        wildcardPath: 'site/games/draft-game.html',
        method: 'GET',
        query: {},
      }),
    ).rejects.toThrow(ForbiddenException);

    // Unpublish game immediately invalidates previously minted runtime tokens
    prisma.languageGame.findFirst.mockResolvedValue({ ...gameRow, status: 'DRAFT' });
    await expect(
      service.handleRuntimeRequest({
        token,
        wildcardPath: 'site/games/artikel-drop.html',
        method: 'GET',
        query: {},
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('aggregates student progress across sessions without overwriting a higher bestScore', async () => {
    const root = makeTempFixture();
    const { service, prisma, stations } = createMocks(root);

    prisma.languageGame.findFirst.mockResolvedValue({
      id: 'g-1',
      packageId: 'p-1',
      slug: 'artikel-drop',
      status: 'PUBLISHED',
      package: { id: 'p-1', key: 'synth-pkg', title: 'Suite', storageRootKey: 'synth-pkg', status: 'PUBLISHED' },
      categories: [],
      _count: { assets: 1 },
    });

    // Unassigned station returns saved=false without writing DB
    const guestRes = await service.recordProgress(
      'g-1',
      { submissionId: 'sub-0', score: 50, totalQuestions: 5, correctAnswers: 4, wrongAnswers: 1, maxStreak: 3, durationSec: 25 },
      station,
    );
    expect(guestRes).toEqual({ saved: false, studentSignedIn: false, progress: null });

    // Assigned station resolves student via StationsService and creates then updates progress
    stations.findById.mockResolvedValue({ id: 'sta-1', currentUserId: 'stu-9' });
    prisma.$queryRaw
      .mockResolvedValueOnce([{ id: 'claim-1' }])
      .mockResolvedValueOnce([
        {
          id: 'prog-1',
          studentId: 'stu-9',
          gameId: 'g-1',
          sessionsCount: 1,
          bestScore: 120,
          lastScore: 120,
          totalQuestions: 10,
          correctAnswers: 9,
          wrongAnswers: 1,
          maxStreak: 7,
          totalDurationSec: 45,
          lastDifficulty: 'medium',
          lastMode: 'timed',
          lastPlayedAt: new Date('2026-12-07T06:00:00Z'),
        },
      ]);

    const first = await service.recordProgress(
      'g-1',
      {
        submissionId: 'sub-1',
        score: 120,
        totalQuestions: 10,
        correctAnswers: 9,
        wrongAnswers: 1,
        maxStreak: 7,
        durationSec: 45,
        difficulty: 'medium',
        mode: 'timed',
      },
      station,
    );
    expect(first.saved).toBe(true);
    expect(first.deduplicated).toBe(false);
    expect(first.progress?.bestScore).toBe(120);

    // Lower score second round keeps bestScore=120 and accumulates counts
    prisma.$queryRaw
      .mockResolvedValueOnce([{ id: 'claim-2' }])
      .mockResolvedValueOnce([
        {
          id: 'prog-1',
          studentId: 'stu-9',
          gameId: 'g-1',
          sessionsCount: 2,
          bestScore: 120,
          lastScore: 80,
          totalQuestions: 18,
          correctAnswers: 15,
          wrongAnswers: 3,
          maxStreak: 7,
          totalDurationSec: 75,
          lastDifficulty: 'medium',
          lastMode: 'timed',
          lastPlayedAt: new Date('2026-12-07T06:05:00Z'),
        },
      ]);

    const second = await service.recordProgress(
      'g-1',
      {
        submissionId: 'sub-2',
        score: 80,
        totalQuestions: 8,
        correctAnswers: 6,
        wrongAnswers: 2,
        maxStreak: 4,
        durationSec: 30,
      },
      station,
    );
    expect(second.progress?.sessionsCount).toBe(2);
    expect(second.progress?.bestScore).toBe(120);
    expect(second.progress?.lastScore).toBe(80);
    expect(second.progress?.totalQuestions).toBe(18);
    expect(second.progress?.correctAnswers).toBe(15);
    expect(second.progress?.wrongAnswers).toBe(3);
    expect(second.progress?.maxStreak).toBe(7);
    expect(second.progress?.totalDurationSec).toBe(75);

    // Duplicate delivery of sub-2 yields 0 claimed rows and reads existing progress unchanged
    prisma.$queryRaw.mockResolvedValueOnce([]);
    prisma.languageGameProgress.findUnique.mockResolvedValueOnce({
      id: 'prog-1',
      studentId: 'stu-9',
      gameId: 'g-1',
      sessionsCount: 2,
      bestScore: 120,
      lastScore: 80,
      totalQuestions: 18,
      correctAnswers: 15,
      wrongAnswers: 3,
      maxStreak: 7,
      totalDurationSec: 75,
      lastDifficulty: 'medium',
      lastMode: 'timed',
      lastPlayedAt: new Date('2026-12-07T06:05:00Z'),
    });
    const duplicate = await service.recordProgress(
      'g-1',
      {
        submissionId: 'sub-2',
        score: 80,
        totalQuestions: 8,
        correctAnswers: 6,
        wrongAnswers: 2,
        maxStreak: 4,
        durationSec: 30,
      },
      station,
    );
    expect(duplicate.saved).toBe(true);
    expect(duplicate.deduplicated).toBe(true);
    expect(duplicate.progress?.sessionsCount).toBe(2);
  });

  it('rejects hidden draft games from students cleanly with NotFoundException', async () => {
    const root = makeTempFixture();
    const { service, prisma } = createMocks(root);
    prisma.languageGame.findFirst.mockResolvedValue(null);

    await expect(service.getGame('draft-game', true, student)).rejects.toThrow(NotFoundException);
  });

  it('scopes language + search queries via AND without clobbering OR and normalizes returned languageCode', async () => {
    const root = makeTempFixture();
    const { service, prisma } = createMocks(root);
    prisma.languageGameCategory.findMany.mockResolvedValue([
      { id: 'c1', key: 'verbs', name: 'Verbs', description: null, sortOrder: 1 },
    ]);
    prisma.languageGameCategoryLink.findMany.mockResolvedValue([{ categoryId: 'c1' }]);
    prisma.languageGame.findMany.mockResolvedValue([
      {
        id: 'g-es-1',
        packageId: 'p-es-1',
        slug: 'spanish-verbo-sprint',
        gameType: 'quiz',
        title: 'Verbo Sprint',
        description: 'Spanish verb game',
        languageCode: 'SPA',
        cefrLevel: 'A1',
        thumbnailAssetPath: null,
        mobileFriendly: true,
        status: 'PUBLISHED',
        sortOrder: 1,
        publishedAt: new Date('2026-12-10T00:00:00Z'),
        package: { key: 'spanish-suite', languageCode: 'es' },
        categories: [
          { category: { id: 'c1', key: 'verbs', name: 'Verbs', description: null, sortOrder: 1 } },
        ],
        progress: [],
      },
    ]);

    const res = await service.listGames({ language: 'spa', q: 'verbo' }, student);
    expect(res.games).toHaveLength(1);
    expect(res.games[0]?.languageCode).toBe('es');
    expect(res.categories).toEqual([
      { id: 'c1', key: 'verbs', name: 'Verbs', description: null, sortOrder: 1, gameCount: 1 },
    ]);

    expect(prisma.languageGame.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'PUBLISHED',
          package: { status: 'PUBLISHED' },
          AND: expect.arrayContaining([
            expect.objectContaining({
              OR: expect.arrayContaining([
                expect.objectContaining({ languageCode: { in: expect.arrayContaining(['es', 'spa']), mode: 'insensitive' } }),
              ]),
            }),
            expect.objectContaining({
              OR: expect.arrayContaining([
                { title: { contains: 'verbo', mode: 'insensitive' } },
              ]),
            }),
          ]),
        }),
      }),
    );
  });
});
