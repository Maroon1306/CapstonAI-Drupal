import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LicenseStatus } from '../migrations/1754602272430-licenses';
import { Customer } from './customer.entity';
import { Price } from './price.entity';

@Entity('licenses')
export class License {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'key',
    type: 'varchar',
    length: '255',
    nullable: false,
    unique: true,
  })
  key: string;

  @Column({
    name: 'email',
    type: 'varchar',
    length: '255',
    nullable: false,
  })
  email: string;

  @Column({
    name: 'status',
    type: 'enum',
    enumName: 'LicenseStatus',
    enum: [LicenseStatus],
    nullable: false,
  })
  status: LicenseStatus;

  @Column({
    name: 'activated_at',
    type: 'timestamp',
    nullable: true,
  })
  activatedAt: Date;

  @Column({
    name: 'price_id',
    type: 'uuid',
    nullable: false,
  })
  priceId: string;

  @Column({
    name: 'subscription_id',
    type: 'uuid',
    nullable: true,
  })
  subscriptionId: string;

  @Column({
    name: 'payment_intent_id',
    type: 'uuid',
    nullable: true,
  })
  paymentIntentId: string;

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

  @OneToOne(() => Customer, (customer) => customer.license)
  customer: Customer;

  @ManyToOne(() => Price, (price) => price.id)
  @JoinColumn({ name: 'price_id' })
  price: Price;
}
