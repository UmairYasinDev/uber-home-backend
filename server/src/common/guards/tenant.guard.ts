import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { RoleLevel } from '../constants/role-level.enum';
import { AuthenticatedRequest } from '../interfaces/authenticated-request.interface';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { user, params } = request;

    // Skip if no user (public route?)
    if (!user) {
      return true;
    }

    // Allow Super Admin to bypass
    if (
      user.roles?.some(
        (role: { level: RoleLevel }) => role.level === RoleLevel.SUPER_ADMIN,
      )
    ) {
      return true;
    }

    // Check if user has a tenant
    if (!user.tenantId) {
      throw new ForbiddenException('User is not associated with any tenant');
    }

    // If tenantId is in params, check if it matches user's tenant
    if (params && params.tenantId && params.tenantId !== user.tenantId) {
      throw new ForbiddenException('Access to this tenant is forbidden');
    }

    // Also check if the tenantId in context (from token) matches user's tenantId
    if (request.tenantId && request.tenantId !== user.tenantId) {
      throw new ForbiddenException('Tenant context mismatch');
    }

    return true;
  }
}
