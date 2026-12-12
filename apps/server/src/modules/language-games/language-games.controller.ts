import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  NotFoundException,
  Options,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import {
  UserRole,
  zLanguageGameDetailQuery,
  zLanguageGamesQuery,
  zRecordLanguageGameProgressDto,
  zUpdateLanguageGameStatusDto,
  type LanguageGameDetailQuery,
  type LanguageGamesQuery,
  type RecordLanguageGameProgressDto,
  type UpdateLanguageGameStatusDto,
} from '@lab/shared';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/guards/jwt-auth.guard';
import { StationOrStudentGuard } from '../../common/guards/station-or-student.guard';
import { streamFileWithRange } from '../../common/http/range-stream';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { JwtPayload } from '../auth/auth.service';
import { LanguageGamesService } from './language-games.service';
import { buildRuntimeCspHeader, resolveSafeCspSelfOrigin } from './language-games.storage';

function key(value: string, what: string): string {
  if (!/^[A-Za-z0-9_.:-]{1,128}$/.test(value)) {
    throw new NotFoundException(`${what} not found`);
  }
  return value;
}

export const LANGUAGE_GAMES_RUNTIME_ALLOWED_HEADERS = [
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
] as const;

function applyRuntimeCorsHeaders(res: Response): void {
  res.removeHeader('X-Frame-Options');
  res.removeHeader('Access-Control-Allow-Credentials');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    LANGUAGE_GAMES_RUNTIME_ALLOWED_HEADERS.join(', '),
  );
  res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

/**
 * Isolated runtime asset & REST delivery controller for launched Language Games.
 * Registered before LanguageGamesController so `/runtime/...` never collides
 * with `/:id`. Portal JWTs are NOT accepted here; every request requires a
 * short-lived HMAC launch token scoped exclusively to this runtime subtree.
 */
@Throttle({ default: { limit: 3000, ttl: 60_000 } })
@Roles()
@Public()
@Controller('language-games/runtime')
export class LanguageGamesRuntimeController {
  constructor(private readonly games: LanguageGamesService) {}

  @Options(':token')
  @HttpCode(204)
  optionsRoot(@Res() res: Response): void {
    applyRuntimeCorsHeaders(res);
    res.status(204).end();
  }

  @Options(':token/*path')
  @HttpCode(204)
  optionsAsset(@Res() res: Response): void {
    applyRuntimeCorsHeaders(res);
    res.status(204).end();
  }

  @Get(':token')
  async serveEntry(
    @Param('token') token: string,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    await this.dispatch(token, '', req, res);
  }

  @Get(':token/*path')
  async serveGet(
    @Param('token') token: string,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const segments = (req.params as unknown as { path?: string[] }).path ?? [];
    await this.dispatch(token, segments.join('/'), req, res);
  }

  @Post(':token/*path')
  async servePost(
    @Param('token') token: string,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const segments = (req.params as unknown as { path?: string[] }).path ?? [];
    await this.dispatch(token, segments.join('/'), req, res);
  }

  private async dispatch(
    token: string,
    wildcardPath: string,
    req: Request,
    res: Response,
  ): Promise<void> {
    applyRuntimeCorsHeaders(res);

    const outcome = await this.games.handleRuntimeRequest({
      token,
      wildcardPath,
      method: req.method,
      query: req.query as Record<string, string | string[] | undefined>,
      acceptHeader: typeof req.headers.accept === 'string' ? req.headers.accept : undefined,
      preferHeader: typeof req.headers.prefer === 'string' ? req.headers.prefer : undefined,
    });

    if (outcome.headers) {
      for (const [headerName, headerVal] of Object.entries(outcome.headers)) {
        res.setHeader(headerName, headerVal);
      }
    }

    res.setHeader('Vary', 'Origin');
    if (outcome.mimeType.startsWith('text/html')) {
      const selfOrigin = resolveSafeCspSelfOrigin(
        req.protocol,
        req.get('host'),
        req.get('x-forwarded-proto'),
      );
      res.setHeader('Content-Security-Policy', buildRuntimeCspHeader(selfOrigin));
      res.setHeader('Cache-Control', 'private, no-store, max-age=0');
      res.setHeader('Pragma', 'no-cache');
    } else if (outcome.kind === 'file') {
      res.setHeader('Cache-Control', 'private, max-age=300, must-revalidate');
    } else {
      res.setHeader('Cache-Control', 'private, no-store, max-age=0');
      res.setHeader('Pragma', 'no-cache');
    }

    if (outcome.kind === 'file' && outcome.file) {
      streamFileWithRange(req, res, outcome.file.absolutePath, outcome.file.mimeType);
      return;
    }

    res.status(outcome.status).type(outcome.mimeType).send(outcome.body ?? '');
  }
}

/**
 * Authenticated Language Games catalog, metadata, thumbnail, launch-session,
 * progress persistence, and staff publication endpoints.
 */
@SkipThrottle()
@Roles()
@UseGuards(StationOrStudentGuard)
@Controller('language-games')
export class LanguageGamesController {
  constructor(private readonly games: LanguageGamesService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @Header('Vary', 'Authorization')
  async list(
    @Query(new ZodValidationPipe(zLanguageGamesQuery)) query: LanguageGamesQuery,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.games.listGames(query, user);
  }

  @Get(':id')
  @Header('Cache-Control', 'private, no-store')
  @Header('Vary', 'Authorization')
  async get(
    @Param('id') id: string,
    @Query(new ZodValidationPipe(zLanguageGameDetailQuery)) query: LanguageGameDetailQuery,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.games.getGame(key(id, 'Language game'), Boolean(query.includeDrafts), user);
  }

  @Get(':id/thumbnail')
  async thumbnail(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const file = await this.games.resolveThumbnail(key(id, 'Language game'), user);
    res.setHeader('Cache-Control', 'private, max-age=300, must-revalidate');
    res.setHeader('Vary', 'Authorization');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    streamFileWithRange(req, res, file.absolutePath, file.mimeType);
  }

  @Post(':id/launch')
  @Header('Cache-Control', 'private, no-store')
  @Header('Vary', 'Authorization')
  async launchPost(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.games.createLaunchSession(key(id, 'Language game'), user);
  }

  @Post(':id/progress')
  async recordProgress(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(zRecordLanguageGameProgressDto)) dto: RecordLanguageGameProgressDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.games.recordProgress(key(id, 'Language game'), dto, user);
  }

  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(zUpdateLanguageGameStatusDto)) dto: UpdateLanguageGameStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.games.updateGameStatus(key(id, 'Language game'), dto.status, user);
  }
}
