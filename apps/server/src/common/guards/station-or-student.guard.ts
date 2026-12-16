import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@lab/shared';
import type { JwtPayload } from '../../modules/auth/auth.service';

/**
 * Admits requests from either a station (user.kind === 'station')
 * or a signed-in student (user.role === UserRole.STUDENT), or staff (ADMIN/TEACHER).
 * Exposes station on request.station if present.
 */
@Injectable()
export class StationOrStudentGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayload | undefined;
    if (!user) throw new UnauthorizedException('Missing bearer token');

    if (user.kind === 'station') {
      request.station = { id: user.sub };
      return true;
    }
    if (
      user.role === UserRole.STUDENT ||
      user.role === UserRole.TEACHER ||
      user.role === UserRole.ADMIN
    ) {
      return true;
    }
    throw new ForbiddenException('Station or student credential required');
  }
}

