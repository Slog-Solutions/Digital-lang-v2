import 'reflect-metadata';
import { NotFoundException } from '@nestjs/common';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { UserRole } from '@lab/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '../../common/guards/jwt-auth.guard';
import {
  LanguageGamesController,
  LanguageGamesRuntimeController,
} from './language-games.controller';

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0, tempDirs.length)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function createMockResponse() {
  const headers = new Map<string, string>();
  const removed = new Set<string>();
  const res = {
    statusCode: 200,
    bodySent: undefined as unknown,
    ended: false,
    headers,
    removed,
    setHeader(name: string, val: string) {
      headers.set(name.toLowerCase(), String(val));
      return res;
    },
    set(obj: Record<string, unknown>) {
      for (const [k, v] of Object.entries(obj)) {
        headers.set(k.toLowerCase(), String(v));
      }
      return res;
    },
    removeHeader(name: string) {
      removed.add(name.toLowerCase());
      headers.delete(name.toLowerCase());
    },
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    type(mime: string) {
      headers.set('content-type', mime);
      return res;
    },
    send(payload: unknown) {
      res.bodySent = payload;
      return res;
    },
    end() {
      res.ended = true;
      return res;
    },
  };
  return res;
}

describe('LanguageGamesController & LanguageGamesRuntimeController', () => {
  it('enforces @Public only on runtime controller and ADMIN/TEACHER on status updates', () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, LanguageGamesRuntimeController)).toBe(true);
    expect(Reflect.getMetadata(ROLES_KEY, LanguageGamesRuntimeController)).toEqual([]);

    expect(Reflect.getMetadata(IS_PUBLIC_KEY, LanguageGamesController)).toBeUndefined();
    expect(Reflect.getMetadata(ROLES_KEY, LanguageGamesController)).toEqual([]);
    expect(
      Reflect.getMetadata(ROLES_KEY, LanguageGamesController.prototype.updateStatus),
    ).toEqual([UserRole.ADMIN, UserRole.TEACHER]);
  });

  it('rejects malformed game identifiers cleanly with 404', async () => {
    const mockService = {
      getGame: vi.fn(),
      listGames: vi.fn().mockResolvedValue({ available: true, games: [] }),
    } as any;
    const controller = new LanguageGamesController(mockService);
    const user = { sub: 'u1', role: UserRole.STUDENT, serviceNumber: 'S1', kind: 'user' as const };

    await expect(controller.get('../secret', {}, user)).rejects.toThrow(NotFoundException);
    await expect(controller.list({}, user)).resolves.toMatchObject({ available: true });
  });

  it('sets isolated iframe headers, removes X-Frame-Options, and returns CSP on HTML runtime responses', async () => {
    const mockService = {
      handleRuntimeRequest: vi.fn().mockResolvedValue({
        kind: 'text',
        status: 200,
        mimeType: 'text/html; charset=utf-8',
        headers: {},
        body: '<html><body>ok</body></html>',
      }),
    } as any;

    const runtimeController = new LanguageGamesRuntimeController(mockService);
    const req = {
      method: 'GET',
      params: { path: ['site', 'games', 'artikel.html'] },
      query: {},
      headers: {},
      protocol: 'https',
      get: (name: string) => (name.toLowerCase() === 'host' ? '192.168.1.100:443' : undefined),
    } as any;
    const res = createMockResponse();

    await runtimeController.serveGet('tok123', req, res as any);

    expect(res.removed.has('x-frame-options')).toBe(true);
    expect(res.headers.get('cross-origin-resource-policy')).toBe('cross-origin');
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('cache-control')).toBe('private, no-store, max-age=0');
    expect(res.headers.get('pragma')).toBe('no-cache');
    expect(res.headers.get('vary')).toBe('Origin');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'self' app: http: https:");
    expect(res.bodySent).toBe('<html><body>ok</body></html>');
  });

  it('streams binary assets with private cache headers on thumbnail route', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'lg-ctrl-thumb-'));
    tempDirs.push(dir);
    mkdirSync(dir, { recursive: true });
    const imgPath = path.join(dir, 'thumb.png');
    writeFileSync(imgPath, Buffer.from([137, 80, 78, 71]));

    const mockService = {
      resolveThumbnail: vi.fn().mockResolvedValue({
        absolutePath: imgPath,
        relativePath: 'bcdn/game-images/thumb.png',
        mimeType: 'image/png',
        sizeBytes: 4,
      }),
    } as any;

    const controller = new LanguageGamesController(mockService);
    const req = { headers: {} } as any;
    const res = createMockResponse();
    const ended = new Promise<void>((resolve) => {
      (res as any).once = vi.fn();
      (res as any).on = vi.fn();
      (res as any).emit = vi.fn();
      (res as any).write = vi.fn().mockReturnValue(true);
      (res as any).end = () => {
        res.ended = true;
        resolve();
        return res;
      };
    });

    const user = { sub: 'u1', role: UserRole.STUDENT, serviceNumber: 'S1', kind: 'user' as const };
    await controller.thumbnail('artikel-drop', user, req, res as any);
    await ended;

    expect(res.headers.get('cache-control')).toBe('private, max-age=300, must-revalidate');
    expect(res.headers.get('vary')).toBe('Authorization');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-type')).toBe('image/png');
  });
});
