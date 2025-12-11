import { Entity, Column, Index, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Role } from './role.entity';

/**
 * Permission Entity - Granular permissions for RBAC
 * Following Agent.md:
 * - Permissions are NOT tenant-scoped (global permissions)
 * - Format: resource.action (e.g., users.create, users.read)
 * - Composite unique on (resource, action)
 * - Roles are bundles of permissions
 *
 * Examples:
 * - users.create, users.read, users.update, users.delete
 * - tenants.create, tenants.read, tenants.update, tenants.delete
 * - roles.create, roles.read, roles.update, roles.delete
 */
@Entity('permissions')
@Index('idx_permission_resource_action', ['resource', 'action'], {
  unique: true,
})
export class Permission extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Index('idx_permission_slug')
  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 50 })
  resource: string;

  @Column({ type: 'varchar', length: 50 })
  action: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  // Relations
  @ManyToMany(() => Role, role => role.permissions)
  roles: Role[];
}
