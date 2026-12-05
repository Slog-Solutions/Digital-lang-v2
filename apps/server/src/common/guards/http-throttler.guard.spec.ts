import { afterAll, describe, expect, it } from 'vitest';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Throttle, ThrottlerException, ThrottlerGuard, ThrottlerStorageService } from '@nestjs/throttler';
import { HttpThrottlerGuard, throttleTrackerFor } from './http-throttler.guard';

/**
 * The lab's 40 PCs all reach the server from ONE address (Docker Desktop
 * rewrites every LAN client to the bridge gateway), so rate limits must be
 * keyed on WHO is calling, not WHERE from. These tests run the real
 * ThrottlerGuard with every request coming from the same address.
 */
const LAB_ADDRESS = '172.18.0.1';

// A route limited like POST /classroom/sign-in and POST /auth/login: 5 a minute.
class SignInRoute {
  signIn(): void {}
}
Throttle({ default: { limit: 5, ttl: 60_000 } })(SignInRoute.prototype, 'signIn', Object.getOwnPropertyDescriptor(SignInRoute.prototype, 'signIn')!);

// A route with only the global default (100 a minute).
class PlainRoute {
  list(): void {}
}

const storages: ThrottlerStorageService[] = [];
async function makeGuard<T extends ThrottlerGuard>(Guard: new (...a: ConstructorParameters<typeof ThrottlerGuard>) => T): Promise<T> {
  const storage = new ThrottlerStorageService();
  storages.push(storage);
  const guard = new Guard({ throttlers: [{ ttl: 60_000, limit: 100 }] }, storage, new Reflector());
  await guard.onModuleInit();
  return guard;
}
afterAll(() => storages.forEach((s) => s.onApplicationShutdown()));

function contextFor(Route: typeof SignInRoute | typeof PlainRoute, method: string, req: Record<string, unknown>, type = 'http'): ExecutionContext {
  const res = { header: () => res, setHeader: () => res };
  return {
    getType: () => type,
    getClass: () => Route,
    getHandler: () => (Route.prototype as unknown as Record<string, () => void>)[method],
    switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
  } as unknown as ExecutionContext;
}

const stationRequest = (stationId: string) => ({ ip: LAB_ADDRESS, headers: {}, user: { sub: stationId, role: 'STATION', kind: 'station' } });
const studentRequest = (userId: string) => ({ ip: LAB_ADDRESS, headers: {}, user: { sub: userId, role: 'STUDENT', kind: 'user' } });
const loginRequest = (serviceNumber: string) => ({ ip: LAB_ADDRESS, headers: {}, body: { serviceNumber, password: 'whatever' } });

describe('throttleTrackerFor — identity, never just the address', () => {
  it('counts a station token per station', () => {
    expect(throttleTrackerFor(stationRequest('st-7'))).toBe('station:st-7');
  });

  it('counts a human token per user, and an old token with no `kind` too', () => {
    expect(throttleTrackerFor(studentRequest('u-1'))).toBe('user:u-1');
    expect(throttleTrackerFor({ ip: LAB_ADDRESS, user: { sub: 'u-2', role: 'STUDENT' } })).toBe('user:u-2');
  });

  it('counts an unauthenticated login per account, ignoring case and spaces', () => {
    expect(throttleTrackerFor(loginRequest(' STU-001 '))).toBe(`login:${LAB_ADDRESS}:stu-001`);
    expect(throttleTrackerFor(loginRequest('stu-001'))).toBe(throttleTrackerFor(loginRequest('STU-001')));
    expect(throttleTrackerFor(loginRequest('STU-002'))).not.toBe(throttleTrackerFor(loginRequest('STU-001')));
  });

  it('caps the attacker-controlled service number so it cannot bloat the store', () => {
    const key = throttleTrackerFor(loginRequest('x'.repeat(5000)));
    expect(key.length).toBeLessThan(120);
  });

  it('falls back to the address when there is neither a token nor an account', () => {
    expect(throttleTrackerFor({ ip: LAB_ADDRESS })).toBe(`ip:${LAB_ADDRESS}`);
    expect(throttleTrackerFor({ ip: LAB_ADDRESS, body: { serviceNumber: '   ' } })).toBe(`ip:${LAB_ADDRESS}`);
    expect(throttleTrackerFor({ ip: LAB_ADDRESS, body: {}, user: { sub: '' } })).toBe(`ip:${LAB_ADDRESS}`);
  });
});

