import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Who a request is, for rate-limiting purposes — NEVER "which network address".
 *
 * Every station reaches this server through the web container's nginx, and on
 * the lab server (Windows + Docker Desktop) Docker rewrites each LAN client's
 * address to the bridge gateway, so the server — and even nginx — sees the
 * SAME address (172.x.0.1) for all 40 PCs. The library default (`req.ip`)
 * therefore made the whole lab ONE bucket: with the 5-per-minute sign-in
 * limit, the 6th student to sign in at the start of a class was refused with
 * 429 "Too many sign-in attempts" even though each had typed their own
 * password once. (A `trust proxy` setting would not help: the real address is
 * already gone before nginx sees it.)
 *
 * So the bucket is the caller's identity instead:
 *  - an authenticated request (JwtAuthGuard has already verified the token and
 *    set `req.user` — it runs before this guard, see AuthModule) is counted
 *    per STATION (`station:<id>`; /classroom/sign-in and /classroom/join come
 *    from a seat's own token) or per USER (`user:<id>`). Each PC and each
 *    person gets its own allowance, and the token cannot be forged.
 *  - an unauthenticated request that names an account (POST /auth/login) is
 *    counted per ACCOUNT being tried (`login:<address>:<service number>`), which
 *    is exactly what password-guessing protection needs: five wrong guesses at
 *    one account are stopped, while forty different students logging in
 *    together each have their own bucket. The address stays in the key so a
 *    setup that DOES expose real client addresses still separates them.
 *  - anything else falls back to the address, as before.
 *
 * Pure function, exported so the rules can be tested without a Nest app.
 */
export function throttleTrackerFor(req: Record<string, any>): string {
  const principal = req.user as { sub?: unknown; kind?: unknown } | undefined;
  if (principal && typeof principal.sub === 'string' && principal.sub) {
    return `${principal.kind === 'station' ? 'station' : 'user'}:${principal.sub}`;
  }

  const claimed = req.body?.serviceNumber;
  if (typeof claimed === 'string' && claimed.trim()) {
    // Capped: this text is attacker-controlled and becomes a storage key.
    return `login:${req.ip}:${claimed.trim().toLowerCase().slice(0, 64)}`;
  }

  return `ip:${req.ip}`;
}

/**
 * Phase 5 hardening. Registered globally (APP_GUARD in AuthModule) like
 * JwtAuthGuard/RolesGuard, which means it also runs in front of every
 * ControlGateway @SubscribeMessage handler — the built-in ThrottlerGuard
 * calls `context.switchToHttp().getRequest()` unconditionally, which
 * throws on a WS execution context. This is the exact bug class Phase 0's
 * close-out already documents for JwtAuthGuard/RolesGuard (it silently
 * broke `station:hello` for every station the first time); the fix is the
 * same one-line short-circuit, applied here before it could ship broken
 * rather than after a station outage found it.
 */
@Injectable()
export class HttpThrottlerGuard extends ThrottlerGuard {
  override canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return Promise.resolve(true);
    return super.canActivate(context);
  }

  /** See throttleTrackerFor: identity, not network address. (The inherited
   * default was `return req.ip`, which put the whole lab in one bucket.) */
  protected override getTracker(req: Record<string, any>): Promise<string> {
    return Promise.resolve(throttleTrackerFor(req));
  }
}
