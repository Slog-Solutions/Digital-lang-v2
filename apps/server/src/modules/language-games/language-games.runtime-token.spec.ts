import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  mintLanguageGameRuntimeToken,
  verifyLanguageGameRuntimeToken,
} from './language-games.runtime-token';

const TEST_SECRET = 'super-secret-jwt-key-at-least-32-characters-long';

describe('language-games.runtime-token', () => {
  it('mints and verifies a scoped runtime token', () => {
    const now = 1_700_000_000_000;
    const { token, expiresAt } = mintLanguageGameRuntimeToken(
      {
        gameId: 'game-1',
        packageId: 'pkg-1',
        principalId: 'student-42',
        role: 'STUDENT',
        ttlSeconds: 600,
        nowMs: now,
      },
      TEST_SECRET,
    );

    expect(expiresAt).toBe(new Date((Math.floor(now / 1000) + 600) * 1000).toISOString());
    const claims = verifyLanguageGameRuntimeToken(token, TEST_SECRET, now + 30_000);
    expect(claims).toMatchObject({
      typ: 'lg-runtime',
      gid: 'game-1',
      pid: 'pkg-1',
      sub: 'student-42',
      role: 'STUDENT',
    });
  });

  it('rejects expired tokens', () => {
    const now = 1_700_000_000_000;
    const { token } = mintLanguageGameRuntimeToken(
      {
        gameId: 'game-1',
        packageId: 'pkg-1',
        principalId: 'student-42',
        role: 'STUDENT',
        ttlSeconds: 60,
        nowMs: now,
      },
      TEST_SECRET,
    );

    expect(verifyLanguageGameRuntimeToken(token, TEST_SECRET, now + 60_000)).toBeNull();
    expect(verifyLanguageGameRuntimeToken(token, TEST_SECRET, now + 120_000)).toBeNull();
  });

  it('rejects tampered payloads, wrong secrets, and non-domain HMAC tokens', () => {
    const now = 1_700_000_000_000;
    const { token } = mintLanguageGameRuntimeToken(
      {
        gameId: 'game-1',
        packageId: 'pkg-1',
        principalId: 'student-42',
        role: 'STUDENT',
        ttlSeconds: 600,
        nowMs: now,
      },
      TEST_SECRET,
    );

    const [, sig] = token.split('.');
    const forgedPayload = Buffer.from(
      JSON.stringify({
        typ: 'lg-runtime',
        gid: 'game-other',
        pid: 'pkg-1',
        sub: 'student-42',
        role: 'ADMIN',
        exp: Math.floor(now / 1000) + 600,
        nonce: 'abc',
      }),
      'utf8',
    ).toString('base64url');

    expect(verifyLanguageGameRuntimeToken(`${forgedPayload}.${sig}`, TEST_SECRET, now)).toBeNull();
    expect(verifyLanguageGameRuntimeToken(token, 'wrong-secret-key-at-least-32-characters', now)).toBeNull();
    expect(verifyLanguageGameRuntimeToken('malformed-token', TEST_SECRET, now)).toBeNull();
    expect(verifyLanguageGameRuntimeToken('', TEST_SECRET, now)).toBeNull();

    // Direct HMAC with TEST_SECRET (without domain separator) must be rejected
    const rawSigned = `${forgedPayload}.${createHmac('sha256', TEST_SECRET).update(forgedPayload).digest('base64url')}`;
    expect(verifyLanguageGameRuntimeToken(rawSigned, TEST_SECRET, now)).toBeNull();
  });
});
