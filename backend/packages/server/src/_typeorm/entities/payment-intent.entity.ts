import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('payments_intent')
export class PaymentIntent {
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
    name: 'stripe_payment_intent_id',
    type: 'varchar',
    length: '255',
    nullable: false,
  })
  stripePaymentIntentId: string;

  @Column({
    name: 'status',
    type: 'varchar',
    length: '255',
    nullable: false,
  })
  status: string;

  @Column({
    name: 'paid_at',
    type: 'timestamp',
    nullable: true,
  })
  paidAt: Date;

  @Column({
    name: 'is_refunded',
    type: 'boolean',
    nullable: false,
  })
  isRefunded: Boolean;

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
