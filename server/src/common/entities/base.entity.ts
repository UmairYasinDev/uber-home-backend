import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

/**
 * Base Entity - Provides common fields for all entities
 * Following Agent.md: All entities MUST extend BaseEntity or TenantScopedEntity
 *
 * Fields:
 * - id: UUID primary key
 * - createdAt: Automatic timestamp on creation
 * - updatedAt: Automatic timestamp on update
 * - deletedAt: Soft delete timestamp (null = active)
 */
export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', name: 'deleted_at', nullable: true })
  deletedAt: Date | null;
}
