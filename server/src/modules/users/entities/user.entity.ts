import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { TenantScopedEntity } from '../../../common/entities/tenant-scoped.entity';
import { UserStatus } from '../../../common/constants/user-status.enum';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { Role } from '../../rbac/entities/role.entity';

/**
 * User Entity - User accounts with multi-tenant support
 * Following Agent.md:
 * - Extends TenantScopedEntity for row-level isolation
 * - Password hashed with bcrypt (10+ rounds)
 * - Email verification required
 * - Account lockout after failed login attempts
 * - Composite unique index on (email, tenantId)
 *
 * Security Features:
 * - Password excluded from select by default
 * - Failed login tracking
 * - Account lockout mechanism
 * - Email verification required
 */
@Entity('users')
@Index('idx_user_email_tenant', ['email', 'tenantId'], { unique: true })
export class User extends TenantScopedEntity {
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ type: 'varchar', length: 100, name: 'first_name' })
  firstName: string;

  @Column({ type: 'varchar', length: 100, name: 'last_name' })
  lastName: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar: string | null;

  @Index('idx_user_status')
  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING_VERIFICATION,
  })
  status: UserStatus;

  @Index('idx_user_email_verified')
  @Column({ type: 'boolean', name: 'email_verified', default: false })
  emailVerified: boolean;

  @Column({
    type: 'timestamp',
    name: 'email_verified_at',
    nullable: true,
  })
  emailVerifiedAt: Date | null;

  @Column({ type: 'timestamp', name: 'last_login_at', nullable: true })
  lastLoginAt: Date | null;

  @Column({
    type: 'int',
    name: 'failed_login_attempts',
    default: 0,
  })
  failedLoginAttempts: number;

  @Column({ type: 'timestamp', name: 'locked_until', nullable: true })
  lockedUntil: Date | null;

  @Column({
    type: 'timestamp',
    name: 'password_changed_at',
    nullable: true,
  })
  passwordChangedAt: Date | null;

  // Relations
  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];
}
