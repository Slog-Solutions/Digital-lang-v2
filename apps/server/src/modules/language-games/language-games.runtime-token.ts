import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface LanguageGameRuntimeClaims {
  typ: 'lg-runtime';
  gid: string;
  pid: string;
  sub: string;
  role: string;
  exp: number;
  nonce: string;
}

const RUNTIME_KEY_DOMAIN = 'language-games-runtime-token:v1';
const DEFAULT_TTL_SECONDS = 2 * 60 * 60;
const MAX_TOKEN_LENGTH = 512;

function deriveRuntimeKey(secret: string): Buffer {
  return createHmac('sha256', secret).update(RUNTIME_KEY_DOMAIN).digest();
}

function signEncodedPayload(encodedPayload: string, secret: string): string {
  return createHmac('sha256', deriveRuntimeKey(secret)).update(encodedPayload).digest('base64url');
}

/**
 * Mint an opaque HMAC-signed launch token strictly scoped to a single game
 * runtime under /api/language-games/runtime/:token/*. Portal JWTs never enter
 * the sandboxed iframe URL or DOM.
 */
export function mintLanguageGameRuntimeToken(
  input: {
    gameId: string;
    packageId: string;
    principalId: string;
    role: string;
    ttlSeconds?: number;
    nowMs?: number;
  },
  secret: string,
): { token: string; expiresAt: string } {
  const nowMs = input.nowMs ?? Date.now();
  const ttlSeconds = input.ttlSeconds ?? DEFAULT_TTL_SECONDS;
  const exp = Math.floor(nowMs / 1000) + ttlSeconds;
  const claims: LanguageGameRuntimeClaims = {
    typ: 'lg-runtime',
    gid: input.gameId,
    pid: input.packageId,
    sub: input.principalId,
    role: input.role,
    exp,
    nonce: randomBytes(12).toString('base64url'),
  };

  const encodedPayload = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const signature = signEncodedPayload(encodedPayload, secret);
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(exp * 1000).toISOString(),
  };
}

/** Verify a runtime token's HMAC signature, domain type, and expiration. */
export function verifyLanguageGameRuntimeToken(
  token: string,
  secret: string,
  nowMs = Date.now(),
): LanguageGameRuntimeClaims | null {
  if (!token || token.length > MAX_TOKEN_LENGTH) return null;
  const dot = token.indexOf('.');
  if (dot <= 0 || dot !== token.lastIndexOf('.')) return null;

  const encodedPayload = token.slice(0, dot);
  const providedSig = token.slice(dot + 1);
  if (!/^[A-Za-z0-9_-]+$/.test(encodedPayload) || !/^[A-Za-z0-9_-]+$/.test(providedSig)) {
    return null;
  }

  const expectedSig = signEncodedPayload(encodedPayload, secret);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object') return null;
  const record = parsed as Record<string, unknown>;
  if (
    record.typ !== 'lg-runtime' ||
    typeof record.gid !== 'string' ||
    record.gid.length === 0 ||
    typeof record.pid !== 'string' ||
    record.pid.length === 0 ||
    typeof record.sub !== 'string' ||
    record.sub.length === 0 ||
    typeof record.role !== 'string' ||
    record.role.length === 0 ||
    typeof record.nonce !== 'string' ||
    typeof record.exp !== 'number' ||
    !Number.isFinite(record.exp)
  ) {
    return null;
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (record.exp <= nowSec) return null;

  return {
    typ: 'lg-runtime',
    gid: record.gid,
    pid: record.pid,
    sub: record.sub,
    role: record.role,
    exp: record.exp,
    nonce: record.nonce,
  };
}
