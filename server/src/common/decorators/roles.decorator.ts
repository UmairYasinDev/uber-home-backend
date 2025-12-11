import { CustomDecorator, SetMetadata } from '@nestjs/common';
import { RoleLevel } from '../constants/role-level.enum';

export const ROLES_KEY = 'roles';

/**
 * Roles Decorator
 * Specifies which roles are allowed to access a route
 * Usage: @Roles(RoleLevel.SUPER_ADMIN, RoleLevel.BUSINESS_ADMIN)
 */
export const Roles = (...roles: RoleLevel[]): CustomDecorator<string> =>
  SetMetadata(ROLES_KEY, roles);
