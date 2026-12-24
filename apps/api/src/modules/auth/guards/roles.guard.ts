import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, UserRole } from '../decorators/roles.decorator';

type AuthenticatedRequest = {
  user?: { role?: UserRole };
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!allowedRoles) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const currentRole = request.user?.role;

    if (
      currentRole === 'ADMIN' ||
      (currentRole && allowedRoles.some((role) => role === currentRole))
    ) {
      return true;
    }

    throw new ForbiddenException('Votre rôle ne permet pas cette action');
  }
}
