import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import {
  TenantStatus,
  SubscriptionTier,
} from '../../../common/constants/tenant-status.enum';

/**
 * Tenant Entity - Represents a business/organization in the multi-tenant system
 * Following Agent.md:
 * - Each tenant is isolated at row-level
 * - Tenants have their own users, roles, and data
 * - Subscription-based access control
 *
 * Note: This entity does NOT extend TenantScopedEntity (it IS the tenant)
 */
@Entity('tenants')
export class Tenant extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Index('idx_tenant_subdomain', { unique: true })
  @Column({ type: 'varchar', length: 100, unique: true })
  subdomain: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string | null;

  @Column({ type: 'jsonb', nullable: true })
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  } | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  logo: string | null;

  @Index('idx_tenant_status')
  @Column({
    type: 'enum',
    enum: TenantStatus,
    default: TenantStatus.TRIAL,
  })
  status: TenantStatus;

  @Index('idx_tenant_subscription')
  @Column({
    type: 'enum',
    enum: SubscriptionTier,
    default: SubscriptionTier.FREE,
  })
  subscriptionTier: SubscriptionTier;

  @Column({ type: 'timestamp', name: 'subscription_ends_at', nullable: true })
  subscriptionEndsAt: Date | null;

  @Column({ type: 'jsonb', nullable: true, default: {} })
  settings: Record<string, any>;
  //it can be like theme color or the date/time format or language!

  // Relations will be added when User entity is created
  // @OneToMany(() => User, user => user.tenant)
  // users: User[];
}
