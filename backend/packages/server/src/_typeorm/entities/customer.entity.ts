import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CustomerType } from '../migrations/1743281079737-customers';
import { License } from './license.entity';
import { AppType } from '../migrations/1770207713222-add-app-type-columns-customers';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'status',
    type: 'enum',
    enumName: 'CustomerType',
    enum: [CustomerType],
    nullable: false,
  })
  status: CustomerType;

  @Column({
    name: 'website',
    type: 'varchar',
    length: 250,
    nullable: false,
  })
  website: string;

  @Column({
    name: 'site_description',
    type: 'varchar',
    length: 250,
    nullable: true,
  })
  siteDescription: string;

  @Column({
    name: 'is_freemium',
    type: 'boolean',
    nullable: false,
  })
  isFreemium: boolean;

  @Column({
    name: 'blocked_by_admin',
    type: 'boolean',
    nullable: false,
  })
  blockedByAdmin: boolean;

  @Column({
    name: 'tokens',
    type: 'int',
    nullable: false,
  })
  tokens: number;

  @Column({
    name: 'license_id',
    type: 'uuid',
    nullable: true,
  })
  licenseId: string;

  @Column({
    name: 'tokens_title',
    type: 'int',
    nullable: false,
  })
  tokensTitle: number;

  @Column({
    name: 'tokens_description',
    type: 'int',
    nullable: false,
  })
  tokensDescription: number;

  @Column({
    name: 'tokens_keyword',
    type: 'int',
    nullable: false,
  })
  tokensKeyword: number;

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

  @OneToOne(() => License, (license) => license.customer)
  @JoinColumn({ name: 'license_id' })
  license: License;

  @Column({
    name: 'app_type',
    type: 'enum',
    enumName: 'AppType',
    enum: AppType,
    nullable: false,
    default: AppType.wordpress,
  })
  appType: AppType;
}
