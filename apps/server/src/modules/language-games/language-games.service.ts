import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  UserRole,
  expandLanguageGameCodeVariants,
  normalizeLanguageGameCode,
  type LanguageGameCategoryView,
  type LanguageGameDetailView,
  type LanguageGameLaunchResponse,
  type LanguageGameListResponse,
  type LanguageGameProgressResponse,
  type LanguageGameProgressView,
  type LanguageGameStatusName,
  type LanguageGameSummaryView,
  type LanguageGamesQuery,
  type RecordLanguageGameProgressDto,
  deriveGameScoreDisplayKind,
} from '@lab/shared';
import type { Prisma } from '../../../generated/prisma';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { JwtPayload } from '../auth/auth.service';
import { StationsService } from '../stations/stations.service';
import {
  mintLanguageGameRuntimeToken,
  verifyLanguageGameRuntimeToken,
} from './language-games.runtime-token';
import {
  parseLaunchQuery,
  parseRuntimeCompat,
  parseRuntimeProgressConfig,
} from './language-games.progress-adapters';
import {
  adaptGameHtmlForRuntime,
  inspectLanguageGamesStorage,
  queryPackageDataTable,
  resolvePackageRoot,
  resolveProxiedImage,
  resolveRuntimeStaticFile,
  resolveSafePackageFile,
  type RuntimeHttpResponse,
  type SafeResolvedFile,
} from './language-games.storage';

interface CallerContext {
  isStaff: boolean;
  studentId: string | null;
  stationId: string | null;
}

