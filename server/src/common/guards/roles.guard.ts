import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { RoleLevel } from '../constants/role-level.enum';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleLevel[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles) {
      return true;
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { user } = request;

    if (!user || !user.roles) {
      return false;
    }

    // Allow Super Admin to bypass
    if (
      user.roles.some(
        (role: { level: RoleLevel }) => role.level === RoleLevel.SUPER_ADMIN,
      )
    ) {
      return true;
    }

    return requiredRoles.some((role: RoleLevel) =>
      user.roles!.some(
        (userRole: { level: RoleLevel }) => userRole.level === role,
      ),
    );
  }
}
