import { Entity, Column, Index } from 'typeorm';
import { TenantScopedEntity } from '../../../common/entities/tenant-scoped.entity';
import { RoleLevel } from '../../../common/constants/role-level.enum';

/**
 * Role Entity - Roles for RBAC system
 * Following Agent.md:
 * - Roles are bundles of permissions for flexible access control
 * - Three-tier: SUPER_ADMIN, BUSINESS_ADMIN, STAFF
 * - System roles (Super Admin) are not tenant-scoped
 * - Tenant roles (Business Admin, Staff) are tenant-scoped
 *
 * Note: Use permission decorators on routes, not hardcoded role checks
 */
@Entity('roles')
@Index('idx_role_slug_tenant', ['slug', 'tenantId'], { unique: true })
export class Role extends TenantScopedEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 100 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', name: 'is_system_role', default: false })
  isSystemRole: boolean;

  @Index('idx_role_level')
  @Column({
    type: 'enum',
    enum: RoleLevel,
    default: RoleLevel.STAFF,
  })
  level: RoleLevel;

  // Relations
  // @ManyToMany(() => Permission, permission => permission.roles)
  // @JoinTable({
  //   name: 'role_permissions',
  //   joinColumn: { name: 'role_id', referencedColumnName: 'id' },
  //   inverseJoinColumn: { name: 'permission_id', referencedColumnName: 'id' },
  // })
  // permissions: Permission[];

  // @ManyToMany(() => User, user => user.roles)
  // users: User[];
}