@Injectable()
export class LanguageGamesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly stations: StationsService,
    private readonly config: ConfigService,
  ) {}

  private storageRoot(): string | undefined {
    return this.config.get<string>('LANGUAGE_GAMES_STORAGE_ROOT') ?? process.env.LANGUAGE_GAMES_STORAGE_ROOT;
  }

  private jwtSecret(): string {
    const secret = this.config.get<string>('JWT_SECRET') ?? process.env.JWT_SECRET;
    if (!secret) {
      throw new InternalServerErrorException('JWT_SECRET is not configured');
    }
    return secret;
  }

  private async resolveCaller(user?: JwtPayload): Promise<CallerContext> {
    const isStaff = user?.role === UserRole.ADMIN || user?.role === UserRole.TEACHER;
    if (!user) return { isStaff: false, studentId: null, stationId: null };

    if (user.kind === 'station') {
      const station = await this.stations.findById(user.sub);
      return {
        isStaff: false,
        studentId: station?.currentUserId ?? null,
        stationId: user.sub,
      };
    }

    return {
      isStaff,
      studentId: user.role === UserRole.STUDENT ? user.sub : null,
      stationId: null,
    };
  }

  private buildLanguageWhere(rawLanguage: string): Prisma.LanguageGameWhereInput {
    const canonical = normalizeLanguageGameCode(rawLanguage);
    const variants = expandLanguageGameCodeVariants(canonical);
    return {
      OR: [
        { languageCode: { in: variants, mode: 'insensitive' } },
        ...(canonical.length === 2
          ? [{ languageCode: { startsWith: `${canonical}-`, mode: 'insensitive' as const } }]
          : []),
      ],
    };
  }

  async listGames(query: LanguageGamesQuery, user?: JwtPayload): Promise<LanguageGameListResponse> {
    const caller = await this.resolveCaller(user);
    const includeDrafts = Boolean(query.includeDrafts) && caller.isStaff;
    const storage = inspectLanguageGamesStorage(this.storageRoot());

    const visibilityWhere: Prisma.LanguageGameWhereInput = includeDrafts
      ? { status: { not: 'ARCHIVED' }, package: { status: { not: 'ARCHIVED' } } }
      : { status: 'PUBLISHED', package: { status: 'PUBLISHED' } };

    const languageWhere = query.language ? this.buildLanguageWhere(query.language) : undefined;
    const andClauses: Prisma.LanguageGameWhereInput[] = [];
    if (languageWhere) {
      andClauses.push(languageWhere);
    }

    const where: Prisma.LanguageGameWhereInput = { ...visibilityWhere };
    if (query.category) {
      where.categories = { some: { category: { key: query.category } } };
    }
    if (query.level) {
      where.cefrLevel = { contains: query.level, mode: 'insensitive' };
    }
    if (query.q) {
      andClauses.push({
        OR: [
          { title: { contains: query.q, mode: 'insensitive' } },
          { description: { contains: query.q, mode: 'insensitive' } },
          { slug: { contains: query.q, mode: 'insensitive' } },
        ],
      });
    }
    if (andClauses.length > 0) {
      where.AND = andClauses;
    }

    const [categories, games, categoryCountLinks] = await Promise.all([
      this.prisma.languageGameCategory.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      }),
      this.prisma.languageGame.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
        include: {
          package: { select: { id: true, key: true, title: true, languageCode: true, metadata: true } },
          categories: {
            orderBy: { sortOrder: 'asc' },
            include: { category: true },
          },
          progress: caller.studentId
            ? { where: { studentId: caller.studentId }, take: 1 }
            : false,
        },
      }),
      this.prisma.languageGameCategoryLink.findMany({
        where: {
          game: {
            ...visibilityWhere,
            ...(languageWhere ?? {}),
          },
        },
        select: { categoryId: true },
      }),
    ]);

    const countByCategory = new Map<string, number>();
    for (const link of categoryCountLinks) {
      countByCategory.set(link.categoryId, (countByCategory.get(link.categoryId) ?? 0) + 1);
    }

    const mappedCategories: LanguageGameCategoryView[] = categories
      .filter((c) => includeDrafts || (countByCategory.get(c.id) ?? 0) > 0)
      .map((c) => ({
        id: c.id,
        key: c.key,
        name: c.name,
        description: c.description,
        sortOrder: c.sortOrder,
        gameCount: countByCategory.get(c.id) ?? 0,
      }));

    return {
      available: storage.available,
      unavailableReason: storage.unavailableReason,
      studentSignedIn: Boolean(caller.studentId),
      categories: mappedCategories,
      games: games.map((g) => this.mapGameSummary(g)),
    };
  }

  async getGame(
    idOrSlug: string,
    includeDraftsRequested: boolean,
    user?: JwtPayload,
  ): Promise<LanguageGameDetailView> {
    const caller = await this.resolveCaller(user);
    const includeDrafts = includeDraftsRequested && caller.isStaff;

    const game = await this.findVisibleGameOrThrow(idOrSlug, includeDrafts, caller.isStaff, caller.studentId);
    const packageAvailable = this.checkEntryExists(game.package.storageRootKey, game.entryHtmlPath);

    return {
      ...this.mapGameSummary(game),
      entryHtmlPath: game.entryHtmlPath,
      thumbnailAssetPath: game.thumbnailAssetPath,
      externalDependencies: Array.isArray(game.externalDependencies)
        ? game.externalDependencies.filter((d): d is string => typeof d === 'string')
        : [],
      assetCount: game._count.assets,
      metadata:
        game.metadata && typeof game.metadata === 'object' && !Array.isArray(game.metadata)
          ? (game.metadata as Record<string, unknown>)
          : null,
      packageTitle: game.package.title,
      packageAvailable,
    };
  }

  async updateGameStatus(
    idOrSlug: string,
    status: LanguageGameStatusName,
    actor: JwtPayload,
  ): Promise<LanguageGameSummaryView> {
    const existing = await this.prisma.languageGame.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      select: { id: true, slug: true, status: true, publishedAt: true },
    });
    if (!existing) {
      throw new NotFoundException('Language game not found');
    }

    const updated = await this.prisma.languageGame.update({
      where: { id: existing.id },
      data: {
        status,
        publishedAt: status === 'PUBLISHED' ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
      },
      include: {
        package: { select: { id: true, key: true, title: true, metadata: true } },
        categories: {
          orderBy: { sortOrder: 'asc' },
          include: { category: true },
        },
      },
    });

    await this.audit.log({
      actorId: actor.sub,
      action: 'language_game.status_updated',
      detail: {
        gameId: existing.id,
        slug: existing.slug,
        previousStatus: existing.status,
        nextStatus: status,
      },
    });

    return this.mapGameSummary(updated);
  }

  async resolveThumbnail(idOrSlug: string, user?: JwtPayload): Promise<SafeResolvedFile> {
    const caller = await this.resolveCaller(user);
    const game = await this.findVisibleGameOrThrow(idOrSlug, caller.isStaff, caller.isStaff, null);
    if (!game.thumbnailAssetPath) {
      throw new NotFoundException('Game thumbnail not available');
    }
    const pkgRoot = resolvePackageRoot(this.storageRoot(), game.package.storageRootKey);
    const file = resolveSafePackageFile(pkgRoot, game.thumbnailAssetPath);
    if (!file.mimeType.startsWith('image/')) {
      throw new ForbiddenException('Game thumbnail must be an image asset');
    }
    return file;
  }

  async createLaunchSession(idOrSlug: string, user?: JwtPayload): Promise<LanguageGameLaunchResponse> {
    const caller = await this.resolveCaller(user);
    const game = await this.findVisibleGameOrThrow(idOrSlug, caller.isStaff, caller.isStaff, null);

    const pkgRoot = resolvePackageRoot(this.storageRoot(), game.package.storageRootKey);
    resolveSafePackageFile(pkgRoot, game.entryHtmlPath);

    const { token, expiresAt } = mintLanguageGameRuntimeToken(
      {
        gameId: game.id,
        packageId: game.package.id,
        principalId: user?.sub ?? 'anonymous',
        role: user?.role ?? 'STATION',
      },
      this.jwtSecret(),
    );

    const entryPath = game.entryHtmlPath.replace(/^\/+/, '');
    // Static packages (e.g. Chinese games) need their source query (gameID, lang, theme, card);
    // it is a validated query string only and never part of the filesystem path.
    const launchQuery = parseLaunchQuery(game.metadata);
    const launchUrl = `/api/language-games/runtime/${encodeURIComponent(token)}/${entryPath}${launchQuery ? `?${launchQuery}` : ''}`;
    const runtimeMode = this.detectRuntimeMode(game.package.metadata, game.entryHtmlPath);

    await this.audit.log({
      actorId: caller.stationId ? null : (user?.sub ?? null),
      stationId: caller.stationId,
      action: 'language_game.launched',
      detail: { gameId: game.id, slug: game.slug, packageKey: game.package.key },
    });

    return {
      gameId: game.id,
      slug: game.slug,
      title: game.title,
      launchUrl,
      expiresAt,
      runtimeMode,
    };
  }

  async handleRuntimeRequest(params: {
    token: string;
    wildcardPath: string;
    method: string;
    query: Record<string, string | string[] | undefined>;
    acceptHeader?: string;
    preferHeader?: string;
  }): Promise<RuntimeHttpResponse> {
    const claims = verifyLanguageGameRuntimeToken(params.token, this.jwtSecret());
    if (!claims) {
      throw new ForbiddenException('Invalid or expired language game launch token');
    }

    const game = await this.prisma.languageGame.findFirst({
      where: { id: claims.gid, packageId: claims.pid },
      include: { package: true },
    });
    if (!game) {
      throw new NotFoundException('Language game runtime target not found');
    }

    const tokenIsStaff = claims.role === UserRole.ADMIN || claims.role === UserRole.TEACHER;
    const isPublished = game.status === 'PUBLISHED' && game.package.status === 'PUBLISHED';
    const staffAccessible = tokenIsStaff && game.status !== 'ARCHIVED' && game.package.status !== 'ARCHIVED';
    if (!isPublished && !staffAccessible) {
      throw new ForbiddenException('Language game is no longer published');
    }

    const pkgRoot = resolvePackageRoot(this.storageRoot(), game.package.storageRootKey);
    const relPath = params.wildcardPath.replace(/^\/+/, '');
    const runtimeBase = `/api/language-games/runtime/${encodeURIComponent(params.token)}`;

    if (relPath === '_noop.js' || relPath === 'site/_noop.js') {
      return {
        kind: 'text',
        status: 200,
        mimeType: 'application/javascript; charset=utf-8',
        body: '// offline noop\n',
      };
    }

    if (relPath === '_next/image') {
      const urlParam = Array.isArray(params.query.url) ? params.query.url[0] : params.query.url;
      const imageFile = resolveProxiedImage(pkgRoot, urlParam);
      return {
        kind: 'file',
        status: 200,
        mimeType: imageFile.mimeType,
        file: imageFile,
      };
    }

    if (relPath === 'rest/v1/rpc/record_anonymous_game_session' && params.method === 'POST') {
      return {
        kind: 'json',
        status: 200,
        mimeType: 'application/json; charset=utf-8',
        body: JSON.stringify({ ok: true }),
      };
    }

    const restMatch = /^rest\/v1\/([a-z0-9_]+)$/.exec(relPath);
    if (restMatch) {
      return queryPackageDataTable(
        pkgRoot,
        restMatch[1]!,
        params.query,
        params.acceptHeader,
        params.preferHeader,
      );
    }

    const staticFile = resolveRuntimeStaticFile(pkgRoot, game.entryHtmlPath, relPath);
    const normalizedEntryPath = game.entryHtmlPath.replace(/^\/+/, '');
    if (
      (staticFile.mimeType.startsWith('text/html') || staticFile.mimeType.startsWith('text/x-component')) &&
      staticFile.relativePath !== normalizedEntryPath
    ) {
      throw new ForbiddenException('Runtime token is scoped strictly to the launched game entry document');
    }
    if (staticFile.mimeType.startsWith('text/html')) {
      const html = readFileSync(staticFile.absolutePath, 'utf8');
      return {
        kind: 'text',
        status: 200,
        mimeType: staticFile.mimeType,
        body: adaptGameHtmlForRuntime(
          html,
          runtimeBase,
          normalizedEntryPath,
          parseRuntimeProgressConfig(game.metadata),
          parseRuntimeCompat(game.package.metadata),
        ),
      };
    }

    return {
      kind: 'file',
      status: 200,
      mimeType: staticFile.mimeType,
      file: staticFile,
    };
  }

  /**
   * Persist self-study Language Game practice progress for the authenticated student.
   * Note: game scores are treated strictly as self-study engagement/practice metrics,
   * never as tamper-proof formal examination results.
   */
  async recordProgress(
    idOrSlug: string,
    dto: RecordLanguageGameProgressDto,
    user?: JwtPayload,
  ): Promise<LanguageGameProgressResponse> {
    const caller = await this.resolveCaller(user);
    const game = await this.findVisibleGameOrThrow(idOrSlug, caller.isStaff, caller.isStaff, null);

    if (!caller.studentId) {
      return {
        saved: false,
        studentSignedIn: false,
        progress: null,
      };
    }

    const now = new Date();
    const studentId = caller.studentId;
    const { progress, deduplicated } = await this.upsertProgressAtomic(studentId, game.id, dto, now);

    return {
      saved: true,
      deduplicated,
      studentSignedIn: true,
      progress: this.mapProgress(progress),
    };
  }

  private async upsertProgressAtomic(
    studentId: string,
    gameId: string,
    dto: RecordLanguageGameProgressDto,
    playedAt: Date,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const claimId = randomUUID();
      const claimed = await tx.$queryRaw<Array<{ id: string }>>`
        INSERT INTO "language_game_submissions" ("id", "studentId", "gameId", "submissionId", "score", "createdAt")
        VALUES (${claimId}, ${studentId}, ${gameId}, ${dto.submissionId}, ${dto.score}, ${playedAt})
        ON CONFLICT ("studentId", "gameId", "submissionId") DO NOTHING
        RETURNING "id"
      `;

      if (claimed.length === 0) {
        const existing = await tx.languageGameProgress.findUnique({
          where: { studentId_gameId: { studentId, gameId } },
        });
        if (!existing) {
          throw new InternalServerErrorException('Language game progress state missing for duplicate submission');
        }
        return { progress: existing, deduplicated: true };
      }

      const progressId = randomUUID();
      const metadataJson = dto.metadata ? JSON.stringify(dto.metadata) : null;
      const rows = await tx.$queryRaw<
        Array<{
          id: string;
          studentId: string;
          gameId: string;
          sessionsCount: number;
          bestScore: number;
          lastScore: number;
          totalQuestions: number;
          correctAnswers: number;
          wrongAnswers: number;
          maxStreak: number;
          totalDurationSec: number;
          lastDifficulty: string | null;
          lastMode: string | null;
          lastPlayedAt: Date | null;
        }>
      >`
        INSERT INTO "language_game_progress" (
          "id", "studentId", "gameId", "sessionsCount", "bestScore", "lastScore",
          "totalQuestions", "correctAnswers", "wrongAnswers", "maxStreak", "totalDurationSec",
          "lastDifficulty", "lastMode", "lastPlayedAt", "metadata", "createdAt", "updatedAt"
        )
        VALUES (
          ${progressId}, ${studentId}, ${gameId}, 1, ${dto.score}, ${dto.score},
          ${dto.totalQuestions}, ${dto.correctAnswers}, ${dto.wrongAnswers}, ${dto.maxStreak}, ${dto.durationSec},
          ${dto.difficulty ?? null}, ${dto.mode ?? null}, ${playedAt}, ${metadataJson}::jsonb, ${playedAt}, ${playedAt}
        )
        ON CONFLICT ("studentId", "gameId") DO UPDATE SET
          "sessionsCount" = "language_game_progress"."sessionsCount" + 1,
          "bestScore" = GREATEST("language_game_progress"."bestScore", EXCLUDED."bestScore"),
          "lastScore" = EXCLUDED."lastScore",
          "totalQuestions" = "language_game_progress"."totalQuestions" + EXCLUDED."totalQuestions",
          "correctAnswers" = "language_game_progress"."correctAnswers" + EXCLUDED."correctAnswers",
          "wrongAnswers" = "language_game_progress"."wrongAnswers" + EXCLUDED."wrongAnswers",
          "maxStreak" = GREATEST("language_game_progress"."maxStreak", EXCLUDED."maxStreak"),
          "totalDurationSec" = "language_game_progress"."totalDurationSec" + EXCLUDED."totalDurationSec",
          "lastDifficulty" = COALESCE(EXCLUDED."lastDifficulty", "language_game_progress"."lastDifficulty"),
          "lastMode" = COALESCE(EXCLUDED."lastMode", "language_game_progress"."lastMode"),
          "lastPlayedAt" = EXCLUDED."lastPlayedAt",
          "metadata" = COALESCE(EXCLUDED."metadata", "language_game_progress"."metadata"),
          "updatedAt" = EXCLUDED."updatedAt"
        RETURNING
          "id", "studentId", "gameId", "sessionsCount", "bestScore", "lastScore",
          "totalQuestions", "correctAnswers", "wrongAnswers", "maxStreak", "totalDurationSec",
          "lastDifficulty", "lastMode", "lastPlayedAt"
      `;

      const row = rows[0];
      if (!row) {
        throw new InternalServerErrorException('Failed to save language game progress');
      }
      return { progress: row, deduplicated: false };
    });
  }

  private async findVisibleGameOrThrow(
    idOrSlug: string,
    includeDrafts: boolean,
    isStaff: boolean,
    studentId: string | null,
  ) {
    const allowDraft = includeDrafts && isStaff;
    const game = await this.prisma.languageGame.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        ...(allowDraft
          ? { status: { not: 'ARCHIVED' }, package: { status: { not: 'ARCHIVED' } } }
          : { status: 'PUBLISHED', package: { status: 'PUBLISHED' } }),
      },
      include: {
        package: { select: { id: true, key: true, title: true, storageRootKey: true, metadata: true, status: true } },
        categories: {
          orderBy: { sortOrder: 'asc' },
          include: { category: true },
        },
        progress: studentId ? { where: { studentId }, take: 1 } : false,
        _count: { select: { assets: true } },
      },
    });

    if (!game) {
      throw new NotFoundException('Language game not found');
    }
    return game;
  }

  private checkEntryExists(storageRootKey: string, entryHtmlPath: string): boolean {
    try {
      const pkgRoot = resolvePackageRoot(this.storageRoot(), storageRootKey);
      resolveSafePackageFile(pkgRoot, entryHtmlPath);
      return true;
    } catch {
      return false;
    }
  }

  private detectRuntimeMode(packageMetadata: unknown, entryHtmlPath: string): 'nextjs-bundle' | 'static-html' {
    if (
      packageMetadata &&
      typeof packageMetadata === 'object' &&
      (packageMetadata as Record<string, unknown>).runtimeMode === 'nextjs-bundle'
    ) {
      return 'nextjs-bundle';
    }
    if (entryHtmlPath.startsWith('site/')) {
      return 'nextjs-bundle';
    }
    return 'static-html';
  }

  private mapProgress(row: {
    gameId: string;
    sessionsCount: number;
    bestScore: number;
    lastScore: number;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    maxStreak: number;
    totalDurationSec: number;
    lastDifficulty: string | null;
    lastMode: string | null;
    lastPlayedAt: Date | null;
  }): LanguageGameProgressView {
    return {
      gameId: row.gameId,
      sessionsCount: row.sessionsCount,
      bestScore: row.bestScore,
      lastScore: row.lastScore,
      totalQuestions: row.totalQuestions,
      correctAnswers: row.correctAnswers,
      wrongAnswers: row.wrongAnswers,
      maxStreak: row.maxStreak,
      totalDurationSec: row.totalDurationSec,
      lastDifficulty: row.lastDifficulty,
      lastMode: row.lastMode,
      lastPlayedAt: row.lastPlayedAt ? row.lastPlayedAt.toISOString() : null,
    };
  }

  private mapGameSummary(row: {
    id: string;
    packageId: string;
    slug: string;
    gameType: string;
    title: string;
    description: string | null;
    languageCode: string;
    cefrLevel: string | null;
    thumbnailAssetPath: string | null;
    mobileFriendly: boolean;
    status: LanguageGameStatusName;
    sortOrder: number;
    publishedAt: Date | null;
    metadata?: unknown;
    package: { key: string; languageCode?: string };
    categories: { category: { id: string; key: string; name: string; description: string | null; sortOrder: number } }[];
    progress?: {
      gameId: string;
      sessionsCount: number;
      bestScore: number;
      lastScore: number;
      totalQuestions: number;
      correctAnswers: number;
      wrongAnswers: number;
      maxStreak: number;
      totalDurationSec: number;
      lastDifficulty: string | null;
      lastMode: string | null;
      lastPlayedAt: Date | null;
    }[];
  }): LanguageGameSummaryView {
    const progressRow = row.progress?.[0];
    return {
      id: row.id,
      packageId: row.packageId,
      packageKey: row.package.key,
      slug: row.slug,
      gameType: row.gameType,
      title: row.title,
      description: row.description,
      languageCode: normalizeLanguageGameCode(row.languageCode || row.package.languageCode || ''),
      cefrLevel: row.cefrLevel,
      mobileFriendly: row.mobileFriendly,
      status: row.status,
      sortOrder: row.sortOrder,
      hasThumbnail: Boolean(row.thumbnailAssetPath),
      thumbnailUrl: row.thumbnailAssetPath ? `/api/language-games/${row.id}/thumbnail` : null,
      categories: row.categories.map((link) => ({
        id: link.category.id,
        key: link.category.key,
        name: link.category.name,
        description: link.category.description,
        sortOrder: link.category.sortOrder,
      })),
      progress: progressRow ? this.mapProgress(progressRow) : null,
      scoreKind: deriveGameScoreDisplayKind(row.metadata),
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    };
  }
}
