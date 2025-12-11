import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { RoleLevel } from '../constants/role-level.enum';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermissions) {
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

    // Check if user has all required permissions
    // Flatten user permissions from all roles
    const userPermissions = user.roles.flatMap(
      (role: { permissions?: Array<{ slug: string }> }) =>
        role.permissions?.map((p: { slug: string }) => p.slug) || [],
    );

    return requiredPermissions.every((permission: string) =>
      userPermissions.includes(permission),
    );
  }
}
