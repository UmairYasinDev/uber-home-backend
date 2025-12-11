import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { SubscriptionDuration } from '../../../common/constants/subscription-duration.enum';

@Entity('plans')
export class Plan extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({
    type: 'enum',
    enum: SubscriptionDuration,
    default: SubscriptionDuration.MONTHLY,
  })
  duration: SubscriptionDuration;

  @Column({ type: 'jsonb', default: [] })
  features: string[];

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;
}
