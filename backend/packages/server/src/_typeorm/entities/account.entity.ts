import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'stripe_account_id',
    type: 'varchar',
    length: '255',
    nullable: false,
    unique: true,
  })
  stripeAccountId: string;

  @Column({
    name: 'customer_id',
    type: 'varchar',
    length: '255',
    nullable: false,
    unique: true,
  })
  customerId: string;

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
