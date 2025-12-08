import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

/**
 * Refresh Token Entity - JWT refresh token management
 * Following Agent.md:
 * - Store refresh tokens in database for revocation
 * - Tokens are hashed before storage
 * - Track IP and user agent for security
 * - Support logout and logout-all functionality
 *
 * Security Features:
 * - Token hashed in database
 * - Revocation capability
 * - Expiration tracking
 * - Device/session tracking (IP + User Agent)
 */
@Entity('refresh_tokens')
@Index('idx_refresh_token_hash', ['token'], { unique: true })
@Index('idx_refresh_token_user', ['userId'])
@Index('idx_refresh_token_tenant', ['tenantId'])
@Index('idx_refresh_token_expires', ['expiresAt'])
export class RefreshToken extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  token: string;

  @Index()
  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Index()
  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @Column({ type: 'timestamp', name: 'expires_at' })
  expiresAt: Date;

  @Index('idx_refresh_token_revoked')
  @Column({ type: 'boolean', name: 'is_revoked', default: false })
  isRevoked: boolean;

  @Column({ type: 'timestamp', name: 'revoked_at', nullable: true })
  revokedAt: Date | null;

  @Column({ type: 'varchar', length: 45, name: 'ip_address', nullable: true })
  ipAddress: string | null;

  @Column({ type: 'text', name: 'user_agent', nullable: true })
  userAgent: string | null;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;
}