describe('class start: the whole lab signs in at once from one address', () => {
  it('lets all 40 stations sign in together on the 5-per-minute route', async () => {
    const guard = await makeGuard(HttpThrottlerGuard);
    const outcomes = await Promise.all(
      Array.from({ length: 40 }, (_, i) => guard.canActivate(contextFor(SignInRoute, 'signIn', stationRequest(`station-${i + 1}`)))),
    );
    expect(outcomes).toHaveLength(40);
    expect(outcomes.every((ok) => ok === true)).toBe(true);
  });

  it('still stops ONE station that keeps trying (the 6th attempt in a minute)', async () => {
    const guard = await makeGuard(HttpThrottlerGuard);
    for (let attempt = 1; attempt <= 5; attempt++) {
      await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', stationRequest('station-1')))).resolves.toBe(true);
    }
    await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', stationRequest('station-1')))).rejects.toBeInstanceOf(ThrottlerException);
  });

  it('does not let one locked-out station affect any other', async () => {
    const guard = await makeGuard(HttpThrottlerGuard);
    for (let attempt = 1; attempt <= 6; attempt++) {
      await guard.canActivate(contextFor(SignInRoute, 'signIn', stationRequest('station-1'))).catch(() => undefined);
    }
    await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', stationRequest('station-2')))).resolves.toBe(true);
  });

  it('lets 40 students log in on the dashboard together, but stops guessing at ONE account', async () => {
    const guard = await makeGuard(HttpThrottlerGuard);
    for (let n = 1; n <= 40; n++) {
      await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', loginRequest(`STU-${String(n).padStart(3, '0')}`)))).resolves.toBe(true);
    }
    // Five more wrong guesses at STU-001 (one was already used above) -> the 5th overall is the last allowed.
    for (let attempt = 2; attempt <= 5; attempt++) {
      await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', loginRequest('STU-001')))).resolves.toBe(true);
    }
    await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', loginRequest('stu-001')))).rejects.toBeInstanceOf(ThrottlerException);
    // …and a different account is untouched.
    await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', loginRequest('STU-002')))).resolves.toBe(true);
  });

  it('gives every student their own allowance on ordinary routes too (100/min each, not 100 for the lab)', async () => {
    const guard = await makeGuard(HttpThrottlerGuard);
    // 40 students x 10 polls = 400 requests from one address: far above 100 in total.
    for (let poll = 0; poll < 10; poll++) {
      const outcomes = await Promise.all(
        Array.from({ length: 40 }, (_, i) => guard.canActivate(contextFor(PlainRoute, 'list', studentRequest(`student-${i + 1}`)))),
      );
      expect(outcomes.every((ok) => ok === true)).toBe(true);
    }
  });

  it('leaves websocket events alone (ControlGateway runs through the same global guard)', async () => {
    const guard = await makeGuard(HttpThrottlerGuard);
    await expect(guard.canActivate(contextFor(SignInRoute, 'signIn', {}, 'ws'))).resolves.toBe(true);
  });
});

describe('the behaviour this replaces (kept to prove the tests above would have caught it)', () => {
  // Exactly what the inherited ThrottlerGuard did: track by `req.ip`.
  class ByAddressGuard extends ThrottlerGuard {
    protected override getTracker(req: Record<string, any>): Promise<string> {
      return Promise.resolve(req.ip);
    }
  }

  it('refused the 6th student to sign in when all stations share one address', async () => {
    const guard = await makeGuard(ByAddressGuard);
    const results = await Promise.all(
      Array.from({ length: 40 }, (_, i) =>
        guard.canActivate(contextFor(SignInRoute, 'signIn', stationRequest(`station-${i + 1}`))).then(
          () => 'ok',
          () => 'refused',
        ),
      ),
    );
    expect(results.filter((r) => r === 'ok')).toHaveLength(5);
    expect(results.filter((r) => r === 'refused')).toHaveLength(35);
  });
});
