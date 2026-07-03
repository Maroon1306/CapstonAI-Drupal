import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'stripe_account_id',
    type: 'varchar',
    length: '255',
    nullable: false,
  })
  stripeAccountId: string;

  @Column({
    name: 'stripe_subscription_id',
    type: 'varchar',
    length: '255',
    nullable: false,
  })
  stripeSubscriptionId: string;

  @Column({
    name: 'status',
    type: 'varchar',
    length: '255',
    nullable: false,
  })
  status: string;

  @Column({
    name: 'current_period_start',
    type: 'timestamp',
    nullable: true,
  })
  currentPeriodStart: Date;

  @Column({
    name: 'current_period_end',
    type: 'timestamp',
    nullable: true,
  })
  currentPeriodEnd: Date;

  @Column({
    name: 'cancel_at_period_end',
    type: 'boolean',
    nullable: false,
  })
  cancelAtPeriodEnd: Boolean;

  @Column({
    name: 'canceled_at',
    type: 'timestamp',
    nullable: true,
  })
  canceledAt?: Date;

  @Column({
    name: 'price_id',
    type: 'uuid',
    nullable: false,
  })
  priceId: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    nullable: false,
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    nullable: false,
  })
  updatedAt: Date;
}
