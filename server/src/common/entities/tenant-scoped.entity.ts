import { Column, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

/**
 * Tenant Scoped Entity - For multi-tenant data isolation
 * Following Agent.md: Use shared database with tenantId column for tenant isolation
 *
 * Additional Fields:
 * - tenantId: Links record to specific tenant (indexed for performance)
 * - createdBy: User who created the record
 * - updatedBy: User who last updated the record
 *
 * Note: ALWAYS include tenantId in WHERE clause for tenant-scoped queries
 */
export abstract class TenantScopedEntity extends BaseEntity {
  @Index('idx_tenant_id')
  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @Column({ type: 'uuid', name: 'created_by', nullable: true })
  createdBy: string | null;

  @Column({ type: 'uuid', name: 'updated_by', nullable: true })
  updatedBy: string | null;
}
