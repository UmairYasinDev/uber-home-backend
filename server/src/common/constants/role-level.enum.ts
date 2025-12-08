/**
 * Role Level Enum
 * Following Agent.md: Three-tier role system
 * - SUPER_ADMIN: System-level access, can manage all tenants
 * - BUSINESS_ADMIN: Tenant-level admin, can manage own tenant
 * - STAFF: Regular user with limited permissions
 */
export enum RoleLevel {
  SUPER_ADMIN = 'SUPER_ADMIN',
  BUSINESS_ADMIN = 'BUSINESS_ADMIN',
  STAFF = 'STAFF',
}
