import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@lab/shared';
import type { JwtPayload } from '../auth/auth.service';
import { DictionaryPolicyService } from './dictionary-policy.service';

/**
 * Runs the spec §7 server-side enforcement in front of lookup/suggest/
 * search (not meta — a disabled dictionary should still be able to show
 * the About screen). Same station-vs-staff split as StationOrStaffGuard,
 * but additionally consults DictionaryPolicyService rather than merely
 * admitting every station unconditionally — this is the one guard in the
 * app whose whole job IS to sometimes say no to a validly-authenticated
 * station.
 */
@Injectable()
export class DictionaryAccessGuard implements CanActivate {
  constructor(private readonly policy: DictionaryPolicyService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayload | undefined;
    if (!user) return true;

    if (user.kind === 'station') {
      await this.policy.assertAllowed({ kind: 'station', stationId: user.sub });
      return true;
    }
    if (
      user.role === UserRole.TEACHER ||
      user.role === UserRole.ADMIN ||
      user.role === UserRole.STUDENT
    ) {
      await this.policy.assertAllowed({ kind: 'staff' });
      return true;
    }
    return true;
  }
}
